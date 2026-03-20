import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { buildUserContext } from '@/lib/ai/context';

export async function POST(req: NextRequest) {
    try {
        if (!process.env.OPENAI_API_KEY) return NextResponse.json({ title: 'Sample Idea', hook: 'Add OPENAI_API_KEY to enable AI', description: '', platform: 'instagram', pillar: '', hook_type: 'negative' });

        const supabase = await createServerSupabaseClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { niche, platform } = await req.json();
        const context = await buildUserContext(user.id);
        const { openai } = await import('@/lib/ai/client');

        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                { role: 'system', content: context + '\n\nGenerate a single content idea. Return JSON with keys: title, hook, description, platform, pillar, hook_type (negative or curiosity). The hook must be scroll-stopping.' },
                { role: 'user', content: `Generate a content idea for niche: ${niche || 'my niche'}, platform: ${platform || 'any'}. Base it on the latest competitor outliers.` },
            ],
            temperature: 0.8,
            max_tokens: 500,
            response_format: { type: 'json_object' },
        });

        const parsed = JSON.parse(response.choices[0]?.message?.content || '{}');
        return NextResponse.json(parsed);
    } catch (error) {
        console.error('Generate idea error:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
