import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useAppContext();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed left-1/2 top-14 z-50 flex w-full max-w-[420px] -translate-x-1/2 flex-col gap-2 px-4"
    >
      {toasts.map((toast) => {
        const styleMap = {
          success:
            'bg-emerald-900 text-white border-emerald-500 dark:bg-emerald-950',
          warning:
            'bg-amber-900 text-white border-amber-400 dark:bg-amber-950',
          error:
            'bg-red-900 text-white border-red-400',
          info:
            'bg-brand-purple text-white border-purple-400',
        }[toast.type];

        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'warning' || toast.type === 'error'
              ? AlertTriangle
              : Info;

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-xl ${styleMap}`}
          >
            <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p className="flex-1 text-sm font-semibold leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Cerrar notificación"
              className="rounded-full p-1 hover:bg-white/20"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
