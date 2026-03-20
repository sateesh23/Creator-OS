'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Zap, ArrowRight, ArrowLeft, Check, Loader2, Sparkles, User, Users, Link2, Search } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const STEPS = ['Welcome', 'Your Identity', 'Your Audience', 'Connect Platform', 'Add Competitor'];

const PLATFORM_OPTIONS = [
    { id: 'instagram', label: 'Instagram', icon: '📸' },
    { id: 'youtube', label: 'YouTube', icon: '🎬' },
    { id: 'linkedin', label: 'LinkedIn', icon: '💼' },
    { id: 'twitter', label: 'X (Twitter)', icon: '𝕏' },
];

const AUDIENCE_OPTIONS = ['Gen Z Students', 'Young Professionals', 'Entrepreneurs', 'Freelancers', 'Small Business Owners', 'Corporate Teams', 'Parents', 'General'];

export default function OnboardingPage() {
    const router = useRouter();
    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [connecting, setConnecting] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        display_name: '', niche: '', content_tone: '', target_audience: '',
        platforms: [] as string[], connectedPlatforms: [] as string[],
        competitor_handle: '', competitor_platform: 'instagram',
    });

    const update = (field: string, val: string | string[]) => setFormData(p => ({ ...p, [field]: val }));
    const togglePlatform = (id: string) => setFormData(p => ({ ...p, platforms: p.platforms.includes(id) ? p.platforms.filter(x => x !== id) : [...p.platforms, id] }));

    const connectPlatform = async (platform: string) => {
        setConnecting(platform);
        // Simulate connection for now — real OAuth would redirect
        await new Promise(r => setTimeout(r, 1500));
        setFormData(p => ({ ...p, connectedPlatforms: [...p.connectedPlatforms, platform] }));
        setConnecting(null);
    };

    const canProceed = () => {
        if (step === 1) return formData.display_name.trim() && formData.niche.trim();
        if (step === 2) return formData.target_audience && formData.platforms.length > 0;
        if (step === 3) return formData.connectedPlatforms.length > 0;
        return true;
    };

    const handleComplete = async () => {
        setLoading(true);
        try {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            await supabase.from('users').upsert({
                id: user.id,
                display_name: formData.display_name,
                niche: formData.niche,
                content_tone: formData.content_tone,
                target_audience: formData.target_audience,
                onboarding_completed: true,
            });

            for (const platform of formData.platforms) {
                await supabase.from('platforms').upsert({
                    user_id: user.id, platform,
                    is_connected: formData.connectedPlatforms.includes(platform),
                }, { onConflict: 'user_id,platform' });
            }

            if (formData.competitor_handle.trim()) {
                await supabase.from('competitors').insert({
                    user_id: user.id,
                    competitor_username: formData.competitor_handle.replace('@', ''),
                    platform: formData.competitor_platform,
                });
            }

            router.push('/home');
            router.refresh();
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--background)' }}>
            <div className="w-full max-w-lg space-y-8">
                {/* Logo */}
                <div className="text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4" style={{ background: 'var(--accent)' }}>
                        <Zap className="w-6 h-6 text-white" />
                    </div>
                </div>

                {/* Progress */}
                <div className="flex gap-1.5">
                    {STEPS.map((_, i) => (
                        <div key={i} className="flex-1 h-1.5 rounded-full transition-all" style={{ background: i <= step ? 'var(--accent)' : 'var(--surface-2)' }} />
                    ))}
                </div>
                <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>

                {/* Card */}
                <div className="rounded-2xl p-8 border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>

                    {/* Step 0: Welcome */}
                    {step === 0 && (
                        <div className="text-center py-8">
                            <Sparkles className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--accent)' }} />
                            <h2 className="text-2xl font-bold text-white mb-3">Let&apos;s build your Creator OS.</h2>
                            <p className="text-sm max-w-sm mx-auto" style={{ color: 'var(--text-secondary)' }}>We&apos;ll personalize your workspace, connect your platforms, and get you creating smarter content in 2 minutes.</p>
                        </div>
                    )}

                    {/* Step 1: Identity */}
                    {step === 1 && (
                        <div className="space-y-5">
                            <div className="flex items-center gap-3 mb-2"><User className="w-5 h-5" style={{ color: 'var(--accent)' }} /><h2 className="text-lg font-bold text-white">Your Identity</h2></div>
                            <div>
                                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Display Name</label>
                                <input value={formData.display_name} onChange={e => update('display_name', e.target.value)} placeholder="How should we call you?" className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none transition" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} />
                            </div>
                            <div>
                                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Niche</label>
                                <input value={formData.niche} onChange={e => update('niche', e.target.value)} placeholder="e.g., Tech reviews, Fitness coaching, Finance education" className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none transition" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} />
                            </div>
                            <div>
                                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Content Tone (3 words)</label>
                                <input value={formData.content_tone} onChange={e => update('content_tone', e.target.value)} placeholder="e.g., Raw, Honest, Relatable" className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none transition" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} />
                            </div>
                        </div>
                    )}

                    {/* Step 2: Audience */}
                    {step === 2 && (
                        <div className="space-y-5">
                            <div className="flex items-center gap-3 mb-2"><Users className="w-5 h-5" style={{ color: 'var(--accent)' }} /><h2 className="text-lg font-bold text-white">Your Audience</h2></div>
                            <div>
                                <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Target Audience</label>
                                <select value={formData.target_audience} onChange={e => update('target_audience', e.target.value)} className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}>
                                    <option value="">Select audience...</option>
                                    {AUDIENCE_OPTIONS.map(a => <option key={a} value={a}>{a}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium mb-3" style={{ color: 'var(--text-secondary)' }}>Platforms</label>
                                <div className="grid grid-cols-2 gap-3">
                                    {PLATFORM_OPTIONS.map(p => {
                                        const sel = formData.platforms.includes(p.id);
                                        return (
                                            <button key={p.id} onClick={() => togglePlatform(p.id)} className="flex items-center gap-3 p-3.5 rounded-xl border transition-all cursor-pointer" style={{ background: sel ? 'rgba(232,32,58,0.08)' : 'var(--surface-2)', borderColor: sel ? 'var(--accent)' : 'var(--border)' }}>
                                                <span className="text-xl">{p.icon}</span>
                                                <span className="text-sm font-medium" style={{ color: sel ? 'var(--accent)' : 'var(--text-primary)' }}>{p.label}</span>
                                                {sel && <Check className="w-4 h-4 ml-auto" style={{ color: 'var(--accent)' }} />}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Connect */}
                    {step === 3 && (
                        <div className="space-y-5">
                            <div className="flex items-center gap-3 mb-2"><Link2 className="w-5 h-5" style={{ color: 'var(--accent)' }} /><h2 className="text-lg font-bold text-white">Connect Your First Platform</h2></div>
                            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Connect at least one platform to get started.</p>
                            <div className="space-y-3">
                                {formData.platforms.map(pid => {
                                    const p = PLATFORM_OPTIONS.find(x => x.id === pid)!;
                                    const connected = formData.connectedPlatforms.includes(pid);
                                    return (
                                        <div key={pid} className="flex items-center justify-between p-4 rounded-xl border" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                                            <div className="flex items-center gap-3">
                                                <span className="text-xl">{p.icon}</span>
                                                <span className="text-sm font-medium text-white">{p.label}</span>
                                            </div>
                                            {connected ? (
                                                <span className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--success)' }}><Check className="w-4 h-4" /> Connected</span>
                                            ) : (
                                                <button onClick={() => connectPlatform(pid)} disabled={connecting === pid} className="px-4 py-2 rounded-lg text-xs font-medium text-white cursor-pointer disabled:opacity-50" style={{ background: 'var(--accent)' }}>
                                                    {connecting === pid ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Connect'}
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Step 4: Competitor */}
                    {step === 4 && (
                        <div className="space-y-5">
                            <div className="flex items-center gap-3 mb-2"><Search className="w-5 h-5" style={{ color: 'var(--accent)' }} /><h2 className="text-lg font-bold text-white">Add a Competitor</h2></div>
                            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Track a competitor to start finding outlier content.</p>
                            <div>
                                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Handle</label>
                                <input value={formData.competitor_handle} onChange={e => update('competitor_handle', e.target.value)} placeholder="@username" className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none transition" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} />
                            </div>
                            <div>
                                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Platform</label>
                                <select value={formData.competitor_platform} onChange={e => update('competitor_platform', e.target.value)} className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}>
                                    {PLATFORM_OPTIONS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                                </select>
                            </div>
                        </div>
                    )}
                </div>

                {/* Nav */}
                <div className="flex items-center justify-between">
                    {step > 0 ? (
                        <button onClick={() => setStep(s => s - 1)} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium cursor-pointer" style={{ color: 'var(--text-secondary)' }}><ArrowLeft className="w-4 h-4" /> Back</button>
                    ) : <div />}
                    {step === 0 ? (
                        <button onClick={() => setStep(1)} className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white cursor-pointer" style={{ background: 'var(--accent)' }}>Start Setup <ArrowRight className="w-4 h-4" /></button>
                    ) : step < STEPS.length - 1 ? (
                        <button onClick={() => setStep(s => s + 1)} disabled={!canProceed()} className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer disabled:opacity-40" style={{ background: 'var(--accent)' }}>Next <ArrowRight className="w-4 h-4" /></button>
                    ) : (
                        <div className="flex gap-3">
                            {!formData.competitor_handle && <button onClick={handleComplete} disabled={loading} className="px-4 py-2.5 rounded-xl text-sm font-medium cursor-pointer" style={{ color: 'var(--text-secondary)' }}>Skip for now</button>}
                            <button onClick={handleComplete} disabled={loading} className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer disabled:opacity-50" style={{ background: 'var(--accent)' }}>
                                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}{loading ? 'Saving…' : 'Complete Setup'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
