import { useAppContext } from '../context/AppContext';

export function useConnectivity() {
  const { browserOnline, simulateOffline, isOnline, setSimulateOffline } = useAppContext();
  return {
    browserOnline,
    simulateOffline,
    isOnline,
    setSimulateOffline,
  };
}
