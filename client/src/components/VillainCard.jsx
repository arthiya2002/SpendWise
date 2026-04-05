import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const POWER_LABELS = ['', 'Great', 'Good', 'Solid', 'Room to Improve', 'Some Habits to Watch', 'Worth Addressing', 'Let\'s Work on This', 'Big Opportunity', 'High Impact', 'Needs Attention'];

export default function VillainCard() {
  const { villain, stats, transactions } = useApp();
  const [attacked, setAttacked] = useState(false);
  const [hp, setHp] = useState(villain?.hp || 75);
  const [shakeClass, setShakeClass] = useState('');

  if (!villain) return null;

  const handleAttack = () => {
    const dmg = Math.floor(Math.random() * 8) + 3;
    const newHp = Math.max(0, hp - dmg);
    setHp(newHp);
    setAttacked(true);
    setShakeClass('animate-shake');
    setTimeout(() => setShakeClass(''), 600);
  };

  const topCategories = stats?.topCategories || [];
  const totalSpend = stats?.totalSpend || 0;

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto">

      {/* Main villain profile */}
      <div className={`card-dark border border-gray-200 p-6 mb-4 relative overflow-hidden ${shakeClass}`}>
        {/* Background glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(232,52,26,0.08) 0%, transparent 70%)' }}
        />

        <div className="relative z-10 flex items-start gap-5">
          {/* Villain emoji */}
          <div className="flex-shrink-0">
            <div
              className="text-6xl leading-none"
              style={{ filter: 'drop-shadow(0 0 20px rgba(232,52,26,0.5))' }}
            >
              {villain.emoji}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="section-label mb-1">Mom's verdict on your spending</div>
            <h2 className="font-display font-extrabold text-3xl text-gray-800 tracking-tight leading-tight mb-1">
              {villain.custom_name || villain.name}
            </h2>
            <p className="font-body italic text-gray-500 text-sm mb-4">
              "{villain.tagline}"
            </p>

            {/* HP bar */}
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-gray-500 font-body uppercase tracking-widest">Progress</span>
                <span className="font-display font-bold text-shame-red text-sm">{hp} / 100</span>
              </div>
              <div className="h-4 bg-gray-50 border border-gray-200 overflow-hidden relative">
                <div
                  className="h-full hp-bar-fill transition-all duration-700"
                  style={{ width: `${hp}%` }}
                />
                {/* HP tick marks */}
                {[25, 50, 75].map(tick => (
                  <div
                    key={tick}
                    className="absolute top-0 h-full w-px bg-black/30"
                    style={{ left: `${tick}%` }}
                  />
                ))}
              </div>
            </div>

            {/* Power level */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">Savings Opportunity:</span>
              <div className="flex gap-1">
                {Array.from({ length: 10 }, (_, i) => (
                  <div
                    key={i}
                    className="w-3 h-3"
                    style={{
                      background: i < (villain.power_level || 7) ? '#E8341A' : 'rgba(255,255,255,0.08)',
                      transition: `background 0.1s ease ${i * 50}ms`,
                    }}
                  />
                ))}
              </div>
              <span className="text-xs text-shame-red font-display font-bold">
                {POWER_LABELS[villain.power_level || 7]}
              </span>
            </div>
          </div>
        </div>

        {/* Progress button */}
        <button
          onClick={handleAttack}
          disabled={hp <= 0}
          className="mt-5 w-full btn-primary py-3.5 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {hp <= 0 ? '🏆 Goal reached! Keep it up!' : `✅ ✅ Mom, I made a better choice`}
        </button>
        {attacked && hp > 0 && (
          <p className="text-xs text-green-400/70 text-center mt-2 font-body">
            That's my child. Now do it again tomorrow.
          </p>
        )}
      </div>

      {/* How this habit started */}
      <div className="card-dark border border-gray-200 p-5 mb-4">
        <div className="section-label mb-3">How It Started (Mom Remembers)</div>
        <p className="font-body text-gray-600 text-sm leading-relaxed italic">
          "{villain.origin_story}"
        </p>
      </div>

      {/* Habit name + stats grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="card-dark border border-gray-200 p-4">
          <div className="section-label mb-2">Mom Calls It</div>
          <p className="font-display font-bold text-shame-red text-base">
            {villain.special_attack}
          </p>
        </div>
        <div className="card-dark border border-gray-200 p-4">
          <div className="section-label mb-2">Total Analyzed</div>
          <p className="font-display font-extrabold text-3xl text-gray-800">
            ${totalSpend.toFixed(0)}
          </p>
          <p className="text-xs text-gray-400 mt-1">{transactions.length} transactions</p>
        </div>
      </div>

      {/* Biggest opportunity */}
      {villain.worst_stat && (
        <div className="bg-amber-50 border border-amber-200 p-4 mb-4">
          <div className="section-label mb-2" style={{ color: '#f59e0b' }}>💡 Biggest Opportunity</div>
          <p className="font-body text-gray-800/80 text-sm leading-relaxed">
            {villain.worst_stat}
          </p>
        </div>
      )}

      {/* Top spending categories */}
      <div className="card-dark border border-gray-200 p-5 mb-4">
        <div className="section-label mb-4">Where Your Money Goes</div>
        <div className="space-y-3">
          {topCategories.slice(0, 5).map((cat, i) => {
            const [name, amount] = cat.split(': $');
            const pct = Math.min(100, (parseFloat(amount) / totalSpend) * 100);
            const EMOJIS = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
            return (
              <div key={cat}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-500 font-body flex items-center gap-2">
                    <span>{EMOJIS[i]}</span>
                    {name.replace(/_/g, ' ')}
                  </span>
                  <span className="font-display font-bold text-shame-red text-sm">${parseFloat(amount).toFixed(2)}</span>
                </div>
                <div className="h-1.5 bg-gray-50">
                  <div
                    className="h-full bg-shame-red/60"
                    style={{ width: `${pct}%`, transition: `width 1s ease ${i * 100}ms` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action tip */}
      {villain.redemption_tip && (
        <div style={{ background:'linear-gradient(135deg,#fff7ed,#fef3c7)', border:'1.5px solid #f97316', borderRadius:'16px', padding:'20px', boxShadow:'0 4px 16px rgba(249,115,22,0.12)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'10px' }}>
            <span style={{ fontSize:'1.3rem' }}>👩</span>
            <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.18em', textTransform:'uppercase', color:'#c2410c' }}>Mom's Action Plan</span>
          </div>
          <p style={{ fontFamily:"'Fraunces',serif", fontStyle:'italic', fontSize:'14px', color:'#78350f', lineHeight:1.7, margin:0 }}>
            "{villain.redemption_tip}"
          </p>
        </div>
      )}
    </div>
  );
}
