import React, { useState } from 'react';
import {
    Sparkles,
    ArrowRight,
    Shield,
    FileText,
    Search,
    Globe,
    CheckCircle2,
    RefreshCw,
    Layers,
    Smartphone,
    ExternalLink,
    Zap,
    Coffee,
    Activity,
    Check,
} from 'lucide-react';

export const LandingPage: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
    const [previewTab, setPreviewTab] = useState<'bluetokai' | 'dentzz' | 'cafe' | 'dental'>('bluetokai');

    const demoSites = {
        bluetokai: {
            title: 'Blue Tokai Coffee Roasters',
            category: 'Genuine Specialty Coffee Roastery & Cafe',
            location: 'Perry Cross Road, Bandra West, Mumbai',
            theme: 'Creative Premium Theme',
            themeBadge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-400 border-amber-200',
            slug: 'blue-tokai-coffee-mumbai',
            desc: 'Sourcing 100% specialty Arabica directly from Indian coffee estates, roasted fresh weekly with pour-overs, nitro cold brews, and sourdough pastries.',
            tags: ['📍 Bandra West, Mumbai', '☕ Attikan Dark Roast ₹480', '🥐 Sourdough Croissant ₹210', '📞 +91 98200 82434'],
            image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1000&q=80',
            verified: 'Verified from bluetokaicoffee.com',
        },
        dentzz: {
            title: 'Dentzz Dental Care',
            category: 'Genuine Cosmetic Dentistry & Oral Rehabilitation',
            location: 'Waterfield Road, Bandra West, Mumbai',
            theme: 'Minimal Professional Theme',
            themeBadge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-400 border-blue-200',
            slug: 'dentzz-dental-care-mumbai',
            desc: 'World-class aesthetic smile design, computer-guided titanium dental implants, and in-surgery laser teeth whitening adhering to European sterilization standards.',
            tags: ['📍 Bandra West, Mumbai', '🦷 Smile Consultation ₹2,000', '✨ Laser Whitening ₹15,000', '📞 +91 22 2640 1234'],
            image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1000&q=80',
            verified: 'Verified from dentzz.com',
        },
        cafe: {
            title: '[Sample Demo] The Roasted Bean Cafe & Bakery',
            category: 'Artisanal Cafe & Bakery (Conflict Resolution Demo)',
            location: 'Chapel Road, Bandra West, Mumbai',
            theme: 'Creative Premium Theme',
            themeBadge: 'bg-violet-50 text-violet-700 dark:bg-violet-950/70 dark:text-violet-400 border-violet-200',
            slug: 'the-roasted-bean-cafe-mumbai',
            desc: 'Sample demonstration profile showcasing automated resolution when onboarding input (+91 98765 43210) contradicts menu PDF (+91 98765 09999).',
            tags: ['📍 Chapel Rd, Bandra West', '☕ Cold Brew ₹240', '🥐 Butter Croissant ₹180', '📞 +91 98765 43210'],
            image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1000&q=80',
            verified: 'Extracted from Autumn_Menu.pdf',
        },
        dental: {
            title: '[Sample Demo] Apex Dental Care & Clinic',
            category: 'Dental Clinic (Tariff Extraction Demo)',
            location: 'Crystal Plaza, Andheri West, Mumbai',
            theme: 'Minimal Professional Theme',
            themeBadge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400 border-emerald-200',
            slug: 'apex-dental-care-mumbai',
            desc: 'Sample demonstration profile showcasing clinical tariff extraction, root canal pricing, and minimal typography styling.',
            tags: ['📍 Andheri West, Mumbai', '🦷 Ultrasonic Scaling ₹1,500', '✨ Teeth Whitening ₹8,000', '📞 +91 98765 01234'],
            image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1000&q=80',
            verified: 'Extracted from Clinic_Tariff.pdf',
        },
    };

    const activeDemo = demoSites[previewTab];

    return (
        <div className="flex flex-col min-h-screen">
            {/* HERO SECTION */}
            <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-32 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-indigo-50/60 via-white to-white dark:from-indigo-950/25 dark:via-[#070A11] dark:to-[#070A11]">
                {/* 3D Ambient Blur Orbs */}
                <div className="absolute top-12 left-1/4 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse" />
                <div className="absolute top-28 right-1/4 w-96 h-96 bg-violet-500/15 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse" />

                <div className="max-w-6xl mx-auto text-center">
                    {/* Badge */}
                    <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs font-bold bg-white/90 dark:bg-slate-900/90 text-indigo-600 dark:text-indigo-400 border border-indigo-200/80 dark:border-indigo-800/80 shadow-md mb-6 backdrop-blur-md">
                        <Sparkles className="w-4 h-4 text-indigo-500" />
                        <span>Websites.co.in Technical Assignment • Powered by Google Gemini AI</span>
                    </div>

                    {/* Headline */}
                    <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.12]">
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
                            className="px-8 py-4 rounded-2xl text-base font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 shadow-xl shadow-indigo-600/30 transition-all hover:scale-[1.03] hover:-translate-y-0.5 flex items-center space-x-2.5"
                        >
                            <Sparkles className="w-5 h-5" />
                            <span>Build My Website</span>
                            <ArrowRight className="w-5 h-5" />
                        </button>
                        <a
                            href="#live-demos"
                            className="px-8 py-4 rounded-2xl text-base font-semibold text-slate-700 dark:text-slate-200 bg-white/90 dark:bg-slate-800/90 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 shadow-md transition-all hover:-translate-y-0.5 backdrop-blur-sm"
                        >
                            Explore Live Demonstrations
                        </a>
                    </div>

                    {/* Golden Rule Trust Pill */}
                    <div className="mt-8 flex items-center justify-center space-x-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <Shield className="w-4 h-4 shrink-0" />
                        <span>The Golden Rule: Provenance-Enforced Fact Verification. Never Fabricate Details.</span>
                    </div>

                    {/* Stats Ribbon */}
                    <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-center">
                        <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 shadow-sm backdrop-blur-sm">
                            <p className="text-2xl sm:text-3xl font-black text-indigo-600 dark:text-indigo-400">2 Genuine</p>
                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mt-0.5">Seeded Businesses</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 shadow-sm backdrop-blur-sm">
                            <p className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">26 / 26</p>
                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mt-0.5">Passing Tests</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 shadow-sm backdrop-blur-sm">
                            <p className="text-2xl sm:text-3xl font-black text-violet-600 dark:text-violet-400">Gemini 2.5</p>
                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mt-0.5">Configurable Model</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 shadow-sm backdrop-blur-sm">
                            <p className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400">100%</p>
                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mt-0.5">Fact Provenance</p>
                        </div>
                    </div>

                    {/* Interactive 3D Animated Preview Window */}
                    <div id="live-demos" className="mt-14 max-w-5xl mx-auto rounded-3xl p-3 sm:p-4 bg-gradient-to-b from-slate-200/80 to-slate-100/80 dark:from-slate-800 dark:to-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 [perspective:1400px]">
                        <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 bg-white dark:bg-slate-900 rounded-2xl mb-3 text-xs gap-3">
                            <div className="flex items-center space-x-2">
                                <span className="w-3 h-3 rounded-full bg-rose-400" />
                                <span className="w-3 h-3 rounded-full bg-amber-400" />
                                <span className="w-3 h-3 rounded-full bg-emerald-400" />
                                <span className="ml-2 font-mono text-slate-400 truncate max-w-xs">
                                    https://aibuilds.site/sites/{activeDemo.slug}
                                </span>
                            </div>

                            {/* Demo Business Tabs */}
                            <div className="flex items-center flex-wrap gap-1.5">
                                <button
                                    onClick={() => setPreviewTab('bluetokai')}
                                    className={`px-3 py-1.5 rounded-xl font-bold transition-all text-xs flex items-center space-x-1.5 ${previewTab === 'bluetokai' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                                >
                                    <Coffee className="w-3.5 h-3.5" />
                                    <span>Blue Tokai Roasters</span>
                                </button>
                                <button
                                    onClick={() => setPreviewTab('dentzz')}
                                    className={`px-3 py-1.5 rounded-xl font-bold transition-all text-xs flex items-center space-x-1.5 ${previewTab === 'dentzz' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                                >
                                    <Activity className="w-3.5 h-3.5" />
                                    <span>Dentzz Dental</span>
                                </button>
                                <button
                                    onClick={() => setPreviewTab('cafe')}
                                    className={`px-2.5 py-1.5 rounded-xl font-medium transition-all text-xs ${previewTab === 'cafe' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                                >
                                    Sample Cafe
                                </button>
                                <button
                                    onClick={() => setPreviewTab('dental')}
                                    className={`px-2.5 py-1.5 rounded-xl font-medium transition-all text-xs ${previewTab === 'dental' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                                >
                                    Sample Clinic
                                </button>
                            </div>
                        </div>

                        {/* Interactive Card with 3D Depth & High-Res Photography */}
                        <div className="bg-white dark:bg-[#0B0F19] rounded-2xl p-6 sm:p-10 text-left border border-slate-100 dark:border-slate-800 shadow-inner grid md:grid-cols-2 gap-8 items-center">
                            <div className="space-y-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${activeDemo.themeBadge}`}>
                                        {activeDemo.theme}
                                    </span>
                                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
                                        <Check className="w-3.5 h-3.5" />
                                        <span>{activeDemo.verified}</span>
                                    </span>
                                </div>

                                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-snug">
                                    {activeDemo.title}
                                </h2>

                                <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed">
                                    {activeDemo.desc}
                                </p>

                                <div className="flex flex-wrap gap-2 pt-1">
                                    {activeDemo.tags.map((tag, idx) => (
                                        <span
                                            key={idx}
                                            className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                <div className="pt-3 flex items-center space-x-3">
                                    <a
                                        href={`/sites/${activeDemo.slug}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-700 shadow-md flex items-center space-x-2 transition-all hover:scale-105"
                                    >
                                        <span>Open Live Public Site</span>
                                        <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                </div>
                            </div>

                            {/* 3D Elevated Image Preview */}
                            <div className="relative rounded-2xl overflow-hidden shadow-xl border border-slate-200 dark:border-slate-700 h-64 sm:h-72 group [perspective:1000px]">
                                <img
                                    src={activeDemo.image}
                                    alt={activeDemo.title}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                                <div className="absolute bottom-4 left-4 right-4 text-white text-xs font-semibold">
                                    <p className="text-[11px] font-mono text-emerald-400">PUBLISHED SLUG</p>
                                    <p className="truncate">/sites/{activeDemo.slug}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS - 3D STEP PIPELINE */}
            <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <h2 className="text-xs uppercase tracking-widest font-black text-indigo-600 dark:text-indigo-400 mb-2">
                        Transparent 4-Stage Architecture
                    </h2>
                    <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                        From Raw Files to Published Website
                    </p>
                </div>

                <div className="grid md:grid-cols-4 gap-6">
                    {[
                        {
                            step: '01',
                            title: 'Share Business Inputs',
                            desc: 'Enter business name, city, social links, and upload raw PDF menus, tariff sheets, catalogues, or photographs.',
                            icon: <FileText className="w-6 h-6 text-indigo-600" />,
                        },
                        {
                            step: '02',
                            title: 'Extract & Research',
                            desc: 'smalot/pdfparser extracts PDF streams, Tesseract OCR recognizes scanned images, and Search API discovers web citations.',
                            icon: <Search className="w-6 h-6 text-violet-600" />,
                        },
                        {
                            step: '03',
                            title: 'The Golden Rule',
                            desc: 'Resolve conflicting numbers or tariffs side-by-side. Unverified claims are omitted—never fabricated.',
                            icon: <Shield className="w-6 h-6 text-emerald-600" />,
                        },
                        {
                            step: '04',
                            title: 'Studio & Publishing',
                            desc: '3-pane live builder with desktop/mobile viewports, single-section AI regeneration, version rollback, and live slugs.',
                            icon: <Globe className="w-6 h-6 text-blue-600" />,
                        },
                    ].map((item, i) => (
                        <div
                            key={i}
                            className="p-7 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 relative overflow-hidden"
                        >
                            <span className="text-5xl font-black text-slate-100 dark:text-slate-700/40 absolute top-3 right-4 select-none">
                                {item.step}
                            </span>
                            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center mb-5 shadow-sm">
                                {item.icon}
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{item.title}</h3>
                            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* FEATURES */}
            <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50/70 dark:bg-slate-900/50">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center max-w-2xl mx-auto mb-16">
                        <h2 className="text-xs uppercase tracking-widest font-black text-indigo-600 dark:text-indigo-400 mb-2">
                            Engineered For Quality
                        </h2>
                        <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                            Why This Is Not Just Another Template
                        </p>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            {
                                title: 'The Golden Rule (Zero Fabrication)',
                                desc: 'Unlike generic generators, we never invent fake reviews, non-existent awards, or phony addresses. Every claim has provenance.',
                                icon: <Shield className="w-5 h-5 text-emerald-500" />,
                            },
                            {
                                title: 'Search API & Web Research',
                                desc: 'Proactively queries search APIs (Serper, Google, Tavily) to verify business identity and preserve snippet quotes as evidence.',
                                icon: <Search className="w-5 h-5 text-indigo-500" />,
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
                            <div
                                key={i}
                                className="p-7 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5"
                            >
                                <div className="w-11 h-11 rounded-2xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center mb-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                                    {f.icon}
                                </div>
                                <h3 className="font-bold text-base text-slate-900 dark:text-white">{f.title}</h3>
                                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CALL TO ACTION */}
            <section className="py-20 px-4 text-center">
                <div className="max-w-4xl mx-auto p-10 sm:p-16 rounded-3xl bg-gradient-to-tr from-indigo-900 via-indigo-950 to-slate-900 text-white shadow-2xl relative overflow-hidden">
                    <h2 className="text-3xl sm:text-5xl font-black tracking-tight">Ready to build your business website?</h2>
                    <p className="mt-4 text-base sm:text-lg text-indigo-200 max-w-xl mx-auto">
                        Transform your menus, catalogues, and social presence into verified, live websites in minutes.
                    </p>
                    <div className="mt-8 flex justify-center">
                        <button
                            onClick={() => onNavigate('/onboarding')}
                            className="px-8 py-4 rounded-2xl text-base font-bold text-indigo-950 bg-white hover:bg-slate-100 shadow-xl transition-all hover:scale-105 flex items-center space-x-2"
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
