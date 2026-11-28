<?php

use App\Services\AI\GeminiService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('ai:test-gemini', function (GeminiService $gemini) {
    $this->info('Testing Google Gemini API Integration...');
    $result = $gemini->testConnection();

    $this->table(
        ['Property', 'Value'],
        [
            ['Status', $result['status']],
            ['Model', $result['model']],
            ['Generation Method', $result['generation_method']],
            ['Latency (ms)', $result['latency_ms']],
            ['Success', $result['success'] ? 'YES' : 'NO'],
            ['Details', $result['message'] ?? ($result['error'] ?? json_encode($result['response'] ?? ''))],
        ]
    );

    if ($result['success']) {
        $this->info('Gemini API is online and responding with structured JSON.');
    } else {
        $this->warn('Gemini API test completed. Engine is ready with fallback mode: '.$result['generation_method']);
    }
})->purpose('Test live Google Gemini API connectivity and diagnostic status');
