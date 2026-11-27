import { RouteNavigationIntent } from '../types';

export function buildGoogleMapsUrl(lat: number, lng: number, label?: string): string {
  const dest = `${lat.toFixed(6)},${lng.toFixed(6)}`;
  const query = label ? `&destination_place_id=&query=${encodeURIComponent(label)}` : '';
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}&travelmode=driving${query}`;
}

export function createNavigationIntent(params: {
  name: string;
  address: string;
  lat: number;
  lng: number;
  nodeId?: string;
  autoStart?: boolean;
}): RouteNavigationIntent {
  return {
    destinationName: params.name,
    destinationAddress: params.address,
    lat: params.lat,
    lng: params.lng,
    nodeId: params.nodeId,
    autoStart: params.autoStart ?? true,
  };
}
