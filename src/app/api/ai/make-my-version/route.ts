import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { buildUserContext } from '@/lib/ai/context';

export async function POST(req: NextRequest) {
    try {
        if (!process.env.OPENAI_API_KEY) return NextResponse.json({ title: 'My Version', hook: 'Add OPENAI_API_KEY', script: '', description: '' });
        const supabase = await createServerSupabaseClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { competitorCaption, competitorPlatform, competitorHandle } = await req.json();
        const context = await buildUserContext(user.id);
        const { openai } = await import('@/lib/ai/client');

        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                { role: 'system', content: context + '\n\nAdapt this competitor post into an original version matching your creator\'s voice, niche, and audience. Change the angle, add personal perspective, and use their preferred hook style. Return JSON: { title, hook, script, description, platform }' },
                { role: 'user', content: `Adapt this competitor post from @${competitorHandle || 'unknown'} (${competitorPlatform || 'social media'}):\n\n"${competitorCaption}"` },
            ],
            temperature: 0.7,
            max_tokens: 1000,
            response_format: { type: 'json_object' },
        });

        const parsed = JSON.parse(response.choices[0]?.message?.content || '{}');
        return NextResponse.json(parsed);
    } catch (error) {
        console.error('Make my version error:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
