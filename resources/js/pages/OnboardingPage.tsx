import React, { useState } from 'react';
import { businessApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
    Building2,
    Globe,
    Upload,
    Phone,
    ArrowRight,
    ArrowLeft,
    CheckCircle2,
    FileText,
    Image as ImageIcon,
    Sparkles,
    Trash2,
} from 'lucide-react';

export const OnboardingPage: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
    const [step, setStep] = useState<number>(1);
    const [loading, setLoading] = useState<boolean>(false);
    const { showToast } = useToast();

    // Step 1: Identity
    const [name, setName] = useState('');
    const [category, setCategory] = useState('');
    const [city, setCity] = useState('');
    const [country, setCountry] = useState('India');
    const [description, setDescription] = useState('');

    // Step 2: Online presence
    const [websiteUrl, setWebsiteUrl] = useState('');
    const [googleBusinessUrl, setGoogleBusinessUrl] = useState('');
    const [instagramUrl, setInstagramUrl] = useState('');
    const [facebookUrl, setFacebookUrl] = useState('');
    const [linkedinUrl, setLinkedinUrl] = useState('');

    // Step 3: Files
    const [files, setFiles] = useState<File[]>([]);

    // Step 4: Contact & Hours
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [address, setAddress] = useState('');
    const [weekdaysHours, setWeekdaysHours] = useState('09:00 AM - 08:00 PM');
    const [weekendHours, setWeekendHours] = useState('10:00 AM - 06:00 PM');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const selected = Array.from(e.target.files);
            setFiles((prev) => [...prev, ...selected]);
        }
    };

    const removeFile = (index: number) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    const handleComplete = async () => {
        if (!name.trim()) {
            showToast('Business Name is required.', 'error');
            setStep(1);
            return;
        }

        setLoading(true);
        try {
            // 1. Create Business
            const bizRes = await businessApi.create({
                name,
                category,
                city,
                country,
                description,
                phone,
                email,
                address,
                opening_hours: {
                    monday_friday: weekdaysHours,
                    saturday_sunday: weekendHours,
                },
            });

            const businessId = bizRes.data.business.id;

            // 2. Add Sources if provided
            const sourcesToAdd = [
                { source_type: 'website', url: websiteUrl },
                { source_type: 'google_business', url: googleBusinessUrl },
                { source_type: 'instagram', url: instagramUrl },
                { source_type: 'facebook', url: facebookUrl },
                { source_type: 'linkedin', url: linkedinUrl },
            ].filter((s) => s.url.trim().length > 0);

            for (const s of sourcesToAdd) {
                await businessApi.addSource(businessId, s);
            }

            // 3. Upload files if any
            if (files.length > 0) {
                const formData = new FormData();
                files.forEach((f) => formData.append('files[]', f));
                await businessApi.uploadFiles(businessId, formData);
            }

            showToast('Business details and files submitted!', 'success');
            onNavigate(`/businesses/${businessId}/processing`);
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Failed to submit business details.';
            showToast(msg, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 w-full">
            {/* Header */}
            <div className="text-center mb-8">
                <span className="text-xs uppercase font-bold text-indigo-600 dark:text-indigo-400 tracking-wider">Multi-Step Onboarding</span>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-1">Tell Us About Your Business</h1>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    Provide what you have. All fields except business name are optional.
                </p>
            </div>

            {/* Stepper Progress Bar */}
            <div className="grid grid-cols-4 gap-2 mb-8">
                {[
                    { stepNum: 1, label: 'Identity' },
                    { stepNum: 2, label: 'Online Links' },
                    { stepNum: 3, label: 'Upload Files' },
                    { stepNum: 4, label: 'Contact Info' },
                ].map((s) => (
                    <div
                        key={s.stepNum}
                        onClick={() => s.stepNum < step && setStep(s.stepNum)}
                        className={`text-center py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                            step === s.stepNum
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20'
                                : step > s.stepNum
                                ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800'
                                : 'bg-white dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
                        }`}
                    >
                        {s.label}
                    </div>
                ))}
            </div>

            {/* Step Content Container */}
            <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl transition-all">
                {step === 1 && (
                    <div className="space-y-5 animate-in fade-in duration-200">
                        <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 font-bold text-sm mb-4">
                            <Building2 className="w-4 h-4" />
                            <span>Step 1: Business Identity</span>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                                Business Name <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. The Roasted Bean Cafe"
                                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                                    Business Category
                                </label>
                                <input
                                    type="text"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    placeholder="e.g. Artisanal Cafe & Bakery"
                                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                                    City & Location
                                </label>
                                <input
                                    type="text"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    placeholder="e.g. Bandra West, Mumbai"
                                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                                Business Description & Story
                            </label>
                            <textarea
                                rows={4}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Describe your business, specialty products, specialties, and background..."
                                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-4 animate-in fade-in duration-200">
                        <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 font-bold text-sm mb-4">
                            <Globe className="w-4 h-4" />
                            <span>Step 2: Online Presence (Optional)</span>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Provide any accessible links. Our engine crawls public metadata to extract verified contact and business details.
                        </p>

                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Existing Website URL</label>
                            <input
                                type="url"
                                value={websiteUrl}
                                onChange={(e) => setWebsiteUrl(e.target.value)}
                                placeholder="https://example.com"
                                className="w-full px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Google Business Profile URL</label>
                            <input
                                type="url"
                                value={googleBusinessUrl}
                                onChange={(e) => setGoogleBusinessUrl(e.target.value)}
                                placeholder="https://maps.google.com/?cid=..."
                                className="w-full px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>

                        <div className="grid sm:grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Instagram</label>
                                <input
                                    type="url"
                                    value={instagramUrl}
                                    onChange={(e) => setInstagramUrl(e.target.value)}
                                    placeholder="https://instagram.com/..."
                                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Facebook</label>
                                <input
                                    type="url"
                                    value={facebookUrl}
                                    onChange={(e) => setFacebookUrl(e.target.value)}
                                    placeholder="https://facebook.com/..."
                                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">LinkedIn</label>
                                <input
                                    type="url"
                                    value={linkedinUrl}
                                    onChange={(e) => setLinkedinUrl(e.target.value)}
                                    placeholder="https://linkedin.com/in/..."
                                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-4 animate-in fade-in duration-200">
                        <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 font-bold text-sm mb-4">
                            <Upload className="w-4 h-4" />
                            <span>Step 3: Upload Files & Media</span>
                        </div>

                        <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 rounded-2xl p-8 text-center bg-slate-50/50 dark:bg-slate-800/40 transition-colors cursor-pointer relative">
                            <input
                                type="file"
                                multiple
                                accept=".pdf,image/png,image/jpeg,image/webp"
                                onChange={handleFileChange}
                                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                            />
                            <Upload className="w-10 h-10 text-indigo-500 mx-auto mb-3" />
                            <p className="font-bold text-sm text-slate-800 dark:text-slate-100">Click or drag & drop files here</p>
                            <p className="mt-1 text-xs text-slate-500">PDFs, price lists, menus, logos, or store photos (Max 15MB each)</p>
                        </div>

                        {files.length > 0 && (
                            <div className="space-y-2 mt-4">
                                <p className="text-xs font-bold uppercase text-slate-500">Selected Files ({files.length})</p>
                                {files.map((file, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
                                        <div className="flex items-center space-x-2.5 truncate">
                                            {file.type === 'application/pdf' ? <FileText className="w-4 h-4 text-indigo-500 shrink-0" /> : <ImageIcon className="w-4 h-4 text-emerald-500 shrink-0" />}
                                            <span className="font-medium truncate">{file.name}</span>
                                            <span className="text-slate-400">({(file.size / 1024).toFixed(1)} KB)</span>
                                        </div>
                                        <button onClick={() => removeFile(i)} className="text-slate-400 hover:text-rose-500 p-1">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {step === 4 && (
                    <div className="space-y-5 animate-in fade-in duration-200">
                        <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 font-bold text-sm mb-4">
                            <Phone className="w-4 h-4" />
                            <span>Step 4: Contact & Hours</span>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                                    Direct Phone Number
                                </label>
                                <input
                                    type="text"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+91 98765 43210"
                                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                                    Contact Email
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="contact@business.in"
                                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                                Physical Address
                            </label>
                            <input
                                type="text"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder="Shop 4, Ground Floor, Main High Street..."
                                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                                    Weekday Hours
                                </label>
                                <input
                                    type="text"
                                    value={weekdaysHours}
                                    onChange={(e) => setWeekdaysHours(e.target.value)}
                                    placeholder="09:00 AM - 08:00 PM"
                                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                                    Weekend Hours
                                </label>
                                <input
                                    type="text"
                                    value={weekendHours}
                                    onChange={(e) => setWeekendHours(e.target.value)}
                                    placeholder="10:00 AM - 06:00 PM"
                                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Navigation Buttons */}
                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    {step > 1 ? (
                        <button
                            type="button"
                            onClick={() => setStep(step - 1)}
                            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center space-x-1.5"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span>Previous</span>
                        </button>
                    ) : <div />}

                    {step < 4 ? (
                        <button
                            type="button"
                            onClick={() => {
                                if (step === 1 && !name.trim()) {
                                    showToast('Please enter your Business Name.', 'warning');
                                    return;
                                }
                                setStep(step + 1);
                            }}
                            className="px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/25 transition-all flex items-center space-x-1.5"
                        >
                            <span>Next Step</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    ) : (
                        <button
                            type="button"
                            disabled={loading}
                            onClick={handleComplete}
                            className="px-8 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 shadow-xl shadow-indigo-600/30 transition-all flex items-center space-x-2 disabled:opacity-60"
                        >
                            <Sparkles className="w-4 h-4" />
                            <span>{loading ? 'Processing...' : 'Submit & Start Extraction'}</span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
