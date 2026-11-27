import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  ExternalLink,
  MapPin,
  MessageSquarePlus,
  Mic,
  MicOff,
  Navigation,
  Search,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { Card } from '../components/common/Card';
import { CorridorMap } from '../components/maps/CorridorMap';
import { SafetyTrafficLight } from '../components/maps/SafetyTrafficLight';
import { useAppContext } from '../context/AppContext';
import {
  CORRIDOR_NODES,
  NAVIGATION_STEPS_PUEBLA_ORIZABA,
} from '../data/corridorPueblaOrizaba';
import { useAccessibility } from '../hooks/useAccessibility';
import { useConnectivity } from '../hooks/useConnectivity';
import { useOfflineQueue } from '../hooks/useOfflineQueue';
import { geminiService } from '../services/geminiService';
import { geoService, GeoPositionState } from '../services/geoService';
import { speechService, VoiceCaptureState } from '../services/speechService';
import { buildGoogleMapsUrl } from '../utils/navigationHelper';
import { INCIDENT_CATEGORY_META } from '../utils/routeSafety';

export const RoutesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const {
    roadIncidents,
    addRoadIncident,
    resolveRoadIncident,
    deleteRoadIncident,
    routeNavigationIntent,
    setRouteNavigationIntent,
    pushToast,
    userProfile,
  } = useAppContext();
  const { isOnline } = useConnectivity();
  const { accessibility } = useAccessibility();
  const { enqueueOfflineTask } = useOfflineQueue();

  const [isNavigating, setIsNavigating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNodeId, setSelectedNodeId] = useState(
    searchParams.get('destino') || 'orizaba',
  );
  const [customDestination, setCustomDestination] = useState<{
    name: string;
    address: string;
    lat: number;
    lng: number;
  } | null>(null);
  const [voiceGuidance, setVoiceGuidance] = useState(true);
  const [stepIndex, setStepIndex] = useState(3);
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [showReportBox, setShowReportBox] = useState(false);
  const [reportText, setReportText] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  // Estado robusto de captura de voz directo en Rutas Seguras (bug fix)
  const [voiceState, setVoiceState] = useState<VoiceCaptureState>('idle');
  const [voiceFeedback, setVoiceFeedback] = useState('');
  const [voiceTarget, setVoiceTarget] = useState<'search' | 'report'>('search');
  const stopVoiceRef = useRef<(() => void) | null>(null);
  const isMountedRef = useRef(true);

  const [geoPos, setGeoPos] = useState<GeoPositionState>(() =>
    geoService.getSimulatedPosition(3),
  );

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopVoiceRef.current?.();
      speechService.stopActiveRecognition();
      speechService.stopSpeaking();
    };
  }, []);

  useEffect(() => {
    const destParam = searchParams.get('destino');
    if (destParam && CORRIDOR_NODES.some((n) => n.id === destParam)) {
      setSelectedNodeId(destParam);
    }
  }, [searchParams]);

  // Recepción automática de intención de ruta desde Eventos, Trámites o Manuales
  useEffect(() => {
    if (!routeNavigationIntent) return;
    setCustomDestination({
      name: routeNavigationIntent.destinationName,
      address: routeNavigationIntent.destinationAddress,
      lat: routeNavigationIntent.lat,
      lng: routeNavigationIntent.lng,
    });
    if (routeNavigationIntent.nodeId) {
      setSelectedNodeId(routeNavigationIntent.nodeId);
    }
    if (routeNavigationIntent.autoStart) {
      setIsNavigating(true);
      setAlertDismissed(false);
      if (voiceGuidance) {
        speechService.speakText(
          `Iniciando navegación hacia ${routeNavigationIntent.destinationName}. ${routeNavigationIntent.destinationAddress}.`,
          accessibility.speechRate,
        );
      }
    }
    setRouteNavigationIntent(null);
  }, [
    routeNavigationIntent,
    setRouteNavigationIntent,
    voiceGuidance,
    accessibility.speechRate,
  ]);

  useEffect(() => {
    let active = true;
    void (async () => {
      const pos = await geoService.getCurrentPosition(accessibility.useSimulatedGps);
      if (active) setGeoPos(pos);
    })();
    return () => {
      active = false;
    };
  }, [accessibility.useSimulatedGps]);

  const activeIncidents = roadIncidents.filter((inc) => inc.estado !== 'resuelto');

  const filteredNodes = CORRIDOR_NODES.filter((node) =>
    node.nombre.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  const selectedNode =
    CORRIDOR_NODES.find((n) => n.id === selectedNodeId) ||
    CORRIDOR_NODES[CORRIDOR_NODES.length - 1];

  const currentStep =
    NAVIGATION_STEPS_PUEBLA_ORIZABA[stepIndex] || NAVIGATION_STEPS_PUEBLA_ORIZABA[3];

  const criticalIncident =
    activeIncidents.find((i) => i.nivelRiesgo === 'alto') || activeIncidents[0];

  const handleVoiceCapture = async (target: 'search' | 'report') => {
    if (voiceState === 'listening' || voiceState === 'requesting_permission') {
      stopVoiceRef.current?.();
      setVoiceState('idle');
      return;
    }

    setVoiceTarget(target);
    setVoiceFeedback('');

    const stopFn = await speechService.startListening({
      onStateChange: (nextState) => {
        if (isMountedRef.current) setVoiceState(nextState);
      },
      onTranscript: (text, isFinal) => {
        if (!isMountedRef.current) return;
        if (target === 'report') {
          setShowReportBox(true);
          setReportText(text);
          if (isFinal) {
            setVoiceFeedback('Texto dictado listo; revisa y presiona Enviar reporte.');
          }
        } else {
          setSearchQuery(text);
          const norm = text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
          const matchedNode = CORRIDOR_NODES.find((n) =>
            norm.includes(
              n.id.toLowerCase(),
            ),
          );
          if (matchedNode) {
            setSelectedNodeId(matchedNode.id);
            setCustomDestination(null);
            if (isFinal) {
              setVoiceFeedback(`Destino seleccionado: ${matchedNode.nombre}`);
              speechService.speakText(
                `Destino fijado en ${matchedNode.nombre}.`,
                accessibility.speechRate,
              );
            }
          } else if (
            isFinal &&
            (norm.includes('neblina') ||
              norm.includes('choque') ||
              norm.includes('obra') ||
              norm.includes('bloqueo') ||
              norm.includes('report'))
          ) {
            setShowReportBox(true);
            setReportText(text);
            setVoiceFeedback('Detecté un reporte vial. Confirma enviarlo abajo.');
          }
        }
      },
      onError: (friendly) => {
        if (isMountedRef.current) {
          setVoiceFeedback(friendly);
        }
      },
      onEnd: () => {
        if (isMountedRef.current) {
          setVoiceState((prev) => (prev === 'error' ? 'error' : 'idle'));
        }
      },
    });

    stopVoiceRef.current = stopFn;
  };

  const handleSpeakPlan = () => {
    const destName = customDestination?.name || selectedNode.nombre;
    const text = `Tu ruta directa hacia ${destName} toma aproximadamente ${selectedNode.tiempoMinDesdePuebla || 20} minutos. ${criticalIncident ? `Atención: hay alerta por ${criticalIncident.tipoIncidencia} en ${criticalIncident.tramo}.` : 'Sin alertas críticas activas.'}`;
    speechService.speakText(text, accessibility.speechRate);
  };

  const handleStartNavigation = () => {
    setIsNavigating(true);
    setAlertDismissed(false);
    if (voiceGuidance) {
      const destLabel = customDestination?.name || selectedNode.nombre;
      speechService.speakText(
        `Iniciando ruta hacia ${destLabel}. ${currentStep.indicacion}`,
        accessibility.speechRate,
      );
    }
  };

  const handlePlayAlertVoice = () => {
    const alertMsg = criticalIncident
      ? `Alerta en ruta, ${criticalIncident.tramo}: ${criticalIncident.tipoIncidencia}. ${criticalIncident.accionPreventiva} ${currentStep.indicacion}`
      : currentStep.indicacion;
    speechService.speakText(alertMsg, accessibility.speechRate);
  };

  const handleStepAdvance = (delta: number) => {
    const nextIdx = Math.max(
      0,
      Math.min(NAVIGATION_STEPS_PUEBLA_ORIZABA.length - 1, stepIndex + delta),
    );
    setStepIndex(nextIdx);
    const simulatedNodeIdx = Math.min(CORRIDOR_NODES.length - 1, nextIdx + 1);
    setGeoPos(geoService.getSimulatedPosition(simulatedNodeIdx));

    if (voiceGuidance) {
      speechService.speakText(
        NAVIGATION_STEPS_PUEBLA_ORIZABA[nextIdx].indicacion,
        accessibility.speechRate,
      );
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = reportText.trim();
    if (!clean) return;
    setSubmittingReport(true);

    try {
      const res = await geminiService.summarizeRoadReport(clean, isOnline);
      const structured = res.incidenteEstructurado;

      if (structured) {
        addRoadIncident({
          id: `inc-${Date.now()}`,
          categoria: structured.categoria ?? 'otro',
          ...structured,
          lat: geoPos.lat,
          lng: geoPos.lng,
          reportadoHace: isOnline ? 'Hace un momento' : 'Guardado offline',
          createdAt: new Date().toISOString(),
          estado: 'activo',
        });
      }

      if (!isOnline) {
        await enqueueOfflineTask('reporte_ruta', clean, 'Reporte carretero en ruta');
        pushToast(
          'Sin conexión: reporte guardado en la Cola de Sincronización Diferida.',
          'warning',
        );
      } else {
        pushToast('Incidencia vial agregada al mapa y semáforo actualizado.', 'success');
      }

      if (voiceGuidance) {
        speechService.speakText(res.textoVoz, accessibility.speechRate);
      }

      setReportText('');
      setShowReportBox(false);
    } finally {
      setSubmittingReport(false);
    }
  };

  const renderIncidentsManager = () => (
    <Card className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-extrabold text-brand-purple dark:text-pink-300">
          Reportes activos en ruta ({activeIncidents.length})
        </h3>
        <span className="text-[11px] font-semibold text-ink-secondary dark:text-ink-dark-secondary">
          Toca resolver si ya pasó
        </span>
      </div>

      {activeIncidents.length === 0 ? (
        <p className="rounded-2xl bg-emerald-50 p-3 text-xs font-bold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
          No hay incidencias activas en este momento. El camino se muestra despejado.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {activeIncidents.map((inc) => {
            const meta = INCIDENT_CATEGORY_META[inc.categoria] ?? INCIDENT_CATEGORY_META.otro;
            const badgeColor =
              inc.nivelRiesgo === 'alto'
                ? 'bg-red-600 text-white'
                : inc.nivelRiesgo === 'medio'
                  ? 'bg-amber-400 text-ink-primary'
                  : 'bg-emerald-600 text-white';
            return (
              <li
                key={inc.id}
                className="rounded-2xl border border-purple-100 bg-surface-light p-3 text-xs dark:border-surface-dark-border dark:bg-surface-dark"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${badgeColor}`}
                    >
                      <span aria-hidden="true">{meta.emoji}</span>
                      {meta.label}
                    </span>
                    <span className="text-[11px] text-ink-secondary dark:text-ink-dark-secondary">
                      {inc.reportadoHace}
                    </span>
                  </div>
                </div>
                <p className="mt-1.5 font-extrabold">
                  {inc.tramo}: {inc.tipoIncidencia}
                </p>
                <p className="mt-0.5 text-ink-secondary dark:text-ink-dark-secondary">
                  {inc.accionPreventiva}
                </p>
                <div className="mt-2.5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => resolveRoadIncident(inc.id)}
                    className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-full bg-emerald-600 px-3 font-bold text-white hover:bg-emerald-700"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Marcar resuelto
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRoadIncident(inc.id)}
                    aria-label={`Eliminar reporte ${inc.tipoIncidencia}`}
                    className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-full border border-purple-200 px-3 font-bold text-ink-secondary hover:bg-red-50 hover:text-red-700 dark:border-surface-dark-border dark:text-ink-dark-secondary"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Eliminar
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );

  // ESTADO 2: Vista de Navegación Activa
  if (isNavigating) {
    const destPin = customDestination
      ? {
          lat: customDestination.lat,
          lng: customDestination.lng,
          name: customDestination.name,
        }
      : {
          lat: selectedNode.lat,
          lng: selectedNode.lng,
          name: selectedNode.nombre,
        };

    return (
      <div className="flex flex-col gap-3 px-4 pb-6 pt-3">
        {/* Badges flotantes superiores */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rc-brand-gradient inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold text-white shadow">
            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
            {customDestination
              ? `Hacia: ${customDestination.name}`
              : 'Ruta Puebla - Orizaba (Activa)'}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${
              isOnline
                ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                : 'bg-amber-100 text-amber-950 dark:bg-purple-950 dark:text-amber-200'
            }`}
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            {isOnline ? 'GPS Activo en línea' : 'Modo Offline: GPS Satelital'}
          </span>
        </div>

        {/* Semáforo permanente compacto */}
        <SafetyTrafficLight compact />

        {/* Tarjeta flotante de alerta vial descartable */}
        {!alertDismissed && criticalIncident && (
          <Card variant="critical" className="relative p-4">
            <button
              type="button"
              onClick={() => setAlertDismissed(true)}
              aria-label="Descartar alerta vial"
              className="absolute right-3 top-3 rounded-full p-1 hover:bg-black/10"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="flex items-start gap-2.5 pr-6">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-extrabold uppercase">Alerta en Ruta</p>
                <p className="mt-0.5 text-sm font-bold">
                  {criticalIncident.tramo}: {criticalIncident.tipoIncidencia}
                </p>
                <p className="mt-1 text-xs">{criticalIncident.accionPreventiva}</p>
              </div>
            </div>
          </Card>
        )}

        <CorridorMap
          isOnline={isOnline}
          userLat={geoPos.lat}
          userLng={geoPos.lng}
          selectedNodeId={selectedNodeId}
          destinationPin={destPin}
          incidents={activeIncidents}
          onSelectNode={setSelectedNodeId}
          onResolveIncident={resolveRoadIncident}
          onDeleteIncident={deleteRoadIncident}
        />

        {/* Panel inferior de navegación */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-brand-purple dark:text-pink-300">
            <span>{customDestination ? customDestination.address : currentStep.tramo}</span>
            <span>{currentStep.tiempoRestanteMin} min restantes</span>
          </div>

          <p className="text-base font-extrabold leading-snug">
            {currentStep.indicacion}
          </p>

          <div className="flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => handleStepAdvance(-1)}
              className="rounded-full bg-surface-light px-3 py-1.5 font-bold disabled:opacity-40 dark:bg-surface-dark"
            >
              Tramo anterior
            </button>
            <span className="text-ink-secondary dark:text-ink-dark-secondary">
              Paso {stepIndex + 1} de {NAVIGATION_STEPS_PUEBLA_ORIZABA.length}
            </span>
            <button
              type="button"
              disabled={stepIndex === NAVIGATION_STEPS_PUEBLA_ORIZABA.length - 1}
              onClick={() => handleStepAdvance(1)}
              className="rounded-full bg-surface-light px-3 py-1.5 font-bold disabled:opacity-40 dark:bg-surface-dark"
            >
              Simular avance
            </button>
          </div>

          <AccessibleButton variant="orange" fullWidth onClick={handlePlayAlertVoice}>
            <Volume2 className="h-5 w-5" aria-hidden="true" />
            REPRODUCIR ALERTA POR VOZ
          </AccessibleButton>

          {isOnline && (
            <a
              href={buildGoogleMapsUrl(destPin.lat, destPin.lng, destPin.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-purple-200 text-xs font-bold text-brand-purple hover:bg-purple-50 dark:border-surface-dark-border dark:text-pink-200"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Abrir también en Google Maps del dispositivo
            </a>
          )}

          <div className="grid grid-cols-2 gap-2">
            <AccessibleButton
              variant="outline-magenta"
              onClick={() => setShowReportBox((prev) => !prev)}
            >
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              Reportar incidencia
            </AccessibleButton>
            <AccessibleButton
              variant="neutral"
              onClick={() => {
                speechService.stopSpeaking();
                setIsNavigating(false);
              }}
            >
              Salir de ruta
            </AccessibleButton>
          </div>

          {showReportBox && (
            <form
              onSubmit={handleReportSubmit}
              className="space-y-2.5 rounded-2xl bg-surface-light p-3 dark:bg-surface-dark"
            >
              <label htmlFor="road-report-input" className="block text-xs font-bold">
                Describe qué ocurre en la carretera (escribe o dicta con el micrófono):
              </label>
              <textarea
                id="road-report-input"
                rows={2}
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                placeholder="Ej. Neblina cerrada pasando Esperanza hacia Maltrata"
                className="w-full rounded-xl border border-purple-200 bg-white p-2.5 text-sm dark:border-surface-dark-border dark:bg-surface-dark-card dark:text-white"
              />
              {voiceTarget === 'report' && voiceFeedback && (
                <p className="text-xs font-semibold text-alert-warn-text dark:text-amber-300">
                  {voiceFeedback}
                </p>
              )}
              <div className="flex gap-2">
                <AccessibleButton
                  type="submit"
                  variant="purple"
                  fullWidth
                  disabled={submittingReport || !reportText.trim()}
                >
                  {submittingReport ? 'Procesando...' : 'Enviar reporte'}
                </AccessibleButton>
                <button
                  type="button"
                  onClick={() => void handleVoiceCapture('report')}
                  aria-label="Dictar incidencia vial por micrófono"
                  className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-md ${
                    voiceState === 'listening' && voiceTarget === 'report'
                      ? 'bg-brand-orange text-ink-primary animate-pulse'
                      : 'bg-brand-magenta text-white'
                  }`}
                >
                  {voiceState === 'listening' && voiceTarget === 'report' ? (
                    <MicOff className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Mic className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </form>
          )}
        </Card>

        {renderIncidentsManager()}
      </div>
    );
  }

  // ESTADO 1: Vista de Planeación ("Tu Ruta Directa")
  return (
    <div className="flex flex-col gap-4 pb-6">
      <header className="rc-brand-gradient rounded-b-[2.25rem] px-4 pb-6 pt-4 text-white shadow-lg">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              aria-hidden="true"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-sm font-extrabold"
            >
              {userProfile.name ? userProfile.name[0].toUpperCase() : 'RC'}
            </div>
            <div>
              <h1 className="text-lg font-extrabold">Rutas Seguras</h1>
              <p className="text-[11px] text-pink-100">{geoPos.label}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleVoiceCapture('search')}
            aria-label={
              voiceState === 'listening' && voiceTarget === 'search'
                ? 'Detener micrófono'
                : 'Hablar para elegir destino o reportar incidencia'
            }
            className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-md transition-transform ${
              voiceState === 'listening' && voiceTarget === 'search'
                ? 'scale-105 bg-brand-orange text-ink-primary animate-pulse'
                : 'bg-white text-brand-purple hover:scale-105'
            }`}
          >
            {voiceState === 'listening' && voiceTarget === 'search' ? (
              <MicOff className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Mic className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Estado visible del micrófono cuando está activo o con aviso */}
        {(voiceState !== 'idle' || (voiceTarget === 'search' && voiceFeedback)) && (
          <div
            role="status"
            className="mb-3 rounded-2xl bg-black/25 px-3 py-2 text-xs font-semibold text-white"
          >
            {voiceState === 'requesting_permission' && 'Solicitando permiso de micrófono...'}
            {voiceState === 'listening' &&
              'Te escucho... Di por ejemplo "Orizaba", "Esperanza" o "Neblina en Maltrata".'}
            {voiceState !== 'listening' &&
              voiceState !== 'requesting_permission' &&
              voiceFeedback}
          </div>
        )}

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-purple"
            aria-hidden="true"
          />
          <label htmlFor="route-search" className="sr-only">
            ¿A dónde quieres ir hoy?
          </label>
          <input
            id="route-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="¿A dónde quieres ir hoy?"
            className="min-h-[48px] w-full rounded-full bg-white pl-10 pr-4 text-sm font-semibold text-ink-primary placeholder:text-ink-secondary shadow-inner"
          />
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {filteredNodes.map((node) => (
            <button
              key={node.id}
              type="button"
              onClick={() => {
                setSelectedNodeId(node.id);
                setCustomDestination(null);
              }}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                selectedNodeId === node.id && !customDestination
                  ? 'bg-brand-orange text-ink-primary shadow'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              {node.nombre.split(' ')[0]} (km {node.km})
            </button>
          ))}
        </div>
      </header>

      <div className="flex flex-col gap-3 px-4">
        {/* Semáforo permanente de peligrosidad */}
        <SafetyTrafficLight />

        <CorridorMap
          isOnline={isOnline}
          userLat={geoPos.lat}
          userLng={geoPos.lng}
          selectedNodeId={selectedNodeId}
          destinationPin={
            customDestination
              ? {
                  lat: customDestination.lat,
                  lng: customDestination.lng,
                  name: customDestination.name,
                }
              : null
          }
          incidents={activeIncidents}
          onSelectNode={(id) => {
            setSelectedNodeId(id);
            setCustomDestination(null);
          }}
          onResolveIncident={resolveRoadIncident}
          onDeleteIncident={deleteRoadIncident}
        />

        {/* Cinta de estado */}
        <div
          className={`flex items-center justify-between rounded-2xl px-4 py-2 text-xs font-bold ${
            isOnline
              ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
              : 'bg-amber-100 text-amber-950 dark:bg-purple-950 dark:text-amber-200'
          }`}
        >
          <span>{isOnline ? 'En línea · Mapa interactivo activo' : 'Modo sin conexión activo'}</span>
          <span>{activeIncidents.length} alertas vigentes</span>
        </div>

        {/* Bottom sheet flotante "Tu Ruta Directa" */}
        <Card className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-magenta dark:text-pink-300">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Corredor Puebla–Orizaba
              </span>
              <h2 className="mt-0.5 text-xl font-extrabold">Tu Ruta Directa</h2>
              <p className="mt-1 text-sm font-semibold text-ink-secondary dark:text-ink-dark-secondary">
                Destino: {customDestination?.name || selectedNode.nombre} ·{' '}
                {selectedNode.tiempoMinDesdePuebla || 15} min estimados ({selectedNode.km} km)
              </p>
            </div>
            <button
              type="button"
              onClick={handleSpeakPlan}
              aria-label="Escuchar resumen de tu ruta directa"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-purple text-white shadow-md hover:bg-brand-purple-hover"
            >
              <Volume2 className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          <label className="flex min-h-[48px] cursor-pointer items-center justify-between rounded-2xl bg-surface-light px-4 py-2 dark:bg-surface-dark">
            <span className="text-sm font-bold">Activar indicaciones por voz</span>
            <input
              type="checkbox"
              checked={voiceGuidance}
              onChange={(e) => setVoiceGuidance(e.target.checked)}
              className="h-5 w-5 accent-brand-magenta"
            />
          </label>

          {criticalIncident && (
            <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-alert-critical-bg p-3 text-xs font-semibold text-alert-critical-text dark:border-red-700 dark:bg-[#331018] dark:text-red-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                <strong>{criticalIncident.tramo}:</strong> {criticalIncident.tipoIncidencia}
              </span>
            </div>
          )}

          <AccessibleButton variant="orange" fullWidth onClick={handleStartNavigation}>
            INICIAR RUTA
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </AccessibleButton>

          <button
            type="button"
            onClick={() => setShowReportBox((prev) => !prev)}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-purple-200 text-xs font-bold text-brand-purple hover:bg-purple-50 dark:border-surface-dark-border dark:text-pink-200"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Reportar incidencia vial en este tramo
          </button>

          {showReportBox && (
            <form
              onSubmit={handleReportSubmit}
              className="space-y-2 rounded-2xl bg-surface-light p-3 dark:bg-surface-dark"
            >
              <label htmlFor="plan-report-input" className="block text-xs font-bold">
                Describe la situación en carretera:
              </label>
              <div className="flex gap-2">
                <input
                  id="plan-report-input"
                  type="text"
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  placeholder="Ej. Hay obra vial pasando Acatzingo"
                  className="min-h-[44px] flex-1 rounded-xl border border-purple-200 bg-white px-3 text-sm dark:border-surface-dark-border dark:bg-surface-dark-card dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => void handleVoiceCapture('report')}
                  aria-label="Dictar reporte vial"
                  className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                    voiceState === 'listening' && voiceTarget === 'report'
                      ? 'bg-brand-orange text-ink-primary animate-pulse'
                      : 'bg-brand-magenta text-white'
                  }`}
                >
                  <Mic className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <AccessibleButton
                type="submit"
                variant="purple"
                fullWidth
                disabled={submittingReport || !reportText.trim()}
              >
                {submittingReport ? 'Guardando...' : 'Guardar reporte vial'}
              </AccessibleButton>
            </form>
          )}
        </Card>

        {renderIncidentsManager()}
      </div>
    </div>
  );
};
