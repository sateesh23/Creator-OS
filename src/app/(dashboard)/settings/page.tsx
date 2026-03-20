'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { createClient } from '@/lib/supabase/client';
import type { User, Platform } from '@/types';
import { Loader2, Save, User as UserIcon, Palette, Bell, Shield, Check, RefreshCw, Upload } from 'lucide-react';

export default function SettingsPage() {
    const [user, setUser] = useState<User | null>(null);
    const [platforms, setPlatforms] = useState<Platform[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [tab, setTab] = useState<'profile' | 'accounts' | 'notifications' | 'subscription'>('profile');
    const [form, setForm] = useState({ display_name: '', niche: '', target_audience: '', content_tone: '', hook_style: '' });
    const [notifs, setNotifs] = useState({ outlier_alerts: true, weekly_digest: true, pattern_detection: true });

    useEffect(() => {
        const load = async () => {
            const supabase = createClient();
            const { data: { user: au } } = await supabase.auth.getUser();
            if (!au) { setLoading(false); return; }
            const [{ data: profile }, { data: plats }] = await Promise.all([
                supabase.from('users').select('*').eq('id', au.id).single(),
                supabase.from('platforms').select('*').eq('user_id', au.id),
            ]);
            if (profile) { setUser(profile); setForm({ display_name: profile.display_name || '', niche: profile.niche || '', target_audience: profile.target_audience || '', content_tone: profile.content_tone || '', hook_style: profile.hook_style || '' }); }
            setPlatforms(plats || []);
            setLoading(false);
        };
        load();
    }, []);

    const saveProfile = async () => { if (!user) return; setSaving(true); await createClient().from('users').update(form).eq('id', user.id); setSaving(false); };

    if (loading) return <PageWrapper><div className="flex items-center justify-center min-h-[400px]"><Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--accent)' }} /></div></PageWrapper>;

    const tabs = [
        { id: 'profile' as const, label: 'Profile', icon: UserIcon },
        { id: 'accounts' as const, label: 'Connected Accounts', icon: Palette },
        { id: 'notifications' as const, label: 'Notifications', icon: Bell },
        { id: 'subscription' as const, label: 'Subscription', icon: Shield },
    ];

    const pIcons: Record<string, string> = { instagram: '📸', youtube: '🎬', linkedin: '💼', twitter: '𝕏' };
    const aiUsed = 42; const aiLimit = 50; const channelsUsed = platforms.length; const channelsLimit = 4;

    return (
        <PageWrapper>
            <Header title="Settings" subtitle="Manage your account and preferences" />
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="space-y-1">
                    {tabs.map(t => {
                        const Icon = t.icon; return (
                            <button key={t.id} onClick={() => setTab(t.id)} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-left cursor-pointer transition-all" style={{ background: tab === t.id ? 'rgba(232,32,58,0.1)' : 'transparent', color: tab === t.id ? 'var(--accent)' : 'var(--text-secondary)' }}>
                                <Icon className="w-4 h-4" /> {t.label}
                            </button>
                        );
                    })}
                </div>
                <div className="lg:col-span-3">
                    {tab === 'profile' && (
                        <Card>
                            <h3 className="font-bold text-white mb-6">Profile Settings</h3>
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold text-white" style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-hover))' }}>
                                    {form.display_name?.charAt(0)?.toUpperCase() || 'U'}
                                </div>
                                <Button variant="secondary" size="sm"><Upload className="w-3.5 h-3.5" /> Upload Avatar</Button>
                            </div>
                            <div className="space-y-4 max-w-lg">
                                {[
                                    { key: 'display_name', label: 'Display Name', placeholder: 'Your name' },
                                    { key: 'niche', label: 'Niche', placeholder: 'e.g., Tech, Fitness' },
                                    { key: 'target_audience', label: 'Target Audience', placeholder: 'Describe your audience' },
                                    { key: 'content_tone', label: 'Content Tone', placeholder: 'e.g., Raw, Honest, Relatable' },
                                    { key: 'hook_style', label: 'Hook Style', placeholder: 'e.g., negative-curiosity' },
                                ].map(f => <div key={f.key}><label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>{f.label}</label><input value={form[f.key as keyof typeof form]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} className="w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} /></div>)}
                                <Button onClick={saveProfile} loading={saving}><Save className="w-4 h-4" /> Save Changes</Button>
                            </div>
                        </Card>
                    )}

                    {tab === 'accounts' && (
                        <Card>
                            <h3 className="font-bold text-white mb-6">Connected Accounts</h3>
                            <div className="space-y-3">
                                {['instagram', 'youtube', 'linkedin', 'twitter'].map(pid => {
                                    const p = platforms.find(x => x.platform === pid);
                                    return (
                                        <div key={pid} className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--surface-2)' }}>
                                            <div className="flex items-center gap-3">
                                                <span className="text-xl">{pIcons[pid]}</span>
                                                <div><p className="text-sm font-medium text-white capitalize">{pid}</p><p className="text-xs" style={{ color: 'var(--text-muted)' }}>{p?.platform_username ? `@${p.platform_username}` : 'Not connected'}</p></div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                {p?.is_connected && <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Synced {p.last_synced_at ? new Date(p.last_synced_at).toLocaleDateString() : 'never'}</span>}
                                                {p?.is_connected ? (
                                                    <div className="flex gap-2">
                                                        <Button size="sm" variant="secondary"><RefreshCw className="w-3 h-3" /> Sync</Button>
                                                        <Button size="sm" variant="ghost">Disconnect</Button>
                                                    </div>
                                                ) : (
                                                    <Button size="sm">Connect</Button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </Card>
                    )}

                    {tab === 'notifications' && (
                        <Card>
                            <h3 className="font-bold text-white mb-6">Notification Preferences</h3>
                            <div className="space-y-4">
                                {[
                                    { key: 'outlier_alerts' as const, label: 'Outlier Alerts', desc: 'Get notified when competitors publish outlier content' },
                                    { key: 'weekly_digest' as const, label: 'Weekly Digest', desc: 'Receive a weekly summary of your content performance' },
                                    { key: 'pattern_detection' as const, label: 'Pattern Detection', desc: 'Alerts when new content patterns are detected' },
                                ].map(n => (
                                    <div key={n.key} className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--surface-2)' }}>
                                        <div><p className="text-sm font-medium text-white">{n.label}</p><p className="text-xs" style={{ color: 'var(--text-muted)' }}>{n.desc}</p></div>
                                        <button onClick={() => setNotifs(p => ({ ...p, [n.key]: !p[n.key] }))} className={`w-11 h-6 rounded-full relative transition-all cursor-pointer ${notifs[n.key] ? '' : 'opacity-40'}`} style={{ background: notifs[n.key] ? 'var(--accent)' : 'var(--surface)' }}>
                                            <div className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all" style={{ left: notifs[n.key] ? '22px' : '2px' }} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    )}

                    {tab === 'subscription' && (
                        <Card>
                            <h3 className="font-bold text-white mb-6">Subscription</h3>
                            <div className="p-4 rounded-xl mb-6" style={{ background: 'var(--surface-2)' }}>
                                <div className="flex items-center justify-between mb-2"><span className="text-sm text-white">Current Plan</span><Badge variant="accent">{user?.plan || 'Free'}</Badge></div>
                                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Member since {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}</p>
                            </div>
                            <div className="space-y-4 mb-6">
                                <div>
                                    <div className="flex justify-between text-xs mb-2"><span style={{ color: 'var(--text-secondary)' }}>AI Generations</span><span style={{ color: 'var(--text-muted)' }}>{aiUsed}/{aiLimit}</span></div>
                                    <div className="w-full h-2 rounded-full" style={{ background: 'var(--surface-2)' }}><div className="h-2 rounded-full transition-all" style={{ width: `${(aiUsed / aiLimit) * 100}%`, background: 'var(--accent)' }} /></div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-xs mb-2"><span style={{ color: 'var(--text-secondary)' }}>Channels Connected</span><span style={{ color: 'var(--text-muted)' }}>{channelsUsed}/{channelsLimit}</span></div>
                                    <div className="w-full h-2 rounded-full" style={{ background: 'var(--surface-2)' }}><div className="h-2 rounded-full transition-all" style={{ width: `${(channelsUsed / channelsLimit) * 100}%`, background: 'var(--purple)' }} /></div>
                                </div>
                            </div>
                            <Button>Upgrade Plan</Button>
                        </Card>
                    )}
                </div>
            </div>
        </PageWrapper>
    );
}
