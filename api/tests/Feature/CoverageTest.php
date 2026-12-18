<?php

namespace Tests\Feature;

use App\Models\SeoPage;
use App\Models\Service;
use App\Models\ServiceArea;
use App\Support\SeoCatalog;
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
        $entries = SeoPage::all();
        $this->assertCount(8, $entries->where('kind', 'locations'));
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
        $this->assertSame(15, SeoPage::count());
    }

    public function test_published_pages_have_consistent_links_headings_and_metadata(): void
    {
        SeoPage::query()->update(['published' => true, 'first_published_at' => now()]);
        $entries = SeoPage::all();
        $this->assertCount(15, $entries->unique('meta_title'));
        $this->assertCount(15, $entries->unique('meta_description'));
        $map = $this->get('/sitemap.xml')->assertOk();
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
}
