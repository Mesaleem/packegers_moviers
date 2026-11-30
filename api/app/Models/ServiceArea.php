<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ServiceArea extends Model
{
    protected $fillable = ['name', 'slug', 'zone', 'pincode', 'is_active'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }
}
