import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Mic,
  MicOff,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { useAccessibility } from '../../hooks/useAccessibility';
import { intentRouterService } from '../../services/intentRouterService';
import { speechService, VoiceCaptureState } from '../../services/speechService';
import { SmartIntentResult } from '../../types';
import { AccessibleButton } from './AccessibleButton';

const EXAMPLE_INTENTS = [
  'Se me ponchó una llanta',
  'Busco una gasolinera cercana',
  'Quiero sacar mi acta de nacimiento',
  'Cómo está el tráfico en Maltrata',
  'Eventos comunitarios cercanos',
];

export const SmartAssistantFab: React.FC = () => {
  const {
    smartAssistantOpen,
    openSmartAssistant,
    closeSmartAssistant,
    pushToast,
  } = useAppContext();
  const { accessibility } = useAccessibility();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [captureState, setCaptureState] = useState<VoiceCaptureState>('idle');
  const [voiceError, setVoiceError] = useState('');
  const [previewResult, setPreviewResult] = useState<SmartIntentResult | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      stopRef.current?.();
      speechService.stopActiveRecognition();
    };
  }, []);

  const handleRouteByIntent = (rawText: string) => {
    const clean = rawText.trim();
    if (!clean) return;
    const intent = intentRouterService.resolveIntent(clean);
    setPreviewResult(intent);

    if (accessibility.autoReadAudio) {
      speechService.speakText(intent.explanation, accessibility.speechRate);
    }

    window.setTimeout(() => {
      closeSmartAssistant();
      setQuery('');
      setPreviewResult(null);
      navigate(intent.targetPath);
      pushToast(`Redirigido a: ${intent.sectionLabel}`, 'info');
    }, 650);
  };

  const toggleVoice = async () => {
    if (captureState === 'listening' || captureState === 'requesting_permission') {
      stopRef.current?.();
      setCaptureState('idle');
      return;
    }

    setVoiceError('');
    let captured = '';
    const stopFn = await speechService.startListening({
      onStateChange: setCaptureState,
      onTranscript: (text, isFinal) => {
        captured = text;
        setQuery(text);
        if (isFinal && text.trim()) {
          handleRouteByIntent(text);
        }
      },
      onError: (msg) => {
        setVoiceError(msg);
      },
      onEnd: (finalText) => {
        const finalVal = (finalText || captured).trim();
        if (finalVal && !previewResult) {
          handleRouteByIntent(finalVal);
        }
      },
    });
    stopRef.current = stopFn;
  };

  return (
    <>
      {/* Botón flotante accesible en toda la app */}
      {!smartAssistantOpen && (
        <button
          type="button"
          onClick={openSmartAssistant}
          aria-label="Abrir asistente inteligente y redirección rápida"
          className="rc-brand-gradient fixed bottom-20 right-4 z-30 flex min-h-[52px] items-center gap-2 rounded-full border-2 border-white px-4 py-2.5 text-xs font-extrabold text-white shadow-xl transition-transform hover:scale-105 active:scale-95 dark:border-surface-dark-border sm:right-[calc(50%-204px)]"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>¿En qué te ayudo?</span>
        </button>
      )}

      {/* Modal de asistencia y redirección inteligente */}
      {smartAssistantOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Asistente general de redirección inteligente"
          className="fixed inset-0 z-50 mx-auto flex max-w-[440px] items-end bg-black/50 p-3 backdrop-blur-sm"
        >
          <div className="w-full rounded-3xl border border-purple-200 bg-white p-5 shadow-2xl dark:border-surface-dark-border dark:bg-surface-dark-card">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="rc-brand-gradient flex h-10 w-10 items-center justify-center rounded-full text-white">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold">
                    Asistente Inteligente RutaContigo
                  </h2>
                  <p className="text-xs text-ink-secondary dark:text-ink-dark-secondary">
                    Dime o escribe qué necesitas y te llevo directo.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  speechService.stopActiveRecognition();
                  closeSmartAssistant();
                }}
                aria-label="Cerrar asistente inteligente"
                className="rounded-full p-2 hover:bg-purple-50 dark:hover:bg-surface-dark-border"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleRouteByIntent(query);
              }}
              className="mt-4 flex items-center gap-2"
            >
              <label htmlFor="smart-intent-input" className="sr-only">
                Explica qué necesitas hacer o buscar
              </label>
              <input
                id="smart-intent-input"
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ej. Se me ponchó una llanta, busco acta..."
                className="min-h-[48px] flex-1 rounded-full border border-purple-200 bg-surface-light px-4 text-sm text-ink-primary dark:border-surface-dark-border dark:bg-surface-dark dark:text-white"
              />
              <button
                type="button"
                onClick={() => void toggleVoice()}
                aria-label="Dictar necesidad por voz"
                className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow ${
                  captureState === 'listening'
                    ? 'bg-brand-orange text-ink-primary animate-pulse'
                    : 'bg-brand-purple text-white'
                }`}
              >
                {captureState === 'listening' ? (
                  <MicOff className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Mic className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
              <button
                type="submit"
                disabled={!query.trim()}
                aria-label="Ir a la sección correspondiente"
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-magenta text-white shadow disabled:opacity-45"
              >
                <Send className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>

            {voiceError && (
              <p className="mt-2 text-xs font-semibold text-alert-warn-text dark:text-amber-300">
                {voiceError}
              </p>
            )}

            {previewResult && (
              <div className="mt-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-bold text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-100">
                <p className="flex items-center gap-1.5">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  Redirigiendo a: {previewResult.sectionLabel}
                </p>
                <p className="mt-1 font-normal">{previewResult.explanation}</p>
              </div>
            )}

            <div className="mt-4">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-ink-secondary dark:text-ink-dark-secondary">
                Accesos rápidos inteligentes
              </p>
              <div className="flex flex-wrap gap-1.5">
                {EXAMPLE_INTENTS.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => handleRouteByIntent(ex)}
                    className="rounded-full border border-purple-200 bg-surface-light px-3 py-1.5 text-xs font-semibold text-brand-purple hover:bg-purple-100 dark:border-surface-dark-border dark:bg-surface-dark dark:text-pink-200"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <AccessibleButton
                variant="orange"
                fullWidth
                onClick={() => {
                  closeSmartAssistant();
                  navigate('/manuales');
                }}
              >
                Ir directo a Manuales y Lugares Seguros
              </AccessibleButton>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
