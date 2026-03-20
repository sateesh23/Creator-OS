import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    loading?: boolean;
    children: React.ReactNode;
}

export function Button({ variant = 'primary', size = 'md', loading, children, className, disabled, ...props }: ButtonProps) {
    const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
    const variants = {
        primary: 'text-white hover:opacity-90',
        secondary: 'hover:bg-[var(--surface-2)]',
        ghost: 'hover:bg-[var(--surface-2)]',
    };
    const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2.5 text-sm', lg: 'px-6 py-3 text-base' };

    return (
        <button
            className={cn(base, variants[variant], sizes[size], className)}
            disabled={disabled || loading}
            style={{
                ...(variant === 'primary' ? { background: 'var(--accent)' } : {}),
                ...(variant === 'secondary' ? { background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-secondary)' } : {}),
                ...(variant === 'ghost' ? { color: 'var(--text-secondary)' } : {}),
            }}
            {...props}
        >
            {loading && <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
            {children}
        </button>
    );
}
