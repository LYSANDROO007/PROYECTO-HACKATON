import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'orange' | 'warning' | 'critical';
}

const CARD_VARIANTS: Record<NonNullable<CardProps['variant']>, string> = {
  default:
    'bg-surface-card dark:bg-surface-dark-card border border-purple-100 dark:border-surface-dark-border shadow-sm',
  orange:
    'bg-brand-orange text-ink-primary border border-orange-500 shadow-lg',
  warning:
    'bg-alert-warn-bg dark:bg-[#2A1D08] border border-amber-300 dark:border-amber-600 text-alert-warn-text dark:text-amber-200',
  critical:
    'bg-alert-critical-bg dark:bg-[#331018] border border-red-300 dark:border-red-600 text-alert-critical-text dark:text-red-200',
};

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  variant = 'default',
}) => {
  return (
    <section className={`rounded-3xl p-5 ${CARD_VARIANTS[variant]} ${className}`}>
      {children}
    </section>
  );
};
