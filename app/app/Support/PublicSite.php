<?php

namespace App\Support;

use App\Models\SeoPage;
use App\Models\Service;
use App\Models\ServiceArea;
use App\Models\Testimonial;

/** Stateless public HTML for cPanel. React mounts the full interactive UI in #root. */
final class PublicSite
{
    public const ORIGIN = 'https://gharshift.in';

    public static function pages(): array
    {
        return json_decode(file_get_contents(__DIR__.'/../../resources/seo/pages.json'), true, 512, JSON_THROW_ON_ERROR);
    }

    /** Shown when a page is shared on WhatsApp and social media. */
    public const SHARE_IMAGE = self::ORIGIN.'/gharshift-share.jpg';

    public static function sitemapPaths(): array
    {
        return array_keys(self::sitemapEntries());
    }

    /** Last content change by path. Null when the page has no reliable date. */
    private static function sitemapEntries(): array
    {
        $paths = array_fill_keys(array_keys(self::pages()), null);
        if (ServiceArea::where('is_active', true)->exists()) {
            $paths['/locations'] = null;
        }
        foreach (SeoPage::where('published', true)->get(['kind', 'slug', 'updated_at']) as $page) {
            $paths['/'.$page->kind] = max($paths['/'.$page->kind] ?? null, $page->updated_at);
            $paths[$page->path()] = $page->updated_at;
        }
        foreach (Service::active()->get(['slug', 'updated_at']) as $service) {
            $paths['/services/'.rawurlencode($service->slug)] = $service->updated_at;
        }

        return $paths;
    }

    public static function sitemap(): string
    {
        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n";
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";
        foreach (self::sitemapEntries() as $path => $changed) {
            $xml .= '  <url><loc>'.self::ORIGIN.$path.'</loc>'
                .($changed ? '<lastmod>'.$changed->toAtomString().'</lastmod>' : '').'</url>'."\n";
        }

        return $xml.'</urlset>'."\n";
    }

