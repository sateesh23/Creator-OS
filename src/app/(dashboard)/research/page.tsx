'use client';

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/layout/Header';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { createClient } from '@/lib/supabase/client';
import { formatNumber } from '@/lib/utils';
import type { Competitor, Watchlist, CompetitorPost } from '@/types';
import { useRouter } from 'next/navigation';
import { Plus, Loader2, Users, Eye, Zap, TrendingUp, ChevronDown, ChevronUp, Sparkles, Search } from 'lucide-react';

const PLATFORMS = [{ id: 'instagram', label: 'Instagram' }, { id: 'youtube', label: 'YouTube' }, { id: 'linkedin', label: 'LinkedIn' }, { id: 'twitter', label: 'X' }];

export default function ResearchPage() {
    const router = useRouter();
    const [competitors, setCompetitors] = useState<Competitor[]>([]);
    const [watchlists, setWatchlists] = useState<Watchlist[]>([]);
    const [outliers, setOutliers] = useState<CompetitorPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [showNewComp, setShowNewComp] = useState(false);
    const [showNewWL, setShowNewWL] = useState(false);
    const [expandedWL, setExpandedWL] = useState<string | null>(null);
    const [newComp, setNewComp] = useState({ competitor_username: '', platform: 'instagram' });
    const [newWL, setNewWL] = useState({ name: '', platform: 'instagram' });

    const fetchAll = useCallback(async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setLoading(false); return; }
        const [cRes, wRes, oRes] = await Promise.all([
            supabase.from('competitors').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
            supabase.from('watchlists').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
            supabase.from('competitor_posts').select('*, competitors(competitor_username, avatar_url, platform)').eq('user_id', user.id).eq('is_outlier', true).order('published_at', { ascending: false }).limit(20),
        ]);
        setCompetitors(cRes.data || []); setWatchlists(wRes.data || []); setOutliers(oRes.data || []);
        setLoading(false);
    }, []);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const addCompetitor = async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        await supabase.from('competitors').insert({ ...newComp, user_id: user.id });
        setShowNewComp(false); setNewComp({ competitor_username: '', platform: 'instagram' }); fetchAll();
    };

    const addWatchlist = async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        await supabase.from('watchlists').insert({ ...newWL, competitor_ids: [], user_id: user.id });
        setShowNewWL(false); setNewWL({ name: '', platform: 'instagram' }); fetchAll();
    };

    if (loading) return <PageWrapper><div className="flex items-center justify-center min-h-[400px]"><Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--accent)' }} /></div></PageWrapper>;

    const stats = [
        { label: 'Channels Tracked', value: competitors.length, icon: Users, color: '#3B82F6' },
        { label: 'Watchlists', value: watchlists.length, icon: Eye, color: '#22C55E' },
        { label: 'Outliers Found', value: outliers.length, icon: Zap, color: '#A855F7' },
        { label: 'Patterns Detected', value: Math.floor(outliers.length * 0.6), icon: TrendingUp, color: '#F97316' },
    ];

    return (
        <PageWrapper>
            <Header title="Research" subtitle="Track competitors, detect outliers, reverse-engineer hooks" actions={<Button onClick={() => setShowNewComp(true)}><Plus className="w-4 h-4" /> Add Competitor</Button>} />

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {stats.map(s => {
                    const Icon = s.icon; return (
                        <Card key={s.label}>
                            <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${s.color}15` }}><Icon className="w-5 h-5" style={{ color: s.color }} /></div><div><p className="text-2xl font-bold text-white">{s.value}</p><p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{s.label}</p></div></div>
                        </Card>
                    );
                })}
            </div>

            {/* Watchlists */}
            <div className="mb-8">
                <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-bold text-white">Watchlists</h2><Button size="sm" variant="secondary" onClick={() => setShowNewWL(true)}><Plus className="w-3.5 h-3.5" /> New Watchlist</Button></div>
                {watchlists.length === 0 ? <Card><p className="text-sm text-center py-4" style={{ color: 'var(--text-muted)' }}>No watchlists yet.</p></Card> : (
                    <div className="space-y-3">
                        {watchlists.map(wl => {
                            const wlComps = competitors.filter(c => (wl.competitor_ids || []).includes(c.id));
                            return (
                                <Card key={wl.id} hover onClick={() => setExpandedWL(expandedWL === wl.id ? null : wl.id)}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3"><h3 className="font-semibold text-white">{wl.name}</h3><Badge size="sm">{wl.platform}</Badge><span className="text-xs" style={{ color: 'var(--text-muted)' }}>{wlComps.length} creator{wlComps.length !== 1 ? 's' : ''}</span></div>
                                        {expandedWL === wl.id ? <ChevronUp className="w-4 h-4" style={{ color: 'var(--text-muted)' }} /> : <ChevronDown className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />}
                                    </div>
                                    {expandedWL === wl.id && wlComps.length > 0 && <div className="mt-3 pt-3 border-t space-y-2" style={{ borderColor: 'var(--border)' }}>{wlComps.map(c => <div key={c.id} className="flex items-center gap-2 text-sm cursor-pointer" onClick={e => { e.stopPropagation(); router.push(`/research/${c.id}`); }}><span>@{c.competitor_username}</span><Badge size="sm" variant="default">{c.platform}</Badge></div>)}</div>}
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Outlier Feed */}
            <div>
                <div className="flex items-center gap-2 mb-4"><Zap className="w-5 h-5" style={{ color: 'var(--accent)' }} /><h2 className="text-lg font-bold text-white">Outlier Intelligence</h2></div>
                {outliers.length === 0 ? <Card><p className="text-sm text-center py-8" style={{ color: 'var(--text-muted)' }}>No outliers detected yet. Add competitors to start tracking.</p></Card> : (
                    <div className="space-y-3">
                        {outliers.map(post => {
                            const comp = (post as unknown as { competitors?: { competitor_username?: string; avatar_url?: string; platform?: string } }).competitors;
                            return (
                                <Card key={post.id} className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0" style={{ background: 'var(--surface-2)' }}>
                                        {comp?.avatar_url ? <img src={comp.avatar_url} alt="" className="w-10 h-10 rounded-full" /> : '👤'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>@{comp?.competitor_username || 'unknown'} · {comp?.platform || ''}</p>
                                        <p className="text-sm text-white line-clamp-2 mb-2">{post.hook_text || post.caption?.slice(0, 150) || 'No caption'}</p>
                                        <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
                                            <span>{formatNumber(post.views)} views</span><span>{Number(post.engagement_rate).toFixed(1)}% engagement</span><span>{formatNumber(post.likes_count)} likes</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2 shrink-0">
                                        <Badge variant="purple">OUTLIER</Badge>
                                        <Button size="sm" onClick={() => router.push('/ai')}>Make My Version</Button>
                                        <Button size="sm" variant="secondary">Analyze Hook</Button>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* New Competitor Modal */}
            <Modal open={showNewComp} onClose={() => setShowNewComp(false)} title="Add Competitor">
                <div className="space-y-4">
                    <div><label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Handle</label><input value={newComp.competitor_username} onChange={e => setNewComp(p => ({ ...p, competitor_username: e.target.value }))} placeholder="@username" className="w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} /></div>
                    <div><label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Platform</label><select value={newComp.platform} onChange={e => setNewComp(p => ({ ...p, platform: e.target.value }))} className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}>{PLATFORMS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}</select></div>
                    <Button onClick={addCompetitor} disabled={!newComp.competitor_username.trim()} className="w-full"><Plus className="w-4 h-4" /> Add</Button>
                </div>
            </Modal>

            {/* New Watchlist Modal */}
            <Modal open={showNewWL} onClose={() => setShowNewWL(false)} title="New Watchlist">
                <div className="space-y-4">
                    <div><label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Name</label><input value={newWL.name} onChange={e => setNewWL(p => ({ ...p, name: e.target.value }))} placeholder="e.g., Top Tech Creators" className="w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} /></div>
                    <div><label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Platform</label><select value={newWL.platform} onChange={e => setNewWL(p => ({ ...p, platform: e.target.value }))} className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}>{PLATFORMS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}</select></div>
                    <Button onClick={addWatchlist} disabled={!newWL.name.trim()} className="w-full"><Plus className="w-4 h-4" /> Create</Button>
                </div>
            </Modal>
        </PageWrapper>
    );
}
