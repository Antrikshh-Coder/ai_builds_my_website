<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PublishedWebsite extends Model
{
    use HasFactory;

    protected $fillable = [
        'website_id',
        'business_id',
        'slug',
        'published_version_id',
        'content_snapshot',
        'seo_title',
        'seo_description',
        'view_count',
        'published_at',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'content_snapshot' => 'array',
            'is_active' => 'boolean',
            'published_at' => 'datetime',
            'view_count' => 'integer',
        ];
    }

    public function website(): BelongsTo
    {
        return $this->belongsTo(Website::class);
    }

    public function business(): BelongsTo
    {
        return $this->belongsTo(Business::class);
    }

    public function publishedVersion(): BelongsTo
    {
        return $this->belongsTo(WebsiteVersion::class, 'published_version_id');
    }
}
