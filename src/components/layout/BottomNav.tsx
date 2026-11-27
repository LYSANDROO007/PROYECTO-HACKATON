import React from 'react';
import { BookOpen, FileText, Home, MapPin, Settings } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/inicio', label: 'Inicio', icon: Home },
  { to: '/rutas', label: 'Rutas', icon: MapPin },
  { to: '/tramites', label: 'Trámites', icon: FileText },
  { to: '/manuales', label: 'Manuales', icon: BookOpen },
  { to: '/ajustes', label: 'Ajustes', icon: Settings },
] as const;

export const BottomNav: React.FC = () => {
  return (
    <nav
      aria-label="Navegación principal"
      className="sticky bottom-0 z-30 border-t border-purple-100 bg-white/95 backdrop-blur-md dark:border-surface-dark-border dark:bg-surface-dark-card/95"
    >
      <ul className="grid grid-cols-5 gap-1 px-1.5 py-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              className={({ isActive }) =>
                `flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-[11px] font-bold transition-colors ${
                  isActive
                    ? 'bg-pink-50 text-brand-magenta dark:bg-purple-900/60 dark:text-pink-300'
                    : 'text-ink-secondary hover:bg-purple-50 dark:text-ink-dark-secondary dark:hover:bg-surface-dark-border/60'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-5 w-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};
