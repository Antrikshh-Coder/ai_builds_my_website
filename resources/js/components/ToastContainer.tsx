import React from 'react';
import { useToast } from '../context/ToastContext';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
    const { toasts, removeToast } = useToast();

    if (toasts.length === 0) return null;

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col space-y-3 max-w-md w-full pointer-events-none">
            {toasts.map((toast) => {
                const icon = {
                    success: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />,
                    error: <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />,
                    warning: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />,
                    info: <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />,
                }[toast.type];

                return (
                    <div
                        key={toast.id}
                        className="pointer-events-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-4 flex items-start space-x-3 transition-all animate-in slide-in-from-bottom-2 duration-200"
                    >
                        {icon}
                        <div className="flex-1 text-sm">
                            {toast.title && <p className="font-semibold text-slate-900 dark:text-slate-100">{toast.title}</p>}
                            <p className="text-slate-600 dark:text-slate-300">{toast.message}</p>
                        </div>
                        <button
                            onClick={() => removeToast(toast.id)}
                            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
};
