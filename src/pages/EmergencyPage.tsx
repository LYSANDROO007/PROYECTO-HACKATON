import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  HeartPulse,
  PhoneCall,
  ShieldAlert,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/common/Card';
import { VoiceButton } from '../components/voice/VoiceButton';
import { useAppContext } from '../context/AppContext';
import { EMERGENCY_CHANNELS, SAFETY_PROTOCOLS } from '../data/auxilioSeed';
import { useAccessibility } from '../hooks/useAccessibility';
import { speechService } from '../services/speechService';
import { storageService } from '../services/storageService';
import { EmergencyChannel, SafetyProtocol } from '../types';

export const EmergencyPage: React.FC = () => {
  const navigate = useNavigate();
  const { openVoiceModal } = useAppContext();
  const { accessibility } = useAccessibility();

  const [channels, setChannels] = useState<EmergencyChannel[]>(EMERGENCY_CHANNELS);
  const [protocols, setProtocols] = useState<SafetyProtocol[]>(SAFETY_PROTOCOLS);
  const [speakingProtId, setSpeakingProtId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      speechService.stopSpeaking();
    };
  }, []);

  const handleToggleSpeakProtocol = (prot: SafetyProtocol) => {
    if (speakingProtId === prot.id) {
      speechService.stopSpeaking();
      setSpeakingProtId(null);
      return;
    }
    const started = speechService.speakText(prot.resumenVoz, accessibility.speechRate, {
      onStart: () => setSpeakingProtId(prot.id),
      onEnd: () => setSpeakingProtId(null),
      onError: () => setSpeakingProtId(null),
    });
    if (!started) setSpeakingProtId(null);
  };

  useEffect(() => {
    void (async () => {
      const [c, p] = await Promise.all([
        storageService.getEmergencyChannels(),
        storageService.getSafetyProtocols(),
      ]);
      if (c.length > 0) setChannels(c);
      if (p.length > 0) setProtocols(p);
    })();
  }, []);

  return (
    <div className="flex flex-col gap-4 pb-6">
      <header className="rounded-b-[2.25rem] bg-brand-orange px-4 pb-6 pt-4 text-ink-primary shadow-lg">
        <div className="mb-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/inicio')}
            aria-label="Volver a Inicio"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-ink-primary px-4 text-xs font-extrabold text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Inicio
          </button>
          <VoiceButton
            onClick={() => openVoiceModal('Necesito ayuda o teléfonos de emergencia')}
            ariaLabel="Asistente de voz para auxilio"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-7 w-7 shrink-0" aria-hidden="true" />
          <div>
            <h1 className="text-2xl font-extrabold">Auxilio y Resguardo</h1>
            <p className="text-xs font-bold">
              Números directos, salud y protocolos 100% disponibles sin internet.
            </p>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-4 px-4">
        {/* Canales de marcación directa */}
        <section aria-labelledby="canales-heading" className="space-y-3">
          <h2
            id="canales-heading"
            className="text-base font-extrabold text-brand-purple dark:text-pink-300"
          >
            Teléfonos de auxilio inmediato
          </h2>

          {channels.map((ch) => (
            <Card key={ch.id} variant={ch.prioritario ? 'warning' : 'default'}>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-extrabold">{ch.nombre}</h3>
                  <p className="text-xs font-bold opacity-85">{ch.cobertura}</p>
                  <p className="mt-1 text-xs leading-snug">{ch.descripcion}</p>
                </div>
                <a
                  href={ch.telHref}
                  aria-label={`Llamar a ${ch.nombre} al ${ch.numero}`}
                  className="inline-flex min-h-[48px] shrink-0 items-center gap-1.5 rounded-full bg-brand-orange px-4 py-2 text-sm font-extrabold text-ink-primary shadow hover:bg-brand-orange-hover"
                >
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                  {ch.numero}
                </a>
              </div>
            </Card>
          ))}
        </section>

        {/* Protocolos de salud y resguardo en carretera */}
        <section aria-labelledby="protocolos-heading" className="space-y-3">
          <h2
            id="protocolos-heading"
            className="flex items-center gap-2 text-base font-extrabold text-brand-purple dark:text-pink-300"
          >
            <HeartPulse className="h-5 w-5" aria-hidden="true" />
            Orientación de salud y resguardo
          </h2>

          {protocols.map((prot) => (
            <Card
              key={prot.id}
              variant={prot.nivel === 'critico' ? 'critical' : 'default'}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-extrabold leading-snug">
                  {prot.titulo}
                </h3>
                <span className="shrink-0 rounded-full bg-black/10 px-2.5 py-0.5 text-[11px] font-bold uppercase dark:bg-white/15">
                  {prot.tipo === 'salud' ? 'Salud' : 'Resguardo'}
                </span>
              </div>

              <ol className="mt-3 space-y-2 text-sm">
                {prot.pasos.map((paso, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-extrabold">{idx + 1}.</span>
                    <span>{paso}</span>
                  </li>
                ))}
              </ol>

              {prot.ubicacionesSeguras && prot.ubicacionesSeguras.length > 0 && (
                <div className="mt-3 rounded-2xl bg-white/75 p-3 text-xs text-ink-primary dark:bg-surface-dark dark:text-ink-dark-secondary">
                  <p className="font-extrabold">Puntos seguros cercanos:</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4">
                    {prot.ubicacionesSeguras.map((ub, i) => (
                      <li key={i}>{ub}</li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="button"
                onClick={() => handleToggleSpeakProtocol(prot)}
                className={`mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-4 text-xs font-bold transition ${
                  speakingProtId === prot.id
                    ? 'bg-brand-orange text-ink-primary'
                    : 'bg-brand-purple text-white hover:bg-brand-purple-hover'
                }`}
              >
                {speakingProtId === prot.id ? (
                  <>
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                    Detener lectura por voz
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    Escuchar protocolo por voz
                  </>
                )}
              </button>
            </Card>
          ))}
        </section>
      </div>
    </div>
  );
};
