import { cn } from '@/lib/utils';

interface BadgeProps {
    children: React.ReactNode;
    variant?: 'default' | 'success' | 'warning' | 'error' | 'purple' | 'accent';
    size?: 'sm' | 'md';
    className?: string;
}

const variantStyles: Record<string, { background: string; color: string }> = {
    default: { background: 'var(--surface-2)', color: 'var(--text-secondary)' },
    success: { background: 'rgba(34,197,94,0.1)', color: 'var(--success)' },
    warning: { background: 'rgba(234,179,8,0.1)', color: 'var(--warning)' },
    error: { background: 'rgba(239,68,68,0.1)', color: 'var(--error)' },
    purple: { background: 'rgba(168,85,247,0.1)', color: 'var(--purple)' },
    accent: { background: 'rgba(232,32,58,0.1)', color: 'var(--accent)' },
};

export function Badge({ children, variant = 'default', size = 'md', className }: BadgeProps) {
    const style = variantStyles[variant];
    return (
        <span className={cn('inline-flex items-center font-medium rounded-full', size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs', className)} style={style}>
            {children}
        </span>
    );
}
