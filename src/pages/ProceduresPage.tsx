import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  Navigation,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { Card } from '../components/common/Card';
import { VoiceButton } from '../components/voice/VoiceButton';
import { useAppContext } from '../context/AppContext';
import { TRAMITES_SEED } from '../data/tramitesSeed';
import { useAccessibility } from '../hooks/useAccessibility';
import { useConnectivity } from '../hooks/useConnectivity';
import { useOfflineQueue } from '../hooks/useOfflineQueue';
import { geminiService } from '../services/geminiService';
import { speechService } from '../services/speechService';
import { storageService } from '../services/storageService';
import { AssistantResponse, Tramite, TramiteLocation } from '../types';
import { buildGoogleMapsUrl, createNavigationIntent } from '../utils/navigationHelper';

export const ProceduresPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { openVoiceModal, pushToast, setRouteNavigationIntent } = useAppContext();
  const { isOnline } = useConnectivity();
  const { accessibility } = useAccessibility();
  const { enqueueOfflineTask } = useOfflineQueue();

  const [tramites, setTramites] = useState<Tramite[]>(TRAMITES_SEED);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') ?? '');
  const [selectedTramite, setSelectedTramite] = useState<Tramite | null>(null);
  const [aiQuery, setAiQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AssistantResponse | null>(null);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) {
      setSearchTerm(q);
      setSelectedTramite(null);
    }
  }, [searchParams]);

  useEffect(() => {
    void (async () => {
      const cached = await storageService.getTramites();
      if (cached.length > 0) setTramites(cached);
    })();
  }, []);

  const filtered = tramites.filter((t) => {
    const q = searchTerm
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    if (!q) return true;

    const words = q.split(/\s+/).filter((w) => w.length > 2);
    const haystack = `${t.titulo} ${t.categoria} ${t.resumenCiudadano}`
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    return haystack.includes(q) || words.some((w) => haystack.includes(w));
  });

  const handleSpeakRequisitos = (tramite: Tramite) => {
    const reqText = tramite.requisitos
      .map((req, idx) => `Requisito ${idx + 1}: ${req}`)
      .join('. ');
    const fullText = `${tramite.titulo}. ${tramite.resumenVoz}. Lista de requisitos: ${reqText}. Costo: ${tramite.costo}`;
    speechService.speakText(fullText, accessibility.speechRate);
  };

  const handleStartRouteToOffice = (loc: TramiteLocation) => {
    setRouteNavigationIntent(
      createNavigationIntent({
        name: loc.nombre,
        address: loc.direccion,
        lat: loc.lat,
        lng: loc.lng,
        nodeId: loc.nodeId,
        autoStart: true,
      }),
    );
    pushToast(`Iniciando ruta hacia ${loc.nombre}`, 'info');
    navigate('/rutas');
  };

  const handleAskSimplify = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = aiQuery.trim();
    if (!clean) return;
    setAiLoading(true);

    try {
      const res = await geminiService.simplifyProcedure(clean, isOnline);
      setAiResult(res);

      if (!isOnline) {
        await enqueueOfflineTask('consulta', clean, 'Simplificación de Trámite');
        pushToast(
          'Sin conexión: consulta guardada en la cola de sincronización.',
          'warning',
        );
      }

      if (accessibility.autoReadAudio) {
        speechService.speakText(res.textoVoz, accessibility.speechRate);
      }
    } finally {
      setAiLoading(false);
    }
  };

  // Vista de Detalle del Trámite
  if (selectedTramite) {
    return (
      <div className="flex flex-col gap-4 pb-6">
        <header className="rc-brand-gradient rounded-b-[2rem] px-4 pb-6 pt-4 text-white shadow-lg">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                speechService.stopSpeaking();
                setSelectedTramite(null);
              }}
              aria-label="Volver al listado de trámites"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-white/20 px-4 text-xs font-bold hover:bg-white/30"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Trámites
            </button>
            <VoiceButton onClick={() => openVoiceModal(selectedTramite.titulo)} />
          </div>

          <span className="inline-block rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-bold">
            {selectedTramite.categoria}
          </span>
          <h1 className="mt-1.5 text-xl font-extrabold leading-tight">
            {selectedTramite.titulo}
          </h1>
        </header>

        <div className="flex flex-col gap-4 px-4">
          <Card>
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-brand-purple dark:text-pink-300">
              Explicación sencilla
            </h2>
            <p className="mt-2 text-sm leading-relaxed">
              {selectedTramite.resumenCiudadano}
            </p>
            <p className="mt-2 rounded-xl bg-surface-light px-3 py-2 text-xs font-bold dark:bg-surface-dark">
              Costo: {selectedTramite.costo}
            </p>
          </Card>

          <Card>
            <h2 className="text-base font-extrabold text-brand-purple dark:text-pink-300">
              Requisitos indispensables
            </h2>
            <ol className="mt-3 space-y-2.5 text-sm">
              {selectedTramite.requisitos.map((req, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-magenta text-xs font-extrabold text-white">
                    {idx + 1}.
                  </span>
                  <span className="pt-0.5 leading-snug">{req}</span>
                </li>
              ))}
            </ol>

            <h3 className="mt-5 text-sm font-extrabold text-brand-purple dark:text-pink-300">
              Pasos recomendados
            </h3>
            <ol className="mt-2 space-y-2 text-sm text-ink-secondary dark:text-ink-dark-secondary">
              {selectedTramite.pasos.map((paso, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-extrabold text-brand-purple dark:text-pink-300">
                    {idx + 1}.
                  </span>
                  <span>{paso}</span>
                </li>
              ))}
            </ol>

            <div className="mt-5">
              <AccessibleButton
                variant="purple"
                fullWidth
                onClick={() => handleSpeakRequisitos(selectedTramite)}
              >
                <Volume2 className="h-5 w-5" aria-hidden="true" />
                ESCUCHAR REQUISITOS
              </AccessibleButton>
            </div>
          </Card>

          {/* Tarjeta inferior cálida "¿Dónde realizarlo?" con botón Iniciar ruta en cada dirección */}
          <Card variant="warning">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="text-base font-extrabold">¿Dónde realizarlo?</h2>
            </div>
            <div className="mt-3 space-y-3">
              {selectedTramite.dondeRealizarlo.map((loc, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white/90 p-3.5 text-ink-primary dark:bg-surface-dark-card dark:text-white"
                >
                  <p className="text-sm font-extrabold">{loc.nombre}</p>
                  <p className="text-xs font-bold text-brand-purple dark:text-pink-300">
                    {loc.municipio} · {loc.horario}
                  </p>
                  <p className="mt-1 text-xs">{loc.direccion}</p>
                  <p className="mt-0.5 text-[11px] text-ink-secondary dark:text-ink-dark-secondary">
                    Referencia: {loc.referencia}
                  </p>

                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleStartRouteToOffice(loc)}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-brand-orange px-3.5 text-xs font-extrabold text-ink-primary shadow-sm hover:bg-brand-orange-hover"
                    >
                      <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                      Iniciar ruta
                    </button>
                    {isOnline && (
                      <a
                        href={buildGoogleMapsUrl(loc.lat, loc.lng, loc.nombre)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Abrir ${loc.nombre} en Google Maps`}
                        className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-full border border-brand-magenta px-3 text-xs font-bold text-brand-magenta dark:text-pink-300"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        Maps
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Vista de Buscador y Catálogo
  return (
    <div className="flex flex-col gap-4 pb-6">
      <header className="rc-brand-gradient rounded-b-[2.25rem] px-4 pb-6 pt-5 text-white shadow-lg">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold">Trámites</h1>
            <p className="text-xs text-pink-100">
              Guías simplificadas 100% disponibles sin conexión.
            </p>
          </div>
          <VoiceButton
            onClick={() => openVoiceModal()}
            ariaLabel="Buscar trámite usando la voz"
          />
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-purple"
            aria-hidden="true"
          />
          <label htmlFor="tramite-search" className="sr-only">
            Buscar trámite
          </label>
          <input
            id="tramite-search"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar trámite (ej. Acta, Apoyo, Credencial)"
            className="min-h-[48px] w-full rounded-full bg-white pl-10 pr-4 text-sm font-semibold text-ink-primary placeholder:text-ink-secondary shadow-inner"
          />
        </div>
      </header>

      <div className="flex flex-col gap-3 px-4">
        {filtered.length === 0 ? (
          <Card>
            <p className="text-sm font-semibold">
              No encontramos un trámite con ese nombre en el catálogo rápido. Usa la
              herramienta inferior para simplificarlo con RutaContigo.
            </p>
          </Card>
        ) : (
          filtered.map((tramite) => (
            <button
              key={tramite.id}
              type="button"
              onClick={() => setSelectedTramite(tramite)}
              className="flex w-full items-center justify-between gap-3 rounded-3xl border border-purple-100 bg-white p-4 text-left shadow-sm transition hover:border-brand-magenta dark:border-surface-dark-border dark:bg-surface-dark-card"
            >
              <div className="min-w-0 flex-1">
                <span className="inline-block rounded-full bg-pink-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-magenta dark:bg-purple-900/60 dark:text-pink-200">
                  {tramite.categoria}
                </span>
                <h2 className="mt-1 text-base font-extrabold leading-snug">
                  {tramite.titulo}
                </h2>
                <p className="mt-1 line-clamp-2 text-xs text-ink-secondary dark:text-ink-dark-secondary">
                  {tramite.resumenCiudadano}
                </p>
              </div>
              <ChevronRight
                className="h-5 w-5 shrink-0 text-brand-purple dark:text-pink-300"
                aria-hidden="true"
              />
            </button>
          ))
        )}

        {/* Simplificar otro trámite o preguntar con IA */}
        <Card className="mt-2">
          <div className="flex items-center gap-2 text-brand-purple dark:text-pink-300">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-base font-extrabold">
              Simplificar otro trámite o preguntar con IA
            </h2>
          </div>
          <p className="mt-1 text-xs text-ink-secondary dark:text-ink-dark-secondary">
            Pega una convocatoria o escribe tu duda; si no hay señal se guardará en tu cola
            diferida.
          </p>

          <form onSubmit={handleAskSimplify} className="mt-3 space-y-2.5">
            <label htmlFor="ai-simplify-input" className="sr-only">
              Escribe el trámite o convocatoria que deseas simplificar
            </label>
            <textarea
              id="ai-simplify-input"
              rows={2}
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              placeholder="Ej. ¿Qué necesito para renovar mi tarjeta de apoyo o pedir constancia escolar?"
              className="w-full rounded-2xl border border-purple-200 bg-surface-light p-3 text-sm dark:border-surface-dark-border dark:bg-surface-dark dark:text-white"
            />
            <AccessibleButton
              type="submit"
              variant="magenta"
              fullWidth
              disabled={aiLoading || !aiQuery.trim()}
            >
              {aiLoading ? 'Simplificando...' : 'Simplificar en lenguaje claro'}
            </AccessibleButton>
          </form>

          {aiResult && (
            <div className="mt-4 rounded-2xl border border-purple-200 bg-surface-light p-3.5 dark:border-surface-dark-border dark:bg-surface-dark">
              {aiResult.aviso && (
                <p className="mb-2 text-xs font-bold text-alert-warn-text dark:text-amber-300">
                  {aiResult.aviso}
                </p>
              )}
              <p className="whitespace-pre-line text-sm leading-relaxed">
                {aiResult.textoPantalla}
              </p>
              <button
                type="button"
                onClick={() =>
                  speechService.speakText(aiResult.textoVoz, accessibility.speechRate)
                }
                className="mt-3 inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-brand-purple px-4 text-xs font-bold text-white"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                Escuchar explicación
              </button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
