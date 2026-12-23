<?php

namespace App\Support;

use App\Models\SeoPage;
use App\Models\Service;
use App\Services\GoogleReports;

final class SeoCatalog
{
    public const DEFAULT_KEYWORDS = [
        'packers and movers in mumbai', 'packers and movers in thane', 'packers and movers in navi mumbai',
        'home shifting services in mumbai', 'office shifting in mumbai', 'local shifting in thane',
        'house shifting in navi mumbai', 'bike transport in mumbai', 'car transport in mumbai',
        'household goods transport mumbai', 'packers and movers in andheri', 'packers and movers in powai',
        'mumbai to pune packers and movers', 'mumbai to bangalore packers and movers', 'gharshift',
        'packers and movers near me', 'home shifting services mumbai', 'house shifting mumbai',
        'bike transport mumbai', 'ghar shift packers and movers',
        'packers and movers mumbai', 'office shifting mumbai', 'office relocation bkc',
        'packers and movers in kurla', 'packers and movers in ghatkopar', 'packers and movers in sion',
        'single item shifting mumbai', 'furniture shifting mumbai', 'house movers mumbai', 'office movers in mumbai',
    ];

    public const LOCAL_SEARCHES = [
        'packers and movers thane', 'packers and movers navi mumbai', 'home shifting mumbai',
        'packers and movers in malad', 'packers and movers in goregaon', 'packers and movers in kandivali',
        'packers and movers in mulund', 'packers and movers in vashi', 'packers and movers in kharghar',
        'packers and movers in bkc', 'packers and movers in kurla east',
        'packers and movers charges in mumbai', 'house shifting charges in mumbai',
        '1 rk shifting charges in mumbai', '1 bhk shifting charges in mumbai',
        '2 bhk shifting charges in mumbai', '3 bhk shifting charges in mumbai',
        'office shifting charges in mumbai', 'bike transport charges in mumbai', 'mumbai to pune shifting charges',
    ];

    public static function keywords(): array
    {
        return json_decode(SiteSettings::get('seo_keywords', 'null'), true) ?? [...self::DEFAULT_KEYWORDS, ...self::LOCAL_SEARCHES];
    }

    private const GROUPS = [
        'locations' => ['Service areas', 'Find packers and movers in Mumbai, Thane and Navi Mumbai. Choose a pickup area for a quote or check local loading and lift arrangements.'],
        'routes' => ['Intercity routes', 'Plan a move from Mumbai to another city. Check vehicle options, delivery arrangements and what to include in your shifting quote.'],
    ];

    /** Search titles that say more than the on-page heading. Titles saved in the admin panel win. */
    private const TITLES = [
        '/moving-charges-mumbai' => 'Packers and Movers Charges in Mumbai: 1, 2 & 3 BHK Price List',
        '/services/single-item-shifting' => 'Single Item & Furniture Shifting in Mumbai',
        '/locations' => 'Packers and Movers Service Areas in Mumbai & Thane',
        '/routes' => 'Intercity Packers and Movers Routes from Mumbai',
    ];

    public static function defaultTitle(string $path): ?string
    {
        return isset(self::TITLES[$path]) ? self::TITLES[$path].' | '.SiteSettings::get('short_name', 'GharShift') : null;
    }

    public static function serviceHeading(array $service): string
    {
        return $service['slug'] === 'office-relocation' && $service['name'] === 'Office Relocation'
            ? 'Office Shifting in Mumbai'
            : $service['name'].' in Mumbai';
    }

    /** Keys stay attached to service IDs even after a service slug changes. */
    public static function editable(array $services): array
    {
        $pages = [];
        $settings = SiteSettings::stored();
        $add = static function ($key, $path, $heading, $summary) use (&$pages, $settings) {
            $meta = json_decode($settings['seo_'.$key] ?? '{}', true);
            $pages[$key] = [
                'key' => $key, 'path' => $path, 'heading' => $heading, 'summary' => $summary,
                'default_title' => self::defaultTitle($path),
                'meta_title' => $meta['meta_title'] ?? null,
                'meta_description' => $meta['meta_description'] ?? null,
            ];
        };
        $company = SiteSettings::publicCompany();
        foreach (PublicSite::pages() as $path => [$title, $summary]) {
            if ($path === '/' && $company['phone']) {
                $summary = "Call {$company['short_name']} on {$company['phone']} for a written quote for home shifting, office relocation or small moves in Mumbai, Thane and Navi Mumbai.";
            }
            $add($path === '/' ? 'home' : substr($path, 1), $path, $title, $summary);
        }
        foreach ($services as $service) {
            $add('service_'.$service['id'], '/services/'.rawurlencode($service['slug']), self::serviceHeading($service), $service['summary']);
        }

        return $pages;
    }

