<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

/**
 * Simple numeric image captcha. The code is kept server-side in the cache
 * for 10 minutes and can be checked only once.
 */
class Captcha
{
    private const TTL = 600;

    /** @return array{key:string,image:string} */
    public static function make(): array
    {
        $code = (string) random_int(10000, 99999);
        $key = (string) Str::uuid();
        Cache::put("captcha:$key", $code, self::TTL);

        return ['key' => $key, 'image' => 'data:image/svg+xml;base64,'.base64_encode(self::svg($code))];
    }

    public static function check(?string $key, ?string $input): bool
    {
        if (! $key || ! $input) {
            return false;
        }
        // Cache::pull is a read followed by a delete. Serialize double taps on the same challenge.
        return (bool) Cache::lock("captcha-check:$key", 10)->get(static function () use ($key, $input) {
            $code = Cache::pull("captcha:$key");

            return $code !== null && hash_equals($code, trim($input));
        });
    }

    private static function svg(string $code): string
    {
        $w = 120;
        $h = 40;
        $parts = [];
        // Noise lines
        for ($i = 0; $i < 5; $i++) {
            $parts[] = sprintf(
                '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#%s" stroke-width="1.2" opacity=".7"/>',
                random_int(0, $w), random_int(0, $h), random_int(0, $w), random_int(0, $h),
                ['8aa', '9b9', 'aa8', '99c'][random_int(0, 3)]
            );
        }
        // Digits with small random offset and rotation
        foreach (str_split($code) as $i => $digit) {
            $x = 14 + $i * 21 + random_int(-2, 2);
            $y = 28 + random_int(-3, 3);
            $rot = random_int(-18, 18);
            $parts[] = sprintf(
                '<text x="%d" y="%d" transform="rotate(%d %d %d)" font-family="Courier New, monospace" font-size="24" font-weight="700" fill="#fff">%s</text>',
                $x, $y, $rot, $x, $y, $digit
            );
        }
        // Dots
        for ($i = 0; $i < 25; $i++) {
            $parts[] = sprintf('<circle cx="%d" cy="%d" r="1" fill="#bbb"/>', random_int(0, $w), random_int(0, $h));
        }

        return sprintf('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d"><rect width="100%%" height="100%%" rx="6" fill="#111"/>%s</svg>', $w, $h, $w, $h, implode('', $parts));
    }
}
