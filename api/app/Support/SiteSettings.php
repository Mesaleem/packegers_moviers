<?php

namespace App\Support;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;

/**
 * Settings edited in the admin panel. Values saved in the `settings` table
 * override the defaults in config/company.php (which read from .env).
 */
class SiteSettings
{
    private const CACHE_KEY = 'site_settings';
    private const SAMPLE_ADDRESS = 'Office address, Andheri East, Mumbai 400069';

    /** Brand and contact fields, shown on the public website. */
    public const COMPANY_KEYS = [
        'name', 'short_name', 'tagline', 'phone', 'whatsapp', 'email', 'address', 'hours', 'gstin', 'logo_path',
    ];

    /** Map on the Contact page: exact pin (lat/lng) or an address to search for. */
    public const MAP_KEYS = ['map_enabled', 'map_lat', 'map_lng', 'map_address', 'map_label'];

    /** Email (SMTP) fields, admin only. mail_password is stored encrypted. */
    public const MAIL_KEYS = [
        'mail_enabled', 'mail_host', 'mail_port', 'mail_username', 'mail_password', 'mail_encryption',
        'mail_from_address', 'mail_from_name', 'notify_emails',
    ];

    /** @return array<string, string|null> raw stored values */
    public static function stored(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, fn () => Setting::pluck('value', 'key')->all());
    }

    public static function get(string $key, mixed $default = null): mixed
    {
        $stored = self::stored();

        if (array_key_exists($key, $stored) && $stored[$key] !== null && $stored[$key] !== '') {
            return $stored[$key];
        }

        return config("company.$key", $default);
    }

    /** @param array<string, mixed> $values */
    public static function set(array $values): void
    {
        foreach ($values as $key => $value) {
            if ($key === 'mail_password' && $value !== null && $value !== '') {
                $value = Crypt::encryptString((string) $value);
            }
            if (is_bool($value)) {
                $value = $value ? '1' : '0';
            }
            if (is_array($value)) {
                $value = json_encode(array_values($value), JSON_UNESCAPED_UNICODE);
            }
            Setting::updateOrCreate(['key' => $key], ['value' => $value === null ? null : (string) $value]);
        }
        Cache::forget(self::CACHE_KEY);
    }

    /** Public company info for the website header, footer and forms. */
    public static function company(): array
    {
        $out = [];
        foreach (self::COMPANY_KEYS as $key) {
            if ($key !== 'logo_path') {
                $out[$key] = self::get($key);
            }
        }
        $out['logo_url'] = LogoStorage::url(self::get('logo_path'));
        $out['extra_phones'] = self::extraPhones();
        $out['map_query'] = self::mapQuery();
        $out['map'] = self::mapPin();

        return $out;
    }

    /** The admin form retains the original values until the owner replaces them. */
    public static function publicCompany(): array
    {
        $company = self::company();
        $sample = static fn ($number) => in_array(preg_replace('/\D/', '', (string) $number), ['9000000000', '919000000000'], true);
        foreach (['phone', 'whatsapp'] as $field) {
            if ($sample($company[$field])) {
                $company[$field] = '';
            }
        }
        $company['extra_phones'] = array_values(array_filter($company['extra_phones'],
            static fn ($phone) => ! $sample($phone['number'])));
        if ($company['email'] === 'hello@example.com') {
            $company['email'] = '';
        }
        // Older settings can have just a map address. Never display coordinates
        // as a street address or expose a disabled map's alternate address.
        $map = self::map();
        $company['address'] = self::addressText($company['address'])
            ?: ($map['map_enabled'] ? self::addressText($map['map_address']) : '');

        $sizes = collect(config('company.pricing.sizes'))
            ->map(fn ($s, $key) => ['value' => $key, 'label' => $s['label']])
            ->values();

        return [
            ...$company,
            'postal_address' => self::postalAddress($company['address']),
            'house_sizes' => $sizes,
            'move_types' => [
                ['value' => 'home', 'label' => 'Home Shifting'],
                ['value' => 'office', 'label' => 'Office Relocation'],
                ['value' => 'items', 'label' => 'A Few Items'],
                ['value' => 'intercity', 'label' => 'Intercity Move'],
                ['value' => 'vehicle', 'label' => 'Car / Bike Transport'],
                ['value' => 'international', 'label' => 'International Move'],
                ['value' => 'storage', 'label' => 'Storage Only'],
            ],
        ];
    }

    /**
     * Exact pin for the website map, with the name shown when hovering it.
     * Null when the map is off or no latitude/longitude is set.
     */
    public static function mapPin(): ?array
    {
        $m = self::map();
        if (! $m['map_enabled'] || ! is_numeric($m['map_lat']) || ! is_numeric($m['map_lng'])) {
            return null;
        }

        return [
            'lat' => (float) $m['map_lat'],
            'lng' => (float) $m['map_lng'],
            'label' => $m['map_label'] ?: self::get('name'),
        ];
    }

    /**
     * More calling numbers besides the main one, e.g. Sales, Office landline.
     *
     * @return list<array{label: string|null, number: string}>
     */
    public static function extraPhones(): array
    {
        $list = json_decode((string) (self::stored()['extra_phones'] ?? ''), true);

        return is_array($list) ? array_values(array_filter($list, fn ($p) => ! empty($p['number']))) : [];
    }

    /** Raw map fields for the admin form. */
    public static function map(): array
    {
        return [
            'map_enabled' => (bool) self::get('map_enabled', true),
            'map_lat' => self::get('map_lat'),
            'map_lng' => self::get('map_lng'),
            'map_address' => self::get('map_address'),
            'map_label' => self::stored()['map_label'] ?? null, // empty = use company name
        ];
    }

    /** Split a one-line office address for structured data. Only a Mumbai PIN implies a city. */
    private static function postalAddress(string $address): ?array
    {
        if ($address === '') {
            return null;
        }
        if (! preg_match('/^(.*?)\b([1-9]\d{5})\W*$/su', $address, $match)) {
            return ['streetAddress' => $address];
        }
        [, $street, $pin] = $match;
        $parts = ['postalCode' => $pin];
        $trim = static fn ($text, $words) => preg_replace('/[\s,.-]*(?:\b(?:'.$words.')\b[\s,.-]*)?$/iu', '', $text);
        $state = $trim($street, 'Maharashtra');
        $mumbai = $pin >= '400001' && $pin <= '400104';
        if ($mumbai || preg_match('/\bMaharashtra\b/iu', $street)) {
            $parts['addressRegion'] = 'Maharashtra';
        }
        if ($mumbai) {
            $parts['addressLocality'] = 'Mumbai';
            $state = $trim($state, 'Mumbai');
        }

        return ['streetAddress' => preg_replace('/\s*,\s*/u', ', ', $state) ?: $address] + $parts;
    }

    private static function addressText(?string $value): string
    {
        $address = trim((string) $value);

        return $address === self::SAMPLE_ADDRESS ? '' : $address;
    }

    /**
     * What the Contact page map should point at: "lat,lng" when both are set,
     * otherwise the map address, otherwise the office address. Null hides the map.
     */
    public static function mapQuery(): ?string
    {
        $m = self::map();
        if (! $m['map_enabled']) {
            return null;
        }
        if (is_numeric($m['map_lat']) && is_numeric($m['map_lng'])) {
            return $m['map_lat'].','.$m['map_lng'];
        }

        return self::addressText($m['map_address']) ?: self::addressText(self::get('address')) ?: null;
    }

    /** SMTP settings for the admin form. Never returns the password itself. */
    public static function mail(): array
    {
        return [
            'mail_enabled' => (bool) self::get('mail_enabled', false),
            'mail_host' => self::get('mail_host'),
            'mail_port' => (int) (self::get('mail_port') ?: 587),
            'mail_username' => self::get('mail_username'),
            'mail_encryption' => self::get('mail_encryption') ?: 'tls',
            'mail_from_address' => self::get('mail_from_address'),
            'mail_from_name' => self::get('mail_from_name') ?: self::get('name'),
            'notify_emails' => self::get('notify_emails'),
            'has_mail_password' => (bool) (self::stored()['mail_password'] ?? null),
        ];
    }

    public static function mailPassword(): ?string
    {
        $enc = self::stored()['mail_password'] ?? null;
        if (! $enc) {
            return null;
        }
        try {
            return Crypt::decryptString($enc);
        } catch (\Throwable) {
            return null;
        }
    }

    /** @return list<string> */
    public static function notifyEmails(): array
    {
        return array_values(array_filter(array_map('trim', explode(',', (string) self::get('notify_emails')))));
    }
}
