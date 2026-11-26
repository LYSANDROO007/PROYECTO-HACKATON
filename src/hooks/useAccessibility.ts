import { useAppContext } from '../context/AppContext';

export function useAccessibility() {
  const { accessibility, updateAccessibility } = useAppContext();
  return {
    accessibility,
    updateAccessibility,
  };
}
