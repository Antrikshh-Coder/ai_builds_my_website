import React, { useEffect, useState } from 'react';
import { Business } from '../types';
import { businessApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import {
    Sparkles,
    PlusCircle,
    Globe,
    FileCheck,
    AlertTriangle,
    Clock,
    ArrowRight,
    ExternalLink,
    Building2,
    Eye,
} from 'lucide-react';

export const DashboardPage: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
    const [businesses, setBusinesses] = useState<Business[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const { showToast } = useToast();

    useEffect(() => {
        const load = async () => {
            try {
                const res = await businessApi.getAll();
                setBusinesses(res.data.businesses);
            } catch (err: any) {
                showToast('Failed to load businesses.', 'error');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const totalSites = businesses.length;
    const publishedSites = businesses.filter((b) => b.published_website?.is_active).length;
    const draftSites = totalSites - publishedSites;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Your Businesses & Websites</h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Manage your business profiles, verification status, and live published websites.
                    </p>
                </div>
                <button
                    onClick={() => onNavigate('/onboarding')}
                    className="px-5 py-2.5 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/25 transition-all hover:scale-[1.02] flex items-center space-x-2 text-sm self-start sm:self-auto"
                >
                    <PlusCircle className="w-4 h-4" />
                    <span>Create New Website</span>
                </button>
            </div>

            {/* Metrics Cards */}
            <div className="grid sm:grid-cols-3 gap-6 mb-10">
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                    <p className="text-xs uppercase font-semibold text-slate-400">Total Projects</p>
                    <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">{totalSites}</p>
                </div>
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                    <p className="text-xs uppercase font-semibold text-emerald-500">Published Websites</p>
                    <p className="mt-2 text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{publishedSites}</p>
                </div>
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                    <p className="text-xs uppercase font-semibold text-amber-500">Drafts / In Progress</p>
                    <p className="mt-2 text-3xl font-extrabold text-amber-600 dark:text-amber-400">{draftSites}</p>
                </div>
            </div>

            {/* Projects List */}
            {loading ? (
                <LoadingSkeleton count={3} />
            ) : businesses.length === 0 ? (
                <div className="text-center py-16 px-4 bg-white dark:bg-slate-800 border border-dashed border-slate-200 dark:border-slate-700 rounded-3xl">
                    <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-4">
                        <Building2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">No websites created yet</h3>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                        Provide your business details, documents, and social links to generate your first professional website.
                    </p>
                    <button
                        onClick={() => onNavigate('/onboarding')}
                        className="mt-6 px-6 py-3 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/30 transition-all text-sm inline-flex items-center space-x-2"
                    >
                        <PlusCircle className="w-4 h-4" />
                        <span>Build First Website</span>
                    </button>
                </div>
            ) : (
                <div className="grid gap-6">
                    {businesses.map((business) => {
                        const website = business.websites?.[0];
                        const published = business.published_website;

                        const statusBadge = {
                            onboarding: <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">Onboarding</span>,
                            processing: <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">Processing</span>,
                            verifying: <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">Verification Needed</span>,
                            verified: <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">Ready to Generate</span>,
                            generated: <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">Generated (Draft)</span>,
                            published: <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">Published Live</span>,
                        }[business.status] || null;

                        return (
                            <div
                                key={business.id}
                                className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
                            >
                                <div className="space-y-2">
                                    <div className="flex items-center space-x-3">
                                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{business.name}</h2>
                                        {statusBadge}
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {business.category || 'General Business'} • {business.city ? `${business.city}, ` : ''}{business.country}
                                    </p>
                                    {published?.is_active && (
                                        <a
                                            href={`/sites/${published.slug}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                                        >
                                            <Globe className="w-3.5 h-3.5" />
                                            <span>https://aibuilds.site/sites/{published.slug}</span>
                                            <ExternalLink className="w-3 h-3" />
                                        </a>
                                    )}
                                </div>

                                <div className="flex items-center space-x-3 w-full md:w-auto">
                                    {business.status === 'onboarding' || business.status === 'processing' ? (
                                        <button
                                            onClick={() => onNavigate(`/businesses/${business.id}/processing`)}
                                            className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-all flex items-center space-x-1.5"
                                        >
                                            <span>Continue Processing</span>
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </button>
                                    ) : business.status === 'verifying' ? (
                                        <button
                                            onClick={() => onNavigate(`/businesses/${business.id}/verification`)}
                                            className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 text-white hover:bg-amber-700 transition-all flex items-center space-x-1.5"
                                        >
                                            <span>Review Verification</span>
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </button>
                                    ) : website ? (
                                        <>
                                            <button
                                                onClick={() => onNavigate(`/websites/${website.id}/builder`)}
                                                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-all flex items-center space-x-1.5"
                                            >
                                                <Sparkles className="w-3.5 h-3.5" />
                                                <span>Open in Studio</span>
                                            </button>
                                            {published?.is_active && (
                                                <button
                                                    onClick={() => onNavigate(`/sites/${published.slug}`)}
                                                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 transition-all flex items-center space-x-1.5"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                    <span>View Live</span>
                                                </button>
                                            )}
                                        </>
                                    ) : (
                                        <button
                                            onClick={() => onNavigate(`/businesses/${business.id}/verification`)}
                                            className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-all"
                                        >
                                            Generate Website
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
