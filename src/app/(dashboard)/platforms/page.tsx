'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { createClient } from '@/lib/supabase/client';
import { formatNumber } from '@/lib/utils';
import type { Platform } from '@/types';
import { Loader2, BarChart3, Users, Calendar, RefreshCw } from 'lucide-react';

const PLATFORM_META: Record<string, { name: string; icon: string; color: string }> = {
    instagram: { name: 'Instagram', icon: '📸', color: '#E1306C' },
    youtube: { name: 'YouTube', icon: '🎬', color: '#FF0000' },
    linkedin: { name: 'LinkedIn', icon: '💼', color: '#0077B5' },
    twitter: { name: 'X', icon: '𝕏', color: '#1DA1F2' },
};

export default function PlatformsPage() {
    const router = useRouter();
    const [platforms, setPlatforms] = useState<Platform[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { setLoading(false); return; }
            const { data } = await supabase.from('platforms').select('*').eq('user_id', user.id);
            setPlatforms(data || []);
            setLoading(false);
        };
        load();
    }, []);

    if (loading) return <PageWrapper><div className="flex items-center justify-center min-h-[400px]"><Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--accent)' }} /></div></PageWrapper>;

    const allPlatformKeys = ['instagram', 'youtube', 'linkedin', 'twitter'];
    const displayPlatforms = allPlatformKeys.map(key => {
        const existing = platforms.find(p => p.platform === key);
        return existing || { id: key, platform: key, is_connected: false, followers_count: 0, avg_engagement_rate: 0, posts_count: 0, last_synced_at: null } as Platform;
    });

    return (
        <PageWrapper>
            <Header title="Platforms" subtitle="Manage your connected social media accounts" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {displayPlatforms.map(p => {
                    const meta = PLATFORM_META[p.platform] || { name: p.platform, icon: '📱', color: '#666' };
                    return (
                        <Card key={p.platform} hover style={{ opacity: p.is_connected ? 1 : 0.6 }}>
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ background: `${meta.color}15` }}>{meta.icon}</div>
                                    <div>
                                        <h3 className="font-bold text-white">{meta.name}</h3>
                                        <Badge size="sm" variant={p.is_connected ? 'success' : 'warning'}>{p.is_connected ? 'Connected' : 'Not connected'}</Badge>
                                    </div>
                                </div>
                                {p.last_synced_at && <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Synced {new Date(p.last_synced_at).toLocaleDateString()}</span>}
                            </div>

                            {p.is_connected ? (
                                <>
                                    <div className="grid grid-cols-3 gap-4 mb-4">
                                        <div><p className="text-xl font-bold text-white">{formatNumber(p.followers_count)}</p><p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Followers</p></div>
                                        <div><p className="text-xl font-bold text-white">{Number(p.avg_engagement_rate).toFixed(1)}%</p><p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Engagement</p></div>
                                        <div><p className="text-xl font-bold text-white">{p.posts_count}</p><p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Posts</p></div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button size="sm" onClick={() => router.push(`/platforms/${p.id}`)}><BarChart3 className="w-3.5 h-3.5" /> Analytics</Button>
                                        <Button size="sm" variant="secondary" onClick={() => router.push('/research')}><Users className="w-3.5 h-3.5" /> Competitors</Button>
                                        <Button size="sm" variant="secondary" onClick={() => router.push('/studio')}><Calendar className="w-3.5 h-3.5" /> Schedule</Button>
                                    </div>
                                </>
                            ) : (
                                <Button>Connect {meta.name}</Button>
                            )}
                        </Card>
                    );
                })}
            </div>
        </PageWrapper>
    );
}
