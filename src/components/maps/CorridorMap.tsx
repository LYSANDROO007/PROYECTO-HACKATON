import React, { useEffect, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  CircleMarker,
  GeoJSON,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet';
import {
  CORRIDOR_GEOJSON,
  CORRIDOR_NODES,
  CORRIDOR_POIS,
  CORRIDOR_POLYLINE,
} from '../../data/corridorPueblaOrizaba';
import { RoadIncident } from '../../types';

interface CorridorMapProps {
  isOnline: boolean;
  userLat: number;
  userLng: number;
  selectedNodeId?: string;
  incidents: RoadIncident[];
  onSelectNode?: (nodeId: string) => void;
}

// Coordenadas normalizadas al lienzo SVG (viewBox 0 0 380 230) para fallback offline
function projectToSvg(lat: number, lng: number): { x: number; y: number } {
  const minLng = -98.24;
  const maxLng = -97.07;
  const minLat = 18.79;
  const maxLat = 19.12;

  const x = ((lng - minLng) / (maxLng - minLng)) * 330 + 25;
  const y = ((maxLat - lat) / (maxLat - minLat)) * 180 + 25;
  return {
    x: Math.max(16, Math.min(364, x)),
    y: Math.max(16, Math.min(214, y)),
  };
}

const MapResizeHandler: React.FC = () => {
  const map = useMap();
  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [map]);
  return null;
};

