<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class QuoteRequest extends Model
{
    protected $fillable = [
        'reference', 'name', 'phone', 'email', 'move_type', 'house_size',
        'from_location', 'to_location', 'distance_km', 'move_date',
        'needs_vehicle_transport', 'needs_storage', 'notes',
        'estimate_min', 'estimate_max', 'status', 'source', 'ip',
        'admin_notes', 'final_price', 'contacted_at', 'callback_type', 'callback_at',
    ];

    public const STATUSES = ['new', 'contacted', 'surveyed', 'booked', 'completed', 'lost'];

    protected $hidden = ['ip'];

    protected function casts(): array
    {
        return [
            'move_date' => 'date:Y-m-d',
            'needs_vehicle_transport' => 'boolean',
            'needs_storage' => 'boolean',
            'contacted_at' => 'datetime',
            'callback_at' => 'datetime',
            'final_price' => 'integer',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (QuoteRequest $quote) {
            if (! $quote->reference) {
                do {
                    $ref = 'SE-'.now()->format('ymd').'-'.Str::upper(Str::random(4));
                } while (static::where('reference', $ref)->exists());
                $quote->reference = $ref;
            }
        });
    }
}
