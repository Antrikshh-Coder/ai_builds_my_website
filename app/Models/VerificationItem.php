<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VerificationItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'business_id',
        'field_key',
        'field_label',
        'extracted_value',
        'source_type',
        'source_reference',
        'verification_status',
        'confidence_score',
        'conflicting_values',
        'user_confirmed_value',
        'is_confirmed',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'conflicting_values' => 'array',
            'is_confirmed' => 'boolean',
            'confidence_score' => 'float',
        ];
    }

    public function business(): BelongsTo
    {
        return $this->belongsTo(Business::class);
    }
}
