<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\ExtractedBusinessData;
use App\Models\User;
use App\Models\VerificationItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class BusinessVerificationTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_business_and_list_businesses(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/businesses', [
            'name' => 'The Roasted Bean Cafe',
            'category' => 'Artisanal Cafe & Bakery',
            'city' => 'Mumbai',
            'country' => 'India',
            'description' => 'Specialty organic coffee and sourdough bakery in Bandra.',
            'phone' => '+91 98765 43210',
            'email' => 'hello@roastedbean.in',
            'address' => '12 Chapel Road, Bandra West, Mumbai 400050',
            'opening_hours' => [
                'monday_friday' => '08:00 AM - 10:00 PM',
                'saturday_sunday' => '07:30 AM - 11:00 PM',
            ],
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('business.name', 'The Roasted Bean Cafe')
            ->assertJsonPath('business.status', 'onboarding');

        $listResponse = $this->actingAs($user, 'sanctum')->getJson('/api/businesses');
        $listResponse->assertStatus(200)
            ->assertJsonCount(1, 'businesses');
    }

    public function test_user_cannot_access_another_users_business(): void
    {
        $user1 = User::factory()->create();
        $user2 = User::factory()->create();

        $business = Business::create([
            'user_id' => $user1->id,
            'name' => 'User1 Secret Business',
            'status' => 'onboarding',
        ]);

        $response = $this->actingAs($user2, 'sanctum')->getJson("/api/businesses/{$business->id}");
        $response->assertStatus(403);
    }

    public function test_user_can_add_source_and_upload_files(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $business = Business::create([
            'user_id' => $user->id,
            'name' => 'Green Earth Florals',
            'status' => 'onboarding',
        ]);

        $sourceResponse = $this->actingAs($user, 'sanctum')->postJson("/api/businesses/{$business->id}/sources", [
            'source_type' => 'website',
            'url' => 'https://greenearthflorals.com',
        ]);

        $sourceResponse->assertStatus(201)
            ->assertJsonPath('source.source_type', 'website');

        $file = UploadedFile::fake()->create('menu.pdf', 500, 'application/pdf');

        $uploadResponse = $this->actingAs($user, 'sanctum')->postJson("/api/businesses/{$business->id}/upload", [
            'files' => [$file],
        ]);

        $uploadResponse->assertStatus(201)
            ->assertJsonCount(1, 'uploaded_files');

        $this->assertDatabaseHas('uploaded_files', [
            'business_id' => $business->id,
            'original_name' => 'menu.pdf',
        ]);
    }

    public function test_conflict_detection_when_sources_disagree_on_phone(): void
    {
        $user = User::factory()->create();
        $business = Business::create([
            'user_id' => $user->id,
            'name' => 'Apex Dental Care',
            'phone' => '9876543210', // User input
            'status' => 'onboarding',
        ]);

        // Simulate an uploaded document or crawled source that extracted a different phone number
        ExtractedBusinessData::create([
            'business_id' => $business->id,
            'source_type' => 'upload',
            'source_label' => 'clinic-brochure.pdf',
            'raw_content' => 'Apex Dental Care, for appointments call: 9876501234',
            'structured_data' => [
                'phones' => ['9876501234'],
                'emails' => ['info@apexdental.com'],
            ],
        ]);

        $response = $this->actingAs($user, 'sanctum')->getJson("/api/businesses/{$business->id}/verification");

        $response->assertStatus(200)
            ->assertJsonPath('has_conflicts', true);

        // Find phone item in response
        $items = collect($response->json('verification_items'));
        $phoneItem = $items->firstWhere('field_key', 'phone');

        $this->assertNotNull($phoneItem);
        $this->assertEquals('conflicting', $phoneItem['verification_status']);
        $this->assertCount(2, $phoneItem['conflicting_values']);
    }

    public function test_user_can_resolve_conflict_and_confirm_verification(): void
    {
        $user = User::factory()->create();
        $business = Business::create([
            'user_id' => $user->id,
            'name' => 'Apex Dental Care',
            'phone' => '9876543210',
            'status' => 'verifying',
        ]);

        $item = VerificationItem::create([
            'business_id' => $business->id,
            'field_key' => 'phone',
            'field_label' => 'Business Phone Number',
            'extracted_value' => '9876543210',
            'source_type' => 'conflicting_sources',
            'verification_status' => 'conflicting',
            'is_confirmed' => false,
            'conflicting_values' => [
                ['value' => '9876543210', 'sources' => ['User Input']],
                ['value' => '9876501234', 'sources' => ['clinic-brochure.pdf']],
            ],
        ]);

        $resolveResponse = $this->actingAs($user, 'sanctum')->putJson("/api/verification/{$item->id}", [
            'confirmed_value' => '9876501234',
            'notes' => 'Selected updated clinic direct desk number.',
        ]);

        $resolveResponse->assertStatus(200)
            ->assertJsonPath('verification_item.is_confirmed', true)
            ->assertJsonPath('verification_item.user_confirmed_value', '9876501234')
            ->assertJsonPath('verification_item.verification_status', 'verified');

        $this->assertDatabaseHas('businesses', [
            'id' => $business->id,
            'phone' => '9876501234',
        ]);
    }
}
