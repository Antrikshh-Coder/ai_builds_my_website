<?php

namespace App\Services\DocumentProcessing;

use App\Models\Business;
use App\Models\ExtractedBusinessData;
use App\Models\UploadedFile;
use Exception;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Smalot\PdfParser\Parser;

class DocumentProcessingService
{
    public function __construct(protected ?Parser $pdfParser = null)
    {
        $this->pdfParser = $pdfParser ?? new Parser;
    }

    /**
     * Process an uploaded file and extract text and structured business entities.
     */
    public function processFile(UploadedFile $file): ExtractedBusinessData
    {
        $file->update(['processing_status' => 'processing']);

        try {
            $fullPath = Storage::disk('public')->path($file->file_path);

            if (! file_exists($fullPath)) {
                throw new Exception("File not found on storage: {$file->file_path}");
            }

            $rawText = '';

            if ($file->file_type === 'pdf' || $file->mime_type === 'application/pdf') {
                $rawText = $this->extractPdfText($fullPath);
            } elseif (str_starts_with($file->mime_type, 'image/')) {
                $rawText = $this->extractImageTextWithOcr($fullPath);
            }

            $entities = $this->extractEntities($rawText, $file->original_name);

            $extractedData = ExtractedBusinessData::create([
                'business_id' => $file->business_id,
                'source_type' => 'upload',
                'source_id' => $file->id,
                'source_label' => $file->original_name,
                'raw_content' => mb_substr($rawText, 0, 50000),
                'structured_data' => $entities,
            ]);

            $file->update([
                'processing_status' => 'completed',
                'error_message' => null,
            ]);

            return $extractedData;
        } catch (Exception $e) {
            Log::warning('Document processing error for file ID '.$file->id.': '.$e->getMessage());

            $file->update([
                'processing_status' => 'failed',
                'error_message' => $e->getMessage(),
            ]);

            return ExtractedBusinessData::create([
                'business_id' => $file->business_id,
                'source_type' => 'upload',
                'source_id' => $file->id,
                'source_label' => $file->original_name,
                'raw_content' => null,
                'structured_data' => [
                    'error' => $e->getMessage(),
                    'phones' => [],
                    'emails' => [],
                    'services' => [],
                    'products' => [],
                ],
            ]);
        }
    }

    /**
     * Extract text from PDF document using Smalot PDF Parser.
     */
    protected function extractPdfText(string $filePath): string
    {
        try {
            // Suppress PHP 8.6 spl_object_hash deprecation notice from third-party pdfparser library
            $originalLevel = error_reporting(E_ALL & ~E_DEPRECATED);
            $pdf = $this->pdfParser->parseFile($filePath);
            $text = $pdf->getText();
            error_reporting($originalLevel);

            return trim($text);
        } catch (Exception $e) {
            Log::warning("PDF parsing failed: {$e->getMessage()}");

            return '';
        }
    }

    /**
     * Run OCR on image using local tesseract binary if available.
     */
    protected function extractImageTextWithOcr(string $filePath): string
    {
        $tesseractPath = trim((string) shell_exec('which tesseract'));

        if (empty($tesseractPath) || ! file_exists($tesseractPath)) {
            $tesseractPath = '/opt/homebrew/bin/tesseract';
        }

        if (file_exists($tesseractPath)) {
            $escapedInput = escapeshellarg($filePath);
            $command = "{$tesseractPath} {$escapedInput} stdout --oem 1 -l eng 2>/dev/null";
            $output = shell_exec($command);

            return is_string($output) ? trim($output) : '';
        }

        return '';
    }

    /**
     * Extract key business entities (phones, emails, services, products, pricing) from raw text.
     */
    public function extractEntities(string $text, string $sourceName = ''): array
    {
        if (empty($text)) {
            return [
                'phones' => [],
                'emails' => [],
                'services' => [],
                'products' => [],
                'addresses' => [],
                'pricing_items' => [],
                'source' => $sourceName,
            ];
        }

        // Phone numbers (Indian and international formats: e.g. +91 98765 43210, 9876501234, 022-26401234)
        $phones = [];
        if (preg_match_all('/(?:\+91[\s\-]?)?[6-9]\d{4}[\s\-]?\d{5}|(?:\+91[\s\-]?)?[6-9]\d{9}|\b\d{3,5}[\s\-]?\d{6,8}\b/', $text, $matches)) {
            $phones = array_values(array_unique(array_map('trim', $matches[0])));
        }

        // Email addresses
        $emails = [];
        if (preg_match_all('/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/', $text, $matches)) {
            $emails = array_values(array_unique(array_map('strtolower', array_map('trim', $matches[0]))));
        }

        // Pricing lines (e.g., ₹500, Rs. 1,200, $40, or Price: 999)
        $pricingItems = [];
        $lines = explode("\n", $text);
        foreach ($lines as $line) {
            $line = trim($line);
            if (empty($line)) {
                continue;
            }

            if (preg_match('/(?:₹|Rs\.?|INR|\$)\s*([\d,]+(?:\.\d{2})?)/i', $line, $pMatches)) {
                $pricingItems[] = [
                    'raw_line' => mb_substr($line, 0, 150),
                    'amount' => $pMatches[1],
                ];
            }
        }

        // Detect potential services/products lists
        $services = [];
        $products = [];
        foreach ($lines as $line) {
            $line = trim($line, " \t\n\r\0\x0B-*•");
            if (strlen($line) >= 4 && strlen($line) <= 80 && ! str_contains($line, '@') && ! str_contains($line, 'http')) {
                if (preg_match('/(service|consult|repair|design|develop|manage|clean|catering|training|maintenance)/i', $line)) {
                    $services[] = $line;
                } elseif (preg_match('/(pack|box|unit|piece|item|bottle|kg|plate|dish|coffee|tea|burger|pizza)/i', $line)) {
                    $products[] = $line;
                }
            }
        }

        return [
            'phones' => array_slice($phones, 0, 5),
            'emails' => array_slice($emails, 0, 5),
            'services' => array_values(array_unique(array_slice($services, 0, 10))),
            'products' => array_values(array_unique(array_slice($products, 0, 10))),
            'pricing_items' => array_slice($pricingItems, 0, 15),
            'char_count' => mb_strlen($text),
            'source' => $sourceName,
        ];
    }
}
