<?php

namespace App\Services\Research;

use App\Models\BusinessSource;
use App\Models\ExtractedBusinessData;
use Exception;
use GuzzleHttp\Client;
use Illuminate\Support\Facades\Log;

class WebResearchService
{
    protected Client $client;

    /**
     * Domains known to block automated crawling or require interactive login.
     */
    protected array $blockedDomains = [
        'instagram.com',
        'facebook.com',
        'linkedin.com',
        'youtube.com',
        'twitter.com',
        'x.com',
    ];

    public function __construct(?Client $client = null)
    {
        $this->client = $client ?? new Client([
            'timeout' => 8,
            'connect_timeout' => 4,
            'http_errors' => false,
            'verify' => false,
            'headers' => [
                'User-Agent' => 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept' => 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            ],
        ]);
    }

    /**
     * Safe research of a source URL with SSRF protection and social media block detection.
     */
    public function processSource(BusinessSource $source): ?ExtractedBusinessData
    {
        $url = trim($source->url);

        // Validate URL format and prevent SSRF
        if (! $this->isSafeUrl($url)) {
            $source->update([
                'scrape_status' => 'failed',
                'is_accessible' => false,
                'notes' => 'URL blocked by security filter (private/invalid IP or unsupported protocol).',
            ]);

            return null;
        }

        $host = parse_url($url, PHP_URL_HOST) ?? '';
        $hostLower = strtolower($host);

        // Check for social media platforms with login walls
        foreach ($this->blockedDomains as $blockedDomain) {
            if (str_ends_with($hostLower, $blockedDomain) || str_contains($hostLower, $blockedDomain)) {
                $source->update([
                    'scrape_status' => 'blocked',
                    'is_accessible' => false,
                    'notes' => "{$blockedDomain} requires authentication or blocks automated crawlers. Public profile data was not accessible automatically. You may upload screenshots or documents.",
                    'crawled_at' => now(),
                ]);

                return ExtractedBusinessData::create([
                    'business_id' => $source->business_id,
                    'source_type' => 'web_source',
                    'source_id' => $source->id,
                    'source_label' => $url,
                    'raw_content' => null,
                    'structured_data' => [
                        'status' => 'blocked',
                        'domain' => $hostLower,
                        'message' => "Automated access blocked by {$blockedDomain}. Verified facts should be confirmed manually.",
                    ],
                ]);
            }
        }

        try {
            $response = $this->client->get($url);
            $statusCode = $response->getStatusCode();

            if ($statusCode >= 400) {
                $source->update([
                    'scrape_status' => 'failed',
                    'is_accessible' => false,
                    'notes' => "Web server returned HTTP status {$statusCode}.",
                    'crawled_at' => now(),
                ]);

                return null;
            }

            $html = (string) $response->getBody();
            $extracted = $this->parseHtml($html, $url);

            $source->update([
                'scrape_status' => 'completed',
                'is_accessible' => true,
                'notes' => 'Successfully extracted webpage metadata and public contact details.',
                'crawled_at' => now(),
            ]);

            return ExtractedBusinessData::create([
                'business_id' => $source->business_id,
                'source_type' => 'web_source',
                'source_id' => $source->id,
                'source_label' => $url,
                'raw_content' => mb_substr(strip_tags($html), 0, 30000),
                'structured_data' => $extracted,
            ]);
        } catch (Exception $e) {
            Log::warning("Web research error for {$url}: {$e->getMessage()}");

            $source->update([
                'scrape_status' => 'failed',
                'is_accessible' => false,
                'notes' => 'Connection timed out or failed: '.$e->getMessage(),
                'crawled_at' => now(),
            ]);

            return null;
        }
    }

    /**
     * Ensure the URL is valid, HTTP/HTTPS, and does not resolve to private or loopback networks (SSRF defense).
     */
    public function isSafeUrl(string $url): bool
    {
        if (! filter_var($url, FILTER_VALIDATE_URL)) {
            return false;
        }

        $scheme = parse_url($url, PHP_URL_SCHEME);
        if (! in_array(strtolower((string) $scheme), ['http', 'https'], true)) {
            return false;
        }

        $host = parse_url($url, PHP_URL_HOST);
        if (empty($host)) {
            return false;
        }

        $hostLower = strtolower($host);
        if (in_array($hostLower, ['localhost', '127.0.0.1', '::1', '0.0.0.0'], true)) {
            return false;
        }

        // Prevent direct private IPs in host
        if (filter_var($hostLower, FILTER_VALIDATE_IP)) {
            if (filter_var($hostLower, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) === false) {
                return false;
            }
        }

        // Check resolved IP if DNS is functional
        $ip = @gethostbyname($host);
        if ($ip && filter_var($ip, FILTER_VALIDATE_IP)) {
            if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) === false) {
                return false;
            }
        }

        return true;
    }

    /**
     * Parse HTML for meta title, description, OpenGraph tags, phones, and emails.
     */
    protected function parseHtml(string $html, string $sourceUrl): array
    {
        $title = '';
        if (preg_match('/<title[^>]*>(.*?)<\/title>/is', $html, $matches)) {
            $title = trim(html_entity_decode($matches[1], ENT_QUOTES | ENT_HTML5, 'UTF-8'));
        }

        $description = '';
        if (preg_match('/<meta[^>]*name=["\']description["\'][^>]*content=["\']([^"\']*)["\']/i', $html, $matches)) {
            $description = trim(html_entity_decode($matches[1], ENT_QUOTES | ENT_HTML5, 'UTF-8'));
        }

        $ogTitle = '';
        if (preg_match('/<meta[^>]*property=["\']og:title["\'][^>]*content=["\']([^"\']*)["\']/i', $html, $matches)) {
            $ogTitle = trim(html_entity_decode($matches[1], ENT_QUOTES | ENT_HTML5, 'UTF-8'));
        }

        $ogDescription = '';
        if (preg_match('/<meta[^>]*property=["\']og:description["\'][^>]*content=["\']([^"\']*)["\']/i', $html, $matches)) {
            $ogDescription = trim(html_entity_decode($matches[1], ENT_QUOTES | ENT_HTML5, 'UTF-8'));
        }

        // Extract phones from tel: links or text
        $phones = [];
        if (preg_match_all('/href=["\']tel:([^"\']+)["\']/i', $html, $matches)) {
            $phones = array_merge($phones, $matches[1]);
        }
        if (preg_match_all('/(?:\+91[\s\-]?)?[6-9]\d{4}[\s\-]?\d{5}|(?:\+91[\s\-]?)?[6-9]\d{9}|\b\d{3,5}[\s\-]?\d{6,8}\b/', strip_tags($html), $matches)) {
            $phones = array_merge($phones, $matches[0]);
        }

        // Extract emails from mailto: links or text
        $emails = [];
        if (preg_match_all('/href=["\']mailto:([^"?\'\s]+)["\']/i', $html, $matches)) {
            $emails = array_merge($emails, $matches[1]);
        }
        if (preg_match_all('/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/', strip_tags($html), $matches)) {
            $emails = array_merge($emails, $matches[0]);
        }

        return [
            'url' => $sourceUrl,
            'title' => $title ?: $ogTitle,
            'description' => $description ?: $ogDescription,
            'phones' => array_values(array_unique(array_filter(array_map('trim', $phones)))),
            'emails' => array_values(array_unique(array_filter(array_map('trim', $emails)))),
        ];
    }
}
