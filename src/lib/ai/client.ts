import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export { openai };

export async function generateWithContext(
    userMessage: string,
    systemContext: string,
    stream: boolean = false
) {
    return openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
            { role: 'system', content: systemContext },
            { role: 'user', content: userMessage },
        ],
        stream,
        max_tokens: 1000,
        temperature: 0.7,
    });
}

export async function generateCompletion(
    systemPrompt: string,
    userMessage: string,
    options?: { temperature?: number; maxTokens?: number }
) {
    const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage },
        ],
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 1000,
    });

    return response.choices[0]?.message?.content || '';
}
