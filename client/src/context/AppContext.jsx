import React, { createContext, useContext, useState } from 'react';

const AppContext = createContext(null);

export const STAGES = {
  LANDING: 'landing',
  CONNECTING: 'connecting',
  ANALYZING: 'analyzing',
  VILLAIN_REVEAL: 'villain_reveal',
  DASHBOARD: 'dashboard',
};

export function AppProvider({ children }) {
  const [stage, setStage] = useState(STAGES.LANDING);
  const [userId, setUserId] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [villain, setVillain] = useState(null);
  const [stats, setStats] = useState(null);
  const [roasts, setRoasts] = useState([]);
  const [gmailConnected, setGmailConnected] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  return (
    <AppContext.Provider value={{
      stage, setStage,
      userId, setUserId,
      transactions, setTransactions,
      villain, setVillain,
      stats, setStats,
      roasts, setRoasts,
      gmailConnected, setGmailConnected,
      demoMode, setDemoMode,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
