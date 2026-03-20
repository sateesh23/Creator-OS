'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { Competitor } from '@/types';

export function useCompetitors() {
    const queryClient = useQueryClient();
    const supabase = createClient();

    const { data: competitors = [], isLoading } = useQuery({
        queryKey: ['competitors'],
        queryFn: async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return [];
            const { data } = await supabase.from('competitors').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
            return (data || []) as Competitor[];
        },
    });

    const addCompetitor = useMutation({
        mutationFn: async (comp: Partial<Competitor>) => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No user');
            const { data } = await supabase.from('competitors').insert({ ...comp, user_id: user.id }).select().single();
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['competitors'] }),
    });

    const removeCompetitor = useMutation({
        mutationFn: async (id: string) => {
            await supabase.from('competitors').delete().eq('id', id);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['competitors'] }),
    });

    return { competitors, isLoading, addCompetitor, removeCompetitor };
}
