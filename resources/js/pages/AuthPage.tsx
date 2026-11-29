import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authApi } from '../services/api';
import { Sparkles, Mail, Lock, User, ArrowRight } from 'lucide-react';

export const AuthPage: React.FC<{ initialMode?: 'login' | 'register'; onNavigate: (path: string) => void }> = ({
    initialMode = 'login',
    onNavigate,
}) => {
    const [mode, setMode] = useState<'login' | 'register'>(initialMode);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const { showToast } = useToast();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (mode === 'register') {
                const res = await authApi.register({ name, email, password });
                login(res.data.token, res.data.user);
                showToast('Welcome to AI Builds My Website!', 'success', 'Account Created');
                onNavigate('/dashboard');
            } else {
                const res = await authApi.login({ email, password });
                login(res.data.token, res.data.user);
                showToast('Welcome back!', 'success', 'Signed In');
                onNavigate('/dashboard');
            }
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Authentication failed. Please check your credentials.';
            showToast(msg, 'error', 'Error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
            <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-8 transition-colors">
                <div className="text-center mb-8">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center mx-auto shadow-md shadow-indigo-600/25 mb-4">
                        <Sparkles className="w-6 h-6" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {mode === 'register' ? 'Create Your Account' : 'Welcome Back'}
                    </h1>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        {mode === 'register' ? 'Start generating verified business websites in minutes.' : 'Sign in to access your websites and studio.'}
                    </p>
                </div>

                {/* Tabs */}
                <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-4 text-sm font-semibold">
                    <button
                        type="button"
                        onClick={() => setMode('login')}
                        className={`py-2 rounded-lg transition-all ${mode === 'login' ? 'bg-white dark:bg-slate-900 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}
                    >
                        Sign In
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode('register')}
                        className={`py-2 rounded-lg transition-all ${mode === 'register' ? 'bg-white dark:bg-slate-900 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}
                    >
                        Register
                    </button>
                </div>

                {/* 1-Click Demo Fill for Evaluators */}
                <div className="mb-6 p-3 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 flex items-center justify-between gap-3 text-xs">
                    <div>
                        <div className="font-semibold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            Websites.co.in Reviewer Access
                        </div>
                        <div className="text-indigo-600 dark:text-indigo-400 mt-0.5 font-mono text-[11px]">
                            demo@websites.co.in • Password123!#
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setMode('login');
                            setEmail('demo@websites.co.in');
                            setPassword('Password123!#');
                            showToast('Demo credentials loaded. Click "Sign In" below.', 'info', 'Autofilled');
                        }}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg shadow-sm transition-all text-xs shrink-0 cursor-pointer active:scale-95"
                    >
                        Auto-Fill
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {mode === 'register' && (
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                                Full Name
                            </label>
                            <div className="relative">
                                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Jane Doe"
                                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                            Email Address
                        </label>
                        <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="jane@example.com"
                                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                            Password
                        </label>
                        <div className="relative">
                            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full mt-2 py-3 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/30 transition-all hover:scale-[1.01] flex items-center justify-center space-x-2 text-sm disabled:opacity-60"
                    >
                        <span>{loading ? 'Please wait...' : mode === 'register' ? 'Create Account' : 'Sign In'}</span>
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </form>
            </div>
        </div>
    );
};
