<?php

use App\Models\User;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    private const EMAIL = 'admin@gharshift.in';

    /**
     * Creates the first live admin. The password comes from ADMIN_PASSWORD in the
     * server's .env, so it is never stored in this (public) repository.
     */
    public function up(): void
    {
        // Already created (for example with admin:create): leave it as it is.
        if (User::where('email', self::EMAIL)->exists()) {
            return;
        }

        // env() is safe here: deploy.sh clears the config cache before migrating.
        $password = (string) env('ADMIN_PASSWORD');

        if (strlen($password) < 10) {
            // In production, fail so the migration stays pending and is retried.
            if (app()->isProduction()) {
                throw new RuntimeException('Set ADMIN_PASSWORD (min 10 characters) in .env to create '.self::EMAIL);
            }

            return;
        }

        User::forceCreate([
            'name' => 'Admin',
            'email' => self::EMAIL,
            'password' => $password, // hashed by the model cast
            'is_admin' => true,
        ]);
    }

    public function down(): void
    {
        User::where('email', self::EMAIL)->delete();
    }
};
