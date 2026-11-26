import React from 'react';

type ButtonVariant = 'orange' | 'purple' | 'magenta' | 'outline-magenta' | 'neutral';

interface AccessibleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  orange:
    'bg-brand-orange hover:bg-brand-orange-hover text-ink-primary font-extrabold shadow-md active:scale-[0.99]',
  purple:
    'bg-brand-purple hover:bg-brand-purple-hover text-white font-bold shadow-md active:scale-[0.99]',
  magenta:
    'bg-brand-magenta hover:bg-brand-magenta-hover text-white font-bold shadow-md active:scale-[0.99]',
  'outline-magenta':
    'bg-white dark:bg-surface-dark-card border-2 border-brand-magenta text-brand-magenta dark:text-pink-300 font-bold hover:bg-pink-50 dark:hover:bg-surface-dark-border active:scale-[0.99]',
  neutral:
    'bg-surface-light dark:bg-surface-dark-border text-ink-primary dark:text-white font-semibold hover:bg-purple-100 dark:hover:bg-purple-900/50',
};

export const AccessibleButton: React.FC<AccessibleButtonProps> = ({
  variant = 'purple',
  fullWidth = false,
  className = '',
  children,
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      className={`inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full px-6 py-3 text-base transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
        VARIANT_CLASSES[variant]
      } ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
