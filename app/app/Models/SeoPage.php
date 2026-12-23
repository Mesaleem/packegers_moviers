<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SeoPage extends Model
{
    protected $fillable = [
        'kind', 'slug', 'origin', 'destination', 'heading', 'summary', 'body',
        'meta_title', 'meta_description', 'published',
    ];

    protected function casts(): array
    {
        return ['published' => 'boolean', 'first_published_at' => 'datetime'];
    }

    public function path(): string
    {
        return '/'.$this->kind.'/'.$this->slug;
    }
}
