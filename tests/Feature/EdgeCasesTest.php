<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\BusinessSource;
use App\Models\User;
use App\Models\Website;
use App\Services\Research\WebResearchService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class EdgeCasesTest extends TestCase
{
    use RefreshDatabase;

    public function test_cannot_create_business_without_name(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/businesses', [
            'name' => '',
            'city' => 'Mumbai',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name']);
    }

    public function test_unsupported_file_types_are_rejected(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $business = Business::create(['user_id' => $user->id, 'name' => 'Tech Corp']);

        $maliciousFile = UploadedFile::fake()->create('script.sh', 100, 'application/x-sh');

        $response = $this->actingAs($user, 'sanctum')->postJson("/api/businesses/{$business->id}/upload", [
            'files' => [$maliciousFile],
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['files.0']);
    }

    public function test_ssrf_attacks_are_blocked_by_web_research_service(): void
    {
        $service = new WebResearchService;

        $this->assertFalse($service->isSafeUrl('http://127.0.0.1:8000/admin'));
        $this->assertFalse($service->isSafeUrl('http://localhost:3306'));
        $this->assertFalse($service->isSafeUrl('http://192.168.1.1/secret'));
        $this->assertFalse($service->isSafeUrl('http://10.0.0.1/internal'));
        $this->assertFalse($service->isSafeUrl('file:///etc/passwd'));
        $this->assertTrue($service->isSafeUrl('https://example.com'));
    }

    public function test_social_media_login_walls_are_handled_gracefully(): void
    {
        $user = User::factory()->create();
        $business = Business::create(['user_id' => $user->id, 'name' => 'Fashion Studio']);

        $source = BusinessSource::create([
            'business_id' => $business->id,
            'source_type' => 'instagram',
            'url' => 'https://instagram.com/fashionstudio',
            'scrape_status' => 'pending',
        ]);

        $service = new WebResearchService;
        $extracted = $service->processSource($source);

        $this->assertNotNull($extracted);
        $this->assertEquals('blocked', $source->fresh()->scrape_status);
        $this->assertStringContainsString('instagram.com requires authentication', $source->fresh()->notes);
    }

    public function test_cannot_publish_empty_website(): void
    {
        $user = User::factory()->create();
        $business = Business::create(['user_id' => $user->id, 'name' => 'Empty Enterprise']);
        $website = Website::create(['business_id' => $business->id, 'user_id' => $user->id, 'title' => 'Empty']);

        $response = $this->actingAs($user, 'sanctum')->postJson("/api/websites/{$website->id}/publish");

        $response->assertStatus(422)
            ->assertJsonPath('message', 'Cannot publish an empty website. Please add or generate at least one visible section.');
    }

    public function test_ai_status_endpoint_returns_diagnostics_and_generation_method(): void
    {
        $response = $this->getJson('/api/ai/status');
        $response->assertStatus(200)
            ->assertJsonStructure(['status', 'model', 'generation_method', 'latency_ms']);
    }

    public function test_search_api_research_preserves_evidence_snippets_and_source_urls(): void
    {
        $user = User::factory()->create();
        $business = Business::create([
            'user_id' => $user->id,
            'name' => 'Blue Tokai',
            'category' => 'Coffee Roastery',
            'city' => 'Mumbai',
        ]);

        $service = new WebResearchService;
        $items = $service->researchBusinessWebPresence($business);

        $this->assertIsArray($items);
        // Verify that any discovered item properly preserves structured evidence
        foreach ($items as $item) {
            $this->assertEquals('search_api', $item->source_type);
            $this->assertNotNull($item->structured_data['snippet']);
            $this->assertNotNull($item->structured_data['url']);
        }
    }
}
