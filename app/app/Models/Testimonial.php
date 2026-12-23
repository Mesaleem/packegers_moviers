<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

class Testimonial extends Model
{
    protected $fillable = ['name', 'location', 'move_type', 'rating', 'message', 'is_published'];

    public static function publishedForSite(): Collection
    {
        return self::where('is_published', true)->latest()->limit(12)
            ->get(['id', 'name', 'location', 'move_type', 'rating', 'message']);
    }

    protected function casts(): array
    {
        return ['is_published' => 'boolean', 'rating' => 'integer'];
    }
}
