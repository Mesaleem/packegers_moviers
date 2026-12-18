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

    private static function cleanup(?string $path): void
    {
        $file = self::file($path);
        if ($file && is_file($file) && ! File::delete($file)) {
            Log::warning('An unused logo file could not be removed.', ['logo' => $path]);
        }
    }
}
