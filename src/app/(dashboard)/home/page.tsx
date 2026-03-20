'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { createClient } from '@/lib/supabase/client';
import { formatNumber } from '@/lib/utils';
import type { Platform, Idea, Competitor, CompetitorPost } from '@/types';
import { IDEA_STATUS_LABELS } from '@/types';
import { Users, Eye, Lightbulb, TrendingUp, ArrowRight, Zap, Loader2, Plus, PenTool, Search, RefreshCw, Sparkles, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function HomePage() {
    const router = useRouter();
    const [platforms, setPlatforms] = useState<Platform[]>([]);
    const [ideas, setIdeas] = useState<Idea[]>([]);
    const [competitors, setCompetitors] = useState<Competitor[]>([]);
    const [outliers, setOutliers] = useState<CompetitorPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [displayName, setDisplayName] = useState('');
    const [aiSuggestion, setAiSuggestion] = useState('');
    const [loadingAi, setLoadingAi] = useState(false);
    const [greeting, setGreeting] = useState('Welcome');
    const [dateStr, setDateStr] = useState('');

    useEffect(() => {
        // Set time-dependent values client-side only to avoid hydration mismatch
        const h = new Date().getHours();
        setGreeting(h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening');
        setDateStr(new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }));
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { setLoading(false); return; }

            const { data: profile } = await supabase.from('users').select('display_name').eq('id', user.id).single();
            setDisplayName(profile?.display_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Creator');

            const [pRes, iRes, cRes, oRes] = await Promise.all([
                supabase.from('platforms').select('*').eq('user_id', user.id),
                supabase.from('ideas').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
                supabase.from('competitors').select('*').eq('user_id', user.id),
                supabase.from('competitor_posts').select('*, competitors(competitor_username, avatar_url)').eq('user_id', user.id).eq('is_outlier', true).order('published_at', { ascending: false }).limit(5),
            ]);

            setPlatforms(pRes.data || []);
            setIdeas(iRes.data || []);
            setCompetitors(cRes.data || []);
            setOutliers(oRes.data || []);
            setLoading(false);
        };
        fetchData();
    }, []);

    const generateAiSuggestion = async () => {
        setLoadingAi(true);
        try {
            const res = await fetch('/api/ai/generate-idea', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
            if (res.ok) { const data = await res.json(); setAiSuggestion(`💡 ${data.title || 'Content idea'}: ${data.hook || data.description || ''}`); }
        } catch { setAiSuggestion('Could not generate suggestion.'); }
        setLoadingAi(false);
    };

    if (loading) return <PageWrapper><div className="flex items-center justify-center min-h-[400px]"><Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--accent)' }} /></div></PageWrapper>;

    const totalFollowers = platforms.reduce((s, p) => s + (p.followers_count || 0), 0);
    const avgEng = platforms.length > 0 ? (platforms.reduce((s, p) => s + Number(p.avg_engagement_rate || 0), 0) / platforms.length) : 0;
    const readyIdeas = ideas.filter(i => i.status === 'ready').length;

    const statusCounts: Record<string, number> = {};
    for (const i of ideas) statusCounts[i.status] = (statusCounts[i.status] || 0) + 1;

    const stats = [
        { label: 'Total Followers', value: formatNumber(totalFollowers), icon: Users, color: '#3B82F6', delta: '+4.2%', up: true },
        { label: 'Avg Engagement', value: `${avgEng.toFixed(1)}%`, icon: Eye, color: '#22C55E', delta: '+0.8%', up: true },
        { label: 'Outliers This Week', value: outliers.length.toString(), icon: Zap, color: '#A855F7', delta: outliers.length > 0 ? `+${outliers.length}` : '0', up: outliers.length > 0 },
        { label: 'Ideas Ready to Post', value: readyIdeas.toString(), icon: Lightbulb, color: '#F97316', delta: readyIdeas > 0 ? `${readyIdeas}` : '0', up: true },
    ];

    const platformLabels: Record<string, { name: string; icon: string }> = {
        instagram: { name: 'Instagram', icon: '📸' }, youtube: { name: 'YouTube', icon: '🎬' }, linkedin: { name: 'LinkedIn', icon: '💼' }, twitter: { name: 'X', icon: '𝕏' },
    };

    return (
        <PageWrapper>
            {/* Greeting */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-white">{greeting}, {displayName}.</h1>
                {dateStr && <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>{dateStr}</p>}
                <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>You have {outliers.length} new outlier{outliers.length !== 1 ? 's' : ''} and {readyIdeas} idea{readyIdeas !== 1 ? 's' : ''} ready.</p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap gap-3 mb-8">
                {[
                    { label: '+ New Idea', icon: Plus, href: '/ideas' },
                    { label: 'Write Script', icon: PenTool, href: '/studio' },
                    { label: 'Add Competitor', icon: Search, href: '/research' },
                    { label: 'Sync Now', icon: RefreshCw, href: '#' },
                ].map(a => {
                    const Icon = a.icon;
                    return <Button key={a.label} variant="secondary" size="sm" onClick={() => router.push(a.href)}><Icon className="w-3.5 h-3.5" /> {a.label}</Button>;
                })}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {stats.map(s => {
                    const Icon = s.icon;
                    return (
                        <Card key={s.label} style={{ borderLeft: `3px solid ${s.color}` }}>
                            <div className="flex items-center justify-between mb-2">
                                <Icon className="w-5 h-5" style={{ color: s.color }} />
                                <span className="flex items-center gap-0.5 text-xs font-medium" style={{ color: s.up ? 'var(--success)' : 'var(--error)' }}>
                                    {s.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}{s.delta}
                                </span>
                            </div>
                            <p className="text-[28px] font-bold text-white leading-tight">{s.value}</p>
                            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{s.label}</p>
                        </Card>
                    );
                })}
            </div>

            {/* Platform Strip */}
            {platforms.length > 0 && (
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-white">Platform Performance</h2>
                        <button onClick={() => router.push('/platforms')} className="text-xs font-medium flex items-center gap-1 cursor-pointer" style={{ color: 'var(--accent)' }}>View All <ArrowRight className="w-3 h-3" /></button>
                    </div>
                    <Card className="overflow-x-auto">
                        <table className="w-full">
                            <thead><tr className="text-left">
                                {['Platform', 'Followers', 'Engagement', 'Posts', 'Top Post'].map(h => <th key={h} className="pb-3 text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{h}</th>)}
                            </tr></thead>
                            <tbody>
                                {platforms.map(p => {
                                    const meta = platformLabels[p.platform] || { name: p.platform, icon: '📱' };
                                    return (
                                        <tr key={p.id} className="border-t cursor-pointer hover:bg-[var(--surface-2)] transition" style={{ borderColor: 'var(--border)' }} onClick={() => router.push(`/platforms/${p.id}`)}>
                                            <td className="py-3"><div className="flex items-center gap-2"><span>{meta.icon}</span><span className="text-sm font-medium text-white">{meta.name}</span></div></td>
                                            <td className="py-3 text-sm text-white">{formatNumber(p.followers_count)}</td>
                                            <td className="py-3 text-sm text-white">{Number(p.avg_engagement_rate).toFixed(1)}%</td>
                                            <td className="py-3 text-sm text-white">{p.posts_count}</td>
                                            <td className="py-3 text-xs truncate max-w-[200px]" style={{ color: 'var(--text-secondary)' }}>—</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </Card>
                </div>
            )}

            {/* Outlier Feed */}
            {outliers.length > 0 && (
                <div className="mb-8">
                    <div className="flex items-center gap-2 mb-4"><Zap className="w-5 h-5" style={{ color: 'var(--accent)' }} /><h2 className="text-lg font-bold text-white">Recent Outliers</h2></div>
                    <div className="space-y-3">
                        {outliers.map(post => (
                            <Card key={post.id} className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0" style={{ background: 'var(--surface-2)' }}>
                                    👤
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm text-white line-clamp-2">{post.hook_text || post.caption?.slice(0, 100) || 'Untitled'}</p>
                                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{formatNumber(post.views)} views · {Number(post.engagement_rate).toFixed(1)}% engagement</p>
                                </div>
                                <Badge variant="purple">OUTLIER</Badge>
                                <Button size="sm" onClick={() => router.push('/ai')}>Make My Version</Button>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pipeline Mini */}
                <Card>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-white">Ideas Pipeline</h3>
                        <button onClick={() => router.push('/ideas')} className="text-xs font-medium cursor-pointer" style={{ color: 'var(--accent)' }}>Open Ideas Board</button>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                        {(['idea', 'scripting', 'ready', 'scheduled', 'published'] as const).map(s => (
                            <div key={s} className="text-center p-3 rounded-lg" style={{ background: 'var(--surface-2)' }}>
                                <p className="text-xl font-bold text-white">{statusCounts[s] || 0}</p>
                                <p className="text-[10px] uppercase tracking-wider mt-1" style={{ color: 'var(--text-muted)' }}>{IDEA_STATUS_LABELS[s]}</p>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* AI Suggestion */}
                <Card style={{ borderColor: aiSuggestion ? 'var(--accent)' : undefined }}>
                    <div className="flex items-center gap-2 mb-4"><Sparkles className="w-5 h-5" style={{ color: 'var(--accent)' }} /><h3 className="font-bold text-white">AI Content Suggestion</h3></div>
                    {aiSuggestion ? (
                        <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>{aiSuggestion}</p>
                    ) : (
                        <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>Get a personalized content idea based on your latest competitor outliers.</p>
                    )}
                    <Button size="sm" onClick={generateAiSuggestion} loading={loadingAi}><Sparkles className="w-3.5 h-3.5" /> {aiSuggestion ? "Generate More" : "Generate Idea"}</Button>
                </Card>
            </div>
        </PageWrapper>
    );
}
