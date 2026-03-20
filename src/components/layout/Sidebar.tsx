'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Compass, Settings, ChevronLeft, ChevronRight, LogOut, Sparkles, Lightbulb, PenTool, MessageSquare, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';

const navItems = [
    { label: 'Home', icon: LayoutDashboard, href: '/home' },
    { label: 'Platforms', icon: Compass, href: '/platforms' },
    { label: 'Research', icon: Sparkles, href: '/research' },
    { label: 'Ideas', icon: Lightbulb, href: '/ideas' },
    { label: 'Studio', icon: PenTool, href: '/studio' },
    { label: 'AI Assistant', icon: MessageSquare, href: '/ai' },
    { label: 'Settings', icon: Settings, href: '/settings' },
];

export function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const [collapsed, setCollapsed] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [user, setUser] = useState<{ email?: string; user_metadata?: { full_name?: string } } | null>(null);

    useEffect(() => {
        const check = () => { const mobile = window.innerWidth < 768; setIsMobile(mobile); if (window.innerWidth < 1024 && !mobile) setCollapsed(true); };
        check(); window.addEventListener('resize', check); return () => window.removeEventListener('resize', check);
    }, []);

    useEffect(() => { createClient().auth.getUser().then(({ data }) => setUser(data.user)); }, []);

    if (isMobile) return null;

    const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
    const initials = displayName.charAt(0).toUpperCase();

    const handleSignOut = async () => { await createClient().auth.signOut(); router.push('/auth/login'); };

    return (
        <aside className={cn('fixed left-0 top-0 bottom-0 flex flex-col z-40 transition-all duration-300 border-r', collapsed ? 'w-[72px]' : 'w-60')} style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            <div className="h-16 flex items-center px-4 border-b" style={{ borderColor: 'var(--border)' }}>
                <Link href="/home" className="flex items-center gap-2.5 group">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'var(--accent)' }}><Zap className="w-4 h-4 text-white" /></div>
                    {!collapsed && <span className="text-lg font-bold tracking-tight"><span style={{ color: 'var(--accent)' }}>Creator</span><span className="text-white"> OS</span></span>}
                </Link>
            </div>
            <nav className="flex-1 py-4 px-2 space-y-0.5 overflow-y-auto">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                    const Icon = item.icon;
                    return (
                        <Link key={item.href} href={item.href} title={collapsed ? item.label : undefined}
                            className={cn('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200', collapsed && 'justify-center px-2', isActive ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)]')}
                            style={isActive ? { background: 'rgba(232,32,58,0.1)' } : undefined}>
                            <Icon className="w-[18px] h-[18px] shrink-0" />{!collapsed && item.label}
                        </Link>
                    );
                })}
            </nav>
            <button onClick={() => setCollapsed(!collapsed)} className="mx-2 mb-2 flex items-center justify-center gap-2 px-3 py-2 rounded-xl transition text-xs cursor-pointer" style={{ color: 'var(--text-muted)' }}>
                {collapsed ? <ChevronRight className="w-4 h-4" /> : <><ChevronLeft className="w-4 h-4" /><span>Collapse</span></>}
            </button>
            <div className={cn('p-3 border-t', collapsed && 'flex flex-col items-center gap-2')} style={{ borderColor: 'var(--border)' }}>
                <div className={cn('flex items-center gap-3', collapsed ? 'px-0' : 'px-2 py-1')}>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-hover))' }}>{initials}</div>
                    {!collapsed && <div className="flex-1 min-w-0"><p className="text-sm font-semibold text-white truncate">{displayName}</p><p className="text-[10px] truncate" style={{ color: 'var(--text-secondary)' }}>Creator Profile</p></div>}
                    <button onClick={handleSignOut} className="p-2 rounded-xl transition cursor-pointer" style={{ color: 'var(--text-muted)' }} title="Sign out"><LogOut className="w-4 h-4" /></button>
                </div>
            </div>
        </aside>
    );
}
