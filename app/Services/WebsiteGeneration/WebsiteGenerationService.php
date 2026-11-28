<?php

namespace App\Services\WebsiteGeneration;

use App\Models\Business;
use App\Models\Website;
use App\Models\WebsiteSection;
use App\Models\WebsiteVersion;
use App\Services\AI\GeminiService;

class WebsiteGenerationService
{
    public function __construct(protected GeminiService $geminiService) {}

    /**
     * Generate a complete, verified-grounded website for a business.
     */
    public function generateWebsite(Business $business): Website
    {
        // Gather confirmed facts
        $verifiedItems = $business->verificationItems()
            ->where('is_confirmed', true)
            ->get();

        $verifiedFacts = [
            'name' => $business->name,
            'category' => $business->category,
            'city' => $business->city,
            'country' => $business->country,
            'description' => $business->description,
            'phone' => $business->phone,
            'email' => $business->email,
            'address' => $business->address,
            'opening_hours' => $business->opening_hours,
            'verified_items' => $verifiedItems->map(fn ($item) => [
                'field' => $item->field_key,
                'label' => $item->field_label,
                'confirmed_value' => $item->user_confirmed_value ?? $item->extracted_value,
            ])->toArray(),
        ];

        // Collect uploaded images for gallery/hero
        $images = $business->uploadedFiles()
            ->where(function ($q) {
                $q->where('file_type', 'image')
                    ->orWhere('mime_type', 'like', 'image/%');
            })
            ->pluck('file_path')
            ->toArray();

        $recommendedTheme = $this->recommendTheme($business->category ?? '');

        $systemInstruction = <<<'INSTRUCTION'
You are a Senior Website Architect and Copywriter for "AI Builds My Website".
Your job is to structure and write high-converting, elegant website sections based strictly on verified business facts.

GOLDEN RULE: NEVER INVENT BUSINESS FACTS.
1. Never fabricate phone numbers, addresses, opening hours, prices, certifications, awards, or customer reviews.
2. If verified data does not contain testimonials/reviews, DO NOT output a testimonials section.
3. If verified data does not contain awards/certifications, DO NOT output an awards section.
4. If pricing items are provided in verified items, include them in the products or services section with their genuine prices.
5. Tone must be professional, warm, and tailored to the business category.

Return ONLY a valid JSON object matching the requested schema.
INSTRUCTION;

        $userPrompt = "Generate website structure and copy for the following verified business data:\n"
            .json_encode($verifiedFacts, JSON_PRETTY_PRINT)
            ."\nTheme: {$recommendedTheme}\nAvailable Image Paths: ".json_encode($images);

        $generated = $this->geminiService->generateStructuredJson(
            $systemInstruction,
            $userPrompt,
            $business,
            null,
            'generate_website'
        );

        $theme = $generated['theme'] ?? $recommendedTheme;
        $colorScheme = $generated['color_scheme'] ?? $this->defaultColorScheme($theme);
        $typography = $generated['typography'] ?? 'Inter';
        $meta = $generated['_meta'] ?? [
            'generation_method' => 'deterministic_fallback',
            'model_used' => 'verified_facts_deterministic',
        ];

        // Create or update website
        $website = Website::updateOrCreate(
            [
                'business_id' => $business->id,
            ],
            [
                'user_id' => $business->user_id,
                'title' => "{$business->name} - Official Website",
                'theme' => $theme,
                'color_scheme' => $colorScheme,
                'typography' => $typography,
                'generation_method' => $meta['generation_method'] ?? 'deterministic_fallback',
                'model_used' => $meta['model_used'] ?? 'verified_facts_deterministic',
                'is_published' => false,
            ]
        );

        // Delete old sections if regenerating full site
        $website->sections()->delete();

        // Create sections
        $sections = $generated['sections'] ?? [];
        $order = 0;

        foreach ($sections as $sectionData) {
            $sectionType = $sectionData['section_type'] ?? 'hero';
            $content = $sectionData['content'] ?? [];

            // If images available and section is gallery, inject them
            if ($sectionType === 'gallery' && ! empty($images)) {
                $content['images'] = array_map(fn ($path) => asset('storage/'.$path), $images);
            }

            WebsiteSection::create([
                'website_id' => $website->id,
                'section_type' => $sectionType,
                'order_index' => $order++,
                'content' => $content,
                'is_visible' => true,
            ]);
        }

        // Snapshot Version 1
        $this->createVersionSnapshot($website, 'Initial AI generation from verified business information.');

        $business->update(['status' => 'generated']);

        return $website->load('sections');
    }

