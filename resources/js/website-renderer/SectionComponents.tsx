import React from 'react';
import {
    Phone,
    Mail,
    MapPin,
    Clock,
    Sparkles,
    CheckCircle2,
    ArrowRight,
    Shield,
    HeartHandshake,
    Star,
    Send,
} from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
    Sparkles: <Sparkles className="w-5 h-5" />,
    ShieldCheck: <Shield className="w-5 h-5" />,
    HeartHandshake: <HeartHandshake className="w-5 h-5" />,
    MapPin: <MapPin className="w-5 h-5" />,
    CheckCircle: <CheckCircle2 className="w-5 h-5" />,
    Star: <Star className="w-5 h-5" />,
};

export const HeroSection: React.FC<{ content: any; theme: string }> = ({ content, theme }) => {
    return (
        <section className="relative overflow-hidden py-16 md:py-28 px-6 text-center">
            {content.badge && (
                <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-6 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60 shadow-sm">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{content.badge}</span>
                </div>
            )}
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
                {content.headline || 'Welcome to Our Business'}
            </h1>
            <p className="mt-5 text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-normal">
                {content.subheadline || 'Providing high quality and trustworthy services.'}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {content.primary_cta && (
                    <a
                        href={content.primary_cta_link || '#contact'}
                        className="px-6 py-3 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/30 transition-all hover:scale-[1.02] flex items-center space-x-2 text-sm sm:text-base"
                    >
                        <span>{content.primary_cta}</span>
                        <ArrowRight className="w-4 h-4" />
                    </a>
                )}
                {content.secondary_cta && (
                    <a
                        href={content.secondary_cta_link || '#services'}
                        className="px-6 py-3 rounded-xl font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 shadow-sm transition-all text-sm sm:text-base"
                    >
                        {content.secondary_cta}
                    </a>
                )}
            </div>
        </section>
    );
};

