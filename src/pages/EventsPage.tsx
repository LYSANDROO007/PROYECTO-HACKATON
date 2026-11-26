import React, { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, MapPin, Sparkles, Volume2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { Card } from '../components/common/Card';
import { VoiceButton } from '../components/voice/VoiceButton';
import { useAppContext } from '../context/AppContext';
import { EVENTOS_SEED } from '../data/eventosSeed';
import { useAccessibility } from '../hooks/useAccessibility';
import { useConnectivity } from '../hooks/useConnectivity';
import { geminiService } from '../services/geminiService';
import { speechService } from '../services/speechService';
import { storageService } from '../services/storageService';
import { AssistantResponse, CommunityEvent } from '../types';

export const EventsPage: React.FC = () => {
  const navigate = useNavigate();
  const { openVoiceModal } = useAppContext();
  const { accessibility } = useAccessibility();
  const { isOnline } = useConnectivity();

  const [eventos, setEventos] = useState<CommunityEvent[]>(EVENTOS_SEED);
  const [expandedId, setExpandedId] = useState<string>(EVENTOS_SEED[0].id);
  const [rawNotice, setRawNotice] = useState('');
  const [organizing, setOrganizing] = useState(false);
  const [organizedResp, setOrganizedResp] = useState<AssistantResponse | null>(null);

  useEffect(() => {
    void (async () => {
      const cached = await storageService.getEventos();
      if (cached.length > 0) setEventos(cached);
    })();
  }, []);

  const handleOrganizeNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawNotice.trim()) return;
    setOrganizing(true);
    try {
      const res = await geminiService.organizeCommunityEvent(rawNotice, isOnline);
      setOrganizedResp(res);
    } finally {
      setOrganizing(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 pb-6">
      <header className="rc-brand-gradient rounded-b-[2.25rem] px-4 pb-6 pt-4 text-white shadow-lg">
        <div className="mb-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/inicio')}
            aria-label="Volver a Inicio"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-white/20 px-4 text-xs font-bold hover:bg-white/30"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Inicio
          </button>
          <VoiceButton onClick={() => openVoiceModal('Eventos comunitarios')} />
        </div>

        <h1 className="text-2xl font-extrabold">Eventos Comunitarios</h1>
        <p className="mt-1 text-xs text-pink-100">
          Jornadas gratuitas, ferias de trámites y puntos de apoyo en Puebla–Orizaba.
        </p>
      </header>

      <div className="flex flex-col gap-4 px-4">
        {eventos.map((ev) => {
          const isOpen = expandedId === ev.id;
          return (
            <Card key={ev.id}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded-full bg-pink-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-magenta dark:bg-purple-900/60 dark:text-pink-200">
                    {ev.categoria} · {ev.municipio}
                  </span>
                  <h2 className="mt-1.5 text-lg font-extrabold leading-snug">
                    {ev.titulo}
                  </h2>
                </div>
              </div>

              {/* Datos básicos obligatorios: qué, cuándo, dónde, para qué */}
              <dl className="mt-3 space-y-2 text-sm">
                <div>
                  <dt className="text-xs font-extrabold uppercase text-brand-purple dark:text-pink-300">
                    Qué es
                  </dt>
                  <dd className="text-ink-secondary dark:text-ink-dark-secondary">
                    {ev.que}
                  </dd>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand-magenta"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="inline font-bold">Cuándo: </dt>
                    <dd className="inline">{ev.cuando}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand-magenta"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="inline font-bold">Dónde: </dt>
                    <dd className="inline">{ev.donde}</dd>
                  </div>
                </div>
                <div>
                  <dt className="text-xs font-extrabold uppercase text-brand-purple dark:text-pink-300">
                    Para qué sirve
                  </dt>
                  <dd className="text-ink-secondary dark:text-ink-dark-secondary">
                    {ev.paraQue}
                  </dd>
                </div>
              </dl>

              {/* Datos complementarios desplegables */}
              {isOpen && (
                <div className="mt-4 space-y-3 rounded-2xl bg-surface-light p-3.5 text-xs dark:bg-surface-dark">
                  <div>
                    <p className="font-extrabold text-brand-purple dark:text-pink-300">
                      Qué llevar
                    </p>
                    <ul className="mt-1 list-disc space-y-1 pl-4">
                      {ev.queLlevar.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="font-extrabold text-brand-purple dark:text-pink-300">
                      Requisitos
                    </p>
                    <ul className="mt-1 list-disc space-y-1 pl-4">
                      {ev.requisitos.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="font-extrabold text-brand-purple dark:text-pink-300">
                      Apoyos disponibles
                    </p>
                    <ul className="mt-1 list-disc space-y-1 pl-4">
                      {ev.apoyos.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="font-extrabold text-brand-purple dark:text-pink-300">
                      Cómo participar
                    </p>
                    <p className="mt-1">{ev.comoParticipar}</p>
                  </div>
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                <AccessibleButton
                  variant="purple"
                  onClick={() =>
                    speechService.speakText(ev.resumenVoz, accessibility.speechRate)
                  }
                  className="flex-1"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  Escuchar
                </AccessibleButton>
                <AccessibleButton
                  variant="outline-magenta"
                  onClick={() => setExpandedId(isOpen ? '' : ev.id)}
                  className="flex-1"
                >
                  {isOpen ? 'Ocultar detalles' : 'Requisitos y apoyos'}
                </AccessibleButton>
              </div>
            </Card>
          );
        })}

        {/* Organizador de avisos comunitarios */}
        <Card>
          <div className="flex items-center gap-2 text-brand-purple dark:text-pink-300">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-base font-extrabold">
              Ordenar un aviso comunitario nuevo
            </h2>
          </div>
          <form onSubmit={handleOrganizeNotice} className="mt-3 space-y-2.5">
            <label htmlFor="event-raw-notice" className="sr-only">
              Pega el texto de un cartel o aviso comunitario
            </label>
            <textarea
              id="event-raw-notice"
              rows={2}
              value={rawNotice}
              onChange={(e) => setRawNotice(e.target.value)}
              placeholder="Ej. Mañana vacunación gratuita en la plaza de Esperanza de 9 a 2..."
              className="w-full rounded-2xl border border-purple-200 bg-surface-light p-3 text-sm dark:border-surface-dark-border dark:bg-surface-dark dark:text-white"
            />
            <AccessibleButton
              type="submit"
              variant="magenta"
              fullWidth
              disabled={organizing || !rawNotice.trim()}
            >
              {organizing ? 'Organizando...' : 'Ordenar en guía clara'}
            </AccessibleButton>
          </form>

          {organizedResp && (
            <div className="mt-3 rounded-2xl bg-surface-light p-3 text-sm dark:bg-surface-dark">
              <p className="whitespace-pre-line">{organizedResp.textoPantalla}</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
