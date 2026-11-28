<?php

namespace App\Services\Research;

use App\Models\Business;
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
     * Search the web for business information using configured Search API (Serper, Google, Tavily, or public fallback).
     */
    public function searchWeb(string $query, int $limit = 5): array
    {
        $apiKey = config('services.search.api_key', env('SEARCH_API_KEY'));
        $provider = config('services.search.provider', env('SEARCH_API_PROVIDER', 'serper'));

        if (! empty($apiKey)) {
            try {
                if ($provider === 'serper') {
                    $response = $this->client->post('https://google.serper.dev/search', [
                        'headers' => [
                            'X-API-KEY' => $apiKey,
                            'Content-Type' => 'application/json',
                        ],
                        'json' => ['q' => $query, 'num' => $limit],
                    ]);

                    if ($response->getStatusCode() === 200) {
                        $data = json_decode((string) $response->getBody(), true);
                        $results = [];
                        foreach ($data['organic'] ?? [] as $item) {
                            $results[] = [
                                'title' => $item['title'] ?? '',
                                'url' => $item['link'] ?? '',
                                'snippet' => $item['snippet'] ?? '',
                                'source_type' => 'search_api',
                                'provider' => 'serper',
                            ];
                        }
                        if (! empty($results)) {
                            return array_slice($results, 0, $limit);
                        }
                    }
                } elseif ($provider === 'google') {
                    $cx = config('services.search.cx', env('GOOGLE_SEARCH_CX'));
                    $url = 'https://www.googleapis.com/customsearch/v1?key='.$apiKey.'&cx='.$cx.'&q='.urlencode($query);
                    $response = $this->client->get($url);
                    if ($response->getStatusCode() === 200) {
                        $data = json_decode((string) $response->getBody(), true);
                        $results = [];
                        foreach ($data['items'] ?? [] as $item) {
                            $results[] = [
                                'title' => $item['title'] ?? '',
                                'url' => $item['link'] ?? '',
                                'snippet' => $item['snippet'] ?? '',
                                'source_type' => 'search_api',
                                'provider' => 'google_custom_search',
                            ];
                        }
                        if (! empty($results)) {
                            return array_slice($results, 0, $limit);
                        }
                    }
                } elseif ($provider === 'tavily') {
                    $response = $this->client->post('https://api.tavily.com/search', [
                        'headers' => ['Content-Type' => 'application/json'],
                        'json' => [
                            'api_key' => $apiKey,
                            'query' => $query,
                            'max_results' => $limit,
                        ],
                    ]);
                    if ($response->getStatusCode() === 200) {
                        $data = json_decode((string) $response->getBody(), true);
                        $results = [];
                        foreach ($data['results'] ?? [] as $item) {
                            $results[] = [
                                'title' => $item['title'] ?? '',
                                'url' => $item['url'] ?? '',
                                'snippet' => $item['content'] ?? '',
                                'source_type' => 'search_api',
                                'provider' => 'tavily',
                            ];
                        }
                        if (! empty($results)) {
                            return array_slice($results, 0, $limit);
                        }
                    }
                }
            } catch (Exception $e) {
                Log::warning("Search API call failed for query [{$query}]: {$e->getMessage()}");
            }
        }

        return $this->fallbackPublicSearch($query, $limit);
    }

    /**
     * Fallback search lookup using accessible web search query.
     */
    protected function fallbackPublicSearch(string $query, int $limit = 5): array
    {
        try {
            $searchUrl = 'https://html.duckduckgo.com/html/?q='.urlencode($query);
            $response = $this->client->get($searchUrl);

            if ($response->getStatusCode() === 200) {
                $html = (string) $response->getBody();
                $results = [];

                if (preg_match_all('/<a class="result__url"[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>.*?<a class="result__snippet"[^>]*>(.*?)<\/a>/is', $html, $matches, PREG_SET_ORDER)) {
                    foreach ($matches as $m) {
                        $rawUrl = trim(strip_tags($m[1]));
                        // DuckDuckGo redirects through /l/?uddg=
                        if (preg_match('/uddg=([^&]+)/', $rawUrl, $uMatch)) {
                            $rawUrl = urldecode($uMatch[1]);
                        }
                        $title = trim(strip_tags($m[2]));
                        $snippet = trim(strip_tags($m[3]));

                        if (! empty($rawUrl) && filter_var($rawUrl, FILTER_VALIDATE_URL)) {
                            $results[] = [
                                'title' => $title ?: $rawUrl,
                                'url' => $rawUrl,
                                'snippet' => $snippet,
                                'source_type' => 'search_api',
                                'provider' => 'duckduckgo_html',
                            ];
                        }

                        if (count($results) >= $limit) {
                            break;
                        }
                    }
                }

                if (! empty($results)) {
                    return $results;
                }
            }
        } catch (Exception $e) {
            Log::info("Public web search query fallback failed: {$e->getMessage()}");
        }

        return [];
    }

    /**
     * Perform proactive web research for a business via Search API and preserve extracted evidence.
     */
    public function researchBusinessWebPresence(Business $business): array
    {
        $query = trim("{$business->name} {$business->category} {$business->city}");
        $results = $this->searchWeb($query, 4);
        $extractedItems = [];

        foreach ($results as $result) {
            $url = $result['url'];
            $snippet = $result['snippet'];
            $title = $result['title'];

            if (! $this->isSafeUrl($url)) {
                continue;
            }

            // Extract phones/emails from search snippet
            $phones = [];
            if (preg_match_all('/(?:\+91[\s\-]?)?[6-9]\d{4}[\s\-]?\d{5}|(?:\+91[\s\-]?)?[6-9]\d{9}|\b\d{3,5}[\s\-]?\d{6,8}\b/', $snippet, $pMatches)) {
                $phones = array_values(array_unique(array_filter(array_map('trim', $pMatches[0]))));
            }
            $emails = [];
            if (preg_match_all('/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/', $snippet, $eMatches)) {
                $emails = array_values(array_unique(array_filter(array_map('trim', $eMatches[0]))));
            }

            // Record as ExtractedBusinessData with evidence snippet
            $extracted = ExtractedBusinessData::create([
                'business_id' => $business->id,
                'source_type' => 'search_api',
                'source_label' => $url,
                'raw_content' => $snippet,
                'structured_data' => [
                    'title' => $title,
                    'url' => $url,
                    'snippet' => $snippet,
                    'evidence' => $snippet,
                    'phones' => $phones,
                    'emails' => $emails,
                    'provider' => $result['provider'] ?? 'search_api',
                ],
            ]);

            $extractedItems[] = $extracted;

            // Link as business source if not already tracked
            $source = BusinessSource::firstOrCreate(
                [
                    'business_id' => $business->id,
                    'url' => $url,
                ],
                [
                    'source_type' => 'website',
                    'is_accessible' => true,
                    'scrape_status' => 'completed',
                    'notes' => 'Discovered via Search API: '.$snippet,
                    'crawled_at' => now(),
                ]
            );
        }

        return $extractedItems;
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
