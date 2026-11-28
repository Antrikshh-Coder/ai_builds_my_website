export interface User {
    id: number;
    name: string;
    email: string;
    created_at?: string;
}

export interface BusinessSource {
    id: number;
    business_id: number;
    source_type: 'instagram' | 'facebook' | 'linkedin' | 'youtube' | 'google_business' | 'website' | 'other';
    url: string;
    is_accessible: boolean;
    scrape_status: 'pending' | 'completed' | 'blocked' | 'failed';
    notes?: string;
    crawled_at?: string;
}

export interface UploadedFileRecord {
    id: number;
    business_id: number;
    original_name: string;
    file_path: string;
    file_type: 'pdf' | 'image' | 'price_list' | 'catalogue' | 'logo' | 'photo';
    mime_type: string;
    file_size: number;
    processing_status: 'pending' | 'processing' | 'completed' | 'failed';
    error_message?: string;
    created_at?: string;
}

export interface VerificationItem {
    id: number;
    business_id: number;
    field_key: string;
    field_label: string;
    extracted_value?: string;
    source_type: string;
    source_reference?: string;
    verification_status: 'verified' | 'needs_confirmation' | 'conflicting' | 'missing' | 'unavailable';
    confidence_score?: number;
    conflicting_values?: Array<{
        value: string;
        sources: string[];
        source_types?: string[];
    }>;
    user_confirmed_value?: string;
    is_confirmed: boolean;
    notes?: string;
}

export interface WebsiteSection {
    id: number;
    website_id: number;
    section_type: 'hero' | 'about' | 'services' | 'products' | 'why_us' | 'gallery' | 'testimonials' | 'faq' | 'contact' | 'location' | 'footer';
    order_index: number;
    content: Record<string, any>;
    is_visible: boolean;
}

export interface WebsiteVersion {
    id: number;
    website_id: number;
    version_number: number;
    snapshot: Record<string, any>;
    change_summary?: string;
    created_at?: string;
}

export interface PublishedWebsite {
    id: number;
    website_id: number;
    business_id: number;
    slug: string;
    published_version_id?: number;
    content_snapshot: Record<string, any>;
    seo_title?: string;
    seo_description?: string;
    view_count: number;
    published_at?: string;
    is_active: boolean;
}

export interface Website {
    id: number;
    business_id: number;
    user_id: number;
    title: string;
    theme: 'modern_business' | 'minimal_professional' | 'creative_premium';
    color_scheme?: {
        primary?: string;
        secondary?: string;
        accent?: string;
        background?: string;
        surface?: string;
        text?: string;
    };
    typography?: string;
    custom_css?: string;
    generation_method?: 'gemini_api' | 'deterministic_fallback';
    model_used?: string;
    is_published: boolean;
    sections?: WebsiteSection[];
    versions?: WebsiteVersion[];
    published_website?: PublishedWebsite;
    business?: Business;
}

export interface Business {
    id: number;
    user_id: number;
    name: string;
    category?: string;
    city?: string;
    country?: string;
    description?: string;
    phone?: string;
    email?: string;
    address?: string;
    opening_hours?: Record<string, string>;
    status: 'onboarding' | 'processing' | 'verifying' | 'verified' | 'generated' | 'published';
    sources?: BusinessSource[];
    uploaded_files?: UploadedFileRecord[];
    verification_items?: VerificationItem[];
    websites?: Website[];
    published_website?: PublishedWebsite;
    created_at?: string;
}

export interface ProcessingStage {
    id: number;
    name: string;
    status: 'pending' | 'in_progress' | 'completed' | 'attention_needed';
    description: string;
}
