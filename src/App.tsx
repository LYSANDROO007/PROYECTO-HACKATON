import React, { Suspense, lazy } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { AppProvider } from './context/AppContext';
import { WelcomePage } from './pages/WelcomePage';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage })),
);
const RoutesPage = lazy(() =>
  import('./pages/RoutesPage').then((m) => ({ default: m.RoutesPage })),
);
const ProceduresPage = lazy(() =>
  import('./pages/ProceduresPage').then((m) => ({ default: m.ProceduresPage })),
);
const EventsPage = lazy(() =>
  import('./pages/EventsPage').then((m) => ({ default: m.EventsPage })),
);
const EmergencyPage = lazy(() =>
  import('./pages/EmergencyPage').then((m) => ({ default: m.EmergencyPage })),
);
const ManualsPage = lazy(() =>
  import('./pages/ManualsPage').then((m) => ({ default: m.ManualsPage })),
);
const VoicePage = lazy(() =>
  import('./pages/VoicePage').then((m) => ({ default: m.VoicePage })),
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

const PageLoader: React.FC = () => (
  <div className="flex flex-1 items-center justify-center p-10">
    <div className="flex items-center gap-2.5 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-brand-purple shadow dark:bg-surface-dark-card dark:text-pink-200">
      <span className="h-3 w-3 animate-ping rounded-full bg-brand-magenta" />
      Cargando sección...
    </div>
  </div>
);

const AppRoutes: React.FC = () => {
  const location = useLocation();
  const isWelcome = location.pathname === '/';

  return (
    <AppShell hideBottomNav={isWelcome}>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/inicio" element={<HomePage />} />
          <Route path="/rutas" element={<RoutesPage />} />
          <Route path="/tramites" element={<ProceduresPage />} />
          <Route path="/eventos" element={<EventsPage />} />
          <Route path="/auxilio" element={<EmergencyPage />} />
          <Route path="/manuales" element={<ManualsPage />} />
          <Route path="/voz" element={<VoicePage />} />
          <Route path="/ajustes" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
};

export function App() {
  return (
    <AppProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AppProvider>
  );
}

export default App;