    /**
     * Regenerate a single section using AI without modifying other sections.
     */
    public function regenerateSection(WebsiteSection $section, string $userPrompt = ''): array
    {
        $website = $section->website;
        $business = $website->business;

        $systemInstruction = <<<INSTRUCTION
You are an expert website copywriter. You are regenerating a single section of a website for "{$business->name}".
GOLDEN RULE: NEVER INVENT BUSINESS FACTS.
Adhere strictly to confirmed facts. Never fabricate phone numbers, addresses, opening hours, prices, or reviews.
Regenerate ONLY the 'content' object for this specific section type: "{$section->section_type}".
Return ONLY a valid JSON object representing the updated content fields.
INSTRUCTION;

        $prompt = "Existing section content:\n".json_encode($section->content, JSON_PRETTY_PRINT)."\n"
            ."Business: {$business->name} ({$business->category} in {$business->city})\n"
            .(! empty($userPrompt) ? "User Instruction: {$userPrompt}\n" : '')
            .'Please provide improved, compelling copy tailored to the user instructions.';

        $result = $this->geminiService->generateStructuredJson(
            $systemInstruction,
            $prompt,
            $business,
            $website,
            'regenerate_section'
        );

        $meta = $result['_meta'] ?? [
            'generation_method' => 'deterministic_fallback',
            'model_used' => 'verified_facts_deterministic',
        ];
        unset($result['_meta']);
        $content = ! empty($result['content']) ? $result['content'] : $result;
        if (is_array($content)) {
            unset($content['_meta']);
        }

        return [
            'content' => $content,
            '_meta' => $meta,
        ];
    }

    /**
     * Apply regenerated content to section and record version snapshot.
     */
    public function applyRegeneratedSection(
        WebsiteSection $section,
        array $newContent,
        ?string $summary = null
    ): WebsiteSection {
        $section->update([
            'content' => array_merge($section->content, $newContent),
        ]);

        $this->createVersionSnapshot(
            $section->website,
            $summary ?? "Regenerated {$section->section_type} section with AI."
        );

        return $section;
    }

    /**
     * Create an immutable version snapshot of the website.
     */
    public function createVersionSnapshot(Website $website, ?string $summary = null): WebsiteVersion
    {
        $nextVersion = ($website->versions()->max('version_number') ?? 0) + 1;

        $snapshot = [
            'website' => [
                'id' => $website->id,
                'title' => $website->title,
                'theme' => $website->theme,
                'color_scheme' => $website->color_scheme,
                'typography' => $website->typography,
            ],
            'sections' => $website->sections()->orderBy('order_index')->get()->toArray(),
            'created_at' => now()->toIso8601String(),
        ];

        return WebsiteVersion::create([
            'website_id' => $website->id,
            'version_number' => $nextVersion,
            'snapshot' => $snapshot,
            'change_summary' => $summary ?? "Version {$nextVersion}",
            'created_by_user_id' => $website->user_id,
        ]);
    }

    /**
     * Recommend a visual theme based on the business category.
     */
    public function recommendTheme(string $category): string
    {
        $cat = strtolower($category);

        if (preg_match('/(cafe|bakery|restaurant|design|creative|art|photography|studio|boutique|florist)/i', $cat)) {
            return 'creative_premium';
        }

        if (preg_match('/(legal|law|dental|medical|clinic|doctor|accounting|tax|finance|consulting)/i', $cat)) {
            return 'minimal_professional';
        }

        return 'modern_business';
    }

    /**
     * Default color schemes for each theme.
     */
    public function defaultColorScheme(string $theme): array
    {
        return match ($theme) {
            'minimal_professional' => [
                'primary' => '#18181B',
                'secondary' => '#71717A',
                'accent' => '#2563EB',
                'background' => '#FAFAFA',
                'surface' => '#FFFFFF',
                'text' => '#09090B',
            ],
            'creative_premium' => [
                'primary' => '#7C3AED',
                'secondary' => '#EC4899',
                'accent' => '#F59E0B',
                'background' => '#FDF4FF',
                'surface' => '#FFFFFF',
                'text' => '#1E1B4B',
            ],
            default => [ // modern_business
                'primary' => '#4F46E5',
                'secondary' => '#7C3AED',
                'accent' => '#10B981',
                'background' => '#F8F9FC',
                'surface' => '#FFFFFF',
                'text' => '#17172B',
            ],
        };
    }
}
