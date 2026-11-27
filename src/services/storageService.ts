import { IDBPDatabase, openDB } from 'idb';
import {
  CORRIDOR_NODES,
  CORRIDOR_POIS,
  INITIAL_ROAD_INCIDENTS,
} from '../data/corridorPueblaOrizaba';
import { EMERGENCY_CHANNELS, SAFETY_PROTOCOLS } from '../data/auxilioSeed';
import { EVENTOS_SEED } from '../data/eventosSeed';
import { EMERGENCY_MANUALS, SAFE_PLACES_SEED } from '../data/manualesSeed';
import { TRAMITES_SEED } from '../data/tramitesSeed';
import {
  AccessibilitySettings,
  CommunityEvent,
  EmergencyChannel,
  EmergencyManual,
  OfflineQueueItem,
  RoadIncident,
  RouteSafetyVote,
  SafePlace,
  SafetyProtocol,
  Tramite,
  UserProfile,
} from '../types';

const DB_NAME = 'rutacontigo_db';
const DB_VERSION = 2;
const LS_PREFIX = 'rutacontigo_v1_';

export const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  highContrastDark: false,
  fontSize: 'normal',
  speechRate: 'normal',
  autoReadAudio: false,
  useSimulatedGps: true,
};

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: '',
  community: 'Corredor Puebla–Orizaba',
  registeredAt: '',
  isGuest: true,
};

const KEYS = {
  SIMULATE_OFFLINE: `${LS_PREFIX}simulate_offline`,
  GEMINI_API_KEY: `${LS_PREFIX}gemini_api_key`,
  ACCESSIBILITY: `${LS_PREFIX}accessibility`,
  USER_PROFILE: `${LS_PREFIX}user_profile`,
  OFFLINE_QUEUE: `${LS_PREFIX}offline_queue`,
  INCIDENTS: `${LS_PREFIX}road_incidents`,
  SAFETY_VOTES: `${LS_PREFIX}safety_votes`,
};

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> | null {
  if (typeof indexedDB === 'undefined') {
    return null;
  }
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('tramites_cache')) {
          db.createObjectStore('tramites_cache', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('eventos_cache')) {
          db.createObjectStore('eventos_cache', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('rutas_corredor_cache')) {
          db.createObjectStore('rutas_corredor_cache', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('auxilio_protocolos_cache')) {
          db.createObjectStore('auxilio_protocolos_cache', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('manuales_cache')) {
          db.createObjectStore('manuales_cache', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('offline_queue')) {
          db.createObjectStore('offline_queue', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('app_meta')) {
          db.createObjectStore('app_meta', { keyPath: 'key' });
        }
      },
    });
  }
  return dbPromise;
}

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignorar si localStorage está restringido
  }
}

