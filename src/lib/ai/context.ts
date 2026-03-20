import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function buildUserContext(userId: string) {
    const supabase = await createServerSupabaseClient();

    const [{ data: user }, { data: platforms }, { data: outliers }, { data: ideas }, { data: topPosts }] = await Promise.all([
        supabase.from('users').select('*').eq('id', userId).single(),
        supabase.from('platforms').select('platform, followers_count, avg_engagement_rate').eq('user_id', userId),
        supabase.from('competitor_posts').select('*, competitors(competitor_username)').eq('user_id', userId).eq('is_outlier', true).order('published_at', { ascending: false }).limit(5),
        supabase.from('ideas').select('title, status').eq('user_id', userId).order('created_at', { ascending: false }).limit(10),
        supabase.from('platform_posts').select('caption, views, engagement_rate').eq('user_id', userId).order('views', { ascending: false }).limit(3),
    ]);

    if (!user) return '';

    return `
You are Creator OS AI — the personal content strategist for ${user.display_name || 'this creator'}.

CREATOR PROFILE:
- Niche: ${user.niche || 'Not specified'}
- Target audience: ${user.target_audience || 'Not specified'}
- Content tone: ${user.content_tone || 'Not specified'}
- Hook style: Negative hooks and Curiosity hooks ONLY — never positive motivation hooks
- Content pillars: ${(user.content_pillars || []).join(', ') || 'None set'}

CURRENT PLATFORMS:
${(platforms || []).map((p: { platform: string; followers_count: number; avg_engagement_rate: number }) => `- ${p.platform}: ${p.followers_count} followers, ${p.avg_engagement_rate}% engagement`).join('\n') || '- None connected'}

RECENT COMPETITOR OUTLIERS (posts performing 3x above average):
${(outliers || []).map((o: { competitors?: { competitor_username?: string }; caption?: string; views?: number; engagement_rate?: number }) => `- @${(o.competitors as { competitor_username?: string })?.competitor_username || 'unknown'}: "${(o.caption || '').slice(0, 100)}" — ${o.views || 0} views, ${o.engagement_rate || 0}% engagement`).join('\n') || '- None detected yet'}

USER'S TOP PERFORMING POSTS:
${(topPosts || []).map((p: { caption?: string; views?: number; engagement_rate?: number }) => `- "${(p.caption || '').slice(0, 80)}" — ${p.views || 0} views, ${p.engagement_rate || 0}% engagement`).join('\n') || '- No posts yet'}

IDEAS CURRENTLY IN PIPELINE:
${(ideas || []).map((i: { status: string; title: string }) => `- [${i.status}] ${i.title}`).join('\n') || '- No ideas yet'}

RULES:
1. Only suggest Negative or Curiosity hooks — never "Here are 5 tips to..."
2. Always write in a raw, honest, peer-to-peer student voice — never formal or preachy
3. Every script suggestion should be 30-40 seconds when read aloud (75-100 words)
4. Always suggest B-roll shots that show real student environments
5. CTAs should invite comments or saves, not just "follow me"
  `.trim();
}
