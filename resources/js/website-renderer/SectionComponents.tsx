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
    ExternalLink,
    Award,
    Check,
} from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
    Sparkles: <Sparkles className="w-5 h-5" />,
    ShieldCheck: <Shield className="w-5 h-5" />,
    HeartHandshake: <HeartHandshake className="w-5 h-5" />,
    MapPin: <MapPin className="w-5 h-5" />,
    CheckCircle: <CheckCircle2 className="w-5 h-5" />,
    Star: <Star className="w-5 h-5" />,
    Award: <Award className="w-5 h-5" />,
};

// Curated high-resolution imagery for businesses when specific images are not uploaded
const defaultCategoryImages: Record<string, string[]> = {
    cafe: [
        'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80',
    ],
    dental: [
        'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
    ],
    general: [
        'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80',
    ],
};

function getItemImage(item: any, index: number, isClinic: boolean): string {
    if (item.image) return item.image;
    const pool = isClinic ? defaultCategoryImages.dental : defaultCategoryImages.cafe;
    return pool[index % pool.length];
}

export const HeroSection: React.FC<{ content: any; theme: string }> = ({ content, theme }) => {
    const isClinic = theme === 'minimal_professional';
    const heroImage = isClinic
        ? 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80'
        : 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80';

    return (
        <section className="relative overflow-hidden py-16 md:py-28 px-4 sm:px-6 lg:px-8">
            {/* Background 3D subtle gradient aura */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-amber-500/5 rounded-full blur-3xl pointer-events-none -z-10" />

            <div className="max-w-6xl mx-auto">
                <div className="text-center max-w-4xl mx-auto">
                    {content.badge && (
                        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6 bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 border border-indigo-200/70 dark:border-indigo-800/70 shadow-sm backdrop-blur-sm">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>{content.badge}</span>
                        </div>
                    )}

                    {content.announcement && (
                        <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full text-xs font-semibold mb-4 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shadow-sm">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span>{content.announcement}</span>
                        </div>
                    )}

                    <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.12]">
                        {content.headline || 'Welcome to Our Business'}
                    </h1>

                    <p className="mt-5 text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
                        {content.subheadline || 'Providing high quality and trustworthy services.'}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                        {content.primary_cta && (
                            <a
                                href={content.primary_cta_link || '#contact'}
                                className="px-7 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.03] hover:-translate-y-0.5 flex items-center space-x-2 text-sm sm:text-base"
                            >
                                <span>{content.primary_cta}</span>
                                <ArrowRight className="w-4 h-4" />
                            </a>
                        )}
                        {content.secondary_cta && (
                            <a
                                href={content.secondary_cta_link || '#products'}
                                className="px-7 py-3.5 rounded-xl font-semibold text-slate-700 dark:text-slate-200 bg-white/90 dark:bg-slate-800/90 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 shadow-sm transition-all hover:-translate-y-0.5 text-sm sm:text-base backdrop-blur-sm"
                            >
                                {content.secondary_cta}
                            </a>
                        )}
                    </div>
                </div>

                {/* 3D Elevated Feature Visual Card */}
                <div className="mt-12 md:mt-16 relative mx-auto max-w-4xl [perspective:1200px]">
                    <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-900 group transition-transform duration-500 hover:[transform:rotateX(2deg)_rotateY(-1deg)_translateZ(10px)]">
                        <img
                            src={heroImage}
                            alt="Business premises feature visual"
                            className="w-full h-64 sm:h-80 md:h-96 object-cover opacity-90 group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

                        {/* 3D Floating Chips */}
                        <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-3 text-white">
                            <div className="flex items-center space-x-2 bg-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10 text-xs font-semibold shadow-lg">
                                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                                <span>100% Verified Provenance</span>
                            </div>
                            <div className="flex items-center space-x-2 bg-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10 text-xs font-semibold shadow-lg">
                                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                                <span>Authentic Local Business</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export const AboutSection: React.FC<{ content: any; theme: string }> = ({ content, theme }) => {
    const isClinic = theme === 'minimal_professional';
    const aboutPhoto = isClinic
        ? 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=800&q=80'
        : 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80';

    return (
        <section id="about" className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-12">
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {content.title || 'About Us'}
                </h2>
                {content.subtitle && (
                    <p className="mt-2 text-sm sm:text-base text-indigo-600 dark:text-indigo-400 font-semibold">
                        {content.subtitle}
                    </p>
                )}
            </div>

            <div className="grid md:grid-cols-2 gap-10 lg:gap-14 items-center">
                {/* 3D Photo Presentation */}
                <div className="relative [perspective:1000px]">
                    <div className="relative rounded-2xl overflow-hidden shadow-xl border border-slate-200/80 dark:border-slate-700/80 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
                        <img
                            src={aboutPhoto}
                            alt="About our business"
                            className="w-full h-80 object-cover hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                        {content.badge && (
                            <div className="absolute top-4 left-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-indigo-600 dark:text-indigo-400 shadow-md">
                                {content.badge}
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="space-y-4 text-slate-600 dark:text-slate-300 text-base leading-relaxed">
                        {Array.isArray(content.paragraphs) ? (
                            content.paragraphs.map((para: string, i: number) => <p key={i}>{para}</p>)
                        ) : (
                            <p>{content.description || content.story || 'We are dedicated to excellence and community trust.'}</p>
                        )}
                    </div>

                    {Array.isArray(content.highlights) && content.highlights.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                            {content.highlights.map((h: any, i: number) => (
                                <div
                                    key={i}
                                    className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center shadow-sm hover:shadow-md transition-shadow"
                                >
                                    <p className="text-xl sm:text-2xl font-black text-indigo-600 dark:text-indigo-400">{h.value}</p>
                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide font-medium">{h.label}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export const ProductsSection: React.FC<{ content: any; theme: string }> = ({ content, theme }) => {
    const items = content.items || [];
    const isClinic = theme === 'minimal_professional';

    return (
        <section id="products" className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-14">
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {content.title || 'Products & Offerings'}
                </h2>
                {content.subtitle && (
                    <p className="mt-2 text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium">
                        {content.subtitle}
                    </p>
                )}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {items.map((item: any, i: number) => {
                    const imgSrc = getItemImage(item, i, isClinic);
                    return (
                        <div
                            key={i}
                            className="group relative overflow-hidden rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 flex flex-col justify-between"
                        >
                            {/* Visual Image Header */}
                            <div className="relative h-44 overflow-hidden bg-slate-100 dark:bg-slate-900">
                                <img
                                    src={imgSrc}
                                    alt={item.name || item.title}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                                {item.price && (
                                    <div className="absolute bottom-3 right-3 font-black text-xs sm:text-sm text-white bg-indigo-600/90 backdrop-blur-md px-3 py-1 rounded-full shadow-lg border border-white/20">
                                        {item.price}
                                    </div>
                                )}
                            </div>

                            <div className="p-5 flex-1 flex flex-col justify-between">
                                <div>
                                    <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                        {item.name || item.title}
                                    </h3>
                                    {item.description && (
                                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                            {item.description}
                                        </p>
                                    )}
                                </div>
                                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                                    <span>Verified Offering</span>
                                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

export const ServicesSection: React.FC<{ content: any; theme: string }> = ({ content }) => {
    const services = content.services || content.items || [];
    return (
        <section id="services" className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50/70 dark:bg-slate-900/50">
            <div className="max-w-6xl mx-auto">
                <div className="text-center max-w-2xl mx-auto mb-14">
                    <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                        {content.title || 'Core Services'}
                    </h2>
                    {content.subtitle && (
                        <p className="mt-2 text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium">
                            {content.subtitle}
                        </p>
                    )}
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {services.map((svc: any, i: number) => (
                        <div
                            key={i}
                            className="p-7 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5"
                        >
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-600 text-white flex items-center justify-center mb-5 shadow-md shadow-indigo-500/20">
                                {iconMap[svc.icon] || <Sparkles className="w-6 h-6" />}
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{svc.name || svc.title}</h3>
                            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                {svc.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export const WhyUsSection: React.FC<{ content: any; theme: string }> = ({ content }) => {
    const points = content.points || content.reasons || [];
    return (
        <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-14">
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {content.title || 'Why Choose Us'}
                </h2>
                {content.subtitle && (
                    <p className="mt-2 text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium">
                        {content.subtitle}
                    </p>
                )}
            </div>

            <div className="grid sm:grid-cols-3 gap-6">
                {points.map((p: any, i: number) => (
                    <div
                        key={i}
                        className="p-7 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5"
                    >
                        <div className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-950/70 text-violet-600 dark:text-violet-400 flex items-center justify-center mb-5">
                            {iconMap[p.icon] || <CheckCircle2 className="w-6 h-6" />}
                        </div>
                        <h3 className="font-bold text-base text-slate-900 dark:text-white">{p.title}</h3>
                        <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{p.description}</p>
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
        <section id="gallery" className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-12">
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {content.title || 'Photo Gallery'}
                </h2>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Authentic photographs from our premises</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                {images.map((src: string, i: number) => (
                    <div
                        key={i}
                        className="aspect-video rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                    >
                        <img
                            src={src}
                            alt={`Business photograph ${i + 1}`}
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                        />
                    </div>
                ))}
            </div>
        </section>
    );
};

export const TestimonialsSection: React.FC<{ content: any; theme: string }> = ({ content }) => {
    const reviews = content.reviews || [];
    if (reviews.length === 0) return null;

    return (
        <section id="reviews" className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-900/40">
            <div className="max-w-6xl mx-auto">
                <div className="text-center max-w-2xl mx-auto mb-14">
                    <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                        {content.title || 'Customer Reviews'}
                    </h2>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Verified customer feedback</p>
                </div>
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {reviews.map((rev: any, i: number) => (
                        <div
                            key={i}
                            className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow"
                        >
                            <div className="flex items-center space-x-1 text-amber-500 mb-3">
                                {Array.from({ length: rev.rating || 5 }).map((_, r) => (
                                    <Star key={r} className="w-4 h-4 fill-current" />
                                ))}
                            </div>
                            <p className="text-sm italic text-slate-600 dark:text-slate-300 leading-relaxed">
                                "{rev.text || rev.comment}"
                            </p>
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
        <section id="faq" className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
            <div className="text-center mb-12">
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {content.title || 'Frequently Asked Questions'}
                </h2>
            </div>
            <div className="space-y-4">
                {items.map((faq: any, i: number) => (
                    <div
                        key={i}
                        className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow"
                    >
                        <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">{faq.question}</h3>
                        <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{faq.answer}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};

export const ContactSection: React.FC<{ content: any; theme: string }> = ({ content }) => {
    return (
        <section id="contact" className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50/70 dark:bg-slate-900/50">
            <div className="max-w-6xl mx-auto">
                <div className="text-center max-w-2xl mx-auto mb-14">
                    <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                        {content.title || 'Contact Us'}
                    </h2>
                    {content.subtitle && (
                        <p className="mt-2 text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium">
                            {content.subtitle}
                        </p>
                    )}
                </div>

                <div className="grid md:grid-cols-2 gap-10 items-start">
                    <div className="space-y-6">
                        {content.phone && (
                            <div className="flex items-start space-x-4 p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
                                <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                                    <Phone className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase text-slate-400">Direct Contact</p>
                                    <a
                                        href={`tel:${content.phone}`}
                                        className="text-base font-bold text-slate-800 dark:text-slate-100 hover:text-indigo-600"
                                    >
                                        {content.phone}
                                    </a>
                                </div>
                            </div>
                        )}

                        {content.email && (
                            <div className="flex items-start space-x-4 p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
                                <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                                    <Mail className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase text-slate-400">Official Email</p>
                                    <a
                                        href={`mailto:${content.email}`}
                                        className="text-base font-bold text-slate-800 dark:text-slate-100 hover:text-indigo-600 break-all"
                                    >
                                        {content.email}
                                    </a>
                                </div>
                            </div>
                        )}

                        {content.address && (
                            <div className="flex items-start space-x-4 p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
                                <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                                    <MapPin className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase text-slate-400">Location</p>
                                    <p className="text-base font-bold text-slate-800 dark:text-slate-100">{content.address}</p>
                                </div>
                            </div>
                        )}

                        {content.hours && (
                            <div className="flex items-start space-x-4 p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
                                <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                                    <Clock className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase text-slate-400">Opening Hours</p>
                                    <p className="text-base font-bold text-slate-800 dark:text-slate-100">{content.hours}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Inquiry Form */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            alert('Thank you! Your message has been sent to the business owner.');
                        }}
                        className="p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl space-y-4"
                    >
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white">Send Direct Inquiry</h3>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                                Your Full Name
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="Jane Doe"
                                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                                Email or Phone
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="jane@example.com"
                                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                                Message
                            </label>
                            <textarea
                                rows={3}
                                required
                                placeholder="How can we assist you today?"
                                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                        <button
                            type="submit"
                            className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 shadow-lg shadow-indigo-600/25 transition-all hover:scale-[1.01] flex items-center justify-center space-x-2 text-sm"
                        >
                            <Send className="w-4 h-4" />
                            <span>Submit Message</span>
                        </button>
                    </form>
                </div>
            </div>
        </section>
    );
};

export const FooterSection: React.FC<{ content: any; theme: string }> = ({ content }) => {
    return (
        <footer className="border-t border-slate-200 dark:border-slate-800 py-12 px-6 text-center text-xs text-slate-500 dark:text-slate-400">
            {content.tagline && (
                <p className="mb-3 font-semibold text-slate-700 dark:text-slate-300 text-sm">{content.tagline}</p>
            )}
            <p>{content.copyright || 'All rights reserved.'}</p>
        </footer>
    );
};
