'use client';

import { useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    size?: 'sm' | 'md' | 'lg';
}

export function Modal({ open, onClose, title, children, size = 'md' }: ModalProps) {
    const handleEscape = useCallback((e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }, [onClose]);

    useEffect(() => {
        if (open) { document.addEventListener('keydown', handleEscape); document.body.style.overflow = 'hidden'; }
        return () => { document.removeEventListener('keydown', handleEscape); document.body.style.overflow = ''; };
    }, [open, handleEscape]);

    if (!open) return null;

    const sizes = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg' };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <div className={cn('relative w-full rounded-2xl p-6 border', sizes[size])} style={{ background: 'var(--surface)', borderColor: 'var(--border)' }} onClick={e => e.stopPropagation()}>
                {title && <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-bold text-white">{title}</h3><button onClick={onClose} className="p-1.5 rounded-lg cursor-pointer hover:bg-[var(--surface-2)]" style={{ color: 'var(--text-muted)' }}><X className="w-4 h-4" /></button></div>}
                {children}
            </div>
        </div>
    );
}
