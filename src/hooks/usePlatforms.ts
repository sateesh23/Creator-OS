'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { Platform } from '@/types';

export function usePlatforms() {
    const queryClient = useQueryClient();
    const supabase = createClient();

    const { data: platforms = [], isLoading } = useQuery({
        queryKey: ['platforms'],
        queryFn: async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return [];
            const { data } = await supabase.from('platforms').select('*').eq('user_id', user.id).order('created_at');
            return (data || []) as Platform[];
        },
    });

    const addPlatform = useMutation({
        mutationFn: async (platform: Partial<Platform>) => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No user');
            const { data } = await supabase.from('platforms').insert({ ...platform, user_id: user.id }).select().single();
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['platforms'] }),
    });

    return { platforms, isLoading, addPlatform };
}
