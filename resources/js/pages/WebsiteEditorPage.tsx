import React, { useEffect, useState } from 'react';
import { Website, WebsiteSection, WebsiteVersion } from '../types';
import { websiteApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ThemeRenderer } from '../website-renderer/ThemeRenderer';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import {
    Sparkles,
    Monitor,
    Smartphone,
    Globe,
    History,
    Check,
    Save,
    Eye,
    EyeOff,
    ArrowUp,
    ArrowDown,
    Trash2,
    RefreshCw,
    X,
    ExternalLink,
    Palette,
    Layers,
    Sliders,
    Shield,
} from 'lucide-react';

export const WebsiteEditorPage: React.FC<{ websiteId: number; onNavigate: (path: string) => void }> = ({
    websiteId,
    onNavigate,
}) => {
    const [website, setWebsite] = useState<Website | null>(null);
    const [sections, setSections] = useState<WebsiteSection[]>([]);
    const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);
    const [isMobileView, setIsMobileView] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(true);
    const [saving, setSaving] = useState<boolean>(false);

    // AI Regeneration Modal State
    const [isRegenModalOpen, setIsRegenModalOpen] = useState<boolean>(false);
    const [regenPrompt, setRegenPrompt] = useState<string>('');
    const [regenLoading, setRegenLoading] = useState<boolean>(false);
    const [proposedContent, setProposedContent] = useState<any>(null);
    const [regenEngine, setRegenEngine] = useState<{ method: string; model: string } | null>(null);

    // Version History Modal State
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState<boolean>(false);
    const [versions, setVersions] = useState<WebsiteVersion[]>([]);

    // Publishing Modal State
    const [isPublishModalOpen, setIsPublishModalOpen] = useState<boolean>(false);
    const [customSlug, setCustomSlug] = useState<string>('');
    const [publishedUrl, setPublishedUrl] = useState<string>('');

    const { showToast } = useToast();

    const fetchWebsite = async () => {
        try {
            const res = await websiteApi.get(websiteId);
            setWebsite(res.data.website);
            const sec = (res.data.website.sections || []).sort((a, b) => a.order_index - b.order_index);
            setSections(sec);
            if (sec.length > 0 && !selectedSectionId) {
                setSelectedSectionId(sec[0].id);
            }
            if (res.data.website.published_website) {
                setCustomSlug(res.data.website.published_website.slug);
                setPublishedUrl(`/sites/${res.data.website.published_website.slug}`);
            }
        } catch {
            showToast('Failed to load website.', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWebsite();
    }, [websiteId]);

    const activeSection = sections.find((s) => s.id === selectedSectionId);

    // Update section field locally
    const handleFieldChange = (key: string, value: any) => {
        if (!selectedSectionId) return;

        setSections((prev) =>
            prev.map((sec) => {
                if (sec.id === selectedSectionId) {
                    return { ...sec, content: { ...sec.content, [key]: value } };
                }
                return sec;
            })
        );
    };

    // Save Section to backend
    const saveCurrentSection = async () => {
        if (!activeSection) return;
        setSaving(true);
        try {
            await websiteApi.updateSection(websiteId, activeSection.id, {
                content: activeSection.content,
                is_visible: activeSection.is_visible,
            });
            showToast('Section changes saved!', 'success');
        } catch {
            showToast('Failed to save section.', 'error');
        } finally {
            setSaving(false);
        }
    };

    // Toggle Section Visibility
    const toggleSectionVisibility = async (sec: WebsiteSection) => {
        const updated = !sec.is_visible;
        setSections((prev) => prev.map((s) => (s.id === sec.id ? { ...s, is_visible: updated } : s)));
        try {
            await websiteApi.updateSection(websiteId, sec.id, { is_visible: updated });
            showToast(`Section ${updated ? 'shown' : 'hidden'}.`, 'info');
        } catch {
            showToast('Failed to update visibility.', 'error');
        }
    };

    // Move Section Up/Down
    const moveSection = async (index: number, direction: 'up' | 'down') => {
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= sections.length) return;

        const newSections = [...sections];
        const [moved] = newSections.splice(index, 1);
        newSections.splice(targetIndex, 0, moved);

        const reordered = newSections.map((sec, idx) => ({ ...sec, order_index: idx }));
        setSections(reordered);

        // Update backend order
        for (const sec of reordered) {
            await websiteApi.updateSection(websiteId, sec.id, { order_index: sec.order_index });
        }
    };

    // Trigger AI Regeneration for active section
    const handleTriggerRegen = async () => {
        if (!activeSection) return;
        setRegenLoading(true);
        setProposedContent(null);
        try {
            const res = await websiteApi.regenerateSection(websiteId, activeSection.id, regenPrompt);
            setProposedContent(res.data.proposed_content);
            setRegenEngine({ method: res.data.generation_method, model: res.data.model_used });
            showToast('New content generated. Review before applying.', 'info');
        } catch {
            showToast('AI regeneration failed.', 'error');
        } finally {
            setRegenLoading(false);
        }
    };

    // Apply AI Proposed Regeneration
    const handleApplyRegen = async () => {
        if (!activeSection || !proposedContent) return;
        try {
            const res = await websiteApi.applyRegeneration(
                websiteId,
                activeSection.id,
                proposedContent,
                `AI Regenerated with prompt: "${regenPrompt}"`
            );
            setSections((prev) => prev.map((s) => (s.id === activeSection.id ? res.data.section : s)));
            setIsRegenModalOpen(false);
            setProposedContent(null);
            setRegenPrompt('');
            showToast('Regenerated copy applied successfully!', 'success');
        } catch {
            showToast('Failed to apply regeneration.', 'error');
        }
    };

    // Open History Modal
    const handleOpenHistory = async () => {
        try {
            const res = await websiteApi.getVersions(websiteId);
            setVersions(res.data.versions);
            setIsHistoryModalOpen(true);
        } catch {
            showToast('Failed to load version history.', 'error');
        }
    };

    // Restore Version
    const handleRestoreVersion = async (versionId: number) => {
        if (!confirm('Are you sure you want to restore this previous version snapshot?')) return;
        try {
            await websiteApi.restoreVersion(websiteId, versionId);
            showToast('Version restored successfully.', 'success');
            setIsHistoryModalOpen(false);
            fetchWebsite();
        } catch {
            showToast('Failed to restore version.', 'error');
        }
    };

    // Publish / Unpublish
    const handlePublish = async () => {
        try {
            const res = await websiteApi.publish(websiteId, customSlug);
            showToast('Website published to live public URL!', 'success', 'Published');
            setPublishedUrl(`/sites/${res.data.published_website.slug}`);
            fetchWebsite();
        } catch (err: any) {
            showToast(err.response?.data?.message || 'Failed to publish website.', 'error');
        }
    };

    const handleUnpublish = async () => {
        try {
            await websiteApi.unpublish(websiteId);
            showToast('Website unpublished. Public access disabled.', 'info');
            fetchWebsite();
        } catch {
            showToast('Failed to unpublish website.', 'error');
        }
    };

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-12 w-full">
                <LoadingSkeleton count={5} />
            </div>
        );
    }

    if (!website) {
        return <div className="p-12 text-center">Website not found.</div>;
    }

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] bg-slate-100 dark:bg-[#070A11] overflow-hidden">
            {/* Top Studio Toolbar */}
            <header className="h-14 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B0F19] px-4 flex items-center justify-between shrink-0">
                <div className="flex items-center space-x-3">
                    <span className="font-bold text-sm text-slate-800 dark:text-slate-100 truncate max-w-xs">{website.title}</span>
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {website.theme.replace('_', ' ')}
                    </span>
                    {website.is_published ? (
                        <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-600 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Live</span>
                        </span>
                    ) : (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-500">
                            Draft
                        </span>
                    )}

                    {website.generation_method === 'gemini_api' ? (
                        <span className="hidden sm:inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800" title={`Model: ${website.model_used || 'Gemini'}`}>
                            <Sparkles className="w-3 h-3 text-indigo-500" />
                            <span>Gemini AI ({website.model_used || '2.5 Flash'})</span>
                        </span>
                    ) : (
                        <span className="hidden sm:inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800" title="Deterministic Fact-Grounded Fallback Engine">
                            <Shield className="w-3 h-3 text-amber-500" />
                            <span>Fact-Grounded Fallback</span>
                        </span>
                    )}
                </div>

                {/* Viewport & Action Controls */}
                <div className="flex items-center space-x-2">
                    <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg mr-2">
                        <button
                            onClick={() => setIsMobileView(false)}
                            title="Desktop Viewport"
                            className={`p-1.5 rounded-md transition-colors ${!isMobileView ? 'bg-white dark:bg-slate-900 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}
                        >
                            <Monitor className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setIsMobileView(true)}
                            title="Mobile Viewport"
                            className={`p-1.5 rounded-md transition-colors ${isMobileView ? 'bg-white dark:bg-slate-900 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}
                        >
                            <Smartphone className="w-4 h-4" />
                        </button>
                    </div>

                    <button
                        onClick={handleOpenHistory}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center space-x-1.5 border border-slate-200 dark:border-slate-700"
                    >
                        <History className="w-3.5 h-3.5" />
                        <span>History</span>
                    </button>

                    <button
                        onClick={() => setIsPublishModalOpen(true)}
                        className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm flex items-center space-x-1.5"
                    >
                        <Globe className="w-3.5 h-3.5" />
                        <span>{website.is_published ? 'Publishing Settings' : 'Publish Site'}</span>
                    </button>
                </div>
            </header>

            {/* 3-PANE LAYOUT */}
            <div className="flex-1 flex overflow-hidden">
                {/* PANE 1: LEFT SIDEBAR (Section Outline & Reordering) */}
                <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B0F19] flex flex-col shrink-0 overflow-y-auto">
                    <div className="p-3 border-b border-slate-100 dark:border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                        <span>Sections Outline</span>
                        <Layers className="w-3.5 h-3.5" />
                    </div>

                    <div className="p-2 space-y-1 flex-1 overflow-y-auto">
                        {sections.map((sec, index) => {
                            const isSelected = sec.id === selectedSectionId;
                            return (
                                <div
                                    key={sec.id}
                                    onClick={() => setSelectedSectionId(sec.id)}
                                    className={`group p-2.5 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer transition-all ${
                                        isSelected
                                            ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800'
                                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                                    }`}
                                >
                                    <span className="capitalize">{sec.section_type.replace('_', ' ')}</span>
                                    <div className="flex items-center space-x-1 opacity-60 group-hover:opacity-100">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); moveSection(index, 'up'); }}
                                            disabled={index === 0}
                                            className="p-1 hover:text-indigo-600 disabled:opacity-20"
                                        >
                                            <ArrowUp className="w-3 h-3" />
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); moveSection(index, 'down'); }}
                                            disabled={index === sections.length - 1}
                                            className="p-1 hover:text-indigo-600 disabled:opacity-20"
                                        >
                                            <ArrowDown className="w-3 h-3" />
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); toggleSectionVisibility(sec); }}
                                            className="p-1 hover:text-indigo-600"
                                        >
                                            {sec.is_visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-slate-400" />}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </aside>

                {/* PANE 2: CENTER LIVE CANVAS */}
                <main className="flex-1 overflow-y-auto p-4 flex justify-center bg-slate-100 dark:bg-[#070A11]">
                    <div className="w-full flex justify-center items-start">
                        <ThemeRenderer
                            theme={website.theme}
                            sections={sections}
                            customCss={website.custom_css}
                            isMobileView={isMobileView}
                        />
                    </div>
                </main>

                {/* PANE 3: RIGHT SIDEBAR (Section Settings & AI Regeneration) */}
                <aside className="w-80 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B0F19] p-4 flex flex-col shrink-0 overflow-y-auto">
                    <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Section Inspector</h2>
                        <Sliders className="w-3.5 h-3.5 text-slate-400" />
                    </div>

                    {activeSection ? (
                        <div className="space-y-4 flex-1 flex flex-col justify-between">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="font-bold text-sm text-slate-900 dark:text-white capitalize">
                                        {activeSection.section_type.replace('_', ' ')} Settings
                                    </span>
                                    {/* AI Section Regeneration Trigger */}
                                    <button
                                        onClick={() => setIsRegenModalOpen(true)}
                                        className="px-2.5 py-1 rounded-lg text-xs font-bold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 hover:bg-violet-100 transition-colors flex items-center space-x-1"
                                    >
                                        <Sparkles className="w-3.5 h-3.5" />
                                        <span>AI Regenerate</span>
                                    </button>
                                </div>

                                {/* Dynamic Inspector Form Fields */}
                                {activeSection.content.headline !== undefined && (
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 mb-1">Headline</label>
                                        <input
                                            type="text"
                                            value={activeSection.content.headline || ''}
                                            onChange={(e) => handleFieldChange('headline', e.target.value)}
                                            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                )}

                                {activeSection.content.subheadline !== undefined && (
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 mb-1">Subheadline</label>
                                        <textarea
                                            rows={3}
                                            value={activeSection.content.subheadline || ''}
                                            onChange={(e) => handleFieldChange('subheadline', e.target.value)}
                                            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                )}

                                {activeSection.content.title !== undefined && (
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 mb-1">Section Title</label>
                                        <input
                                            type="text"
                                            value={activeSection.content.title || ''}
                                            onChange={(e) => handleFieldChange('title', e.target.value)}
                                            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                )}

                                {activeSection.content.primary_cta !== undefined && (
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 mb-1">Primary CTA Button</label>
                                        <input
                                            type="text"
                                            value={activeSection.content.primary_cta || ''}
                                            onChange={(e) => handleFieldChange('primary_cta', e.target.value)}
                                            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={saveCurrentSection}
                                disabled={saving}
                                className="w-full py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all flex items-center justify-center space-x-1.5 text-xs"
                            >
                                <Save className="w-3.5 h-3.5" />
                                <span>{saving ? 'Saving...' : 'Save Section'}</span>
                            </button>
                        </div>
                    ) : (
                        <div className="text-center py-10 text-xs text-slate-400">
                            Select a section to inspect and edit.
                        </div>
                    )}
                </aside>
            </div>

            {/* AI SECTION REGENERATION MODAL */}
            {isRegenModalOpen && activeSection && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                            <div className="flex items-center space-x-2 text-violet-600 dark:text-violet-400 font-bold text-sm">
                                <Sparkles className="w-4 h-4" />
                                <span>Regenerate {activeSection.section_type.replace('_', ' ')} with AI</span>
                            </div>
                            <button onClick={() => setIsRegenModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Enter specific instructions (e.g. "Make the headline more premium and emphasize local artisanal craft"). Only this section will be regenerated; other sections remain untouched.
                        </p>

                        <div>
                            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                                Custom Prompt Instruction
                            </label>
                            <textarea
                                rows={3}
                                value={regenPrompt}
                                onChange={(e) => setRegenPrompt(e.target.value)}
                                placeholder="e.g. Make it warmer and highlight our free consultation..."
                                className="w-full p-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>

                        <button
                            disabled={regenLoading}
                            onClick={handleTriggerRegen}
                            className="w-full py-2.5 rounded-xl font-bold text-white bg-violet-600 hover:bg-violet-700 shadow-md transition-all flex items-center justify-center space-x-2 text-xs disabled:opacity-60"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${regenLoading ? 'animate-spin' : ''}`} />
                            <span>{regenLoading ? 'Regenerating Section...' : 'Generate New Copy'}</span>
                        </button>

                        {/* Proposed Diff Preview */}
                        {proposedContent && (
                            <div className="p-4 rounded-2xl bg-violet-50/50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 space-y-3">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-bold text-violet-800 dark:text-violet-300">Proposed New Content:</h4>
                                    {regenEngine && (
                                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-violet-100 dark:bg-violet-900/60 text-violet-700 dark:text-violet-300">
                                            Engine: {regenEngine.method === 'gemini_api' ? `Gemini (${regenEngine.model})` : 'Fact-Grounded Fallback'}
                                        </span>
                                    )}
                                </div>
                                <pre className="text-[11px] p-3 rounded-lg bg-white dark:bg-slate-900 border overflow-x-auto text-slate-700 dark:text-slate-300">
                                    {JSON.stringify(proposedContent, null, 2)}
                                </pre>
                                <div className="flex justify-end space-x-2">
                                    <button
                                        onClick={() => setProposedContent(null)}
                                        className="px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 rounded-lg"
                                    >
                                        Reject
                                    </button>
                                    <button
                                        onClick={handleApplyRegen}
                                        className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                                    >
                                        Accept & Apply
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* VERSION HISTORY MODAL */}
            {isHistoryModalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
                                <History className="w-4 h-4 text-indigo-500" />
                                <span>Website Version History</span>
                            </h3>
                            <button onClick={() => setIsHistoryModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {versions.map((ver) => (
                                <div key={ver.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                                    <div>
                                        <p className="font-bold text-slate-900 dark:text-white">Version {ver.version_number}</p>
                                        <p className="text-slate-500 mt-0.5">{ver.change_summary || 'Manual save'}</p>
                                        <p className="text-[10px] text-slate-400 mt-0.5">{ver.created_at ? new Date(ver.created_at).toLocaleString() : ''}</p>
                                    </div>
                                    <button
                                        onClick={() => handleRestoreVersion(ver.id)}
                                        className="px-3 py-1.5 rounded-lg font-bold bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white transition-colors"
                                    >
                                        Restore
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* PUBLISHING MODAL */}
            {isPublishModalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
                                <Globe className="w-4 h-4 text-indigo-500" />
                                <span>Public Website Publishing</span>
                            </h3>
                            <button onClick={() => setIsPublishModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                                Public URL Slug
                            </label>
                            <div className="flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 overflow-hidden text-xs">
                                <span className="px-3 py-2.5 text-slate-400 select-none border-r border-slate-200 dark:border-slate-700">/sites/</span>
                                <input
                                    type="text"
                                    value={customSlug}
                                    onChange={(e) => setCustomSlug(e.target.value)}
                                    placeholder="your-business-name"
                                    className="flex-1 px-3 py-2 bg-transparent focus:outline-none"
                                />
                            </div>
                        </div>

                        {publishedUrl && (
                            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs">
                                <span className="font-mono text-emerald-800 dark:text-emerald-300 truncate">{publishedUrl}</span>
                                <a
                                    href={publishedUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-1 text-emerald-600 hover:text-emerald-800"
                                >
                                    <ExternalLink className="w-4 h-4" />
                                </a>
                            </div>
                        )}

                        <div className="flex items-center justify-between pt-2">
                            {website.is_published && (
                                <button
                                    onClick={handleUnpublish}
                                    className="px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl"
                                >
                                    Unpublish Site
                                </button>
                            )}
                            <button
                                onClick={handlePublish}
                                className="ml-auto px-6 py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md text-xs flex items-center space-x-1.5"
                            >
                                <Globe className="w-3.5 h-3.5" />
                                <span>{website.is_published ? 'Update & Republish' : 'Publish to Public URL'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
