import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { buildUserContext } from '@/lib/ai/context';

export async function POST(req: NextRequest) {
    try {
        if (!process.env.OPENAI_API_KEY) return NextResponse.json({ improved: 'Add OPENAI_API_KEY to enable AI.' });
        const supabase = await createServerSupabaseClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { section, content, action } = await req.json();
        const context = await buildUserContext(user.id);
        const { openai } = await import('@/lib/ai/client');

        const prompts: Record<string, string> = {
            'improve-hook': 'Rewrite this hook to be more scroll-stopping. Use negative-curiosity or bold contrarian technique. Return only the improved hook text.',
            'strengthen-cta': 'Rewrite this CTA to drive more comments or saves. Make it feel urgent but not pushy. Return only the improved CTA text.',
            'make-emotional': 'Rewrite this script section to be more emotionally impactful. Add vulnerability, contrast, or tension. Return only the improved text.',
            'suggest-broll': 'Suggest 5-7 specific B-roll shot ideas for this script. Be concrete (e.g., "close-up of hands typing on laptop"). Return only the shot list.',
        };

        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                { role: 'system', content: context },
                { role: 'user', content: `${prompts[action] || 'Improve this content.'}\n\nSection: ${section}\nCurrent content:\n${content}` },
            ],
            temperature: 0.7,
            max_tokens: 500,
        });

        return NextResponse.json({ improved: response.choices[0]?.message?.content || '' });
    } catch (error) {
        console.error('Improve error:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
