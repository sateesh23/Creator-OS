'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { Idea } from '@/types';

export function useIdeas() {
    const queryClient = useQueryClient();
    const supabase = createClient();

    const { data: ideas = [], isLoading } = useQuery({
        queryKey: ['ideas'],
        queryFn: async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return [];
            const { data } = await supabase.from('ideas').select('*').eq('user_id', user.id).order('sort_order').order('created_at', { ascending: false });
            return (data || []) as Idea[];
        },
    });

    const createIdea = useMutation({
        mutationFn: async (idea: Partial<Idea>) => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No user');
            const { data } = await supabase.from('ideas').insert({ ...idea, user_id: user.id }).select().single();
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ideas'] }),
    });

    const updateIdea = useMutation({
        mutationFn: async ({ id, ...updates }: Partial<Idea> & { id: string }) => {
            const { data } = await supabase.from('ideas').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().single();
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ideas'] }),
    });

    const deleteIdea = useMutation({
        mutationFn: async (id: string) => {
            await supabase.from('ideas').delete().eq('id', id);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ideas'] }),
    });

    return { ideas, isLoading, createIdea, updateIdea, deleteIdea };
}
