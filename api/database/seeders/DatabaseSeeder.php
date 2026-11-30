<?php

namespace Database\Seeders;

use App\Models\Service;
use App\Models\ServiceArea;
use App\Models\Testimonial;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->services();
        $this->areas();
        $this->testimonials();
    }

    private function services(): void
    {
        $services = [
            [
                'slug' => 'home-shifting',
                'name' => 'Home Shifting',
                'icon' => 'home',
                'summary' => 'Door-to-door household moves within Mumbai, Thane and Navi Mumbai - packed, loaded, moved and unpacked.',
                'description' => 'From a 1 RK in Dadar to a 4 BHK in Powai, our trained crew handles every step: multi-layer packing with bubble wrap and corrugated sheets, careful dismantling and re-assembly of furniture, society and lift coordination, and unpacking at your new home. We plan around building timings, narrow staircases and no-entry hours for trucks.',
                'highlights' => ['Free pre-move survey', 'Furniture dismantling & re-fitting', 'Society / lift NOC help', 'Same-day local moves'],
                'starting_price' => 4000,
            ],
            [
                'slug' => 'office-relocation',
                'name' => 'Office Relocation',
                'icon' => 'building',
                'summary' => 'Planned weekend and overnight office moves so your team is back at work on Monday.',
                'description' => 'We move workstations, servers, files and pantry with labelled crates and a floor-by-floor plan. IT equipment is packed in anti-static material and our team works nights and weekends to keep downtime close to zero. Ideal for offices in BKC, Lower Parel, Andheri, Navi Mumbai and Thane.',
                'highlights' => ['Weekend / night moves', 'Labelled crate system', 'IT & server handling', 'Dedicated move manager'],
                'starting_price' => 15000,
            ],
            [
                'slug' => 'intercity-moving',
                'name' => 'Intercity Moving',
                'icon' => 'truck',
                'summary' => 'Mumbai to Pune, Bengaluru, Delhi, Hyderabad and across India with GPS-tracked trucks.',
                'description' => 'Choose a dedicated full truck for speed or a shared part-load for savings. Every consignment is tracked, insured on request and delivered by our own or verified partner crew at destination.',
                'highlights' => ['Dedicated or shared truck', 'Live tracking', 'Transit insurance option', 'Door delivery across India'],
                'starting_price' => 12000,
            ],
            [
                'slug' => 'car-bike-transport',
                'name' => 'Car & Bike Transport',
                'icon' => 'car',
                'summary' => 'Enclosed car carriers and crated bike transport with doorstep pickup.',
                'description' => 'Cars travel in closed or open carriers; bikes are fuel-drained, wrapped and crated. We record the vehicle condition with photos at pickup and delivery.',
                'highlights' => ['Closed car carriers', 'Photo condition report', 'Bike crating', 'Doorstep pickup & drop'],
                'starting_price' => 1500,
            ],
            [
                'slug' => 'storage',
                'name' => 'Storage & Warehousing',
                'icon' => 'warehouse',
                'summary' => 'Clean, CCTV-monitored storage for household goods, office files and vehicles - short or long term.',
                'description' => 'Moving between homes, renovating or going abroad for a while? Store your goods with us in palletised, pest-controlled space. Pay monthly, add or retrieve items with 24 hours notice.',
                'highlights' => ['24x7 CCTV', 'Pest controlled', 'Monthly billing', 'Pickup & delivery included'],
                'starting_price' => 2500,
            ],
            [
                'slug' => 'international-relocation',
                'name' => 'International Relocation',
                'icon' => 'globe',
                'summary' => 'Sea and air shipping from Mumbai with export packing, customs paperwork and destination delivery.',
                'description' => 'We prepare an inventory, pack to export standards with wooden crating where needed, and coordinate customs clearance and delivery through our overseas partners.',
                'highlights' => ['Export-grade packing', 'Customs documentation', 'Sea (FCL/LCL) & air', 'Destination partners'],
                'starting_price' => null,
            ],
            [
                'slug' => 'packing-only',
                'name' => 'Packing & Unpacking',
                'icon' => 'box',
                'summary' => 'Only need packing help? Our crew packs fragile items, kitchens and wardrobes the right way.',
                'description' => 'Hire a packing crew by the hour or per room. We bring all material - cartons, wardrobe boxes, TV boxes, bubble wrap and stretch film - and label every box room-wise.',
                'highlights' => ['All material included', 'Room-wise labelling', 'Fragile & antique care', 'Hourly or per room'],
                'starting_price' => 2000,
            ],
        ];

        foreach ($services as $i => $service) {
            Service::updateOrCreate(['slug' => $service['slug']], [...$service, 'sort_order' => $i + 1]);
        }
    }

    private function areas(): void
    {
        $zones = [
            'South Mumbai' => ['Colaba' => '400005', 'Churchgate' => '400020', 'Marine Lines' => '400002', 'Malabar Hill' => '400006', 'Byculla' => '400027', 'Worli' => '400018', 'Lower Parel' => '400013', 'Mahalaxmi' => '400034'],
            'Central Mumbai' => ['Dadar' => '400014', 'Matunga' => '400019', 'Sion' => '400022', 'Kurla' => '400070', 'Ghatkopar' => '400077', 'Vikhroli' => '400083', 'Powai' => '400076', 'Bhandup' => '400078', 'Mulund' => '400080'],
            'Western Suburbs' => ['Bandra' => '400050', 'Khar' => '400052', 'Santacruz' => '400054', 'Andheri' => '400053', 'Jogeshwari' => '400060', 'Goregaon' => '400063', 'Malad' => '400064', 'Kandivali' => '400067', 'Borivali' => '400066', 'Dahisar' => '400068', 'Mira Road' => '401107'],
            'Harbour' => ['Chembur' => '400071', 'Govandi' => '400088', 'Mankhurd' => '400043', 'Wadala' => '400031'],
            'Thane' => ['Thane West' => '400601', 'Ghodbunder Road' => '400615', 'Kalwa' => '400605', 'Dombivli' => '421201', 'Kalyan' => '421301'],
            'Navi Mumbai' => ['Vashi' => '400703', 'Nerul' => '400706', 'Belapur' => '400614', 'Kharghar' => '410210', 'Airoli' => '400708', 'Panvel' => '410206'],
        ];

        foreach ($zones as $zone => $areas) {
            foreach ($areas as $name => $pin) {
                ServiceArea::updateOrCreate(
                    ['slug' => Str::slug($name)],
                    ['name' => $name, 'zone' => $zone, 'pincode' => $pin]
                );
            }
        }
    }

    /**
     * SAMPLE reviews for development only. Replace with real customer
     * reviews (with their permission) before the site goes live.
     */
    private function testimonials(): void
    {
        if (Testimonial::exists()) {
            return;
        }

        $samples = [
            ['name' => 'Sample Customer A', 'location' => 'Andheri to Powai', 'move_type' => '2 BHK home', 'rating' => 5, 'message' => 'Sample review: the team arrived on time, packed the kitchen carefully and finished by evening.'],
            ['name' => 'Sample Customer B', 'location' => 'Thane to Pune', 'move_type' => 'Intercity', 'rating' => 5, 'message' => 'Sample review: clear quote, no surprises on the day, and tracking updates throughout.'],
            ['name' => 'Sample Customer C', 'location' => 'BKC office', 'move_type' => 'Office', 'rating' => 4, 'message' => 'Sample review: weekend move of 40 workstations, everything labelled and ready on Monday.'],
        ];

        foreach ($samples as $t) {
            Testimonial::create([...$t, 'is_published' => false]); // never shown until replaced by real reviews
        }
    }
}
