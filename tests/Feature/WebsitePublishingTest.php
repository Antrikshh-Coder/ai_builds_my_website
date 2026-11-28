<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\User;
use App\Models\VerificationItem;
use App\Models\Website;
use App\Models\WebsiteSection;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WebsitePublishingTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_generate_website_from_verified_business(): void
    {
        $user = User::factory()->create();
        $business = Business::create([
            'user_id' => $user->id,
            'name' => 'The Roasted Bean Cafe',
            'category' => 'Artisanal Cafe',
            'city' => 'Mumbai',
            'phone' => '+91 98765 43210',
            'email' => 'hello@roastedbean.in',
            'address' => 'Bandra West, Mumbai',
            'status' => 'verified',
        ]);

        VerificationItem::create([
            'business_id' => $business->id,
            'field_key' => 'phone',
            'field_label' => 'Phone',
            'extracted_value' => '+91 98765 43210',
            'source_type' => 'user_input',
            'user_confirmed_value' => '+91 98765 43210',
            'is_confirmed' => true,
            'verification_status' => 'verified',
        ]);

        $response = $this->actingAs($user, 'sanctum')
            ->postJson("/api/businesses/{$business->id}/generate");

        $response->assertStatus(201)
            ->assertJsonPath('website.title', 'The Roasted Bean Cafe - Official Website')
            ->assertJsonPath('website.theme', 'creative_premium');

        $this->assertDatabaseHas('websites', [
            'business_id' => $business->id,
        ]);

        $website = Website::where('business_id', $business->id)->first();
        $this->assertGreaterThan(0, $website->sections()->count());
        $this->assertEquals(1, $website->versions()->count());
    }

    public function test_user_can_edit_website_settings_and_sections(): void
    {
        $user = User::factory()->create();
        $business = Business::create([
            'user_id' => $user->id,
            'name' => 'Serene Yoga Studio',
            'status' => 'generated',
        ]);

        $website = Website::create([
            'business_id' => $business->id,
            'user_id' => $user->id,
            'title' => 'Serene Yoga Studio',
            'theme' => 'minimal_professional',
        ]);

        $section = WebsiteSection::create([
            'website_id' => $website->id,
            'section_type' => 'hero',
            'order_index' => 0,
            'content' => ['headline' => 'Original Headline', 'subheadline' => 'Original Sub'],
            'is_visible' => true,
        ]);

        // Edit section
        $updateSecResponse = $this->actingAs($user, 'sanctum')
            ->putJson("/api/websites/{$website->id}/sections/{$section->id}", [
                'content' => ['headline' => 'Find Your Balance & Inner Peace', 'subheadline' => 'Updated subheadline'],
            ]);

        $updateSecResponse->assertStatus(200)
            ->assertJsonPath('section.content.headline', 'Find Your Balance & Inner Peace');

        // Edit website settings
        $updateWebResponse = $this->actingAs($user, 'sanctum')
            ->putJson("/api/websites/{$website->id}", [
                'theme' => 'modern_business',
                'typography' => 'Instrument Sans',
            ]);

        $updateWebResponse->assertStatus(200)
            ->assertJsonPath('website.theme', 'modern_business');
    }

    public function test_user_can_regenerate_single_section_with_ai(): void
    {
        $user = User::factory()->create();
        $business = Business::create([
            'user_id' => $user->id,
            'name' => 'The Roasted Bean',
            'city' => 'Mumbai',
            'status' => 'generated',
        ]);

        $website = Website::create([
            'business_id' => $business->id,
            'user_id' => $user->id,
            'title' => 'The Roasted Bean',
            'theme' => 'creative_premium',
        ]);

        $heroSection = WebsiteSection::create([
            'website_id' => $website->id,
            'section_type' => 'hero',
            'order_index' => 0,
            'content' => ['headline' => 'Old Headline'],
            'is_visible' => true,
        ]);

        $aboutSection = WebsiteSection::create([
            'website_id' => $website->id,
            'section_type' => 'about',
            'order_index' => 1,
            'content' => ['title' => 'Untouched About Section'],
            'is_visible' => true,
        ]);

        // Request regeneration for hero only
        $regenResponse = $this->actingAs($user, 'sanctum')
            ->postJson("/api/websites/{$website->id}/sections/{$heroSection->id}/regenerate", [
                'prompt' => 'Make it more welcoming and emphasize our artisan specialty brews.',
            ]);

        $regenResponse->assertStatus(200)
            ->assertJsonStructure(['message', 'current_content', 'proposed_content']);

        $proposed = $regenResponse->json('proposed_content');

        // Apply regeneration
        $applyResponse = $this->actingAs($user, 'sanctum')
            ->postJson("/api/websites/{$website->id}/sections/{$heroSection->id}/apply-regeneration", [
                'content' => $proposed,
            ]);

        $applyResponse->assertStatus(200);

        // Verify other section was untouched
        $this->assertEquals('Untouched About Section', $aboutSection->fresh()->content['title']);
    }

    public function test_user_can_publish_and_access_public_website(): void
    {
        $user = User::factory()->create();
        $business = Business::create([
            'user_id' => $user->id,
            'name' => 'ABC Cafe',
            'city' => 'Mumbai',
            'status' => 'generated',
        ]);

        $website = Website::create([
            'business_id' => $business->id,
            'user_id' => $user->id,
            'title' => 'ABC Cafe',
            'theme' => 'creative_premium',
        ]);

        WebsiteSection::create([
            'website_id' => $website->id,
            'section_type' => 'hero',
            'order_index' => 0,
            'content' => ['headline' => 'Welcome to ABC Cafe'],
            'is_visible' => true,
        ]);

        // Publish
        $publishResponse = $this->actingAs($user, 'sanctum')
            ->postJson("/api/websites/{$website->id}/publish", [
                'custom_slug' => 'abc-cafe-mumbai',
            ]);

        $publishResponse->assertStatus(200)
            ->assertJsonPath('published_website.slug', 'abc-cafe-mumbai')
            ->assertJsonPath('published_website.is_active', true);

        // Public access without auth
        $publicResponse = $this->getJson('/api/public-sites/abc-cafe-mumbai');
        $publicResponse->assertStatus(200)
            ->assertJsonPath('site.slug', 'abc-cafe-mumbai')
            ->assertJsonPath('site.views', 1);

        // Unpublish
        $unpublishResponse = $this->actingAs($user, 'sanctum')
            ->postJson("/api/websites/{$website->id}/unpublish");

        $unpublishResponse->assertStatus(200)
            ->assertJsonPath('published_website.is_active', false);

        // Should return 404 after unpublish
        $afterUnpublishResponse = $this->getJson('/api/public-sites/abc-cafe-mumbai');
        $afterUnpublishResponse->assertStatus(404);
    }

    public function test_two_businesses_requesting_same_slug_get_unique_slugs(): void
    {
        $user1 = User::factory()->create();
        $user2 = User::factory()->create();

        $business1 = Business::create(['user_id' => $user1->id, 'name' => 'Royal Bakery', 'city' => 'Delhi', 'status' => 'generated']);
        $business2 = Business::create(['user_id' => $user2->id, 'name' => 'Royal Bakery', 'city' => 'Delhi', 'status' => 'generated']);

        $website1 = Website::create(['business_id' => $business1->id, 'user_id' => $user1->id, 'title' => 'Royal Bakery 1']);
        WebsiteSection::create(['website_id' => $website1->id, 'section_type' => 'hero', 'content' => ['headline' => 'H1']]);

        $website2 = Website::create(['business_id' => $business2->id, 'user_id' => $user2->id, 'title' => 'Royal Bakery 2']);
        WebsiteSection::create(['website_id' => $website2->id, 'section_type' => 'hero', 'content' => ['headline' => 'H2']]);

        $this->actingAs($user1, 'sanctum')->postJson("/api/websites/{$website1->id}/publish", ['custom_slug' => 'royal-bakery']);
        $res2 = $this->actingAs($user2, 'sanctum')->postJson("/api/websites/{$website2->id}/publish", ['custom_slug' => 'royal-bakery']);

        $res2->assertStatus(200);
        $this->assertEquals('royal-bakery-1', $res2->json('published_website.slug'));
    }

    public function test_unpublished_draft_websites_remain_strictly_private_and_return_404(): void
    {
        $user = User::factory()->create();
        $business = Business::create(['user_id' => $user->id, 'name' => 'Secret Stealth Co', 'city' => 'Pune', 'status' => 'generated']);
        $website = Website::create(['business_id' => $business->id, 'user_id' => $user->id, 'title' => 'Secret Stealth Co', 'is_published' => false]);
        WebsiteSection::create(['website_id' => $website->id, 'section_type' => 'hero', 'content' => ['headline' => 'Classified Draft']]);

        // Attempting public access by guessing the slug must return 404
        $response = $this->getJson('/api/public-sites/secret-stealth-co');
        $response->assertStatus(404)
            ->assertJsonPath('message', 'Website not found or is currently private.');
    }

    public function test_public_website_url_resolves_configured_deployed_domain(): void
    {
        config(['app.url' => 'https://ai-builds-my-website.live']);

        $user = User::factory()->create();
        $business = Business::create(['user_id' => $user->id, 'name' => 'Acme Cloud', 'city' => 'Bangalore', 'status' => 'generated']);
        $website = Website::create(['business_id' => $business->id, 'user_id' => $user->id, 'title' => 'Acme Cloud']);
        WebsiteSection::create(['website_id' => $website->id, 'section_type' => 'hero', 'content' => ['headline' => 'Acme Cloud Headline']]);

        $publishResponse = $this->actingAs($user, 'sanctum')
            ->postJson("/api/websites/{$website->id}/publish", [
                'custom_slug' => 'acme-cloud-bangalore',
            ]);

        $publishResponse->assertStatus(200);
        $this->assertEquals('https://ai-builds-my-website.live/sites/acme-cloud-bangalore', $publishResponse->json('public_url'));

        $publicResponse = $this->getJson('/api/public-sites/acme-cloud-bangalore');
        $publicResponse->assertStatus(200);
        $this->assertEquals('https://ai-builds-my-website.live/sites/acme-cloud-bangalore', $publicResponse->json('site.public_url'));
    }

    public function test_website_generation_records_generation_method_and_model_used(): void
    {
        $user = User::factory()->create();
        $business = Business::create([
            'user_id' => $user->id,
            'name' => 'Artisan Roastery',
            'city' => 'Mumbai',
            'category' => 'Artisanal Cafe',
            'phone' => '+91 98200 11111',
            'status' => 'verifying',
        ]);

        $business->verificationItems()->create([
            'field_key' => 'phone',
            'field_label' => 'Phone',
            'extracted_value' => '+91 98200 11111',
            'source_type' => 'user_input',
            'verification_status' => 'verified',
            'is_confirmed' => true,
        ]);

        $response = $this->actingAs($user, 'sanctum')->postJson("/api/businesses/{$business->id}/generate");
        $response->assertSuccessful();

        $website = Website::where('business_id', $business->id)->first();
        $this->assertNotNull($website);
        $this->assertNotNull($website->generation_method);
        $this->assertNotNull($website->model_used);
    }
}
