<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Publishing\PublishingService;
use Illuminate\Http\JsonResponse;

class PublicWebsiteController extends Controller
{
    public function show(string $slug, PublishingService $service): JsonResponse
    {
        $site = $service->getPublicSite($slug);

        if (! $site) {
            return response()->json([
                'message' => 'Website not found or is currently private.',
            ], 404);
        }

        return response()->json([
            'site' => $site,
        ]);
    }
}
