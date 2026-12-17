<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rules\Password;

/** Super admin only: manage the accounts that can sign in to the panel. */
class UserAdminController extends Controller
{
    public function index(): JsonResponse
    {
        $users = User::orderByDesc('is_super_admin')->orderBy('name')->get()->map(fn (User $u) => $this->present($u));

        return response()->json(['data' => $users]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', Password::min(10)->letters()->numbers()],
        ]);
        $user = User::forceCreate($data + ['is_admin' => true]);

        return response()->json(['data' => $this->present($user->refresh())], 201);
    }

    /** Sets a new password and signs that user out everywhere. */
    public function password(Request $request, User $user): JsonResponse
    {
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'Change your own password on the Profile page.'], 422);
        }
        $data = $request->validate(['password' => ['required', Password::min(10)->letters()->numbers()]]);
        $user->update(['password' => $data['password']]);
        $user->tokens()->delete();

        return response()->json(['message' => "Password reset for {$user->email}."]);
    }

    public function destroy(User $user): JsonResponse
    {
        if ($user->is_super_admin) {
            return response()->json(['message' => 'A super admin cannot be deleted.'], 422);
        }
        $user->tokens()->delete();
        $user->delete();

        return response()->json(['message' => 'User deleted.']);
    }

    private function present(User $u): array
    {
        return [
            'id' => $u->id,
            'name' => $u->name,
            'email' => $u->email,
            'is_admin' => $u->is_admin,
            'is_super_admin' => $u->is_super_admin,
            'created_at' => $u->created_at?->toIso8601String(),
            'updated_at' => $u->updated_at?->toIso8601String(),
            'last_login_at' => $u->tokens()->latest('created_at')->first()?->created_at?->toIso8601String(),
            'last_seen_at' => $u->tokens()->latest('last_used_at')->first()?->last_used_at?->toIso8601String(),
        ];
    }
}
