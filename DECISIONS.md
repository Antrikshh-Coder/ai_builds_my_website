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

## 2. Why Google Gemini Was Selected

- **State-of-the-Art Language Understanding**: Gemini 1.5/2.5 Flash delivers exceptional comprehension of unstructured documents, menus, and marketing collateral with sub-second latency and large context windows.
- **Strict JSON Schema Support (`responseMimeType: "application/json"`)**: Eliminates markdown wrapper parsing failures and guarantees reliable programmatic serialization directly into database columns.
- **Zero Hallucination Grounding**: Low temperature (`0.2`) coupled with authoritative system instructions prevents creative fabrication of contact information, opening hours, or customer reviews.
- **Complete Server-Side Isolation**: The Gemini API key never touches the browser or client-side JavaScript. All generation and regeneration requests are executed strictly on the server.

---

## 3. How Source Verification Works & Golden Rule Enforcement

### The Golden Rule
> **NEVER INVENT BUSINESS FACTS.**
> Never fabricate addresses, phone numbers, opening hours, prices, certifications, awards, or customer reviews.

### Provenance Tracking Pipeline
1. **Candidate Gathering**:
   - For every attribute (e.g. Phone, Email, Address, Hours, Products, Services, Reviews), the system aggregates candidates from three distinct tiers:
     - Tier 1: User Onboarding Form Input
     - Tier 2: Uploaded Documents (PDF text parsing & image OCR)
     - Tier 3: Crawled Web Sources (public meta tags & schema)
2. **Conflict & Consistency Heuristics**:
   - **Zero Candidates Found**: Status is marked as `missing` (if essential) or `unavailable` (if optional, such as Reviews). In accordance with the Golden Rule, unsupported sections are safely omitted from the final website.
   - **Single Unanimous Value**: If all sources agree, status is marked as `verified` with high confidence (e.g. 95%+).
   - **Multiple Disagreeing Values**: If two or more sources provide differing values (e.g. User says `9876543210`, menu PDF says `9876501234`), status is marked as `conflicting`. The conflicting values and their provenance references are stored in a JSON array.
3. **Interactive Resolution**:
   - In the Verification Center, conflicting items display an alert box where the business owner can either click to select one of the extracted alternatives or supply an explicit confirmed value.
   - Websites cannot be generated until all conflicting data points are resolved.

---

## 4. Web Research & SSRF Defense

- **SSRF (Server-Side Request Forgery) Guard**:
  - The `WebResearchService` enforces strict URL validation before issuing any HTTP request.
  - Rejects loopback addresses (`127.0.0.1`, `localhost`, `::1`), private networks (`10.0.0.0/8`, `192.168.0.0/16`, `172.16.0.0/12`), and non-HTTP protocols (`file://`, `ftp://`).
- **Social Media Walled Gardens**:
  - Major social platforms (Instagram, Facebook, LinkedIn, YouTube) employ aggressive anti-scraping and login barriers.
  - Rather than failing catastrophically or attempting unauthorized bypasses, the system detects these domains gracefully, sets `scrape_status = 'blocked'`, and informs the user: *"Social media platform requires login or blocked automated access. You may upload screenshots or documents containing your profile details."*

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

## 6. Known Limitations & Future Enhancements

- **Custom Domain Mapping**: The current implementation supports unique public slugs (`/sites/{slug}`). Future iterations can introduce CNAME DNS routing for custom vanity domains.
- **Live E-Commerce Checkout**: Currently displays verified product/menu tariffs and direct inquiry forms. Stripe or Razorpay checkout integration can be connected to the product cards.
- **Multilingual Localization**: Future enhancements could leverage Gemini to translate verified website copy into regional Indian languages (Hindi, Marathi, Gujarati, Tamil, etc.).
