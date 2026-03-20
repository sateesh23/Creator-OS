import { cn } from '@/lib/utils';
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    icon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ label, error, icon, className, ...props }, ref) => {
    return (
        <div>
            {label && <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>{label}</label>}
            <div className="relative">
                {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>{icon}</div>}
                <input ref={ref} className={cn('w-full border rounded-xl py-2.5 text-sm focus:outline-none transition', icon ? 'pl-10 pr-4' : 'px-4', error && 'border-[var(--error)]', className)}
                    style={{ background: 'var(--background)', borderColor: error ? 'var(--error)' : 'var(--border)', color: 'var(--text-primary)' }} {...props} />
            </div>
            {error && <p className="mt-1 text-xs" style={{ color: 'var(--error)' }}>{error}</p>}
        </div>
    );
});
Input.displayName = 'Input';
