import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ToastContainer } from './components/ToastContainer';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

// Pages
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { ProcessingPage } from './pages/ProcessingPage';
import { VerificationPage } from './pages/VerificationPage';
import { WebsiteEditorPage } from './pages/WebsiteEditorPage';
import { PublicWebsitePage } from './pages/PublicWebsitePage';

const App: React.FC = () => {
    const [currentPath, setCurrentPath] = useState<string>(window.location.pathname);
    const { user, isLoading } = useAuth();

    useEffect(() => {
        const handlePopState = () => {
            setCurrentPath(window.location.pathname);
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    const navigate = (path: string) => {
        window.history.pushState({}, '', path);
        setCurrentPath(path);
        window.scrollTo(0, 0);
    };

    // Routing Logic
    const renderRoute = () => {
        // Public website viewer: /sites/:slug
        const publicSiteMatch = currentPath.match(/^\/sites\/([a-zA-Z0-9_\-]+)$/);
        if (publicSiteMatch) {
            return <PublicWebsitePage slug={publicSiteMatch[1]} />;
        }

        // Processing page: /businesses/:id/processing
        const processingMatch = currentPath.match(/^\/businesses\/(\d+)\/processing$/);
        if (processingMatch) {
            return <ProcessingPage businessId={parseInt(processingMatch[1], 10)} onNavigate={navigate} />;
        }

        // Verification page: /businesses/:id/verification
        const verificationMatch = currentPath.match(/^\/businesses\/(\d+)\/verification$/);
        if (verificationMatch) {
            return <VerificationPage businessId={parseInt(verificationMatch[1], 10)} onNavigate={navigate} />;
        }

        // Website Studio Builder: /websites/:id/builder
        const builderMatch = currentPath.match(/^\/websites\/(\d+)\/builder$/);
        if (builderMatch) {
            return <WebsiteEditorPage websiteId={parseInt(builderMatch[1], 10)} onNavigate={navigate} />;
        }

        if (currentPath === '/onboarding') {
            return <OnboardingPage onNavigate={navigate} />;
        }

        if (currentPath === '/dashboard') {
            return <DashboardPage onNavigate={navigate} />;
        }

        if (currentPath === '/auth') {
            const params = new URLSearchParams(window.location.search);
            const mode = params.get('mode') === 'register' ? 'register' : 'login';
            return <AuthPage initialMode={mode} onNavigate={navigate} />;
        }

        // Default: Landing Page
        return <LandingPage onNavigate={navigate} />;
    };

    const isPublicWebsite = currentPath.startsWith('/sites/');

    return (
        <div className="min-h-screen flex flex-col justify-between">
            {!isPublicWebsite && <Navbar currentPath={currentPath} onNavigate={navigate} />}
            <main className="flex-1 flex flex-col">{renderRoute()}</main>
            {!isPublicWebsite && <Footer />}
            <ToastContainer />
        </div>
    );
};

const rootElement = document.getElementById('root');
if (rootElement) {
    createRoot(rootElement).render(
        <React.StrictMode>
            <AuthProvider>
                <ToastProvider>
                    <App />
                </ToastProvider>
            </AuthProvider>
        </React.StrictMode>
    );
}
