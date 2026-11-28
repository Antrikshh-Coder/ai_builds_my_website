import React, { useEffect, useState } from 'react';
import { VerificationItem } from '../types';
import { verificationApi, websiteApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import {
    Shield,
    CheckCircle2,
    AlertTriangle,
    HelpCircle,
    XCircle,
    ArrowRight,
    Edit2,
    Check,
    Sparkles,
    FileText,
    ExternalLink,
    Info,
} from 'lucide-react';

export const VerificationPage: React.FC<{ businessId: number; onNavigate: (path: string) => void }> = ({
    businessId,
    onNavigate,
}) => {
    const [items, setItems] = useState<VerificationItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [generating, setGenerating] = useState<boolean>(false);
    const [editingItem, setEditingItem] = useState<VerificationItem | null>(null);
    const [customValue, setCustomValue] = useState<string>('');
    const { showToast } = useToast();

    const fetchItems = async () => {
        try {
            const res = await verificationApi.get(businessId);
            setItems(res.data.verification_items);
        } catch {
            showToast('Failed to load verification items.', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchItems();
    }, [businessId]);

    const handleConfirmChoice = async (item: VerificationItem, chosenValue: string) => {
        try {
            await verificationApi.confirmItem(item.id, {
                confirmed_value: chosenValue,
                notes: 'Confirmed by business owner.',
            });
            showToast(`Confirmed ${item.field_label}.`, 'success');
            setEditingItem(null);
            fetchItems();
        } catch {
            showToast('Failed to confirm item.', 'error');
        }
    };

    const handleGenerateWebsite = async () => {
        // Check if unresolved conflicts remain
        const remainingConflicts = items.filter((i) => i.verification_status === 'conflicting' && !i.is_confirmed);
        if (remainingConflicts.length > 0) {
            showToast(`Please resolve the ${remainingConflicts.length} conflicting item(s) before generating.`, 'warning', 'Action Required');
            return;
        }

        setGenerating(true);
        try {
            // Confirm all verified/missing items
            await verificationApi.confirmAll(businessId);

            // Trigger AI website generation
            const res = await websiteApi.generate(businessId);
            showToast('Website generated successfully from verified business facts!', 'success', 'Generation Complete');
            onNavigate(`/websites/${res.data.website.id}/builder`);
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Failed to generate website.';
            showToast(msg, 'error');
        } finally {
            setGenerating(false);
        }
    };

    const hasUnresolvedConflicts = items.some((i) => i.verification_status === 'conflicting' && !i.is_confirmed);

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider mb-1">
                        <Shield className="w-4 h-4" />
                        <span>The Golden Rule Verification Center</span>
                    </div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                        Verify Extracted Business Facts
                    </h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Never invent facts. Review every extracted claim and resolve any conflicting phone numbers or addresses.
                    </p>
                </div>

                <button
                    disabled={generating || hasUnresolvedConflicts}
                    onClick={handleGenerateWebsite}
                    className="px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 shadow-xl shadow-indigo-600/25 transition-all flex items-center space-x-2 text-sm disabled:opacity-50 self-start md:self-auto"
                >
                    <Sparkles className="w-4 h-4" />
                    <span>{generating ? 'Synthesizing Website...' : 'Confirm & Generate Website'}</span>
                    <ArrowRight className="w-4 h-4" />
                </button>
            </div>

            {loading ? (
                <LoadingSkeleton count={4} />
            ) : (
                <div className="space-y-4">
                    {items.map((item) => {
                        const statusBadge = {
                            verified: (
                                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Verified</span>
                                </span>
                            ),
                            conflicting: (
                                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-400 border border-amber-300 dark:border-amber-700 animate-pulse">
                                    <AlertTriangle className="w-3.5 h-3.5" />
                                    <span>Conflicting Information</span>
                                </span>
                            ),
                            needs_confirmation: (
                                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                                    <HelpCircle className="w-3.5 h-3.5" />
                                    <span>Needs Confirmation</span>
                                </span>
                            ),
                            missing: (
                                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                    <XCircle className="w-3.5 h-3.5" />
                                    <span>Missing</span>
                                </span>
                            ),
                            unavailable: (
                                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                    <span>Omitted (Golden Rule)</span>
                                </span>
                            ),
                        }[item.verification_status];

                        const isEditingThis = editingItem?.id === item.id;

                        return (
                            <div
                                key={item.id}
                                className={`p-6 rounded-2xl border transition-all ${
                                    item.verification_status === 'conflicting' && !item.is_confirmed
                                        ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800 shadow-md'
                                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm'
                                }`}
                            >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                                    <div>
                                        <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
                                            <span>{item.field_label}</span>
                                            {item.confidence_score && (
                                                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                                                    {Math.round(item.confidence_score * 100)}% Confidence
                                                </span>
                                            )}
                                        </h3>
                                        <div className="flex items-center space-x-1.5 text-xs text-slate-400 mt-0.5">
                                            <span>Source:</span>
                                            {item.source_reference && (item.source_reference.startsWith('http://') || item.source_reference.startsWith('https://')) ? (
                                                <a
                                                    href={item.source_reference}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1 max-w-md truncate"
                                                >
                                                    <span className="truncate">{item.source_reference}</span>
                                                    <ExternalLink className="w-3 h-3 shrink-0" />
                                                </a>
                                            ) : (
                                                <span className="font-mono text-slate-600 dark:text-slate-300">
                                                    {item.source_reference || item.source_type}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {statusBadge}
                                        <button
                                            onClick={() => {
                                                setEditingItem(item);
                                                setCustomValue(item.user_confirmed_value || item.extracted_value || '');
                                            }}
                                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                {/* Extracted & Confirmed Value */}
                                <div className="mt-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-sm">
                                    <p className="text-xs font-semibold uppercase text-slate-400 mb-1">
                                        {item.is_confirmed ? 'Confirmed Value' : 'Extracted Candidate'}
                                    </p>
                                    <p className="font-medium text-slate-800 dark:text-slate-200 break-words">
                                        {item.user_confirmed_value || item.extracted_value || (
                                            <span className="italic text-slate-400">No value found. This section will be safely omitted.</span>
                                        )}
                                    </p>
                                </div>

                                {/* Preserved Evidence / Snippet Box */}
                                {item.notes && (
                                    <div className="mt-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-100/70 dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60 flex items-start space-x-2">
                                        <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                                        <div className="leading-relaxed">
                                            <span className="font-semibold text-slate-800 dark:text-slate-200">Fact Provenance & Evidence: </span>
                                            <span>{item.notes}</span>
                                        </div>
                                    </div>
                                )}

                                {/* Conflicting Alternatives Resolution Box */}
                                {item.verification_status === 'conflicting' && !item.is_confirmed && item.conflicting_values && (
                                    <div className="mt-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800">
                                        <p className="text-xs font-bold text-amber-700 dark:text-amber-400 mb-2">
                                            Conflicting Values Detected — Select the Genuine One:
                                        </p>
                                        <div className="grid sm:grid-cols-2 gap-2.5">
                                            {item.conflicting_values.map((alt, idx) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => handleConfirmChoice(item, alt.value)}
                                                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 bg-slate-50 dark:bg-slate-800 text-left transition-all hover:shadow-sm"
                                                >
                                                    <p className="font-bold text-sm text-slate-900 dark:text-white">{alt.value}</p>
                                                    <p className="text-[11px] text-slate-400 mt-1 truncate">Source: {alt.sources?.join(', ')}</p>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Inline Editor Modal/Box */}
                                {isEditingThis && (
                                    <div className="mt-4 p-4 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/20 space-y-3">
                                        <label className="block text-xs font-bold text-indigo-700 dark:text-indigo-300">
                                            Confirm or Correct {item.field_label}
                                        </label>
                                        <input
                                            type="text"
                                            value={customValue}
                                            onChange={(e) => setCustomValue(e.target.value)}
                                            placeholder={`Enter correct ${item.field_label}...`}
                                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                        <div className="flex justify-end space-x-2">
                                            <button
                                                type="button"
                                                onClick={() => setEditingItem(null)}
                                                className="px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleConfirmChoice(item, customValue)}
                                                className="px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm"
                                            >
                                                Save & Verify
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
