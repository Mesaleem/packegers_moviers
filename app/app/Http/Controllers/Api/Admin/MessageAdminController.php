<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MessageAdminController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $messages = ContactMessage::query()
            ->when($request->input('filter') === 'unread', fn ($q) => $q->where('is_read', false))
            ->when($request->q, function ($q, $term) {
                $like = '%'.$term.'%';
                $q->where(fn ($w) => $w->where('name', 'like', $like)->orWhere('phone', 'like', $like)
                    ->orWhere('email', 'like', $like)->orWhere('message', 'like', $like));
            })
            ->latest()
            ->paginate(20);

        return response()->json($messages);
    }

    public function update(Request $request, ContactMessage $message): JsonResponse
    {
        $message->update($request->validate(['is_read' => ['required', 'boolean']]));

        return response()->json(['data' => $message]);
    }

    public function destroy(ContactMessage $message): JsonResponse
    {
        $message->delete();

        return response()->json(['message' => 'Message deleted.']);
    }
}
