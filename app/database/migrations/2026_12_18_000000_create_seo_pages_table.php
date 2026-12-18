<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('seo_pages', function (Blueprint $table) {
            $table->id();
            $table->string('kind', 12);
            $table->string('slug', 120);
            $table->string('origin', 90);
            $table->string('destination', 90)->nullable();
            $table->string('heading', 160);
            $table->string('summary', 320);
            $table->text('body');
            $table->string('meta_title', 150)->nullable();
            $table->string('meta_description', 320)->nullable();
            $table->boolean('published')->default(false)->index();
            $table->timestamp('first_published_at')->nullable();
            $table->timestamps();
            $table->unique(['kind', 'slug']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seo_pages');
    }
};
