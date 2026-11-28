<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BusinessController;
use App\Http\Controllers\Api\PublicWebsiteController;
use App\Http\Controllers\Api\SourceController;
use App\Http\Controllers\Api\VerificationController;
use App\Http\Controllers\Api\WebsiteController;
use App\Services\AI\GeminiService;
use Illuminate\Support\Facades\Route;

// Public Endpoints
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/public-sites/{slug}', [PublicWebsiteController::class, 'show']);
Route::get('/ai/status', function (GeminiService $gemini) {
    return response()->json($gemini->testConnection());
});

// Authenticated Routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // Business Management
    Route::get('/businesses', [BusinessController::class, 'index']);
    Route::post('/businesses', [BusinessController::class, 'store']);
    Route::get('/businesses/{business}', [BusinessController::class, 'show']);
    Route::put('/businesses/{business}', [BusinessController::class, 'update']);
    Route::delete('/businesses/{business}', [BusinessController::class, 'destroy']);

    // Sources, Uploads & Real Processing Pipeline
    Route::post('/businesses/{business}/sources', [SourceController::class, 'store']);
    Route::delete('/sources/{source}', [SourceController::class, 'destroy']);
    Route::post('/businesses/{business}/upload', [BusinessController::class, 'uploadFiles']);
    Route::post('/businesses/{business}/process', [BusinessController::class, 'process']);
    Route::get('/businesses/{business}/processing-status', [BusinessController::class, 'processingStatus']);

    // Verification & Conflict Resolution Center
    Route::get('/businesses/{business}/verification', [VerificationController::class, 'index']);
    Route::put('/verification/{item}', [VerificationController::class, 'update']);
    Route::post('/businesses/{business}/confirm-information', [VerificationController::class, 'confirmAll']);

    // AI Website Generation, Studio Editor & Section Regenerator
    Route::post('/businesses/{business}/generate', [WebsiteController::class, 'generate']);
    Route::get('/websites/{website}', [WebsiteController::class, 'show']);
    Route::put('/websites/{website}', [WebsiteController::class, 'update']);
    Route::put('/websites/{website}/sections/{section}', [WebsiteController::class, 'updateSection']);
    Route::post('/websites/{website}/sections/{section}/regenerate', [WebsiteController::class, 'regenerateSection']);
    Route::post('/websites/{website}/sections/{section}/apply-regeneration', [WebsiteController::class, 'applyRegeneration']);
    Route::post('/websites/{website}/sections', [WebsiteController::class, 'addSection']);
    Route::delete('/websites/{website}/sections/{section}', [WebsiteController::class, 'deleteSection']);

    // Version History & Rollback
    Route::get('/websites/{website}/versions', [WebsiteController::class, 'versions']);
    Route::post('/websites/{website}/restore/{version}', [WebsiteController::class, 'restoreVersion']);

    // Public Publishing
    Route::post('/websites/{website}/publish', [WebsiteController::class, 'publish']);
    Route::post('/websites/{website}/unpublish', [WebsiteController::class, 'unpublish']);
});
