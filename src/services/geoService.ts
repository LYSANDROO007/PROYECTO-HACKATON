import { CORRIDOR_NODES } from '../data/corridorPueblaOrizaba';

export interface GeoPositionState {
  lat: number;
  lng: number;
  isSimulated: boolean;
  label: string;
  tramoActual: string;
}

export const geoService = {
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
