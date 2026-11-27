import React from 'react';
import { ShieldAlert, ShieldCheck, TriangleAlert } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { SafetyLevel } from '../../types';

interface SafetyTrafficLightProps {
  compact?: boolean;
}

const LEVEL_STYLES: Record<
  SafetyLevel,
  {
    bg: string;
    border: string;
    badge: string;
    text: string;
  }
> = {
  verde: {
    bg: 'bg-emerald-50 dark:bg-emerald-950/60',
    border: 'border-emerald-300 dark:border-emerald-700',
    badge: 'bg-emerald-600 text-white',
    text: 'text-emerald-950 dark:text-emerald-100',
  },
  amarillo: {
    bg: 'bg-amber-50 dark:bg-amber-950/60',
    border: 'border-amber-300 dark:border-amber-700',
    badge: 'bg-amber-500 text-ink-primary',
    text: 'text-amber-950 dark:text-amber-100',
  },
  rojo: {
    bg: 'bg-red-50 dark:bg-red-950/60',
    border: 'border-red-300 dark:border-red-700',
    badge: 'bg-red-600 text-white',
    text: 'text-red-950 dark:text-red-100',
  },
};

export const SafetyTrafficLight: React.FC<SafetyTrafficLightProps> = ({
  compact = false,
}) => {
  const { routeSafety, addSafetyVote } = useAppContext();
  const styles = LEVEL_STYLES[routeSafety.nivel];

  const Icon =
    routeSafety.nivel === 'verde'
      ? ShieldCheck
      : routeSafety.nivel === 'amarillo'
        ? TriangleAlert
        : ShieldAlert;

  return (
    <section
      aria-label="Semáforo permanente de peligrosidad de la ruta"
      className={`rounded-3xl border p-3.5 shadow-sm transition-colors ${styles.bg} ${styles.border} ${styles.text}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {/* Semáforo visual de 3 luces */}
          <div
            aria-hidden="true"
            className="flex items-center gap-1 rounded-full bg-ink-primary px-2 py-1.5"
          >
            <span
              className={`h-3 w-3 rounded-full transition-opacity ${
                routeSafety.nivel === 'verde'
                  ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                  : 'bg-emerald-900 opacity-35'
              }`}
            />
            <span
              className={`h-3 w-3 rounded-full transition-opacity ${
                routeSafety.nivel === 'amarillo'
                  ? 'bg-amber-400 shadow-[0_0_8px_#fbbf24]'
                  : 'bg-amber-900 opacity-35'
              }`}
            />
            <span
              className={`h-3 w-3 rounded-full transition-opacity ${
                routeSafety.nivel === 'rojo'
                  ? 'bg-red-500 shadow-[0_0_8px_#ef4444]'
                  : 'bg-red-950 opacity-35'
              }`}
            />
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="text-xs font-extrabold uppercase tracking-wide">
                Semáforo vial: {routeSafety.etiqueta}
              </span>
            </div>
            {!compact && (
              <p className="mt-0.5 text-[11px] font-medium opacity-90">
                {routeSafety.descripcion}
              </p>
            )}
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${styles.badge}`}
        >
          {routeSafety.reportesActivos} activas
        </span>
      </div>

      {/* Control comunitario para calificar nivel de peligrosidad por color */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/10 pt-2.5 dark:border-white/10">
        <span className="text-[11px] font-bold">Calificar ruta:</span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => addSafetyVote('verde')}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-emerald-600 px-2.5 text-[11px] font-bold text-white hover:bg-emerald-700"
          >
            <span className="h-2 w-2 rounded-full bg-white" />
            Segura
          </button>
          <button
            type="button"
            onClick={() => addSafetyVote('amarillo')}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-amber-400 px-2.5 text-[11px] font-extrabold text-ink-primary hover:bg-amber-500"
          >
            <span className="h-2 w-2 rounded-full bg-ink-primary" />
            Precaución
          </button>
          <button
            type="button"
            onClick={() => addSafetyVote('rojo')}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-red-600 px-2.5 text-[11px] font-bold text-white hover:bg-red-700"
          >
            <span className="h-2 w-2 rounded-full bg-white" />
            Peligrosa
          </button>
        </div>
      </div>
    </section>
  );
};
