<?php

namespace App\Services;

use App\Support\PublicSite;
use App\Support\SeoCatalog;
use App\Support\SiteSettings;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\Rule;
use Throwable;

class GoogleReports
{
    private const TOKEN_URL = 'https://oauth2.googleapis.com/token';

    public function __invoke(): array
    {
        return $this->load(false);
    }

    public function tracking(): array
    {
        return $this->load(true);
    }

    private static function inspectionKey(string $email, string $site, string $path): string
    {
        return 'seo.index.'.hash('sha256', json_encode([$email, $site, $path], JSON_THROW_ON_ERROR));
    }

    /** Only show successful inspections of URLs still in this property's sitemap. */
    public static function snapshots(array $paths, string $site): array
    {
        $file = config('services.google_reports.credentials');
        if (! $file || ! is_readable($file)) {
            return [];
        }
        try {
            $email = json_decode(file_get_contents($file), true, 16, JSON_THROW_ON_ERROR)['client_email'];
            $keys = [];
            foreach ($paths as $path) {
                $keys[$path] = self::inspectionKey($email, $site, $path);
            }
            $cached = Cache::many(array_values($keys));

            return array_filter(array_map(static fn ($key) => $cached[$key] ?? null, $keys));
        } catch (Throwable) {
            return [];
        }
    }

    /** Read the last indexed version only. Never submit URLs or inspect private pages. */
    public function inspect(Request $request): array
    {
        $paths = $request->validate([
            'paths' => 'required|array|min:1|max:2',
            'paths.*' => ['required', 'string', 'distinct', Rule::in(PublicSite::sitemapPaths())],
        ])['paths'];
        $site = SiteSettings::get('seo_search_site', PublicSite::ORIGIN.'/');
        $file = config('services.google_reports.credentials');
        $results = [];
        if (! $file || ! is_readable($file)) {
            return ['error' => 'Set up read-only Search Console access on the server first.'];
        }

        try {
            $credentials = json_decode(file_get_contents($file), true, 16, JSON_THROW_ON_ERROR);
            $token = null;
            foreach ($paths as $path) {
                $key = self::inspectionKey($credentials['client_email'], $site, $path);
                $previous = Cache::get($key);
                if (($previous['checkedAt'] ?? 0) > now()->subMinutes(15)->timestamp) {
                    $results[$path] = $previous;
                    continue;
                }
                $token ??= $this->accessToken($credentials);
                $data = $this->report($token, 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', [
                    'inspectionUrl' => PublicSite::ORIGIN.$path, 'siteUrl' => $site, 'languageCode' => 'en-US',
                ]);
                $status = $data['inspectionResult']['indexStatusResult'] ?? null;
                if (empty($status['verdict'])) {
                    return ['results' => $results, 'error' => 'Inspection unavailable. Check Search Console access and API quota, then retry.'];
                }
                $results[$path] = ['checkedAt' => now()->timestamp]
                    + array_intersect_key($status, array_flip(['verdict', 'coverageState', 'lastCrawlTime', 'googleCanonical']));
                Cache::put($key, $results[$path], now()->addDays(30));
            }
        } catch (Throwable) {
            return ['results' => $results, 'error' => 'Unable to connect. Check the server credentials and try again.'];
        }

