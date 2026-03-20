'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@/types';

export function useUser() {
    const queryClient = useQueryClient();
    const supabase = createClient();

    const { data: user, isLoading } = useQuery({
        queryKey: ['user'],
        queryFn: async () => {
            const { data: { user: authUser } } = await supabase.auth.getUser();
            if (!authUser) return null;
            const { data } = await supabase.from('users').select('*').eq('id', authUser.id).single();
            return data as User | null;
        },
    });

    const updateUser = useMutation({
        mutationFn: async (updates: Partial<User>) => {
            if (!user) throw new Error('No user');
            const { data } = await supabase.from('users').update(updates).eq('id', user.id).select().single();
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['user'] }),
    });

    return { user, isLoading, updateUser };
}
