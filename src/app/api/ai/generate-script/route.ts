import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { buildUserContext } from '@/lib/ai/context';

export async function POST(req: NextRequest) {
    try {
        if (!process.env.OPENAI_API_KEY) return NextResponse.json({ hook: 'Add OPENAI_API_KEY', script: 'AI not configured.', broll_notes: '', cta: '' });
        const supabase = await createServerSupabaseClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { title, hook, platform } = await req.json();
        const context = await buildUserContext(user.id);
        const { openai } = await import('@/lib/ai/client');

        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                { role: 'system', content: context + '\n\nYou are a short-form video script writer. Write a 30-40 second script (75-100 words). Return JSON: { hook, script, broll_notes, cta }. The hook must stop the scroll in 3 seconds.' },
                { role: 'user', content: `Write a script for: "${title}"\nPlatform: ${platform || 'general'}\nOpening hook: ${hook || 'Generate one'}` },
            ],
            temperature: 0.7,
            max_tokens: 1500,
            response_format: { type: 'json_object' },
        });

        const parsed = JSON.parse(response.choices[0]?.message?.content || '{}');
        return NextResponse.json(parsed);
    } catch (error) {
        console.error('Script error:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
