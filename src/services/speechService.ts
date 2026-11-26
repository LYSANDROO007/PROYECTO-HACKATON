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

  stopSpeaking(): void {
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

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = 'es-MX';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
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
        const errorMap: Record<string, string> = {
          'not-allowed':
            'Permiso de micrófono desactivado. Puedes activarlo en tu navegador o escribir tu duda abajo.',
          'service-not-allowed':
            'El servicio de dictado no está disponible ahora. Usa el cuadro de texto alternativo.',
          'no-speech':
            'No escuché tu voz con claridad. Intenta hablar más cerca o escribe tu pregunta.',
          network:
            'El reconocimiento por voz del navegador requiere conexión; puedes escribir tu consulta y se responderá al instante.',
          aborted: 'Dictado detenido.',
        };
        handlers.onError(
          errorMap[event.error] ||
            'No fue posible capturar audio. Puedes escribir tu consulta manualmente.',
        );
      };

      recognition.onend = () => {
        handlers.onEnd();
      };

      recognition.start();
      return () => {
        try {
          recognition.stop();
        } catch {
          // Ignorar si ya estaba detenido
        }
      };
    } catch {
      handlers.onError(
        'No se pudo iniciar el micrófono en este dispositivo. Escribe tu consulta abajo.',
      );
      handlers.onEnd();
      return null;
    }
  },
};