    /** @return array{string, int} */
    public static function render(string $template, string $path, array $company, array $services, bool $admin): array
    {
        $service = null;
        foreach ($services as $item) {
            if ($path === '/services/'.rawurlencode($item['slug'])) {
                $service = $item;
                break;
            }
        }
        $pages = self::pages();
        $seo = $admin ? null : SeoCatalog::navigation($services);
        $entry = $seo['items']->{$path} ?? null;
        $group = $seo['groups']->{substr($path, 1)} ?? null;
        $content = $entry ? SeoPage::where(['kind' => $entry['kind'], 'slug' => $entry['slug'], 'published' => true])->value('body') : null;
        if ($entry && $content !== null) {
            $pages[$path] = [$entry['heading'], $entry['summary']];
        } elseif ($group) {
            $pages[$path] = $group;
        }
        $found = isset($pages[$path]) || $service;
        $status = $found || $admin ? 200 : 404;
        $escape = static fn ($text) => htmlspecialchars((string) $text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $heading = $admin ? 'Admin login' : 'Page not found';
        $description = '';
        if ($found) {
            [$heading, $description] = $service
                ? [SeoCatalog::serviceHeading($service), $service['summary']]
                : $pages[$path];
        }
        $title = $heading.' | '.($company['short_name'] ?? 'GharShift');
        $summary = $description;
        [$customTitle, $customDescription] = $seo['overrides']->{$path} ?? [null, null];
        $title = $entry['meta_title'] ?? $customTitle ?? $title;
        $description = $entry['meta_description'] ?? $customDescription ?? $description;
        $head = '<title>'.$escape($title).'</title>';
        $body = '';
        if (! $found) {
            $head .= '<meta name="robots" content="noindex,nofollow">';
            if (! $admin) {
                $body = '<main class="container section"><h1>Page not found</h1><a href="/">Back to home</a></main>';
            }
        } else {
            $url = self::ORIGIN.$path;
            $head .= '<link rel="canonical" href="'.$escape($url).'">';
            foreach (['type' => 'website', 'site_name' => $company['name'], 'url' => $url, 'title' => $title,
                'description' => $description, 'image' => self::SHARE_IMAGE,
                'image:width' => 1200, 'image:height' => 630, 'image:alt' => $company['name']] as $property => $value) {
                if ($value) {
                    $head .= '<meta property="og:'.$property.'" content="'.$escape($value).'">';
                }
            }
            $head .= '<meta name="twitter:card" content="summary_large_image">';
            if ($path === '/' && ($token = SiteSettings::get('seo_verification'))) {
                $head .= '<meta name="google-site-verification" content="'.$escape($token).'">';
            }
            $graph = self::schema($company, $service, $url, $heading, $entry, $seo);
            $head .= '<script id="ld-business" type="application/ld+json">'
                .json_encode($graph, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR).'</script>';

            $testimonials = $path === '/' ? Testimonial::publishedForSite()->toArray() : null;

            // Let the browser discover the stylesheet and module before the page payload.
            $siteData = '<script id="site-data" type="application/json">'
                .json_encode(compact('company', 'services', 'seo', 'path', 'testimonials') + ['body' => $content], JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR).'</script>';

            ob_start();
            require __DIR__.'/../../resources/views/public-page.php';
            $body = ob_get_clean();
        }

        // Replace the three Vite slots in one pass so user text cannot become a template.
        $html = preg_replace_callback(
            '~<title>.*?</title>|<meta\s+name="description"\s+content="[^"]*"\s*/?>|<div id="root"></div>~s',
            static fn ($match) => match (substr($match[0], 0, 4)) {
                '<tit' => $head,
                '<met' => '<meta name="description" content="'.$escape($description).'">',
                '<div' => '<div id="root">'.$body.'</div>'.($siteData ?? ''),
            },
            $template, -1, $count
        );
        if ($count !== 3) {
            throw new \RuntimeException('Unexpected Vite template. Check the SEO build test.');
        }

        return [$html, $status];
    }

    private static function schema(array $company, ?array $service, string $url, string $heading, ?array $entry, array $seo): array
    {
        $id = self::ORIGIN.'/#company';
        $business = ['@type' => 'MovingCompany', '@id' => $id, 'name' => $company['name'], 'url' => self::ORIGIN.'/',
            'image' => self::SHARE_IMAGE];
        foreach (['phone' => 'telephone', 'email' => 'email', 'logo_url' => 'logo', 'gstin' => 'taxID'] as $field => $key) {
            if (! empty($company[$field])) {
                $business[$key] = $company[$field];
            }
        }
        if (! empty($company['address'])) {
            $business['address'] = ['@type' => 'PostalAddress', ...$company['postal_address'], 'addressCountry' => 'IN'];
        }
        if (preg_match('~^(?:open\s+)?24\s*[/x*×]\s*7$~iu', trim((string) ($company['hours'] ?? '')))) {
            $business['openingHoursSpecification'] = [
                '@type' => 'OpeningHoursSpecification',
                'dayOfWeek' => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
                'opens' => '00:00', 'closes' => '23:59',
            ];
        }
        $areas = ['Mumbai', 'Thane', 'Navi Mumbai'];
        foreach ($seo['areas'] as $zone) {
            foreach ($zone['areas'] as $area) {
                $areas[] = $area['pickup'];
            }
        }
        $business['areaServed'] = array_values(array_unique($areas));
        if (! empty($company['map'])) {
            $business['geo'] = ['@type' => 'GeoCoordinates', 'latitude' => $company['map']['lat'], 'longitude' => $company['map']['lng']];
        }
        if (! empty($company['map_query'])) {
            $business['hasMap'] = 'https://www.google.com/maps/search/?api=1&query='.rawurlencode($company['map_query']);
        }
        // A partner mention is not an identity link. Only publish explicitly selected profiles.
        $profiles = [];
        foreach (json_decode(SiteSettings::get('seo_listings', '[]'), true) ?? [] as $listing) {
            if (! empty($listing['official']) && $listing['state'] === 'live' && ! empty($listing['checked']) && ! empty($listing['url'])) {
                $profiles[] = $listing['url'];
            }
        }
        if ($profiles) {
            $business['sameAs'] = array_values(array_unique($profiles));
        }
        $graph = [$business];
        if ($service || $entry) {
            $section = $entry['kind'] ?? 'services';
            $label = $seo['groups']->{$section}[0] ?? 'Services';
            $coverage = $entry ? ['areaServed' => array_values(array_filter([$entry['origin'], $entry['destination']]))] : [];
            $graph[] = [...$coverage, '@type' => 'Service', 'name' => $heading, 'url' => $url,
                'description' => $entry['summary'] ?? $service['summary'], 'provider' => ['@id' => $id]];
            $graph[] = ['@type' => 'BreadcrumbList', 'itemListElement' => [
                ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => self::ORIGIN.'/'],
                ['@type' => 'ListItem', 'position' => 2, 'name' => $label, 'item' => self::ORIGIN.'/'.$section],
                ['@type' => 'ListItem', 'position' => 3, 'name' => $entry['heading'] ?? $service['name'], 'item' => $url],
            ]];
        }

        return ['@context' => 'https://schema.org', '@graph' => $graph];
    }
}
