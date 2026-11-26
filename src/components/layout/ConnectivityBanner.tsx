import React from 'react';
import { CloudOff, RefreshCw, Wifi } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useConnectivity } from '../../hooks/useConnectivity';
import { useOfflineQueue } from '../../hooks/useOfflineQueue';

export const ConnectivityBanner: React.FC = () => {
  const { isOnline, simulateOffline } = useConnectivity();
  const { pendingCount, isSyncingQueue } = useOfflineQueue();
  const navigate = useNavigate();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`sticky top-0 z-30 flex items-center justify-between gap-2 px-4 py-2 text-xs font-bold transition-colors ${
        isOnline
          ? 'bg-emerald-50 text-emerald-900 border-b border-emerald-200 dark:bg-emerald-950 dark:text-emerald-100 dark:border-emerald-800'
          : 'bg-amber-100 text-amber-950 border-b border-amber-300 dark:bg-purple-950 dark:text-amber-200 dark:border-purple-700'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        {isOnline ? (
          <>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400" />
            <Wifi className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">En línea · Corredor Puebla–Orizaba</span>
          </>
        ) : (
          <>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-600 dark:bg-amber-400" />
            <CloudOff className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">
              Modo Offline: GPS Satelital / Caché local
              {simulateOffline ? ' (Simulado)' : ''}
            </span>
          </>
        )}
      </div>

      {(pendingCount > 0 || isSyncingQueue) && (
        <button
          type="button"
          onClick={() => navigate('/ajustes')}
          aria-label={`Ver cola de sincronización con ${pendingCount} elementos pendientes`}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-purple px-2.5 py-1 text-[11px] font-bold text-white hover:bg-brand-purple-hover"
        >
          <RefreshCw
            className={`h-3 w-3 ${isSyncingQueue ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          {isSyncingQueue ? 'Sincronizando...' : `${pendingCount} en cola`}
        </button>
      )}
    </div>
  );
};
