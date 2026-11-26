import React from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { AppProvider } from './context/AppContext';
import { EmergencyPage } from './pages/EmergencyPage';
import { EventsPage } from './pages/EventsPage';
import { HomePage } from './pages/HomePage';
import { ProceduresPage } from './pages/ProceduresPage';
import { RoutesPage } from './pages/RoutesPage';
import { SettingsPage } from './pages/SettingsPage';
import { VoicePage } from './pages/VoicePage';
import { WelcomePage } from './pages/WelcomePage';

const AppRoutes: React.FC = () => {
  const location = useLocation();
  const isWelcome = location.pathname === '/';

  return (
    <AppShell hideBottomNav={isWelcome}>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/inicio" element={<HomePage />} />
        <Route path="/rutas" element={<RoutesPage />} />
        <Route path="/tramites" element={<ProceduresPage />} />
        <Route path="/eventos" element={<EventsPage />} />
        <Route path="/auxilio" element={<EmergencyPage />} />
        <Route path="/voz" element={<VoicePage />} />
        <Route path="/ajustes" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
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
