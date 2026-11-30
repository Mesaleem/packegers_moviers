<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_admin')->default(false)->after('password');
        });

        Schema::table('quote_requests', function (Blueprint $table) {
            $table->text('admin_notes')->nullable()->after('notes');
            $table->unsignedInteger('final_price')->nullable()->after('estimate_max');
            $table->timestamp('contacted_at')->nullable()->after('status');
        });
    }

    public function down(): void
    {
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn('is_admin'));
        Schema::table('quote_requests', fn (Blueprint $table) => $table->dropColumn(['admin_notes', 'final_price', 'contacted_at']));
    }
};
