<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $drafts = json_decode(file_get_contents(database_path('seeders/data/coverage.json')), true, 512, JSON_THROW_ON_ERROR);
        DB::transaction(static function () use ($drafts) {
            foreach ($drafts as $draft) {
                $exists = DB::table('seo_pages')->where(['slug' => $draft['slug'], 'kind' => $draft['kind']])->exists();
                if (! $exists) {
                    DB::table('seo_pages')->insert([...$draft, 'published' => false, 'created_at' => now(), 'updated_at' => now()]);
                }
            }
        });
    }

    public function down(): void
    {
        // The imported drafts become editable customer records. Keep them on rollback.
    }
};
