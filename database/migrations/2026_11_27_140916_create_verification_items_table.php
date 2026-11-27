<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('verification_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('business_id')->constrained()->cascadeOnDelete();
            $table->string('field_key'); // phone, email, address, opening_hours, services, products, pricing, awards, reviews, history
            $table->string('field_label');
            $table->text('extracted_value')->nullable();
            $table->string('source_type'); // user_input, uploaded_file, web_source
            $table->string('source_reference')->nullable();
            $table->string('verification_status')->default('needs_confirmation'); // verified, needs_confirmation, conflicting, missing, unavailable
            $table->decimal('confidence_score', 4, 2)->nullable();
            $table->json('conflicting_values')->nullable();
            $table->text('user_confirmed_value')->nullable();
            $table->boolean('is_confirmed')->default(false);
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['business_id', 'field_key']);
            $table->index(['business_id', 'verification_status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('verification_items');
    }
};
