<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Services\LeadNotifier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

use function Illuminate\Support\defer;

class ContactController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $request->merge([
            'phone' => ltrim(preg_replace('/[\s\-()]/', '', (string) $request->input('phone')), '0'),
        ]);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'phone' => ['required', QuoteController::PHONE_RULE],
            'email' => ['nullable', 'email', 'max:150'],
            'subject' => ['nullable', 'string', 'max:150'],
            'message' => ['required', 'string', 'min:5', 'max:3000'],
            'website' => ['prohibited'],
        ], [
            'phone.regex' => 'Please enter a valid 10-digit Indian mobile number.',
        ]);

        $message = ContactMessage::create([...$data, 'ip' => $request->ip()]);
        defer(fn () => app(LeadNotifier::class)->newMessage($message));

        return response()->json(['message' => 'Message received. We will get back to you shortly.'], 201);
    }
}
