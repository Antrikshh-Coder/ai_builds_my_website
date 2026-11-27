<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Source\StoreSourceRequest;
use App\Models\Business;
use App\Models\BusinessSource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SourceController extends Controller
{
    public function store(StoreSourceRequest $request, Business $business): JsonResponse
    {
        $this->authorize('update', $business);

        $source = $business->sources()->create([
            'source_type' => $request->validated('source_type'),
            'url' => $request->validated('url'),
            'scrape_status' => 'pending',
        ]);

        return response()->json([
            'message' => 'Online source added successfully.',
            'source' => $source,
        ], 201);
    }

    public function destroy(Request $request, BusinessSource $source): JsonResponse
    {
        $this->authorize('update', $source->business);

        $source->delete();

        return response()->json([
            'message' => 'Source deleted successfully.',
        ]);
    }
}
