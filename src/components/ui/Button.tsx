import React from 'react';
import clsx from 'clsx';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'icon';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
}

const variantClasses: Record<ButtonVariant, string> = {
    primary:
        'bg-[var(--accent-gold)] text-[var(--accent-gold-text)] rounded-full px-6 py-2.5 text-sm font-semibold hover:opacity-90 active:scale-[0.98] shadow-sm',
    secondary:
        'bg-[var(--bg-button)] text-[var(--text)] rounded-full px-4 py-2 text-sm border border-[var(--border)] hover:opacity-90 active:scale-[0.98]',
    ghost:
        'bg-transparent hover:bg-[var(--bg-button)] rounded-full px-4 py-2 text-sm active:scale-[0.98] transition-colors',
    icon:
        'w-10 h-10 grid place-items-center rounded-full border border-[var(--border)] bg-[var(--card)] hover:opacity-90 active:scale-[0.98] transition-all',
};

export function Button({ variant = 'secondary', className, children, ...props }: ButtonProps) {
    return (
        <button className={clsx(variantClasses[variant], className)} {...props}>
            {children}
        </button>
    );
}
