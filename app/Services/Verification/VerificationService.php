<?php

namespace App\Services\Verification;

use App\Models\Business;
use App\Models\VerificationItem;
use Illuminate\Database\Eloquent\Collection;

class VerificationService
{
    /**
     * Analyze all data sources for a business and build provenance-tracked verification items.
     * Enforces the GOLDEN RULE: Never invent facts. Flag conflicts and missing details.
     */
    public function generateVerificationItems(Business $business): Collection
    {
        // 1. Gather all phone candidates from user input, uploaded files, and web sources
        $phoneCandidates = $this->collectCandidateValues($business, 'phone');
        $this->syncVerificationItem(
            $business,
            'phone',
            'Business Phone Number',
            $phoneCandidates,
            $business->phone
        );

        // 2. Gather email candidates
        $emailCandidates = $this->collectCandidateValues($business, 'email');
        $this->syncVerificationItem(
            $business,
            'email',
            'Contact Email Address',
            $emailCandidates,
            $business->email
        );

        // 3. Business Address
        $addressCandidates = $this->collectCandidateValues($business, 'address');
        $this->syncVerificationItem(
            $business,
            'address',
            'Physical Address & Location',
            $addressCandidates,
            $business->address
        );

        // 4. Opening Hours
        $hoursCandidates = $this->collectCandidateValues($business, 'opening_hours');
        $hoursDisplay = ! empty($business->opening_hours) ? json_encode($business->opening_hours) : null;
        $this->syncVerificationItem(
            $business,
            'opening_hours',
            'Business Operating Hours',
            $hoursCandidates,
            $hoursDisplay
        );

        // 5. Products & Pricing
        $productsCandidates = $this->collectCandidateValues($business, 'products');
        $this->syncVerificationItem(
            $business,
            'products',
            'Products, Menu & Catalogues',
            $productsCandidates,
            null
        );

        // 6. Services Offered
        $servicesCandidates = $this->collectCandidateValues($business, 'services');
        $this->syncVerificationItem(
            $business,
            'services',
            'Core Services & Specialties',
            $servicesCandidates,
            null
        );

        // 7. Customer Reviews & Testimonials (Strict Golden Rule: never fabricated)
        $reviewsCandidates = $this->collectCandidateValues($business, 'reviews');
        $this->syncVerificationItem(
            $business,
            'testimonials',
            'Customer Reviews & Testimonials',
            $reviewsCandidates,
            null,
            false // not required, omitted if unavailable
        );

        // 8. Awards & Certifications
        $awardsCandidates = $this->collectCandidateValues($business, 'awards');
        $this->syncVerificationItem(
            $business,
            'awards',
            'Awards, Badges & Certifications',
            $awardsCandidates,
            null,
            false
        );

        return $business->verificationItems()->get();
    }

    /**
     * Collect candidate values across all extraction sources for a specific attribute.
     */
    protected function collectCandidateValues(Business $business, string $type): array
    {
        $candidates = [];

        // 1. User onboarding input
        if ($type === 'phone' && ! empty($business->phone)) {
            $candidates[] = [
                'value' => $business->phone,
                'source' => 'User Input (Onboarding)',
                'source_type' => 'user_input',
                'confidence' => 0.95,
            ];
        } elseif ($type === 'email' && ! empty($business->email)) {
            $candidates[] = [
                'value' => $business->email,
                'source' => 'User Input (Onboarding)',
                'source_type' => 'user_input',
                'confidence' => 0.95,
            ];
        } elseif ($type === 'address' && ! empty($business->address)) {
            $candidates[] = [
                'value' => $business->address,
                'source' => 'User Input (Onboarding)',
                'source_type' => 'user_input',
                'confidence' => 0.95,
            ];
        } elseif ($type === 'opening_hours' && ! empty($business->opening_hours)) {
            $candidates[] = [
                'value' => json_encode($business->opening_hours),
                'source' => 'User Input (Onboarding)',
                'source_type' => 'user_input',
                'confidence' => 0.95,
            ];
        }

        // 2. Extracted Data from uploaded files & web research
        $extractions = $business->extractedData()->get();
        foreach ($extractions as $extraction) {
            $structured = $extraction->structured_data ?? [];
            $evidence = $structured['evidence'] ?? ($structured['snippet'] ?? mb_substr((string) $extraction->raw_content, 0, 200));

            if ($type === 'phone' && ! empty($structured['phones'])) {
                foreach ($structured['phones'] as $phone) {
                    $candidates[] = [
                        'value' => $this->normalizePhone($phone),
                        'source' => $extraction->source_label ?: $extraction->source_type,
                        'source_type' => $extraction->source_type,
                        'confidence' => 0.85,
                        'evidence' => $evidence,
                    ];
                }
            } elseif ($type === 'email' && ! empty($structured['emails'])) {
                foreach ($structured['emails'] as $email) {
                    $candidates[] = [
                        'value' => strtolower(trim($email)),
                        'source' => $extraction->source_label ?: $extraction->source_type,
                        'source_type' => $extraction->source_type,
                        'confidence' => 0.85,
                        'evidence' => $evidence,
                    ];
                }
            } elseif ($type === 'services' && ! empty($structured['services'])) {
                foreach ($structured['services'] as $svc) {
                    $candidates[] = [
                        'value' => trim($svc),
                        'source' => $extraction->source_label ?: $extraction->source_type,
                        'source_type' => $extraction->source_type,
                        'confidence' => 0.80,
                        'evidence' => $evidence,
                    ];
                }
            } elseif ($type === 'products' && ! empty($structured['products'])) {
                foreach ($structured['products'] as $prod) {
                    $candidates[] = [
                        'value' => trim($prod),
                        'source' => $extraction->source_label ?: $extraction->source_type,
                        'source_type' => $extraction->source_type,
                        'confidence' => 0.80,
                        'evidence' => $evidence,
                    ];
                }
            }
        }

        return $candidates;
    }

