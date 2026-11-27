<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Verification\UpdateVerificationRequest;
use App\Models\Business;
use App\Models\VerificationItem;
use App\Services\Verification\VerificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VerificationController extends Controller
{
    public function index(Request $request, Business $business, VerificationService $service): JsonResponse
    {
        $this->authorize('view', $business);

        $items = $business->verificationItems()->get();

        if ($items->isEmpty()) {
            $items = $service->generateVerificationItems($business);
        }

        return response()->json([
            'business_id' => $business->id,
            'verification_items' => $items,
            'has_conflicts' => $items->where('verification_status', 'conflicting')->isNotEmpty(),
            'all_confirmed' => $items->every(fn ($item) => $item->is_confirmed),
        ]);
    }

    public function update(
        UpdateVerificationRequest $request,
        VerificationItem $item,
        VerificationService $service
    ): JsonResponse {
        $this->authorize('update', $item->business);

        $updated = $service->confirmItem(
            $item,
            $request->validated('confirmed_value'),
            $request->validated('notes')
        );

        return response()->json([
            'message' => "Confirmed {$item->field_label}.",
            'verification_item' => $updated,
        ]);
    }

    public function confirmAll(Request $request, Business $business): JsonResponse
    {
        $this->authorize('update', $business);

        // Mark all unconfirmed non-conflicting items as confirmed with extracted value
        $items = $business->verificationItems()->get();
        foreach ($items as $item) {
            if (! $item->is_confirmed && $item->verification_status !== 'conflicting') {
                $item->update([
                    'is_confirmed' => true,
                    'user_confirmed_value' => $item->user_confirmed_value ?? $item->extracted_value,
                ]);
            }
        }

        $business->update(['status' => 'verified']);

        return response()->json([
            'message' => 'All business details confirmed and verified.',
            'status' => 'verified',
        ]);
    }
}
