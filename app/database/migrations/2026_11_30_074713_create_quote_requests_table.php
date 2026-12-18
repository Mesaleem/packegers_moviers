<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quote_requests', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 20)->unique();
            $table->string('name');
            $table->string('phone', 15);
            $table->string('email')->nullable();
            $table->string('move_type', 30);      // home, office, vehicle, intercity, international, storage
            $table->string('house_size', 20)->nullable(); // 1rk, 1bhk, 2bhk, 3bhk, 4bhk, villa, office
            $table->string('from_location');
            $table->string('to_location');
            $table->unsignedInteger('distance_km')->nullable();
            $table->date('move_date')->nullable();
            $table->boolean('needs_vehicle_transport')->default(false);
            $table->boolean('needs_storage')->default(false);
            $table->text('notes')->nullable();
            $table->unsignedInteger('estimate_min')->nullable();
            $table->unsignedInteger('estimate_max')->nullable();
            $table->string('status', 20)->default('new'); // new, contacted, surveyed, booked, closed
            $table->string('source', 40)->nullable();
            $table->ipAddress('ip')->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quote_requests');
    }
};
