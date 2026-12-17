<?php

use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_super_admin')->default(false);
        });

        // The owner account, or the oldest admin if that email does not exist.
        $owner = User::where('email', 'admin@gharshift.in')->first()
            ?? User::where('is_admin', true)->orderBy('id')->first();
        $owner?->forceFill(['is_super_admin' => true, 'is_admin' => true])->save();
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('is_super_admin');
        });
    }
};
