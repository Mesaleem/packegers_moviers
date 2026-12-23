<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Models\QuoteRequest;
use Carbon\CarbonImmutable;
use Carbon\CarbonPeriod;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;

/**
 * All admin reports for one period, plus the same KPIs for the previous period of equal length.
 * Grouping is done in PHP so it works the same on MySQL/MariaDB and SQLite.
 */
class ReportController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $request->validate([
            'period' => ['nullable', Rule::in(['week', 'month', 'year', 'last30', 'last90', 'custom'])],
            'from' => ['required_if:period,custom', 'nullable', 'date'],
            'to' => ['required_if:period,custom', 'nullable', 'date', 'after_or_equal:from'],
        ]);

        $periodKey = $request->input('period', 'month');
        [$from, $to, $label] = $this->range($periodKey, $request->input('from'), $request->input('to'));
        $days = (int) $from->diffInDays($to) + 1;

        // Compare like with like: calendar periods against the same stretch of the previous
        // calendar period; rolling and custom ranges against the equal-length period just before.
        [$prevFrom, $prevTo] = match ($periodKey) {
            'week' => [$from->subWeek(), $to->subWeek()],
            'month' => [$from->subMonthNoOverflow(), $to->subMonthNoOverflow()],
            'year' => [$from->subYear(), $to->subYear()],
            default => [$from->subDays($days)->startOfDay(), $from->subDay()->endOfDay()],
        };

        $leads = QuoteRequest::whereBetween('created_at', [$from, $to])->get();
        $prev = QuoteRequest::whereBetween('created_at', [$prevFrom, $prevTo])->get();

        $group = $days <= 62 ? 'day' : ($days <= 200 ? 'week' : 'month');

        return response()->json(['data' => [
            'period' => [
                'label' => $label,
                'from' => $from->toDateString(),
                'to' => $to->toDateString(),
                'days' => $days,
                'group' => $group,
                'previous' => ['from' => $prevFrom->toDateString(), 'to' => $prevTo->toDateString()],
            ],
            'kpis' => [
                'current' => $this->kpis($leads, $from, $to),
                'previous' => $this->kpis($prev, $prevFrom, $prevTo),
            ],
            'trend' => $this->trend($leads, $from, $to, $group),
            'status' => $this->countBy($leads, 'status', QuoteRequest::STATUSES),
            'source' => $this->countBy($leads->map(fn ($l) => tap(clone $l, fn ($c) => $c->source = $this->sourceLabel($l->source))), 'source'),
            'move_type' => $this->countBy($leads, 'move_type'),
            'house_size' => $this->countBy($leads->whereNotNull('house_size'), 'house_size', ['1rk', '1bhk', '2bhk', '3bhk', '4bhk', 'villa', 'office']),
            'distance' => $this->distanceBands($leads),
            'callback' => $this->countBy($leads, 'callback_type', ['now', 'scheduled']),
            'addons' => [
                'vehicle' => $leads->where('needs_vehicle_transport', true)->count(),
                'storage' => $leads->where('needs_storage', true)->count(),
                'total' => $leads->count(),
            ],
            'top_from' => $this->top($leads, 'from_location'),
            'top_to' => $this->top($leads, 'to_location'),
            'top_routes' => $this->topRoutes($leads),
            'response' => $this->response($leads),
            'heatmap' => $this->heatmap($leads),
        ]]);
    }

    /** @return array{0:CarbonImmutable,1:CarbonImmutable,2:string} */
    private function range(string $period, ?string $from, ?string $to): array
    {
        $now = CarbonImmutable::now();

        return match ($period) {
            'week' => [$now->startOfWeek(), $now->endOfDay(), 'This week'],
            'year' => [$now->startOfYear(), $now->endOfDay(), 'This year'],
            'last30' => [$now->subDays(29)->startOfDay(), $now->endOfDay(), 'Last 30 days'],
            'last90' => [$now->subDays(89)->startOfDay(), $now->endOfDay(), 'Last 90 days'],
            'custom' => [CarbonImmutable::parse($from)->startOfDay(), CarbonImmutable::parse($to)->endOfDay(), 'Custom range'],
            default => [$now->startOfMonth(), $now->endOfDay(), 'This month'],
        };
    }

    private function kpis(Collection $leads, CarbonImmutable $from, CarbonImmutable $to): array
    {
        $total = $leads->count();
        $booked = $leads->whereIn('status', ['booked', 'completed']);
        $value = (int) $booked->sum('final_price');
        $priced = $booked->whereNotNull('final_price')->count();

        return [
            'leads' => $total,
            'booked' => $booked->count(),
            'conversion' => $total ? round($booked->count() / $total * 100, 1) : 0,
            'lost' => $leads->where('status', 'lost')->count(),
            'booked_value' => $value,
            'avg_booking' => $priced ? (int) round($value / $priced) : 0,
            'avg_response_minutes' => $this->response($leads)['avg_minutes'],
            'messages' => ContactMessage::whereBetween('created_at', [$from, $to])->count(),
        ];
    }

    private function trend(Collection $leads, CarbonImmutable $from, CarbonImmutable $to, string $group): array
    {
        $keyOf = fn (CarbonImmutable $d) => match ($group) {
            'day' => $d->toDateString(),
            'week' => $d->startOfWeek()->toDateString(),
            default => $d->format('Y-m'),
        };

        $buckets = [];
        $step = match ($group) { 'day' => '1 day', 'week' => '1 week', default => '1 month' };
        $start = match ($group) { 'week' => $from->startOfWeek(), 'month' => $from->startOfMonth(), default => $from };
        foreach (CarbonPeriod::create($start, $step, $to) as $d) {
            $k = $keyOf(CarbonImmutable::instance($d));
            $buckets[$k] = ['key' => $k, 'leads' => 0, 'booked' => 0, 'value' => 0];
        }

        foreach ($leads as $l) {
            $k = $keyOf(CarbonImmutable::instance($l->created_at));
            if (! isset($buckets[$k])) {
                continue;
            }
            $buckets[$k]['leads']++;
            if (in_array($l->status, ['booked', 'completed'], true)) {
                $buckets[$k]['booked']++;
                $buckets[$k]['value'] += (int) $l->final_price;
            }
        }

        return array_values($buckets);
    }

    /** @param list<string>|null $order */
    private function countBy(Collection $items, string $field, ?array $order = null): array
    {
        $counts = $items->countBy(fn ($i) => (string) ($i->{$field} ?? 'Unknown'));
        if ($order) {
            return collect($order)->map(fn ($k) => ['key' => $k, 'count' => (int) ($counts[$k] ?? 0)])->values()->all();
        }

        return $counts->sortDesc()->map(fn ($c, $k) => ['key' => $k, 'count' => $c])->values()->all();
    }

    private function sourceLabel(?string $source): string
    {
        if (! $source) {
            return 'Website';
        }
        if (str_starts_with($source, 'Admin · ')) {
            return substr($source, strlen('Admin · ')).' (added by team)';
        }

        return match (true) {
            $source === 'home-hero' => 'Website · Home page',
            $source === 'quote-page' => 'Website · Quote page',
            $source === 'home-rates' => 'Website · Home page prices',
            $source === 'moving-charges' => 'Website · Mumbai moving charges',
            str_starts_with($source, 'service-') => 'Website · Service page',
            $source === 'demo' => 'Demo data',
            default => 'Website · '.$source,
        };
    }

    private function distanceBands(Collection $leads): array
    {
        $bands = ['Within city (under 50 km)' => 0, '50–300 km' => 0, 'Over 300 km' => 0, 'Not given' => 0];
        foreach ($leads as $l) {
            $km = $l->distance_km;
            $bands[match (true) {
                $km === null => 'Not given',
                $km < 50 => 'Within city (under 50 km)',
                $km <= 300 => '50–300 km',
                default => 'Over 300 km',
            }]++;
        }

        return collect($bands)->map(fn ($c, $k) => ['key' => $k, 'count' => $c])->values()->all();
    }

    private function top(Collection $leads, string $field, int $limit = 8): array
    {
        return $leads->countBy(fn ($l) => ucwords(strtolower(trim(explode(',', (string) $l->{$field})[0]))))
            ->sortDesc()->take($limit)
            ->map(fn ($c, $k) => ['key' => $k, 'count' => $c])->values()->all();
    }

    private function topRoutes(Collection $leads, int $limit = 8): array
    {
        return $leads->countBy(fn ($l) => ucwords(strtolower(trim(explode(',', (string) $l->from_location)[0]))).' → '.ucwords(strtolower(trim(explode(',', (string) $l->to_location)[0]))))
            ->sortDesc()->take($limit)
            ->map(fn ($c, $k) => ['key' => $k, 'count' => $c])->values()->all();
    }

    private function response(Collection $leads): array
    {
        $mins = $leads->filter(fn ($l) => $l->contacted_at)
            ->map(fn ($l) => max(0, (int) round($l->created_at->diffInMinutes($l->contacted_at))))
            ->sort()->values();
        $n = $mins->count();

        return [
            'contacted' => $n,
            'not_contacted' => $leads->count() - $n,
            'avg_minutes' => $n ? (int) round($mins->avg()) : null,
            'median_minutes' => $n ? (int) $mins[intdiv($n, 2)] : null,
            'within_1h' => $n ? round($mins->filter(fn ($m) => $m <= 60)->count() / $n * 100, 1) : null,
            'within_24h' => $n ? round($mins->filter(fn ($m) => $m <= 1440)->count() / $n * 100, 1) : null,
        ];
    }

    /** Leads by weekday (Mon–Sun) × 2-hour slot. */
    private function heatmap(Collection $leads): array
    {
        $grid = array_fill(0, 7, array_fill(0, 12, 0));
        foreach ($leads as $l) {
            $d = $l->created_at;
            $grid[$d->dayOfWeekIso - 1][intdiv($d->hour, 2)]++;
        }

        return $grid;
    }
}
