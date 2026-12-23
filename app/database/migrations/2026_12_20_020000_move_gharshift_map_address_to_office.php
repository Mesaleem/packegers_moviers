<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(static function () {
            $settings = DB::table('settings')
                ->whereIn('key', ['map_enabled', 'map_address', 'address'])
                ->lockForUpdate()->pluck('value', 'key');
            $address = trim((string) ($settings->get('address') ?: config('company.address')));
            $legacy = 'Kurla East, Vasila Tai Nayak Nagar ,Thakkar Bappa Pipeline Maharashtra - 400071';

            // Only move the confirmed public address. Leave other sites and edits alone.
            if (($settings['map_address'] ?? '') !== $legacy || ! ($settings['map_enabled'] ?? true)
                || ! in_array($address, ['', 'Office address, Andheri East, Mumbai 400069'], true)) {
                return;
            }

            DB::table('settings')->upsert([[
                'key' => 'address',
                'value' => 'Vasila Tai Nayak Nagar, Thakkar Bappa Pipeline, Kurla East, Mumbai, Maharashtra 400071',
                'created_at' => now(), 'updated_at' => now(),
            ]], ['key'], ['value', 'updated_at']);
            // Directions now follow the editable office address until a pin is saved.
            DB::table('settings')->where('key', 'map_address')->update(['value' => null, 'updated_at' => now()]);
        });
        Cache::forget('site_settings');
    }

    public function down(): void
    {
        // Keep the owner's contact details, including any subsequent edits.
    }
};
