<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Services\LeadNotifier;
use App\Support\SiteSettings;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class SettingsController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json(['data' => [...SiteSettings::company(), ...SiteSettings::mail()]]);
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
            'address' => ['sometimes', 'nullable', 'string', 'max:300'],
            'hours' => ['sometimes', 'nullable', 'string', 'max:100'],
            'gstin' => ['sometimes', 'nullable', 'string', 'max:20'],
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
        ]);

        // An empty password field means "keep the current one".
        if (array_key_exists('mail_password', $data) && ($data['mail_password'] === null || $data['mail_password'] === '')) {
            unset($data['mail_password']);
        }

        SiteSettings::set($data);

        return response()->json(['message' => 'Settings saved.', 'data' => [...SiteSettings::company(), ...SiteSettings::mail()]]);
    }

    public function uploadLogo(Request $request): JsonResponse
    {
        $request->validate([
            // No SVG: SVG files can contain scripts.
            'logo' => ['required', 'file', 'mimes:png,jpg,jpeg,webp', 'max:1024'],
        ], ['logo.max' => 'Logo must be under 1 MB.', 'logo.mimes' => 'Logo must be a PNG, JPG or WEBP image.']);

        $old = SiteSettings::get('logo_path');
        $path = $request->file('logo')->store('logos', 'public');
        SiteSettings::set(['logo_path' => $path]);

        if ($old && $old !== $path) {
            Storage::disk('public')->delete($old);
        }

        return response()->json(['data' => SiteSettings::company()]);
    }

    public function deleteLogo(): JsonResponse
    {
        if ($old = SiteSettings::get('logo_path')) {
            Storage::disk('public')->delete($old);
        }
        SiteSettings::set(['logo_path' => null]);

        return response()->json(['data' => SiteSettings::company()]);
    }

    public function testEmail(Request $request, LeadNotifier $notifier): JsonResponse
    {
        $data = $request->validate(['to' => ['required', 'email']]);

        try {
            $notifier->test($data['to']);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Sending failed: '.$e->getMessage()], 422);
        }

        return response()->json(['message' => "Test email sent to {$data['to']}."]);
    }
}
