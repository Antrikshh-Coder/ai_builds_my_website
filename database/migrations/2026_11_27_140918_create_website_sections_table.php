<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('website_sections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('website_id')->constrained()->cascadeOnDelete();
            $table->string('section_type'); // hero, about, services, products, why_us, gallery, testimonials, faq, contact, location, footer
            $table->integer('order_index')->default(0);
            $table->json('content');
            $table->boolean('is_visible')->default(true);
            $table->timestamps();

            $table->index(['website_id', 'order_index']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('website_sections');
    }
};
