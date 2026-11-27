import { SpeechRatePreference } from '../types';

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
let currentSpeakId = 0;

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

export const speechService = {
  isTtsSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  },

  isSttSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  },

  isSpeaking(): boolean {
    if (!this.isTtsSupported()) return false;
    try {
      return window.speechSynthesis.speaking || window.speechSynthesis.pending;
    } catch {
      return false;
    }
  },

  stopSpeaking(): void {
    currentSpeakId += 1;
    if (!this.isTtsSupported()) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignorar errores de síntesis en navegadores restringidos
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

    const speakId = ++currentSpeakId;

    try {
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'es-MX';
      utterance.rate = RATE_MAP[ratePref] ?? 1.0;
      utterance.pitch = 1.0;

      const voice = getPreferredSpanishVoice();
      if (voice) {
        utterance.voice = voice;
      }

      utterance.onstart = () => {
        if (speakId === currentSpeakId) callbacks?.onStart?.();
      };
      utterance.onend = () => {
        if (speakId === currentSpeakId) callbacks?.onEnd?.();
      };
      utterance.onerror = () => {
        if (speakId === currentSpeakId) callbacks?.onError?.();
      };

      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      callbacks?.onError?.();
      return false;
    }
  },

  async requestMicPermission(): Promise<{ granted: boolean; message?: string }> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return { granted: true };
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      return { granted: true };
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        return {
          granted: false,
          message:
            'Permiso de micrófono denegado. Actívalo en el candado del navegador o escribe tu consulta abajo.',
        };
      }
      if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        return {
          granted: false,
          message:
            'No se detectó ningún micrófono en este dispositivo. Usa el cuadro de texto.',
        };
      }
      return { granted: true };
    }
  },

  startListening(handlers: {
    onTranscript: (text: string, isFinal: boolean) => void;
    onError: (friendlyMessage: string) => void;
    onEnd: () => void;
  }): (() => void) | null {
    const RecognitionCtor =
      typeof window !== 'undefined'
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : undefined;

    if (!RecognitionCtor) {
      handlers.onError(
        'Tu navegador no permite micrófono automático. Escribe tu consulta en el cuadro de texto.',
      );
      handlers.onEnd();
      return null;
    }

    if (activeRecognition) {
      try {
        activeRecognition.abort();
      } catch {
        // Ignorar instancia previa
      }
      activeRecognition = null;
    }

    let cancelled = false;
    let manualStop = false;
    let ended = false;

    const finish = () => {
      if (ended) return;
      ended = true;
      activeRecognition = null;
      handlers.onEnd();
    };

    void (async () => {
      const perm = await this.requestMicPermission();
      if (cancelled) {
        finish();
        return;
      }
      if (!perm.granted) {
        handlers.onError(
          perm.message ||
            'Permiso de micrófono desactivado. Puedes activarlo en tu navegador o escribir tu duda abajo.',
        );
        finish();
        return;
      }

      try {
        const recognition = new RecognitionCtor();
        activeRecognition = recognition;
        recognition.lang = 'es-MX';
        recognition.interimResults = true;
        recognition.continuous = false;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event) => {
          if (cancelled) return;
          let combined = '';
          let hasFinal = false;
          for (let i = 0; i < event.results.length; i++) {
            const res = event.results[i];
            combined += res[0]?.transcript ?? '';
            if (res.isFinal) hasFinal = true;
          }
          handlers.onTranscript(combined.trim(), hasFinal);
        };

        recognition.onerror = (event) => {
          if (cancelled || manualStop || event.error === 'aborted') {
            return;
          }
          const errorMap: Record<string, string> = {
            'not-allowed':
              'Permiso de micrófono desactivado. Puedes activarlo en tu navegador o escribir tu duda abajo.',
            'service-not-allowed':
              'El servicio de dictado no está disponible ahora. Usa el cuadro de texto alternativo.',
            'no-speech':
              'No escuché tu voz con claridad. Intenta hablar más cerca o escribe tu pregunta.',
            'audio-capture':
              'No se pudo acceder al micrófono. Revisa que no esté en uso por otra aplicación.',
            network:
              'El reconocimiento por voz del navegador requiere conexión; puedes escribir tu consulta y se responderá al instante.',
          };
          handlers.onError(
            errorMap[event.error] ||
              'No fue posible capturar audio. Puedes escribir tu consulta manualmente.',
          );
        };

        recognition.onend = () => {
          finish();
        };

        recognition.start();
      } catch {
        handlers.onError(
          'No se pudo iniciar el micrófono en este dispositivo. Escribe tu consulta abajo.',
        );
        finish();
      }
    })();

    return () => {
      cancelled = true;
      manualStop = true;
      if (activeRecognition) {
        try {
          activeRecognition.stop();
        } catch {
          try {
            activeRecognition.abort();
          } catch {
            // Ignorar si ya estaba detenido
          }
        }
        activeRecognition = null;
      }
      finish();
    };
  },
};
