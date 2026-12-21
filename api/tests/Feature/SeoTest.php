<?php

namespace Tests\Feature;

use App\Models\SeoPage;
use App\Models\Service;
use App\Models\User;
use App\Support\SiteSettings;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SeoTest extends TestCase
{
    use RefreshDatabase;

    private const ADMIN = '/api/v1/admin/seo';

    private const ENTRY = [
        'kind' => 'routes', 'slug' => 'test-pune', 'origin' => 'Mumbai', 'destination' => 'Pune',
        'heading' => 'Mumbai to Pune movers', 'summary' => 'Pickup and delivery',
        'body' => 'Plan for </script><script>example()</script>', 'published' => false,
        'meta_title' => 'Mumbai to Pune | Moving options', 'meta_description' => 'Compare shared and dedicated trucks.',
    ];

    protected function setUp(): void
    {
        parent::setUp();
        if (! is_file(config('app.site_template'))) {
            config(['app.site_template' => base_path('../web/index.html')]);
        }
        config(['services.google_reports.credentials' => null]);
        Http::preventStrayRequests();
    }

    private function admin(bool $super = false): void
    {
        Sanctum::actingAs(User::factory()->create(['is_admin' => true, 'is_super_admin' => $super]));
    }

    public function test_regular_admin_cannot_read_or_change_seo(): void
    {
        $this->getJson(self::ADMIN)->assertUnauthorized();
        $this->admin();
        $draft = SeoPage::create(self::ENTRY);
        $entries = self::ADMIN.'/entries';
        $this->getJson(self::ADMIN)->assertForbidden();
        $this->putJson(self::ADMIN.'/pages/home', ['meta_title' => 'Changed', 'meta_description' => null])->assertForbidden();
        $this->postJson($entries, [...self::ENTRY, 'slug' => 'another-draft'])->assertForbidden();
        $this->putJson($entries.'/'.$draft->id, [...self::ENTRY, 'published' => true])->assertForbidden();
        $this->deleteJson($entries.'/'.$draft->id)->assertForbidden();
        $this->assertDatabaseHas('seo_pages', ['id' => $draft->id, 'published' => false]);
        $this->putJson(self::ADMIN.'/google')->assertForbidden();
        $this->getJson(self::ADMIN.'/reports')->assertForbidden();
        $this->getJson(self::ADMIN.'/tracking')->assertForbidden();
        $this->postJson(self::ADMIN.'/inspect', ['paths' => ['/']])->assertForbidden();
        $this->putJson(self::ADMIN.'/listings')->assertForbidden();
        $this->getJson('/api/v1/seo')->assertOk()->assertDontSee('test-pune');
    }

    public function test_super_admin_can_access_seo_and_configure_google(): void
    {
        $url = self::ADMIN.'/google';
        $this->admin(true);
        $this->getJson(self::ADMIN)->assertOk()->assertJsonStructure(['pages', 'entries', 'local', 'google']);
        $data = ['measurement' => 'G-ABCDEFGHIJ', 'verification' => 'test_ABC', 'property' => '123456', 'search_site' => 'https://gharshift.in/'];
        $this->putJson($url, [...$data, 'measurement' => '<script>'])->assertUnprocessable();
        $this->putJson($url, $data)->assertOk()->assertJsonPath('google.credentials', false);
        $this->get('/')->assertSee('name="google-site-verification" content="test_ABC"', false);
        $this->get('/admin')->assertDontSee('G-ABCDEFGHIJ');
        $this->getJson('/api/v1/seo')->assertJsonPath('measurement', 'G-ABCDEFGHIJ')->assertDontSee('123456');
        $this->getJson(self::ADMIN.'/reports')->assertJsonStructure(['error']);
        $this->putJson($url, [...$data, 'measurement' => null, 'verification' => null])->assertOk();
        $this->get('/')->assertDontSee('google-site-verification')->assertDontSee('G-ABCDEFGHIJ');
    }

    public function test_google_reports_use_read_only_apis_and_cache_the_result(): void
    {
        $this->admin(true);
        $file = tempnam(sys_get_temp_dir(), 'seo-test');
        try {
            $key = openssl_pkey_new(['private_key_bits' => 2048, 'private_key_type' => OPENSSL_KEYTYPE_RSA]);
            openssl_pkey_export($key, $pem);
            file_put_contents($file, json_encode(['client_email' => 'reports@example.org', 'private_key' => $pem]));
            config(['services.google_reports.credentials' => $file]);
            SiteSettings::set(['seo_property' => '1234567', 'seo_search_site' => 'sc-domain:gharshift.in']);
            Http::fake([
                'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect' => Http::response([
                    'inspectionResult' => ['indexStatusResult' => ['verdict' => 'PASS', 'coverageState' => 'Indexed']],
                ]),
                'https://oauth2.googleapis.com/token' => Http::response(['access_token' => 'fake-test-token']),
                'https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Agharshift.in/searchAnalytics/query' => Http::response([
                    'rows' => [['keys' => ['house shifting'], 'clicks' => 3, 'position' => 5, 'impressions' => 6, 'ctr' => 0.5]],
                ]),
                'https://analyticsdata.googleapis.com/v1beta/properties/1234567:runReport' => Http::response([
                    'rows' => [['metricValues' => [['value' => '18'], ['value' => '23'], ['value' => '43']]]],
                ]),
            ]);
            $this->getJson(self::ADMIN.'/reports')->assertOk()->assertJsonPath('queries.0.clicks', 3)
                ->assertJsonPath('metrics.2', '43')->assertDontSee('fake-test-token');
            $this->getJson(self::ADMIN.'/reports')->assertOk();
            Http::assertSentCount(3);
            $url = self::ADMIN.'/inspect';
            $this->postJson($url, ['paths' => ['/admin']])->assertUnprocessable();
            $this->postJson($url, ['paths' => ['https://example.org/']])->assertUnprocessable();
            $this->postJson($url, ['paths' => ['/']])->assertOk()->assertJsonPath('results./.verdict', 'PASS')
                ->assertDontSee('fake-test-token');
            $this->postJson($url, ['paths' => ['/']])->assertOk();
            $this->getJson(self::ADMIN)->assertOk()->assertJsonPath('google.inspections./.verdict', 'PASS')
                ->assertJsonStructure(['google' => ['inspections' => ['/' => ['checkedAt']]]]);
            $this->postJson($url, ['paths' => ['/']])->assertOk()->assertJsonPath('results./.verdict', 'PASS');
            Http::assertSentCount(5);
            $this->travel(16)->minutes();
            $this->getJson(self::ADMIN)->assertJsonPath('google.inspections./.verdict', 'PASS');
            SiteSettings::set(['seo_search_site' => 'https://gharshift.in/']);
            $this->getJson(self::ADMIN)->assertJsonMissingPath('google.inspections./');
            SiteSettings::set(['seo_search_site' => 'sc-domain:gharshift.in']);
            $this->travel(31)->days();
            $this->getJson(self::ADMIN)->assertJsonMissingPath('google.inspections./');
            Http::assertSent(fn ($r) => str_ends_with($r->url(), 'index:inspect') && $r['siteUrl'] === 'sc-domain:gharshift.in' && $r['inspectionUrl'] === 'https://gharshift.in/');
        } finally {
            unlink($file);
        }
    }

    public function test_local_listing_records_require_confirmation_and_remain_private(): void
    {
        $this->admin(true);
        $endpoint = self::ADMIN.'/listings';
        $row = ['name' => 'Local partner', 'state' => 'live', 'checked' => null, 'url' => null];
        $this->putJson($endpoint, ['listings' => [$row]])->assertUnprocessable();
        $row = [...$row, 'checked' => now()->toDateString(), 'url' => 'https://partner.example.org/movers'];
        $this->putJson($endpoint, ['listings' => [[...$row, 'url' => 'javascript:invalid']]])->assertUnprocessable();
        $this->putJson($endpoint, ['listings' => [$row]])->assertOk()->assertJsonPath('local.listings.0.state', 'live');
        $link = 'https://g.page/r/example-id/review';
        $this->putJson($endpoint, ['listings' => [$row], 'review_url' => 'https://g.page.example.org/r/example-id/review'])
            ->assertJsonValidationErrors('review_url');
        $this->putJson($endpoint, ['listings' => [$row], 'review_url' => $link])
            ->assertOk()->assertJsonPath('local.review_url', $link);
        $this->get('/')->assertDontSee($link);
        $this->getJson('/api/v1/seo')->assertDontSee('g.page');
        $this->getJson(self::ADMIN)->assertJsonPath('local.listings.0.url', $row['url']);
        $this->getJson('/api/v1/seo')->assertDontSee('partner.example.org');
        $this->get('/')->assertDontSee('partner.example.org');
    }

    public function test_only_confirmed_opt_in_business_profiles_appear_in_schema(): void
    {
        $this->admin(true);
        $endpoint = self::ADMIN.'/listings';
        $row = ['name' => 'Business profile', 'url' => 'https://directory.example.org/gharshift',
            'checked' => now()->toDateString(), 'official' => true, 'state' => 'pending'];
        $this->putJson($endpoint, ['listings' => [$row]])->assertUnprocessable();
        $row['state'] = 'live';
        $this->putJson($endpoint, ['listings' => [$row]])->assertOk();
        $this->get('/')->assertSee('"sameAs":["https://directory.example.org/gharshift"]', false);
        $this->putJson($endpoint, ['listings' => [[...$row, 'official' => false]]])->assertOk();
        $this->get('/')->assertDontSee('directory.example.org');
    }

    public function test_tracking_compares_exact_searches_and_preserves_missing_results(): void
    {
        $this->admin(true);
        $settings = ['verification' => null, 'property' => null, 'measurement' => null, 'search_site' => 'https://gharshift.in/'];
        $this->putJson(self::ADMIN.'/google', [...$settings, 'keywords' => ['Mumbai', 'mumbai']])->assertUnprocessable();
        $this->putJson(self::ADMIN.'/google', [...$settings, 'keywords' => array_map(fn ($n) => 'query '.$n, range(1, 51))])->assertUnprocessable();
        $this->putJson(self::ADMIN.'/google', [...$settings, 'keywords' => array_map(fn ($n) => 'query '.$n, range(1, 50))])->assertOk();
        $this->putJson(self::ADMIN.'/google', [...$settings, 'keywords' => ['Packers (Mumbai)', 'moving in thane']])
            ->assertOk()->assertJsonPath('google.keywords.0', 'packers (mumbai)');
        $this->getJson(self::ADMIN.'/tracking')->assertJsonStructure(['error']);
        $this->get('/')->assertDontSee('packers (mumbai)');
        $file = tempnam(sys_get_temp_dir(), 'tracking-test');
        try {
            $key = openssl_pkey_new(['private_key_bits' => 2048, 'private_key_type' => OPENSSL_KEYTYPE_RSA]);
            openssl_pkey_export($key, $pem);
            file_put_contents($file, json_encode(['client_email' => 'reports@example.org', 'private_key' => $pem]));
            config(['services.google_reports.credentials' => $file]);
            $base = 'https://www.googleapis.com/webmasters/v3/sites/https%3A%2F%2Fgharshift.in%2F/';
            $query = $base.'searchAnalytics/query';
            $sitemap = $base.'sitemaps/https%3A%2F%2Fgharshift.in%2Fsitemap.xml';
            $row = ['keys' => ['packers (mumbai)'], 'clicks' => 3, 'position' => 5.4, 'impressions' => 20];
            Http::fake([
                'https://oauth2.googleapis.com/token' => Http::response(['access_token' => 'temporary-token']),
                $query => Http::sequence()->push(['rows' => [$row]])->push(['rows' => [[...$row, 'position' => 8.3]]])
                    ->push([], 403)->push([]),
                $sitemap => Http::sequence()->push(['isPending' => false, 'lastDownloaded' => '2026-01-01', 'errors' => '0'])->push([], 404),
            ]);
            $this->travelTo('2026-02-04 12:00:00 UTC');
            $this->getJson(self::ADMIN.'/tracking')->assertOk()
                ->assertJsonPath('current.startDate', '2026-01-05')->assertJsonPath('current.endDate', '2026-02-01')
                ->assertJsonPath('previous.startDate', '2025-12-08')->assertJsonPath('previous.endDate', '2026-01-04')
                ->assertJsonPath('current.results.packers (mumbai).position', 5.4)
                ->assertJsonPath('previous.results.packers (mumbai).position', 8.3)
                ->assertJsonMissingPath('current.results.moving in thane')->assertJsonPath('sitemap.status', 'processed')
                ->assertDontSee('temporary-token');
            Http::assertSent(fn ($request) => $request->url() === $query &&
                $request['dimensionFilterGroups'][0]['filters'][0]['expression'] === '(?i)^(packers \(mumbai\)|moving in thane)$');
            Http::assertSent(fn ($request) => $request->url() === $sitemap && $request->method() === 'GET');
            $this->getJson(self::ADMIN.'/tracking')->assertOk();
            Http::assertSentCount(4);
            $this->putJson(self::ADMIN.'/google', [...$settings, 'keywords' => ['home shifting']])->assertOk();
            $this->getJson(self::ADMIN.'/tracking')->assertOk()->assertJsonPath('current.results', null)
                ->assertJsonPath('previous.results', [])->assertJsonPath('sitemap.status', 'missing');
            Http::assertSentCount(8);
        } finally {
            unlink($file);
        }
    }

    public function test_custom_metadata_changes_only_search_fields_and_survives_service_rename(): void
    {
        $this->admin(true);
        $base = self::ADMIN.'/pages/';
        $meta = ['meta_title' => 'Move & pack', 'meta_description' => 'A "custom" summary.'];
        $this->putJson($base.'admin', $meta)->assertNotFound();
        $this->putJson($base.'home', $meta)->assertOk();
        $this->get('/')->assertSee('<title>Move &amp; pack</title>', false)
            ->assertSee('content="A &quot;custom&quot; summary."', false)
            ->assertSee('<h1>Packers and Movers in Mumbai</h1>', false);
        $this->putJson($base.'home', ['meta_title' => '', 'meta_description' => ''])->assertOk();
        $this->get('/')->assertDontSee('Move &amp; pack', false);
        $service = Service::create(['name' => 'Office', 'slug' => 'office', 'summary' => 'Office transport', 'description' => 'More details']);
        $this->putJson($base.'service_'.$service->id, $meta)->assertOk();
        $service->update(['slug' => 'offices']);
        $this->get('/services/offices')->assertSee('Move & pack')->assertSee('Office transport');
        $this->assertDatabaseHas('activity_logs', ['action' => 'PUT seo/pages/home']);
    }

    public function test_draft_publish_unpublish_and_delete(): void
    {
        // Exercise the first and last published route transitions.
        SeoPage::query()->update(['published' => false]);
        $this->admin(true);
        $url = self::ADMIN.'/entries';
        $path = '/routes/test-pune';
        $before = SeoPage::count();
        $basePages = 7 + Service::active()->count();
        $id = $this->postJson($url, self::ENTRY)->assertOk()->assertJsonPath('total', $basePages)->json('entries.0.id');
        $this->get('/')->assertDontSee('test-pune');
        $this->get($path)->assertNotFound();
        $this->get('/routes')->assertNotFound();
        $this->getJson('/api/v1/seo'.$path)->assertNotFound();
        $this->get('/sitemap.xml')->assertDontSee('/routes');
        $this->postJson($url, self::ENTRY)->assertUnprocessable();
        $live = [...self::ENTRY, 'published' => true];
        $this->putJson("$url/$id", $live)->assertOk()->assertJsonPath('total', $basePages + 2);
        $this->get('/')->assertSee('href="/routes"', false);
        $this->get('/routes')->assertOk()->assertSee('href="'.$path.'"', false);
        $this->get($path)->assertOk()->assertSee('<title>Mumbai to Pune | Moving options</title>', false)
            ->assertSee('Compare shared and dedicated trucks.')->assertSee('Pickup and delivery')
            ->assertSee('BreadcrumbList')->assertDontSee('<script>example()', false);
        $this->getJson('/api/v1/seo'.$path)->assertJsonPath('body', self::ENTRY['body']);
        $this->get('/sitemap.xml')->assertSee($path);
        $this->deleteJson("$url/$id")->assertUnprocessable();
        $this->putJson("$url/$id", self::ENTRY)->assertOk();
        $this->putJson("$url/$id", [...self::ENTRY, 'slug' => 'different'])->assertUnprocessable();
        $this->get('/sitemap.xml')->assertDontSee('/routes');
        $this->get($path)->assertNotFound();
        $this->deleteJson("$url/$id")->assertOk()->assertJsonCount($before, 'entries');
    }

    public function test_locations_and_route_validation(): void
    {
        $this->admin(true);
        $url = self::ADMIN.'/entries';
        $this->postJson($url, [...self::ENTRY, 'slug' => '../admin', 'destination' => null])->assertJsonValidationErrors(['slug', 'destination']);
        $this->postJson($url, [...self::ENTRY, 'destination' => 'mumbai'])->assertJsonValidationErrors(['destination']);
        $this->postJson($url, [...self::ENTRY, 'kind' => 'locations', 'destination' => null, 'slug' => 'mumbai', 'published' => true])->assertOk();
        $this->get('/locations/mumbai')->assertOk()->assertSee('https://gharshift.in/locations/mumbai');
        $this->get('/locations')->assertOk()->assertSee('Service areas');
        $this->get('/sitemap.xml')->assertSee('/locations/mumbai');
    }
}
