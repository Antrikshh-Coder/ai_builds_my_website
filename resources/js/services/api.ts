import axios from 'axios';
import {
    Business,
    BusinessSource,
    ProcessingStage,
    PublishedWebsite,
    User,
    VerificationItem,
    Website,
    WebsiteSection,
    WebsiteVersion,
} from '../types';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 && !window.location.pathname.startsWith('/sites/')) {
            localStorage.removeItem('auth_token');
            if (window.location.pathname !== '/auth' && window.location.pathname !== '/') {
                window.location.href = '/auth';
            }
        }
        return Promise.reject(error);
    }
);

export const authApi = {
    register: (data: { name: string; email: string; password: string }) =>
        api.post<{ message: string; user: User; token: string }>('/register', data),
    login: (data: { email: string; password: string }) =>
        api.post<{ message: string; user: User; token: string }>('/login', data),
    logout: () => api.post('/logout'),
    getUser: () => api.get<{ user: User }>('/user'),
};

export const businessApi = {
    getAll: () => api.get<{ businesses: Business[] }>('/businesses'),
    get: (id: number) => api.get<{ business: Business }>(`/businesses/${id}`),
    create: (data: Partial<Business>) => api.post<{ message: string; business: Business }>('/businesses', data),
    update: (id: number, data: Partial<Business>) => api.put<{ message: string; business: Business }>(`/businesses/${id}`, data),
    delete: (id: number) => api.delete(`/businesses/${id}`),
    addSource: (businessId: number, data: { source_type: string; url: string }) =>
        api.post<{ message: string; source: BusinessSource }>(`/businesses/${businessId}/sources`, data),
    deleteSource: (sourceId: number) => api.delete(`/sources/${sourceId}`),
    uploadFiles: (businessId: number, formData: FormData) =>
        api.post<{ message: string; uploaded_files: any[] }>(`/businesses/${businessId}/upload`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
    process: (businessId: number) =>
        api.post<{ message: string; status: string; verification_items: VerificationItem[] }>(`/businesses/${businessId}/process`),
    getProcessingStatus: (businessId: number) =>
        api.get<{
            business_status: string;
            stages: ProcessingStage[];
            conflicts_count: number;
            verification_count: number;
            verified_count: number;
        }>(`/businesses/${businessId}/processing-status`),
};

export const verificationApi = {
    get: (businessId: number) =>
        api.get<{
            business_id: number;
            verification_items: VerificationItem[];
            has_conflicts: boolean;
            all_confirmed: boolean;
        }>(`/businesses/${businessId}/verification`),
    confirmItem: (itemId: number, data: { confirmed_value: string; notes?: string }) =>
        api.put<{ message: string; verification_item: VerificationItem }>(`/verification/${itemId}`, data),
    confirmAll: (businessId: number) =>
        api.post<{ message: string; status: string }>(`/businesses/${businessId}/confirm-information`),
};

export const websiteApi = {
    generate: (businessId: number) =>
        api.post<{ message: string; website: Website }>(`/businesses/${businessId}/generate`),
    get: (websiteId: number) => api.get<{ website: Website }>(`/websites/${websiteId}`),
    update: (websiteId: number, data: Partial<Website>) =>
        api.put<{ message: string; website: Website }>(`/websites/${websiteId}`, data),
    updateSection: (websiteId: number, sectionId: number, data: { content?: any; order_index?: number; is_visible?: boolean }) =>
        api.put<{ message: string; section: WebsiteSection }>(`/websites/${websiteId}/sections/${sectionId}`, data),
    regenerateSection: (websiteId: number, sectionId: number, prompt: string) =>
        api.post<{
            message: string;
            section_id: number;
            current_content: any;
            proposed_content: any;
        }>(`/websites/${websiteId}/sections/${sectionId}/regenerate`, { prompt }),
    applyRegeneration: (websiteId: number, sectionId: number, content: any, summary?: string) =>
        api.post<{ message: string; section: WebsiteSection }>(`/websites/${websiteId}/sections/${sectionId}/apply-regeneration`, {
            content,
            summary,
        }),
    addSection: (websiteId: number, data: { section_type: string; content: any }) =>
        api.post<{ message: string; section: WebsiteSection }>(`/websites/${websiteId}/sections`, data),
    deleteSection: (websiteId: number, sectionId: number) =>
        api.delete(`/websites/${websiteId}/sections/${sectionId}`),
    getVersions: (websiteId: number) => api.get<{ versions: WebsiteVersion[] }>(`/websites/${websiteId}/versions`),
    restoreVersion: (websiteId: number, versionId: number) =>
        api.post<{ message: string; website: Website }>(`/websites/${websiteId}/restore/${versionId}`),
    publish: (websiteId: number, customSlug?: string) =>
        api.post<{ message: string; published_website: PublishedWebsite; public_url: string }>(`/websites/${websiteId}/publish`, {
            custom_slug: customSlug,
        }),
    unpublish: (websiteId: number) =>
        api.post<{ message: string; published_website: PublishedWebsite }>(`/websites/${websiteId}/unpublish`),
    getPublicSite: (slug: string) =>
        api.get<{
            site: {
                slug: string;
                seo_title: string;
                seo_description: string;
                published_at: string;
                content: {
                    website: Partial<Website>;
                    business: Partial<Business>;
                    sections: WebsiteSection[];
                };
                views: number;
            };
        }>(`/public-sites/${slug}`),
};

export default api;
