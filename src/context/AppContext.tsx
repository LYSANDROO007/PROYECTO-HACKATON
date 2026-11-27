import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  AccessibilitySettings,
  OfflineQueueItem,
  OfflineQueueItemType,
  RoadIncident,
  ToastMessage,
  UserProfile,
} from '../types';
import { geminiService } from '../services/geminiService';
import { speechService } from '../services/speechService';
import {
  DEFAULT_ACCESSIBILITY,
  DEFAULT_USER_PROFILE,
  storageService,
} from '../services/storageService';

interface AppContextValue {
  browserOnline: boolean;
  simulateOffline: boolean;
  isOnline: boolean;
  setSimulateOffline: (val: boolean) => void;
  accessibility: AccessibilitySettings;
  updateAccessibility: (patch: Partial<AccessibilitySettings>) => void;
  userProfile: UserProfile;
  saveUserProfile: (profile: UserProfile) => void;
  offlineQueue: OfflineQueueItem[];
  enqueueOfflineTask: (
    type: OfflineQueueItemType,
    payload: string,
    context?: string,
  ) => Promise<OfflineQueueItem>;
  syncOfflineQueue: () => Promise<void>;
  clearSyncedItems: () => Promise<void>;
  isSyncingQueue: boolean;
  roadIncidents: RoadIncident[];
  addRoadIncident: (incident: RoadIncident) => void;
  toasts: ToastMessage[];
  pushToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  voiceModalOpen: boolean;
  openVoiceModal: (initialPrompt?: string) => void;
  closeVoiceModal: () => void;
  voiceInitialPrompt: string;
  geminiApiKey: string;
  saveGeminiApiKey: (key: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [browserOnline, setBrowserOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [simulateOffline, setSimulateOfflineState] = useState<boolean>(() =>
    storageService.getSimulateOffline(),
  );
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(() =>
    storageService.getAccessibility() ?? DEFAULT_ACCESSIBILITY,
  );
  const [userProfile, setUserProfile] = useState<UserProfile>(() =>
    storageService.getUserProfile() ?? DEFAULT_USER_PROFILE,
  );
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueueItem[]>([]);
  const [isSyncingQueue, setIsSyncingQueue] = useState(false);
  const [roadIncidents, setRoadIncidents] = useState<RoadIncident[]>(() =>
    storageService.getRoadIncidents(),
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [voiceInitialPrompt, setVoiceInitialPrompt] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState<string>(() =>
    storageService.getGeminiApiKey(),
  );

  const isOnline = browserOnline && !simulateOffline;
  const prevOnlineRef = useRef<boolean>(isOnline);
  const syncLockRef = useRef<boolean>(false);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string, type: ToastMessage['type'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 5200);
    },
    [dismissToast],
  );

  // Cargar datos iniciales de IndexedDB
  useEffect(() => {
    let active = true;
    void (async () => {
      await storageService.ensureSeedData();
      const queue = await storageService.getOfflineQueue();
      if (active) {
        setOfflineQueue(queue);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Aplicar clases globales de Alto Contraste Oscuro y Tamaño de Letra
  useEffect(() => {
    const root = document.documentElement;
    if (accessibility.highContrastDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    if (accessibility.fontSize === 'grande') {
      root.classList.add('rc-font-large');
    } else {
      root.classList.remove('rc-font-large');
    }
  }, [accessibility.highContrastDark, accessibility.fontSize]);

  // Escuchar eventos online/offline del navegador
  useEffect(() => {
    const handleOnline = () => setBrowserOnline(true);
    const handleOffline = () => setBrowserOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const setSimulateOffline = useCallback(
    (val: boolean) => {
      storageService.setSimulateOffline(val);
      setSimulateOfflineState(val);
      if (val) {
        pushToast('Simulador Offline activado: usando caché local y cola diferida.', 'warning');
      } else if (navigator.onLine) {
        pushToast('Conexión restaurada: verificando cola de sincronización.', 'success');
      }
    },
    [pushToast],
  );

  const updateAccessibility = useCallback((patch: Partial<AccessibilitySettings>) => {
    setAccessibility((prev) => {
      const next = { ...prev, ...patch };
      storageService.setAccessibility(next);
      return next;
    });
  }, []);

  const saveUserProfile = useCallback((profile: UserProfile) => {
    storageService.setUserProfile(profile);
    setUserProfile(profile);
  }, []);

  const addRoadIncident = useCallback((incident: RoadIncident) => {
    const updated = storageService.saveRoadIncident(incident);
    setRoadIncidents(updated);
  }, []);

  const enqueueOfflineTask = useCallback(
    async (
      type: OfflineQueueItemType,
      payload: string,
      context?: string,
    ): Promise<OfflineQueueItem> => {
      const item: OfflineQueueItem = {
        id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        payload,
        context,
        createdAt: new Date().toISOString(),
        status: 'pending',
      };
      await storageService.saveOfflineQueueItem(item);
      setOfflineQueue((prev) => [item, ...prev]);
      return item;
    },
    [],
  );

  const syncOfflineQueue = useCallback(async () => {
    if (!isOnline || syncLockRef.current) return;

    const currentQueue = await storageService.getOfflineQueue();
    const pendingItems = currentQueue.filter(
      (item) => item.status === 'pending' || item.status === 'syncing',
    );
    if (pendingItems.length === 0) return;

    syncLockRef.current = true;
    setIsSyncingQueue(true);

    try {
      let syncedCount = 0;

      for (const item of pendingItems) {
        const syncingItem: OfflineQueueItem = { ...item, status: 'syncing' };
        await storageService.saveOfflineQueueItem(syncingItem);
        setOfflineQueue((prev) =>
          prev.map((q) => (q.id === item.id ? syncingItem : q)),
        );

        const result =
          item.type === 'reporte_ruta'
            ? await geminiService.summarizeRoadReport(item.payload, true)
            : await geminiService.askAssistant(item.payload, true);

        const syncedItem: OfflineQueueItem = {
          ...item,
          status: 'synced',
          aiResponse: result.textoPantalla,
          structuredIncident: result.incidenteEstructurado,
          syncedAt: new Date().toISOString(),
        };

        await storageService.saveOfflineQueueItem(syncedItem);
        setOfflineQueue((prev) =>
          prev.map((q) => (q.id === item.id ? syncedItem : q)),
        );

        if (item.type === 'reporte_ruta' && result.incidenteEstructurado) {
          addRoadIncident({
            id: `inc-sync-${item.id}`,
            ...result.incidenteEstructurado,
            lat: 18.8594,
            lng: -97.3728,
            reportadoHace: 'Sincronizado ahora',
          });
        }

        syncedCount += 1;
      }

      if (syncedCount > 0) {
        const msg =
          syncedCount === 1
            ? '1 consulta pendiente se sincronizó y ya tiene respuesta lista.'
            : `${syncedCount} elementos pendientes se sincronizaron exitosamente.`;
        pushToast(msg, 'success');
        if (accessibility.autoReadAudio) {
          speechService.speakText(msg, accessibility.speechRate);
        }
      }
    } finally {
      syncLockRef.current = false;
      setIsSyncingQueue(false);
    }
  }, [
    isOnline,
    addRoadIncident,
    pushToast,
    accessibility.autoReadAudio,
    accessibility.speechRate,
  ]);

  // Sincronización automática cuando isOnline pasa de false -> true
  useEffect(() => {
    const wasOnline = prevOnlineRef.current;
    prevOnlineRef.current = isOnline;

    if (!wasOnline && isOnline) {
      void syncOfflineQueue();
    }
  }, [isOnline, syncOfflineQueue]);

  const clearSyncedItems = useCallback(async () => {
    await storageService.clearSyncedQueueItems();
    setOfflineQueue((prev) => prev.filter((item) => item.status !== 'synced'));
  }, []);

  const openVoiceModal = useCallback((initialPrompt = '') => {
    setVoiceInitialPrompt(initialPrompt);
    setVoiceModalOpen(true);
  }, []);

  const closeVoiceModal = useCallback(() => {
    speechService.stopSpeaking();
    setVoiceModalOpen(false);
    setVoiceInitialPrompt('');
  }, []);

  const saveGeminiApiKey = useCallback(
    (key: string) => {
      storageService.setGeminiApiKey(key);
      setGeminiApiKey(key.trim());
      pushToast(
        key.trim()
          ? 'Clave de Gemini guardada localmente en este navegador.'
          : 'Clave de Gemini eliminada del navegador.',
        'info',
      );
    },
    [pushToast],
  );

  return (
    <AppContext.Provider
      value={{
        browserOnline,
        simulateOffline,
        isOnline,
        setSimulateOffline,
        accessibility,
        updateAccessibility,
        userProfile,
        saveUserProfile,
        offlineQueue,
        enqueueOfflineTask,
        syncOfflineQueue,
        clearSyncedItems,
        isSyncingQueue,
        roadIncidents,
        addRoadIncident,
        toasts,
        pushToast,
        dismissToast,
        voiceModalOpen,
        openVoiceModal,
        closeVoiceModal,
        voiceInitialPrompt,
        geminiApiKey,
        saveGeminiApiKey,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext debe usarse dentro de AppProvider');
  }
  return ctx;
}
