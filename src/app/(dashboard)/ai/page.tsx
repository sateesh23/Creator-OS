'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from '@/components/layout/Header';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Button } from '@/components/ui/Button';
import { createClient } from '@/lib/supabase/client';
import type { AIConversation, AIMessage } from '@/types';
import { Loader2, Send, Plus, MessageSquare, Sparkles, Trash2 } from 'lucide-react';

const MODES = ['STRATEGY', 'HOOKS', 'SCRIPT', 'RESEARCH', 'COMPETITOR'] as const;
const SUGGESTED_PROMPTS = [
    'Plan my content for this week',
    'Generate 5 hooks for [topic] in negative style',
    'Write a 40-second voiceover script',
    'Analyze what my top competitor is doing',
];

export default function AIPage() {
    const [conversations, setConversations] = useState<AIConversation[]>([]);
    const [activeConvo, setActiveConvo] = useState<AIConversation | null>(null);
    const [messages, setMessages] = useState<AIMessage[]>([]);
    const [input, setInput] = useState('');
    const [mode, setMode] = useState<typeof MODES[number]>('STRATEGY');
    const [sending, setSending] = useState(false);
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const fetchConvos = useCallback(async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setLoading(false); return; }
        const { data } = await supabase.from('ai_conversations').select('*').eq('user_id', user.id).order('updated_at', { ascending: false });
        setConversations(data || []);
        if (data?.length && !activeConvo) { setActiveConvo(data[0]); setMessages(data[0].messages || []); }
        setLoading(false);
    }, [activeConvo]);

    useEffect(() => { fetchConvos(); }, [fetchConvos]);
    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    const createNew = async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data } = await supabase.from('ai_conversations').insert({ user_id: user.id, title: 'New Chat', messages: [] }).select().single();
        if (data) { setConversations(p => [data, ...p]); setActiveConvo(data); setMessages([]); }
    };

    const deleteConvo = async (id: string) => {
        await createClient().from('ai_conversations').delete().eq('id', id);
        setConversations(p => p.filter(c => c.id !== id));
        if (activeConvo?.id === id) { setActiveConvo(null); setMessages([]); }
    };

    const sendMessage = async (text?: string) => {
        const msg = text || input.trim();
        if (!msg || !activeConvo) return;
        const userMsg: AIMessage = { role: 'user', content: `[${mode}] ${msg}`, timestamp: new Date().toISOString() };
        const newMsgs = [...messages, userMsg];
        setMessages(newMsgs); setInput(''); setSending(true);
        try {
            const res = await fetch('/api/ai/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: newMsgs, conversationId: activeConvo.id }) });
            const data = res.ok ? await res.json() : { message: 'Error occurred.' };
            const asstMsg: AIMessage = { role: 'assistant', content: data.message || 'No response.', timestamp: new Date().toISOString() };
            setMessages(prev => [...prev, asstMsg]);
            setConversations(prev => prev.map(c => c.id === activeConvo.id ? { ...c, title: newMsgs.length <= 1 ? msg.slice(0, 50) : c.title, messages: [...newMsgs, asstMsg] } : c));
        } catch { setMessages(p => [...p, { role: 'assistant', content: 'Connection failed.' }]); }
        setSending(false);
    };

    if (loading) return <PageWrapper><div className="flex items-center justify-center min-h-[400px]"><Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--accent)' }} /></div></PageWrapper>;

    return (
        <PageWrapper>
            <Header title="AI Assistant" subtitle="Your creative content partner" />
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" style={{ height: 'calc(100vh - 220px)' }}>
                {/* Left: Conversations */}
                <div className="space-y-2 overflow-hidden flex flex-col">
                    <Button onClick={createNew} className="w-full shrink-0"><Plus className="w-4 h-4" /> New Chat</Button>
                    <div className="flex-1 overflow-y-auto space-y-1 mt-3">
                        {conversations.map(c => (
                            <div key={c.id} className="group flex items-center gap-1">
                                <button onClick={() => { setActiveConvo(c); setMessages(c.messages || []); }} className="flex-1 text-left p-2.5 rounded-lg text-sm truncate cursor-pointer transition" style={{ background: activeConvo?.id === c.id ? 'rgba(232,32,58,0.1)' : 'transparent', color: activeConvo?.id === c.id ? 'var(--accent)' : 'var(--text-secondary)' }}>
                                    <MessageSquare className="w-3 h-3 inline mr-1.5" />{c.title || 'New Chat'}
                                </button>
                                <button onClick={() => deleteConvo(c.id)} className="p-1 opacity-0 group-hover:opacity-100 rounded cursor-pointer" style={{ color: 'var(--text-muted)' }}><Trash2 className="w-3 h-3" /></button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right: Chat */}
                <div className="lg:col-span-3 flex flex-col rounded-xl border overflow-hidden" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                    {activeConvo ? (<>
                        {/* Mode selector */}
                        <div className="flex gap-1.5 p-3 border-b overflow-x-auto" style={{ borderColor: 'var(--border)' }}>
                            {MODES.map(m => (
                                <button key={m} onClick={() => setMode(m)} className="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition cursor-pointer" style={{ background: mode === m ? 'rgba(232,32,58,0.1)' : 'transparent', color: mode === m ? 'var(--accent)' : 'var(--text-muted)' }}>{m}</button>
                            ))}
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4">
                            {messages.length === 0 && (
                                <div className="text-center py-12">
                                    <Sparkles className="w-10 h-10 mx-auto mb-4" style={{ color: 'var(--accent)' }} />
                                    <h3 className="font-bold text-white mb-2">How can I help?</h3>
                                    <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>Ask me to generate hooks, scripts, or content ideas.</p>
                                    <div className="flex flex-wrap gap-2 justify-center max-w-md mx-auto">
                                        {SUGGESTED_PROMPTS.map(sp => (
                                            <button key={sp} onClick={() => sendMessage(sp)} className="px-3 py-2 rounded-lg text-xs font-medium border transition cursor-pointer hover:bg-[var(--surface-2)]" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>{sp}</button>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {messages.map((m, i) => (
                                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className="max-w-[80%] px-4 py-3 rounded-xl text-sm whitespace-pre-wrap" style={{ background: m.role === 'user' ? 'var(--accent)' : 'var(--surface-2)', color: 'var(--text-primary)' }}>{m.content}</div>
                                </div>
                            ))}
                            {sending && <div className="flex justify-start"><div className="px-4 py-3 rounded-xl flex items-center gap-2" style={{ background: 'var(--surface-2)' }}><div className="flex gap-1"><div className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'var(--accent)', animationDelay: '0ms' }} /><div className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'var(--accent)', animationDelay: '150ms' }} /><div className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'var(--accent)', animationDelay: '300ms' }} /></div><span className="text-xs" style={{ color: 'var(--text-muted)' }}>Thinking...</span></div></div>}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className="p-4 border-t" style={{ borderColor: 'var(--border)' }}>
                            <div className="flex gap-3">
                                <textarea ref={textareaRef} value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }} placeholder="Type your message..." rows={1} className="flex-1 border rounded-lg px-4 py-3 text-sm focus:outline-none resize-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} />
                                <Button onClick={() => sendMessage()} disabled={!input.trim() || sending}><Send className="w-4 h-4" /></Button>
                            </div>
                        </div>
                    </>) : (
                        <div className="flex-1 flex items-center justify-center"><div className="text-center"><MessageSquare className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--text-muted)' }} /><p style={{ color: 'var(--text-secondary)' }}>Start a new conversation</p><Button onClick={createNew} className="mt-4"><Plus className="w-4 h-4" /> New Chat</Button></div></div>
                    )}
                </div>
            </div>
        </PageWrapper>
    );
}
