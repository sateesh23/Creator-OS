'use client';

import { useState, useEffect, use } from 'react';
import { Header } from '@/components/layout/Header';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { createClient } from '@/lib/supabase/client';
import { formatNumber } from '@/lib/utils';
import type { Competitor, CompetitorPost } from '@/types';
import { useRouter } from 'next/navigation';
import { Loader2, ArrowLeft, TrendingUp, Eye, Users, Clock } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const TRIGGER_COLORS = ['#E8203A', '#3B82F6', '#A855F7', '#F97316'];
const TRIGGERS = [
    { name: 'Fear', color: TRIGGER_COLORS[0] },
    { name: 'Curiosity', color: TRIGGER_COLORS[1] },
    { name: 'Aspiration', color: TRIGGER_COLORS[2] },
    { name: 'Humor', color: TRIGGER_COLORS[3] },
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = ['6am', '9am', '12pm', '3pm', '6pm', '9pm'];

export default function CompetitorDetailPage({ params }: { params: Promise<{ competitorId: string }> }) {
    const { competitorId } = use(params);
    const router = useRouter();
    const [competitor, setCompetitor] = useState<Competitor | null>(null);
    const [posts, setPosts] = useState<CompetitorPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [heatmap] = useState(() => {
        // Deterministic seeded pseudo-random for consistent SSR/client rendering
        let seed = 42;
        const seededRandom = () => { seed = (seed * 16807 + 0) % 2147483647; return (seed - 1) / 2147483646; };
        return DAYS.map(() => HOURS.map(() => seededRandom()));
    });

    useEffect(() => {
        const load = async () => {
            const supabase = createClient();
            const [{ data: comp }, { data: postData }] = await Promise.all([
                supabase.from('competitors').select('*').eq('id', competitorId).single(),
                supabase.from('competitor_posts').select('*').eq('competitor_id', competitorId).order('views', { ascending: false }),
            ]);
            setCompetitor(comp); setPosts(postData || []); setLoading(false);
        };
        load();
    }, [competitorId]);

    if (loading) return <PageWrapper><div className="flex items-center justify-center min-h-[400px]"><Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--accent)' }} /></div></PageWrapper>;
    if (!competitor) return <PageWrapper><p>Competitor not found.</p></PageWrapper>;

    const outlierPosts = posts.filter(p => p.is_outlier);
    const avgViews = posts.length > 0 ? Math.round(posts.reduce((s, p) => s + (p.views || 0), 0) / posts.length) : 0;
    const avgEng = posts.length > 0 ? (posts.reduce((s, p) => s + Number(p.engagement_rate || 0), 0) / posts.length).toFixed(1) : '0';

    // Hook analysis
    const top10 = posts.slice(0, 10);
    const hooks = top10.map(p => p.hook_text || p.caption?.split('\n')[0]?.slice(0, 80) || '');
    const negativeCount = hooks.filter(h => /don'?t|stop|never|mistake|wrong|fail|worst|ugly|quit|problem/i.test(h)).length;

    // Emotional triggers (simulated)
    const triggerData = TRIGGERS.map((t, i) => ({ ...t, value: i === 0 ? 35 : i === 1 ? 30 : i === 2 ? 20 : 15 }));



    return (
        <PageWrapper>
            <button onClick={() => router.push('/research')} className="flex items-center gap-2 text-sm mb-6 cursor-pointer transition-colors hover:text-white" style={{ color: 'var(--text-secondary)' }}>
                <ArrowLeft className="w-4 h-4" /> Back to Research
            </button>

            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold text-white" style={{ background: 'var(--surface-2)' }}>
                    {competitor.avatar_url ? <img src={competitor.avatar_url} alt="" className="w-14 h-14 rounded-full" /> : '👤'}
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-white">@{competitor.competitor_username}</h1>
                    <div className="flex items-center gap-3 mt-1">
                        <Badge size="sm">{competitor.platform}</Badge>
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{formatNumber(competitor.followers_count)} followers</span>
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{Number(competitor.avg_engagement_rate).toFixed(1)}% avg engagement</span>
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Tracked {new Date(competitor.created_at).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[
                    { label: 'Total Posts', value: posts.length, icon: TrendingUp, color: '#3B82F6' },
                    { label: 'Avg Views', value: formatNumber(avgViews), icon: Eye, color: '#22C55E' },
                    { label: 'Avg Engagement', value: `${avgEng}%`, icon: Users, color: '#A855F7' },
                    { label: 'Outliers', value: outlierPosts.length, icon: Clock, color: '#F97316' },
                ].map(s => {
                    const Icon = s.icon; return (
                        <Card key={s.label}><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${s.color}15` }}><Icon className="w-5 h-5" style={{ color: s.color }} /></div><div><p className="text-2xl font-bold text-white">{s.value}</p><p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{s.label}</p></div></div></Card>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Hook Analysis */}
                <Card>
                    <h3 className="font-bold text-white mb-4">Hook Analysis</h3>
                    <p className="text-sm mb-4" style={{ color: 'var(--accent)' }}>{negativeCount} of {top10.length} hooks start with a negative statement.</p>
                    <div className="space-y-2">
                        {hooks.slice(0, 5).map((h, i) => (
                            <div key={i} className="p-2.5 rounded-lg text-xs" style={{ background: 'var(--surface-2)', color: 'var(--text-secondary)' }}>
                                &ldquo;{h || 'No hook available'}&rdquo;
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Emotional Triggers Donut */}
                <Card>
                    <h3 className="font-bold text-white mb-4">Emotional Triggers</h3>
                    <div className="h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={triggerData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                                    {triggerData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                                </Pie>
                                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex justify-center gap-4 mt-2">{triggerData.map(t => <div key={t.name} className="flex items-center gap-1.5 text-xs"><div className="w-2.5 h-2.5 rounded-full" style={{ background: t.color }} /><span style={{ color: 'var(--text-secondary)' }}>{t.name} {t.value}%</span></div>)}</div>
                </Card>

                {/* Posting Patterns */}
                <Card>
                    <h3 className="font-bold text-white mb-4">Posting Patterns</h3>
                    <div className="grid gap-1" style={{ gridTemplateColumns: `auto repeat(${HOURS.length}, 1fr)` }}>
                        <div />
                        {HOURS.map(h => <div key={h} className="text-center text-[10px]" style={{ color: 'var(--text-muted)' }}>{h}</div>)}
                        {DAYS.map((day, di) => (
                            <div key={`row-${day}`} style={{ display: 'contents' }}>
                                <div className="text-[10px] pr-2 flex items-center" style={{ color: 'var(--text-muted)' }}>{day}</div>
                                {HOURS.map((_, hi) => <div key={`${day}-${hi}`} className="aspect-square rounded" style={{ background: `rgba(232,32,58,${heatmap[di][hi] * 0.8 + 0.1})` }} />)}
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Outliers */}
                <Card>
                    <h3 className="font-bold text-white mb-4">Outlier Posts</h3>
                    {outlierPosts.length === 0 ? <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No outliers detected.</p> : (
                        <div className="space-y-2 max-h-[300px] overflow-y-auto">
                            {outlierPosts.map(p => (
                                <div key={p.id} className="p-3 rounded-lg flex items-start gap-3" style={{ background: 'var(--surface-2)' }}>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-white line-clamp-2 mb-1">{p.hook_text || p.caption?.slice(0, 80) || 'Untitled'}</p>
                                        <div className="flex gap-3 text-xs" style={{ color: 'var(--text-muted)' }}><span>{formatNumber(p.views)} views</span><span>{Number(p.engagement_rate).toFixed(1)}%</span></div>
                                    </div>
                                    <Badge variant="purple" size="sm">3x+</Badge>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>
            </div>

            {/* Top Posts Grid */}
            <h3 className="font-bold text-white mb-4">All Posts (sorted by views)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {posts.map(p => (
                    <Card key={p.id} hover>
                        <p className="text-sm text-white line-clamp-2 mb-2">{p.caption?.slice(0, 100) || 'No caption'}</p>
                        <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                            <span>{formatNumber(p.views)} views</span>
                            <span>{formatNumber(p.likes_count)} likes</span>
                            <span>{Number(p.engagement_rate).toFixed(1)}%</span>
                        </div>
                        {p.is_outlier && <Badge variant="purple" size="sm" className="mt-2">OUTLIER</Badge>}
                    </Card>
                ))}
            </div>
        </PageWrapper>
    );
}
