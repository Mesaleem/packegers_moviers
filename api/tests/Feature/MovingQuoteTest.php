<?php

namespace Tests\Feature;

use App\Models\QuoteRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class MovingQuoteTest extends TestCase
{
    use RefreshDatabase;

    private const FORM = [
        'name' => 'Test Move', 'phone' => '9876543210', 'move_type' => 'home',
        'from_location' => 'Flat 12, Park View, Bhandup West, Mumbai, Maharashtra 400078',
        'to_location' => 'Office 4, Indira Nagar, near the main gate, Thane, Maharashtra 400604',
        'house_size' => '2bhk',
        'callback_type' => 'now', 'consent' => true, 'captcha_key' => 'fixture', 'captcha' => '54321',
    ];

    public static function types(): array
    {
        return [
            ['home', '2bhk'], ['office', null], ['items', null], ['vehicle', null],
            ['intercity', '2bhk'], ['storage', '2bhk'], ['international', null],
        ];
    }

    #[DataProvider('types')]
    public function test_public_inventory_is_saved_without_stale_estimates(string $type, ?string $size): void
    {
        Cache::put('captcha:fixture', '54321', 600);
        $notes = $type === 'office' ? str_repeat("10 desks, 20 chairs, 6 screens\n", 300).'files' : 'Fridge, two chairs';
        $input = [...self::FORM, 'move_type' => $type, 'notes' => $notes, 'status' => 'booked', 'admin_notes' => 'ignore'];
        $response = $this->postJson('/api/v1/quotes', $input)->assertCreated()->assertDontSee('ignore');
        $lead = QuoteRequest::sole();
        $this->assertSame($response->json('data.reference'), $lead->reference);
        $this->assertSame($type, $lead->move_type);
        $this->assertSame(self::FORM['from_location'], $lead->from_location);
        $this->assertSame(self::FORM['to_location'], $lead->to_location);
        $this->assertSame($notes, $lead->notes);
        $this->assertSame($size, $lead->house_size);
        $this->assertSame($size === null, $lead->estimate_min === null);
        $this->assertNull($lead->admin_notes);
        $this->assertSame('new', $lead->status);
        $this->postJson('/api/v1/quotes', $input)->assertUnprocessable()->assertJsonValidationErrors('captcha');
        $this->assertDatabaseCount('quote_requests', 1);
    }

    #[\PHPUnit\Framework\Attributes\TestWith(['moving-charges'])]
    #[\PHPUnit\Framework\Attributes\TestWith(['home-rates'])]
    public function test_moving_charges_quotes_save_the_selected_size_and_local_estimate(string $source): void
    {
        foreach (['1rk', '1bhk', '2bhk', '3bhk'] as $size) {
            Cache::put('captcha:fixture', '54321', 600);
            $this->postJson('/api/v1/quotes', [...self::FORM, 'source' => $source,
                'house_size' => $size, 'distance_km' => 50, 'notes' => 'Bed and kitchen cartons',
            ])->assertCreated();
            $lead = QuoteRequest::where('house_size', $size)->sole();
            $this->assertSame($source, $lead->source);
            $this->assertSame(config('company.pricing.sizes.'.$size.'.local'), [(int) $lead->estimate_min, (int) $lead->estimate_max]);
        }
    }

    public function test_captcha_refreshes_do_not_consume_the_quote_limit(): void
    {
        for ($i = 0; $i < 7; $i++) {
            $this->getJson('/api/v1/captcha')->assertOk();
        }
        Cache::put('captcha:fixture', '54321', 600);
        $this->postJson('/api/v1/quotes', [...self::FORM, 'notes' => 'One bed'])->assertCreated();
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/quotes', self::FORM)->assertUnprocessable();
        }
        $this->postJson('/api/v1/quotes', self::FORM)->assertTooManyRequests();
    }

    public function test_invalid_inventory_and_invalid_types_never_save(): void
    {
        foreach ([[], ['notes' => '   '], ['notes' => str_repeat('x', 10001)]] as $invalid) {
            $this->postJson('/api/v1/quotes', [...self::FORM, ...$invalid])->assertUnprocessable()->assertJsonValidationErrors('notes');
        }
        $this->postJson('/api/v1/quotes', [...self::FORM, 'notes' => 'desk', 'move_type' => 'unknown', 'consent' => false])
            ->assertUnprocessable()->assertJsonValidationErrors(['move_type', 'consent']);
        $this->assertDatabaseCount('quote_requests', 0);
    }

    public function test_addresses_at_the_limit_are_kept_and_longer_ones_are_rejected(): void
    {
        $address = str_repeat('a', 200);
        $input = [...self::FORM, 'notes' => 'Fridge', 'from_location' => $address, 'to_location' => $address];
        Cache::put('captcha:fixture', '54321', 600);
        $this->postJson('/api/v1/quotes', [...$input, 'from_location' => $address.'x', 'to_location' => $address.'y'])
            ->assertUnprocessable()->assertJsonValidationErrors(['from_location', 'to_location']);
        $this->postJson('/api/v1/quotes', $input)->assertCreated();
        $this->assertSame($address, QuoteRequest::sole()->from_location);
        $this->assertSame($address, QuoteRequest::sole()->to_location);
    }

    public function test_manual_lead_requires_staff_and_preserves_the_inventory(): void
    {
        $url = '/api/v1/admin/quotes';
        $office = [...self::FORM, 'move_type' => 'office', 'channel' => 'Phone call', 'status' => 'new', 'notes' => '50 workstations'];
        $this->postJson($url, $office)->assertUnauthorized();
        Sanctum::actingAs(User::factory()->create(['is_admin' => false, 'is_super_admin' => false]));
        $this->postJson($url, $office)->assertForbidden();
        Sanctum::actingAs(User::factory()->create(['is_admin' => true, 'is_super_admin' => false]));
        $this->postJson($url, $office)->assertSuccessful();
        $lead = QuoteRequest::sole();
        $this->assertNull($lead->house_size);
        $this->assertNull($lead->estimate_min);
        $this->assertSame($office['notes'], $lead->notes);
        $this->getJson($url.'/'.$lead->id)->assertOk()->assertSee('50 workstations')
            ->assertJsonPath('data.from_location', self::FORM['from_location'])
            ->assertJsonPath('data.to_location', self::FORM['to_location']);
    }
}
