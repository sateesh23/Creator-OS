import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { buildUserContext } from '@/lib/ai/context';

export async function POST(req: NextRequest) {
    try {
        const { messages, conversationId } = await req.json();
        if (!messages?.length) return NextResponse.json({ error: 'Messages required' }, { status: 400 });
        if (!process.env.OPENAI_API_KEY) return NextResponse.json({ message: 'AI not configured. Add OPENAI_API_KEY.' });

        const supabase = await createServerSupabaseClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const context = await buildUserContext(user.id);
        const { openai } = await import('@/lib/ai/client');

        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                { role: 'system', content: context },
                ...messages.map((m: { role: string; content: string }) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
            ],
            temperature: 0.7,
            max_tokens: 1000,
        });

        const reply = response.choices[0]?.message?.content || 'No response generated.';

        if (conversationId) {
            await supabase.from('ai_conversations').update({
                messages: [...messages, { role: 'assistant', content: reply, timestamp: new Date().toISOString() }],
                title: messages.length <= 1 ? messages[0].content.slice(0, 50) : undefined,
                updated_at: new Date().toISOString(),
            }).eq('id', conversationId);
        }

        return NextResponse.json({ message: reply });
    } catch (error) {
        console.error('Chat error:', error);
        return NextResponse.json({ message: 'Something went wrong.' }, { status: 500 });
    }
}
