import React, { useState } from 'react';
import { ArrowRight, Check, Mic, UserPlus, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { Card } from '../components/common/Card';
import { useAppContext } from '../context/AppContext';
import { useAccessibility } from '../hooks/useAccessibility';
import { speechService } from '../services/speechService';

const CORRIDOR_COMMUNITIES = [
  'Puebla',
  'Amozoc',
  'Acatzingo',
  'Esperanza',
  'Maltrata',
  'Orizaba',
];

export const WelcomePage: React.FC = () => {
  const navigate = useNavigate();
  const { userProfile, saveUserProfile, openVoiceModal, pushToast } = useAppContext();
  const { accessibility, updateAccessibility } = useAccessibility();

  const [showRegister, setShowRegister] = useState(false);
  const [nameInput, setNameInput] = useState(userProfile.name);
  const [communityInput, setCommunityInput] = useState(
    userProfile.community || 'Corredor Puebla–Orizaba',
  );

  const handleEnter = () => {
    navigate('/inicio');
  };

  const handleVoiceEnter = () => {
    navigate('/inicio');
    openVoiceModal();
    window.setTimeout(() => {
      speechService.speakText(
        'Hola, bienvenido a RutaContigo. Toca el botón del micrófono para hablar o elige una pregunta rápida.',
        accessibility.speechRate,
      );
    }, 120);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    saveUserProfile({
      name: nameInput.trim() || 'Viajero RutaContigo',
      community: communityInput,
      registeredAt: new Date().toISOString(),
      isGuest: false,
    });
    pushToast('Perfil local guardado correctamente.', 'success');
    setShowRegister(false);
    navigate('/inicio');
  };

  return (
    <div className="flex flex-1 flex-col justify-between px-5 pb-8 pt-6">
      {/* Cabecera ilustrada comunitaria inclusiva + logotipo oficial */}
      <div className="flex flex-col items-center text-center">
        <div className="rc-brand-gradient relative mb-5 w-full overflow-hidden rounded-[2rem] p-5 text-white shadow-lg">
          <div className="flex items-center justify-between gap-2 text-left">
            <div>
              <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wide">
                Corredor Puebla–Orizaba
              </span>
              <h1 className="mt-2 text-xl font-extrabold leading-tight">
                Tu guía segura en el camino
              </h1>
              <p className="mt-1 text-xs text-pink-50">
                Trámites claros, alertas de ruta y auxilio sin depender de internet.
              </p>
            </div>
            {/* Ilustración vectorial comunitaria inclusiva */}
            <svg
              viewBox="0 0 110 92"
              aria-hidden="true"
              className="h-24 w-28 shrink-0"
            >
              <circle cx="55" cy="46" r="42" fill="rgba(255,255,255,0.16)" />
              {/* Carretera */}
              <path
                d="M15 80 Q55 56 95 80"
                fill="none"
                stroke="#FF7A00"
                strokeWidth="7"
                strokeLinecap="round"
              />
              {/* Personas en comunidad */}
              <circle cx="35" cy="42" r="8" fill="#FFE0B2" />
              <path d="M23 68 C23 55 47 55 47 68" fill="#FFFFFF" />
              <circle cx="57" cy="36" r="9" fill="#FDE68A" />
              <path d="M44 68 C44 52 70 52 70 68" fill="#FF7A00" />
              <circle cx="78" cy="44" r="7.5" fill="#FBCFE8" />
              <path d="M67 68 C67 56 89 56 89 68" fill="#E6006B" />
            </svg>
          </div>
        </div>

        <img
          src="./logo-rutacontigo.png"
          alt="Logotipo oficial de RutaContigo"
          className="h-36 w-auto rounded-2xl object-contain"
        />

        <p className="mt-3 max-w-xs text-sm font-medium text-ink-secondary dark:text-ink-dark-secondary">
          Acceso gratuito, pensado para adultos mayores, estudiantes, familias y personas en
          tránsito.
        </p>
      </div>

      {/* Formulario rápido de registro local opcional */}
      {showRegister ? (
        <Card className="mt-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-brand-purple dark:text-pink-300">
              Registro Rápido Local
            </h2>
            <button
              type="button"
              onClick={() => setShowRegister(false)}
              aria-label="Cerrar formulario de registro"
              className="rounded-full p-1.5 hover:bg-purple-100 dark:hover:bg-surface-dark-border"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-3.5">
            <div>
              <label htmlFor="reg-name" className="mb-1 block text-xs font-bold">
                ¿Cómo te gustaría que te llamemos? (opcional)
              </label>
              <input
                id="reg-name"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Ej. Doña Lupita o Carlos"
                className="min-h-[48px] w-full rounded-2xl border border-purple-200 bg-surface-light px-4 text-sm dark:border-surface-dark-border dark:bg-surface-dark dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="reg-community" className="mb-1 block text-xs font-bold">
                Zona principal de traslado
              </label>
              <select
                id="reg-community"
                value={communityInput}
                onChange={(e) => setCommunityInput(e.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-purple-200 bg-surface-light px-4 text-sm dark:border-surface-dark-border dark:bg-surface-dark dark:text-white"
              >
                <option value="Corredor Puebla–Orizaba">Todo el corredor Puebla–Orizaba</option>
                {CORRIDOR_COMMUNITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 rounded-2xl bg-surface-light p-3 dark:bg-surface-dark">
              <p className="text-xs font-bold text-brand-purple dark:text-pink-300">
                Preferencias de accesibilidad
              </p>
              <label className="flex cursor-pointer items-center justify-between text-xs font-semibold">
                <span>Letra grande para mayor legibilidad</span>
                <input
                  type="checkbox"
                  checked={accessibility.fontSize === 'grande'}
                  onChange={(e) =>
                    updateAccessibility({
                      fontSize: e.target.checked ? 'grande' : 'normal',
                    })
                  }
                  className="h-5 w-5 accent-brand-magenta"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between text-xs font-semibold">
                <span>Modo oscuro de alto contraste</span>
                <input
                  type="checkbox"
                  checked={accessibility.highContrastDark}
                  onChange={(e) =>
                    updateAccessibility({ highContrastDark: e.target.checked })
                  }
                  className="h-5 w-5 accent-brand-magenta"
                />
              </label>
            </div>

            <AccessibleButton type="submit" variant="orange" fullWidth>
              <Check className="h-5 w-5" aria-hidden="true" />
              Guardar y continuar
            </AccessibleButton>
          </form>
        </Card>
      ) : (
        /* Tres acciones principales apiladas según boceto */
        <div className="mt-6 flex flex-col gap-3.5">
          <AccessibleButton variant="orange" fullWidth onClick={handleEnter}>
            INGRESAR
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </AccessibleButton>

          <AccessibleButton
            variant="outline-magenta"
            fullWidth
            onClick={() => setShowRegister(true)}
          >
            <UserPlus className="h-5 w-5" aria-hidden="true" />
            REGISTRARSE
          </AccessibleButton>

          <AccessibleButton variant="purple" fullWidth onClick={handleVoiceEnter}>
            <Mic className="h-5 w-5" aria-hidden="true" />
            Entrar con voz
          </AccessibleButton>
        </div>
      )}
    </div>
  );
};
