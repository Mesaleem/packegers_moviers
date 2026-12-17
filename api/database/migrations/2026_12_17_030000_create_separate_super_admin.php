<?php

use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const SUPER = 'superadmin@gharshift.in';

    private const ADMIN = 'admin@gharshift.in';

    /**
     * Gives the super admin role its own account; admin@ becomes a normal admin.
     * The password comes from SUPER_ADMIN_PASSWORD in the server's .env.
     */
    public function up(): void
    {
        $password = (string) env('SUPER_ADMIN_PASSWORD');
        $super = User::where('email', self::SUPER)->first();

        if (! $super && strlen($password) < 10) {
            // Fail in production so the migration stays pending; nothing has changed yet.
            if (app()->isProduction()) {
                throw new RuntimeException('Set SUPER_ADMIN_PASSWORD (min 10 characters) in .env to create '.self::SUPER);
            }

            return;
        }

        DB::transaction(function () use ($super, $password) {
            $super ??= new User(['name' => 'Super Admin', 'email' => self::SUPER, 'password' => $password]);
            $super->forceFill(['is_admin' => true, 'is_super_admin' => true])->save();

            User::where('email', self::ADMIN)->get()->each(function (User $admin) {
                $admin->forceFill(['is_super_admin' => false])->save();
            });
        });
    }

    public function down(): void
    {
        User::where('email', self::ADMIN)->update(['is_super_admin' => true]);
        User::where('email', self::SUPER)->delete();
    }
};
