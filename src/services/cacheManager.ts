import { storageService } from './storageService';

export interface CacheStats {
  estimatedUsageMb: string;
  estimatedQuotaMb: string;
  osmCachedTiles: number;
  queueSyncedCount: number;
  queuePendingCount: number;
  lastCleanupAt: string | null;
}

const MAX_OSM_TILES = 60;
const LAST_CLEANUP_KEY = 'rutacontigo_v1_last_cache_cleanup';

export const cacheManager = {
  async runAutomaticCleanup(): Promise<{
    removedIncidents: number;
    removedQueueItems: number;
    trimmedTiles: number;
  }> {
    const removedIncidents = storageService.pruneExpiredIncidents(24);
    const removedQueueItems = await storageService.pruneOldSyncedQueueItems(15);
    const trimmedTiles = await this.trimMapTileCache(MAX_OSM_TILES);

    try {
      localStorage.setItem(LAST_CLEANUP_KEY, new Date().toISOString());
    } catch {
      // Ignorar si localStorage no permite escritura
    }

    return {
      removedIncidents,
      removedQueueItems,
      trimmedTiles,
    };
  },

  async trimMapTileCache(maxEntries: number): Promise<number> {
    if (typeof caches === 'undefined') return 0;
    let deletedCount = 0;

    try {
      const cache = await caches.open('osm-tiles-cache');
      const keys = await cache.keys();
      if (keys.length > maxEntries) {
        const excess = keys.length - maxEntries;
        for (let i = 0; i < excess; i++) {
          const ok = await cache.delete(keys[i]);
          if (ok) deletedCount += 1;
        }
      }
    } catch {
      // Cache API no disponible en contexto actual
    }

    return deletedCount;
  },

  async clearTransientCache(): Promise<{ freedTiles: number; clearedSynced: number }> {
    let freedTiles = 0;

    if (typeof caches !== 'undefined') {
      try {
        const names = await caches.keys();
        for (const name of names) {
          if (name.includes('osm-tiles') || name.includes('temp')) {
            const cache = await caches.open(name);
            const keys = await cache.keys();
            freedTiles += keys.length;
            await caches.delete(name);
          }
        }
      } catch {
        // Ignorar errores de Cache API
      }
    }

    const queueBefore = await storageService.getOfflineQueue();
    const syncedBefore = queueBefore.filter((q) => q.status === 'synced').length;
    await storageService.clearSyncedQueueItems();

    try {
      localStorage.setItem(LAST_CLEANUP_KEY, new Date().toISOString());
    } catch {
      // Ignorar
    }

    return {
      freedTiles,
      clearedSynced: syncedBefore,
    };
  },

  async getCacheStats(): Promise<CacheStats> {
    let estimatedUsageMb = '0.00';
    let estimatedQuotaMb = 'Disponible';
    let osmCachedTiles = 0;

    if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
      try {
        const est = await navigator.storage.estimate();
        if (typeof est.usage === 'number') {
          estimatedUsageMb = (est.usage / (1024 * 1024)).toFixed(2);
        }
        if (typeof est.quota === 'number') {
          estimatedQuotaMb = `${Math.round(est.quota / (1024 * 1024))} MB`;
        }
      } catch {
        // Ignorar si no está disponible
      }
    }

    if (typeof caches !== 'undefined') {
      try {
        const hasTiles = await caches.has('osm-tiles-cache');
        if (hasTiles) {
          const tileCache = await caches.open('osm-tiles-cache');
          const keys = await tileCache.keys();
          osmCachedTiles = keys.length;
        }
      } catch {
        // Ignorar
      }
    }

    const queue = await storageService.getOfflineQueue();
    let lastCleanupAt: string | null = null;
    try {
      lastCleanupAt = localStorage.getItem(LAST_CLEANUP_KEY);
    } catch {
      lastCleanupAt = null;
    }

    return {
      estimatedUsageMb,
      estimatedQuotaMb,
      osmCachedTiles,
      queueSyncedCount: queue.filter((q) => q.status === 'synced').length,
      queuePendingCount: queue.filter((q) => q.status === 'pending').length,
      lastCleanupAt,
    };
  },
};
