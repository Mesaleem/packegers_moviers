<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $drafts = json_decode(file_get_contents(database_path('seeders/data/coverage.json')), true, 512, JSON_THROW_ON_ERROR);
        $confirmed = [
            'locations' => ['andheri', 'powai', 'thane-west', 'navi-mumbai', 'borivali', 'bandra', 'dadar', 'chembur'],
            'routes' => ['mumbai-to-pune', 'mumbai-to-bengaluru', 'mumbai-to-hyderabad', 'mumbai-to-delhi-ncr',
                'mumbai-to-ahmedabad', 'mumbai-to-nashik', 'mumbai-to-goa'],
        ];

        DB::transaction(static function () use ($drafts, $confirmed) {
            foreach ($drafts as $draft) {
                if (! in_array($draft['slug'], $confirmed[$draft['kind']] ?? [], true)) {
                    continue;
                }
                $page = DB::table('seo_pages')->where('kind', $draft['kind'])->where('slug', $draft['slug'])
                    ->where('published', false)->whereNull('first_published_at')->lockForUpdate()->first();
                if (! $page) {
                    continue;
                }
                // Compare in PHP so case-insensitive SQL collations cannot hide owner edits.
                unset($draft['published']);
                foreach ($draft as $field => $value) {
                    if ($page->{$field} !== $value) {
                        continue 2;
                    }
                }
                DB::table('seo_pages')->where('id', $page->id)->update([
                    'published' => true, 'first_published_at' => now(), 'updated_at' => now(),
                ]);
            }
        });
    }

    public function down(): void
    {
        // Editors control visibility after launch. A rollback must not remove public URLs.
    }
};
