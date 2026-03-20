'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { Notification } from '@/types';

export function useNotifications() {
    const queryClient = useQueryClient();
    const supabase = createClient();

    const { data: notifications = [], isLoading } = useQuery({
        queryKey: ['notifications'],
        queryFn: async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return [];
            const { data } = await supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20);
            return (data || []) as Notification[];
        },
    });

    const markRead = useMutation({
        mutationFn: async (id: string) => {
            await supabase.from('notifications').update({ is_read: true }).eq('id', id);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
    });

    const unreadCount = notifications.filter(n => !n.is_read).length;

    return { notifications, isLoading, markRead, unreadCount };
}
