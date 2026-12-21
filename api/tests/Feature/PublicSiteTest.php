<?php

namespace Tests\Feature;

use App\Models\SeoPage;
use App\Models\Service;
use App\Support\SiteSettings;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicSiteTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // Exercise the production template in CI, also support running before npm build.
        if (! is_file(config('app.site_template'))) {
            config(['app.site_template' => base_path('../web/index.html')]);
        }
        config(['company.phone' => '+91 90000 00000', 'company.whatsapp' => '919000000000',
            'company.email' => 'hello@example.com', 'company.address' => 'Office address, Andheri East, Mumbai 400069']);
        SiteSettings::set(['short_name' => 'GharShift', 'name' => 'GharShift Packers & Movers']);
    }

    private function service(): Service
    {
        return Service::create([
            'slug' => 'home-shifting', 'name' => 'Home & Furniture', 'is_active' => true,
            'summary' => 'Move "large" items safely', 'description' => 'Wrap </script><script>example()</script>',
            'highlights' => ['Packing', 'Unpacking'],
        ]);
    }

    public function test_every_sitemap_link_has_a_matching_canonical_and_server_content(): void
    {
        $this->service();
        $map = $this->get('/sitemap.xml')->assertOk()
            ->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
            ->assertDontSee('/admin')->assertDontSee('/api/');
        $urls = simplexml_load_string($map->getContent())->url;
        $this->assertCount(7 + Service::active()->count() + 2 + SeoPage::where('published', true)->count(), $urls);
        foreach ($urls as $entry) {
            $url = (string) $entry->loc;
            $page = $this->get(parse_url($url, PHP_URL_PATH).'?utm_source=test')->assertOk()
                ->assertSee('<link rel="canonical" href="'.$url.'">', false)
                ->assertSee('property="og:url" content="'.$url.'"', false)
                ->assertSee('<h1>', false)->assertDontSee('noindex')->assertDontSee('utm_source')
                ->assertDontSee('ShiftEasy')->assertDontSee('hello@example.com')->assertDontSee('9000000000')
                ->assertDontSee('Office address, Andheri');
            $this->assertSame(1, substr_count($page->getContent(), '<title>'));
            $this->assertSame(1, substr_count($page->getContent(), 'name="description"'));
        }
    }

    public function test_service_changes_affect_the_sitemap_page_and_index_links_together(): void
    {
        $service = $this->service();
        $this->get('/')->assertOk()->assertSee('href="/services/home-shifting"', false);
        $this->get('/services/home-shifting')->assertOk()->assertSee('Home & Furniture in Mumbai | GharShift')
            ->assertSee('Move "large" items safely')->assertSee('Unpacking')->assertSee('BreadcrumbList')
            ->assertDontSee('<script>example()', false);
        $service->update(['is_active' => false]);
        $this->get('/sitemap.xml')->assertDontSee('home-shifting');
        $this->get('/')->assertDontSee('home-shifting');
        $this->get('/services/home-shifting')->assertNotFound()->assertDontSee('rel="canonical"', false);
    }

    public function test_admin_and_missing_urls_are_not_indexable_and_apis_stay_json(): void
    {
        $this->get('/admin/login')->assertOk()->assertHeader('X-Robots-Tag', 'noindex, nofollow')
            ->assertDontSee('rel="canonical"', false)->assertDontSee('MovingCompany');
        $this->get('/missing')->assertNotFound()->assertHeader('X-Robots-Tag', 'noindex, nofollow');
        $this->getJson('/api/v1/services')->assertOk()->assertJson(['data' => []]);
        $this->getJson('/api/v1/missing')->assertNotFound()->assertHeader('Content-Type', 'application/json');
    }

    public function test_only_real_public_settings_are_returned(): void
    {
        $this->getJson('/api/v1/settings')->assertOk()->assertJsonPath('data.phone', '')
            ->assertJsonPath('data.email', '')->assertJsonPath('data.whatsapp', '')->assertJsonPath('data.map_query', null);
        SiteSettings::set(['email' => 'office@example.org', 'phone' => '9876543210', 'mail_host' => 'private.example.org']);
        $this->get('/')->assertSee('office@example.org')->assertSee('tel:9876543210')->assertDontSee('private.example.org');
    }
}
