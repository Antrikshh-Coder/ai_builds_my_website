<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('business_sources', function (Blueprint $table) {
            $table->id();
            $table->foreignId('business_id')->constrained()->cascadeOnDelete();
            $table->string('source_type'); // instagram, facebook, linkedin, youtube, google_business, website, other
            $table->text('url');
            $table->boolean('is_accessible')->default(true);
            $table->string('scrape_status')->default('pending'); // pending, completed, blocked, failed
            $table->text('notes')->nullable();
            $table->timestamp('crawled_at')->nullable();
            $table->timestamps();

            $table->index(['business_id', 'source_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('business_sources');
    }
};
