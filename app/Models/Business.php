<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Business extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'name',
        'category',
        'city',
        'country',
        'description',
        'phone',
        'email',
        'address',
        'opening_hours',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'opening_hours' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function sources(): HasMany
    {
        return $this->hasMany(BusinessSource::class);
    }

    public function uploadedFiles(): HasMany
    {
        return $this->hasMany(UploadedFile::class);
    }

    public function extractedData(): HasMany
    {
        return $this->hasMany(ExtractedBusinessData::class);
    }

    public function verificationItems(): HasMany
    {
        return $this->hasMany(VerificationItem::class);
    }

    public function websites(): HasMany
    {
        return $this->hasMany(Website::class);
    }

    public function publishedWebsite(): HasOne
    {
        return $this->hasOne(PublishedWebsite::class);
    }
}
