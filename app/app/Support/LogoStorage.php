<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

/** Keep the existing public logos directory usable on hosts without PHP fileinfo. */
final class LogoStorage
{
    /** The logo is shown at 42px, so this stays sharp on high-density screens. */
    private const MAX_SIDE = 256;

    private static function directory(): string
    {
        return rtrim(config('filesystems.disks.public.root'), '/\\').'/logos';
    }

    private static function file(?string $path): ?string
    {
        if (! $path || ! preg_match('~\Alogos/([A-Za-z0-9_-]+\.(?:png|jpe?g|webp))\z~i', $path, $match)) {
            return null;
        }

        return self::directory().'/'.$match[1];
    }

    public static function url(?string $path): ?string
    {
        $file = self::file($path);

        return $file && is_file($file) ? asset('storage/'.$path) : null;
    }

    private static function extension(UploadedFile $upload): string
    {
        // Use the image bytes, never the browser's MIME type or filename, for the stored extension.
        $info = @getimagesize($upload->getPathname());
        $extension = match ($info[2] ?? null) {
            IMAGETYPE_PNG => 'png',
            IMAGETYPE_JPEG => 'jpg',
            IMAGETYPE_WEBP => 'webp',
            default => null,
        };
        if (! $extension || $info[0] < 1 || $info[1] < 1) {
            throw ValidationException::withMessages(['logo' => 'Choose a valid PNG, JPG or WEBP image.']);
        }

        return $extension;
    }

    public static function replace(?UploadedFile $upload): void
    {
        $old = SiteSettings::get('logo_path');
        $next = null;
        if ($upload) {
            $name = Str::random(40).'.'.self::extension($upload);
            $next = 'logos/'.$name;
            $bytes = $upload->getSize();
            try {
                // UploadedFile::move creates the directory and throws if it cannot write.
                $saved = $upload->move(self::directory(), $name);
                if (! $bytes || $saved->getSize() !== $bytes || ! $saved->isReadable()) {
                    throw new \RuntimeException('Incomplete logo write.');
                }
                self::shrink($saved->getPathname());
            } catch (Throwable $error) {
                self::cleanup($next);
                throw $error;
            }
        }

        try {
            DB::transaction(static fn () => SiteSettings::set(['logo_path' => $next]));
        } catch (Throwable $error) {
            self::cleanup($next);
            throw $error;
        }

        // Only retire the previous file once its replacement is durable.
        if ($old && $old !== $next) {
            self::cleanup($old);
        }
    }

    /** Point the site at a small copy of a logo uploaded before resizing existed. The original stays on disk. */
    public static function shrinkStored(): void
    {
        $file = self::file(SiteSettings::get('logo_path'));
        if (! $file || ! is_file($file)) {
            return;
        }
        $next = 'logos/'.Str::random(40).'.'.strtolower(pathinfo($file, PATHINFO_EXTENSION));
        $copy = self::file($next);
        if (@copy($file, $copy) && self::shrink($copy)) {
            SiteSettings::set(['logo_path' => $next]);
        } else {
            self::cleanup($next);
        }
    }

    /** Best effort: the uploaded image is kept as it is when GD cannot make a smaller one. */
    private static function shrink(string $file): bool
    {
        try {
            [$width, $height, $type] = getimagesize($file);
            [$read, $write, $quality] = match ($type) {
                IMAGETYPE_PNG => ['imagecreatefrompng', 'imagepng', 9],
                IMAGETYPE_JPEG => ['imagecreatefromjpeg', 'imagejpeg', 85],
                IMAGETYPE_WEBP => ['imagecreatefromwebp', 'imagewebp', 85],
            };
            // Decoding needs about 5 bytes a pixel, so leave very large images alone.
            if (max($width, $height) <= self::MAX_SIDE || $width * $height > 12_000_000
                || ! function_exists($read) || ! function_exists($write) || ! ($source = @$read($file))) {
                return false;
            }
            $scale = self::MAX_SIDE / max($width, $height);
            $size = [max(1, (int) round($width * $scale)), max(1, (int) round($height * $scale))];
            $small = imagecreatetruecolor(...$size);
            imagealphablending($small, false);
            imagesavealpha($small, true);
            imagecopyresampled($small, $source, 0, 0, 0, 0, $size[0], $size[1], $width, $height);
            ob_start();
            $ok = $write($small, null, $quality);
            $bytes = ob_get_clean();
            if (! $ok || ! $bytes || strlen($bytes) >= filesize($file)) {
                return false;
            }
            $temporary = $file.'.tmp';
            if (@file_put_contents($temporary, $bytes) === strlen($bytes) && @rename($temporary, $file)) {
                return true;
            }
            @unlink($temporary);
        } catch (Throwable $error) {
            Log::warning('The logo could not be resized.', ['error' => $error->getMessage()]);
        }

        return false;
    }

    private static function cleanup(?string $path): void
    {
        $file = self::file($path);
        if ($file && is_file($file) && ! File::delete($file)) {
            Log::warning('An unused logo file could not be removed.', ['logo' => $path]);
        }
    }
}
