import React from 'react';
import clsx from 'clsx';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
}

export function Card({ className, children, ...props }: CardProps) {
    return (
        <div
            className={clsx(
                'rounded-lg border border-[var(--border)] bg-[var(--card)] shadow-sm',
                className,
            )}
            {...props}
        >
            {children}
        </div>
    );
}
