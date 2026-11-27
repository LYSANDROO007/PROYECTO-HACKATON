import { useAppContext } from '../context/AppContext';

export function useOfflineQueue() {
  const {
    offlineQueue,
    enqueueOfflineTask,
    syncOfflineQueue,
    clearSyncedItems,
    isSyncingQueue,
  } = useAppContext();

  const pendingCount = offlineQueue.filter(
    (item) => item.status === 'pending' || item.status === 'syncing',
  ).length;
  const syncedCount = offlineQueue.filter((item) => item.status === 'synced').length;

  return {
    offlineQueue,
    pendingCount,
    syncedCount,
    enqueueOfflineTask,
    syncOfflineQueue,
    clearSyncedItems,
    isSyncingQueue,
  };
}
