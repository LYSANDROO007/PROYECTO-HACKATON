import React from 'react';
import { Mic } from 'lucide-react';

interface VoiceButtonProps {
  onClick: () => void;
  ariaLabel?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({
  onClick,
  ariaLabel = 'Abrir asistente de voz manos libres',
  size = 'md',
  className = '',
}) => {
  const dim = size === 'sm' ? 'h-11 w-11' : 'h-12 w-12';
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`inline-flex ${dim} shrink-0 items-center justify-center rounded-full bg-white text-brand-purple shadow-md transition-transform hover:scale-105 active:scale-95 dark:bg-surface-dark-card dark:text-pink-300 ${className}`}
    >
      <Mic className="h-6 w-6" aria-hidden="true" />
    </button>
  );
};
