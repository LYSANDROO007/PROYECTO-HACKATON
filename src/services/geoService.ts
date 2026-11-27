import { CORRIDOR_NODES } from '../data/corridorPueblaOrizaba';

export interface GeoPositionState {
  lat: number;
  lng: number;
  isSimulated: boolean;
  label: string;
  tramoActual: string;
}

export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export const geoService = {
  calculateDistanceKm,

  getSimulatedPosition(nodeIndex = 3): GeoPositionState {
    const safeIdx = Math.max(0, Math.min(nodeIndex, CORRIDOR_NODES.length - 1));
    const node = CORRIDOR_NODES[safeIdx];
    return {
      lat: node.lat,
      lng: node.lng,
      isSimulated: true,
      label: `GPS Simulado · ${node.nombre} (km ${node.km})`,
      tramoActual: node.nombre,
    };
  },

  async getCurrentPosition(preferSimulated: boolean): Promise<GeoPositionState> {
    if (preferSimulated || typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      return this.getSimulatedPosition(3);
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            isSimulated: false,
            label: `GPS Satelital activo (±${Math.round(pos.coords.accuracy)} m)`,
            tramoActual: 'Ubicación actual detectada',
          });
        },
        () => {
          resolve({
            ...this.getSimulatedPosition(3),
            label: 'GPS en modo simulado (permiso denegado o sin señal)',
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 4500,
          maximumAge: 15000,
        },
      );
    });
  },
};
