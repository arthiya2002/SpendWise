import React, { useState } from 'react';
import { useApp, STAGES } from '../context/AppContext';
import VillainCard from '../components/VillainCard';
import RoastFeed from '../components/RoastFeed';
import SpendCharts from '../components/SpendCharts';
import VillainChat from '../components/VillainChat';
import GmailReceipts from '../components/GmailReceipts';
import ShareCard from '../components/ShareCard';
import PriceCompare from '../components/PriceCompare';
import BudgetTracker from '../components/BudgetTracker';

const TABS = [
  { id: 'villain', label: '📊 My Persona', icon: '📊' },
  { id: 'roasts', label: '🔍 Review', icon: '🔍' },
  { id: 'charts', label: '📈 Dashboard', icon: '📈' },
  { id: 'budget', label: '💰 Budget', icon: '💰' },
  { id: 'price', label: '🏷️ Price Compare', icon: '🏷️' },
  { id: 'chat', label: '💬 Ask Mom', icon: '💬' },
  { id: 'receipts', label: '📧 Receipts', icon: '📧' },
];

export default function DashboardPage() {
  const { villain, stats, setStage } = useApp();
  const [activeTab, setActiveTab] = useState('villain');
  const [showShare, setShowShare] = useState(false);
  const hp = villain?.hp || 75;

  return (
    <div className="min-h-screen flex flex-col" style={{ background:'linear-gradient(160deg,#fdf6f0 0%,#fef3ec 15%,#fef9f5 40%,#f8f4ff 65%,#eff6ff 85%,#f0fdf4 100%)', backgroundAttachment:'fixed' }}>
      {/* Top bar */}
      <header className="border-b px-4 py-3 flex items-center justify-between sticky top-0 z-30" style={{ background:'rgba(255,255,255,0.75)', borderColor:'rgba(0,0,0,0.07)', backdropFilter:'blur(20px)' }}>
        <div className="flex items-center gap-3">
          <span className="text-lg">👩</span>
          <span className="font-display font-bold text-base tracking-tight" style={{ color:'var(--text-primary)' }}>
            Spend <span style={{ color:'var(--accent)' }}>Wise</span>
          </span>
          <span className="hidden sm:inline section-label ml-4">Dashboard</span>
        </div>

        {/* Villain HP mini bar */}
        <div className="flex items-center gap-3 flex-1 max-w-xs mx-4">
          <span className="text-xs whitespace-nowrap" style={{ color:'var(--text-muted)' }}>Progress</span>
          <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background:'rgba(0,0,0,0.08)' }}>
            <div className="h-full hp-bar-fill" style={{ width: `${hp}%` }} />
          </div>
          <span className="text-xs font-display font-bold" style={{ color:'var(--accent)' }}>{hp}</span>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setShowShare(true)} className="btn-ghost text-xs px-4 py-2">
            Share 🃏
          </button>
          <button onClick={() => setStage(STAGES.LANDING)} style={{ color:'var(--text-muted)', fontSize:'0.75rem', padding:'0 8px', background:'transparent', border:'none', cursor:'pointer' }}>
            ✕
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex overflow-x-auto sticky top-[57px] z-20" style={{ borderBottom:'1px solid rgba(0,0,0,0.07)', background:'rgba(255,255,255,0.7)', backdropFilter:'blur(16px)' }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-shrink-0 px-5 py-3.5 text-sm font-body font-medium transition-all border-b-2 ${
              activeTab === tab.id
                ? 'border-orange-500'
                : 'border-transparent hover:border-gray-200'
            }`}
            style={{ color: activeTab === tab.id ? 'var(--accent)' : 'var(--text-muted)' }}
          >
            <span className="sm:hidden">{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <main className="flex-1 overflow-y-auto">
        {activeTab === 'villain' && <VillainCard />}
        {activeTab === 'roasts' && <RoastFeed />}
        {activeTab === 'charts' && <SpendCharts />}
        {activeTab === 'budget' && <BudgetTracker />}
        {activeTab === 'price' && <PriceCompare />}
        {activeTab === 'chat' && <VillainChat />}
        {activeTab === 'receipts' && <GmailReceipts />}
      </main>

      {/* Share modal */}
      {showShare && <ShareCard onClose={() => setShowShare(false)} />}
    </div>
  );
}
