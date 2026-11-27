import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  BookOpen,
  ExternalLink,
  Fuel,
  MapPin,
  Navigation,
  PhoneCall,
  Store,
  Utensils,
  Volume2,
  Wrench,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { Card } from '../components/common/Card';
import { VoiceButton } from '../components/voice/VoiceButton';
import { useAppContext } from '../context/AppContext';
import { EMERGENCY_MANUALS, SAFE_PLACES_SEED } from '../data/manualesSeed';
import { useAccessibility } from '../hooks/useAccessibility';
import { useConnectivity } from '../hooks/useConnectivity';
import { geoService, GeoPositionState } from '../services/geoService';
import { speechService } from '../services/speechService';
import { storageService } from '../services/storageService';
import { EmergencyManual, SafePlace, SafePlaceType } from '../types';
import { buildGoogleMapsUrl, createNavigationIntent } from '../utils/navigationHelper';

export const ManualsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { openVoiceModal, setRouteNavigationIntent, pushToast } = useAppContext();
  const { accessibility } = useAccessibility();
  const { isOnline } = useConnectivity();

  const initialTab = searchParams.get('tab') === 'lugares' ? 'lugares' : 'manuales';
  const highlightedManualId = searchParams.get('manual');

  const [activeTab, setActiveTab] = useState<'manuales' | 'lugares'>(initialTab);
  const [manuals, setManuals] = useState<EmergencyManual[]>(EMERGENCY_MANUALS);
  const [safePlaces, setSafePlaces] = useState<SafePlace[]>(SAFE_PLACES_SEED);
  const [expandedId, setExpandedId] = useState<string>(
    highlightedManualId || EMERGENCY_MANUALS[0].id,
  );
  const [placeFilter, setPlaceFilter] = useState<'todos' | SafePlaceType>('todos');
  const [geoPos, setGeoPos] = useState<GeoPositionState>(() =>
    geoService.getSimulatedPosition(3),
  );

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'lugares') setActiveTab('lugares');
    else if (tabParam === 'manuales') setActiveTab('manuales');

    const manualParam = searchParams.get('manual');
    if (manualParam) {
      setActiveTab('manuales');
      setExpandedId(manualParam);
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    void (async () => {
      const [m, p, pos] = await Promise.all([
        storageService.getEmergencyManuals(),
        storageService.getSafePlaces(),
        geoService.getCurrentPosition(accessibility.useSimulatedGps),
      ]);
      if (!active) return;
      if (m.length > 0) setManuals(m);
      if (p.length > 0) setSafePlaces(p);
      setGeoPos(pos);
    })();
    return () => {
      active = false;
    };
  }, [accessibility.useSimulatedGps]);

  const sortedPlaces = useMemo(() => {
    return safePlaces
      .filter((p) => placeFilter === 'todos' || p.tipo === placeFilter)
      .map((p) => ({
        ...p,
        distanciaKm: geoService.calculateDistanceKm(
          geoPos.lat,
          geoPos.lng,
          p.lat,
          p.lng,
        ),
      }))
      .sort((a, b) => a.distanciaKm - b.distanciaKm);
  }, [safePlaces, placeFilter, geoPos.lat, geoPos.lng]);

  const handleStartRouteToPlace = (place: SafePlace) => {
    setRouteNavigationIntent(
      createNavigationIntent({
        name: place.nombre,
        address: place.direccion,
        lat: place.lat,
        lng: place.lng,
        nodeId: place.nodeId,
        autoStart: true,
      }),
    );
    pushToast(`Iniciando ruta hacia ${place.nombre}`, 'info');
    navigate('/rutas');
  };

  return (
    <div className="flex flex-col gap-4 pb-6">
      <header className="rc-brand-gradient rounded-b-[2.25rem] px-4 pb-6 pt-5 text-white shadow-lg">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
              Consulta rápida · 100% Offline
            </span>
            <h1 className="mt-1 text-2xl font-extrabold">
              Manuales de Emergencia
            </h1>
            <p className="text-xs text-pink-100">
              Guías paso a paso y lugares seguros cercanos en tu ruta.
            </p>
          </div>
          <VoiceButton
            onClick={() => openVoiceModal()}
            ariaLabel="Abrir asistente de voz en manuales"
          />
        </div>

        {/* Selector de pestaña interna */}
        <div className="grid grid-cols-2 gap-2 rounded-full bg-black/20 p-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('manuales');
              setSearchParams({ tab: 'manuales' });
            }}
            className={`min-h-[42px] rounded-full text-xs font-extrabold transition ${
              activeTab === 'manuales'
                ? 'bg-white text-brand-purple shadow'
                : 'text-white hover:bg-white/10'
            }`}
          >
            Guías Mecánicas ({manuals.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('lugares');
              setSearchParams({ tab: 'lugares' });
            }}
            className={`min-h-[42px] rounded-full text-xs font-extrabold transition ${
              activeTab === 'lugares'
                ? 'bg-brand-orange text-ink-primary shadow'
                : 'text-white hover:bg-white/10'
            }`}
          >
            Lugares Seguros ({safePlaces.length})
          </button>
        </div>
      </header>

      <div className="flex flex-col gap-4 px-4">
        {activeTab === 'manuales' ? (
          <>
            {manuals.map((manual) => {
              const isOpen = expandedId === manual.id;
              return (
                <Card
                  key={manual.id}
                  variant={manual.urgencia === 'alta' ? 'default' : 'default'}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                          manual.urgencia === 'alta'
                            ? 'bg-brand-orange text-ink-primary'
                            : 'bg-brand-purple text-white'
                        }`}
                      >
                        <Wrench className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <span className="text-[11px] font-bold uppercase text-brand-magenta dark:text-pink-300">
                          {manual.tiempoLectura}
                        </span>
                        <h2 className="text-base font-extrabold leading-snug">
                          {manual.titulo}
                        </h2>
                      </div>
                    </div>
                  </div>

                  <p className="mt-2.5 text-sm text-ink-secondary dark:text-ink-dark-secondary">
                    {manual.resumenCorto}
                  </p>

                  {isOpen && (
                    <div className="mt-3 space-y-3">
                      {/* Alerta Qué NO hacer */}
                      <div className="flex items-start gap-2 rounded-2xl border border-red-300 bg-alert-critical-bg p-3 text-xs font-bold text-alert-critical-text dark:border-red-700 dark:bg-[#331018] dark:text-red-200">
                        <AlertOctagon
                          className="mt-0.5 h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Qué NO hacer: {manual.queNoHacer}</span>
                      </div>

                      {/* Pasos numerados */}
                      <div className="rounded-2xl bg-surface-light p-3.5 dark:bg-surface-dark">
                        <p className="mb-2 text-xs font-extrabold uppercase text-brand-purple dark:text-pink-300">
                          Pasos a seguir
                        </p>
                        <ol className="space-y-2 text-sm">
                          {manual.pasos.map((paso, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-magenta text-xs font-extrabold text-white">
                                {idx + 1}
                              </span>
                              <span className="pt-0.5 leading-snug">{paso}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      {/* Cuándo pedir ayuda */}
                      <div className="rounded-2xl border border-amber-300 bg-alert-warn-bg p-3 text-xs font-semibold text-alert-warn-text dark:border-amber-700 dark:bg-[#2A1D08] dark:text-amber-200">
                        <p className="font-extrabold">¿Cuándo pedir auxilio?</p>
                        <p className="mt-1">{manual.cuandoPedirAyuda}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <a
                            href="tel:074"
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-brand-orange px-3 font-extrabold text-ink-primary"
                          >
                            <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                            074 CAPUFE
                          </a>
                          <a
                            href="tel:078"
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-brand-purple px-3 font-bold text-white"
                          >
                            <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                            078 Ángeles Verdes
                          </a>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2">
                    <AccessibleButton
                      variant="purple"
                      onClick={() =>
                        speechService.speakText(
                          manual.resumenVoz,
                          accessibility.speechRate,
                        )
                      }
                      className="flex-1"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      Escuchar
                    </AccessibleButton>
                    <AccessibleButton
                      variant="outline-magenta"
                      onClick={() => setExpandedId(isOpen ? '' : manual.id)}
                      className="flex-1"
                    >
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                      {isOpen ? 'Ocultar pasos' : 'Ver guía'}
                    </AccessibleButton>
                  </div>
                </Card>
              );
            })}

            {/* Acceso directo a lugares seguros cercanos */}
            <AccessibleButton
              variant="orange"
              fullWidth
              onClick={() => setActiveTab('lugares')}
            >
              <MapPin className="h-5 w-5" aria-hidden="true" />
              Ver gasolineras y lugares seguros cercanos
            </AccessibleButton>
          </>
        ) : (
          <>
            {/* Filtros de Lugares Seguros */}
            <Card className="p-3.5">
              <p className="text-xs font-bold text-ink-secondary dark:text-ink-dark-secondary">
                Ordenados por cercanía a tu posición ({geoPos.tramoActual})
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'todos', label: 'Todos' },
                    { id: 'gasolinera', label: 'Gasolineras' },
                    { id: 'estacion_servicio', label: 'Estaciones' },
                    { id: 'restaurante', label: 'Restaurantes' },
                  ] as const
                ).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setPlaceFilter(chip.id)}
                    className={`min-h-[36px] rounded-full px-3 text-xs font-bold transition ${
                      placeFilter === chip.id
                        ? 'bg-brand-purple text-white shadow'
                        : 'bg-surface-light text-ink-primary dark:bg-surface-dark dark:text-white'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </Card>

            {sortedPlaces.map((place) => {
              const Icon =
                place.tipo === 'gasolinera'
                  ? Fuel
                  : place.tipo === 'restaurante'
                    ? Utensils
                    : Store;

              const typeLabel =
                place.tipo === 'gasolinera'
                  ? 'Gasolinera'
                  : place.tipo === 'restaurante'
                    ? 'Restaurante de carretera'
                    : 'Estación de servicio';

              return (
                <Card key={place.id}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-purple-100 text-brand-purple dark:bg-purple-900/60 dark:text-pink-200">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <span className="text-[11px] font-bold uppercase text-brand-magenta dark:text-pink-300">
                          {typeLabel} · {place.horario}
                        </span>
                        <h2 className="text-base font-extrabold leading-snug">
                          {place.nombre}
                        </h2>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-extrabold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                      a {place.distanciaKm} km
                    </span>
                  </div>

                  <p className="mt-2 text-xs font-semibold text-ink-secondary dark:text-ink-dark-secondary">
                    {place.direccion}
                  </p>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {place.servicios.map((srv) => (
                      <span
                        key={srv}
                        className="rounded-full bg-surface-light px-2.5 py-0.5 text-[11px] font-semibold dark:bg-surface-dark"
                      >
                        {srv}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3.5 flex flex-wrap gap-2">
                    <AccessibleButton
                      variant="orange"
                      onClick={() => handleStartRouteToPlace(place)}
                      className="flex-1"
                    >
                      <Navigation className="h-4 w-4" aria-hidden="true" />
                      Iniciar ruta
                    </AccessibleButton>

                    {isOnline && (
                      <a
                        href={buildGoogleMapsUrl(place.lat, place.lng, place.nombre)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Abrir ${place.nombre} en Google Maps`}
                        className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border-2 border-brand-magenta px-4 text-xs font-bold text-brand-magenta hover:bg-pink-50 dark:text-pink-300"
                      >
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        Maps
                      </a>
                    )}
                  </div>
                </Card>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
};
