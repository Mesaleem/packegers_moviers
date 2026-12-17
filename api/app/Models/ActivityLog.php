<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ActivityLog extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = ['user_id', 'user_email', 'action', 'details', 'ip'];

    /** Never fails the request it is describing. */
    public static function record(User $user, string $action, array $input = []): void
    {
        $safe = array_filter($input, fn ($key) => ! str_contains($key, 'password'), ARRAY_FILTER_USE_KEY);
        unset($safe['logo']);

        rescue(fn () => static::create([
            'user_id' => $user->id,
            'user_email' => $user->email,
            'action' => $action,
            'details' => $safe ? mb_substr(json_encode($safe, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), 0, 1000) : null,
            'ip' => request()->ip(),
        ]));
    }
}
