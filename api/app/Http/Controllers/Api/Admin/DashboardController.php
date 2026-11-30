<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Models\QuoteRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    /** Small, cheap payload the admin panel polls for sidebar badges. */
    public function counts(): JsonResponse
    {
        return response()->json(['data' => [
            'new_leads' => QuoteRequest::where('status', 'new')->count(),
            // Waiting for a call right now: "call me now" or a scheduled time that has arrived.
            'calls_due' => QuoteRequest::where('status', 'new')
                ->where(fn ($q) => $q->where('callback_type', 'now')
                    ->orWhere('callback_at', '<=', now()->addMinutes(15)))
                ->count(),
            'unread_messages' => ContactMessage::where('is_read', false)->count(),
            'latest_lead_id' => (int) QuoteRequest::max('id'),
        ]]);
    }

    public function __invoke(): JsonResponse
    {
        $byStatus = QuoteRequest::selectRaw('status, count(*) as total')
            ->groupBy('status')->pluck('total', 'status');

        // Leads per day for the last 14 days (zero-filled).
        $from = Carbon::today()->subDays(13);
        $daily = QuoteRequest::where('created_at', '>=', $from)
            ->selectRaw('DATE(created_at) as day, count(*) as total')
            ->groupBy('day')->pluck('total', 'day');

        $trend = collect(range(0, 13))->map(function ($i) use ($from, $daily) {
            $day = $from->copy()->addDays($i)->toDateString();

            return ['date' => $day, 'total' => (int) ($daily[$day] ?? 0)];
        });

        $total = (int) $byStatus->sum();
        $booked = (int) (($byStatus['booked'] ?? 0) + ($byStatus['completed'] ?? 0));

        return response()->json([
            'data' => [
                'totals' => [
                    'leads' => $total,
                    'new' => (int) ($byStatus['new'] ?? 0),
                    'today' => QuoteRequest::whereDate('created_at', today())->count(),
                    'booked' => $booked,
                    'conversion' => $total ? round($booked / $total * 100, 1) : 0,
                    'revenue' => (int) QuoteRequest::whereIn('status', ['booked', 'completed'])->sum('final_price'),
                    'unread_messages' => ContactMessage::where('is_read', false)->count(),
                ],
                'by_status' => collect(QuoteRequest::STATUSES)
                    ->map(fn ($s) => ['status' => $s, 'total' => (int) ($byStatus[$s] ?? 0)]),
                'by_move_type' => QuoteRequest::selectRaw('move_type, count(*) as total')
                    ->groupBy('move_type')->orderByDesc('total')->get(),
                'trend' => $trend,
                'recent' => QuoteRequest::latest()->limit(6)
                    ->get(['id', 'reference', 'name', 'phone', 'move_type', 'from_location', 'to_location', 'status', 'callback_type', 'callback_at', 'created_at']),
            ],
        ]);
    }
}
