import React, { useEffect, useMemo, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  CircleMarker,
  GeoJSON,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
} from 'react-leaflet';
import {
  CORRIDOR_GEOJSON,
  CORRIDOR_NODES,
  CORRIDOR_POIS,
  CORRIDOR_POLYLINE,
} from '../../data/corridorPueblaOrizaba';
import { IncidentCategory, RoadIncident } from '../../types';
import { INCIDENT_CATEGORY_META } from '../../utils/routeSafety';

interface CorridorMapProps {
  isOnline: boolean;
  userLat: number;
  userLng: number;
  selectedNodeId?: string;
  destinationPin?: { lat: number; lng: number; name: string } | null;
  incidents: RoadIncident[];
  onSelectNode?: (nodeId: string) => void;
  onResolveIncident?: (id: string) => void;
  onDeleteIncident?: (id: string) => void;
}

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

function getRiskColor(nivelRiesgo: RoadIncident['nivelRiesgo']): string {
  if (nivelRiesgo === 'alto') return '#DC2626'; // Rojo
  if (nivelRiesgo === 'medio') return '#D97706'; // Ámbar/Amarillo
  return '#16A34A'; // Verde
}

function createIncidentDivIcon(categoria: IncidentCategory, nivelRiesgo: RoadIncident['nivelRiesgo']) {
  const meta = INCIDENT_CATEGORY_META[categoria] ?? INCIDENT_CATEGORY_META.otro;
  const bg = getRiskColor(nivelRiesgo);
  return L.divIcon({
    className: 'rc-incident-divicon',
    html: `<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:${bg};color:#fff;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);font-size:14px;">${meta.emoji}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

function createDestinationDivIcon() {
  return L.divIcon({
    className: 'rc-dest-divicon',
    html: `<div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9999px;background:#FF7A00;color:#1A1625;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.4);font-size:15px;font-weight:bold;">📍</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

export const CorridorMap: React.FC<CorridorMapProps> = ({
  isOnline,
  userLat,
  userLng,
  selectedNodeId,
  destinationPin,
  incidents,
  onSelectNode,
  onResolveIncident,
  onDeleteIncident,
}) => {
  const [tileError, setTileError] = useState(false);

  const activeIncidents = useMemo(
    () => incidents.filter((inc) => inc.estado !== 'resuelto'),
    [incidents],
  );

  useEffect(() => {
    if (isOnline) {
      setTileError(false);
    }
  }, [isOnline]);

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
    const destPt = destinationPin ? projectToSvg(destinationPin.lat, destinationPin.lng) : null;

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
          aria-label="Esquema offline del corredor carretero Puebla a Orizaba con alertas diferenciadas"
          className="h-56 w-full rounded-2xl bg-white/80 dark:bg-[#0E0A14]/90"
        >
          <defs>
            <linearGradient id="rc-route-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E6006B" />
              <stop offset="100%" stopColor="#5B1478" />
            </linearGradient>
          </defs>

          <g stroke="rgba(91,20,120,0.09)" strokeWidth="1">
            <line x1="0" y1="60" x2="380" y2="60" />
            <line x1="0" y1="120" x2="380" y2="120" />
            <line x1="0" y1="180" x2="380" y2="180" />
            <line x1="95" y1="0" x2="95" y2="230" />
            <line x1="190" y1="0" x2="190" y2="230" />
            <line x1="285" y1="0" x2="285" y2="230" />
          </g>

          <polyline
            fill="none"
            stroke="url(#rc-route-grad)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={svgPoints}
          />

          {CORRIDOR_NODES.map((node, index) => {
            const pt = projectToSvg(node.lat, node.lng);
            const isSelected = selectedNodeId === node.id;
            const labelDy = index % 2 === 0 ? -12 : 17;
            return (
              <g
                key={node.id}
                onClick={() => onSelectNode?.(node.id)}
                className="cursor-pointer"
              >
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

          {/* Incidentes activos con color e ícono de categoría */}
          {activeIncidents.map((inc) => {
            const pt = projectToSvg(inc.lat, inc.lng);
            const color = getRiskColor(inc.nivelRiesgo);
            const meta = INCIDENT_CATEGORY_META[inc.categoria] ?? INCIDENT_CATEGORY_META.otro;
            return (
              <g key={inc.id}>
                <circle cx={pt.x} cy={pt.y} r="13" fill={color} opacity="0.24" />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="10"
                  fill={color}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <text
                  x={pt.x}
                  y={pt.y + 3.5}
                  textAnchor="middle"
                  fontSize="10"
                >
                  {meta.emoji}
                </text>
              </g>
            );
          })}

          {/* Destino fijado */}
          {destPt && (
            <g>
              <circle
                cx={destPt.x}
                cy={destPt.y}
                r="10"
                fill="#FF7A00"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <text x={destPt.x} y={destPt.y + 3.5} textAnchor="middle" fontSize="10">
                📍
              </text>
            </g>
          )}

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
            <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Riesgo alto
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-600" /> Precaución
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Leve
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-purple-200 shadow-sm dark:border-surface-dark-border">
      <MapContainer
        center={destinationPin ? [destinationPin.lat, destinationPin.lng] : [18.96, -97.65]}
        zoom={destinationPin ? 11 : 9}
        scrollWheelZoom={false}
        className="h-64 w-full"
      >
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

        {activeIncidents.map((inc) => {
          const meta = INCIDENT_CATEGORY_META[inc.categoria] ?? INCIDENT_CATEGORY_META.otro;
          return (
            <Marker
              key={inc.id}
              position={[inc.lat, inc.lng]}
              icon={createIncidentDivIcon(inc.categoria, inc.nivelRiesgo)}
            >
              <Popup>
                <div className="min-w-[170px] text-xs">
                  <p className="font-extrabold text-red-700">
                    {meta.emoji} {meta.label} · {inc.tipoIncidencia}
                  </p>
                  <p className="mt-0.5 font-semibold">{inc.tramo}</p>
                  <p className="mt-1">{inc.accionPreventiva}</p>
                  {(onResolveIncident || onDeleteIncident) && (
                    <div className="mt-2 flex gap-1.5">
                      {onResolveIncident && (
                        <button
                          type="button"
                          onClick={() => onResolveIncident(inc.id)}
                          className="rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
                        >
                          Resuelto
                        </button>
                      )}
                      {onDeleteIncident && (
                        <button
                          type="button"
                          onClick={() => onDeleteIncident(inc.id)}
                          className="rounded-full bg-gray-200 px-2.5 py-1 text-[11px] font-bold text-gray-800"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}

        {destinationPin && (
          <Marker
            position={[destinationPin.lat, destinationPin.lng]}
            icon={createDestinationDivIcon()}
          >
            <Popup>
              <span className="text-xs font-bold">Destino: {destinationPin.name}</span>
            </Popup>
          </Marker>
        )}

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