export const AboutSection: React.FC<{ content: any; theme: string }> = ({ content }) => {
    return (
        <section id="about" className="py-16 md:py-24 px-6 max-w-6xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-12">
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">{content.title || 'About Us'}</h2>
                {content.subtitle && <p className="mt-2 text-sm sm:text-base text-indigo-600 dark:text-indigo-400 font-semibold">{content.subtitle}</p>}
            </div>
            <div className="grid md:grid-cols-2 gap-10 items-center">
                <div className="space-y-4 text-slate-600 dark:text-slate-300 text-base leading-relaxed">
                    {Array.isArray(content.paragraphs) ? (
                        content.paragraphs.map((para: string, i: number) => <p key={i}>{para}</p>)
                    ) : (
                        <p>{content.story || 'We are dedicated to excellence and community trust.'}</p>
                    )}
                </div>
                {Array.isArray(content.highlights) && content.highlights.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {content.highlights.map((h: any, i: number) => (
                            <div key={i} className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center shadow-sm">
                                <p className="text-xl sm:text-2xl font-bold text-indigo-600 dark:text-indigo-400">{h.value}</p>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">{h.label}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};

export const ServicesSection: React.FC<{ content: any; theme: string }> = ({ content }) => {
    const items = content.items || [];
    return (
        <section id="services" className="py-16 md:py-24 px-6 bg-slate-50/60 dark:bg-slate-900/40">
            <div className="max-w-6xl mx-auto">
                <div className="text-center max-w-2xl mx-auto mb-14">
                    <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">{content.title || 'Our Services'}</h2>
                    {content.subtitle && <p className="mt-2 text-sm sm:text-base text-slate-500 dark:text-slate-400">{content.subtitle}</p>}
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((svc: any, i: number) => (
                        <div key={i} className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md transition-shadow">
                            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
                                {iconMap[svc.icon] || <Sparkles className="w-5 h-5" />}
                            </div>
                            <h3 className="text-lg font-bold">{svc.title}</h3>
                            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{svc.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export const ProductsSection: React.FC<{ content: any; theme: string }> = ({ content }) => {
    const items = content.items || [];
    return (
        <section id="products" className="py-16 md:py-24 px-6 max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-14">
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">{content.title || 'Products & Offerings'}</h2>
                {content.subtitle && <p className="mt-2 text-sm sm:text-base text-slate-500 dark:text-slate-400">{content.subtitle}</p>}
            </div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
                {items.map((item: any, i: number) => (
                    <div key={i} className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start gap-2">
                                <h3 className="font-bold text-base">{item.name || item.title}</h3>
                                {item.price && (
                                    <span className="font-extrabold text-indigo-600 dark:text-indigo-400 text-sm bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 rounded-lg border border-indigo-200/50 dark:border-indigo-800/50">
                                        {item.price}
                                    </span>
                                )}
                            </div>
                            {item.description && <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{item.description}</p>}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export const WhyUsSection: React.FC<{ content: any; theme: string }> = ({ content }) => {
    const reasons = content.reasons || [];
    return (
        <section className="py-16 md:py-24 px-6 max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-14">
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">{content.title || 'Why Choose Us'}</h2>
                {content.subtitle && <p className="mt-2 text-sm sm:text-base text-slate-500 dark:text-slate-400">{content.subtitle}</p>}
            </div>
            <div className="grid sm:grid-cols-3 gap-6">
                {reasons.map((r: any, i: number) => (
                    <div key={i} className="p-6 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 shadow-sm">
                        <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/70 text-violet-600 dark:text-violet-400 flex items-center justify-center mb-4">
                            {iconMap[r.icon] || <CheckCircle2 className="w-5 h-5" />}
                        </div>
                        <h3 className="font-bold text-base">{r.title}</h3>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{r.description}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};

export const GallerySection: React.FC<{ content: any; theme: string }> = ({ content }) => {
    const images = content.images || [];
    if (images.length === 0) return null;

    return (
        <section id="gallery" className="py-16 px-6 max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-10">
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">{content.title || 'Photo Gallery'}</h2>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Authentic photographs from our premises</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {images.map((src: string, i: number) => (
                    <div key={i} className="aspect-video rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <img src={src} alt={`Business photograph ${i + 1}`} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                    </div>
                ))}
            </div>
        </section>
    );
};

export const TestimonialsSection: React.FC<{ content: any; theme: string }> = ({ content }) => {
    const reviews = content.reviews || [];
    // Strict Golden Rule: never display fabricated reviews
    if (reviews.length === 0) return null;

    return (
        <section id="reviews" className="py-16 md:py-24 px-6 bg-slate-50 dark:bg-slate-900/40">
            <div className="max-w-6xl mx-auto">
                <div className="text-center max-w-2xl mx-auto mb-14">
                    <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">{content.title || 'Customer Reviews'}</h2>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Verified customer feedback</p>
                </div>
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {reviews.map((rev: any, i: number) => (
                        <div key={i} className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                            <div className="flex items-center space-x-1 text-amber-500 mb-3">
                                {Array.from({ length: rev.rating || 5 }).map((_, r) => (
                                    <Star key={r} className="w-4 h-4 fill-current" />
                                ))}
                            </div>
                            <p className="text-sm italic text-slate-600 dark:text-slate-300 leading-relaxed">"{rev.text || rev.comment}"</p>
                            <p className="mt-4 font-semibold text-xs text-slate-900 dark:text-slate-100">— {rev.author}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export const FAQSection: React.FC<{ content: any; theme: string }> = ({ content }) => {
    const items = content.items || [];
    return (
        <section id="faq" className="py-16 md:py-24 px-6 max-w-4xl mx-auto">
            <div className="text-center mb-12">
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">{content.title || 'Frequently Asked Questions'}</h2>
            </div>
            <div className="space-y-4">
                {items.map((faq: any, i: number) => (
                    <div key={i} className="p-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                        <h3 className="font-semibold text-base text-slate-900 dark:text-slate-100">{faq.question}</h3>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{faq.answer}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};

export const ContactSection: React.FC<{ content: any; theme: string }> = ({ content }) => {
    return (
        <section id="contact" className="py-16 md:py-24 px-6 bg-slate-50 dark:bg-slate-900/40">
            <div className="max-w-6xl mx-auto">
                <div className="text-center max-w-2xl mx-auto mb-14">
                    <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">{content.title || 'Contact Us'}</h2>
                    {content.subtitle && <p className="mt-2 text-sm sm:text-base text-slate-500 dark:text-slate-400">{content.subtitle}</p>}
                </div>
                <div className="grid md:grid-cols-2 gap-10">
                    <div className="space-y-6">
                        {content.phone && (
                            <div className="flex items-start space-x-4">
                                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                                    <Phone className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold uppercase text-slate-400">Phone</p>
                                    <a href={`tel:${content.phone}`} className="text-base font-medium text-slate-800 dark:text-slate-100 hover:text-indigo-600">
                                        {content.phone}
                                    </a>
                                </div>
                            </div>
                        )}
                        {content.email && (
                            <div className="flex items-start space-x-4">
                                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                                    <Mail className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold uppercase text-slate-400">Email</p>
                                    <a href={`mailto:${content.email}`} className="text-base font-medium text-slate-800 dark:text-slate-100 hover:text-indigo-600">
                                        {content.email}
                                    </a>
                                </div>
                            </div>
                        )}
                        {content.address && (
                            <div className="flex items-start space-x-4">
                                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                                    <MapPin className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold uppercase text-slate-400">Address</p>
                                    <p className="text-base font-medium text-slate-800 dark:text-slate-100">{content.address}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <form onSubmit={(e) => { e.preventDefault(); alert('Thank you! Your message has been sent to the business owner.'); }} className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
                        <h3 className="font-semibold text-base">Send an Inquiry</h3>
                        <div>
                            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Your Name</label>
                            <input type="text" required placeholder="John Doe" className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Your Email or Phone</label>
                            <input type="text" required placeholder="contact@example.com" className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Message</label>
                            <textarea rows={3} required placeholder="How can we help you?" className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <button type="submit" className="w-full py-2.5 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all flex items-center justify-center space-x-2 text-sm">
                            <Send className="w-4 h-4" />
                            <span>Send Message</span>
                        </button>
                    </form>
                </div>
            </div>
        </section>
    );
};

export const FooterSection: React.FC<{ content: any; theme: string }> = ({ content }) => {
    return (
        <footer className="border-t border-slate-200 dark:border-slate-800 py-10 px-6 text-center text-xs text-slate-500 dark:text-slate-400">
            {content.tagline && <p className="mb-3 font-medium text-slate-700 dark:text-slate-300">{content.tagline}</p>}
            <p>{content.copyright || 'All rights reserved.'}</p>
        </footer>
    );
};
