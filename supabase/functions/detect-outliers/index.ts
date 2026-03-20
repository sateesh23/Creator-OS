// Supabase Edge Function: Outlier Detection
// Run every 6 hours via pg_cron or scheduled trigger
//
// Deploy: supabase functions deploy detect-outliers
// Schedule: SELECT cron.schedule('detect-outliers', '0 */6 * * *', $$...$$);

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

Deno.serve(async () => {
    try {
        // Get all competitors
        const { data: competitors } = await supabase
            .from('competitors')
            .select('id, user_id, competitor_username, platform');

        if (!competitors?.length) {
            return new Response(JSON.stringify({ message: 'No competitors to check' }), { status: 200 });
        }

        let newOutliers = 0;

        for (const competitor of competitors) {
            // 1. Fetch last 30 posts for this competitor
            const { data: posts } = await supabase
                .from('competitor_posts')
                .select('id, views, is_outlier')
                .eq('competitor_id', competitor.id)
                .order('published_at', { ascending: false })
                .limit(30);

            if (!posts?.length) continue;

            // 2. Calculate average views
            const avgViews = posts.reduce((sum, p) => sum + (p.views || 0), 0) / posts.length;
            const outlierThreshold = avgViews * 3;

            // 3. Flag posts where views > 3x average as outliers
            for (const post of posts) {
                const shouldBeOutlier = (post.views || 0) > outlierThreshold;

                if (shouldBeOutlier && !post.is_outlier) {
                    // Mark as outlier
                    await supabase
                        .from('competitor_posts')
                        .update({ is_outlier: true })
                        .eq('id', post.id);

                    // 4. Create notification for user
                    await supabase.from('notifications').insert({
                        user_id: competitor.user_id,
                        type: 'outlier_detected',
                        title: 'New Outlier Detected!',
                        message: `@${competitor.competitor_username} on ${competitor.platform} has a post with ${post.views} views (3x above their average of ${Math.round(avgViews)}).`,
                        link: `/research/${competitor.id}`,
                    });

                    newOutliers++;
                }
            }
        }

        return new Response(
            JSON.stringify({ message: `Checked ${competitors.length} competitors, found ${newOutliers} new outliers.` }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
    } catch (error) {
        console.error('Outlier detection error:', error);
        return new Response(
            JSON.stringify({ error: 'Detection failed' }),
            { status: 500 }
        );
    }
});
