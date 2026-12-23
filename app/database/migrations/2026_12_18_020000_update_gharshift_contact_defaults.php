<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Existing installations may have saved the sample values in Settings or .env.
        $defaults = [
            'phone' => ['+91 8928086302', ['+91 90000 00000', '919000000000', '+919000000000', '9000000000']],
            'whatsapp' => ['918928086302', ['919000000000', '9000000000']],
            'email' => ['support@gharshift.in', ['hello@example.com']],
            'hours' => ['Open 24/7', ['Mon-Sun, 8:00 AM - 9:00 PM']],
            'address' => [null, ['Office address, Andheri East, Mumbai 400069']],
            'map_address' => [null, ['Office address, Andheri East, Mumbai 400069']],
        ];
        DB::transaction(static function () use ($defaults) {
            foreach ($defaults as $key => [$value, $samples]) {
                $record = DB::table('settings')->where('key', $key);
                $stored = $record->value('value');
                $configured = config('company.'.$key);
                if ($stored && ! in_array(trim($stored), $samples, true)) {
                    continue;
                }
                if ($configured && ! in_array(trim($configured), $samples, true)) {
                    // A custom environment value takes precedence over old samples.
                    if ($stored) {
                        $record->update(['value' => null, 'updated_at' => now()]);
                    }

                    continue;
                }
                if ($stored || ($value !== null && ! $configured) || in_array($configured, $samples, true)) {
                    DB::table('settings')->updateOrInsert(['key' => $key], ['value' => $value, 'updated_at' => now()]);
                }
            }
        });
        Cache::forget('site_settings');
    }

    public function down(): void
    {
        // Never restore sample contact information over an owner's settings.
    }
};
