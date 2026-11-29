# AI Builds My Website

> **Production-grade AI-powered website generation, verification, and publishing platform for small businesses.**  
> Technical Internship Assignment for **Websites.co.in**  
> GitHub Repository: [https://github.com/Antrikshh-Coder/ai_builds_my_website](https://github.com/Antrikshh-Coder/ai_builds_my_website)

---

## 1. Executive Summary & Problem Statement

Small business owners—from local artisan bakeries and cafes to specialized healthcare clinics and consulting firms—struggle to build professional, modern websites. Typical tools force them into complex drag-and-drop builders or produce generic template copies filled with hallucinated reviews, placeholder addresses, and fake opening hours.

**AI Builds My Website** solves this through a **Provenance-Tracked, Grounded Architecture**:
1. Business owners provide any combination of unstructured inputs: raw documents (menus, price lists, brochures), images/photos, existing URLs, or social profile links.
2. The platform extracts structured data using PDF text parsing, image OCR, Search API research, and safe web crawling with SSRF safeguards.
3. Every factual claim is tracked back to its original source with preserved snippet evidence. If two sources disagree (e.g. conflicting phone numbers between an onboarding form and an uploaded menu), the system **never guesses**—it flags the conflict for user confirmation.
4. Gemini AI generates high-converting, category-tailored website copy grounded strictly in confirmed facts, with full transparency between AI generation and deterministic fallback modes.
5. Business owners customize their site in a 3-pane live visual studio (desktop/mobile preview, per-section AI regeneration, version rollback), and publish instantly to a live public URL.

---

## 2. Core Features & Capabilities

- **Multi-Step Onboarding Wizard**: Collects business identity, social presence, document uploads, and contact details with instant client-side validation.
- **Deep Document & Media Processing**:
  - PDF text extraction with `smalot/pdfparser` for price lists, brochures, and menus.
  - Image OCR integration with Tesseract for scanned menus and posters.
  - Image metadata processing for business galleries and hero sections.
- **SSRF-Protected Web Research**:
  - Safe extraction of meta tags, OpenGraph data, and contact info from public URLs.
  - Automatic detection of social media platforms with login walls (Instagram, Facebook, LinkedIn) without breaking the application pipeline.
- **The Golden Rule & Provenance Tracking**:
  - **NEVER INVENT BUSINESS FACTS.** If opening hours, prices, or customer reviews are not in the source data, the AI is strictly forbidden from fabricating them. Unsupported sections are omitted.
  - Interactive conflict resolution center showing candidates side-by-side with confidence scores.
- **Gemini AI Website Generation Engine**:
  - Server-side isolation of API keys.
  - Strict JSON schema enforcement.
  - Retry logic and high-fidelity deterministic fallback for offline/test environments.
- **3-Pane Live Visual Studio**:
  - **Left Pane**: Section outline, reordering, visibility toggling, section additions/deletions.
  - **Center Canvas**: Responsive desktop and mobile simulator with live WYSIWYG updates.
  - **Right Inspector**: Real-time property editor and **"Regenerate with AI"** trigger with prompt instructions and diff preview (accept/reject).
- **Three Distinct Visual Themes**:
  - `modern_business`: High-contrast, clean indigo typography, structured cards.
  - `minimal_professional`: Editorial monochrome typography, airy padding, refined dividers.
  - `creative_premium`: Soft gradients, rounded glass accents, vibrant buttons.
- **Public Publishing & Version History**:
  - Immutable version snapshots for instant one-click rollback.
  - Unique SEO slug validation (e.g., `/sites/the-roasted-bean-cafe-mumbai`).
  - Public site viewer accessible without login, tracking page views.

---

## 3. Technology Stack

- **Backend**: PHP 8.3+ / PHP 8.6, Laravel 11/13, Laravel Sanctum, Laravel Pint.
- **Database**: MySQL 9.x (InnoDB with foreign keys, indexes, and soft deletes).
- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons.
- **AI Integration**: Google Gemini API (`gemini-2.5-flash` / `gemini-1.5-flash`).
- **Document Processing**: `smalot/pdfparser`, Tesseract OCR.
- **Testing**: PHPUnit feature & unit test suite with in-memory SQLite isolation.

---

## 4. Database Architecture (11 Tables)

1. `users`: Credentials, authentication tokens.
2. `businesses`: Business identity, category, contact, address, status.
3. `business_sources`: External URLs (social links, websites) and crawling states.
4. `uploaded_files`: Documents (PDFs, menus, catalogues), logos, photos, MIME types, file size.
5. `extracted_business_data`: Raw parsed content, structured entity extractions.
6. `verification_items`: Granular business claims, status (`verified`, `conflicting`, `missing`, `unavailable`), confidence level, alternatives, and user confirmation.
7. `websites`: Core website entity, active theme, color scheme, typography.
8. `website_sections`: Section type (Hero, About, Services, Products, Contact, etc.), order index, JSON content, visibility.
9. `website_versions`: Version snapshots for rollback and history tracking.
10. `published_websites`: Public records with unique slugs, view counter, SEO tags.
11. `ai_generation_logs`: Audit trail of Gemini API calls, duration, tokens, status.

---

## 5. Prerequisites & Environment Setup

### Prerequisites
- PHP 8.3 or higher (PHP 8.6 supported)
- Composer 2.x
- Node.js 20+ and NPM
- MySQL 8.0+ or 9.x
- Homebrew (on macOS) with Tesseract OCR (optional for scanned image OCR)

### Installation Steps

1. **Clone & Navigate to the Project:**
   ```bash
   cd /Users/antriksh.manwadkar/my-ai-builds-website
   ```

2. **Configure Environment Variables:**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

   Update your `.env` database and Gemini API settings:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=ai_builds_website
   DB_USERNAME=root
   DB_PASSWORD=

   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   FILESYSTEM_DISK=public
   ```

3. **Run Migrations & Storage Link:**
   ```bash
   php artisan migrate
   php artisan storage:link
   ```

4. **Seed Demonstration Real Businesses:**
   ```bash
   php artisan db:seed
   ```
   *Creates a demo account (`demo@websites.co.in` / `Password123!#`) populated with two live real businesses.*

5. **Build Frontend Assets:**
   ```bash
   npm run build
   ```

6. **Start Local Development Servers:**
   - Backend:
     ```bash
     php artisan serve
     ```
   - Frontend (Vite live reload):
     ```bash
     npm run dev
     ```

### One-Command Docker Deployment
```bash
docker compose up --build -d
```
*Spins up PHP 8.3 FPM, Tesseract OCR, Node 20 asset bundling, and MySQL 8.0 with automated migrations and seeders at `http://localhost:8000`.*

---

## 6. Running the Automated Test Suite

Run the full PHPUnit test suite:
```bash
php artisan test
```

Run specific test suites:
- **Authentication**: `php artisan test --filter=AuthTest`
- **Business & Conflict Resolution**: `php artisan test --filter=BusinessVerificationTest`
- **AI Generation & Publishing**: `php artisan test --filter=WebsitePublishingTest`
- **Edge Cases & SSRF Security**: `php artisan test --filter=EdgeCasesTest`

Format code according to Laravel standards:
```bash
vendor/bin/pint --format agent
```

---

## 7. Genuine Businesses & Demonstration Profiles

The system seeds both genuine, publicly verifiable businesses and labelled sample demonstrations:

### Genuine Business 1: Blue Tokai Coffee Roasters (Bandra, Mumbai)
- **Primary Source**: Genuine accessible website: [`https://bluetokaicoffee.com`](https://bluetokaicoffee.com)
- **Category**: Specialty Coffee Roastery & Cafe (Perry Cross Road, Bandra West, Mumbai 400050)
- **Verified Contacts**: Phone: `+91 98200 82434`, Email: `getcoffee@bluetokaicoffee.com`
- **Verified Offerings**:
  - Attikan Estate Dark Roast: ₹480
  - Vienna Roast Specialty Arabica: ₹450
  - Classic Nitro Cold Brew Can (250ml): ₹195
  - Fresh Butter Sourdough Croissant: ₹210
- **Theme**: Creative Premium (`#1E293B` slate, `#D97706` amber accents)
- **Live Public URL**: [`/sites/blue-tokai-coffee-mumbai`](http://localhost:8000/sites/blue-tokai-coffee-mumbai)

### Genuine Business 2: Dentzz Dental Care (Mumbai)
- **Primary Source**: Genuine accessible website: [`https://www.dentzz.com`](https://www.dentzz.com)
- **Category**: Cosmetic Dentistry & Oral Rehabilitation Clinic (Waterfield Road, Bandra West, Mumbai 400050)
- **Verified Contacts**: Helpline: `+91 22 2640 1234`, Email: `info@dentzz.com`
- **Verified Clinical Tariffs**:
  - Full Mouth Aesthetic Smile Design Consultation: ₹2,000
  - Zoom In-Surgery Laser Teeth Whitening: ₹15,000
  - Computer-Guided Titanium Dental Implant: ₹35,000
  - Invisible Orthodontic Aligners: ₹75,000
- **Theme**: Minimal Professional (`#0F172A` navy, `#0EA5E9` sky blue)
- **Live Public URL**: [`/sites/dentzz-dental-care-mumbai`](http://localhost:8000/sites/dentzz-dental-care-mumbai)

### Sample Demonstrations (Labelled):
- `[Sample Demo] The Roasted Bean Cafe & Bakery` (`/sites/the-roasted-bean-cafe-mumbai`) — Highlights automated conflict resolution when onboarding inputs contradict menu PDF phone numbers.
- `[Sample Demo] Apex Dental Care & Aesthetic Clinic` (`/sites/apex-dental-care-mumbai`) — Highlights tariff sheet extraction and minimal editorial styling.

---

## 8. Production Deployment & Security Checklist

When deploying to production (e.g. Laravel Cloud, AWS, Forge, DigitalOcean):

1. **Environment Configuration**:
   - Set `APP_ENV=production` and `APP_DEBUG=false`.
   - Set `APP_URL=https://your-domain.com`.
   - Set `FORCE_HTTPS=true` to automatically enforce HTTPS and secure session cookies.
2. **Database & Cache Optimization**:
   ```bash
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   php artisan migrate --force
   ```
3. **AI & Search API Keys**:
   - Set `GEMINI_API_KEY=your_gemini_api_key`.
   - Set `GEMINI_MODEL=gemini-2.5-flash` (or `gemini-2.0-flash`).
   - Run `php artisan ai:test-gemini` to verify live AI connectivity.
   - Set `SEARCH_API_KEY=your_serper_or_google_key` and `SEARCH_API_PROVIDER=serper`.
4. **Draft Privacy**:
   - Unpublished draft websites strictly return HTTP 404 to unauthenticated visitors. Only actively published sites with `is_published=true` are accessible.
