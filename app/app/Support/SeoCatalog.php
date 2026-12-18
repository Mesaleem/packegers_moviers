<?php

namespace App\Support;

use App\Models\SeoPage;
use App\Models\Service;

final class SeoCatalog
{
    private const KEYWORDS = [
        'packers and movers in mumbai', 'packers and movers in thane', 'packers and movers in navi mumbai',
        'home shifting services in mumbai', 'office shifting in mumbai', 'local shifting in thane',
        'house shifting in navi mumbai', 'bike transport in mumbai', 'car transport in mumbai',
        'household goods transport mumbai', 'packers and movers in andheri', 'packers and movers in powai',
        'mumbai to pune packers and movers', 'mumbai to bangalore packers and movers', 'gharshift',
    ];

    public static function keywords(): array
    {
        return json_decode(SiteSettings::get('seo_keywords', 'null'), true) ?? self::KEYWORDS;
    }

    private const GROUPS = [
        'locations' => ['Service areas', 'Find packers and movers for home or office shifting in Mumbai, Thane and Navi Mumbai. Choose a pickup area to request a quote.'],
        'routes' => ['Intercity routes', 'Plan intercity household shifting from Mumbai. Compare pickup and delivery arrangements and request a quote for your route.'],
    ];

    /** Keys stay attached to service IDs even after a service slug changes. */
    public static function editable(array $services): array
    {
        $pages = [];
        $settings = SiteSettings::stored();
        $add = static function ($key, $path, $heading, $summary) use (&$pages, $settings) {
            $meta = json_decode($settings['seo_'.$key] ?? '{}', true);
            $pages[$key] = [
                'key' => $key, 'path' => $path, 'heading' => $heading, 'summary' => $summary,
                'meta_title' => $meta['meta_title'] ?? null,
                'meta_description' => $meta['meta_description'] ?? null,
            ];
        };
        foreach (PublicSite::pages() as $path => [$title, $summary]) {
            $add($path === '/' ? 'home' : substr($path, 1), $path, $title, $summary);
        }
        foreach ($services as $service) {
            $add('service_'.$service['id'], '/services/'.rawurlencode($service['slug']), $service['name'].' in Mumbai', $service['summary']);
        }

        return $pages;
    }

    /** No drafts or full page bodies are sent with the public navigation. */
    public static function navigation(array $services): array
    {
        $overrides = [];
        foreach (self::editable($services) as $page) {
            if ($page['meta_title'] || $page['meta_description']) {
                $overrides[$page['path']] = [$page['meta_title'], $page['meta_description']];
            }
        }
        $groups = [];
        $items = [];
        $published = SeoPage::where('published', true)->orderBy('origin')->orderBy('destination')
            ->get(['kind', 'slug', 'origin', 'destination', 'heading', 'summary', 'meta_title', 'meta_description']);
        foreach ($published as $page) {
            $groups[$page->kind] = self::GROUPS[$page->kind];
            $items[$page->path()] = $page->toArray();
        }

        $areas = CoverageLinks::areas();
        if ($areas) {
            $groups['locations'] = self::GROUPS['locations'];
        }

        return ['areas' => $areas, 'serviceLinks' => (object) CoverageLinks::services($services),
            'overrides' => (object) $overrides, 'groups' => (object) $groups, 'items' => (object) $items,
            'measurement' => SiteSettings::get('seo_measurement')];
    }

    public static function dashboard(bool $super): array
    {
        $services = Service::active()->get()->toArray();
        $entries = SeoPage::latest('updated_at')->orderByDesc('id')->get();
        $pages = array_values(self::editable($services));
        $groups = $entries->where('published', true)->pluck('kind');
        if (CoverageLinks::areas()) {
            $groups->push('locations');
        }
        $total = count($pages) + $groups->unique()->count() + $entries->where('published', true)->count();

        return [
            'brand' => SiteSettings::get('short_name'), 'pages' => $pages, 'entries' => $entries,
            'total' => $total, 'origin' => PublicSite::ORIGIN,
            'local' => $super ? [
                'listings' => json_decode(SiteSettings::get('seo_listings', '[]'), true),
                'services' => array_column($services, 'name'),
            ] : null,
            'google' => $super ? [
                'keywords' => self::keywords(),
                'verification' => SiteSettings::get('seo_verification'),
                'measurement' => SiteSettings::get('seo_measurement'),
                'property' => SiteSettings::get('seo_property'),
                'search_site' => SiteSettings::get('seo_search_site', PublicSite::ORIGIN.'/'),
                'credentials' => is_file((string) config('services.google_reports.credentials')),
            ] : null,
        ];
    }
}
