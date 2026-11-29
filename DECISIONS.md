# Architecture & Design Decisions (DECISIONS.md)

This document details the architectural, technical, security, and algorithmic decisions made during the design and development of **AI Builds My Website**.

---

## 1. Why Laravel & MySQL Were Selected

### Laravel 11/13 Backend
- **True Robust Framework**: Provides a battle-tested service-oriented foundation with native support for Eloquent ORM, database migrations, Form Request validation, API token authentication (Sanctum), and authorization policies.
- **Decoupled Service Layer**: Application business logic is strictly isolated from HTTP controllers into domain services (`DocumentProcessingService`, `WebResearchService`, `VerificationService`, `GeminiService`, `WebsiteGenerationService`, `PublishingService`). Controllers remain thin and focused exclusively on request/response orchestration.
- **Robust Security Primitives**: Built-in CSRF protection, secure password hashing (`bcrypt`), SQL injection prevention through PDO parameter binding, and strict policy gating.

### MySQL Database
- **Relational Integrity**: Foreign key constraints with `ON DELETE CASCADE` guarantee that deleting a business or website cleanly cascades to all associated files, verification items, versions, and published snapshots.
- **JSON Column Native Support**: Modern MySQL supports native JSON columns (`opening_hours`, `structured_data`, `content`, `color_scheme`), providing structured NoSQL document storage flexibility inside a relational database with transactional ACID guarantees.

---

## 2. Why Google Gemini Was Selected & How AI Models Are Managed

- **Modern Gemini Model Lineup**: Defaults to `gemini-2.5-flash` with full compatibility for `gemini-2.0-flash` and `gemini-1.5-flash`. The active model is configurable via `GEMINI_MODEL` in `.env`.
- **Strict JSON Schema Support (`responseMimeType: "application/json"`)**: Eliminates markdown wrapper parsing failures and guarantees reliable programmatic serialization directly into database columns.
- **Strict Fact Provenance Enforcement**: Rather than claiming a probabilistic LLM is inherently 100% hallucination-free as a magical guarantee, our architecture enforces strict factual grounding:
  - Prompts are restricted to confirmed business data points and extracted document items.
  - Unverified claims (e.g. unverified awards, fabricated testimonials) are actively omitted.
  - Mandatory human review and confirmation is required before website generation.
- **Transparent Execution Mode Tracking**: Every generation and regeneration clearly tags its operational method (`gemini_api` vs `deterministic_fallback`), model used, and latency in database logs (`ai_generation_logs`), website records (`generation_method`, `model_used`), and live UI badges.
- **Complete Server-Side Isolation**: The Gemini API key never touches the browser or client-side JavaScript. All generation and regeneration requests are executed strictly on the server.
- **Diagnostic CLI Command**: Administrators and reviewers can test live Gemini connectivity at any time via `php artisan ai:test-gemini`.

---

## 3. How Source Verification Works & Golden Rule Enforcement

### The Golden Rule
> **NEVER INVENT BUSINESS FACTS.**
> Never fabricate addresses, phone numbers, opening hours, prices, certifications, awards, or customer reviews.

### Provenance Tracking Pipeline
1. **Candidate Gathering**:
   - For every attribute (e.g. Phone, Email, Address, Hours, Products, Services, Reviews), the system aggregates candidates from multiple distinct tiers:
     - Tier 1: User Onboarding Form Input
     - Tier 2: Uploaded Documents (PDF text parsing & Tesseract image OCR)
     - Tier 3: Crawled Web Sources (public meta tags & schema)
     - Tier 4: Search API Discovery (Serper, Google Custom Search, Tavily, with snippet evidence preservation)
2. **Conflict & Consistency Heuristics**:
   - **Zero Candidates Found**: Status is marked as `missing` (if essential) or `unavailable` (if optional, such as Reviews). In accordance with the Golden Rule, unsupported sections are safely omitted from the final website.
   - **Single Unanimous Value**: If all sources agree, status is marked as `verified` with high confidence (e.g. 95%+).
   - **Multiple Disagreeing Values**: If two or more sources provide differing values (e.g. User says `9876543210`, menu PDF says `9876501234`), status is marked as `conflicting`. The conflicting values and their provenance references are stored in a JSON array.
3. **Interactive Resolution & Evidence Display**:
   - In the Verification Center, conflicting items display an alert box where the business owner can either click to select one of the extracted alternatives or supply an explicit confirmed value.
   - Every verified claim displays its exact source reference (clickable if external URL) and the extracted evidence excerpt snippet.
   - Websites cannot be generated until all conflicting data points are resolved.

---

## 4. Web Research, Search API & SSRF Defense

- **Search API Integration**:
  - `WebResearchService` connects to real search APIs (`serper`, `google`, `tavily`, configured via `SEARCH_API_KEY` and `SEARCH_API_PROVIDER`), with an accessible open search fallback.
  - Automatically queries the web for the business name, city, and category, preserving search snippet quotes and source URLs as evidence in `ExtractedBusinessData` and `VerificationItem`.
- **SSRF (Server-Side Request Forgery) Guard**:
  - The `WebResearchService` enforces strict URL validation before issuing any HTTP request.
  - Rejects loopback addresses (`127.0.0.1`, `localhost`, `::1`), private networks (`10.0.0.0/8`, `192.168.0.0/16`, `172.16.0.0/12`), and non-HTTP protocols (`file://`, `ftp://`).
