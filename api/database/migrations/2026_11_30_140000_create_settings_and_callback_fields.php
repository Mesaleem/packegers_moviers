<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Key/value settings edited from the admin panel (brand, contact, SMTP).
        Schema::create('settings', function (Blueprint $table) {
            $table->string('key', 64)->primary();
            $table->text('value')->nullable();
            $table->timestamps();
        });

        Schema::table('quote_requests', function (Blueprint $table) {
            $table->string('callback_type', 12)->default('now')->after('notes'); // now | scheduled
            $table->dateTime('callback_at')->nullable()->after('callback_type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('settings');
        Schema::table('quote_requests', fn (Blueprint $table) => $table->dropColumn(['callback_type', 'callback_at']));
    }
};
