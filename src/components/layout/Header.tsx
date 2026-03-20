'use client';

import { Bell, Search } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface HeaderProps {
    title: string;
    subtitle?: string;
    actions?: React.ReactNode;
}

export function Header({ title, subtitle, actions }: HeaderProps) {
    const [searchOpen, setSearchOpen] = useState(false);

    return (
        <header className="flex items-center justify-between mb-8">
            <div>
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">{title}</h1>
                {subtitle && (
                    <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>{subtitle}</p>
                )}
            </div>

            <div className="flex items-center gap-3">
                {/* Search */}
                <div className={cn(
                    'flex items-center gap-2 transition-all duration-300',
                    searchOpen ? 'w-64' : 'w-10'
                )}>
                    {searchOpen && (
                        <input
                            type="text"
                            placeholder="Search..."
                            autoFocus
                            onBlur={() => setSearchOpen(false)}
                            className="flex-1 bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]/50"
                        />
                    )}
                    <button
                        onClick={() => setSearchOpen(!searchOpen)}
                        className="p-2.5 rounded-lg transition-all cursor-pointer hover:bg-[var(--surface-2)]"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        <Search className="w-4 h-4" />
                    </button>
                </div>

                {/* Notifications */}
                <button className="p-2.5 rounded-lg transition-all relative cursor-pointer hover:bg-[var(--surface-2)]" style={{ color: 'var(--text-secondary)' }}>
                    <Bell className="w-4 h-4" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: 'var(--accent)' }} />
                </button>

                {actions}
            </div>
        </header>
    );
}
