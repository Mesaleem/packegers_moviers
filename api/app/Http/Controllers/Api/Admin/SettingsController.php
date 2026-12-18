<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Services\LeadNotifier;
use App\Support\LogoStorage;
use App\Support\SiteSettings;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Throwable;

class SettingsController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json(['data' => [...SiteSettings::company(), ...SiteSettings::map(), ...SiteSettings::mail()]]);
    }

    public function update(Request $request): JsonResponse
    {
        // WhatsApp number: digits only, with country code (e.g. 919820012345).
        if ($request->has('whatsapp')) {
            $request->merge(['whatsapp' => preg_replace('/\D/', '', (string) $request->input('whatsapp'))]);
        }

        $data = $request->validate([
            // Brand & contact
            'name' => ['sometimes', 'required', 'string', 'max:120'],
            'short_name' => ['sometimes', 'required', 'string', 'max:40'],
            'tagline' => ['sometimes', 'nullable', 'string', 'max:200'],
            'phone' => ['sometimes', 'required', 'string', 'max:30', 'regex:/^[0-9+\-\s()]{8,30}$/'],
            'whatsapp' => ['sometimes', 'required', 'regex:/^\d{10,15}$/'],
            'email' => ['sometimes', 'required', 'email', 'max:150'],
            'extra_phones' => ['sometimes', 'array', 'max:5'],
            'extra_phones.*.label' => ['nullable', 'string', 'max:40'],
            'extra_phones.*.number' => ['required', 'string', 'max:30', 'regex:/^[0-9+\-\s()]{8,30}$/'],
            'address' => ['sometimes', 'nullable', 'string', 'max:300'],
            'hours' => ['sometimes', 'nullable', 'string', 'max:100'],
            'gstin' => ['sometimes', 'nullable', 'string', 'max:20'],
            // Map
            'map_enabled' => ['sometimes', 'boolean'],
            'map_lat' => ['sometimes', 'nullable', 'numeric', 'between:-90,90', 'required_with:map_lng'],
            'map_lng' => ['sometimes', 'nullable', 'numeric', 'between:-180,180', 'required_with:map_lat'],
            'map_address' => ['sometimes', 'nullable', 'string', 'max:300'],
            'map_label' => ['sometimes', 'nullable', 'string', 'max:120'],
            // Email
            'mail_enabled' => ['sometimes', 'boolean'],
            'mail_host' => ['sometimes', 'nullable', 'string', 'max:150'],
            'mail_port' => ['sometimes', 'nullable', 'integer', 'between:1,65535'],
            'mail_username' => ['sometimes', 'nullable', 'string', 'max:150'],
            'mail_password' => ['sometimes', 'nullable', 'string', 'max:255'],
            'mail_encryption' => ['sometimes', Rule::in(['tls', 'ssl', 'none'])],
            'mail_from_address' => ['sometimes', 'nullable', 'email', 'max:150'],
            'mail_from_name' => ['sometimes', 'nullable', 'string', 'max:120'],
            'notify_emails' => ['sometimes', 'nullable', 'string', 'max:500', function ($attr, $value, $fail) {
                foreach (array_filter(array_map('trim', explode(',', (string) $value))) as $email) {
                    if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
                        $fail("\"$email\" is not a valid email address.");
                    }
                }
            }],
        ], [
            'whatsapp.regex' => 'Enter the WhatsApp number with country code, digits only (e.g. 919820012345).',
            'phone.regex' => 'Enter a valid phone number.',
            'extra_phones.max' => 'You can add up to 5 extra numbers.',
            'extra_phones.*.number.required' => 'Enter the number, or remove this row.',
            'extra_phones.*.number.regex' => 'Enter a valid phone number.',
            'map_lat.between' => 'Latitude must be between -90 and 90 (Mumbai is about 19.07).',
            'map_lng.between' => 'Longitude must be between -180 and 180 (Mumbai is about 72.88).',
            'map_lat.required_with' => 'Enter both latitude and longitude, or leave both empty.',
            'map_lng.required_with' => 'Enter both latitude and longitude, or leave both empty.',
        ]);

        // An empty password field means "keep the current one".
        if (array_key_exists('mail_password', $data) && ($data['mail_password'] === null || $data['mail_password'] === '')) {
            unset($data['mail_password']);
        }

        SiteSettings::set($data);

        return response()->json(['message' => 'Settings saved.', 'data' => [...SiteSettings::company(), ...SiteSettings::map(), ...SiteSettings::mail()]]);
    }

    public function uploadLogo(Request $request): JsonResponse
    {
        $request->validate([
            'logo' => ['bail', 'required', 'file', 'max:1024', 'extensions:png,jpg,jpeg,webp'],
        ], [
            'logo.uploaded' => 'The server could not accept the upload. Check the PHP upload limit and temporary directory.',
            'logo.max' => 'Logo must be 1 MB or smaller.',
            'logo.extensions' => 'Choose a PNG, JPG or WEBP file.',
        ]);

        return $this->changeLogo($request->file('logo'));
    }

    public function deleteLogo(): JsonResponse
    {
        return $this->changeLogo(null);
    }

    private function changeLogo(?UploadedFile $upload): JsonResponse
    {
        try {
            LogoStorage::replace($upload);
        } catch (ValidationException $error) {
            throw $error;
        } catch (Throwable $error) {
            report($error);
            $message = 'Could not save the logo. Check storage/app/public/logos write access, available disk space and the Laravel log.';

            return response()->json(['message' => $message, 'errors' => ['logo' => [$message]]], 503);
        }

        return response()->json(['data' => SiteSettings::company()]);
    }

    public function testEmail(Request $request, LeadNotifier $notifier): JsonResponse
    {
        $data = $request->validate(['to' => ['required', 'email']]);

        try {
            $notifier->test($data['to']);
        } catch (Throwable $e) {
            return response()->json(['message' => 'Sending failed: '.$e->getMessage()], 422);
        }

        return response()->json(['message' => "Test email sent to {$data['to']}."]);
    }
}
