<?php

namespace Tests\Feature;

use App\Models\SeoPage;
use App\Models\Service;
use App\Models\ServiceArea;
use App\Models\Testimonial;
use App\Support\SeoCatalog;
use App\Support\SiteSettings;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CoverageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        if (! is_file(config('app.site_template'))) {
            config(['app.site_template' => base_path('../web/index.html')]);
        }
        $this->seed();
    }

    public function test_pickup_directory_works_without_publishing_draft_pages(): void
    {
        SeoPage::query()->update(['published' => false]);
        $entries = SeoPage::all();
        $this->assertCount(22, $entries->where('kind', 'locations'));
        $this->assertCount(7, $entries->where('kind', 'routes'));
        $this->assertCount(0, $entries->where('published', true));
        $this->get('/sitemap.xml')->assertOk()->assertSee('/locations</loc>', false)
            ->assertDontSee('/locations/')->assertDontSee('/routes');
        $this->get('/routes/mumbai-to-pune')->assertNotFound();
        $this->get('/api/v1/seo')->assertOk()->assertDontSee('mumbai-to-pune');
        $this->get('/')->assertOk()->assertSee('href="/locations"', false);
        $html = $this->get('/locations')->assertOk()->assertDontSee('/locations/andheri')
            ->assertSee('/get-quote?from=Andheri%2C%20Mumbai', false)->getContent();
        $this->assertSame(43, substr_count($html, 'href="/get-quote?from='));
        ServiceArea::whereSlug('andheri')->update(['is_active' => false]);
        $this->get('/locations')->assertOk()->assertDontSee('from=Andheri');
        $entry = $entries->first();
        $entry->update(['heading' => 'Edited by the owner']);
        (require database_path('migrations/2026_12_18_010000_prepare_coverage_pages.php'))->up();
        $this->assertSame('Edited by the owner', $entry->fresh()->heading);
        $this->assertSame(29, SeoPage::count());
    }

    public function test_published_pages_have_consistent_links_headings_and_metadata(): void
    {
        $this->assertSame(29, SeoPage::where('published', true)->whereNotNull('first_published_at')->count());
        $entries = SeoPage::all();
        $this->assertCount(29, $entries->unique('meta_title'));
        $this->assertCount(29, $entries->unique('meta_description'));
        $map = $this->get('/sitemap.xml')->assertOk();
        $this->assertCount(46, simplexml_load_string($map->getContent())->url);
        $this->get('/')->assertOk()->assertSee('href="/locations/thane-west"', false)
            ->assertSee('href="/locations/navi-mumbai"', false)->assertSee('href="/routes/mumbai-to-pune"', false)
            ->assertSee('Can I book packers and movers near me?');
        $this->assertCount(SeoCatalog::dashboard(false)['total'], simplexml_load_string($map->getContent())->url);
        $this->get('/services/home-shifting')->assertOk()->assertSee('href="/locations/andheri"', false);
        $this->get('/services/car-bike-transport')->assertOk()
            ->assertSee('How do I get a car or bike transport quote from Mumbai?')
            ->assertSee('odometer reading')->assertDontSee('priority workstations');
        $this->get('/services/intercity-moving')->assertOk()->assertSee('href="/routes/', false);
        foreach ($entries as $entry) {
            $map->assertSee($entry->path().'</loc>', false);
            $service = $entry->kind === 'locations' ? 'home-shifting' : 'intercity-moving';
            $page = $this->get($entry->path())->assertOk()
                ->assertSee('<title>'.e($entry->meta_title).'</title>', false)
                ->assertSee($entry->meta_description)
                ->assertSee('"areaServed"', false)
                ->assertSee('href="/services/'.$service.'"', false)
                ->assertDontSee('<a href="'.$entry->path().'"', false);
            preg_match_all('/^## (.+)$/m', $entry->body, $matches);
            $this->assertCount(3, $matches[1]);
            foreach ($matches[1] as $heading) {
                $page->assertSee('<h2>'.e($heading).'</h2>', false);
            }
        }
        Service::whereSlug('intercity-moving')->update(['is_active' => false]);
        $this->get('/routes/mumbai-to-pune')->assertOk()->assertDontSee('href="/services/intercity-moving"', false);
    }

    public function test_home_guide_is_readable_before_javascript_and_only_public_data_is_embedded(): void
    {
        $review = ['name' => 'Test', 'location' => 'Mumbai', 'move_type' => 'Home', 'rating' => 5];
        Testimonial::create($review + ['message' => 'Private test entry', 'is_published' => false]);
        Testimonial::create($review + ['message' => 'Published <example>', 'is_published' => true]);
        $response = $this->get('/')->assertOk()->assertDontSee('Private test entry')->assertDontSee('Published <example>', false);
        $html = explode('<script id="site-data"', $response->getContent())[0];
        $this->assertStringContainsString('Published &lt;example&gt;', $html);
        $copy = json_decode(file_get_contents(resource_path('seo/mumbai-home.json')), true, 512, JSON_THROW_ON_ERROR);
        foreach (['moves', 'packing', 'promises', 'steps', 'reasons', 'faqs'] as $group) {
            foreach ($copy[$group] as $item) {
                $this->assertStringContainsString(e($item['title'] ?? $item['q']), $html);
                $this->assertStringContainsString(e($item['text'] ?? $item['a']), $html);
            }
        }
        foreach (['1rk', '1bhk', '2bhk', '3bhk'] as $size) {
            $this->assertStringContainsString('href="/get-quote?source=home-rates&amp;size='.$size.'"', $html);
        }
        $this->assertStringContainsString('₹4,000 – ₹7,000', $html);
        $this->assertStringContainsString('₹13,000 – ₹24,000', $html);
        Service::whereIn('slug', ['home-shifting', 'office-relocation'])->update(['is_active' => false]);
        $this->get('/')->assertDontSee('source=home-rates')->assertDontSee('<h3>Corporate relocation</h3>', false)
            ->assertDontSee('href="/services/office-relocation"', false);
    }

    public function test_neighbourhood_guides_keep_owner_changes_and_unpublished_links_disappear(): void
    {
        $migration = require database_path('migrations/2026_12_21_020000_publish_neighbourhood_moving_guides.php');
        foreach (['worli', 'lower-parel', 'bhandup', 'nerul'] as $slug) {
            $this->get('/sitemap.xml')->assertSee('/locations/'.$slug.'</loc>', false);
        }
        $this->get('/services/office-relocation')->assertSee('href="/locations/lower-parel"', false);
        $nerul = SeoPage::whereSlug('nerul')->firstOrFail();
        $nerul->update(['heading' => 'Edited draft', 'published' => false]);
        $migration->up();
        $this->assertSame('Edited draft', $nerul->fresh()->heading);
        $this->assertFalse($nerul->fresh()->published);
        $this->get('/locations/navi-mumbai')->assertDontSee('href="/locations/nerul"', false);
        $this->get('/sitemap.xml')->assertDontSee('/locations/nerul');
    }

    public function test_local_move_plans_are_linked_in_public_html_and_navigation(): void
    {
        $plans = $this->getJson('/api/v1/seo')->assertOk()->json('plans');
        $targets = [
            '/locations/kurla', '/locations/thane-west', '/locations/navi-mumbai',
            '/services/home-shifting', '/services/office-relocation',
            '/services/car-bike-transport', '/routes/mumbai-to-pune',
        ];
        $home = $this->get('/')->assertOk();
        foreach ($targets as $target) {
            $home->assertSee('href="'.$target.'"', false);
            $page = $this->get($target)->assertOk();
            $html = explode('<script id="site-data"', $page->getContent())[0];
            $this->assertStringContainsString('<h2>'.e($plans[$target]['title']).'</h2>', $html);
            foreach ($plans[$target]['links'] as $path => $label) {
                $this->assertStringContainsString('href="'.$path.'">'.e($label).'</a>', $html);
            }
        }

        SeoPage::whereSlug('kurla')->update(['published' => false]);
        Service::whereSlug('office-relocation')->update(['is_active' => false]);
        $this->getJson('/api/v1/seo')->assertDontSee('Office pickups in Kurla')
            ->assertDontSee('Home and office shifting in Kurla');
        $this->get('/locations/navi-mumbai')->assertDontSee('href="/services/office-relocation"', false);
        $this->get('/services/home-shifting')->assertDontSee('href="/locations/kurla"', false);
    }

    public function test_thane_and_mumbai_search_targets_keep_their_urls_and_owner_edits(): void
    {
        $migration = require database_path('migrations/2026_12_22_020000_expand_thane_service_area.php');
        $this->get('/locations/thane-west')->assertOk()->assertSee('<h1>Packers and Movers in Thane</h1>', false)
            ->assertSee('Thane East and Thane West')->assertSee('Kopri')->assertSee('href="/moving-charges-mumbai"', false);
        $this->get('/services/office-relocation')->assertOk()->assertSee('<h1>Office Shifting in Mumbai</h1>', false);
        $this->get('/')->assertSee('href="/locations/thane-west">Packers and movers in Thane</a>', false);
        $area = SeoPage::whereSlug('thane-west')->firstOrFail();
        $this->assertSame('Thane', $area->origin);
        $migration->down();
        $this->assertSame('Thane West', $area->refresh()->origin);
        $area->update(['meta_title' => 'Custom title', 'published' => false]);
        $migration->up();
        $this->assertSame('Custom title', $area->refresh()->meta_title);
        $this->assertFalse($area->published);
        $this->assertSame('Thane', $area->origin);
        $this->get('/')->assertDontSee('href="/locations/thane-west"', false);
    }

    public function test_search_title_migration_changes_only_original_titles(): void
    {
        $migration = require database_path('migrations/2026_12_23_010000_match_search_titles_to_demand.php');
        $migration->down();
        $service = Service::whereSlug('home-shifting')->firstOrFail();
        SiteSettings::set(['seo_service_'.$service->id => '{"meta_title":"Home Shifting Services in Mumbai | GharShift","meta_description":"Kept"}']);
        SeoPage::whereSlug('malad')->update(['meta_title' => 'Owner title']);
        $migration->up();
        $this->get('/services/home-shifting')->assertSee('content="Kept"', false)
            ->assertSee('<title>House &amp; Home Shifting Services in Mumbai | GharShift</title>', false);
        foreach (['borivali', 'kandivali', 'goregaon', 'mulund', 'dadar', 'ghatkopar', 'bhandup'] as $slug) {
            $this->get('/locations/'.$slug)->assertSee(' East &amp; West | GharShift</title>', false);
        }
        $this->assertSame('Owner title', SeoPage::whereSlug('malad')->value('meta_title'));
    }

    public function test_area_and_route_guides_link_to_relevant_published_pages_in_both_renderers(): void
    {
        $seo = $this->getJson('/api/v1/seo')->assertOk()->json();
        $this->assertCount(29, $seo['related']);
        $this->assertContains('/locations/sion', $seo['related']['/locations/kurla']);
        $this->assertContains('/routes/mumbai-to-nashik', $seo['related']['/routes/mumbai-to-pune']);
        foreach ($seo['related'] as $page => $targets) {
            $html = explode('<script id="site-data"', $this->get($page)->assertOk()->getContent())[0];
            $this->assertNotEmpty($targets);
            foreach ($targets as $target) {
                $this->assertNotSame($page, $target);
                $this->assertSame($seo['items'][$page]['kind'], $seo['items'][$target]['kind']);
                $this->assertSame(1, substr_count($html, 'href="'.$target.'"'), $page.' to '.$target);
            }
        }
        $this->get('/locations/kurla')->assertSee('href="/locations/chembur"', false)
            ->assertSee('<h3>Moving a 1 BHK from Kurla East to Chembur</h3>', false);
        $this->get('/services/home-shifting')->assertSee('₹6,000 – ₹11,000')->assertSee('₹9,000 – ₹16,000');
        $this->get('/services/office-relocation')->assertSee('20-seat office move to BKC')->assertDontSee('₹6,000 – ₹11,000');
        SeoPage::whereIn('slug', ['sion', 'chembur', 'mumbai-to-nashik'])->update(['published' => false]);
        $this->get('/locations/kurla')->assertDontSee('href="/locations/sion"', false)
            ->assertDontSee('href="/locations/chembur"', false);
        $this->get('/routes/mumbai-to-pune')->assertDontSee('href="/routes/mumbai-to-nashik"', false);
    }

    public function test_deploy_publishes_only_confirmed_original_drafts_and_preserves_chembur(): void
    {
        // Recreate the original seed copy checked by the older publication migration.
        (require database_path('migrations/2026_12_23_010000_match_search_titles_to_demand.php'))->down();
        (require database_path('migrations/2026_12_22_020000_expand_thane_service_area.php'))->down();
        $migration = require database_path('migrations/2026_12_20_000000_publish_confirmed_coverage_pages.php');
        $chembur = SeoPage::whereSlug('chembur')->firstOrFail();
        $chembur->update(['summary' => 'Updated by owner']);
        SeoPage::where('slug', '!=', 'chembur')->update(['published' => false, 'first_published_at' => null]);
        $this->assertSame(17, SeoCatalog::dashboard(false)['total']);
        $migration->up();
        $this->assertSame(32, SeoCatalog::dashboard(false)['total']);
        $this->assertSame($chembur->getRawOriginal(), $chembur->fresh()->getRawOriginal());

        SeoPage::whereSlug('powai')->update(['published' => false]);
        SeoPage::whereSlug('thane-west')->update(['published' => false, 'first_published_at' => null, 'body' => 'Unfinished']);
        $custom = $chembur->replicate();
        $custom->fill(['slug' => 'new-draft', 'published' => false, 'first_published_at' => null])->save();
        $migration->up();
        $this->assertSame(13, SeoPage::where('published', true)->count());
        $this->get('/sitemap.xml')->assertDontSee('/locations/powai')->assertDontSee('/locations/thane-west')
            ->assertDontSee('new-draft');
        $this->get('/services/home-shifting')->assertDontSee('href="/locations/thane-west"', false)
            ->assertDontSee('Unfinished');
    }

    public function test_mumbai_area_migration_preserves_owner_edits_and_custom_searches(): void
    {
        $area = SeoPage::whereSlug('kurla')->firstOrFail();
        $area->update(['heading' => 'Custom heading', 'published' => false]);
        SiteSettings::set(['seo_keywords' => ['Custom query']]);
        $migration = require database_path('migrations/2026_12_20_030000_publish_mumbai_areas.php');
        $migration->up();
        $migration->up();
        $this->assertSame('Custom heading', $area->fresh()->heading);
        $this->assertFalse($area->fresh()->published);
        $this->assertSame(29, SeoPage::count());
        $this->assertSame('Custom query', SeoCatalog::keywords()[0]);
        $this->assertCount(30, SeoCatalog::keywords());
        $this->get('/')->assertDontSee('href="/locations/kurla"', false);
        $this->get('/services/office-relocation')->assertSee('href="/locations/bkc"', false);
        $this->get('/services/home-shifting')->assertSee('Can I move just one fridge');
    }

    public function test_new_area_migration_respects_edits_and_existing_keywords(): void
    {
        $this->assertSame([...SeoCatalog::DEFAULT_KEYWORDS, ...SeoCatalog::LOCAL_SEARCHES], SeoCatalog::keywords());
        $area = SeoPage::whereSlug('malad')->firstOrFail();
        $area->update(['published' => false, 'heading' => 'Saved draft']);
        SiteSettings::set(['seo_keywords' => ['Custom query', 'Home Shifting Mumbai']]);
        $migration = require database_path('migrations/2026_12_21_010000_expand_local_moving_coverage.php');
        $migration->up();
        $migration->up();
        $this->assertSame('Saved draft', $area->fresh()->heading);
        $this->assertFalse($area->fresh()->published);
        $this->assertCount(21, SeoCatalog::keywords());
        $this->assertSame('Custom query', SeoCatalog::keywords()[0]);
        $this->get('/sitemap.xml')->assertDontSee('/locations/malad')->assertSee('/locations/goregaon');
    }

    public function test_local_charges_match_the_estimator_and_link_to_size_specific_quotes(): void
    {
        $this->get('/')->assertSee('href="/moving-charges-mumbai"', false);
        $page = $this->get('/moving-charges-mumbai')->assertOk()->assertSee('standard packing')->assertSee('50 km');
        $rates = $this->getJson('/api/v1/seo')->assertOk()->json('localRates.sizes');
        foreach (['1rk', '1bhk', '2bhk', '3bhk'] as $key) {
            $price = config('company.pricing.sizes.'.$key);
            $this->assertSame(['label' => $price['label'], 'range' => $price['local']], $rates[$key]);
            $page->assertSee('href="/get-quote?size='.$key.'"', false)
                ->assertSee('₹'.number_format($price['local'][0]).' – ₹'.number_format($price['local'][1]));
        }
        Service::whereSlug('home-shifting')->update(['is_active' => false]);
        $this->get('/moving-charges-mumbai')->assertOk()->assertDontSee('/get-quote?size=')
            ->assertDontSee('/services/home-shifting');
    }

    public function test_upgrade_sets_report_property_and_missing_metadata_without_overwriting_saved_settings(): void
    {
        $migration = require database_path('migrations/2026_12_20_010000_configure_gharshift_search.php');
        $bike = Service::whereSlug('car-bike-transport')->firstOrFail();
        SiteSettings::set(['seo_search_site' => 'https://gharshift.in/', 'seo_keywords' => array_slice(SeoCatalog::DEFAULT_KEYWORDS, 0, 15),
            'seo_service_'.$bike->id => json_encode(['meta_title' => 'My custom title']),
            'seo_measurement' => 'G-TEST1234']);
        $migration->up();
        (require database_path('migrations/2026_12_20_030000_publish_mumbai_areas.php'))->up();
        $settings = SeoCatalog::dashboard(true);
        $this->assertSame('sc-domain:gharshift.in', $settings['google']['search_site']);
        $this->assertSame('G-TEST1234', $settings['google']['measurement']);
        $this->assertSame(SeoCatalog::DEFAULT_KEYWORDS, $settings['google']['keywords']);
        $this->assertSame('pending', $settings['local']['listings'][0]['state']);
        $this->get('/services/home-shifting')->assertSee('<title>Home Shifting Services in Mumbai | GharShift</title>', false);
        $this->get('/services/car-bike-transport')->assertSee('<title>My custom title</title>', false);
        $this->get('/')->assertDontSee('Justdial')->assertDontSee('sc-domain:');
    }

    public function test_each_move_has_a_linked_service_and_the_current_business_number(): void
    {
        SiteSettings::set(['phone' => '+91 9876543210', 'short_name' => 'GharShift']);
        $home = $this->get('/')->assertOk()
            ->assertSee('<meta name="description" content="Call GharShift on +91 9876543210', false);
        $map = $this->get('/sitemap.xml')->assertOk();
        $titles = [];
        foreach (['home-shifting', 'office-relocation', 'single-item-shifting', 'intercity-moving',
            'car-bike-transport', 'international-relocation', 'storage'] as $slug) {
            $path = '/services/'.$slug;
            $home->assertSee('href="'.$path.'"', false);
            $map->assertSee($path.'</loc>', false);
            $page = $this->get($path)->assertOk()
                ->assertSee('href="tel:+919876543210"><strong>GharShift on <span>+91 9876543210</span>', false)
                ->assertSee('"telephone":"+91 9876543210"', false);
            preg_match('~<title>([^<]+)</title>~', $page->getContent(), $matches);
            $titles[] = $matches[1];
        }
        $this->assertCount(7, array_unique($titles));
        SiteSettings::set(['seo_home' => json_encode(['meta_description' => 'Custom description'])]);
        $this->get('/')->assertSee('<meta name="description" content="Custom description">', false);
    }

    public function test_single_item_service_respects_admin_edits_and_visibility(): void
    {
        $service = Service::whereSlug('single-item-shifting')->sole();
        $this->get('/services/single-item-shifting')->assertOk()->assertSee('What details do you need to move a sofa');
        $service->update(['is_active' => false, 'summary' => 'Edited by owner']);
        (require database_path('migrations/2026_12_21_000000_publish_single_item_shifting.php'))->up();
        $this->assertSame('Edited by owner', $service->fresh()->summary);
        $this->get('/services/single-item-shifting')->assertNotFound();
        $this->get('/sitemap.xml')->assertDontSee('/services/single-item-shifting');
        $this->get('/')->assertDontSee('href="/services/single-item-shifting"', false);
    }

    public function test_all_public_pages_are_reachable_with_no_broken_internal_links(): void
    {
        $map = simplexml_load_string($this->get('/sitemap.xml')->getContent());
        $paths = [];
        foreach ($map->url as $url) {
            $paths[] = parse_url((string) $url->loc, PHP_URL_PATH);
        }
        $queue = ['/'];
        $seen = [];
        while ($path = array_shift($queue)) {
            if (isset($seen[$path])) {
                continue;
            }
            $seen[$path] = true;
            $this->assertContains($path, $paths);
            $html = $this->get($path)->assertOk()->assertDontSee('noindex')
                ->assertSee('rel="canonical" href="https://gharshift.in'.$path.'"', false)->getContent();
            preg_match_all('~<a [^>]*href="(/[^"]*)"~', $html, $links);
            foreach ($links[1] as $href) {
                if ($href === '/mumbai-moving-checklist.pdf') {
                    $this->assertFileExists(base_path('../web/public'.$href));
                    continue;
                }
                $queue[] = parse_url($href, PHP_URL_PATH);
            }
        }
        $this->assertEqualsCanonicalizing($paths, array_keys($seen));
    }
}
