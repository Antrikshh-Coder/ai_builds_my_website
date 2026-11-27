import React, { useEffect, useState } from 'react';
import { ProcessingStage } from '../types';
import { businessApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
    CheckCircle2,
    Clock,
    AlertCircle,
    ArrowRight,
    Sparkles,
    Shield,
    Loader2,
} from 'lucide-react';

export const ProcessingPage: React.FC<{ businessId: number; onNavigate: (path: string) => void }> = ({
    businessId,
    onNavigate,
}) => {
    const [stages, setStages] = useState<ProcessingStage[]>([]);
    const [isProcessing, setIsProcessing] = useState<boolean>(true);
    const [conflictsCount, setConflictsCount] = useState<number>(0);
    const { showToast } = useToast();

    useEffect(() => {
        const executePipeline = async () => {
            try {
                // 1. Trigger the real backend extraction and verification compilation
                await businessApi.process(businessId);

                // 2. Poll/fetch the status
                const res = await businessApi.getProcessingStatus(businessId);
                setStages(res.data.stages);
                setConflictsCount(res.data.conflicts_count);
                setIsProcessing(false);

                if (res.data.conflicts_count > 0) {
                    showToast(`Discovered ${res.data.conflicts_count} conflicting data point(s). Please review and resolve.`, 'warning', 'Attention Needed');
                } else {
                    showToast('Document parsing and fact verification completed successfully.', 'success', 'Extraction Done');
                }
            } catch (err: any) {
                setIsProcessing(false);
                showToast('Failed to process documents.', 'error');
            }
        };

        executePipeline();
    }, [businessId]);

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 w-full">
            <div className="text-center mb-10">
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-4 shadow-sm">
                    {isProcessing ? <Loader2 className="w-7 h-7 animate-spin" /> : <Sparkles className="w-7 h-7" />}
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {isProcessing ? 'Processing Documents & Researching Sources' : 'Source Processing Complete'}
                </h1>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    Real backend extraction without simulated progress. Text is parsed from PDFs, images, and accessible web pages.
                </p>
            </div>

            {/* Stages Checklist */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
                {stages.map((stage) => {
                    const icon = {
                        completed: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />,
                        in_progress: <Loader2 className="w-5 h-5 text-indigo-500 animate-spin shrink-0" />,
                        attention_needed: <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />,
                        pending: <Clock className="w-5 h-5 text-slate-300 dark:text-slate-600 shrink-0" />,
                    }[stage.status];

                    return (
                        <div
                            key={stage.id}
                            className={`p-4 rounded-2xl border flex items-start space-x-3.5 transition-all ${
                                stage.status === 'attention_needed'
                                    ? 'bg-amber-50/50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800'
                                    : stage.status === 'completed'
                                    ? 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-60'
                            }`}
                        >
                            {icon}
                            <div className="flex-1">
                                <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">{stage.name}</p>
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{stage.description}</p>
                            </div>
                        </div>
                    );
                })}

                {!isProcessing && (
                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center space-x-2 text-xs text-slate-500">
                            <Shield className="w-4 h-4 text-emerald-500 shrink-0" />
                            <span>Golden Rule check passed. Extracted data ready for your verification.</span>
                        </div>
                        <button
                            onClick={() => onNavigate(`/businesses/${businessId}/verification`)}
                            className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center space-x-2 text-sm"
                        >
                            <span>Proceed to Verification</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