        return ['results' => $results];
    }

    private function load(bool $tracking): array
    {
        $site = SiteSettings::get('seo_search_site', PublicSite::ORIGIN.'/');
        $property = SiteSettings::get('seo_property');
        $file = config('services.google_reports.credentials');
        if (! $file || ! is_readable($file)) {
            return ['error' => 'The server needs a Google service account file for reports.'];
        }

        try {
            $credentials = json_decode(file_get_contents($file), true, 16, JSON_THROW_ON_ERROR);
            $keywords = $tracking ? SeoCatalog::keywords() : [];
            $today = now('America/Los_Angeles')->startOfDay()->toImmutable();
            $key = hash('sha256', json_encode([$credentials['client_email'], $site, $property, $tracking, $keywords, $today->toDateString()], JSON_THROW_ON_ERROR));

            return Cache::remember('seo.reports.'.$key, 900, function () use ($credentials, $site, $property, $tracking, $today, $keywords) {
                $token = $this->accessToken($credentials);
                $dates = ['startDate' => $today->subDays(30)->toDateString(), 'endDate' => $today->subDays(3)->toDateString()];
                if ($tracking) {
                    $previous = ['startDate' => $today->subDays(58)->toDateString(), 'endDate' => $today->subDays(31)->toDateString()];

                    return $this->compare($token, $site, $keywords, $dates, $previous);
                }
                $search = $this->report($token, 'https://www.googleapis.com/webmasters/v3/sites/'.rawurlencode($site).'/searchAnalytics/query',
                    [...$dates, 'dimensions' => ['query'], 'rowLimit' => 10]);
                $analytics = $property ? $this->report($token, 'https://analyticsdata.googleapis.com/v1beta/properties/'.$property.':runReport', [
                    'dateRanges' => [$dates],
                    'metrics' => [['name' => 'activeUsers'], ['name' => 'sessions'], ['name' => 'screenPageViews']],
                ]) : null;

                return [
                    ...$dates,
                    'queries' => $search === null ? null : ($search['rows'] ?? []),
                    'metrics' => $analytics === null ? null : array_column($analytics['rows'][0]['metricValues'] ?? [], 'value'),
                ];
            });
        } catch (Throwable) {
            // Never expose credential data, signed assertions or upstream response bodies.
            return ['error' => 'Google authentication failed. Check the service account file and server connection.'];
        }
    }

    private function compare(string $token, string $site, array $terms, array $dates, array $previous): array
    {
        $url = 'https://www.googleapis.com/webmasters/v3/sites/'.rawurlencode($site);
        $expression = '(?i)^('.implode('|', array_map(static fn ($term) => preg_quote($term), $terms)).')$';
        $filters = [
            'type' => 'web', 'dimensions' => ['query'], 'rowLimit' => 100,
            'dimensionFilterGroups' => [['filters' => [[
                'dimension' => 'query', 'operator' => 'includingRegex', 'expression' => $expression,
            ]]]],
        ];
        $window = function (array $dates) use ($token, $url, $filters) {
            $data = $this->report($token, $url.'/searchAnalytics/query', [...$dates, ...$filters]);
            $rows = [];
            foreach ($data['rows'] ?? [] as $row) {
                $rows[mb_strtolower($row['keys'][0])] = [
                    'clicks' => $row['clicks'], 'impressions' => $row['impressions'], 'position' => $row['position'],
                ];
            }

            return [...$dates, 'results' => $data === null ? null : (object) $rows];
        };
        $current = $window($dates);
        $prior = $window($previous);
        $sitemap = ['status' => 'unavailable'];
        try {
            $reply = Http::withToken($token)->withoutRedirecting()->timeout(6)->get(
                $url.'/sitemaps/'.rawurlencode(PublicSite::ORIGIN.'/sitemap.xml')
            );
            if ($reply->successful()) {
                $sitemap = [
                    'status' => $reply->json('isPending') ? 'pending' : 'processed',
                    'downloaded' => $reply->json('lastDownloaded'),
                    'errors' => (int) $reply->json('errors'), 'warnings' => (int) $reply->json('warnings'),
                ];
            } elseif ($reply->status() === 404) {
                $sitemap = ['status' => 'missing'];
            }
        } catch (Throwable) {
            // Query data is still useful when sitemap access is unavailable.
        }

        return ['keywords' => $terms, 'current' => $current, 'previous' => $prior, 'sitemap' => $sitemap];
    }

    private function report(string $token, string $url, array $body): ?array
    {
        try {
            $response = Http::withToken($token)->withoutRedirecting()->timeout(8)->post($url, $body);

            return $response->successful() ? $response->json() : null;
        } catch (Throwable) {
            return null;
        }
    }

    private function accessToken(array $credentials): string
    {
        $encode = static fn ($bytes) => rtrim(strtr(base64_encode($bytes), '+/', '-_'), '=');
        $claims = [
            'iss' => $credentials['client_email'], 'aud' => self::TOKEN_URL,
            'scope' => 'https://www.googleapis.com/auth/webmasters.readonly https://www.googleapis.com/auth/analytics.readonly',
            'iat' => time(), 'exp' => time() + 3600,
        ];
        $input = $encode('{"alg":"RS256","typ":"JWT"}').'.'.$encode(json_encode($claims, JSON_THROW_ON_ERROR));
        if (! openssl_sign($input, $signature, $credentials['private_key'], OPENSSL_ALGO_SHA256)) {
            throw new \RuntimeException('Invalid signing key.');
        }

        return Http::asForm()->withoutRedirecting()->timeout(8)->post(self::TOKEN_URL, [
            'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            'assertion' => $input.'.'.$encode($signature),
        ])->throw()->json('access_token');
    }
}
