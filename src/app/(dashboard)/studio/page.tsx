'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from '@/components/layout/Header';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { createClient } from '@/lib/supabase/client';
import type { Idea, Script } from '@/types';
import { Loader2, Sparkles, Check, Save, Clock, ChevronDown, FileText, Calendar as CalIcon } from 'lucide-react';

const AI_ACTIONS = [
    { id: 'improve-hook', label: 'Improve Hook', section: 'hook' },
    { id: 'strengthen-cta', label: 'Strengthen CTA', section: 'cta' },
    { id: 'make-emotional', label: 'Make More Emotional', section: 'voiceover' },
    { id: 'suggest-broll', label: 'Suggest B-Roll Shots', section: 'broll_notes' },
];

export default function StudioPage() {
    const [tab, setTab] = useState<'editor' | 'calendar'>('editor');
    const [ideas, setIdeas] = useState<Idea[]>([]);
    const [selectedIdea, setSelectedIdea] = useState<Idea | null>(null);
    const [script, setScript] = useState({ hook: '', voiceover: '', broll_notes: '', cta: '' });
    const [scripts, setScripts] = useState<Script[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [lastSaved, setLastSaved] = useState<Date | null>(null);
    const [suggestion, setSuggestion] = useState('');
    const [aiLoading, setAiLoading] = useState('');
    const [showVersions, setShowVersions] = useState(false);
    const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const scriptRef = useRef(script);
    scriptRef.current = script;

    useEffect(() => {
        const load = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { setLoading(false); return; }
            const [{ data: ideaData }, { data: scriptData }] = await Promise.all([
                supabase.from('ideas').select('*').eq('user_id', user.id).in('status', ['scripting', 'idea']).order('created_at', { ascending: false }),
                supabase.from('scripts').select('*').eq('user_id', user.id).order('version', { ascending: false }),
            ]);
            setIdeas(ideaData || []);
            setScripts(scriptData || []);
            if (ideaData?.[0]) { selectIdea(ideaData[0], scriptData || []); }
            setLoading(false);
        };
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const selectIdea = (idea: Idea, allScripts?: Script[]) => {
        setSelectedIdea(idea);
        const ideaScripts = (allScripts || scripts).filter(s => s.idea_id === idea.id);
        if (ideaScripts.length > 0) {
            const latest = ideaScripts[0];
            setScript({ hook: latest.hook || '', voiceover: latest.voiceover || '', broll_notes: latest.broll_notes || '', cta: latest.cta || '' });
        } else {
            setScript({ hook: idea.hook || '', voiceover: '', broll_notes: '', cta: '' });
        }
    };

    // Word count & duration
    const wordCount = script.voiceover.split(/\s+/).filter(Boolean).length;
    const duration = Math.ceil(wordCount / 2.5);

    // Auto-save every 30 seconds
    const saveScript = useCallback(async () => {
        if (!selectedIdea) return;
        setSaving(true);
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setSaving(false); return; }
        const existing = scripts.filter(s => s.idea_id === selectedIdea.id);
        const version = (existing[0]?.version || 0) + 1;
        const { data } = await supabase.from('scripts').insert({ idea_id: selectedIdea.id, user_id: user.id, hook: scriptRef.current.hook, voiceover: scriptRef.current.voiceover, broll_notes: scriptRef.current.broll_notes, cta: scriptRef.current.cta, version }).select().single();
        if (data) setScripts(p => [data, ...p.filter(s => s.id !== data.id)]);
        setLastSaved(new Date());
        setSaving(false);
    }, [selectedIdea, scripts]);

    useEffect(() => {
        if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
        autoSaveTimer.current = setTimeout(() => { if (selectedIdea && (script.hook || script.voiceover)) saveScript(); }, 30000);
        return () => { if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current); };
    }, [script, selectedIdea, saveScript]);

    const handleAI = async (action: string, section: string) => {
        const content = script[section as keyof typeof script] || '';
        if (!content.trim()) return;
        setAiLoading(action); setSuggestion('');
        try {
            const res = await fetch('/api/ai/improve-section', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ section, content, action }) });
            const data = await res.json();
            setSuggestion(data.improved || '');
        } catch { setSuggestion('Failed to get suggestion.'); }
        setAiLoading('');
    };

    const applySuggestion = (section: string) => { setScript(p => ({ ...p, [section]: suggestion })); setSuggestion(''); };

    const finalizeScript = async () => {
        if (!selectedIdea) return;
        await saveScript();
        const supabase = createClient();
        await supabase.from('ideas').update({ status: 'ready' }).eq('id', selectedIdea.id);
        setIdeas(p => p.filter(i => i.id !== selectedIdea.id));
        setSelectedIdea(null); setScript({ hook: '', voiceover: '', broll_notes: '', cta: '' });
    };

    const loadVersion = (v: Script) => { setScript({ hook: v.hook || '', voiceover: v.voiceover || '', broll_notes: v.broll_notes || '', cta: v.cta || '' }); setShowVersions(false); };

    if (loading) return <PageWrapper><div className="flex items-center justify-center min-h-[400px]"><Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--accent)' }} /></div></PageWrapper>;

    const ideaScripts = selectedIdea ? scripts.filter(s => s.idea_id === selectedIdea.id) : [];

    return (
        <PageWrapper>
            <Header title="Studio" subtitle="Write, refine, and schedule content" />
            <div className="flex gap-3 mb-6">
                {[{ id: 'editor' as const, label: 'Script Editor', icon: FileText }, { id: 'calendar' as const, label: 'Content Calendar', icon: CalIcon }].map(t => {
                    const Icon = t.icon;
                    return <button key={t.id} onClick={() => setTab(t.id)} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer" style={{ background: tab === t.id ? 'rgba(232,32,58,0.1)' : 'transparent', color: tab === t.id ? 'var(--accent)' : 'var(--text-secondary)' }}><Icon className="w-4 h-4" /> {t.label}</button>;
                })}
            </div>

            {tab === 'editor' && (
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    {/* Left: Editor (60%) */}
                    <div className="lg:col-span-3 space-y-4">
                        {/* Idea Selector */}
                        <div className="flex items-center gap-3 flex-wrap">
                            <select onChange={e => { const idea = ideas.find(i => i.id === e.target.value); if (idea) selectIdea(idea); }} value={selectedIdea?.id || ''} className="border rounded-lg px-4 py-2 text-sm flex-1 focus:outline-none" style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}>
                                <option value="">Select an idea...</option>
                                {ideas.map(i => <option key={i.id} value={i.id}>{i.title}</option>)}
                            </select>
                            {ideaScripts.length > 0 && (
                                <div className="relative">
                                    <Button variant="secondary" size="sm" onClick={() => setShowVersions(!showVersions)}><Clock className="w-3 h-3" /> v{ideaScripts[0].version} <ChevronDown className="w-3 h-3" /></Button>
                                    {showVersions && <div className="absolute right-0 top-full mt-1 w-48 rounded-lg border z-10 py-1 shadow-lg" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>{ideaScripts.map(v => <button key={v.id} onClick={() => loadVersion(v)} className="w-full px-3 py-2 text-left text-xs cursor-pointer hover:bg-[var(--surface-2)]" style={{ color: 'var(--text-secondary)' }}>Version {v.version} — {new Date(v.created_at).toLocaleString()}</button>)}</div>}
                                </div>
                            )}
                        </div>

                        {selectedIdea ? (
                            <>
                                {[{ key: 'hook', label: 'HOOK', placeholder: 'The first 3 seconds — stop the scroll...' }, { key: 'voiceover', label: 'VOICEOVER SCRIPT', placeholder: 'Write the voiceover script...' }, { key: 'broll_notes', label: 'B-ROLL NOTES', placeholder: 'Describe visual shots...' }, { key: 'cta', label: 'CALL TO ACTION', placeholder: 'End with a compelling CTA...' }].map(s => (
                                    <div key={s.key}>
                                        <label className="block text-xs font-bold tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>{s.label}</label>
                                        <textarea value={script[s.key as keyof typeof script]} onChange={e => setScript(p => ({ ...p, [s.key]: e.target.value }))} placeholder={s.placeholder} rows={s.key === 'voiceover' ? 8 : 3} className="w-full border rounded-xl px-4 py-3 text-sm focus:outline-none resize-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} />
                                    </div>
                                ))}

                                <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
                                    <div className="flex gap-4"><span>{wordCount} words</span><span>~{duration}s duration</span></div>
                                    <div className="flex items-center gap-2">
                                        {saving && <Loader2 className="w-3 h-3 animate-spin" />}
                                        {lastSaved && <span>Saved {lastSaved.toLocaleTimeString()}</span>}
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <Button onClick={saveScript} loading={saving} variant="secondary"><Save className="w-4 h-4" /> Save</Button>
                                    <Button onClick={finalizeScript}><Check className="w-4 h-4" /> Finalize Script</Button>
                                </div>
                            </>
                        ) : (
                            <Card className="text-center py-12"><p style={{ color: 'var(--text-muted)' }}>Select an idea to begin writing.</p></Card>
                        )}
                    </div>

                    {/* Right: AI Panel (40%) */}
                    <div className="lg:col-span-2 space-y-3">
                        <h3 className="font-bold text-white flex items-center gap-2"><Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} /> AI Suggestions</h3>
                        <div className="grid grid-cols-2 gap-2">
                            {AI_ACTIONS.map(a => (
                                <Button key={a.id} variant="secondary" size="sm" onClick={() => handleAI(a.id, a.section)} loading={aiLoading === a.id} disabled={!selectedIdea}>{a.label}</Button>
                            ))}
                        </div>
                        {suggestion && (
                            <Card style={{ borderColor: 'var(--accent)' }}>
                                <p className="text-sm whitespace-pre-wrap mb-4" style={{ color: 'var(--text-secondary)' }}>{suggestion}</p>
                                <div className="flex gap-2">
                                    <Button size="sm" onClick={() => applySuggestion(AI_ACTIONS.find(a => a.id === aiLoading)?.section || 'hook')}>Apply</Button>
                                    <Button size="sm" variant="ghost" onClick={() => setSuggestion('')}>Dismiss</Button>
                                </div>
                            </Card>
                        )}
                    </div>
                </div>
            )}

            {tab === 'calendar' && (
                <Card>
                    <CalendarView />
                </Card>
            )}
        </PageWrapper>
    );
}

