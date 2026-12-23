<?php

namespace App\Support;

use App\Models\ServiceArea;

final class CoverageLinks
{
    /** Use the same area names in initial HTML, React and quote requests. */
    public static function areas(): array
    {
        return ServiceArea::where('is_active', true)->orderBy('zone')->orderBy('name')
            ->get(['name', 'slug', 'zone'])->groupBy('zone')->map(fn ($rows, $zone) => [
                'zone' => $zone,
                'areas' => $rows->map(fn ($area) => [
                    'name' => $area->name,
                    'slug' => $area->slug,
                    'pickup' => $area->name.', '.(in_array($zone, ['Thane', 'Navi Mumbai'], true) ? $zone : 'Mumbai'),
                ])->all(),
            ])->values()->all();
    }

    /** Neighbouring pickup areas and alternative destinations for the current move. */
    public static function related(array $items, array $plans): object
    {
        $nearby = [
            'kurla' => 'chembur sion ghatkopar bkc',
            'chembur' => 'kurla ghatkopar sion vashi',
            'ghatkopar' => 'kurla chembur powai bhandup mulund',
            'sion' => 'kurla dadar chembur bkc',
            'bkc' => 'kurla bandra sion andheri',
            'bandra' => 'bkc kurla andheri dadar',
            'dadar' => 'sion worli lower-parel bandra',
            'worli' => 'lower-parel dadar bandra',
            'lower-parel' => 'worli dadar bkc',
            'andheri' => 'goregaon powai bandra bkc borivali',
            'powai' => 'andheri ghatkopar bhandup kurla mulund',
            'goregaon' => 'malad andheri kandivali powai borivali',
            'malad' => 'goregaon kandivali borivali andheri',
            'kandivali' => 'borivali malad goregaon',
            'borivali' => 'kandivali malad goregaon',
            'bhandup' => 'mulund powai ghatkopar thane-west',
            'mulund' => 'thane-west bhandup powai',
            'thane-west' => 'mulund bhandup powai navi-mumbai',
            'navi-mumbai' => 'vashi nerul kharghar chembur',
            'vashi' => 'navi-mumbai nerul kharghar chembur',
            'nerul' => 'navi-mumbai vashi kharghar',
            'kharghar' => 'navi-mumbai nerul vashi',
        ];
        $destinations = [
            'mumbai-to-pune' => 'nashik goa bengaluru hyderabad',
            'mumbai-to-nashik' => 'pune ahmedabad delhi-ncr',
            'mumbai-to-goa' => 'pune bengaluru hyderabad',
            'mumbai-to-bengaluru' => 'hyderabad pune goa',
            'mumbai-to-hyderabad' => 'bengaluru pune nashik',
            'mumbai-to-ahmedabad' => 'nashik delhi-ncr pune',
            'mumbai-to-delhi-ncr' => 'ahmedabad nashik pune',
        ];

        $related = [];
        foreach ($items as $path => $item) {
            $kind = $item['kind'];
            $locations = $kind === 'locations';
            $choices = ($locations ? $nearby : $destinations)[$item['slug']] ?? null;
            if (! $choices) {
                continue;
            }
            $prefix = $locations ? '/locations/' : '/routes/mumbai-to-';
            foreach (explode(' ', $choices) as $slug) {
                $target = $prefix.$slug;
                if (isset($items[$target]) && ! isset($plans[$path]['links']->{$target})) {
                    $related[$path][] = $target;
                }
            }
            $related[$path] ??= [];
        }

        return (object) $related;
    }

    /** All targets are resolved from active services or published coverage pages. */
    public static function services(array $services): array
    {
        $links = [];
        foreach ($services as $service) {
            $path = '/services/'.rawurlencode($service['slug']);
            $item = ['path' => $path, 'name' => $service['name']];
            if (in_array($service['slug'], ['home-shifting', 'office-relocation', 'single-item-shifting', 'packing-only', 'storage', 'car-bike-transport'], true)) {
                $links['locations'][] = $item;
            }
            if (in_array($service['slug'], ['intercity-moving', 'car-bike-transport', 'storage', 'home-shifting'], true)) {
                $links['routes'][] = $item;
            }
        }

        return $links;
    }
}
