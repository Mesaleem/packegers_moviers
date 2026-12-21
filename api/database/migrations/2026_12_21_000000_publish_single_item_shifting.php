<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Preserve existing edits, including a decision to hide this service.
        if (DB::table('services')->where('slug', 'single-item-shifting')->exists()) {
            return;
        }

        DB::table('services')->insert([
            'slug' => 'single-item-shifting',
            'name' => 'Single Item Shifting',
            'icon' => 'box',
            'summary' => 'Move a sofa, fridge, washing machine or a few cartons across Mumbai, Thane and Navi Mumbai. Request a quote for packing, pickup and delivery.',
            'description' => 'Tell us what you need to move and whether it is already packed. For a furniture pickup from a seller, share the collection window and confirm who will be there to hand it over. We use the item dimensions, stair access and distance to the vehicle to plan the crew and transport.',
            'highlights' => json_encode([
                'Pickup and delivery planning for individual items',
                'Protective packing for furniture and appliances as agreed in your quote',
                'Loading and unloading at the agreed floors',
            ], JSON_THROW_ON_ERROR),
            'sort_order' => 8,
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        // Keep the editable service and its URL. It can be disabled in Services.
    }
};