function CalendarView() {
    const [date, setDate] = useState(new Date());
    const year = date.getFullYear(); const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const days: (number | null)[] = [...Array.from({ length: firstDay }, () => null as null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
    const monthName = date.toLocaleString('default', { month: 'long', year: 'numeric' });

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <button onClick={() => setDate(new Date(year, month - 1, 1))} className="px-3 py-1 rounded-lg text-sm cursor-pointer" style={{ color: 'var(--text-secondary)' }}>← Prev</button>
                <h3 className="font-bold text-white">{monthName}</h3>
                <button onClick={() => setDate(new Date(year, month + 1, 1))} className="px-3 py-1 rounded-lg text-sm cursor-pointer" style={{ color: 'var(--text-secondary)' }}>Next →</button>
            </div>
            <div className="grid grid-cols-7 gap-1">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d} className="text-center text-xs font-medium py-2" style={{ color: 'var(--text-muted)' }}>{d}</div>)}
                {days.map((day, i) => (
                    <div key={i} className="min-h-[80px] p-2 rounded-lg border" style={{ background: day ? 'var(--surface-2)' : 'transparent', borderColor: day ? 'var(--border)' : 'transparent' }}>
                        {day && <span className="text-xs text-white">{day}</span>}
                    </div>
                ))}
            </div>
        </div>
    );
}