export const storageService = {
  async ensureSeedData(): Promise<void> {
    try {
      const db = await getDb();
      if (!db) return;

      const tramitesCount = await db.count('tramites_cache');
      if (tramitesCount === 0) {
        const tx = db.transaction('tramites_cache', 'readwrite');
        for (const item of TRAMITES_SEED) {
          await tx.store.put(item);
        }
        await tx.done;
      }

      const eventosCount = await db.count('eventos_cache');
      if (eventosCount === 0) {
        const tx = db.transaction('eventos_cache', 'readwrite');
        for (const ev of EVENTOS_SEED) {
          await tx.store.put(ev);
        }
        await tx.done;
      }

      const rutasCount = await db.count('rutas_corredor_cache');
      if (rutasCount === 0) {
        await db.put('rutas_corredor_cache', {
          id: 'puebla_orizaba_v1',
          nodes: CORRIDOR_NODES,
          pois: CORRIDOR_POIS,
          updatedAt: new Date().toISOString(),
        });
      }

      const auxilioCount = await db.count('auxilio_protocolos_cache');
      if (auxilioCount === 0) {
        const tx = db.transaction('auxilio_protocolos_cache', 'readwrite');
        await tx.store.put({
          id: 'channels',
          items: EMERGENCY_CHANNELS,
        });
        for (const prot of SAFETY_PROTOCOLS) {
          await tx.store.put(prot);
        }
        await tx.done;
      }

      if (db.objectStoreNames.contains('manuales_cache')) {
        const manualsCount = await db.count('manuales_cache');
        if (manualsCount === 0) {
          const tx = db.transaction('manuales_cache', 'readwrite');
          for (const manual of EMERGENCY_MANUALS) {
            await tx.store.put(manual);
          }
          await tx.store.put({
            id: 'safe_places_list',
            items: SAFE_PLACES_SEED,
          });
          await tx.done;
        }
      }
    } catch {
      // Fallback transparente a datos semilla en memoria si IndexedDB falla
    }
  },

  async getTramites(): Promise<Tramite[]> {
    try {
      const db = await getDb();
      if (!db) return TRAMITES_SEED;
      const items = (await db.getAll('tramites_cache')) as Tramite[];
      return items.length > 0 ? items : TRAMITES_SEED;
    } catch {
      return TRAMITES_SEED;
    }
  },

  async getEventos(): Promise<CommunityEvent[]> {
    try {
      const db = await getDb();
      if (!db) return EVENTOS_SEED;
      const items = (await db.getAll('eventos_cache')) as CommunityEvent[];
      return items.length > 0 ? items : EVENTOS_SEED;
    } catch {
      return EVENTOS_SEED;
    }
  },

  async getEmergencyChannels(): Promise<EmergencyChannel[]> {
    try {
      const db = await getDb();
      if (!db) return EMERGENCY_CHANNELS;
      const entry = (await db.get('auxilio_protocolos_cache', 'channels')) as
        | { id: string; items: EmergencyChannel[] }
        | undefined;
      return entry?.items?.length ? entry.items : EMERGENCY_CHANNELS;
    } catch {
      return EMERGENCY_CHANNELS;
    }
  },

  async getSafetyProtocols(): Promise<SafetyProtocol[]> {
    try {
      const db = await getDb();
      if (!db) return SAFETY_PROTOCOLS;
      const all = (await db.getAll('auxilio_protocolos_cache')) as Array<
        SafetyProtocol | { id: string }
      >;
      const protocols = all.filter(
        (entry): entry is SafetyProtocol => entry.id !== 'channels' && 'pasos' in entry,
      );
      return protocols.length > 0 ? protocols : SAFETY_PROTOCOLS;
    } catch {
      return SAFETY_PROTOCOLS;
    }
  },

  async getEmergencyManuals(): Promise<EmergencyManual[]> {
    try {
      const db = await getDb();
      if (!db || !db.objectStoreNames.contains('manuales_cache')) return EMERGENCY_MANUALS;
      const all = (await db.getAll('manuales_cache')) as Array<
        EmergencyManual | { id: string }
      >;
      const manuals = all.filter(
        (entry): entry is EmergencyManual => entry.id !== 'safe_places_list' && 'pasos' in entry,
      );
      return manuals.length > 0 ? manuals : EMERGENCY_MANUALS;
    } catch {
      return EMERGENCY_MANUALS;
    }
  },

  async getSafePlaces(): Promise<SafePlace[]> {
    try {
      const db = await getDb();
      if (!db || !db.objectStoreNames.contains('manuales_cache')) return SAFE_PLACES_SEED;
      const entry = (await db.get('manuales_cache', 'safe_places_list')) as
        | { id: string; items: SafePlace[] }
        | undefined;
      return entry?.items?.length ? entry.items : SAFE_PLACES_SEED;
    } catch {
      return SAFE_PLACES_SEED;
    }
  },

  async getOfflineQueue(): Promise<OfflineQueueItem[]> {
    try {
      const db = await getDb();
      if (db) {
        const items = (await db.getAll('offline_queue')) as OfflineQueueItem[];
        if (items.length > 0) {
          return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        }
      }
    } catch {
      // Usar respaldo localStorage
    }
    return readLocalJson<OfflineQueueItem[]>(KEYS.OFFLINE_QUEUE, []);
  },

  async saveOfflineQueueItem(item: OfflineQueueItem): Promise<void> {
    const current = readLocalJson<OfflineQueueItem[]>(KEYS.OFFLINE_QUEUE, []);
    const next = [item, ...current.filter((x) => x.id !== item.id)];
    writeLocalJson(KEYS.OFFLINE_QUEUE, next);

    try {
      const db = await getDb();
      if (db) {
        await db.put('offline_queue', item);
      }
    } catch {
      // Ya persistido en localStorage
    }
  },

  async pruneOldSyncedQueueItems(maxSyncedToKeep = 15): Promise<number> {
    const all = await this.getOfflineQueue();
    const pendingOrSyncing = all.filter((q) => q.status !== 'synced');
    const synced = all
      .filter((q) => q.status === 'synced')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    if (synced.length <= maxSyncedToKeep) return 0;

    const toKeep = synced.slice(0, maxSyncedToKeep);
    const toRemove = synced.slice(maxSyncedToKeep);
    const next = [...pendingOrSyncing, ...toKeep];
    writeLocalJson(KEYS.OFFLINE_QUEUE, next);

    try {
      const db = await getDb();
      if (db) {
        const tx = db.transaction('offline_queue', 'readwrite');
        for (const item of toRemove) {
          await tx.store.delete(item.id);
        }
        await tx.done;
      }
    } catch {
      // Ignorar si falla IDB
    }

    return toRemove.length;
  },

  async clearSyncedQueueItems(): Promise<void> {
    const current = readLocalJson<OfflineQueueItem[]>(KEYS.OFFLINE_QUEUE, []);
    const remaining = current.filter((x) => x.status !== 'synced');
    writeLocalJson(KEYS.OFFLINE_QUEUE, remaining);

    try {
      const db = await getDb();
      if (db) {
        const all = (await db.getAll('offline_queue')) as OfflineQueueItem[];
        const tx = db.transaction('offline_queue', 'readwrite');
        for (const item of all) {
          if (item.status === 'synced') {
            await tx.store.delete(item.id);
          }
        }
        await tx.done;
      }
    } catch {
      // Ignorar si falla IDB
    }
  },

  getSimulateOffline(): boolean {
    return readLocalJson<boolean>(KEYS.SIMULATE_OFFLINE, false);
  },

  setSimulateOffline(value: boolean): void {
    writeLocalJson(KEYS.SIMULATE_OFFLINE, value);
  },

  getAccessibility(): AccessibilitySettings {
    return readLocalJson<AccessibilitySettings>(KEYS.ACCESSIBILITY, DEFAULT_ACCESSIBILITY);
  },

  setAccessibility(settings: AccessibilitySettings): void {
    writeLocalJson(KEYS.ACCESSIBILITY, settings);
  },

  getUserProfile(): UserProfile {
    return readLocalJson<UserProfile>(KEYS.USER_PROFILE, DEFAULT_USER_PROFILE);
  },

  setUserProfile(profile: UserProfile): void {
    writeLocalJson(KEYS.USER_PROFILE, profile);
  },

  getRoadIncidents(): RoadIncident[] {
    const saved = readLocalJson<RoadIncident[]>(KEYS.INCIDENTS, INITIAL_ROAD_INCIDENTS);
    return saved.map((inc) => ({
      ...inc,
      categoria: inc.categoria ?? 'otro',
      createdAt: inc.createdAt ?? new Date().toISOString(),
      estado: inc.estado ?? 'activo',
    }));
  },

  saveRoadIncident(incident: RoadIncident): RoadIncident[] {
    const current = this.getRoadIncidents();
    const updated = [incident, ...current.filter((x) => x.id !== incident.id)];
    writeLocalJson(KEYS.INCIDENTS, updated);
    return updated;
  },

  resolveRoadIncident(id: string): RoadIncident[] {
    const current = this.getRoadIncidents();
    const updated = current.map((inc) =>
      inc.id === id ? { ...inc, estado: 'resuelto' as const } : inc,
    );
    writeLocalJson(KEYS.INCIDENTS, updated);
    return updated;
  },

  deleteRoadIncident(id: string): RoadIncident[] {
    const current = this.getRoadIncidents();
    const updated = current.filter((inc) => inc.id !== id);
    writeLocalJson(KEYS.INCIDENTS, updated);
    return updated;
  },

  pruneExpiredIncidents(maxAgeHours = 24): number {
    const current = this.getRoadIncidents();
    const cutoff = Date.now() - maxAgeHours * 60 * 60 * 1000;
    const filtered = current.filter((inc) => {
      if (inc.id.startsWith('inc-maltrata') || inc.id.startsWith('inc-amozoc')) {
        return inc.estado !== 'resuelto';
      }
      const ts = new Date(inc.createdAt).getTime();
      if (inc.estado === 'resuelto' && !Number.isNaN(ts) && ts < cutoff) {
        return false;
      }
      return true;
    });

    const removed = current.length - filtered.length;
    if (removed > 0) {
      writeLocalJson(KEYS.INCIDENTS, filtered);
    }
    return removed;
  },

  getSafetyVotes(): RouteSafetyVote[] {
    return readLocalJson<RouteSafetyVote[]>(KEYS.SAFETY_VOTES, []);
  },

  saveSafetyVote(vote: RouteSafetyVote): RouteSafetyVote[] {
    const current = this.getSafetyVotes();
    const updated = [vote, ...current].slice(0, 30);
    writeLocalJson(KEYS.SAFETY_VOTES, updated);
    return updated;
  },

  getGeminiApiKey(): string {
    try {
      const stored = localStorage.getItem(KEYS.GEMINI_API_KEY);
      if (stored && stored.trim().length > 0) {
        return stored.trim();
      }
      const envKey = import.meta.env.VITE_GEMINI_API_KEY;
      return typeof envKey === 'string' ? envKey.trim() : '';
    } catch {
      return '';
    }
  },

  setGeminiApiKey(key: string): void {
    try {
      const clean = key.trim();
      if (clean) {
        localStorage.setItem(KEYS.GEMINI_API_KEY, clean);
      } else {
        localStorage.removeItem(KEYS.GEMINI_API_KEY);
      }
    } catch {
      // Ignorar error de almacenamiento
    }
  },
};
