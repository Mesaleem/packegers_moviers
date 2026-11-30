<?php

namespace Database\Seeders;

use App\Models\ContactMessage;
use App\Models\QuoteRequest;
use Illuminate\Database\Seeder;

/**
 * Fake leads for trying out the admin panel locally.
 *   php artisan db:seed --class=DemoLeadsSeeder
 * Remove them with: QuoteRequest::where('source', 'demo')->delete()
 */
class DemoLeadsSeeder extends Seeder
{
    public function run(): void
    {
        $names = ['Demo Rahul', 'Demo Priya', 'Demo Amit', 'Demo Sneha', 'Demo Vikram', 'Demo Neha', 'Demo Arjun', 'Demo Kavya'];
        $areas = ['Andheri', 'Powai', 'Bandra', 'Thane West', 'Vashi', 'Borivali', 'Dadar', 'Kharghar', 'Malad', 'Chembur'];
        $far = ['Pune', 'Bengaluru', 'Hyderabad', 'Ahmedabad', 'Delhi NCR'];
        $sizes = ['1rk', '1bhk', '2bhk', '2bhk', '3bhk', '4bhk', 'office'];
        $statuses = ['new', 'new', 'new', 'contacted', 'contacted', 'surveyed', 'booked', 'completed', 'lost'];

        for ($i = 0; $i < 30; $i++) {
            $intercity = $i % 4 === 0;
            $status = $statuses[array_rand($statuses)];
            $min = random_int(6, 20) * 1000;
            $created = now()->subDays(random_int(0, 13))->subMinutes(random_int(0, 600));

            $q = QuoteRequest::create([
                'name' => $names[array_rand($names)],
                'phone' => '9'.random_int(100000000, 999999999),
                'move_type' => $intercity ? 'intercity' : (random_int(0, 5) ? 'home' : 'office'),
                'house_size' => $sizes[array_rand($sizes)],
                'from_location' => $areas[array_rand($areas)],
                'to_location' => $intercity ? $far[array_rand($far)] : $areas[array_rand($areas)],
                'distance_km' => $intercity ? random_int(150, 1400) : random_int(5, 45),
                'move_date' => now()->addDays(random_int(2, 40))->toDateString(),
                'estimate_min' => $min,
                'estimate_max' => (int) ($min * 1.7),
                'status' => $status,
                'final_price' => in_array($status, ['booked', 'completed']) ? (int) ($min * 1.3) : null,
                'source' => 'demo',
            ]);
            $q->forceFill(['created_at' => $created, 'updated_at' => $created])->save();
        }

        ContactMessage::create(['name' => 'Demo Customer', 'phone' => '9820000001', 'subject' => 'Piano shifting', 'message' => 'Do you move upright pianos? 3rd floor, no lift.']);
        ContactMessage::create(['name' => 'Demo Office Admin', 'phone' => '9820000002', 'email' => 'demo@example.com', 'subject' => 'Corporate tie-up', 'message' => 'We relocate 10-15 employees a month. Can we discuss a corporate rate?']);
    }
}
