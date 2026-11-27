import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Mic,
  MicOff,
  Navigation,
  Send,
  ShieldAlert,
  Volume2,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { useAccessibility } from '../../hooks/useAccessibility';
import { useConnectivity } from '../../hooks/useConnectivity';
import { useOfflineQueue } from '../../hooks/useOfflineQueue';
import { geminiService } from '../../services/geminiService';
import { speechService, VoiceCaptureState } from '../../services/speechService';
import { AssistantResponse } from '../../types';
import { AccessibleButton } from '../common/AccessibleButton';
import { WaveformVisualizer } from './WaveformVisualizer';

interface VoiceAssistantViewProps {
  asFullPage?: boolean;
}

const QUICK_PROMPTS = [
  '¿Cómo tramito mi pensión?',
  '¿Hay neblina en Maltrata?',
  'Teléfonos de emergencia',
  'Eventos en Acatzingo',
];

export const VoiceAssistantView: React.FC<VoiceAssistantViewProps> = ({
  asFullPage = false,
}) => {
  const { closeVoiceModal, voiceInitialPrompt, voiceInitialInput, pushToast } =
    useAppContext();
  const { isOnline } = useConnectivity();
  const { enqueueOfflineTask } = useOfflineQueue();
  const { accessibility } = useAccessibility();
  const navigate = useNavigate();

  const [captureState, setCaptureState] = useState<VoiceCaptureState>('idle');
  const [transcript, setTranscript] = useState('');
  const [textInput, setTextInput] = useState('');
  const [sttNotice, setSttNotice] = useState('');
  const [response, setResponse] = useState<AssistantResponse | null>(null);

  const stopListeningRef = useRef<(() => void) | null>(null);
  const submittedForTurnRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);

  const sttSupported = speechService.isSttSupported();
  const listening = captureState === 'listening';
  const processing = captureState === 'processing';
  const requestingPerm = captureState === 'requesting_permission';

  const handleQuery = useCallback(
    async (rawQuery: string) => {
      const clean = rawQuery.trim();
      if (!clean) return;

      setTranscript(clean);
      setTextInput('');
      setCaptureState('processing');
      setSttNotice('');

      try {
        const res = await geminiService.askAssistant(clean, isOnline);
        if (!isMountedRef.current) return;
        setResponse(res);

        if (!isOnline) {
          await enqueueOfflineTask('consulta', clean, 'Asistente de Voz');
          pushToast('Consulta guardada en la cola de sincronización.', 'warning');
        }

        speechService.speakText(res.textoVoz, accessibility.speechRate);
      } finally {
        if (isMountedRef.current) {
          setCaptureState('idle');
        }
      }
    },
    [isOnline, enqueueOfflineTask, pushToast, accessibility.speechRate],
  );

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopListeningRef.current?.();
      speechService.stopActiveRecognition();
      speechService.stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (voiceInitialPrompt) {
      void handleQuery(voiceInitialPrompt);
    } else if (voiceInitialInput) {
      setTextInput(voiceInitialInput);
    }
  }, [voiceInitialPrompt, voiceInitialInput, handleQuery]);

  const toggleMic = async () => {
    if (listening || requestingPerm) {
      stopListeningRef.current?.();
      setCaptureState('idle');
      return;
    }

    speechService.stopSpeaking();
    setSttNotice('');
    submittedForTurnRef.current = false;

    const stopFn = await speechService.startListening({
      onStateChange: (nextState) => {
        if (isMountedRef.current) {
          setCaptureState(nextState);
        }
      },
      onTranscript: (text, isFinal) => {
        if (!isMountedRef.current) return;
        setTranscript(text);
        if (isFinal && text.trim() && !submittedForTurnRef.current) {
          submittedForTurnRef.current = true;
          void handleQuery(text);
        }
      },
      onError: (friendly) => {
        if (!isMountedRef.current) return;
        setSttNotice(friendly);
        setCaptureState('error');
      },
      onEnd: (finalText) => {
        if (!isMountedRef.current) return;
        if (finalText.trim() && !submittedForTurnRef.current) {
          submittedForTurnRef.current = true;
          void handleQuery(finalText);
        }
      },
    });

    stopListeningRef.current = stopFn;
  };

  const handleNavigate = (path: string) => {
    speechService.stopActiveRecognition();
    speechService.stopSpeaking();
    if (!asFullPage) {
      closeVoiceModal();
    }
    navigate(path);
  };

  return (
    <div className="flex flex-1 flex-col bg-surface-light dark:bg-surface-dark">
      {/* Mitad superior con gradiente magenta-morado */}
      <div className="rc-brand-gradient relative rounded-b-[2.25rem] px-5 pb-7 pt-5 text-white shadow-lg">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-pink-100">
              Asistente Manos Libres
            </p>
            <h2 className="text-xl font-extrabold">
              {requestingPerm
                ? 'Verificando micrófono...'
                : listening
                  ? 'Te estoy escuchando...'
                  : processing
                    ? 'Procesando consulta...'
                    : 'Habla ahora...'}
            </h2>
          </div>
          {!asFullPage && (
            <button
              type="button"
              onClick={closeVoiceModal}
              aria-label="Cerrar asistente de voz"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="my-3 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => void toggleMic()}
            aria-label={
              listening
                ? 'Detener escucha del micrófono'
                : 'Activar micrófono para hablar ahora'
            }
            className={`flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/60 shadow-2xl transition-all ${
              listening
                ? 'scale-105 bg-brand-orange text-ink-primary animate-pulse'
                : 'bg-brand-purple text-white hover:bg-brand-purple-hover'
            }`}
          >
            {listening ? (
              <MicOff className="h-10 w-10" aria-hidden="true" />
            ) : (
              <Mic className="h-10 w-10" aria-hidden="true" />
            )}
          </button>

          <WaveformVisualizer active={listening || processing} />

          <p className="text-center text-sm font-medium text-pink-50">
            {listening
              ? 'Escuchando en español (es-MX). Toca el botón para detener.'
              : requestingPerm
                ? 'Autoriza el permiso de micrófono en tu navegador.'
                : sttSupported
                  ? 'Toca el micrófono o escribe tu pregunta abajo.'
                  : 'Este navegador no admite dictado por micrófono; usa el cuadro de texto abajo.'}
          </p>
        </div>
      </div>

      {/* Cuerpo inferior con transcripción, respuesta y accesos críticos */}
      <div className="flex flex-1 flex-col gap-4 p-4">
        {sttNotice && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-alert-warn-bg p-3 text-xs font-semibold text-alert-warn-text dark:border-amber-700 dark:bg-[#2A1D08] dark:text-amber-200"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{sttNotice}</span>
          </div>
        )}

        {/* Entrada alternativa por texto */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleQuery(textInput);
          }}
          className="flex items-center gap-2"
        >
          <label htmlFor="voice-fallback-input" className="sr-only">
            Escribe tu consulta o reporte
          </label>
          <input
            id="voice-fallback-input"
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Escribe aquí (ej. pensión, neblina, acta)..."
            className="min-h-[48px] flex-1 rounded-full border border-purple-200 bg-white px-4 text-sm text-ink-primary placeholder:text-ink-secondary dark:border-surface-dark-border dark:bg-surface-dark-card dark:text-white dark:placeholder:text-ink-dark-secondary"
          />
          <button
            type="submit"
            aria-label="Enviar consulta por texto"
            disabled={!textInput.trim() || processing}
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-purple text-white shadow-md hover:bg-brand-purple-hover disabled:opacity-50"
          >
            <Send className="h-5 w-5" aria-hidden="true" />
          </button>
        </form>

        {/* Sugerencias rápidas */}
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void handleQuery(prompt)}
              className="rounded-full border border-purple-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-purple hover:bg-purple-50 dark:border-surface-dark-border dark:bg-surface-dark-card dark:text-pink-200"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Transcripción en tiempo real */}
        {transcript && (
          <div className="rounded-2xl border border-purple-200 bg-white p-3.5 dark:border-surface-dark-border dark:bg-surface-dark-card">
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink-secondary dark:text-ink-dark-secondary">
              Tu consulta
            </p>
            <p className="mt-1 text-sm font-semibold">{transcript}</p>
          </div>
        )}

        {/* Respuesta concisa */}
        {processing && (
          <div className="rounded-2xl bg-purple-50 p-4 text-sm font-semibold text-brand-purple dark:bg-surface-dark-card dark:text-pink-200">
            Preparando respuesta clara para ti...
          </div>
        )}

        {response && !processing && (
          <div className="rounded-3xl border border-purple-200 bg-white p-4 shadow-sm dark:border-surface-dark-border dark:bg-surface-dark-card">
            {!isOnline && (
              <div className="mb-3 rounded-xl bg-alert-warn-bg px-3 py-2 text-xs font-bold text-alert-warn-text dark:bg-[#2A1D08] dark:text-amber-200">
                Sin conexión: consulta guardada en la cola de sincronización y respuesta preliminar
                cargada desde guías locales.
              </div>
            )}
            {isOnline && response.aviso && (
              <p className="mb-2 text-xs font-medium text-ink-secondary dark:text-ink-dark-secondary">
                {response.aviso}
              </p>
            )}
            <p className="whitespace-pre-line text-sm leading-relaxed">
              {response.textoPantalla}
            </p>
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() =>
                  speechService.speakText(response.textoVoz, accessibility.speechRate)
                }
                aria-label="Volver a escuchar respuesta"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-purple-100 px-4 text-xs font-bold text-brand-purple hover:bg-purple-200 dark:bg-purple-900/60 dark:text-pink-200"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                Escuchar de nuevo
              </button>
            </div>
          </div>
        )}

        {/* Botones grandes inferiores obligatorios */}
        <div className="mt-auto flex flex-col gap-3 pt-2">
          <AccessibleButton
            variant="purple"
            fullWidth
            onClick={() => handleNavigate('/rutas')}
          >
            <Navigation className="h-5 w-5" aria-hidden="true" />
            IR A NAVEGACIÓN
          </AccessibleButton>
          <AccessibleButton
            variant="orange"
            fullWidth
            onClick={() => handleNavigate('/auxilio')}
          >
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            BOTÓN DE EMERGENCIA (Auxilio)
          </AccessibleButton>
        </div>
      </div>
    </div>
  );
};

export const VoiceModal: React.FC = () => {
  const { voiceModalOpen } = useAppContext();

  if (!voiceModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Asistente de Voz RutaContigo"
      className="fixed inset-0 z-40 mx-auto flex max-w-[440px] flex-col overflow-y-auto bg-surface-light dark:bg-surface-dark"
    >
      <VoiceAssistantView />
    </div>
  );
};
