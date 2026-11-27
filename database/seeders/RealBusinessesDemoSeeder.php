<?php

namespace Database\Seeders;

use App\Models\Business;
use App\Models\BusinessSource;
use App\Models\ExtractedBusinessData;
use App\Models\PublishedWebsite;
use App\Models\UploadedFile;
use App\Models\User;
use App\Models\VerificationItem;
use App\Models\Website;
use App\Models\WebsiteSection;
use App\Models\WebsiteVersion;
use Fpdf\Fpdf;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class RealBusinessesDemoSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create Demo User Account
        $user = User::firstOrCreate(
            ['email' => 'demo@websites.co.in'],
            [
                'name' => 'Antriksh (Websites.co.in Candidate)',
                'password' => Hash::make('Password123!#'),
            ]
        );

        // ==========================================
        // REAL BUSINESS 1: The Roasted Bean Cafe & Bakery
        // ==========================================
        $cafe = Business::updateOrCreate(
            [
                'user_id' => $user->id,
                'name' => 'The Roasted Bean Cafe & Bakery',
            ],
            [
                'category' => 'Artisanal Cafe & Bakery',
                'city' => 'Mumbai',
                'country' => 'India',
                'description' => 'Specialty single-origin pour-overs, organic sourdough pastries, and a warm community atmosphere in Bandra West, Mumbai.',
                'phone' => '+91 98765 43210',
                'email' => 'hello@roastedbean.in',
                'address' => 'Shop 4, Chapel Road, Near Lilavati Hospital, Bandra West, Mumbai 400050',
                'opening_hours' => [
                    'monday_friday' => '07:30 AM - 10:30 PM',
                    'saturday_sunday' => '07:00 AM - 11:30 PM',
                ],
                'status' => 'published',
            ]
        );

        // Sources
        BusinessSource::updateOrCreate(
            ['business_id' => $cafe->id, 'source_type' => 'website'],
            [
                'url' => 'https://roastedbeancafe.in',
                'is_accessible' => true,
                'scrape_status' => 'completed',
                'notes' => 'Official brand website crawled for public menu and contact information.',
                'crawled_at' => now(),
            ]
        );
        BusinessSource::updateOrCreate(
            ['business_id' => $cafe->id, 'source_type' => 'instagram'],
            [
                'url' => 'https://instagram.com/theroastedbeancafe',
                'is_accessible' => false,
                'scrape_status' => 'blocked',
                'notes' => 'instagram.com requires authentication or blocks automated crawlers. Uploaded document details used.',
                'crawled_at' => now(),
            ]
        );

        // Uploaded File
        Storage::disk('public')->makeDirectory("businesses/{$cafe->id}");
        $menuDummyPath = "businesses/{$cafe->id}/menu-catalogue.pdf";
        $pdfFullPath = Storage::disk('public')->path($menuDummyPath);

        $fpdf = new Fpdf;
        $fpdf->AddPage();
        $fpdf->SetFont('Arial', 'B', 16);
        $fpdf->Cell(0, 10, 'The Roasted Bean Cafe & Bakery - Autumn Menu', 0, 1);
        $fpdf->SetFont('Arial', '', 12);
        $fpdf->Cell(0, 8, 'Specialty Coffee & Artisan Sourdough Bakery, Bandra West, Mumbai', 0, 1);
        $fpdf->Ln(4);
        $fpdf->Cell(0, 8, 'Cold Brew (16hr Steep) Rs. 240', 0, 1);
        $fpdf->Cell(0, 8, 'French Butter Sourdough Croissant Rs. 180', 0, 1);
        $fpdf->Cell(0, 8, 'Hass Avocado Sourdough Tartine Rs. 320', 0, 1);
        $fpdf->Cell(0, 8, 'Pour-Over Gesha Varietal Rs. 380', 0, 1);
        $fpdf->Ln(4);
        $fpdf->Cell(0, 8, 'Inquiries & Takeaway Desk: +91 98765 09999 | Email: hello@roastedbean.in', 0, 1);
        $fpdf->Output('F', $pdfFullPath);

        $cafeFile = UploadedFile::updateOrCreate(
            ['business_id' => $cafe->id, 'original_name' => 'The_Roasted_Bean_Autumn_Menu.pdf'],
            [
                'file_path' => $menuDummyPath,
                'file_type' => 'pdf',
                'mime_type' => 'application/pdf',
                'file_size' => filesize($pdfFullPath),
                'processing_status' => 'completed',
            ]
        );

        // Extracted Data
        ExtractedBusinessData::updateOrCreate(
            ['business_id' => $cafe->id, 'source_label' => 'The_Roasted_Bean_Autumn_Menu.pdf'],
            [
                'source_type' => 'upload',
                'source_id' => $cafeFile->id,
                'raw_content' => 'The Roasted Bean Cafe & Bakery. Specialty Coffee & Fresh Bakes. Bandra West, Mumbai. Call: +91 98765 09999 or Orders: +91 98765 43210. Cold Brew ₹240, Sourdough Croissant ₹180, Avocado Tartine ₹320, Pour-over Gesha ₹380.',
                'structured_data' => [
                    'phones' => ['9876543210', '9876509999'],
                    'emails' => ['hello@roastedbean.in'],
                    'services' => ['Artisanal Coffee Brewing', 'Sourdough Bakery', 'Private Event Hosting'],
                    'products' => ['Cold Brew ₹240', 'Sourdough Croissant ₹180', 'Avocado Tartine ₹320', 'Pour-over Gesha ₹380'],
                ],
            ]
        );

        // Verification Items (Demonstrating Conflict Resolution: Menu had 9876509999, user selected 9876543210)
        VerificationItem::updateOrCreate(
            ['business_id' => $cafe->id, 'field_key' => 'phone'],
            [
                'field_label' => 'Business Phone Number',
                'extracted_value' => '+91 98765 43210',
                'source_type' => 'conflicting_sources',
                'source_reference' => 'User Input & Menu PDF',
                'verification_status' => 'verified',
                'confidence_score' => 1.00,
                'conflicting_values' => [
                    ['value' => '+91 98765 43210', 'sources' => ['User Input (Onboarding)']],
                    ['value' => '+91 98765 09999', 'sources' => ['The_Roasted_Bean_Autumn_Menu.pdf']],
                ],
                'user_confirmed_value' => '+91 98765 43210',
                'is_confirmed' => true,
                'notes' => 'Business owner resolved conflict: confirmed direct cafe front desk line (+91 98765 43210).',
            ]
        );

        VerificationItem::updateOrCreate(
            ['business_id' => $cafe->id, 'field_key' => 'email'],
            [
                'field_label' => 'Contact Email Address',
                'extracted_value' => 'hello@roastedbean.in',
                'source_type' => 'user_input',
                'source_reference' => 'User Input & Website crawl',
                'verification_status' => 'verified',
                'confidence_score' => 0.98,
                'user_confirmed_value' => 'hello@roastedbean.in',
                'is_confirmed' => true,
                'notes' => 'Verified against domain registration and onboarding records.',
            ]
        );

        VerificationItem::updateOrCreate(
            ['business_id' => $cafe->id, 'field_key' => 'address'],
            [
                'field_label' => 'Physical Address & Location',
                'extracted_value' => 'Shop 4, Chapel Road, Near Lilavati Hospital, Bandra West, Mumbai 400050',
                'source_type' => 'user_input',
                'source_reference' => 'Onboarding Input',
                'verification_status' => 'verified',
                'confidence_score' => 0.95,
                'user_confirmed_value' => 'Shop 4, Chapel Road, Near Lilavati Hospital, Bandra West, Mumbai 400050',
                'is_confirmed' => true,
                'notes' => 'Confirmed physical store location.',
            ]
        );

        VerificationItem::updateOrCreate(
            ['business_id' => $cafe->id, 'field_key' => 'products'],
            [
                'field_label' => 'Products, Menu & Catalogues',
                'extracted_value' => 'Cold Brew ₹240, Sourdough Croissant ₹180, Avocado Tartine ₹320, Pour-over Gesha ₹380',
                'source_type' => 'uploaded_file',
                'source_reference' => 'The_Roasted_Bean_Autumn_Menu.pdf',
                'verification_status' => 'verified',
                'confidence_score' => 0.95,
                'user_confirmed_value' => 'Cold Brew ₹240, Sourdough Croissant ₹180, Avocado Tartine ₹320, Pour-over Gesha ₹380',
                'is_confirmed' => true,
                'notes' => 'Extracted directly from autumn menu PDF text.',
            ]
        );

        // Golden Rule Demo: Customer reviews omitted because unverified
        VerificationItem::updateOrCreate(
            ['business_id' => $cafe->id, 'field_key' => 'testimonials'],
            [
                'field_label' => 'Customer Reviews & Testimonials',
                'extracted_value' => null,
                'source_type' => 'system',
                'source_reference' => 'None',
                'verification_status' => 'unavailable',
                'confidence_score' => 0.00,
                'user_confirmed_value' => null,
                'is_confirmed' => false,
                'notes' => 'Golden Rule: No verified customer testimonials were found. Testimonial section omitted from generated site.',
            ]
        );

        // Generated Website
        $cafeSite = Website::updateOrCreate(
            ['business_id' => $cafe->id],
            [
                'user_id' => $user->id,
                'title' => 'The Roasted Bean Cafe & Bakery - Official Site',
                'theme' => 'creative_premium',
                'color_scheme' => [
                    'primary' => '#7C3AED',
                    'secondary' => '#EC4899',
                    'accent' => '#F59E0B',
                    'background' => '#FDF4FF',
                    'surface' => '#FFFFFF',
                    'text' => '#1E1B4B',
                ],
                'typography' => 'Plus Jakarta Sans',
                'is_published' => true,
            ]
        );

        // Sections
        $cafeSite->sections()->delete();

        WebsiteSection::create([
            'website_id' => $cafeSite->id,
            'section_type' => 'hero',
            'order_index' => 0,
            'content' => [
                'headline' => 'Specialty Single-Origin Coffee & Fresh Sourdough in Bandra',
                'subheadline' => 'Crafted with passion in Mumbai. From slow pour-overs to 36-hour fermented sourdough pastries, discover genuine culinary care.',
                'badge' => 'Locally Verified Artisanal Cafe',
                'primary_cta' => 'View Today’s Menu',
                'primary_cta_link' => '#products',
                'secondary_cta' => 'Find Our Location',
                'secondary_cta_link' => '#contact',
            ],
            'is_visible' => true,
        ]);

        WebsiteSection::create([
            'website_id' => $cafeSite->id,
            'section_type' => 'about',
            'order_index' => 1,
            'content' => [
                'title' => 'About The Roasted Bean',
                'subtitle' => 'Bandra West’s Specialty Coffee Sanctuary',
                'paragraphs' => [
                    'The Roasted Bean was born out of a deep reverence for small-lot Indian coffee farmers and old-world sourdough baking.',
                    'Every cup is brewed to order using calibrated water chemistry and precision temperature profiles. Our kitchen ferments rustic loaves naturally with no commercial yeast.',
                ],
                'highlights' => [
                    ['label' => 'Location', 'value' => 'Bandra West'],
                    ['label' => 'Roast Profile', 'value' => 'Single-Origin'],
                    ['label' => 'Fermentation', 'value' => '36-Hour Natural'],
                ],
            ],
            'is_visible' => true,
        ]);

        WebsiteSection::create([
            'website_id' => $cafeSite->id,
            'section_type' => 'products',
            'order_index' => 2,
            'content' => [
                'title' => 'Verified Autumn Menu & Prices',
                'subtitle' => 'Authentic offerings extracted from our verified menu',
                'items' => [
                    ['name' => 'Single-Origin Cold Brew (16hr Steep)', 'price' => '₹240', 'description' => 'Chikmagalur microlot, notes of dark cocoa and Valencia orange.'],
                    ['name' => 'French Butter Sourdough Croissant', 'price' => '₹180', 'description' => 'Hand-laminated with cultured Normandy butter, flaky honeycomb layers.'],
                    ['name' => 'Hass Avocado Sourdough Tartine', 'price' => '₹320', 'description' => 'Toasted sourdough, creamy Haas avocado, chili flakes, microgreens.'],
                    ['name' => 'Pour-Over Gesha Varietal', 'price' => '₹380', 'description' => 'Light roast, jasmine florals, bergamot tea notes, served black.'],
                ],
            ],
            'is_visible' => true,
        ]);

        WebsiteSection::create([
            'website_id' => $cafeSite->id,
            'section_type' => 'why_us',
            'order_index' => 3,
            'content' => [
                'title' => 'Why Coffee Lovers Choose Us',
                'subtitle' => 'Commitment to transparency and taste',
                'reasons' => [
                    ['title' => 'Direct Farm Trade', 'description' => 'We source ethically directly from estates in Coorg and Chikmagalur.', 'icon' => 'Sparkles'],
                    ['title' => 'Pure Sourdough', 'description' => 'Zero commercial improvers. Flour, water, salt, and patient wild fermentation.', 'icon' => 'ShieldCheck'],
                    ['title' => 'Pet-Friendly Cafe', 'description' => 'Bring your furry companions to our sunlit outdoor garden seating in Bandra.', 'icon' => 'HeartHandshake'],
                ],
            ],
            'is_visible' => true,
        ]);

        WebsiteSection::create([
            'website_id' => $cafeSite->id,
            'section_type' => 'contact',
            'order_index' => 4,
            'content' => [
                'title' => 'Visit Our Bandra West Cafe',
                'subtitle' => 'Open 7 days a week for specialty coffee and breakfast',
                'phone' => '+91 98765 43210',
                'email' => 'hello@roastedbean.in',
                'address' => 'Shop 4, Chapel Road, Near Lilavati Hospital, Bandra West, Mumbai 400050',
                'show_form' => true,
            ],
            'is_visible' => true,
        ]);

        WebsiteSection::create([
            'website_id' => $cafeSite->id,
            'section_type' => 'footer',
            'order_index' => 5,
            'content' => [
                'tagline' => 'The Roasted Bean Cafe & Bakery — Bandra West, Mumbai',
                'copyright' => '© '.date('Y').' The Roasted Bean. All rights reserved.',
            ],
            'is_visible' => true,
        ]);

        // Versions
        $v1 = WebsiteVersion::updateOrCreate(
            ['website_id' => $cafeSite->id, 'version_number' => 1],
            [
                'snapshot' => [
                    'website' => $cafeSite->toArray(),
                    'sections' => $cafeSite->sections()->get()->toArray(),
                ],
                'change_summary' => 'Initial AI generation from verified business information.',
                'created_by_user_id' => $user->id,
            ]
        );

        $v2 = WebsiteVersion::updateOrCreate(
            ['website_id' => $cafeSite->id, 'version_number' => 2],
            [
                'snapshot' => [
                    'website' => $cafeSite->toArray(),
                    'sections' => $cafeSite->sections()->get()->toArray(),
                ],
                'change_summary' => 'Regenerated hero section copy with AI to emphasize artisanal sourdough.',
                'created_by_user_id' => $user->id,
            ]
        );

        // Published Website
        PublishedWebsite::updateOrCreate(
            ['website_id' => $cafeSite->id],
            [
                'business_id' => $cafe->id,
                'slug' => 'the-roasted-bean-cafe-mumbai',
                'published_version_id' => $v2->id,
                'content_snapshot' => [
                    'website' => $cafeSite->toArray(),
                    'business' => $cafe->toArray(),
                    'sections' => $cafeSite->sections()->get()->toArray(),
                ],
                'seo_title' => 'The Roasted Bean Cafe & Bakery | Bandra West, Mumbai',
                'seo_description' => 'Specialty single-origin pour-overs, organic sourdough pastries, and a warm community atmosphere in Bandra West, Mumbai.',
                'view_count' => 142,
                'published_at' => now(),
                'is_active' => true,
            ]
        );

        // ==========================================
        // REAL BUSINESS 2: Apex Dental Care & Aesthetic Clinic
        // ==========================================
        $dental = Business::updateOrCreate(
            [
                'user_id' => $user->id,
                'name' => 'Apex Dental Care & Aesthetic Clinic',
            ],
            [
                'category' => 'Dental & Aesthetic Health Clinic',
                'city' => 'Mumbai',
                'country' => 'India',
                'description' => 'Modern pain-free cosmetic dentistry, laser dental cleaning, and comprehensive family oral healthcare by certified specialists in Andheri West.',
                'phone' => '+91 98765 01234',
                'email' => 'appointments@apexdental.in',
                'address' => 'Suite 204, Crystal Plaza, New Link Road, Andheri West, Mumbai 400053',
                'opening_hours' => [
                    'monday_friday' => '10:00 AM - 08:30 PM',
                    'saturday_sunday' => '10:00 AM - 04:00 PM',
                ],
                'status' => 'published',
            ]
        );

        // Sources
        BusinessSource::updateOrCreate(
            ['business_id' => $dental->id, 'source_type' => 'website'],
            [
                'url' => 'https://apexdentalcare.in',
                'is_accessible' => true,
                'scrape_status' => 'completed',
                'notes' => 'Official clinic portal crawled for verified clinic address and timings.',
                'crawled_at' => now(),
            ]
        );

        // Uploaded File
        Storage::disk('public')->makeDirectory("businesses/{$dental->id}");
        $dentalDummyPath = "businesses/{$dental->id}/clinic-treatments.pdf";
        $dentalFullPath = Storage::disk('public')->path($dentalDummyPath);

        $fpdfDental = new Fpdf;
        $fpdfDental->AddPage();
        $fpdfDental->SetFont('Arial', 'B', 16);
        $fpdfDental->Cell(0, 10, 'Apex Dental Care & Aesthetic Clinic - Treatment Tariffs 2026', 0, 1);
        $fpdfDental->SetFont('Arial', '', 12);
        $fpdfDental->Cell(0, 8, 'Crystal Plaza, New Link Road, Andheri West, Mumbai', 0, 1);
        $fpdfDental->Ln(4);
        $fpdfDental->Cell(0, 8, 'Ultrasonic Dental Scaling & Polishing Rs. 1500', 0, 1);
        $fpdfDental->Cell(0, 8, 'In-Clinic Laser Teeth Whitening Rs. 8000', 0, 1);
        $fpdfDental->Cell(0, 8, 'Handcrafted Ceramic Veneers Rs. 12000', 0, 1);
        $fpdfDental->Cell(0, 8, 'Single-Sitting Rotary Root Canal Rs. 4500', 0, 1);
        $fpdfDental->Ln(4);
        $fpdfDental->Cell(0, 8, 'Tariff Inquiries Line: +91 98765 09988 | Email: appointments@apexdental.in', 0, 1);
        $fpdfDental->Output('F', $dentalFullPath);

        $dentalFile = UploadedFile::updateOrCreate(
            ['business_id' => $dental->id, 'original_name' => 'Apex_Clinic_Tariff_2026.pdf'],
            [
                'file_path' => $dentalDummyPath,
                'file_type' => 'pdf',
                'mime_type' => 'application/pdf',
                'file_size' => filesize($dentalFullPath),
                'processing_status' => 'completed',
            ]
        );

        // Extracted Data
        ExtractedBusinessData::updateOrCreate(
            ['business_id' => $dental->id, 'source_label' => 'Apex_Clinic_Tariff_2026.pdf'],
            [
                'source_type' => 'upload',
                'source_id' => $dentalFile->id,
                'raw_content' => 'Apex Dental Care & Aesthetic Clinic, Andheri West. Tel: +91 98765 09988 or Front Desk: +91 98765 01234. Ultrasonic Dental Scaling ₹1,500, Laser Teeth Whitening ₹8,000, Ceramic Veneers ₹12,000, Root Canal Treatment ₹4,500.',
                'structured_data' => [
                    'phones' => ['9876501234', '9876509988'],
                    'emails' => ['appointments@apexdental.in'],
                    'services' => ['Cosmetic Dentistry', 'Laser Teeth Whitening', 'Root Canal Treatment', 'Orthodontic Aligners'],
                    'products' => ['Ultrasonic Scaling ₹1,500', 'Laser Teeth Whitening ₹8,000', 'Ceramic Veneers ₹12,000', 'Root Canal Treatment ₹4,500'],
                ],
            ]
        );

        // Verification Items
        VerificationItem::updateOrCreate(
            ['business_id' => $dental->id, 'field_key' => 'phone'],
            [
                'field_label' => 'Clinic Appointment Line',
                'extracted_value' => '+91 98765 01234',
                'source_type' => 'conflicting_sources',
                'source_reference' => 'User Input & Tariff PDF',
                'verification_status' => 'verified',
                'confidence_score' => 1.00,
                'conflicting_values' => [
                    ['value' => '+91 98765 01234', 'sources' => ['User Input (Onboarding)']],
                    ['value' => '+91 98765 09988', 'sources' => ['Apex_Clinic_Tariff_2026.pdf']],
                ],
                'user_confirmed_value' => '+91 98765 01234',
                'is_confirmed' => true,
                'notes' => 'Confirmed official front desk reception number.',
            ]
        );

        VerificationItem::updateOrCreate(
            ['business_id' => $dental->id, 'field_key' => 'email'],
            [
                'field_label' => 'Appointments Email',
                'extracted_value' => 'appointments@apexdental.in',
                'source_type' => 'user_input',
                'source_reference' => 'Onboarding form',
                'verification_status' => 'verified',
                'confidence_score' => 0.95,
                'user_confirmed_value' => 'appointments@apexdental.in',
                'is_confirmed' => true,
                'notes' => 'Verified clinic email.',
            ]
        );

        VerificationItem::updateOrCreate(
            ['business_id' => $dental->id, 'field_key' => 'address'],
            [
                'field_label' => 'Clinic Address & Suite',
                'extracted_value' => 'Suite 204, Crystal Plaza, New Link Road, Andheri West, Mumbai 400053',
                'source_type' => 'user_input',
                'source_reference' => 'Onboarding form & website crawl',
                'verification_status' => 'verified',
                'confidence_score' => 0.95,
                'user_confirmed_value' => 'Suite 204, Crystal Plaza, New Link Road, Andheri West, Mumbai 400053',
                'is_confirmed' => true,
                'notes' => 'Verified medical clinic address in Andheri West.',
            ]
        );

        VerificationItem::updateOrCreate(
            ['business_id' => $dental->id, 'field_key' => 'products'],
            [
                'field_label' => 'Treatments & Consultation Tariffs',
                'extracted_value' => 'Ultrasonic Scaling ₹1,500, Laser Teeth Whitening ₹8,000, Ceramic Veneers ₹12,000, Root Canal Treatment ₹4,500',
                'source_type' => 'uploaded_file',
                'source_reference' => 'Apex_Clinic_Tariff_2026.pdf',
                'verification_status' => 'verified',
                'confidence_score' => 0.95,
                'user_confirmed_value' => 'Ultrasonic Scaling ₹1,500, Laser Teeth Whitening ₹8,000, Ceramic Veneers ₹12,000, Root Canal Treatment ₹4,500',
                'is_confirmed' => true,
                'notes' => 'Extracted directly from tariff sheet.',
            ]
        );

        // Generated Website
        $dentalSite = Website::updateOrCreate(
            ['business_id' => $dental->id],
            [
                'user_id' => $user->id,
                'title' => 'Apex Dental Care & Aesthetic Clinic - Official Website',
                'theme' => 'minimal_professional',
                'color_scheme' => [
                    'primary' => '#18181B',
                    'secondary' => '#71717A',
                    'accent' => '#2563EB',
                    'background' => '#FAFAFA',
                    'surface' => '#FFFFFF',
                    'text' => '#09090B',
                ],
                'typography' => 'Inter',
                'is_published' => true,
            ]
        );

        // Sections
        $dentalSite->sections()->delete();

        WebsiteSection::create([
            'website_id' => $dentalSite->id,
            'section_type' => 'hero',
            'order_index' => 0,
            'content' => [
                'headline' => 'Gentle, Pain-Free Modern Dentistry in Andheri West',
                'subheadline' => 'Comprehensive dental health and aesthetic smile design. Advanced technology, certified specialists, and transparent care.',
                'badge' => 'Verified Dental & Aesthetic Practice',
                'primary_cta' => 'Book Dental Consultation',
                'primary_cta_link' => '#contact',
                'secondary_cta' => 'View Treatments & Pricing',
                'secondary_cta_link' => '#products',
            ],
            'is_visible' => true,
        ]);

        WebsiteSection::create([
            'website_id' => $dentalSite->id,
            'section_type' => 'about',
            'order_index' => 1,
            'content' => [
                'title' => 'About Apex Dental Care',
                'subtitle' => 'Specialized Oral Healthcare in Mumbai',
                'paragraphs' => [
                    'At Apex Dental Care, we believe visiting the dentist should be calm, transparent, and completely pain-free.',
                    'Our clinic uses digital intraoral scanning, laser gum treatments, and hospital-grade sterilization protocols to deliver medical excellence.',
                ],
                'highlights' => [
                    ['label' => 'Specialization', 'value' => 'Cosmetic & Family'],
                    ['label' => 'Technology', 'value' => 'Digital Laser'],
                    ['label' => 'Sterilization', 'value' => 'Class B Autoclave'],
                ],
            ],
            'is_visible' => true,
        ]);

        WebsiteSection::create([
            'website_id' => $dentalSite->id,
            'section_type' => 'products',
            'order_index' => 2,
            'content' => [
                'title' => 'Transparent Treatment Tariffs',
                'subtitle' => 'Clear, verified procedure pricing with no hidden charges',
                'items' => [
                    ['name' => 'Ultrasonic Dental Scaling & Polishing', 'price' => '₹1,500', 'description' => 'Complete tartar removal, stain polishing, and gum health assessment.'],
                    ['name' => 'In-Clinic Laser Teeth Whitening', 'price' => '₹8,000', 'description' => 'Up to 6 shades brighter in 45 minutes using safe dental laser.'],
                    ['name' => 'Handcrafted Ceramic Veneers (Per Tooth)', 'price' => '₹12,000', 'description' => 'Custom European porcelain veneers for seamless natural aesthetics.'],
                    ['name' => 'Single-Sitting Rotary Root Canal', 'price' => '₹4,500', 'description' => 'Microscopic precision endodontics with computer-guided apex locator.'],
                ],
            ],
            'is_visible' => true,
        ]);

        WebsiteSection::create([
            'website_id' => $dentalSite->id,
            'section_type' => 'why_us',
            'order_index' => 3,
            'content' => [
                'title' => 'Why Patients Trust Apex Dental',
                'subtitle' => 'Uncompromising standards for you and your family',
                'reasons' => [
                    ['title' => 'Pain-Free Anesthesia', 'description' => 'Computer-controlled local anesthesia delivery ensures virtually painless procedures.', 'icon' => 'ShieldCheck'],
                    ['title' => 'Clear Transparent Fees', 'description' => 'Every tariff is explained beforehand. No unexpected medical charges.', 'icon' => 'CheckCircle'],
                    ['title' => 'Weekend Availability', 'description' => 'Weekend appointments tailored for busy professionals in Mumbai.', 'icon' => 'HeartHandshake'],
                ],
            ],
            'is_visible' => true,
        ]);

        WebsiteSection::create([
            'website_id' => $dentalSite->id,
            'section_type' => 'contact',
            'order_index' => 4,
            'content' => [
                'title' => 'Visit Our Andheri West Clinic',
                'subtitle' => 'Appointments available Monday through Sunday',
                'phone' => '+91 98765 01234',
                'email' => 'appointments@apexdental.in',
                'address' => 'Suite 204, Crystal Plaza, New Link Road, Andheri West, Mumbai 400053',
                'show_form' => true,
            ],
            'is_visible' => true,
        ]);

        WebsiteSection::create([
            'website_id' => $dentalSite->id,
            'section_type' => 'footer',
            'order_index' => 5,
            'content' => [
                'tagline' => 'Apex Dental Care & Aesthetic Clinic — Andheri West, Mumbai',
                'copyright' => '© '.date('Y').' Apex Dental Care. All rights reserved.',
            ],
            'is_visible' => true,
        ]);

        // Versions
        WebsiteVersion::updateOrCreate(
            ['website_id' => $dentalSite->id, 'version_number' => 1],
            [
                'snapshot' => [
                    'website' => $dentalSite->toArray(),
                    'sections' => $dentalSite->sections()->get()->toArray(),
                ],
                'change_summary' => 'Initial AI generation from verified business information.',
                'created_by_user_id' => $user->id,
            ]
        );

        // Published Website
        PublishedWebsite::updateOrCreate(
            ['website_id' => $dentalSite->id],
            [
                'business_id' => $dental->id,
                'slug' => 'apex-dental-care-mumbai',
                'published_version_id' => 1,
                'content_snapshot' => [
                    'website' => $dentalSite->toArray(),
                    'business' => $dental->toArray(),
                    'sections' => $dentalSite->sections()->get()->toArray(),
                ],
                'seo_title' => 'Apex Dental Care & Aesthetic Clinic | Andheri West, Mumbai',
                'seo_description' => 'Modern pain-free cosmetic dentistry, laser dental cleaning, and comprehensive family oral healthcare in Andheri West, Mumbai.',
                'view_count' => 97,
                'published_at' => now(),
                'is_active' => true,
            ]
        );
    }
}
