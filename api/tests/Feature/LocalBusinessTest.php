<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\SiteSettings;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class LocalBusinessTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['app.key' => 'base64:'.base64_encode(random_bytes(32))]);
        if (! is_file(config('app.site_template'))) {
            config(['app.site_template' => base_path('../web/index.html')]);
        }
    }

    private function payload(string $html, string $id): array
    {
        $this->assertSame(1, preg_match('~<script id="'.$id.'"[^>]*>(.+?)</script>~s', $html, $matches));

        return json_decode($matches[1], true, 512, JSON_THROW_ON_ERROR);
    }

    public function test_legacy_samples_are_replaced_without_overwriting_custom_business_information(): void
    {
        config(['company.phone' => '+91 90000 00000', 'company.email' => 'hello@example.com',
            'company.address' => 'Office address, Andheri East, Mumbai 400069', 'company.hours' => 'Mon-Sun, 8:00 AM - 9:00 PM']);
        SiteSettings::set(['whatsapp' => '919000000000', 'email' => 'hello@example.com', 'hours' => 'Mon-Sun, 8:00 AM - 9:00 PM']);
        $migration = require database_path('migrations/2026_12_18_020000_update_gharshift_contact_defaults.php');
        $migration->up();
        $page = $this->get('/contact')->assertOk()->assertSee('tel:+918928086302', false)
            ->assertSee('https://wa.me/918928086302', false)->assertSee('mailto:support@gharshift.in', false)
            ->assertSee('Open 24/7', false)->assertDontSee('Office address, Andheri')->assertDontSee('fonts.googleapis.com');
        $business = $this->payload($page->getContent(), 'ld-business')['@graph'][0];
        $this->assertSame(['Mumbai', 'Thane', 'Navi Mumbai'], $business['areaServed']);
        $this->assertSame('00:00', $business['openingHoursSpecification']['opens']);
        $this->assertSame('23:59', $business['openingHoursSpecification']['closes']);
        $this->assertCount(7, $business['openingHoursSpecification']['dayOfWeek']);
        $this->assertArrayNotHasKey('address', $business);
        $this->assertArrayNotHasKey('geo', $business);
        $this->assertArrayNotHasKey('hasMap', $business);

        SiteSettings::set(['phone' => '9876543210', 'hours' => 'By appointment', 'map_lat' => '19.12', 'map_lng' => '72.86']);
        $migration->up();
        $updated = $this->payload($this->get('/contact')->assertOk()->getContent(), 'ld-business')['@graph'][0];
        $this->assertSame('9876543210', $updated['telephone']);
        $this->assertArrayNotHasKey('openingHoursSpecification', $updated);
        $this->assertSame(19.12, $updated['geo']['latitude']);
        $this->assertStringContainsString('19.12%2C72.86', $updated['hasMap']);
        SiteSettings::set(['map_enabled' => false]);
        $this->get('/contact')->assertDontSee('GeoCoordinates')->assertDontSee('hasMap');
    }

    public function test_map_address_fills_public_footers_and_an_exact_pin_controls_directions(): void
    {
        $this->seed();
        config(['company.address' => 'Office address, Andheri East, Mumbai 400069']);
        SiteSettings::set(['address' => null, 'map_enabled' => true, 'map_address' => 'Example Road, Kurla East']);
        $this->getJson('/api/v1/settings')->assertJsonPath('data.address', 'Example Road, Kurla East')
            ->assertJsonPath('data.map_query', 'Example Road, Kurla East')->assertJsonPath('data.map', null);
        foreach (['/', '/about', '/contact', '/services'] as $url) {
            $this->get($url)->assertOk()->assertSee('<strong>Office</strong> Example Road, Kurla East', false);
        }

        Sanctum::actingAs(User::factory()->create(['is_admin' => true, 'is_super_admin' => true]));
        $this->putJson('/api/v1/admin/settings', ['map_lat' => '19.12', 'map_lng' => '72.86', 'map_label' => 'Main office'])->assertOk();
        $this->getJson('/api/v1/settings')->assertJsonPath('data.address', 'Example Road, Kurla East')
            ->assertJsonPath('data.map_query', '19.12,72.86')->assertJsonPath('data.map.label', 'Main office');
        $this->putJson('/api/v1/admin/settings', ['map_enabled' => false])->assertOk();
        $this->get('/contact')->assertDontSee('Example Road')->assertDontSee('GeoCoordinates');
        $this->getJson('/api/v1/settings')->assertJsonPath('data.address', '')->assertJsonPath('data.map_query', null);
        SiteSettings::set(['address' => 'New public address']);
        $this->get('/about')->assertSee('New public address')->assertDontSee('Example Road');
    }

    public function test_office_migration_moves_only_the_confirmed_public_address_and_preserves_edits(): void
    {
        config(['company.address' => '']);
        $migration = require database_path('migrations/2026_12_20_020000_move_gharshift_map_address_to_office.php');
        $legacy = 'Kurla East, Vasila Tai Nayak Nagar ,Thakkar Bappa Pipeline Maharashtra - 400071';
        SiteSettings::set(['map_address' => $legacy, 'map_enabled' => false]);
        $migration->up();
        $this->assertSame('', SiteSettings::publicCompany()['address']);
        SiteSettings::set(['map_enabled' => true]);
        $migration->up();
        $this->assertStringContainsString('Kurla East, Mumbai, Maharashtra 400071', SiteSettings::get('address'));
        $this->assertNull(SiteSettings::get('map_address'));
        $this->assertSame(SiteSettings::get('address'), SiteSettings::mapQuery());
        SiteSettings::set(['address' => 'Edited office address', 'map_address' => $legacy]);
        $migration->up();
        $this->assertSame('Edited office address', SiteSettings::publicCompany()['address']);
        $this->assertSame($legacy, SiteSettings::mapQuery());
    }

    public function test_initial_html_includes_all_quote_options_and_public_navigation(): void
    {
        $this->seed();
        SiteSettings::set(['mail_password' => 'test-only', 'notify_emails' => 'hidden@example.org']);
        $html = $this->get('/')->assertOk()->assertDontSee('hidden@example.org')->assertDontSee('mail_password')
            ->assertDontSee('fonts.gstatic.com')->getContent();
        $data = $this->payload($html, 'site-data');
        $this->assertSame($this->getJson('/api/v1/settings')->json('data'), $data['company']);
        $this->assertSame($this->getJson('/api/v1/seo')->json(), $data['seo']);
        $this->assertSame($this->getJson('/api/v1/services')->json('data'), $data['services']);
        $business = $this->payload($html, 'ld-business')['@graph'][0];
        $this->assertContains('Andheri, Mumbai', $business['areaServed']);
        $this->assertContains('Vashi, Navi Mumbai', $business['areaServed']);
    }
}
