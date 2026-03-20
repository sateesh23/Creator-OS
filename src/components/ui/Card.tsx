import { cn } from '@/lib/utils';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    hover?: boolean;
    onClick?: () => void;
    style?: React.CSSProperties;
}

export function Card({ children, className, hover, onClick, style }: CardProps) {
    return (
        <div
            className={cn('rounded-xl p-5 border transition-all', hover && 'cursor-pointer hover:border-[var(--accent)]/20 hover:translate-y-[-1px]', className)}
            onClick={onClick}
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', ...style }}
        >
            {children}
        </div>
    );
}
