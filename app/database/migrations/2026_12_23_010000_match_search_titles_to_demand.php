<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * People search "house shifting" more than "home shifting", and add East or West to an area.
 * Only titles that still hold the original default are changed.
 */
return new class extends Migration
{
    private const AREAS = [
        'malad' => 'Malad', 'borivali' => 'Borivali', 'kandivali' => 'Kandivali', 'goregaon' => 'Goregaon',
        'mulund' => 'Mulund', 'dadar' => 'Dadar', 'ghatkopar' => 'Ghatkopar', 'bhandup' => 'Bhandup',
    ];

    private const HOME = 'Home Shifting Services in Mumbai | GharShift';

    private const HOUSE = 'House & Home Shifting Services in Mumbai | GharShift';

    public function up(): void
    {
        foreach (self::AREAS as $slug => $area) {
            $title = 'Packers and Movers in '.$area;
            $this->area($slug, [$title.', Mumbai | GharShift', $title.' | GharShift'], $title.' East & West | GharShift');
        }
        $this->service(self::HOME, self::HOUSE);
    }

    public function down(): void
    {
        foreach (self::AREAS as $slug => $area) {
            $title = 'Packers and Movers in '.$area;
            $this->area($slug, [$title.' East & West | GharShift'], $title.($slug === 'ghatkopar' ? '' : ', Mumbai').' | GharShift');
        }
        $this->service(self::HOUSE, self::HOME);
    }

    private function area(string $slug, array $from, string $to): void
    {
        DB::table('seo_pages')->where(['kind' => 'locations', 'slug' => $slug])->whereIn('meta_title', $from)
            ->update(['meta_title' => $to, 'updated_at' => now()]);
    }

    private function service(string $from, string $to): void
    {
        $id = DB::table('services')->where('slug', 'home-shifting')->value('id');
        $row = $id ? DB::table('settings')->where('key', 'seo_service_'.$id)->first() : null;
        $meta = json_decode($row->value ?? '', true);
        if (is_array($meta) && ($meta['meta_title'] ?? null) === $from) {
            DB::table('settings')->where('key', $row->key)
                ->update(['value' => json_encode(['meta_title' => $to] + $meta, JSON_THROW_ON_ERROR), 'updated_at' => now()]);
            Cache::forget('site_settings');
        }
    }
};
