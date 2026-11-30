<?php

namespace App\Support;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Storage;

/**
 * Settings edited in the admin panel. Values saved in the `settings` table
 * override the defaults in config/company.php (which read from .env).
 */
class SiteSettings
{
    private const CACHE_KEY = 'site_settings';

    /** Brand and contact fields, shown on the public website. */
    public const COMPANY_KEYS = [
        'name', 'short_name', 'tagline', 'phone', 'whatsapp', 'email', 'address', 'hours', 'gstin', 'logo_path',
    ];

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
        $logo = self::get('logo_path');
        $out['logo_url'] = $logo && Storage::disk('public')->exists($logo) ? asset('storage/'.$logo) : null;

        return $out;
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
