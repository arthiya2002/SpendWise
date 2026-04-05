import React from 'react';
import { AppProvider, useApp, STAGES } from './context/AppContext';
import LandingPage from './pages/LandingPage';
import ConnectPage from './pages/ConnectPage';
import VillainRevealPage from './pages/VillainRevealPage';
import DashboardPage from './pages/DashboardPage';

function StageRouter() {
  const { stage } = useApp();

  switch (stage) {
    case STAGES.LANDING: return <LandingPage />;
    case STAGES.CONNECTING: return <ConnectPage />;
    case STAGES.ANALYZING: return <ConnectPage />;  // ConnectPage shows loading state
    case STAGES.VILLAIN_REVEAL: return <VillainRevealPage />;
    case STAGES.DASHBOARD: return <DashboardPage />;
    default: return <LandingPage />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <StageRouter />
    </AppProvider>
  );
}