export const CorridorMap: React.FC<CorridorMapProps> = ({
  isOnline,
  userLat,
  userLng,
  selectedNodeId,
  incidents,
  onSelectNode,
}) => {
  const [tileError, setTileError] = useState(false);

  useEffect(() => {
    if (isOnline) {
      setTileError(false);
    }
  }, [isOnline]);

  // Asegurar que iconos por defecto de Leaflet no rompan rutas si se usan
  useEffect(() => {
    delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
  }, []);

  const showOfflineSchematic = !isOnline || tileError;

  if (showOfflineSchematic) {
    const svgPoints = CORRIDOR_POLYLINE.map(([lat, lng]) => {
      const { x, y } = projectToSvg(lat, lng);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    const userPt = projectToSvg(userLat, userLng);

    return (
      <div className="relative overflow-hidden rounded-3xl border border-purple-200 bg-gradient-to-br from-[#FBF7FE] to-[#F1E8FA] p-3 dark:border-surface-dark-border dark:from-[#1A1326] dark:to-[#120D1B]">
        <div className="mb-2 flex items-center justify-between text-xs font-bold">
          <span className="rounded-full bg-brand-purple px-2.5 py-0.5 text-white">
            Mapa Offline · Corredor Puebla–Orizaba
          </span>
          <span className="text-ink-secondary dark:text-ink-dark-secondary">
            145 km · Autopista 150D
          </span>
        </div>

        <svg
          viewBox="0 0 380 230"
          role="img"
          aria-label="Esquema offline del corredor carretero Puebla a Orizaba con alertas viales y paradores"
          className="h-56 w-full rounded-2xl bg-white/80 dark:bg-[#0E0A14]/90"
        >
          <defs>
            <linearGradient id="rc-route-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E6006B" />
              <stop offset="100%" stopColor="#5B1478" />
            </linearGradient>
          </defs>

          {/* Cuadrícula sutil de referencia */}
          <g stroke="rgba(91,20,120,0.09)" strokeWidth="1">
            <line x1="0" y1="60" x2="380" y2="60" />
            <line x1="0" y1="120" x2="380" y2="120" />
            <line x1="0" y1="180" x2="380" y2="180" />
            <line x1="95" y1="0" x2="95" y2="230" />
            <line x1="190" y1="0" x2="190" y2="230" />
            <line x1="285" y1="0" x2="285" y2="230" />
          </g>

          {/* Polilínea principal */}
          <polyline
            fill="none"
            stroke="url(#rc-route-grad)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={svgPoints}
          />

          {/* Nodos principales */}
          {CORRIDOR_NODES.map((node, index) => {
            const pt = projectToSvg(node.lat, node.lng);
            const isSelected = selectedNodeId === node.id;
            const labelDy = index % 2 === 0 ? -12 : 17;
            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={`Seleccionar ${node.nombre}, kilómetro ${node.km}`}
                onClick={() => onSelectNode?.(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectNode?.(node.id);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <circle cx={pt.x} cy={pt.y} r={14} fill="transparent" />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 8 : 6}
                  fill={node.tipo === 'riesgo' ? '#FF7A00' : '#FFFFFF'}
                  stroke="#5B1478"
                  strokeWidth="3"
                />
                <text
                  x={pt.x}
                  y={pt.y + labelDy}
                  textAnchor="middle"
                  className="fill-ink-primary text-[9px] font-bold dark:fill-white"
                >
                  {node.nombre.split(' ')[0]}
                </text>
              </g>
            );
          })}

          {/* Incidentes activos */}
          {incidents.map((inc) => {
            const pt = projectToSvg(inc.lat, inc.lng);
            return (
              <g key={inc.id}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="10"
                  fill={inc.nivelRiesgo === 'alto' ? '#C62828' : '#B45309'}
                  opacity="0.25"
                />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="5"
                  fill={inc.nivelRiesgo === 'alto' ? '#C62828' : '#FF7A00'}
                />
              </g>
            );
          })}

          {/* Ubicación GPS actual / simulada */}
          <g>
            <circle cx={userPt.x} cy={userPt.y} r="11" fill="#E6006B" opacity="0.24" />
            <circle
              cx={userPt.x}
              cy={userPt.y}
              r="5.5"
              fill="#E6006B"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          </g>
        </svg>

        <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-ink-secondary dark:text-ink-dark-secondary">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-magenta" /> Tu ubicación
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Alerta vial
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-brand-purple bg-white" />{' '}
            Localidades
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-purple-200 shadow-sm dark:border-surface-dark-border">
      <MapContainer
        center={[18.96, -97.65]}
        zoom={9}
        scrollWheelZoom={false}
        className="h-64 w-full"
      >
        <MapResizeHandler />
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          eventHandlers={{
            tileerror: () => setTileError(true),
          }}
        />
        <GeoJSON
          data={CORRIDOR_GEOJSON}
          style={{
            color: '#5B1478',
            weight: 5,
            opacity: 0.85,
          }}
        />
        <Polyline
          positions={CORRIDOR_POLYLINE}
          pathOptions={{ color: '#E6006B', weight: 3, dashArray: '6 6' }}
        />

        {CORRIDOR_NODES.map((node) => (
          <CircleMarker
            key={node.id}
            center={[node.lat, node.lng]}
            radius={selectedNodeId === node.id ? 9 : 6}
            pathOptions={{
              color: '#5B1478',
              fillColor: node.tipo === 'riesgo' ? '#FF7A00' : '#FFFFFF',
              fillOpacity: 1,
              weight: 2.5,
            }}
            eventHandlers={{
              click: () => onSelectNode?.(node.id),
            }}
          >
            <Popup>
              <div className="text-xs">
                <p className="font-bold text-[#5B1478]">{node.nombre}</p>
                <p>Km {node.km} · ~{node.tiempoMinDesdePuebla} min desde Puebla</p>
                <p className="mt-1">{node.descripcion}</p>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {CORRIDOR_POIS.map((poi) => (
          <CircleMarker
            key={poi.id}
            center={[poi.lat, poi.lng]}
            radius={5}
            pathOptions={{
              color: '#047857',
              fillColor: '#10B981',
              fillOpacity: 0.9,
            }}
          >
            <Popup>
              <div className="text-xs">
                <p className="font-bold">{poi.nombre}</p>
                <p>{poi.municipio}</p>
                <p className="mt-1">{poi.detalle}</p>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {incidents.map((inc) => (
          <CircleMarker
            key={inc.id}
            center={[inc.lat, inc.lng]}
            radius={8}
            pathOptions={{
              color: '#C62828',
              fillColor: inc.nivelRiesgo === 'alto' ? '#EF4444' : '#FF7A00',
              fillOpacity: 0.85,
            }}
          >
            <Popup>
              <div className="text-xs">
                <p className="font-bold text-red-700">{inc.tipoIncidencia}</p>
                <p>{inc.tramo}</p>
                <p className="mt-1">{inc.accionPreventiva}</p>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        <CircleMarker
          center={[userLat, userLng]}
          radius={8}
          pathOptions={{
            color: '#FFFFFF',
            fillColor: '#E6006B',
            fillOpacity: 1,
            weight: 3,
          }}
        >
          <Popup>
            <span className="text-xs font-bold">Tu posición actual</span>
          </Popup>
        </CircleMarker>
      </MapContainer>
    </div>
  );
};
