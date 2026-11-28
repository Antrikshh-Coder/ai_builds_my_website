<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Business;
use App\Models\Website;
use App\Models\WebsiteSection;
use App\Models\WebsiteVersion;
use App\Services\Publishing\PublishingService;
use App\Services\WebsiteGeneration\WebsiteGenerationService;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WebsiteController extends Controller
{
    public function generate(
        Request $request,
        Business $business,
        WebsiteGenerationService $generationService
    ): JsonResponse {
        $this->authorize('update', $business);

        $website = $generationService->generateWebsite($business);

        return response()->json([
            'message' => 'Website generated successfully.',
            'website' => $website->load(['sections', 'business']),
        ], 201);
    }

    public function show(Request $request, Website $website): JsonResponse
    {
        $this->authorize('view', $website);

        $website->load([
            'sections' => fn ($q) => $q->orderBy('order_index'),
            'versions' => fn ($q) => $q->orderByDesc('version_number'),
            'publishedWebsite',
            'business.uploadedFiles',
        ]);

        return response()->json([
            'website' => $website,
        ]);
    }

    public function update(Request $request, Website $website): JsonResponse
    {
        $this->authorize('update', $website);

        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'theme' => ['sometimes', 'string', 'in:modern_business,minimal_professional,creative_premium'],
            'color_scheme' => ['sometimes', 'array'],
            'typography' => ['sometimes', 'string'],
            'custom_css' => ['nullable', 'string', 'max:10000'],
        ]);

        $website->update($validated);

        return response()->json([
            'message' => 'Website settings updated successfully.',
            'website' => $website,
        ]);
    }

    public function updateSection(Request $request, Website $website, WebsiteSection $section): JsonResponse
    {
        $this->authorize('update', $website);

        if ($section->website_id !== $website->id) {
            abort(404, 'Section does not belong to this website.');
        }

        $validated = $request->validate([
            'content' => ['sometimes', 'array'],
            'order_index' => ['sometimes', 'integer'],
            'is_visible' => ['sometimes', 'boolean'],
        ]);

        $section->update($validated);

        return response()->json([
            'message' => 'Section updated successfully.',
            'section' => $section,
        ]);
    }

    public function regenerateSection(
        Request $request,
        Website $website,
        WebsiteSection $section,
        WebsiteGenerationService $generationService
    ): JsonResponse {
        $this->authorize('update', $website);

        if ($section->website_id !== $website->id) {
            abort(404, 'Section does not belong to this website.');
        }

        $prompt = $request->input('prompt', '');
        $regenerated = $generationService->regenerateSection($section, $prompt);
        $proposed = $regenerated['content'] ?? $regenerated;
        $meta = $regenerated['_meta'] ?? [];

        return response()->json([
            'message' => 'Section regenerated successfully. Review changes before applying.',
            'section_id' => $section->id,
            'current_content' => $section->content,
            'proposed_content' => $proposed,
            'generation_method' => $meta['generation_method'] ?? 'deterministic_fallback',
            'model_used' => $meta['model_used'] ?? 'verified_facts_deterministic',
        ]);
    }

    public function applyRegeneration(
        Request $request,
        Website $website,
        WebsiteSection $section,
        WebsiteGenerationService $generationService
    ): JsonResponse {
        $this->authorize('update', $website);

        if ($section->website_id !== $website->id) {
            abort(404, 'Section does not belong to this website.');
        }

        $request->validate([
            'content' => ['required', 'array'],
        ]);

        $updated = $generationService->applyRegeneratedSection(
            $section,
            $request->input('content'),
            $request->input('summary', 'AI section regeneration accepted.')
        );

        return response()->json([
            'message' => 'AI regenerated content applied successfully.',
            'section' => $updated,
        ]);
    }

    public function addSection(Request $request, Website $website): JsonResponse
    {
        $this->authorize('update', $website);

        $validated = $request->validate([
            'section_type' => ['required', 'string'],
            'content' => ['required', 'array'],
        ]);

        $maxOrder = $website->sections()->max('order_index') ?? -1;

        $section = $website->sections()->create([
            'section_type' => $validated['section_type'],
            'content' => $validated['content'],
            'order_index' => $maxOrder + 1,
            'is_visible' => true,
        ]);

        return response()->json([
            'message' => 'Section added successfully.',
            'section' => $section,
        ], 201);
    }

    public function deleteSection(Request $request, Website $website, WebsiteSection $section): JsonResponse
    {
        $this->authorize('update', $website);

        if ($section->website_id !== $website->id) {
            abort(404, 'Section does not belong to this website.');
        }

        $section->delete();

        return response()->json([
            'message' => 'Section removed successfully.',
        ]);
    }

    public function versions(Request $request, Website $website): JsonResponse
    {
        $this->authorize('view', $website);

        $versions = $website->versions()->orderByDesc('version_number')->get();

        return response()->json([
            'versions' => $versions,
        ]);
    }

    public function restoreVersion(Request $request, Website $website, WebsiteVersion $version): JsonResponse
    {
        $this->authorize('update', $website);

        if ($version->website_id !== $website->id) {
            abort(404, 'Version does not belong to this website.');
        }

        $snapshot = $version->snapshot;

        // Restore website settings
        if (! empty($snapshot['website'])) {
            $wData = $snapshot['website'];
            $website->update([
                'title' => $wData['title'] ?? $website->title,
                'theme' => $wData['theme'] ?? $website->theme,
                'color_scheme' => $wData['color_scheme'] ?? $website->color_scheme,
                'typography' => $wData['typography'] ?? $website->typography,
            ]);
        }

        // Restore sections
        if (! empty($snapshot['sections'])) {
            $website->sections()->delete();
            foreach ($snapshot['sections'] as $sec) {
                $website->sections()->create([
                    'section_type' => $sec['section_type'],
                    'order_index' => $sec['order_index'],
                    'content' => $sec['content'],
                    'is_visible' => $sec['is_visible'] ?? true,
                ]);
            }
        }

        return response()->json([
            'message' => "Restored version {$version->version_number} successfully.",
            'website' => $website->load('sections'),
        ]);
    }

    public function publish(Request $request, Website $website, PublishingService $service): JsonResponse
    {
        $this->authorize('update', $website);

        $customSlug = $request->input('custom_slug');

        try {
            $published = $service->publish($website, $customSlug);

            return response()->json([
                'message' => 'Website published successfully.',
                'published_website' => $published,
                'public_url' => $service->getPublicUrl($published),
            ]);
        } catch (Exception $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    public function unpublish(Request $request, Website $website, PublishingService $service): JsonResponse
    {
        $this->authorize('update', $website);

        try {
            $published = $service->unpublish($website);

            return response()->json([
                'message' => 'Website unpublished successfully.',
                'published_website' => $published,
            ]);
        } catch (Exception $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 422);
        }
    }
}
