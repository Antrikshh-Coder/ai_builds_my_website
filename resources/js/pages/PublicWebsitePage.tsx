import React, { useEffect, useState } from 'react';
import { websiteApi } from '../services/api';
import { ThemeRenderer } from '../website-renderer/ThemeRenderer';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { Sparkles, Globe, AlertCircle } from 'lucide-react';

export const PublicWebsitePage: React.FC<{ slug: string }> = ({ slug }) => {
    const [siteData, setSiteData] = useState<any>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchSite = async () => {
            try {
                const res = await websiteApi.getPublicSite(slug);
                setSiteData(res.data.site);
                if (res.data.site.seo_title) {
                    document.title = res.data.site.seo_title;
                }
            } catch (err: any) {
                setError(err.response?.data?.message || 'This website is currently private or does not exist.');
            } finally {
                setLoading(false);
            }
        };

        fetchSite();
    }, [slug]);

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-20 w-full">
                <LoadingSkeleton count={6} />
            </div>
        );
    }

    if (error || !siteData) {
        return (
            <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-[#0B0F19]">
                <div className="max-w-md w-full text-center p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
                    <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Website Unavailable</h2>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{error || 'Website not found.'}</p>
                    <a
                        href="/"
                        className="mt-6 inline-block px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all"
                    >
                        Go to Homepage
                    </a>
                </div>
            </div>
        );
    }

    const { website, sections } = siteData.content;

    return (
        <div className="min-h-screen flex flex-col justify-between">
            <ThemeRenderer
                theme={website.theme || 'modern_business'}
                sections={sections || []}
                customCss={website.custom_css}
            />

            {/* Subtle Platform Attribution Floating Pill */}
            <div className="fixed bottom-4 right-4 z-40 pointer-events-auto">
                <a
                    href="/"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 shadow-lg backdrop-blur-md hover:scale-105 transition-transform"
                >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Built with AI Builds My Website</span>
                </a>
            </div>
        </div>
    );
};
