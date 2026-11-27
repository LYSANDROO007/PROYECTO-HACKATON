import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Compass,
  MapPin,
  MessageSquarePlus,
  Navigation,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { Card } from '../components/common/Card';
import { CorridorMap } from '../components/maps/CorridorMap';
import { VoiceButton } from '../components/voice/VoiceButton';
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
import { speechService } from '../services/speechService';

export const RoutesPage: React.FC = () => {
  const { openVoiceModal, roadIncidents, addRoadIncident, pushToast, userProfile } =
    useAppContext();
  const { isOnline } = useConnectivity();
  const { accessibility } = useAccessibility();
  const { enqueueOfflineTask } = useOfflineQueue();

  const [isNavigating, setIsNavigating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNodeId, setSelectedNodeId] = useState('orizaba');
  const [voiceGuidance, setVoiceGuidance] = useState(true);
  const [stepIndex, setStepIndex] = useState(3); // Inicia en tramo crítico Esperanza -> Maltrata
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [showReportBox, setShowReportBox] = useState(false);
  const [reportText, setReportText] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);
  const [geoPos, setGeoPos] = useState<GeoPositionState>(() =>
    geoService.getSimulatedPosition(3),
  );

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

  const filteredNodes = CORRIDOR_NODES.filter((node) =>
    node.nombre.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  const selectedNode =
    CORRIDOR_NODES.find((n) => n.id === selectedNodeId) ||
    CORRIDOR_NODES[CORRIDOR_NODES.length - 1];

  const currentStep =
    NAVIGATION_STEPS_PUEBLA_ORIZABA[stepIndex] || NAVIGATION_STEPS_PUEBLA_ORIZABA[3];

  const criticalIncident =
    roadIncidents.find((i) => i.nivelRiesgo === 'alto') || roadIncidents[0];

  const handleSpeakPlan = () => {
    const text = `Tu ruta directa hacia ${selectedNode.nombre}, kilómetro ${selectedNode.km}, toma aproximadamente ${selectedNode.tiempoMinDesdePuebla} minutos desde Puebla. Atención: hay alerta por ${criticalIncident?.tipoIncidencia || 'neblina en Cumbres de Maltrata'}.`;
    speechService.speakText(text, accessibility.speechRate);
  };

  const handleStartNavigation = () => {
    setIsNavigating(true);
    setAlertDismissed(false);
    if (voiceGuidance) {
      speechService.speakText(
        `Iniciando ruta Puebla a Orizaba. ${currentStep.indicacion} Alerta preventiva: ${criticalIncident?.tipoIncidencia ?? 'maneje con precaución'}.`,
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
          ...structured,
          lat: geoPos.lat,
          lng: geoPos.lng,
          reportadoHace: isOnline ? 'Reportado ahora' : 'Guardado offline',
        });
      }

      if (!isOnline) {
        await enqueueOfflineTask('reporte_ruta', clean, 'Reporte carretero en ruta');
        pushToast(
          'Sin conexión: reporte guardado en la Cola de Sincronización Diferida.',
          'warning',
        );
      } else {
        pushToast('Incidencia vial resumida y publicada en el corredor.', 'success');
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

  // ESTADO 2: Vista de Navegación Activa
  if (isNavigating) {
    return (
      <div className="flex flex-col gap-3 px-4 pb-6 pt-3">
        {/* Badges flotantes superiores */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rc-brand-gradient inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold text-white shadow">
            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
            Ruta Puebla - Orizaba (Activa)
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

        {/* Mapa interactivo o esquema offline */}
        <CorridorMap
          isOnline={isOnline}
          userLat={geoPos.lat}
          userLng={geoPos.lng}
          selectedNodeId={selectedNodeId}
          incidents={roadIncidents}
          onSelectNode={setSelectedNodeId}
        />

        {/* Panel inferior de navegación */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-brand-purple dark:text-pink-300">
            <span>{currentStep.tramo}</span>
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
                Describe qué ocurre en la carretera (por texto o usando el asistente de voz):
              </label>
              <textarea
                id="road-report-input"
                rows={2}
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                placeholder="Ej. Neblina cerrada pasando Esperanza hacia Maltrata"
                className="w-full rounded-xl border border-purple-200 bg-white p-2.5 text-sm dark:border-surface-dark-border dark:bg-surface-dark-card dark:text-white"
              />
              <div className="flex gap-2">
                <AccessibleButton
                  type="submit"
                  variant="purple"
                  fullWidth
                  disabled={submittingReport || !reportText.trim()}
                >
                  {submittingReport ? 'Procesando...' : 'Enviar reporte'}
                </AccessibleButton>
                <VoiceButton
                  size="sm"
                  onClick={() => openVoiceModal('Reportar incidencia en carretera: ')}
                  ariaLabel="Reportar incidencia por voz"
                />
              </div>
            </form>
          )}
        </Card>
      </div>
    );
  }

  // ESTADO 1: Vista de Planeación ("Tu Ruta Directa")
  return (
    <div className="flex flex-col gap-4 pb-6">
      {/* Header morado-magenta con micrófono, avatar y buscador pill */}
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
          <VoiceButton
            onClick={() => openVoiceModal()}
            ariaLabel="Dictar destino por voz"
          />
        </div>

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

        {/* Localidades rápidas del corredor */}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {filteredNodes.map((node) => (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelectedNodeId(node.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                selectedNodeId === node.id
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
        <CorridorMap
          isOnline={isOnline}
          userLat={geoPos.lat}
          userLng={geoPos.lng}
          selectedNodeId={selectedNodeId}
          incidents={roadIncidents}
          onSelectNode={setSelectedNodeId}
        />

        {/* Cinta de estado sobre el panel inferior */}
        <div
          className={`flex items-center justify-between rounded-2xl px-4 py-2 text-xs font-bold ${
            isOnline
              ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
              : 'bg-amber-100 text-amber-950 dark:bg-purple-950 dark:text-amber-200'
          }`}
        >
          <span>{isOnline ? 'En línea · Mapa en tiempo real' : 'Modo sin conexión activo'}</span>
          <span>{roadIncidents.length} alertas activas</span>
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
                Destino: {selectedNode.nombre} ·{' '}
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

          {/* Alerta resumida */}
          {criticalIncident && (
            <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-alert-critical-bg p-3 text-xs font-semibold text-alert-critical-text dark:border-red-700 dark:bg-[#331018] dark:text-red-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                <strong>{criticalIncident.tramo}:</strong> {criticalIncident.tipoIncidencia}
              </span>
            </div>
          )}

          <div className="flex gap-2.5">
            <AccessibleButton
              variant="orange"
              fullWidth
              onClick={handleStartNavigation}
            >
              INICIAR RUTA
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </AccessibleButton>
          </div>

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
              <input
                id="plan-report-input"
                type="text"
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                placeholder="Ej. Hay obra vial pasando Acatzingo"
                className="min-h-[44px] w-full rounded-xl border border-purple-200 bg-white px-3 text-sm dark:border-surface-dark-border dark:bg-surface-dark-card dark:text-white"
              />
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
      </div>
    </div>
  );
};
