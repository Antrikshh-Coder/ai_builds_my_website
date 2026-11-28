<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Website extends Model
{
    use HasFactory;

    protected $fillable = [
        'business_id',
        'user_id',
        'title',
        'theme',
        'color_scheme',
        'typography',
        'custom_css',
        'generation_method',
        'model_used',
        'is_published',
    ];

    protected function casts(): array
    {
        return [
            'color_scheme' => 'array',
            'is_published' => 'boolean',
        ];
    }

    public function business(): BelongsTo
    {
        return $this->belongsTo(Business::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function sections(): HasMany
    {
        return $this->hasMany(WebsiteSection::class)->orderBy('order_index');
    }

    public function versions(): HasMany
    {
        return $this->hasMany(WebsiteVersion::class)->orderByDesc('version_number');
    }

    public function publishedWebsite(): HasOne
    {
        return $this->hasOne(PublishedWebsite::class);
    }
}
