import React from 'react';
import {
  ArrowRight,
  CalendarHeart,
  FileText,
  PhoneCall,
  ShieldAlert,
  Volume2,
  Wrench,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { Card } from '../components/common/Card';
import { VoiceButton } from '../components/voice/VoiceButton';
import { useAppContext } from '../context/AppContext';
import { EVENTOS_SEED } from '../data/eventosSeed';
import { useAccessibility } from '../hooks/useAccessibility';
import { speechService } from '../services/speechService';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { openVoiceModal, userProfile } = useAppContext();
  const { accessibility } = useAccessibility();

  const handleListenTramites = () => {
    speechService.speakText(
      'Simplificación de trámites: consulta pasos sencillos y requisitos claros para actas de nacimiento, pensión del bienestar, IMSS Bienestar, becas educativas y credencial para personas con discapacidad, todo disponible sin internet.',
      accessibility.speechRate,
    );
  };

  return (
    <div className="flex flex-col gap-5 pb-4">
      <header className="rc-brand-gradient rounded-b-[2.25rem] px-5 pb-7 pt-5 text-white shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-pink-100">
              {userProfile.name ? `Hola, ${userProfile.name}` : 'Bienvenido a RutaContigo'}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
              Trámites y Comunidad
            </h1>
            <p className="mt-1 text-xs text-pink-50">
              Información clara y apoyos cercanos en Puebla–Orizaba.
            </p>
          </div>
          <VoiceButton
            onClick={() => openVoiceModal()}
            ariaLabel="Abrir asistente de voz desde Inicio"
          />
        </div>
      </header>

      <div className="flex flex-col gap-4 px-4">
        {/* Tarjeta 1 — Simplificación de Trámites */}
        <Card>
          <div className="flex items-start gap-4">
            <div className="rc-brand-gradient flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white shadow-md">
              <FileText className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-extrabold text-brand-purple dark:text-pink-300">
                Simplificación de Trámites
              </h2>
              <p className="mt-1 text-sm text-ink-secondary dark:text-ink-dark-secondary">
                Requisitos en lenguaje claro y ubicaciones en el corredor Puebla–Orizaba.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <AccessibleButton
              variant="purple"
              onClick={handleListenTramites}
              aria-label="Escuchar resumen de simplificación de trámites"
              className="flex-1"
            >
              <Volume2 className="h-5 w-5" aria-hidden="true" />
              Escuchar
            </AccessibleButton>
            <AccessibleButton
              variant="outline-magenta"
              onClick={() => navigate('/tramites')}
              className="flex-1"
            >
              Ver catálogo
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </AccessibleButton>
          </div>
        </Card>

        {/* Tarjeta 2 — Eventos Comunitarios */}
        <Card>
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CalendarHeart
                className="h-6 w-6 text-brand-magenta dark:text-pink-300"
                aria-hidden="true"
              />
              <h2 className="text-lg font-extrabold text-brand-purple dark:text-pink-300">
                Eventos Comunitarios
              </h2>
            </div>
            <span className="rounded-full bg-pink-50 px-3 py-1 text-xs font-bold text-brand-magenta dark:bg-purple-900/60 dark:text-pink-200">
              {EVENTOS_SEED.length} jornadas
            </span>
          </div>

          <div className="mb-3 flex items-center gap-3 rounded-2xl bg-surface-light p-3 dark:bg-surface-dark">
            <svg viewBox="0 0 88 64" aria-hidden="true" className="h-14 w-20 shrink-0">
              <rect x="4" y="10" width="80" height="46" rx="12" fill="#FCE7F3" />
              <path d="M12 24 L44 10 L76 24 Z" fill="#E6006B" />
              <circle cx="30" cy="39" r="6" fill="#5B1478" />
              <circle cx="46" cy="36" r="6.5" fill="#FF7A00" />
              <circle cx="61" cy="39" r="6" fill="#E6006B" />
            </svg>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-ink-primary dark:text-white">
                Próxima jornada: {EVENTOS_SEED[0].municipio}
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs text-ink-secondary dark:text-ink-dark-secondary">
                {EVENTOS_SEED[0].titulo} — {EVENTOS_SEED[0].cuando}
              </p>
            </div>
          </div>

          <AccessibleButton
            variant="outline-magenta"
            fullWidth
            onClick={() => navigate('/eventos')}
          >
            Saber más
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </AccessibleButton>
        </Card>

        {/* Acceso rápido a Manuales de Emergencia y Lugares Seguros */}
        <Card>
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-purple-100 text-brand-purple dark:bg-purple-900/60 dark:text-pink-200">
              <Wrench className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h2 className="text-base font-extrabold text-brand-purple dark:text-pink-300">
                Manuales de Emergencia y Lugares Seguros
              </h2>
              <p className="mt-0.5 text-xs text-ink-secondary dark:text-ink-dark-secondary">
                Guías rápidas ante llanta ponchada, motor descompuesto y ubicación de
                gasolineras y restaurantes cercanos.
              </p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <AccessibleButton
              variant="purple"
              onClick={() => navigate('/manuales')}
            >
              Ver manuales
            </AccessibleButton>
            <AccessibleButton
              variant="outline-magenta"
              onClick={() => navigate('/manuales?tab=lugares')}
            >
              Lugares seguros
            </AccessibleButton>
          </div>
        </Card>

        {/* Tarjeta 3 — Canales de Auxilio */}
        <Card variant="orange">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink-primary text-brand-orange">
              <ShieldAlert className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-extrabold text-ink-primary">
                Canales de Auxilio
              </h2>
              <p className="mt-1 text-xs font-semibold text-ink-primary/90">
                Emergencias, salud y resguardo en carretera 100% disponibles sin internet.
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <a
              href="tel:911"
              className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-full bg-ink-primary px-3 text-xs font-extrabold text-white hover:opacity-90"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              911 Urgencias
            </a>
            <a
              href="tel:074"
              className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-full bg-white px-3 text-xs font-extrabold text-ink-primary hover:bg-orange-50"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              074 CAPUFE
            </a>
          </div>

          <button
            type="button"
            onClick={() => navigate('/auxilio')}
            className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border-2 border-ink-primary bg-transparent px-4 text-sm font-extrabold text-ink-primary hover:bg-black/10"
          >
            Ver protocolos y 078 Ángeles Verdes
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </Card>
      </div>
    </div>
  );
};
