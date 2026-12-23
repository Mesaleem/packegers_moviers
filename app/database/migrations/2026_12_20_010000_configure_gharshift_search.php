<?php

use App\Support\SeoCatalog;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(static function () {
            $saved = DB::table('settings')->where('key', 'like', 'seo_%')->lockForUpdate()->pluck('value', 'key');
            $changes = [];
            if (in_array($saved->get('seo_search_site'), [null, '', 'https://gharshift.in/'], true)
                && ! $saved->get('seo_verification')) {
                $changes['seo_search_site'] = 'sc-domain:gharshift.in';
            }

            $terms = json_decode($saved->get('seo_keywords') ?: '[]', true);
            if (is_array($terms) && count($terms) <= 20) {
                $changes['seo_keywords'] = array_slice(array_unique([...$terms, ...SeoCatalog::DEFAULT_KEYWORDS]), 0, 20);
            }

            $listings = json_decode($saved->get('seo_listings') ?: '[]', true);
            if ($listings === []) {
                $listings = array_map(static fn ($name) => [
                    'name' => $name, 'state' => 'planned', 'url' => null, 'checked' => null,
                ], ['Google Business Profile', 'Justdial', 'Bing Places']);
            }
            if (is_array($listings)) {
                foreach ($listings as $index => $row) {
                    if ($row['name'] === 'Google Business Profile' && $row['state'] === 'planned' && empty($row['url'])) {
                        $listings[$index]['state'] = 'pending';
                        $changes['seo_listings'] = $listings;
                    }
                }
            }

            $meta = [
                'home-shifting' => ['Home Shifting Services in Mumbai | GharShift',
                    'Get a quote for house shifting in Mumbai, Thane or Navi Mumbai. Plan furniture dismantling, packing, transport and reassembly around society lift timings.'],
                'car-bike-transport' => ['Car & Bike Transport in Mumbai | GharShift',
                    'Request a car or bike transport quote from Mumbai. Share your vehicle model and PIN codes to plan packing, pickup, condition checks and delivery.'],
                'intercity-moving' => ['Intercity Packers and Movers from Mumbai | GharShift',
                    'Moving from Mumbai to Pune, Bengaluru or another city? Compare shared and dedicated trucks, check delivery windows and get a household shifting quote.'],
                'office-relocation' => ['Office Shifting in Mumbai, Thane & Navi Mumbai | GharShift',
                    'Plan an office relocation around building access and working hours. Get an estimate for packing workstations, labelling equipment and moving furniture.'],
            ];
            foreach (DB::table('services')->whereIn('slug', array_keys($meta))->where('is_active', true)->get() as $service) {
                $key = 'seo_service_'.$service->id;
                $current = json_decode($saved->get($key) ?: '{}', true);
                if (is_array($current) && empty($current['meta_title']) && empty($current['meta_description'])) {
                    [$title, $description] = $meta[$service->slug];
                    $changes[$key] = ['meta_title' => $title, 'meta_description' => $description];
                }
            }
            foreach ($changes as $key => $value) {
                DB::table('settings')->updateOrInsert(['key' => $key], [
                    'value' => is_array($value) ? json_encode($value, JSON_THROW_ON_ERROR) : $value,
                    'updated_at' => now(),
                ]);
            }
        });
        Cache::forget('site_settings');
    }

    public function down(): void
    {
        // Keep the owner's editable Search Console, listing and page settings.
    }
};
