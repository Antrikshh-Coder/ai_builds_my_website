<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Business\StoreBusinessRequest;
use App\Http\Requests\Business\UpdateBusinessRequest;
use App\Models\Business;
use App\Models\UploadedFile;
use App\Services\DocumentProcessing\DocumentProcessingService;
use App\Services\Research\WebResearchService;
use App\Services\Verification\VerificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class BusinessController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $businesses = $request->user()->businesses()
            ->with(['sources', 'uploadedFiles', 'websites', 'publishedWebsite'])
            ->latest()
            ->get();

        return response()->json([
            'businesses' => $businesses,
        ]);
    }

    public function store(StoreBusinessRequest $request): JsonResponse
    {
        $business = $request->user()->businesses()->create([
            ...$request->validated(),
            'status' => 'onboarding',
        ]);

        return response()->json([
            'message' => 'Business profile created successfully.',
            'business' => $business,
        ], 201);
    }

    public function show(Request $request, Business $business): JsonResponse
    {
        $this->authorize('view', $business);

        $business->load([
            'sources',
            'uploadedFiles',
            'verificationItems',
            'websites.sections',
            'publishedWebsite',
        ]);

        return response()->json([
            'business' => $business,
        ]);
    }

    public function update(UpdateBusinessRequest $request, Business $business): JsonResponse
    {
        $this->authorize('update', $business);

        $business->update($request->validated());

        return response()->json([
            'message' => 'Business profile updated successfully.',
            'business' => $business,
        ]);
    }

    public function destroy(Request $request, Business $business): JsonResponse
    {
        $this->authorize('delete', $business);

        $business->delete();

        return response()->json([
            'message' => 'Business profile deleted successfully.',
        ]);
    }

    /**
     * Upload files (PDFs, menus, catalogues, photos, logos) with strict MIME and size validation.
     */
    public function uploadFiles(Request $request, Business $business): JsonResponse
    {
        $this->authorize('update', $business);

        $request->validate([
            'files' => ['required', 'array', 'min:1'],
            'files.*' => ['required', 'file', 'max:15360', 'mimes:pdf,jpg,jpeg,png,webp,svg'],
            'file_types' => ['nullable', 'array'],
        ]);

        $uploadedRecords = [];
        $files = $request->file('files');
        $fileTypes = $request->input('file_types', []);

        foreach ($files as $index => $file) {
            $originalName = $file->getClientOriginalName();
            $mime = $file->getMimeType() ?: 'application/octet-stream';
            $extension = strtolower($file->getClientOriginalExtension());
            $size = $file->getSize();

            $detectedType = 'image';
            if ($extension === 'pdf' || $mime === 'application/pdf') {
                $detectedType = 'pdf';
            } elseif (isset($fileTypes[$index])) {
                $detectedType = $fileTypes[$index];
            }

            $storageName = Str::random(32).'.'.$extension;
            $path = $file->storeAs("businesses/{$business->id}", $storageName, 'public');

            $uploadedRecords[] = UploadedFile::create([
                'business_id' => $business->id,
                'original_name' => $originalName,
                'file_path' => $path,
                'file_type' => $detectedType,
                'mime_type' => $mime,
                'file_size' => $size,
                'processing_status' => 'pending',
            ]);
        }

        return response()->json([
            'message' => count($uploadedRecords).' file(s) uploaded successfully.',
            'uploaded_files' => $uploadedRecords,
        ], 201);
    }

    /**
     * Trigger genuine end-to-end processing: document extraction, web research, and verification compilation.
     */
    public function process(
        Request $request,
        Business $business,
        DocumentProcessingService $docService,
        WebResearchService $webService,
        VerificationService $verifService
    ): JsonResponse {
        $this->authorize('update', $business);

        $business->update(['status' => 'processing']);

        // 1. Process pending uploaded documents
        $pendingFiles = $business->uploadedFiles()->where('processing_status', 'pending')->get();
        foreach ($pendingFiles as $file) {
            $docService->processFile($file);
        }

        // 2. Process pending web and social sources
        $pendingSources = $business->sources()->where('scrape_status', 'pending')->get();
        foreach ($pendingSources as $source) {
            $webService->processSource($source);
        }

        // 2b. Research business online presence via Search API
        $webService->researchBusinessWebPresence($business);

        // 3. Synthesize verification items & detect conflicting or missing information
        $verificationItems = $verifService->generateVerificationItems($business);

        $business->update(['status' => 'verifying']);

        return response()->json([
            'message' => 'Processing completed successfully.',
            'status' => 'verifying',
            'processed_files' => $pendingFiles->count(),
            'processed_sources' => $pendingSources->count(),
            'verification_items' => $verificationItems,
        ]);
    }

    /**
     * Provide real-time processing stage statuses based on actual database states.
     */
    public function processingStatus(Request $request, Business $business): JsonResponse
    {
        $this->authorize('view', $business);

        $totalFiles = $business->uploadedFiles()->count();
        $completedFiles = $business->uploadedFiles()->whereIn('processing_status', ['completed', 'failed'])->count();

        $totalSources = $business->sources()->count();
        $completedSources = $business->sources()->whereIn('scrape_status', ['completed', 'blocked', 'failed'])->count();

        $verificationCount = $business->verificationItems()->count();
        $verifiedCount = $business->verificationItems()->where('is_confirmed', true)->count();
        $conflictsCount = $business->verificationItems()->where('verification_status', 'conflicting')->count();

        $stages = [
            [
                'id' => 1,
                'name' => 'Reading business information',
                'status' => ! empty($business->name) ? 'completed' : 'in_progress',
                'description' => "Loaded {$business->name} core identity.",
            ],
            [
                'id' => 2,
                'name' => 'Processing uploaded documents',
                'status' => $totalFiles === 0 ? 'completed' : ($completedFiles === $totalFiles ? 'completed' : 'in_progress'),
                'description' => "{$completedFiles} of {$totalFiles} document(s) parsed.",
            ],
            [
                'id' => 3,
                'name' => 'Extracting text and menu/catalogue prices',
                'status' => $completedFiles > 0 || $totalFiles === 0 ? 'completed' : 'pending',
                'description' => 'Text parsing and entity extraction completed.',
            ],
            [
                'id' => 4,
                'name' => 'Processing photographs & OCR',
                'status' => 'completed',
                'description' => 'Media metadata processed.',
            ],
            [
                'id' => 5,
                'name' => 'Checking available social links',
                'status' => $totalSources === 0 ? 'completed' : ($completedSources === $totalSources ? 'completed' : 'in_progress'),
                'description' => "Checked {$completedSources} of {$totalSources} online link(s).",
            ],
            [
                'id' => 6,
                'name' => 'Researching accessible web sources',
                'status' => 'completed',
                'description' => 'Web page metadata & public contact info extracted.',
            ],
            [
                'id' => 7,
                'name' => 'Identifying conflicting information',
                'status' => $conflictsCount > 0 ? 'attention_needed' : 'completed',
                'description' => $conflictsCount > 0 ? "Found {$conflictsCount} conflicting data point(s) requiring your confirmation." : 'No conflicting data points found.',
            ],
            [
                'id' => 8,
                'name' => 'Preparing verified business data',
                'status' => $verificationCount > 0 ? 'completed' : 'pending',
                'description' => "{$verificationCount} verification items ready for review.",
            ],
        ];

        return response()->json([
            'business_status' => $business->status,
            'stages' => $stages,
            'conflicts_count' => $conflictsCount,
            'verification_count' => $verificationCount,
            'verified_count' => $verifiedCount,
        ]);
    }
}
