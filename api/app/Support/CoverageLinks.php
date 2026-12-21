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
