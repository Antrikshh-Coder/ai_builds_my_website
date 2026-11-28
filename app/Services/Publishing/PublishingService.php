<?php

namespace App\Services\Publishing;

use App\Models\Business;
use App\Models\PublishedWebsite;
use App\Models\Website;
use App\Services\WebsiteGeneration\WebsiteGenerationService;
use Exception;
use Illuminate\Support\Str;

class PublishingService
{
    public function __construct(protected WebsiteGenerationService $generationService) {}

    /**
     * Publish a website to a live public URL with a unique slug and immutable snapshot.
     */
    public function publish(Website $website, ?string $customSlug = null): PublishedWebsite
    {
        $business = $website->business;

        if ($website->sections()->where('is_visible', true)->count() === 0) {
            throw new Exception('Cannot publish an empty website. Please add or generate at least one visible section.');
        }

        // Determine unique slug
        $slug = $this->resolveUniqueSlug($business, $customSlug, $website->id);

        // Create version snapshot
        $version = $this->generationService->createVersionSnapshot($website, 'Published website version.');

        // Build complete content snapshot
        $contentSnapshot = [
            'website' => [
                'id' => $website->id,
                'title' => $website->title,
                'theme' => $website->theme,
                'color_scheme' => $website->color_scheme,
                'typography' => $website->typography,
                'custom_css' => $website->custom_css,
            ],
            'business' => [
                'name' => $business->name,
                'category' => $business->category,
                'city' => $business->city,
                'country' => $business->country,
                'phone' => $business->phone,
                'email' => $business->email,
                'address' => $business->address,
                'opening_hours' => $business->opening_hours,
            ],
            'sections' => $website->sections()
                ->where('is_visible', true)
                ->orderBy('order_index')
                ->get()
                ->toArray(),
        ];

        $seoTitle = "{$business->name} | Official Website".($business->city ? " - {$business->city}" : '');
        $seoDescription = $business->description ? mb_substr($business->description, 0, 160) : "Official website for {$business->name}.";

        $published = PublishedWebsite::updateOrCreate(
            [
                'website_id' => $website->id,
            ],
            [
                'business_id' => $business->id,
                'slug' => $slug,
                'published_version_id' => $version->id,
                'content_snapshot' => $contentSnapshot,
                'seo_title' => $seoTitle,
                'seo_description' => $seoDescription,
                'published_at' => now(),
                'is_active' => true,
            ]
        );

        $website->update(['is_published' => true]);
        $business->update(['status' => 'published']);

        return $published;
    }

    /**
     * Unpublish a website, removing public access.
     */
    public function unpublish(Website $website): PublishedWebsite
    {
        $published = $website->publishedWebsite;

        if (! $published) {
            throw new Exception('Website is not currently published.');
        }

        $published->update(['is_active' => false]);
        $website->update(['is_published' => false]);
        $website->business->update(['status' => 'generated']);

        return $published;
    }

    /**
     * Retrieve public website data by slug and increment view count.
     */
    public function getPublicSite(string $slug): ?array
    {
        $published = PublishedWebsite::where('slug', $slug)
            ->where('is_active', true)
            ->first();

        if (! $published) {
            return null;
        }

        // Increment view count asynchronously/safely
        $published->increment('view_count');

        return [
            'slug' => $published->slug,
            'public_url' => $this->getPublicUrl($published),
            'seo_title' => $published->seo_title,
            'seo_description' => $published->seo_description,
            'published_at' => $published->published_at,
            'content' => $published->content_snapshot,
            'views' => $published->view_count,
        ];
    }

    /**
     * Resolve the absolute public URL matching deployed environment domain.
     */
    public function getPublicUrl(PublishedWebsite $published): string
    {
        $baseUrl = rtrim(config('app.url', url('/')), '/');

        return "{$baseUrl}/sites/{$published->slug}";
    }

    /**
     * Resolve unique, URL-safe slug for the website.
     */
    public function resolveUniqueSlug(Business $business, ?string $customSlug, int $currentWebsiteId): string
    {
        $base = ! empty($customSlug)
            ? Str::slug($customSlug)
            : Str::slug("{$business->name} ".($business->city ?? ''));

        if (empty($base)) {
            $base = 'business-site-'.Str::random(6);
        }

        $slug = $base;
        $counter = 1;

        while (
            PublishedWebsite::where('slug', $slug)
                ->where('website_id', '!=', $currentWebsiteId)
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
