import React from 'react';
import { WebsiteSection } from '../types';
import {
    HeroSection,
    AboutSection,
    ServicesSection,
    ProductsSection,
    WhyUsSection,
    GallerySection,
    TestimonialsSection,
    FAQSection,
    ContactSection,
    FooterSection,
} from './SectionComponents';

interface ThemeRendererProps {
    theme: string;
    sections: WebsiteSection[];
    customCss?: string;
    isMobileView?: boolean;
}

export const ThemeRenderer: React.FC<ThemeRendererProps> = ({
    theme = 'modern_business',
    sections = [],
    customCss,
    isMobileView = false,
}) => {
    // Theme wrapper classes
    const themeClass = {
        modern_business: 'font-sans antialiased text-slate-900 dark:text-slate-100 bg-white dark:bg-[#0B0F19]',
        minimal_professional: 'font-serif antialiased text-neutral-900 dark:text-neutral-100 bg-[#FAFAFA] dark:bg-[#121212]',
        creative_premium: 'font-sans antialiased text-slate-900 dark:text-slate-100 bg-gradient-to-b from-[#FDF4FF] via-white to-white dark:from-[#0B0A1A] dark:via-[#0B0F19] dark:to-[#0B0F19]',
    }[theme] || 'font-sans text-slate-900 bg-white';

    const visibleSections = sections.filter((s) => s.is_visible);

    return (
        <div className={`transition-all duration-300 ${isMobileView ? 'max-w-sm mx-auto shadow-2xl rounded-[2.5rem] border-[8px] border-slate-800 overflow-hidden my-4' : 'w-full'}`}>
            {customCss && <style dangerouslySetInnerHTML={{ __html: customCss }} />}
            <div className={`${themeClass} min-h-screen flex flex-col`}>
                {visibleSections.map((section) => {
                    const key = section.id || section.section_type;
                    switch (section.section_type) {
                        case 'hero':
                            return <HeroSection key={key} content={section.content} theme={theme} />;
                        case 'about':
                            return <AboutSection key={key} content={section.content} theme={theme} />;
                        case 'services':
                            return <ServicesSection key={key} content={section.content} theme={theme} />;
                        case 'products':
                            return <ProductsSection key={key} content={section.content} theme={theme} />;
                        case 'why_us':
                            return <WhyUsSection key={key} content={section.content} theme={theme} />;
                        case 'gallery':
                            return <GallerySection key={key} content={section.content} theme={theme} />;
                        case 'testimonials':
                            return <TestimonialsSection key={key} content={section.content} theme={theme} />;
                        case 'faq':
                            return <FAQSection key={key} content={section.content} theme={theme} />;
                        case 'contact':
                            return <ContactSection key={key} content={section.content} theme={theme} />;
                        case 'footer':
                            return <FooterSection key={key} content={section.content} theme={theme} />;
                        default:
                            return null;
                    }
                })}
            </div>
        </div>
    );
};
