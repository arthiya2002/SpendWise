import React, { useState, useEffect } from 'react';
import { useApp, STAGES } from '../context/AppContext';

export default function VillainRevealPage() {
  const { villain, stats, setStage } = useApp();
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timings = [800, 1600, 2600, 3600, 4800];
    const timers = timings.map((t, i) => setTimeout(() => setPhase(i + 1), t));
    return () => timers.forEach(clearTimeout);
  }, []);

  const hp = villain?.hp || 75;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 overflow-hidden relative" style={{ background:'linear-gradient(160deg,#fdf6f0 0%,#fef3ec 30%,#f8f4ff 70%,#eff6ff 100%)' }}>
      {/* Floating orbs */}
      <div className="animate-orb" style={{ position:'fixed',top:'-100px',right:'-60px',width:'400px',height:'400px',borderRadius:'50%',background:'radial-gradient(circle,rgba(255,138,100,0.12) 0%,transparent 70%)',pointerEvents:'none' }} />
      <div className="animate-orb delay-300" style={{ position:'fixed',bottom:'-80px',left:'-80px',width:'350px',height:'350px',borderRadius:'50%',background:'radial-gradient(circle,rgba(99,102,241,0.08) 0%,transparent 70%)',pointerEvents:'none' }} />

      <div className="relative z-10 max-w-lg w-full text-center">
        {/* Emoji reveal */}
        <div style={{ fontSize:'7rem',marginBottom:'16px',lineHeight:1,filter:'drop-shadow(0 4px 24px rgba(232,52,26,0.18))',opacity:phase>=1?1:0,transform:phase>=1?'scale(1)':'scale(0.4)',transition:'all 0.8s cubic-bezier(0.34,1.56,0.64,1)' }}>
          {villain?.emoji || '💸'}
        </div>

        {/* Name */}
        <div style={{ opacity:phase>=2?1:0,transform:phase>=2?'translateY(0)':'translateY(20px)',transition:'all 0.6s ease' }}>
          <div className="section-label mb-3">Mom has reviewed your spending</div>
          <h1 className="font-display font-extrabold tracking-tight leading-tight mb-2" style={{ fontSize:'2.5rem',color:'var(--text-primary)' }}>
            {villain?.custom_name || villain?.name || 'The Comfort Spender'}
          </h1>
          <p className="font-body italic text-lg" style={{ color:'var(--text-muted)' }}>"{villain?.tagline}"</p>
        </div>

        {/* Stats */}
        <div className="mt-8" style={{ opacity:phase>=3?1:0,transform:phase>=3?'translateY(0)':'translateY(20px)',transition:'all 0.6s ease' }}>
          <div className="card-glass p-5 mb-4 text-left">
            <div className="flex items-center justify-between mb-3">
              <span className="font-display font-bold text-xs uppercase tracking-widest" style={{ color:'var(--text-muted)' }}>Savings Potential</span>
              <span className="font-display font-bold text-lg" style={{ color:'var(--accent)' }}>{hp}/100</span>
            </div>
            <div className="h-3 rounded-full overflow-hidden" style={{ background:'rgba(0,0,0,0.08)' }}>
              <div className="h-full hp-bar-fill" style={{ width:`${hp}%`,transition:'width 1.5s ease 0.5s' }} />
            </div>
            <p className="text-xs mt-2" style={{ color:'var(--text-muted)' }}>Higher = more opportunity to save</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="card-glass p-4 text-left">
              <div className="section-label mb-2">Opportunity Score</div>
              <div className="font-display font-extrabold text-3xl" style={{ color:'var(--accent)' }}>{villain?.power_level||7}/10</div>
            </div>
            <div className="card-glass p-4 text-left">
              <div className="section-label mb-2">Total Spend</div>
              <div className="font-display font-extrabold text-3xl" style={{ color:'var(--text-primary)' }}>${stats?.totalSpend?.toFixed(0)||'0'}</div>
            </div>
          </div>
        </div>

        {/* Opening insight */}
        <div className="mt-6" style={{ opacity:phase>=4?1:0,transform:phase>=4?'translateY(0)':'translateY(20px)',transition:'all 0.6s ease' }}>
          <div className="card-glass p-5 text-left">
            <div className="flex gap-3 items-start">
              <span style={{ fontSize:'1.4rem',flexShrink:0,marginTop:'2px' }}>💡</span>
              <p className="font-body text-sm leading-relaxed" style={{ color:'var(--text-secondary)' }}>
                {villain?.signature_taunt || 'I\'ve spotted some great savings opportunities. Let\'s explore them together.'}
              </p>
            </div>
          </div>
          {villain?.worst_stat && (
            <div className="mt-3 p-4 rounded-xl text-left" style={{ background:'rgba(232,52,26,0.06)',border:'1px solid rgba(232,52,26,0.15)' }}>
              <div className="section-label mb-1">Biggest Opportunity</div>
              <p className="text-sm font-body" style={{ color:'var(--text-secondary)' }}>{villain.worst_stat}</p>
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="mt-8" style={{ opacity:phase>=5?1:0,transform:phase>=5?'translateY(0)':'translateY(20px)',transition:'all 0.6s ease' }}>
          <button onClick={() => setStage(STAGES.DASHBOARD)} className="btn-primary w-full" style={{ padding:'14px',fontSize:'0.875rem' }}>
            See What Mom Found → →
          </button>
          <p className="text-xs mt-4" style={{ color:'var(--text-muted)' }}>
            Mom's been through every transaction. She has notes.
          </p>
        </div>
      </div>
    </div>
  );
}