- **Social Media Walled Gardens**:
  - Major social platforms (Instagram, Facebook, LinkedIn, YouTube) employ aggressive anti-scraping and login barriers.
  - Rather than failing catastrophically or attempting unauthorized bypasses, the system detects these domains gracefully, sets `scrape_status = 'blocked'`, and informs the user: *"Social media platform requires login or blocked automated access. You may upload screenshots or documents containing your profile details."*

---

## 5. Deployment Readiness, HTTPS & Draft Privacy

- **HTTPS & Trust Proxies**:
  - `AppServiceProvider` automatically activates `URL::forceScheme('https')` when `APP_ENV=production` or `FORCE_HTTPS=true`.
  - Trust proxies are configured via `$middleware->trustProxies(at: '*')` to support load balancers (AWS ALB, Cloudflare, Laravel Cloud).
  - Secure session cookies are enforced via `config/session.php` (`SESSION_SECURE_COOKIE`).
- **Public Domain URL Resolution**:
  - Public website URLs are resolved dynamically via `PublishingService::getPublicUrl()` matching the deployed domain (`APP_URL`), avoiding hardcoded localhost references.
- **Strict Draft Privacy**:
  - Public endpoint `/api/public-sites/{slug}` only serves websites with `is_published = true` and `is_active = true`.
  - Unpublished draft websites remain private and strictly return HTTP 404 to unauthenticated visitors.

---

## 5. Website Architecture & Section Isolation

### Reusable Safe Component Schema
- Generated websites are represented as a structured component tree (`HeroSection`, `AboutSection`, `ServicesSection`, `ProductsSection`, `WhyUsSection`, `GallerySection`, `TestimonialsSection`, `FAQSection`, `ContactSection`, `FooterSection`).
- Content is safely rendered using sanitized React components, preventing the execution of arbitrary AI-generated HTML or JavaScript.

### Per-Section AI Regeneration
- Business owners can click "AI Regenerate" on any specific section (e.g. Hero).
- The AI receives only the active section content, confirmed business facts, and the user's natural language instructions (e.g. *"Make the hero warmer and highlight weekend brunch"*).
- Only that section is regenerated and presented in a side-by-side diff preview. The user can accept or reject the proposal without modifying the rest of the site.

### Publishing & Version Snapshotting
- Publishing captures a frozen JSON snapshot of all active sections, theme styles, and SEO metadata into `published_websites`.
- Edits made in the studio update the draft version and create new version records in `website_versions`, leaving the live published site untouched until the user explicitly clicks "Update & Republish".

---

## 7. What You Cut (Deliberate Scope Trade-offs)

To prioritize building a rock-solid, production-grade application meeting every core constraint within the timeline, the following features were intentionally scoped out or replaced:

1. **Free-form Drag-and-Drop Canvas (Nudgers)**:
   - *Why Cut*: Free-form pixel positioning tools (like Figma or complex page builders) produce brittle, non-responsive mobile layouts and overload small business owners.
   - *Alternative Chosen*: Semantic structured section blocks (`Hero`, `About`, `Services`, `Products`, `Why Us`, `Gallery`, `Testimonials`, `Contact`) with instant reordering and desktop/mobile viewports. This guarantees responsive typography and layout integrity across all devices.
2. **Bypassing Social Media Login Barriers via Headless Proxies**:
   - *Why Cut*: Bypassing anti-bot walls on Instagram/Facebook violates platform Terms of Service, risks IP blacklisting, and is fragile.
   - *Alternative Chosen*: Graceful detection of walled gardens with `scrape_status = 'blocked'`, informing the user immediately and allowing them to upload screenshots or menus instead.
3. **Arbitrary AI HTML/JS Injection**:
   - *Why Cut*: Allowing raw LLM-generated HTML/CSS/JS directly into the DOM creates severe Cross-Site Scripting (XSS) and layout collapse vulnerabilities.
   - *Alternative Chosen*: Strict JSON schema contract (`responseMimeType: "application/json"`). The AI generates only structured data, which is safely rendered by audited, sanitized React components.
4. **Direct Payment Gateway Integration**:
   - *Why Cut*: Integrating live payment gateways (Razorpay/Stripe) adds payment licensing and PCI-DSS compliance overhead that distracts from the core requirement of information verification and website synthesis.
   - *Alternative Chosen*: Verified tariff catalogues with immediate lead inquiry routing directly to the business owner's email and phone.

---

## 8. What's Next (Roadmap & Enhancements)

1. **Custom Domain CNAME Routing**: Support automated Let's Encrypt SSL provisioning for custom domains (e.g. `www.bluetokaibandra.com` -> CNAME to `/sites/{slug}`).
2. **WhatsApp Business API Lead Routing**: Instant notification of customer inquiries delivered to the business owner's verified WhatsApp number.
3. **Multilingual Regional Localization**: Using Gemini to translate verified website copy into regional Indian languages (Hindi, Marathi, Gujarati, Tamil, etc.) with a single click.
4. **Google Business Profile Two-Way Sync**: Automatic OAuth 2.0 integration to sync verified opening hours, photos, and reviews directly with Google Maps and Business listings.
5. **Interactive Booking & Appointment Calendar**: Cal.com or Google Calendar integration for clinic appointments and table reservations.
