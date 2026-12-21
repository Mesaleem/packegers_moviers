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
            $key = ['key' => 'seo_keywords'];
            $saved = DB::table('settings')->where($key)->lockForUpdate()->value('value');
            $terms = $saved === null ? SeoCatalog::DEFAULT_KEYWORDS : json_decode($saved, true);
            if (! is_array($terms) || ! array_is_list($terms) || array_filter($terms, 'is_string') !== $terms) {
                return;
            }
            $original = $terms;
            foreach (SeoCatalog::LOCAL_SEARCHES as $term) {
                if (count($terms) >= 50) {
                    break;
                }
                if (! in_array($term, array_map('mb_strtolower', $terms), true)) {
                    $terms[] = $term;
                }
            }
            if ($terms !== $original || $saved === null) {
                DB::table('settings')->updateOrInsert($key, [
                    'value' => json_encode($terms, JSON_THROW_ON_ERROR), 'updated_at' => $now,
                ]);
            }
        });
        Cache::forget('site_settings');
    }

    public function down(): void
    {
        // Retain published URLs and any changes made by the owner.
    }

    private function areas(): array
    {
        return [
            'malad' => [
                'Malad', 'Mumbai',
                'Moving between Malad East and West, or collecting furniture from a second address? Plan each stop before booking the vehicle.',
                'Get a Malad shifting quote for a flat, furniture or a small office. Check pickup access, extra stops and packing for the items you are taking.',
                <<<'TEXT'
## Moving out of a rented flat in Malad West
For a pickup near Link Road, give the building name and the entrance used by delivery vehicles. Identify any appliances that belong to the landlord. A wardrobe that stays behind can change the space and labour you need.

## Collecting furniture on the way
If you are collecting a dining table in Malad East before unloading in Goregaon, send both pickup addresses. Ask the seller for the table dimensions, whether the legs detach and a time when someone can release it.

## Check the price for each stop
Ask for the extra pickup, wrapping and waiting time to be shown separately. If a seller cannot confirm the collection window, compare an independent furniture delivery with adding a stop to your home move.
TEXT,
            ],
            'goregaon' => [
                'Goregaon', 'Mumbai',
                'Plan a home or office move in Goregaon with separate arrangements for lift bookings, equipment pickup and handover.',
                'Request a Goregaon moving estimate for household goods or workstations. Plan loading bay access, lift slots and delivery by floor.',
                <<<'TEXT'
## Coordinating an office pickup in Goregaon East
For an office near the Western Express Highway, give the tower, service entry and loading bay level. Confirm whether the building needs a vehicle registration number or a list of equipment before the crew arrives.

## Keeping workstation sets together
Count screens, desktops and shared printers separately. Assign each workstation a number and put its accessories in a matching bag. Agree who will disconnect equipment and who will sign for it at the new office.

## Moving into a flat in Goregaon West
Compare the width of the largest sofa with the lift door and the turn outside the flat. If the sofa must go by stairs, ask for the additional carrying cost and allow time before your unloading slot ends.
TEXT,
            ],
            'kandivali' => [
                'Kandivali', 'Mumbai',
                'Plan a family move in Kandivali around the items that need dismantling, the school day and the time you can collect the new keys.',
                'Get a home shifting quote in Kandivali East or West. List beds, wardrobes and appliances and plan assembly before the first night.',
                <<<'TEXT'
## Packing a family flat in Thakur Village
Set aside medicines, school bags, chargers and bedding for the first night. Label these cartons for the first delivery room and tell the crew which beds need to be ready before evening.

## Which furniture will fit at the new address?
Measure the wardrobe height and the clearance above the bedroom door. Check whether the bed has drawers or a hydraulic base. These details help the crew plan tools and time for dismantling.

## Planning delivery in Kandivali West
Confirm when you can get the keys and when the building allows unloading. If painters are still working in one room, give an alternative location for its cartons so that furniture can be assembled without moving boxes twice.
TEXT,
            ],
            'mulund' => [
                'Mulund', 'Mumbai',
                'For a move from Mulund to Thane or within the neighbourhood, plan appliance preparation and the order of collection.',
                'Arrange house shifting in Mulund, Mumbai. Compare a small appliance pickup with a full move and check delivery access in Thane.',
                <<<'TEXT'
## A short move from Mulund to Thane
For a move from Mulund West to a society near Thane station, send the gate locations at both ends. Even on a short route, a long walk from the parking area can take more time than expected.

## Preparing a washing machine and fridge
Share the model numbers and whether the original packaging is available. Check the manufacturer's transport instructions and arrange disconnection before pickup. Tell us if a technician will be needed at either end.

## Deciding between one trip and two
If you need the appliances until the last day of your tenancy, ask for a separate collection price. Compare it with a single visit after everything is ready, including packing and carrying charges.
TEXT,
            ],
            'vashi' => [
                'Vashi', 'Navi Mumbai',
                'Moving a shop, office or home in Vashi? Separate stock, equipment and personal belongings so each delivery can be checked.',
                'Request a moving quote in Vashi, Navi Mumbai. Plan shop inventory, office equipment transport and delivery to separate addresses.',
                <<<'TEXT'
## Moving shop stock in Vashi
Include the sector, market or building name and shop number. Ask management when vehicles can load and whether cartons have to be carried from the shop to a common pickup point.

## Separate saleable stock from fixtures
Count sealed boxes by product group. Record shelving dimensions and identify glass counters or display panels that need individual protection. Confirm who will remove fixtures attached to the premises.

## Delivering to a shop and a home
If some goods are going to a residence in Nerul, use separate labels and provide a contact for each stop. Ask for the unloading sequence in writing and check each carton count before the vehicle leaves.
TEXT,
            ],
            'kharghar' => [
                'Kharghar', 'Navi Mumbai',
                'Moving into a high-rise flat in Kharghar? Check the route from the unloading point to your front door before choosing a vehicle.',
                'Get a Kharghar home shifting estimate. Plan tower access, service lift dimensions and delivery of large furniture to your flat.',
                <<<'TEXT'
## Finding the correct entrance in Kharghar
Include the sector, tower and wing with the delivery address. Ask whether the service lift starts at ground level or on a podium and which gate the vehicle should use.

## When a vehicle cannot enter the parking area
Check the height clearance at the gate and the distance to the lift. Ask whether a smaller vehicle or a trolley transfer is more practical. Include the transfer cost when comparing quotes.

## Fitting a large bed or sofa into the lift
Measure the longest piece after dismantling and check the lift depth and doorway. If a piece needs to travel by stairs, share the floor number and a photo of the tightest landing before booking.
TEXT,
            ],
        ];
    }
};
