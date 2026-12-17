<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\User;
use App\Services\LeadNotifier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    private const RESET_MINUTES = 60;

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! $user->is_admin || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages(['email' => 'These credentials do not match an admin account.']);
        }

        // One token per login; expires per config('sanctum.expiration').
        $token = $user->createToken('admin-panel')->plainTextToken;

        ActivityLog::record($user, 'Signed in');

        return response()->json([
            'token' => $token,
            'user' => $user->only(['id', 'name', 'email', 'is_super_admin']),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => $request->user()->only(['id', 'name', 'email', 'is_super_admin'])]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out.']);
    }

    /** Profile → Change password. Signs out every other device. */
    public function changePassword(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'confirmed', 'different:current_password', Password::min(10)->letters()->numbers()],
        ], [
            'password.confirmed' => 'The new passwords do not match.',
            'password.different' => 'The new password must be different from the current one.',
        ]);

        if (! Hash::check($data['current_password'], $user->password)) {
            throw ValidationException::withMessages(['current_password' => 'Your current password is not correct.']);
        }

        $user->update(['password' => $data['password']]);
        $user->tokens()->where('id', '!=', $user->currentAccessToken()->id)->delete();

        return response()->json(['message' => 'Password changed. Other devices have been signed out.']);
    }

    /**
     * Forgot password: emails a one-time reset link. Always answers the same way,
     * so the form can't be used to find out which emails are admins.
     */
    public function forgotPassword(Request $request, LeadNotifier $notifier): JsonResponse
    {
        $data = $request->validate(['email' => ['required', 'email']]);
        $user = User::where('email', $data['email'])->where('is_admin', true)->first();

        if ($user) {
            $token = Str::random(64);
            DB::table('password_reset_tokens')->updateOrInsert(
                ['email' => $user->email],
                ['token' => Hash::make($token), 'created_at' => now()]
            );
            $url = rtrim((string) config('app.frontend_url'), '/').'/admin/reset-password?token='.$token.'&email='.urlencode($user->email);

            try {
                $notifier->passwordReset($user->email, $user->name, $url);
            } catch (\Throwable $e) {
                Log::warning('Admin reset email failed: '.$e->getMessage());
            }
            // Local testing without email: the link is written to storage/logs/laravel.log.
            if (app()->isLocal()) {
                Log::info('Admin password reset link (local only): '.$url);
            }
        }

        return response()->json([
            'message' => 'If that email belongs to an admin, a reset link is on its way. It expires in '.self::RESET_MINUTES.' minutes.',
        ]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'token' => ['required', 'string'],
            'password' => ['required', 'confirmed', Password::min(10)->letters()->numbers()],
        ], ['password.confirmed' => 'The new passwords do not match.']);

        $row = DB::table('password_reset_tokens')->where('email', $data['email'])->first();
        $valid = $row
            && Hash::check($data['token'], $row->token)
            && now()->diffInMinutes($row->created_at, true) <= self::RESET_MINUTES;

        $user = $valid ? User::where('email', $data['email'])->where('is_admin', true)->first() : null;
        if (! $user) {
            throw ValidationException::withMessages(['token' => 'This reset link is invalid or has expired. Ask for a new one.']);
        }

        $user->update(['password' => $data['password']]);
        $user->tokens()->delete(); // sign out everywhere
        DB::table('password_reset_tokens')->where('email', $data['email'])->delete();

        return response()->json(['message' => 'Password reset. You can now sign in with your new password.']);
    }
}
