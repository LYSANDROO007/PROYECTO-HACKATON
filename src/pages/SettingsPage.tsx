import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  CloudOff,
  Eye,
  EyeOff,
  HardDrive,
  KeyRound,
  RefreshCw,
  Sliders,
  Trash2,
} from 'lucide-react';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { Card } from '../components/common/Card';
import { useAppContext } from '../context/AppContext';
import { useAccessibility } from '../hooks/useAccessibility';
import { useConnectivity } from '../hooks/useConnectivity';
import { useOfflineQueue } from '../hooks/useOfflineQueue';
import { cacheManager, CacheStats } from '../services/cacheManager';
import { SpeechRatePreference } from '../types';

export const SettingsPage: React.FC = () => {
  const { accessibility, updateAccessibility } = useAccessibility();
  const { simulateOffline, setSimulateOffline, isOnline, browserOnline } =
    useConnectivity();
  const {
    offlineQueue,
    pendingCount,
    syncedCount,
    syncOfflineQueue,
    clearSyncedItems,
    isSyncingQueue,
  } = useOfflineQueue();
  const { geminiApiKey, saveGeminiApiKey, userProfile, pushToast } = useAppContext();

  const [keyInput, setKeyInput] = useState(geminiApiKey);
  const [showKey, setShowKey] = useState(false);
  const [cacheStats, setCacheStats] = useState<CacheStats | null>(null);
  const [cleaningCache, setCleaningCache] = useState(false);

  const loadStats = useCallback(async () => {
    const stats = await cacheManager.getCacheStats();
    setCacheStats(stats);
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats, offlineQueue.length]);

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    saveGeminiApiKey(keyInput);
  };

  const handleClearCache = async () => {
    setCleaningCache(true);
    try {
      const res = await cacheManager.clearTransientCache();
      await loadStats();
      pushToast(
        `Caché optimizada: ${res.freedTiles} mosaicos temporales y ${res.clearedSynced} historiales liberados.`,
        'success',
      );
    } finally {
      setCleaningCache(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 pb-6">
      <header className="rc-brand-gradient rounded-b-[2.25rem] px-5 pb-6 pt-5 text-white shadow-lg">
        <h1 className="text-2xl font-extrabold">Ajustes y Sincronización</h1>
        <p className="mt-1 text-xs text-pink-100">
          Accesibilidad visual/auditiva, simulador offline, caché y clave de IA.
        </p>
      </header>

      <div className="flex flex-col gap-4 px-4">
        {/* Sección 1: Accesibilidad */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2 text-brand-purple dark:text-pink-300">
            <Sliders className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-extrabold">Accesibilidad</h2>
          </div>

          <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-2xl bg-surface-light px-4 py-2 dark:bg-surface-dark">
            <div>
              <p className="text-sm font-bold">Modo Oscuro de Alto Contraste</p>
              <p className="text-xs text-ink-secondary dark:text-ink-dark-secondary">
                Reduce la fatiga visual y refuerza contraste de botones.
              </p>
            </div>
            <input
              type="checkbox"
              role="switch"
              aria-checked={accessibility.highContrastDark}
              checked={accessibility.highContrastDark}
              onChange={(e) =>
                updateAccessibility({ highContrastDark: e.target.checked })
              }
              className="h-6 w-6 shrink-0 accent-brand-magenta"
            />
          </label>

          <div className="rounded-2xl bg-surface-light p-3.5 dark:bg-surface-dark">
            <p className="text-sm font-bold">Tamaño de letra</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(['normal', 'grande'] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => updateAccessibility({ fontSize: size })}
                  className={`min-h-[44px] rounded-full text-xs font-extrabold capitalize transition ${
                    accessibility.fontSize === size
                      ? 'bg-brand-purple text-white shadow'
                      : 'border border-purple-200 bg-white text-ink-primary dark:border-surface-dark-border dark:bg-surface-dark-card dark:text-white'
                  }`}
                >
                  {size === 'normal' ? 'Normal' : 'Grande (Adulto Mayor)'}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-surface-light p-3.5 dark:bg-surface-dark">
            <p className="text-sm font-bold">Velocidad de lectura por voz (TTS)</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'lenta', label: 'Pausada' },
                  { id: 'normal', label: 'Normal' },
                  { id: 'rapida', label: 'Ágil' },
                ] as Array<{ id: SpeechRatePreference; label: string }>
              ).map((rate) => (
                <button
                  key={rate.id}
                  type="button"
                  onClick={() => updateAccessibility({ speechRate: rate.id })}
                  className={`min-h-[44px] rounded-full text-xs font-extrabold transition ${
                    accessibility.speechRate === rate.id
                      ? 'bg-brand-magenta text-white shadow'
                      : 'border border-purple-200 bg-white text-ink-primary dark:border-surface-dark-border dark:bg-surface-dark-card dark:text-white'
                  }`}
                >
                  {rate.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-2xl bg-surface-light px-4 py-2 dark:bg-surface-dark">
            <span className="text-sm font-bold">Leer notificaciones al sincronizar</span>
            <input
              type="checkbox"
              checked={accessibility.autoReadAudio}
              onChange={(e) =>
                updateAccessibility({ autoReadAudio: e.target.checked })
              }
              className="h-5 w-5 accent-brand-magenta"
            />
          </label>

          <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-2xl bg-surface-light px-4 py-2 dark:bg-surface-dark">
            <div>
              <p className="text-sm font-bold">GPS Simulado Puebla–Orizaba</p>
              <p className="text-xs text-ink-secondary dark:text-ink-dark-secondary">
                Ideal para pruebas sin permiso GPS o en escritorio.
              </p>
            </div>
            <input
              type="checkbox"
              checked={accessibility.useSimulatedGps}
              onChange={(e) =>
                updateAccessibility({ useSimulatedGps: e.target.checked })
              }
              className="h-5 w-5 accent-brand-magenta"
            />
          </label>
        </Card>

        {/* Sección 2: Simulador de Operación Offline y Cola Diferida */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-brand-purple dark:text-pink-300">
              <CloudOff className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-lg font-extrabold">Simulador Offline</h2>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                isOnline
                  ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                  : 'bg-amber-100 text-amber-950 dark:bg-purple-950 dark:text-amber-200'
              }`}
            >
              {isOnline ? 'Señal activa' : 'Modo Offline'}
            </span>
          </div>

          <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 border-brand-orange bg-alert-warn-bg px-4 py-3 text-ink-primary dark:bg-[#2A1D08] dark:text-white">
            <div>
              <p className="text-sm font-extrabold">Simular Modo Offline</p>
              <p className="text-xs opacity-85">
                Desacopla red e IA aunque tengas Wi-Fi para probar el flujo sin conexión.
              </p>
            </div>
            <input
              type="checkbox"
              role="switch"
              aria-checked={simulateOffline}
              checked={simulateOffline}
              onChange={(e) => setSimulateOffline(e.target.checked)}
              className="h-6 w-6 shrink-0 accent-brand-orange"
            />
          </label>

          {!browserOnline && (
            <p className="text-xs font-bold text-alert-warn-text dark:text-amber-300">
              Tu navegador reporta que el dispositivo está desconectado de internet.
            </p>
          )}

          {/* Panel de Cola de Sincronización Diferida */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">
                Cola de Sincronización Diferida
              </h3>
              <span className="text-xs font-bold text-ink-secondary dark:text-ink-dark-secondary">
                {pendingCount} pendientes · {syncedCount} sincronizados
              </span>
            </div>

            <div className="flex gap-2">
              <AccessibleButton
                variant="purple"
                fullWidth
                disabled={!isOnline || pendingCount === 0 || isSyncingQueue}
                onClick={() => void syncOfflineQueue()}
              >
                <RefreshCw
                  className={`h-4 w-4 ${isSyncingQueue ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                {isSyncingQueue ? 'Sincronizando...' : 'Sincronizar ahora'}
              </AccessibleButton>

              {syncedCount > 0 && (
                <button
                  type="button"
                  onClick={() => void clearSyncedItems()}
                  aria-label="Limpiar elementos ya sincronizados"
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-full border border-purple-200 px-4 text-xs font-bold hover:bg-purple-50 dark:border-surface-dark-border dark:hover:bg-surface-dark"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {offlineQueue.length === 0 ? (
              <p className="rounded-2xl bg-surface-light p-3 text-xs text-ink-secondary dark:bg-surface-dark dark:text-ink-dark-secondary">
                No hay consultas ni reportes en cola. Activa el simulador offline y envía una
                consulta o reporte vial para probar la sincronización automática.
              </p>
            ) : (
              <ul className="space-y-2">
                {offlineQueue.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-2xl border border-purple-100 bg-surface-light p-3 text-xs dark:border-surface-dark-border dark:bg-surface-dark"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold uppercase text-brand-purple dark:text-pink-300">
                        {item.type === 'reporte_ruta' ? 'Reporte vial' : 'Consulta'}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          item.status === 'synced'
                            ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                            : 'bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-200'
                        }`}
                      >
                        {item.status === 'synced' ? (
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Clock className="h-3 w-3" aria-hidden="true" />
                        )}
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1 font-bold">{item.payload}</p>
                    <p className="mt-0.5 text-[11px] text-ink-secondary dark:text-ink-dark-secondary">
                      Registrado: {new Date(item.createdAt).toLocaleString('es-MX')}
                    </p>
                    {item.aiResponse && (
                      <div className="mt-2 rounded-xl bg-white p-2.5 text-xs dark:bg-surface-dark-card">
                        <p className="font-bold text-emerald-700 dark:text-emerald-300">
                          Respuesta procesada:
                        </p>
                        <p className="mt-0.5 whitespace-pre-line">{item.aiResponse}</p>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        {/* Sección 3: Gestión de Memoria Caché */}
        <Card className="space-y-3">
          <div className="flex items-center gap-2 text-brand-purple dark:text-pink-300">
            <HardDrive className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-extrabold">Memoria Caché y Almacenamiento</h2>
          </div>
          <p className="text-xs text-ink-secondary dark:text-ink-dark-secondary">
            RutaContigo limita automáticamente el caché de mosaicos del mapa (máx. 60) y purga
            reportes resueltos antiguos para mantener la app ligera.
          </p>

          {cacheStats && (
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-2xl bg-surface-light p-3 dark:bg-surface-dark">
                <p className="text-[11px] text-ink-secondary dark:text-ink-dark-secondary">
                  Espacio ocupado
                </p>
                <p className="mt-0.5 text-sm font-extrabold">
                  {cacheStats.estimatedUsageMb} MB
                </p>
              </div>
              <div className="rounded-2xl bg-surface-light p-3 dark:bg-surface-dark">
                <p className="text-[11px] text-ink-secondary dark:text-ink-dark-secondary">
                  Mosaicos de mapa
                </p>
                <p className="mt-0.5 text-sm font-extrabold">
                  {cacheStats.osmCachedTiles} / 60 máx.
                </p>
              </div>
            </div>
          )}

          <AccessibleButton
            variant="outline-magenta"
            fullWidth
            disabled={cleaningCache}
            onClick={() => void handleClearCache()}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {cleaningCache ? 'Limpiando caché...' : 'Limpiar caché temporal ahora'}
          </AccessibleButton>
        </Card>

        {/* Sección 4: Google Gemini BYOK */}
        <Card className="space-y-3">
          <div className="flex items-center gap-2 text-brand-purple dark:text-pink-300">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-extrabold">Google Gemini (Opcional)</h2>
          </div>
          <p className="text-xs text-ink-secondary dark:text-ink-dark-secondary">
            Tu clave se guarda únicamente en el navegador local (<code>localStorage</code>) y
            nunca se sube al repositorio. Sin clave, RutaContigo usa su motor local inteligente.
          </p>

          <form onSubmit={handleSaveKey} className="space-y-2.5">
            <div className="relative">
              <label htmlFor="gemini-key-input" className="sr-only">
                Gemini API Key
              </label>
              <input
                id="gemini-key-input"
                type={showKey ? 'text' : 'password'}
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="Pega tu Gemini API Key (AIza...)"
                className="min-h-[48px] w-full rounded-2xl border border-purple-200 bg-surface-light pl-4 pr-12 text-sm dark:border-surface-dark-border dark:bg-surface-dark dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? 'Ocultar clave' : 'Mostrar clave'}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-secondary dark:text-ink-dark-secondary"
              >
                {showKey ? (
                  <EyeOff className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Eye className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <AccessibleButton type="submit" variant="magenta">
                Guardar clave
              </AccessibleButton>
              <AccessibleButton
                type="button"
                variant="neutral"
                onClick={() => {
                  setKeyInput('');
                  saveGeminiApiKey('');
                }}
              >
                Borrar clave
              </AccessibleButton>
            </div>
          </form>
        </Card>

        <Card className="text-xs text-ink-secondary dark:text-ink-dark-secondary">
          <p className="font-bold text-ink-primary dark:text-white">
            Perfil activo: {userProfile.name || 'Acceso rápido local'} ({userProfile.community})
          </p>
          <p className="mt-1">
            RutaContigo · Equipo CURP (Campus Puebla) · ODS 10 Reducción de las desigualdades.
          </p>
        </Card>
      </div>
    </div>
  );
};
