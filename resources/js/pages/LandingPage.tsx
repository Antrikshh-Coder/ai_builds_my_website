import React, { useState } from 'react';
import {
    Sparkles,
    Shield,
    FileText,
    Globe,
    CheckCircle2,
    ArrowRight,
    Smartphone,
    Layers,
    Search,
    RefreshCw,
    ExternalLink,
    ChevronDown,
} from 'lucide-react';

export const LandingPage: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
    const [previewTab, setPreviewTab] = useState<'cafe' | 'dental'>('cafe');

    return (
        <div className="flex flex-col min-h-screen">
            {/* HERO SECTION */}
            <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-32 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-indigo-50/50 via-white to-white dark:from-indigo-950/20 dark:via-[#0B0F19] dark:to-[#0B0F19]">
                <div className="max-w-5xl mx-auto text-center">
                    {/* Badge */}
                    <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60 shadow-sm mb-6 animate-in fade-in slide-in-from-top-2 duration-300">
                        <Sparkles className="w-4 h-4 text-indigo-500" />
                        <span>Websites.co.in Technical Assignment • Powered by Gemini AI</span>
                    </div>

                    {/* Headline */}
                    <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
                        Your Business Deserves a Website.{' '}
                        <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 bg-clip-text text-transparent">
                            AI Builds It For You.
                        </span>
                    </h1>

                    {/* Subheading */}
                    <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
                        Share your business details, documents, and social links. Let AI transform your information into a professional website ready to publish.
                    </p>

                    {/* Action CTAs */}
                    <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                        <button
                            onClick={() => onNavigate('/onboarding')}
                            className="px-8 py-4 rounded-xl text-base font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-600/30 transition-all hover:scale-[1.03] flex items-center space-x-2.5"
                        >
                            <Sparkles className="w-5 h-5" />
                            <span>Build My Website</span>
                            <ArrowRight className="w-5 h-5" />
                        </button>
                        <a
                            href="#how-it-works"
                            className="px-8 py-4 rounded-xl text-base font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 shadow-sm transition-all"
                        >
                            See How It Works
                        </a>
                    </div>

                    {/* Golden Rule Trust Pill */}
                    <div className="mt-8 flex items-center justify-center space-x-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <Shield className="w-4 h-4 shrink-0" />
                        <span>The Golden Rule: We NEVER fabricate addresses, phones, prices, or reviews.</span>
                    </div>

                    {/* Interactive Animated Preview Window */}
                    <div className="mt-14 max-w-4xl mx-auto rounded-2xl p-2 sm:p-3 bg-gradient-to-b from-slate-200 to-slate-100 dark:from-slate-800 dark:to-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between px-4 py-2.5 bg-white dark:bg-slate-900 rounded-xl mb-2 text-xs">
                            <div className="flex items-center space-x-2">
                                <span className="w-3 h-3 rounded-full bg-rose-400" />
                                <span className="w-3 h-3 rounded-full bg-amber-400" />
                                <span className="w-3 h-3 rounded-full bg-emerald-400" />
                                <span className="ml-2 font-mono text-slate-400">https://aibuilds.site/sites/{previewTab === 'cafe' ? 'the-roasted-bean-cafe-mumbai' : 'apex-dental-wellness-mumbai'}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <button
                                    onClick={() => setPreviewTab('cafe')}
                                    className={`px-3 py-1 rounded-lg font-semibold transition-colors ${previewTab === 'cafe' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                                >
                                    Artisan Cafe Demo
                                </button>
                                <button
                                    onClick={() => setPreviewTab('dental')}
                                    className={`px-3 py-1 rounded-lg font-semibold transition-colors ${previewTab === 'dental' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                                >
                                    Dental Clinic Demo
                                </button>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-[#0B0F19] rounded-xl p-8 sm:p-12 text-left border border-slate-100 dark:border-slate-800">
                            {previewTab === 'cafe' ? (
                                <div className="space-y-6">
                                    <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-400">
                                        Creative Premium Theme
                                    </div>
                                    <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                                        The Roasted Bean Cafe & Bakery
                                    </h2>
                                    <p className="text-slate-600 dark:text-slate-300 max-w-xl text-sm sm:text-base">
                                        Specialty single-origin pour-overs, organic sourdough pastries, and a warm community atmosphere in Bandra West, Mumbai.
                                    </p>
                                    <div className="flex flex-wrap gap-3 pt-2">
                                        <span className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium">📍 Chapel Rd, Bandra West</span>
                                        <span className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium">☕ Cold Brew ₹240</span>
                                        <span className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium">🥐 Sourdough Croissant ₹180</span>
                                        <span className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium">📞 +91 98765 43210</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                                        Minimal Professional Theme
                                    </div>
                                    <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                                        Apex Dental & Wellness Care
                                    </h2>
                                    <p className="text-slate-600 dark:text-slate-300 max-w-xl text-sm sm:text-base">
                                        Modern pain-free cosmetic dentistry, laser dental cleaning, and family oral health care by verified dental specialists.
                                    </p>
                                    <div className="flex flex-wrap gap-3 pt-2">
                                        <span className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium">📍 Andheri West, Mumbai</span>
                                        <span className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium">🦷 Ultrasonic Scaling ₹1,500</span>
                                        <span className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium">✨ Teeth Whitening ₹8,000</span>
                                        <span className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium">📞 +91 98765 01234</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <h2 className="text-xs uppercase tracking-widest font-bold text-indigo-600 dark:text-indigo-400 mb-2">Simple 4-Step Process</h2>
                    <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">From Raw Files to Published Website</p>
                </div>

                <div className="grid md:grid-cols-4 gap-8">
                    {[
                        {
                            step: '01',
                            title: 'Share Your Details',
                            desc: 'Enter business name and upload any PDF menus, price lists, photos, or social media profile links.',
                            icon: <FileText className="w-6 h-6 text-indigo-600" />,
                        },
                        {
                            step: '02',
                            title: 'AI Source Processing',
                            desc: 'Our engine extracts text from PDFs, runs OCR on menus, and crawls public metadata safely.',
                            icon: <Search className="w-6 h-6 text-violet-600" />,
                        },
                        {
                            step: '03',
                            title: 'Fact Verification',
                            desc: 'Review extracted claims. If sources conflict (e.g. two phones), you choose the correct one.',
                            icon: <Shield className="w-6 h-6 text-emerald-600" />,
                        },
                        {
                            step: '04',
                            title: 'Studio & Publishing',
                            desc: 'Generate website sections, customize in the 3-pane editor, regenerate sections with AI, and publish to a public URL.',
                            icon: <Globe className="w-6 h-6 text-blue-600" />,
                        },
                    ].map((item, i) => (
                        <div key={i} className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-sm relative">
                            <span className="text-4xl font-black text-slate-100 dark:text-slate-700/50 absolute top-4 right-4">{item.step}</span>
                            <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center mb-5">
                                {item.icon}
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{item.title}</h3>
                            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* FEATURES */}
            <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-900/40">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center max-w-2xl mx-auto mb-16">
                        <h2 className="text-xs uppercase tracking-widest font-bold text-indigo-600 dark:text-indigo-400 mb-2">Engineered For Quality</h2>
                        <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">Why This Is Not Just Another Template</p>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[
                            {
                                title: 'The Golden Rule (Zero Fabrication)',
                                desc: 'Unlike generic generators, we never invent fake reviews, non-existent awards, or phony addresses. Every claim has provenance.',
                                icon: <Shield className="w-5 h-5 text-emerald-500" />,
                            },
                            {
                                title: 'PDF & OCR Text Extraction',
                                desc: 'Upload scanned price lists or PDF brochures. Our backend extracts genuine prices, service names, and contact items.',
                                icon: <FileText className="w-5 h-5 text-indigo-500" />,
                            },
                            {
                                title: 'Per-Section AI Regeneration',
                                desc: 'Regenerate individual sections with custom natural-language prompts without overwriting the rest of your site.',
                                icon: <RefreshCw className="w-5 h-5 text-violet-500" />,
                            },
                            {
                                title: 'Desktop & Mobile Live Preview',
                                desc: 'Toggle instantly between desktop canvas and mobile simulator viewports in the 3-pane visual builder.',
                                icon: <Smartphone className="w-5 h-5 text-amber-500" />,
                            },
                            {
                                title: 'Three Unique Design Styles',
                                desc: 'Adapts automatically to business type: Modern Business, Minimal Professional, and Creative Premium.',
                                icon: <Layers className="w-5 h-5 text-blue-500" />,
                            },
                            {
                                title: 'Instant Public Publishing',
                                desc: 'Publish to public URLs like /sites/your-business with immutable snapshots, rollback history, and SEO optimization.',
                                icon: <Globe className="w-5 h-5 text-teal-500" />,
                            },
                        ].map((f, i) => (
                            <div key={i} className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center mb-4">
                                    {f.icon}
                                </div>
                                <h3 className="font-bold text-base text-slate-900 dark:text-white">{f.title}</h3>
                                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CALL TO ACTION */}
            <section className="py-20 px-4 text-center">
                <div className="max-w-4xl mx-auto p-10 sm:p-16 rounded-3xl bg-gradient-to-tr from-indigo-900 via-indigo-950 to-slate-900 text-white shadow-2xl relative overflow-hidden">
                    <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">Ready to build your business website?</h2>
                    <p className="mt-4 text-base sm:text-lg text-indigo-200 max-w-xl mx-auto">
                        Join small business owners transforming their documents and social presence into verified, live websites in minutes.
                    </p>
                    <div className="mt-8 flex justify-center">
                        <button
                            onClick={() => onNavigate('/onboarding')}
                            className="px-8 py-4 rounded-xl text-base font-bold text-indigo-950 bg-white hover:bg-slate-100 shadow-lg transition-all hover:scale-105 flex items-center space-x-2"
                        >
                            <span>Start Building Now</span>
                            <ArrowRight className="w-5 h-5 text-indigo-600" />
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
};
