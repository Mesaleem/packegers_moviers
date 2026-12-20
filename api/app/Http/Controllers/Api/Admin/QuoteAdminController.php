<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Api\QuoteController;
use App\Http\Controllers\Controller;
use App\Models\QuoteRequest;
use App\Services\MoveEstimator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class QuoteAdminController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $quotes = $this->filtered($request)
            ->paginate(min((int) $request->input('per_page', 20), 100));

        return response()->json($quotes);
    }

    /** Channels a manual lead can come from (shown as the lead's source). */
    public const CHANNELS = ['Phone call', 'WhatsApp', 'Walk-in', 'Referral', 'Email', 'Other'];

    /** Lead entered by an admin (phone call, walk-in, etc.). No captcha or consent step. */
    public function store(Request $request, MoveEstimator $estimator): JsonResponse
    {
        $request->merge([
            'phone' => ltrim(preg_replace('/[\s\-()]/', '', (string) $request->input('phone')), '0'),
        ]);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'phone' => ['required', QuoteController::PHONE_RULE],
            'email' => ['nullable', 'email', 'max:150'],
            'channel' => ['required', Rule::in(self::CHANNELS)],
            'from_location' => ['required', 'string', 'max:200'],
            'to_location' => ['required', 'string', 'max:200'],
            'move_type' => ['required', Rule::in(['home', 'items', 'office', 'intercity', 'vehicle', 'international', 'storage'])],
            'house_size' => ['exclude_unless:move_type,home,intercity,storage', 'nullable', 'not_in:office', Rule::in(array_keys(config('company.pricing.sizes')))],
            'distance_km' => ['nullable', 'integer', 'min:0', 'max:20000'],
            'move_date' => ['nullable', 'date'],
            'needs_vehicle_transport' => ['boolean'],
            'needs_storage' => ['boolean'],
            'callback_type' => ['required', Rule::in(['now', 'scheduled'])],
            'callback_at' => ['nullable', 'required_if:callback_type,scheduled', 'date'],
            'status' => ['required', Rule::in(QuoteRequest::STATUSES)],
            'notes' => ['nullable', 'string', 'max:10000'],
            'admin_notes' => ['nullable', 'string', 'max:5000'],
        ], [
            'phone.regex' => 'Enter a valid 10-digit Indian mobile number.',
            'callback_at.required_if' => 'Pick the callback date and time.',
        ]);

        $data['source'] = 'Admin · '.$data['channel'];
        unset($data['channel']);
        $data['callback_at'] = $data['callback_type'] === 'scheduled'
            ? Carbon::parse($data['callback_at'])->setTimezone(config('app.timezone'))
            : null;
        if ($data['status'] !== 'new') {
            $data['contacted_at'] = now();
        }

        if (! empty($data['house_size'])) {
            $estimate = $estimator->estimate(
                $data['house_size'],
                (int) ($data['distance_km'] ?? 0),
                ! empty($data['needs_vehicle_transport']) ? 'car' : null,
            );
            $data['estimate_min'] = $estimate['min'];
            $data['estimate_max'] = $estimate['max'];
        }

        $quote = QuoteRequest::create($data);

        return response()->json(['message' => 'Lead added.', 'data' => $quote], 201);
    }

    public function show(QuoteRequest $quote): JsonResponse
    {
        return response()->json(['data' => $quote->makeVisible('ip')]);
    }

    public function update(Request $request, QuoteRequest $quote): JsonResponse
    {
        $data = $request->validate([
            'status' => ['sometimes', Rule::in(QuoteRequest::STATUSES)],
            'admin_notes' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'final_price' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'move_date' => ['sometimes', 'nullable', 'date'],
        ]);

        if (($data['status'] ?? null) && $data['status'] !== 'new' && ! $quote->contacted_at) {
            $data['contacted_at'] = now();
        }

        $quote->update($data);

        return response()->json(['message' => 'Lead updated.', 'data' => $quote->fresh()]);
    }

    public function destroy(QuoteRequest $quote): JsonResponse
    {
        $quote->delete();

        return response()->json(['message' => 'Lead deleted.']);
    }

    /** CSV download of the current filter. */
    public function export(Request $request): StreamedResponse
    {
        $query = $this->filtered($request);
        $columns = ['reference', 'created_at', 'status', 'name', 'phone', 'callback_type', 'callback_at',
            'move_type', 'house_size', 'from_location', 'to_location', 'distance_km',
            'needs_vehicle_transport', 'needs_storage', 'estimate_min', 'estimate_max',
            'notes', 'final_price', 'source', 'admin_notes'];

        return response()->streamDownload(function () use ($query, $columns) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF"); // UTF-8 BOM so Excel shows ₹ and Hindi text correctly
            fputcsv($out, $columns);
            $query->chunk(500, function ($rows) use ($out, $columns) {
                foreach ($rows as $row) {
                    fputcsv($out, array_map(fn ($c) => self::csvSafe((string) ($row->{$c} instanceof \DateTimeInterface
                        ? $row->{$c}->format($c === 'move_date' ? 'Y-m-d' : 'Y-m-d H:i')
                        : $row->{$c})), $columns));
                }
            });
            fclose($out);
        }, 'leads-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /**
     * Stop "CSV injection": website visitors control names and notes, and Excel runs any cell
     * that starts with = + - @ as a formula. Prefixing an apostrophe makes it plain text.
     */
    private static function csvSafe(string $v): string
    {
        return $v !== '' && in_array($v[0], ['=', '+', '-', '@', "\t", "\r"], true) ? "'".$v : $v;
    }

    private function filtered(Request $request): Builder
    {
        $request->validate([
            'status' => ['nullable', Rule::in(QuoteRequest::STATUSES)],
            'move_type' => ['nullable', 'string', 'max:30'],
            'q' => ['nullable', 'string', 'max:100'],
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date'],
        ]);

        return QuoteRequest::query()
            ->when($request->status, fn ($q, $s) => $q->where('status', $s))
            ->when($request->move_type, fn ($q, $t) => $q->where('move_type', $t))
            ->when($request->callback === 'due', fn ($q) => $q->where('status', 'new')
                ->where(fn ($w) => $w->where('callback_type', 'now')->orWhere('callback_at', '<=', now()->addMinutes(15))))
            ->when($request->from, fn ($q, $d) => $q->whereDate('created_at', '>=', $d))
            ->when($request->to, fn ($q, $d) => $q->whereDate('created_at', '<=', $d))
            ->when($request->q, function ($q, $term) {
                $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $term).'%';
                $q->where(fn ($w) => $w->where('name', 'like', $like)
                    ->orWhere('phone', 'like', $like)
                    ->orWhere('email', 'like', $like)
                    ->orWhere('reference', 'like', $like)
                    ->orWhere('from_location', 'like', $like)
                    ->orWhere('to_location', 'like', $like));
            })
            ->latest();
    }
}