    /**
     * Create or update a verification item based on candidates and conflict heuristics.
     */
    protected function syncVerificationItem(
        Business $business,
        string $fieldKey,
        string $fieldLabel,
        array $candidates,
        ?string $fallbackValue = null,
        bool $isRequired = true
    ): VerificationItem {
        $existing = VerificationItem::where('business_id', $business->id)
            ->where('field_key', $fieldKey)
            ->first();

        // If user already confirmed this item, keep the confirmed value intact
        if ($existing && $existing->is_confirmed) {
            return $existing;
        }

        $uniqueValues = [];
        foreach ($candidates as $c) {
            $val = trim((string) $c['value']);
            if (! empty($val)) {
                $uniqueValues[$val][] = $c;
            }
        }

        $distinctCount = count($uniqueValues);

        if ($distinctCount === 0) {
            // Missing or unavailable
            $status = $isRequired ? 'missing' : 'unavailable';
            $extractedValue = $fallbackValue;
            $conflictingValues = null;
            $confidence = $fallbackValue ? 0.70 : 0.0;
            $notes = $isRequired
                ? "No verified {$fieldLabel} was found in uploaded documents or web sources. Please confirm or provide this value."
                : "No verified {$fieldLabel} found. In accordance with the Golden Rule, this section will be omitted unless you provide genuine details.";
            $sourceType = 'system';
            $sourceRef = 'None';
        } elseif ($distinctCount === 1) {
            // Unanimous / Verified
            $val = array_key_first($uniqueValues);
            $occurrences = $uniqueValues[$val];
            $extractedValue = $val;
            $status = 'verified';
            $conflictingValues = null;
            $confidence = min(0.99, 0.80 + (count($occurrences) * 0.08));
            $evidence = $occurrences[0]['evidence'] ?? null;
            $evidenceText = ! empty($evidence) ? ' Evidence: "'.mb_substr(strip_tags((string) $evidence), 0, 180).'..."' : '';
            $notes = 'Information verified across available source(s).'.$evidenceText;
            $sourceType = $occurrences[0]['source_type'];
            $sourceRef = $occurrences[0]['source'];
        } else {
            // Conflict detected! Multiple different values found
            $status = 'conflicting';
            $extractedValue = array_key_first($uniqueValues);
            $conflictingValues = [];
            foreach ($uniqueValues as $val => $sources) {
                $conflictingValues[] = [
                    'value' => $val,
                    'sources' => array_column($sources, 'source'),
                    'source_types' => array_column($sources, 'source_type'),
                ];
            }
            $confidence = 0.50;
            $notes = "Conflicting values discovered across sources. Please choose the correct {$fieldLabel} or enter a new one.";
            $sourceType = 'conflicting_sources';
            $sourceRef = implode(', ', array_slice(array_column($candidates, 'source'), 0, 3));
        }

        return VerificationItem::updateOrCreate(
            [
                'business_id' => $business->id,
                'field_key' => $fieldKey,
            ],
            [
                'field_label' => $fieldLabel,
                'extracted_value' => $extractedValue,
                'source_type' => $sourceType,
                'source_reference' => $sourceRef,
                'verification_status' => $status,
                'confidence_score' => $confidence,
                'conflicting_values' => $conflictingValues,
                'user_confirmed_value' => $existing?->user_confirmed_value ?? ($status === 'verified' ? $extractedValue : null),
                'is_confirmed' => $status === 'verified',
                'notes' => $notes,
            ]
        );
    }

    /**
     * User resolves or confirms a verification item.
     */
    public function confirmItem(VerificationItem $item, string $confirmedValue, ?string $notes = null): VerificationItem
    {
        $item->update([
            'user_confirmed_value' => trim($confirmedValue),
            'verification_status' => 'verified',
            'is_confirmed' => true,
            'confidence_score' => 1.00,
            'notes' => $notes ?? 'Confirmed by business owner.',
        ]);

        // Also reflect the confirmed value onto the main Business record if applicable
        $business = $item->business;
        if ($item->field_key === 'phone') {
            $business->update(['phone' => trim($confirmedValue)]);
        } elseif ($item->field_key === 'email') {
            $business->update(['email' => trim($confirmedValue)]);
        } elseif ($item->field_key === 'address') {
            $business->update(['address' => trim($confirmedValue)]);
        }

        return $item;
    }

    /**
     * Normalize phone numbers for uniform comparison.
     */
    protected function normalizePhone(string $phone): string
    {
        $digits = preg_replace('/[^\d]/', '', $phone);
        if (strlen($digits) === 12 && str_starts_with($digits, '91')) {
            $digits = substr($digits, 2);
        }

        return $digits ?: trim($phone);
    }
}
