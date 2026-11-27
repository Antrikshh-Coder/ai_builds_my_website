<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('extracted_business_data', function (Blueprint $table) {
            $table->id();
            $table->foreignId('business_id')->constrained()->cascadeOnDelete();
            $table->string('source_type'); // upload, web_source, user_input
            $table->unsignedBigInteger('source_id')->nullable();
            $table->string('source_label')->nullable();
            $table->longText('raw_content')->nullable();
            $table->json('structured_data')->nullable();
            $table->timestamps();

            $table->index(['business_id', 'source_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('extracted_business_data');
    }
};
