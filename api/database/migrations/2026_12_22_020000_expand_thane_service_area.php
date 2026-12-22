<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const BEFORE = [
        'origin' => 'Thane West',
        'heading' => 'Packers and movers in Thane West',
        'summary' => 'A pickup on Ghodbunder Road and a delivery near Thane station call for more detail than a city name. Start with the two neighbourhoods and the size of your move.',
        'meta_title' => 'Packers and Movers in Thane West | GharShift',
        'meta_description' => 'Request a Thane West house shifting quote. Compare truck access, packing needs and handover options for moves within Thane or to Mumbai.',
    ];

    private const AFTER = [
        'origin' => 'Thane',
        'heading' => 'Packers and Movers in Thane',
        'summary' => 'GharShift moves homes and offices in Thane East and Thane West. Request a written quote for a local pickup, a move between neighbourhoods or delivery to Mumbai.',
        'meta_title' => 'Packers and Movers in Thane | Home & Office Shifting | GharShift',
        'meta_description' => 'Moving in Thane East or Thane West? Compare home shifting charges, plan office equipment pickup and request a written quote for packing and delivery.',
    ];

    public function up(): void
    {
        $this->updateDefaults(self::BEFORE, self::AFTER);
    }

    public function down(): void
    {
        $this->updateDefaults(self::AFTER, self::BEFORE);
    }

    private function updateDefaults(array $from, array $to): void
    {
        // Keep the existing URL, publication status and any custom copy.
        DB::transaction(static function () use ($from, $to) {
            $page = DB::table('seo_pages')->where(['kind' => 'locations', 'slug' => 'thane-west'])->lockForUpdate()->first();
            if (! $page) {
                return;
            }
            $changes = [];
            foreach ($from as $field => $value) {
                if ($page->{$field} === $value) {
                    $changes[$field] = $to[$field];
                }
            }
            if ($changes) {
                DB::table('seo_pages')->where('id', $page->id)->update($changes + ['updated_at' => now()]);
            }
        });
    }
};
