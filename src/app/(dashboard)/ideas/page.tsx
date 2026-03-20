'use client';

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/layout/Header';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { createClient } from '@/lib/supabase/client';
import type { Idea } from '@/types';
import { IDEA_STATUS_LABELS } from '@/types';

import { DndContext, DragOverlay, closestCenter, useSensor, useSensors, PointerSensor } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { Plus, Loader2, Sparkles, GripVertical, X, PenTool, Wand2 } from 'lucide-react';

const COLUMNS: Idea['status'][] = ['idea', 'scripting', 'ready', 'scheduled', 'published'];
const PLATFORMS = [{ id: 'instagram', label: 'Instagram' }, { id: 'youtube', label: 'YouTube' }, { id: 'linkedin', label: 'LinkedIn' }, { id: 'twitter', label: 'X' }];

function IdeaCard({ idea, onClick }: { idea: Idea; onClick: () => void }) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: idea.id });
    const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

    return (
        <div ref={setNodeRef} style={style} {...attributes} className="rounded-xl p-3.5 border mb-2 cursor-pointer transition-all hover:border-[var(--accent)]/30 group" onClick={onClick} data-background="var(--surface-2)" data-bordercolor="var(--border)">
            <div className="flex items-start gap-2" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                <div {...listeners} className="p-1 cursor-grab opacity-0 group-hover:opacity-100 transition shrink-0"><GripVertical className="w-3 h-3" style={{ color: 'var(--text-muted)' }} /></div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{idea.title}</p>
                    {idea.hook && <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>{idea.hook}</p>}
                    <div className="flex flex-wrap gap-1.5 mt-2">
                        {idea.platform && <Badge size="sm" variant="default">{idea.platform}</Badge>}
                        {idea.content_pillar && <Badge size="sm" variant="purple">{idea.content_pillar}</Badge>}
                        {idea.hook_type && <Badge size="sm" variant={idea.hook_type === 'negative' ? 'error' : 'accent'}>{idea.hook_type.toUpperCase()}</Badge>}
                    </div>
                    {typeof idea.ai_score === 'number' && (
                        <div className="mt-2"><div className="w-full h-1.5 rounded-full" style={{ background: 'var(--border)' }}><div className="h-1.5 rounded-full transition-all" style={{ width: `${idea.ai_score}%`, background: idea.ai_score > 70 ? 'var(--success)' : idea.ai_score > 40 ? 'var(--warning)' : 'var(--error)' }} /></div><p className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>AI Score: {idea.ai_score}</p></div>
                    )}
                    {idea.source_competitor && <p className="text-[10px] mt-1.5" style={{ color: 'var(--text-muted)' }}>Inspired by @{idea.source_competitor}</p>}
                </div>
            </div>
        </div>
    );
}

