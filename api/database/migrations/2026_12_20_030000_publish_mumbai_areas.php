<?php

use App\Support\SeoCatalog;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(function () {
            $now = now();
            foreach ($this->areas() as $slug => [$origin, $heading, $summary, $description, $body]) {
                $key = ['kind' => 'locations', 'slug' => $slug];
                if (DB::table('seo_pages')->where($key)->exists()) {
                    continue; // Keep existing drafts, edits and publication decisions.
                }
                DB::table('seo_pages')->insert([
                    ...$key, 'origin' => $origin, 'heading' => $heading, 'summary' => $summary,
                    'meta_title' => $heading.' | GharShift', 'meta_description' => $description,
                    'body' => $body, 'published' => true, 'first_published_at' => $now,
                    'created_at' => $now, 'updated_at' => $now,
                ]);
            }

            $saved = DB::table('settings')->where('key', 'seo_keywords')->lockForUpdate()->value('value');
            $terms = $saved ? json_decode($saved, true) : [];
            if (is_array($terms) && array_is_list($terms) && array_filter($terms, 'is_string') === $terms && count($terms) < 30) {
                foreach (SeoCatalog::DEFAULT_KEYWORDS as $term) {
                    if (! in_array($term, array_map('mb_strtolower', $terms), true)) {
                        $terms[] = $term;
                    }
                    if (count($terms) >= 30) {
                        break;
                    }
                }
                DB::table('settings')->updateOrInsert(['key' => 'seo_keywords'], [
                    'value' => json_encode($terms, JSON_THROW_ON_ERROR),
                    'updated_at' => $now,
                ]);
            }
        });
        Cache::forget('site_settings');
    }

    public function down(): void
    {
        // Published URLs and search settings may already have been edited by the owner.
    }

    private function areas(): array
    {
        return [
            'kurla' => [
                'Kurla, Mumbai', 'Packers and Movers in Kurla East and West',
                'Moving a fridge from Kurla East or a full flat from Kurla West? Give us the nearest vehicle access point and the items you want picked up.',
                'Get a quote for a single appliance, a few cartons or house shifting in Kurla. Plan lane access, packing, stairs and delivery.',
                <<<'TEXT'
## Where can the pickup vehicle stop?
For a pickup near Thakkar Bappa Colony, send the lane name and the closest point a vehicle can reach. If the doorway is inside a lane, tell us how far the crew will need to carry your things. Mention East or West even if your landmark is Kurla station.

## Moving just a fridge or sofa?
Select A few items under Type of move. Write the appliance model or sofa length, the floor at each end and whether the lift fits the item. A photo of a tight stair turn on WhatsApp helps us check how many people will be needed.

## What will the quote cover?
For a short trip from Kurla to Chembur, ask for the combined cost of pickup, protective wrapping, transport and delivery to your floor. If you have already packed your cartons, tell us how many are ready.
TEXT,
            ],
            'ghatkopar' => [
                'Ghatkopar, Mumbai', 'Packers and Movers in Ghatkopar',
                'Plan a furniture pickup or a full home move between Ghatkopar East and West. Start with the largest piece and the narrowest doorway.',
                'Plan house shifting in Ghatkopar East or West. Check wardrobe dismantling, furniture protection, lift dimensions and reassembly before booking.',
                <<<'TEXT'
## Will the wardrobe fit through the door?
For a move from Pant Nagar or Rajawadi, measure the widest panel, the door opening and the lift entrance. Tell us if your cupboard is a single steel unit or a modular wardrobe. The loading plan can differ even for two flats of the same size.

## Who will take the bed apart?
List the pieces that need dismantling and which should be put back together at delivery. Keep fittings for each piece in a separate labelled pouch. Ask for the assembly work to be included in the written estimate.

## How do I coordinate both societies?
Check when the service lift can be reserved and whether either building requires a deposit or move pass. If the new flat is in Ghatkopar West, include the entrance road as well as the building name so the crew can plan the drop.
TEXT,
            ],
            'sion' => [
                'Sion, Mumbai', 'Packers and Movers in Sion',
                'Changing a rented room, sharing a flat or moving your family in Sion? Separate the items you own from the furniture that stays with the landlord.',
                'Request a Sion room or flat shifting quote. Organise shared pickups, rented furniture, packed boxes and key handover in Mumbai.',
                <<<'TEXT'
## What stays in the rented room?
If you are moving out near Sion Circle or Sion station, check the inventory in your rental agreement first. Mark the landlord’s bed, shelves or appliances that must stay behind. Tell us whether your own items are loose or already packed.

## Can two roommates move together?
For a pickup from one flat and two drops, list each delivery area and its cartons separately. Use a different label for each person. Ask whether a second stop changes the price before confirming a shared vehicle.

## When should I hand over the keys?
Allow time to check cupboards and meters after the last box leaves. If your new building opens the lift later, share both timings with us. Ask how waiting time would affect the estimate before deciding on a pickup slot.
TEXT,
            ],
            'bkc' => [
                'Bandra Kurla Complex, Mumbai', 'Office Shifting in BKC, Mumbai',
                'Plan an office relocation in Bandra Kurla Complex around building access, your IT team’s schedule and the order in which departments need to restart.',
                'Request a BKC office relocation quote. List workstations, IT equipment, visitor passes, loading bays and the time available for each stage.',
                <<<'TEXT'
## What information does the facilities team need?
For a pickup in the BKC G Block, share the building, loading entrance and permitted hours. Check whether the building requires a vehicle number, crew list, gate pass or advance goods lift booking. Confirm the same details at delivery.

## How should I list the office inventory?
Use the free text box to describe each department. For example, list 24 desks, 24 chairs, 30 monitors, two printers and six cartons of files. Note any fixed partitions, heavy cabinets or equipment that needs specialist handling. Keep passwords and confidential records out of the form.

## Can we move in phases?
Give each team a destination floor and a restart deadline. Agree with your IT lead who will disconnect, back up and reconnect equipment. Ask for separate estimates for a single move and a phased handover, including any after-hours work.
TEXT,
            ],
        ];
    }
};
