import React from 'react';
import { Sparkles, Shield, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
    return (
        <footer className="mt-auto border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0B0F19] py-8 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                        <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">AI Builds My Website</span>
                    <span>— Technical Internship Assignment for</span>
                    <a
                        href="https://websites.co.in"
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                        Websites.co.in
                    </a>
                </div>

                <div className="flex items-center space-x-6">
                    <span className="flex items-center space-x-1.5 text-emerald-600 dark:text-emerald-400">
                        <Shield className="w-3.5 h-3.5" />
                        <span>Golden Rule: Provenance-Enforced Fact Verification</span>
                    </span>
                    <span>Built with Laravel & React</span>
                </div>
            </div>
        </footer>
    );
};
