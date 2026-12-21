<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(function () {
            $now = now();
            foreach ($this->areas() as $slug => [$name, $city, $summary, $description, $body]) {
                $key = ['kind' => 'locations', 'slug' => $slug];
                if (DB::table('seo_pages')->where($key)->exists()) {
                    continue;
                }
                $heading = "Packers and Movers in $name, $city";
                DB::table('seo_pages')->insert([
                    ...$key, 'origin' => "$name, $city", 'heading' => $heading,
                    'summary' => $summary, 'meta_title' => $heading.' | GharShift',
                    'meta_description' => $description, 'body' => $body, 'published' => true,
                    'first_published_at' => $now, 'created_at' => $now, 'updated_at' => $now,
                ]);
            }
        });
    }

    public function down(): void
    {
        // Retain public URLs and subsequent owner edits.
    }

    private function areas(): array
    {
        return [
            'worli' => [
                'Worli', 'Mumbai',
                'Moving from a Worli tower? Plan the route from your flat to the loading bay before booking a vehicle.',
                'Get a Worli home shifting quote. Check service lift dimensions, podium access and the walking distance between your tower and the loading bay.',
                <<<'TEXT'
## Can the vehicle reach the service lift?
Ask the building manager which gate leads to the goods entrance. If a podium has a height restriction, send the clearance and the distance from the nearest permitted parking space. Ask for a separate carrying estimate if the crew must transfer cartons across the podium.

## Will the largest piece fit?
Measure the lift door, the cabin depth and the turn outside your flat. Compare these with the length of your sofa or dining table, including any fixed legs. A photo of the turn helps the surveyor decide whether dismantling is needed.

## What if the lift booking is short?
Have cartons packed and grouped by room before the slot begins. Confirm when the crew can enter, when loading must finish and whether the destination has its own booking. Ask how waiting time is charged if one building changes the slot.
TEXT,
            ],
            'lower-parel' => [
                'Lower Parel', 'Mumbai',
                'Plan a shop, studio or office move in Lower Parel around the hours when your team needs to keep working.',
                'Request a Lower Parel office or shop relocation quote with a floor plan, phased equipment list, loading permissions and reopening schedule.',
                <<<'TEXT'
## Which items need to be working first?
For a shop, list the billing counter, payment terminals and opening stock separately from display units. For an office, mark the desks and monitors needed for the first shift. Agree which items should be loaded last so they can come off the vehicle first.

## How should we prepare for building security?
Check whether the Lower Parel premises require vehicle details, a crew list or a gate pass for equipment. Assign one person to approve outgoing assets and another to sign at delivery. Keep serial numbers on your own inventory.

## One handover or a phased move?
Compare one after-hours transfer with separate trips for stock and workstations. Ask for crew hours, repeated loading charges and vehicle costs for each option. Include a floor plan with desk numbers so your IT team can reconnect each workstation in the right place.
TEXT,
            ],
            'bhandup' => [
                'Bhandup', 'Mumbai',
                'Arrange a Bhandup flat move or a smaller pickup for furniture, appliances and cartons.',
                'Plan a move in Bhandup East or West. Compare vehicle access, separate deliveries and furniture handling before requesting a moving quote.',
                <<<'TEXT'
## Where should the crew meet you?
Specify Bhandup East or West, the society name and the entrance that allows goods vehicles. If the last turn is too narrow for a truck, share a photo and the distance to a wider road. Compare the cost of a smaller vehicle making two trips with a longer carry to one truck.

## Are you leaving anything in the rented flat?
Walk through each room and mark appliances and furniture that belong to the owner. Include detachable shelves, bed storage and balcony items in your own list. For a few pieces, give dimensions instead of relying on the size of the flat.

## Does part of the load go to another home?
Use a different label for each destination. List the cartons, floor and lift access for each stop, then agree on delivery order and a contact person at each address. Check the extra stop charge before confirming the move.
TEXT,
            ],
            'nerul' => [
                'Nerul', 'Navi Mumbai',
                'For a move to or from Nerul, share the sector, building wing and vehicle entrance at each end.',
                'Get a Nerul shifting quote for a local or cross-city move. Coordinate sector addresses, appliance handling, key collection and delivery checks.',
                <<<'TEXT'
## How do I identify the right gate in Nerul?
Include the sector and plot number along with the society, tower and flat number. If the residents’ entrance and the unloading gate are on different roads, send the goods entrance pin to the coordinator before dispatch.

## What changes for a move from Mumbai?
Compare the time you can collect the keys in Nerul with the time the crew must leave the pickup building. Confirm any route charges, waiting terms and the unloading window in writing. For a move within the same complex, ask whether a trolley transfer is permitted between wings.

## Who handles appliance connections?
List wall-mounted TVs, washing machines and other appliances that need disconnection. Confirm which work needs a separate technician before packing day. At delivery, check each appliance and its labelled parts against the inventory before the crew leaves.
TEXT,
            ],
        ];
    }
};
