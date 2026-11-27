import { SpeechRatePreference } from '../types';

export type VoiceCaptureState =
  | 'idle'
  | 'requesting_permission'
  | 'listening'
  | 'processing'
  | 'error';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  }
}

const RATE_MAP: Record<SpeechRatePreference, number> = {
  lenta: 0.84,
  normal: 1.0,
  rapida: 1.18,
};

let activeRecognition: SpeechRecognitionInstance | null = null;

function sanitizeForSpeech(text: string): string {
  return text
    .replace(/[*_`#>~]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getPreferredSpanishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  return (
    voices.find((v) => v.lang.toLowerCase() === 'es-mx') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('es-419')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('es')) ||
    null
  );
}

async function ensureMicrophonePermission(): Promise<{ ok: boolean; message?: string }> {
  if (typeof navigator === 'undefined') {
    return { ok: false, message: 'Entorno sin acceso a audio.' };
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    // Algunos navegadores antiguos manejan permisos directamente al invocar SpeechRecognition
    return { ok: true };
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // Liberar de inmediato el stream para evitar conflicto con Web Speech API
    for (const track of stream.getTracks()) {
      track.stop();
    }
    return { ok: true };
  } catch (err) {
    const domErr = err as { name?: string };
    if (domErr?.name === 'NotAllowedError' || domErr?.name === 'PermissionDeniedError') {
      return {
        ok: false,
        message:
          'Permiso de micrófono denegado. Habilítalo en el ícono de candado del navegador o escribe tu texto abajo.',
      };
    }
    if (domErr?.name === 'NotFoundError' || domErr?.name === 'DevicesNotFoundError') {
      return {
        ok: false,
        message:
          'No se detectó micrófono en este dispositivo. Usa el cuadro de texto para escribir.',
      };
    }
    return {
      ok: false,
      message:
        'No fue posible activar el micrófono. Verifica que otra aplicación no lo esté usando.',
    };
  }
}

export const speechService = {
  isTtsSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  },

  isSttSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  },

  stopSpeaking(): void {
    if (!this.isTtsSupported()) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignorar errores en navegadores restringidos
    }
  },

  stopActiveRecognition(): void {
    if (!activeRecognition) return;
    try {
      activeRecognition.onresult = null;
      activeRecognition.onerror = null;
      activeRecognition.onend = null;
      activeRecognition.abort();
    } catch {
      // Ignorar si ya cerró
    } finally {
      activeRecognition = null;
    }
  },

  speakText(
    rawText: string,
    ratePref: SpeechRatePreference = 'normal',
    callbacks?: {
      onStart?: () => void;
      onEnd?: () => void;
      onError?: () => void;
    },
  ): boolean {
    if (!this.isTtsSupported()) {
      callbacks?.onError?.();
      return false;
    }

    const cleanText = sanitizeForSpeech(rawText);
    if (!cleanText) {
      callbacks?.onEnd?.();
      return false;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'es-MX';
      utterance.rate = RATE_MAP[ratePref] ?? 1.0;
      utterance.pitch = 1.0;

      const voice = getPreferredSpanishVoice();
      if (voice) {
        utterance.voice = voice;
      }

      utterance.onstart = () => callbacks?.onStart?.();
      utterance.onend = () => callbacks?.onEnd?.();
      utterance.onerror = () => callbacks?.onError?.();

      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      callbacks?.onError?.();
      return false;
    }
  },

  async startListening(handlers: {
    onStateChange?: (state: VoiceCaptureState) => void;
    onTranscript: (text: string, isFinal: boolean) => void;
    onError: (friendlyMessage: string) => void;
    onEnd: (finalText: string) => void;
  }): Promise<(() => void) | null> {
    const RecognitionCtor =
      typeof window !== 'undefined'
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : undefined;

    if (!RecognitionCtor) {
      handlers.onStateChange?.('error');
      handlers.onError(
        'Tu navegador no permite dictado por voz. Escribe tu consulta en el cuadro de texto.',
      );
      handlers.onEnd('');
      return null;
    }

    // Limpiar cualquier sesión previa para evitar InvalidStateError
    this.stopActiveRecognition();
    this.stopSpeaking();

    handlers.onStateChange?.('requesting_permission');
    const perm = await ensureMicrophonePermission();
    if (!perm.ok) {
      handlers.onStateChange?.('error');
      handlers.onError(perm.message || 'No se otorgó permiso al micrófono.');
      handlers.onEnd('');
      return null;
    }

    try {
      const recognition = new RecognitionCtor();
      activeRecognition = recognition;
      recognition.lang = 'es-MX';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      let latestTranscript = '';
      let hadError = false;
      let finished = false;

      recognition.onresult = (event) => {
        let combined = '';
        let hasFinal = false;
        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          combined += res[0]?.transcript ?? '';
          if (res.isFinal) hasFinal = true;
        }
        latestTranscript = combined.trim();
        handlers.onTranscript(latestTranscript, hasFinal);
      };

      recognition.onerror = (event) => {
        hadError = true;
        const errorMap: Record<string, string> = {
          'not-allowed':
            'Permiso de micrófono desactivado. Actívalo en el navegador o escribe abajo.',
          'service-not-allowed':
            'El servicio de dictado no está disponible ahora. Usa el cuadro de texto.',
          'audio-capture':
            'No se pudo acceder al audio del micrófono. Revisa que esté conectado.',
          'no-speech':
            'No escuché tu voz con claridad. Intenta de nuevo o escribe tu mensaje.',
          network:
            'El reconocimiento de voz del navegador requiere conexión; puedes escribir tu consulta abajo y funcionará sin internet.',
          aborted: 'Dictado cancelado.',
        };
        if (event.error !== 'aborted') {
          handlers.onStateChange?.('error');
          handlers.onError(
            errorMap[event.error] ||
              'No fue posible capturar audio. Puedes escribir tu consulta manualmente.',
          );
        }
      };

      recognition.onend = () => {
        if (finished) return;
        finished = true;
        if (activeRecognition === recognition) {
          activeRecognition = null;
        }
        if (!hadError) {
          handlers.onStateChange?.('idle');
        }
        handlers.onEnd(latestTranscript);
      };

      handlers.onStateChange?.('listening');
      recognition.start();

      return () => {
        if (finished) return;
        try {
          recognition.stop();
        } catch {
          this.stopActiveRecognition();
        }
      };
    } catch {
      activeRecognition = null;
      handlers.onStateChange?.('error');
      handlers.onError(
        'No se pudo iniciar el micrófono en este dispositivo. Escribe tu consulta abajo.',
      );
      handlers.onEnd('');
      return null;
    }
  },
};
