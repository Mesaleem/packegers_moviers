<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\QuoteRequest;
use App\Services\LeadNotifier;
use App\Services\MoveEstimator;
use App\Support\Captcha;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

use function Illuminate\Support\defer;

class QuoteController extends Controller
{
    public const PHONE_RULE = 'regex:/^(\+?91)?[6-9]\d{9}$/';

    /** Fresh captcha image for the quote form. */
    public function captcha(): JsonResponse
    {
        return response()->json(['data' => Captcha::make()]);
    }

    public function store(Request $request, MoveEstimator $estimator): JsonResponse
    {
        // Normalise phone: drop spaces, dashes and a leading 0.
        $request->merge([
            'phone' => ltrim(preg_replace('/[\s\-()]/', '', (string) $request->input('phone')), '0'),
        ]);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'phone' => ['required', self::PHONE_RULE],
            'from_location' => ['required', 'string', 'max:200'],
            'to_location' => ['required', 'string', 'max:200'],
            'move_type' => ['required', Rule::in(['home', 'items', 'office', 'intercity', 'vehicle', 'international', 'storage'])],
            'house_size' => ['exclude_unless:move_type,home,intercity,storage', 'nullable', 'not_in:office', Rule::in(array_keys(config('company.pricing.sizes')))],
            'distance_km' => ['nullable', 'integer', 'min:0', 'max:20000'],
            'needs_vehicle_transport' => ['boolean'],
            'needs_storage' => ['boolean'],
            'notes' => ['required', 'string', 'max:10000'], // items to move, in the customer's words
            'callback_type' => ['required', Rule::in(['now', 'scheduled'])],
            'callback_at' => ['nullable', 'required_if:callback_type,scheduled', 'date', 'after:now', 'before:+60 days'],
            'consent' => ['accepted'],
            'captcha_key' => ['required', 'string'],
            'captcha' => ['required', 'string'],
            'source' => ['nullable', 'string', 'max:40'],
            'website' => ['prohibited'], // honeypot - bots fill hidden fields
        ], [
            'name.required' => 'Full name is required.',
            'phone.required' => 'Mobile number is required.',
            'phone.regex' => 'Please enter a valid 10-digit Indian mobile number.',
            'from_location.required' => 'Moving from is required.',
            'to_location.required' => 'Moving to is required.',
            'callback_at.required_if' => 'Please pick a date and time for the callback.',
            'callback_at.after' => 'Callback time must be in the future.',
            'consent.accepted' => 'Please accept to continue.',
            'notes.required' => 'Please list what you need to move.',
            'notes.max' => 'Please keep the item list to 10,000 characters or fewer.',
            'captcha.required' => 'Enter the captcha.',
        ]);

        if (! Captcha::check($data['captcha_key'], $data['captcha'])) {
            return response()->json([
                'message' => 'The captcha did not match. Please try the new one.',
                'errors' => ['captcha' => ['Captcha did not match.']],
            ], 422);
        }

        unset($data['consent'], $data['captcha'], $data['captcha_key']);
        // The browser sends UTC; store it in the app timezone (Asia/Kolkata).
        $data['callback_at'] = $data['callback_type'] === 'scheduled'
            ? Carbon::parse($data['callback_at'])->setTimezone(config('app.timezone'))
            : null;

        // Internal estimate for the admin team (not shown to the customer).
        if (! empty($data['house_size'])) {
            $estimate = $estimator->estimate(
                $data['house_size'],
                (int) ($data['distance_km'] ?? 0),
                ! empty($data['needs_vehicle_transport']) ? 'car' : null,
            );
            $data['estimate_min'] = $estimate['min'];
            $data['estimate_max'] = $estimate['max'];
        }

        $quote = QuoteRequest::create([...$data, 'ip' => $request->ip()]);
        Log::info('New quote request', ['reference' => $quote->reference]);

        // Email the team after the response is sent, so the customer never waits on SMTP.
        defer(fn () => app(LeadNotifier::class)->newLead($quote));

        $message = $quote->callback_type === 'scheduled'
            ? 'Thank you! Our moving expert will call you on '.$quote->callback_at->format('D, j M \a\t g:i A').'.'
            : 'Thank you! Our moving expert will call you shortly.';

        return response()->json([
            'message' => $message,
            'data' => $quote->only(['reference']),
        ], 201);
    }
}
