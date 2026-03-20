import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { buildUserContext } from '@/lib/ai/context';

export async function POST(req: NextRequest) {
    try {
        if (!process.env.OPENAI_API_KEY) return NextResponse.json({ hooks: [{ hook: 'Add OPENAI_API_KEY', type: 'negative' }] });
        const supabase = await createServerSupabaseClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { topic, count } = await req.json();
        const context = await buildUserContext(user.id);
        const { openai } = await import('@/lib/ai/client');

        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                { role: 'system', content: context + `\n\nGenerate ${count || 3} scroll-stopping hooks. Use ONLY negative-curiosity or curiosity techniques. Return JSON: { hooks: [{ hook, type }] }` },
                { role: 'user', content: `Generate hooks for: "${topic}"` },
            ],
            temperature: 0.8,
            max_tokens: 800,
            response_format: { type: 'json_object' },
        });

        const parsed = JSON.parse(response.choices[0]?.message?.content || '{"hooks":[]}');
        return NextResponse.json(parsed);
    } catch (error) {
        console.error('Hooks error:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