export default function IdeasPage() {
    const [ideas, setIdeas] = useState<Idea[]>([]);
    const [loading, setLoading] = useState(true);
    const [showNew, setShowNew] = useState(false);
    const [editIdea, setEditIdea] = useState<Idea | null>(null);
    const [editTab, setEditTab] = useState<'details' | 'script' | 'broll' | 'versions'>('details');
    const [newForm, setNewForm] = useState({ title: '', hook: '', hook_type: 'negative' as 'negative' | 'curiosity', platform: 'instagram', content_pillar: '' });
    const [generatingAI, setGeneratingAI] = useState(false);
    const [hookVersions, setHookVersions] = useState<{ hook: string; type: string }[]>([]);
    const [filter, setFilter] = useState({ platform: '', pillar: '', status: '' });
    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

    const fetchIdeas = useCallback(async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setLoading(false); return; }
        const { data } = await supabase.from('ideas').select('*').eq('user_id', user.id).order('sort_order').order('created_at', { ascending: false });
        setIdeas(data || []);
        setLoading(false);
    }, []);

    useEffect(() => { fetchIdeas(); }, [fetchIdeas]);

    const createIdea = async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        await supabase.from('ideas').insert({ ...newForm, user_id: user.id, status: 'idea' });
        setShowNew(false); setNewForm({ title: '', hook: '', hook_type: 'negative', platform: 'instagram', content_pillar: '' });
        fetchIdeas();
    };

    const generateAI = async () => {
        setGeneratingAI(true);
        try {
            const res = await fetch('/api/ai/generate-idea', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ platform: newForm.platform }) });
            const data = await res.json();
            setNewForm(p => ({ ...p, title: data.title || p.title, hook: data.hook || p.hook, content_pillar: data.pillar || p.content_pillar, hook_type: data.hook_type || p.hook_type }));
        } catch { /* ignore */ }
        setGeneratingAI(false);
    };

    const generateVersions = async () => {
        if (!editIdea) return;
        setGeneratingAI(true);
        try {
            const res = await fetch('/api/ai/generate-hooks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic: editIdea.title, count: 3 }) });
            const data = await res.json();
            setHookVersions(data.hooks || []);
        } catch { /* ignore */ }
        setGeneratingAI(false);
    };

    const updateIdea = async (updates: Partial<Idea>) => {
        if (!editIdea) return;
        const supabase = createClient();
        await supabase.from('ideas').update(updates).eq('id', editIdea.id);
        setEditIdea(p => p ? { ...p, ...updates } : null);
        fetchIdeas();
    };

    const moveToScripting = async () => {
        if (!editIdea) return;
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        await supabase.from('scripts').insert({ idea_id: editIdea.id, user_id: user.id, hook: editIdea.hook || '', version: 1 });
        await supabase.from('ideas').update({ status: 'scripting' }).eq('id', editIdea.id);
        setEditIdea(null);
        fetchIdeas();
    };

    const handleDragEnd = async (event: { active: { id: string | number }; over: { id: string | number } | null }) => {
        const { active, over } = event;
        if (!over) return;
        const overId = String(over.id);
        if (COLUMNS.includes(overId as Idea['status'])) {
            const supabase = createClient();
            await supabase.from('ideas').update({ status: overId }).eq('id', String(active.id));
            setIdeas(p => p.map(i => i.id === active.id ? { ...i, status: overId as Idea['status'] } : i));
        }
    };

    if (loading) return <PageWrapper><div className="flex items-center justify-center min-h-[400px]"><Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--accent)' }} /></div></PageWrapper>;

    const filteredIdeas = ideas.filter(i => (!filter.platform || i.platform === filter.platform) && (!filter.pillar || i.content_pillar === filter.pillar) && (!filter.status || i.status === filter.status));

    return (
        <PageWrapper>
            <Header title="Ideas" subtitle="Your content pipeline" actions={<Button onClick={() => setShowNew(true)}><Plus className="w-4 h-4" /> New Idea</Button>} />

            {/* Filters */}
            <div className="flex gap-3 mb-6 flex-wrap">
                <select value={filter.platform} onChange={e => setFilter(p => ({ ...p, platform: e.target.value }))} className="border rounded-lg px-3 py-1.5 text-xs focus:outline-none" style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
                    <option value="">All Platforms</option>{PLATFORMS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                </select>
                <select value={filter.status} onChange={e => setFilter(p => ({ ...p, status: e.target.value }))} className="border rounded-lg px-3 py-1.5 text-xs focus:outline-none" style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
                    <option value="">All Statuses</option>{COLUMNS.map(s => <option key={s} value={s}>{IDEA_STATUS_LABELS[s]}</option>)}
                </select>
            </div>

            {/* Kanban */}
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto">
                    {COLUMNS.map(col => {
                        const colIdeas = filteredIdeas.filter(i => i.status === col);
                        return (
                            <div key={col} className="min-w-[220px]">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-2"><span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{IDEA_STATUS_LABELS[col]}</span><Badge size="sm">{colIdeas.length}</Badge></div>
                                    <button onClick={() => { setNewForm(p => ({ ...p })); setShowNew(true); }} className="p-1 rounded cursor-pointer hover:bg-[var(--surface-2)]" style={{ color: 'var(--text-muted)' }}><Plus className="w-3.5 h-3.5" /></button>
                                </div>
                                <SortableContext items={colIdeas.map(i => i.id)} strategy={verticalListSortingStrategy} id={col}>
                                    <div className="min-h-[200px] rounded-xl p-2" style={{ background: 'var(--surface)' }}>
                                        {colIdeas.map(idea => <IdeaCard key={idea.id} idea={idea} onClick={() => { setEditIdea(idea); setEditTab('details'); setHookVersions([]); }} />)}
                                    </div>
                                </SortableContext>
                            </div>
                        );
                    })}
                </div>
            </DndContext>

            {/* New Modal */}
            <Modal open={showNew} onClose={() => setShowNew(false)} title="New Idea" size="md">
                <div className="space-y-4">
                    <div><label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Title</label><input value={newForm.title} onChange={e => setNewForm(p => ({ ...p, title: e.target.value }))} placeholder="Content idea title" className="w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} /></div>
                    <div><label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Hook</label><textarea value={newForm.hook} onChange={e => setNewForm(p => ({ ...p, hook: e.target.value }))} placeholder="Opening hook..." rows={3} className="w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none resize-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} /></div>
                    <div className="grid grid-cols-2 gap-3">
                        <div><label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Hook Type</label><div className="flex gap-2">{['negative', 'curiosity'].map(t => <button key={t} onClick={() => setNewForm(p => ({ ...p, hook_type: t as 'negative' | 'curiosity' }))} className="flex-1 py-2 rounded-lg text-xs font-medium border cursor-pointer transition" style={{ background: newForm.hook_type === t ? (t === 'negative' ? 'rgba(239,68,68,0.1)' : 'rgba(232,32,58,0.1)') : 'var(--surface-2)', borderColor: newForm.hook_type === t ? (t === 'negative' ? 'var(--error)' : 'var(--accent)') : 'var(--border)', color: newForm.hook_type === t ? (t === 'negative' ? 'var(--error)' : 'var(--accent)') : 'var(--text-secondary)' }}>{t.toUpperCase()}</button>)}</div></div>
                        <div><label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Platform</label><select value={newForm.platform} onChange={e => setNewForm(p => ({ ...p, platform: e.target.value }))} className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}>{PLATFORMS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}</select></div>
                    </div>
                    <div><label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Content Pillar</label><input value={newForm.content_pillar} onChange={e => setNewForm(p => ({ ...p, content_pillar: e.target.value }))} placeholder="e.g., Education, Entertainment" className="w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} /></div>
                    <div className="flex gap-3">
                        <Button variant="secondary" onClick={generateAI} loading={generatingAI} className="flex-1"><Wand2 className="w-4 h-4" /> Generate with AI</Button>
                        <Button onClick={createIdea} disabled={!newForm.title.trim()} className="flex-1"><Plus className="w-4 h-4" /> Create</Button>
                    </div>
                </div>
            </Modal>

            {/* Edit Modal */}
            <Modal open={!!editIdea} onClose={() => setEditIdea(null)} title={editIdea?.title || 'Idea'} size="lg">
                {editIdea && (
                    <div>
                        {/* Tabs */}
                        <div className="flex gap-1 mb-4">{['details', 'script', 'broll', 'versions'].map(t => <button key={t} onClick={() => setEditTab(t as typeof editTab)} className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition" style={{ background: editTab === t ? 'rgba(232,32,58,0.1)' : 'transparent', color: editTab === t ? 'var(--accent)' : 'var(--text-muted)' }}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>)}</div>

                        {editTab === 'details' && (
                            <div className="space-y-4">
                                <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Title</label><input value={editIdea.title} onChange={e => updateIdea({ title: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} /></div>
                                <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Hook</label><textarea value={editIdea.hook || ''} onChange={e => updateIdea({ hook: e.target.value })} rows={3} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none resize-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} /></div>
                                <div className="grid grid-cols-3 gap-3">
                                    <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Platform</label><select value={editIdea.platform || ''} onChange={e => updateIdea({ platform: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}>{PLATFORMS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}</select></div>
                                    <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Pillar</label><input value={editIdea.content_pillar || ''} onChange={e => updateIdea({ content_pillar: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} /></div>
                                    <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Status</label><select value={editIdea.status} onChange={e => updateIdea({ status: e.target.value as Idea['status'] })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}>{COLUMNS.map(s => <option key={s} value={s}>{IDEA_STATUS_LABELS[s]}</option>)}</select></div>
                                </div>
                                <Button onClick={moveToScripting}><PenTool className="w-4 h-4" /> Create Script</Button>
                            </div>
                        )}
                        {editTab === 'script' && (
                            <div className="text-center py-8"><p style={{ color: 'var(--text-muted)' }}>{editIdea.status === 'scripting' ? 'Open in Studio to edit script.' : 'Create a script first to see it here.'}</p><Button variant="secondary" className="mt-3" onClick={moveToScripting}><PenTool className="w-4 h-4" /> {editIdea.status === 'scripting' ? 'Open Studio' : 'Create Script'}</Button></div>
                        )}
                        {editTab === 'broll' && (
                            <div><label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>B-Roll Notes</label><textarea value={editIdea.description || ''} onChange={e => updateIdea({ description: e.target.value })} rows={6} placeholder="Describe shot ideas..." className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none resize-none" style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} /></div>
                        )}
                        {editTab === 'versions' && (
                            <div className="space-y-4">
                                <Button onClick={generateVersions} loading={generatingAI}><Sparkles className="w-4 h-4" /> Generate Versions</Button>
                                {hookVersions.map((v, i) => (
                                    <div key={i} className="p-3 rounded-lg border" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                                        <Badge size="sm" variant={v.type === 'negative' ? 'error' : 'accent'}>{v.type}</Badge>
                                        <p className="text-sm text-white mt-2">{v.hook}</p>
                                        <Button size="sm" variant="secondary" className="mt-2" onClick={() => updateIdea({ hook: v.hook })}>Use This Hook</Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </PageWrapper>
    );
}
