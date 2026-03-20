'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Bell, Zap } from 'lucide-react';
import Link from 'next/link';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [user, setUser] = useState<{ email?: string; user_metadata?: { full_name?: string; avatar_url?: string } } | null>(null);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        const supabase = createClient();
        supabase.auth.getUser().then(({ data }) => {
            if (!data.user) { router.push('/auth/login'); return; }
            setUser(data.user);
            supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', data.user.id).eq('is_read', false).then(({ count }) => setUnreadCount(count || 0));
        });
    }, [router]);

    const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'U';
    const initials = displayName.charAt(0).toUpperCase();

    return (
        <div className="min-h-screen" style={{ background: 'var(--background)' }}>
            <Sidebar />
            {/* Top Header Bar */}
            <header className="fixed top-0 right-0 left-0 md:left-60 h-16 flex items-center justify-between px-6 z-30 border-b backdrop-blur-lg" style={{ borderColor: 'var(--border)', background: 'rgba(13,13,13,0.8)' }}>
                <Link href="/home" className="flex items-center gap-2 md:hidden">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}><Zap className="w-3.5 h-3.5 text-white" /></div>
                </Link>
                <div className="hidden md:block" />
                <div className="flex items-center gap-4">
                    <button className="relative p-2 rounded-lg transition-all cursor-pointer hover:bg-[var(--surface-2)]" style={{ color: 'var(--text-secondary)' }}>
                        <Bell className="w-5 h-5" />
                        {unreadCount > 0 && (
                            <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white" style={{ background: 'var(--accent)' }}>{unreadCount > 9 ? '9+' : unreadCount}</span>
                        )}
                    </button>
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white cursor-pointer" style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-hover))' }}>
                        {user?.user_metadata?.avatar_url ? <img src={user.user_metadata.avatar_url} alt="" className="w-9 h-9 rounded-full" /> : initials}
                    </div>
                </div>
            </header>
            <main className="md:ml-60 pt-16 p-4 md:p-8 pb-24 md:pb-8 transition-all duration-300">
                {children}
            </main>
        </div>
    );
}
