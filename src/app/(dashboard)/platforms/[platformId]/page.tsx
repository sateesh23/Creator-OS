'use client';

import { useState, useEffect, use } from 'react';
import { Header } from '@/components/layout/Header';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { createClient } from '@/lib/supabase/client';
import { formatNumber } from '@/lib/utils';
import type { Platform, PlatformPost, Competitor } from '@/types';
import { useRouter } from 'next/navigation';
import { Loader2, ArrowLeft, TrendingUp, Eye, Users, BarChart3 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const TABS = ['Overview', 'Posts', 'Competitors', 'Re-create', 'Calendar', 'Analytics'] as const;

// Mock chart data
// Deterministic seeded pseudo-random for consistent SSR/client rendering
let _seed = 123;
const seededRandom = () => { _seed = (_seed * 16807 + 0) % 2147483647; return (_seed - 1) / 2147483646; };
const followerData = Array.from({ length: 30 }, (_, i) => ({ day: i + 1, followers: 5000 + Math.floor(seededRandom() * 500) + i * 50 }));
const engData = Array.from({ length: 30 }, (_, i) => ({ day: i + 1, rate: 3 + seededRandom() * 2 }));

export default function PlatformDetailPage({ params }: { params: Promise<{ platformId: string }> }) {
    const { platformId } = use(params);
    const router = useRouter();
    const [platform, setPlatform] = useState<Platform | null>(null);
    const [posts, setPosts] = useState<PlatformPost[]>([]);
    const [competitors, setCompetitors] = useState<Competitor[]>([]);
    const [tab, setTab] = useState<typeof TABS[number]>('Overview');
    const [loading, setLoading] = useState(true);
    const [postFilter, setPostFilter] = useState<'all' | 'top' | 'outliers'>('all');
    const [sortBy, setSortBy] = useState<'views' | 'date' | 'engagement'>('date');

    useEffect(() => {
        const load = async () => {
            const supabase = createClient();
            const [{ data: plat }, { data: postData }, { data: compData }] = await Promise.all([
                supabase.from('platforms').select('*').eq('id', platformId).single(),
                supabase.from('platform_posts').select('*').eq('platform_id', platformId).order('posted_at', { ascending: false }),
                supabase.from('competitors').select('*'),
            ]);
            setPlatform(plat); setPosts(postData || []); setCompetitors((compData || []).filter(c => c.platform === plat?.platform));
            setLoading(false);
        };
        load();
    }, [platformId]);

    if (loading) return <PageWrapper><div className="flex items-center justify-center min-h-[400px]"><Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--accent)' }} /></div></PageWrapper>;
    if (!platform) return <PageWrapper><p>Platform not found.</p></PageWrapper>;

    const NAMES: Record<string, string> = { instagram: 'Instagram', youtube: 'YouTube', linkedin: 'LinkedIn', twitter: 'X' };

    const filteredPosts = posts.filter(p => {
        if (postFilter === 'top') return (p.views || 0) > (posts.reduce((s, x) => s + (x.views || 0), 0) / posts.length);
        if (postFilter === 'outliers') return p.is_outlier;
        return true;
    }).sort((a, b) => {
        if (sortBy === 'views') return (b.views || 0) - (a.views || 0);
        if (sortBy === 'engagement') return Number(b.engagement_rate || 0) - Number(a.engagement_rate || 0);
        return new Date(b.posted_at || 0).getTime() - new Date(a.posted_at || 0).getTime();
    });

    return (
        <PageWrapper>
            <button onClick={() => router.push('/platforms')} className="flex items-center gap-2 text-sm mb-6 cursor-pointer transition-colors hover:text-white" style={{ color: 'var(--text-secondary)' }}><ArrowLeft className="w-4 h-4" /> Back to Platforms</button>
            <Header title={NAMES[platform.platform] || platform.platform} subtitle={`@${platform.platform_username || 'Connected'} · ${formatNumber(platform.followers_count)} followers`} />

            {/* Tabs */}
            <div className="flex gap-1 mb-6 overflow-x-auto">{TABS.map(t => <button key={t} onClick={() => setTab(t)} className="px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition cursor-pointer" style={{ background: tab === t ? 'rgba(232,32,58,0.1)' : 'transparent', color: tab === t ? 'var(--accent)' : 'var(--text-secondary)' }}>{t}</button>)}</div>

            {tab === 'Overview' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[{ label: 'Followers', value: formatNumber(platform.followers_count), icon: Users, color: '#3B82F6' }, { label: 'Engagement', value: `${Number(platform.avg_engagement_rate).toFixed(1)}%`, icon: TrendingUp, color: '#22C55E' }, { label: 'Posts', value: platform.posts_count?.toString() || '0', icon: Eye, color: '#A855F7' }, { label: 'Avg Views', value: posts.length > 0 ? formatNumber(Math.round(posts.reduce((s, p) => s + (p.views || 0), 0) / posts.length)) : '0', icon: BarChart3, color: '#F97316' }].map(s => { const Icon = s.icon; return <Card key={s.label}><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${s.color}15` }}><Icon className="w-5 h-5" style={{ color: s.color }} /></div><div><p className="text-2xl font-bold text-white">{s.value}</p><p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{s.label}</p></div></div></Card>; })}
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card><h3 className="font-bold text-white mb-4">Follower Growth (30 days)</h3><div className="h-[200px]"><ResponsiveContainer width="100%" height="100%"><AreaChart data={followerData}><defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--accent)" stopOpacity={0.3} /><stop offset="100%" stopColor="var(--accent)" stopOpacity={0} /></linearGradient></defs><XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} /><YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} /><Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }} /><Area type="monotone" dataKey="followers" stroke="var(--accent)" fill="url(#fg)" /></AreaChart></ResponsiveContainer></div></Card>
                        <Card><h3 className="font-bold text-white mb-4">Engagement Rate Trend</h3><div className="h-[200px]"><ResponsiveContainer width="100%" height="100%"><LineChart data={engData}><XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} /><YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} /><Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }} /><Line type="monotone" dataKey="rate" stroke="#22C55E" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></div></Card>
                    </div>
                </div>
            )}

            {tab === 'Posts' && (
                <div>
                    <div className="flex gap-2 mb-4 flex-wrap">
                        {[{ id: 'all' as const, label: 'All' }, { id: 'top' as const, label: 'Top Performing' }, { id: 'outliers' as const, label: 'Outliers Only' }].map(f => <button key={f.id} onClick={() => setPostFilter(f.id)} className="px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer" style={{ background: postFilter === f.id ? 'rgba(232,32,58,0.1)' : 'var(--surface)', color: postFilter === f.id ? 'var(--accent)' : 'var(--text-secondary)' }}>{f.label}</button>)}
                        <select value={sortBy} onChange={e => setSortBy(e.target.value as typeof sortBy)} className="ml-auto border rounded-lg px-3 py-1.5 text-xs focus:outline-none" style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}><option value="date">Recent</option><option value="views">Most Views</option><option value="engagement">Top Engagement</option></select>
                    </div>
                    <Card className="overflow-x-auto">
                        <table className="w-full text-sm"><thead><tr className="text-left">{['Caption', 'Views', 'Likes', 'Comments', 'Engagement', 'Date', ''].map(h => <th key={h} className="pb-3 text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{h}</th>)}</tr></thead>
                            <tbody>{filteredPosts.map(p => (
                                <tr key={p.id} className="border-t" style={{ borderColor: 'var(--border)' }}>
                                    <td className="py-3 max-w-[200px] truncate text-white">{p.caption?.slice(0, 60) || '—'}</td>
                                    <td className="py-3" style={{ color: 'var(--text-secondary)' }}>{formatNumber(p.views)}</td>
                                    <td className="py-3" style={{ color: 'var(--text-secondary)' }}>{formatNumber(p.likes_count)}</td>
                                    <td className="py-3" style={{ color: 'var(--text-secondary)' }}>{formatNumber(p.comments_count)}</td>
                                    <td className="py-3" style={{ color: 'var(--text-secondary)' }}>{Number(p.engagement_rate).toFixed(1)}%</td>
                                    <td className="py-3" style={{ color: 'var(--text-muted)' }}>{p.posted_at ? new Date(p.posted_at).toLocaleDateString() : '—'}</td>
                                    <td className="py-3">{p.is_outlier && <Badge size="sm" variant="purple">OUTLIER</Badge>}</td>
                                </tr>
                            ))}</tbody>
                        </table>
                        {filteredPosts.length === 0 && <p className="text-center py-8 text-sm" style={{ color: 'var(--text-muted)' }}>No posts found.</p>}
                    </Card>
                </div>
            )}

            {tab === 'Competitors' && (
                <div className="space-y-3">{competitors.length === 0 ? <Card><p className="text-center py-8 text-sm" style={{ color: 'var(--text-muted)' }}>No competitors tracked on this platform.</p></Card> : competitors.map(c => (
                    <Card key={c.id} hover onClick={() => router.push(`/research/${c.id}`)} className="flex items-center justify-between">
                        <div className="flex items-center gap-3"><div className="w-9 h-9 rounded-full flex items-center justify-center text-sm" style={{ background: 'var(--surface-2)' }}>👤</div><div><p className="text-sm font-medium text-white">@{c.competitor_username}</p><p className="text-xs" style={{ color: 'var(--text-muted)' }}>{formatNumber(c.followers_count)} followers</p></div></div>
                        <Badge size="sm">{Number(c.avg_engagement_rate).toFixed(1)}%</Badge>
                    </Card>
                ))}</div>
            )}

            {tab === 'Re-create' && (
                <Card className="text-center py-12"><p className="text-lg font-bold text-white mb-2">Re-create Competitor Content</p><p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>Select a competitor post to generate your adapted version using AI.</p><Button onClick={() => router.push('/research')}>Browse Competitor Posts</Button></Card>
            )}

            {tab === 'Calendar' && (
                <Card className="text-center py-12"><p className="text-lg font-bold text-white mb-2">Content Calendar</p><p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>View and manage your scheduled posts for this platform.</p><Button onClick={() => router.push('/studio')}>Open Studio Calendar</Button></Card>
            )}

            {tab === 'Analytics' && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[{ label: 'Reach', value: formatNumber(Math.round(platform.followers_count * 0.3)), color: '#3B82F6' }, { label: 'Impressions', value: formatNumber(Math.round(platform.followers_count * 1.2)), color: '#22C55E' }, { label: 'Save Rate', value: '4.2%', color: '#A855F7' }, { label: 'Share Rate', value: '1.8%', color: '#F97316' }].map(s => <Card key={s.label}><p className="text-2xl font-bold text-white">{s.value}</p><p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{s.label}</p><div className="w-full h-1 rounded-full mt-2" style={{ background: 'var(--surface-2)' }}><div className="h-1 rounded-full" style={{ width: '60%', background: s.color }} /></div></Card>)}
                </div>
            )}
        </PageWrapper>
    );
}
