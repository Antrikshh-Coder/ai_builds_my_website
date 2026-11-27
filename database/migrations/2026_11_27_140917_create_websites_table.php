<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('websites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('business_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->string('theme')->default('modern_business'); // modern_business, minimal_professional, creative_premium
            $table->json('color_scheme')->nullable();
            $table->string('typography')->default('Inter');
            $table->text('custom_css')->nullable();
            $table->boolean('is_published')->default(false);
            $table->timestamps();

            $table->index(['user_id', 'is_published']);
            $table->index('business_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('websites');
    }
};