    /** No drafts or full page bodies are sent with the public navigation. */
    public static function navigation(array $services): array
    {
        $overrides = [];
        $paths = [];
        foreach (self::editable($services) as $page) {
            $paths[$page['path']] = true;
            // Send the same phone-aware default to the initial HTML and client navigation.
            if ($page['path'] === '/' || $page['default_title'] || $page['meta_title'] || $page['meta_description']) {
                $overrides[$page['path']] = [$page['meta_title'] ?? $page['default_title'], $page['meta_description'] ?? $page['summary']];
            }
        }
        $groups = [];
        $items = [];
        $published = SeoPage::where('published', true)->orderBy('origin')->orderBy('destination')
            ->get(['kind', 'slug', 'origin', 'destination', 'heading', 'summary', 'meta_title', 'meta_description']);
        // Default order for pages without a more specific set of related links.
        $featured = ['/locations/kurla', '/locations/thane-west', '/locations/navi-mumbai', '/locations/andheri',
            '/locations/powai', '/routes/mumbai-to-pune', '/routes/mumbai-to-nashik'];
        $order = array_flip($featured);
        foreach ($published->sortBy(fn ($page) => $order[$page->path()] ?? count($order)) as $page) {
            $groups[$page->kind] = self::GROUPS[$page->kind];
            $items[$page->path()] = $page->toArray();
        }

        $areas = CoverageLinks::areas();
        if ($areas) {
            $groups['locations'] = self::GROUPS['locations'];
        }

        $paths += $items;
        foreach (array_keys($groups) as $kind) {
            $paths['/'.$kind] = true;
            $overrides['/'.$kind] = [self::defaultTitle('/'.$kind), self::GROUPS[$kind][1]];
        }
        $plans = json_decode(file_get_contents(resource_path('seo/move-plans.json')), true, 512, JSON_THROW_ON_ERROR);
        $plans = array_intersect_key($plans, $paths);
        foreach ($plans as $path => $plan) {
            $plans[$path]['links'] = (object) array_intersect_key($plan['links'], $paths);
        }

        $localRates = null;
        if (isset($paths['/services/home-shifting'])) {
            $localRates = ['distance' => config('company.pricing.local_km'), 'sizes' => []];
            foreach (['1rk', '1bhk', '2bhk', '3bhk'] as $size) {
                $rate = config('company.pricing.sizes.'.$size);
                $localRates['sizes'][$size] = ['label' => $rate['label'], 'range' => $rate['local']];
            }
        }

        return ['areas' => $areas, 'localRates' => $localRates, 'plans' => (object) $plans,
            'related' => CoverageLinks::related($items, $plans), 'serviceLinks' => (object) CoverageLinks::services($services),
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
        $paths = $super ? PublicSite::sitemapPaths() : [];
        $site = SiteSettings::get('seo_search_site', PublicSite::ORIGIN.'/');
        $total = count($pages) + $groups->unique()->count() + $entries->where('published', true)->count();

        return [
            'brand' => SiteSettings::get('short_name'), 'pages' => $pages, 'entries' => $entries,
            'total' => $total, 'origin' => PublicSite::ORIGIN,
            'local' => $super ? [
                'listings' => json_decode(SiteSettings::get('seo_listings', '[]'), true),
                'review_url' => SiteSettings::get('seo_review_url'),
                'services' => array_column($services, 'name'),
            ] : null,
            'google' => $super ? [
                'keywords' => self::keywords(),
                'paths' => $paths,
                'inspections' => (object) GoogleReports::snapshots($paths, $site),
                'verification' => SiteSettings::get('seo_verification'),
                'measurement' => SiteSettings::get('seo_measurement'),
                'property' => SiteSettings::get('seo_property'),
                'search_site' => $site,
                'credentials' => is_file((string) config('services.google_reports.credentials')),
            ] : null,
        ];
    }
}
