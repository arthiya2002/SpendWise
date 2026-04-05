import React, { useState, useEffect } from 'react';
import { useApp, STAGES } from '../context/AppContext';

const MOM_TAGLINES = [
  "Sweetheart, $7 for coffee every single day?",
  "I'm not angry. I'm just disappointed in your subscriptions.",
  "You bought WHAT on Amazon at 2am?",
  "Honey, your bank called. I answered.",
  "I raised you better than this credit card statement.",
  "We don't throw money away in this family.",
  "I'm not saying you're bad with money... but I am saying that.",
];

const APP_NAMES = [
  { name: 'Spend Wise',      lang: 'English',   color: '#E8341A' },
  { name: 'செலவு அறிவு',    lang: 'Tamil',     color: '#9333ea' },
  { name: 'Gasta Bien',      lang: 'Spanish',   color: '#2563eb' },
  { name: 'Dépense Sage',    lang: 'French',    color: '#0891b2' },
  { name: 'Klug Ausgeben',   lang: 'German',    color: '#16a34a' },
  { name: 'ചെലവ് ജ്ഞാനം',  lang: 'Malayalam', color: '#d97706' },
  { name: 'ఖర్చు జ్ఞానం',   lang: 'Telugu',    color: '#dc2626' },
  { name: 'खर्च बुद्धि',     lang: 'Hindi',     color: '#7c3aed' },
];

export default function LandingPage() {
  const { setStage, setDemoMode } = useApp();
  const [taglineIdx, setTaglineIdx] = useState(0);
  const [visible, setVisible] = useState(true);
  const [typed, setTyped] = useState('');
  const [typing, setTyping] = useState(true);
  const [nameIdx, setNameIdx] = useState(0);
  const [nameVisible, setNameVisible] = useState(true);

  // Rotating mom quote with typewriter effect
  useEffect(() => {
    const current = MOM_TAGLINES[taglineIdx];
    let i = 0;
    setTyped('');
    setTyping(true);
    const typer = setInterval(() => {
      i++;
      setTyped(current.slice(0, i));
      if (i >= current.length) {
        clearInterval(typer);
        setTyping(false);
        setTimeout(() => {
          setVisible(false);
          setTimeout(() => {
            setTaglineIdx(idx => (idx + 1) % MOM_TAGLINES.length);
            setVisible(true);
          }, 400);
        }, 2800);
      }
    }, 38);
    return () => clearInterval(typer);
  }, [taglineIdx]);

  // Cycling app name — switches every 1.8s with fade
  useEffect(() => {
    const interval = setInterval(() => {
      setNameVisible(false);
      setTimeout(() => {
        setNameIdx(i => (i + 1) % APP_NAMES.length);
        setNameVisible(true);
      }, 300);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  const currentName = APP_NAMES[nameIdx];

  return (
    <div className="min-h-screen flex flex-col overflow-hidden relative">
      {/* Gradient orbs */}
      <div className="animate-orb" style={{ position:'fixed',top:'-120px',right:'-80px',width:'520px',height:'520px',borderRadius:'50%',background:'radial-gradient(circle,rgba(255,138,100,0.13) 0%,transparent 70%)',pointerEvents:'none',zIndex:0 }} />
      <div className="animate-orb delay-400" style={{ position:'fixed',bottom:'-100px',left:'-60px',width:'420px',height:'420px',borderRadius:'50%',background:'radial-gradient(circle,rgba(147,112,219,0.09) 0%,transparent 70%)',pointerEvents:'none',zIndex:0 }} />
      <div className="animate-orb delay-200" style={{ position:'fixed',top:'35%',left:'15%',width:'320px',height:'320px',borderRadius:'50%',background:'radial-gradient(circle,rgba(52,211,153,0.07) 0%,transparent 70%)',pointerEvents:'none',zIndex:0 }} />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4" style={{ background:'rgba(255,255,255,0.6)',borderBottom:'1px solid rgba(0,0,0,0.06)',backdropFilter:'blur(20px)' }}>
        <div className="flex items-center gap-2.5">
          <span style={{ fontSize:'1.2rem' }}>💸</span>
          <span style={{ fontFamily:"'Fraunces', serif", fontWeight:700, fontSize:'1.1rem', color:'var(--text-primary)', letterSpacing:'-0.01em' }}>
            Spend <span style={{ color:'var(--accent)' }}>Wise</span>
          </span>
          <div className="hidden sm:flex items-center gap-2 ml-2" style={{ borderLeft:'1px solid rgba(0,0,0,0.08)', paddingLeft:'10px', gap:'8px', display:'flex' }}>
            {[{n:'செலவு அறிவு',l:'ta'},{n:'ചെലവ് ജ്ഞാനം',l:'ml'},{n:'ఖర్చు జ్ఞానం',l:'te'},{n:'खर्च बुद्धि',l:'hi'}].map(({n,l}) => (
              <span key={l} style={{ fontSize:'0.58rem', color:'var(--text-muted)', lineHeight:1.3, fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{n}</span>
            ))}
          </div>
        </div>
        <div style={{ fontFamily:"'Plus Jakarta Sans', sans-serif", fontSize:'0.72rem', color:'var(--text-muted)', letterSpacing:'0.06em' }}>
          Mom-approved financial advice
        </div>
      </nav>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center py-10">

        {/* Mom avatar + speech bubble */}
        <div className="animate-reveal-up mb-8" style={{ position:'relative', display:'inline-block' }}>
          {/* Mom avatar */}
          <div style={{
            width: '80px', height: '80px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #fde8d8, #f9c5a0)',
            border: '3px solid rgba(232,52,26,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2.2rem', margin: '0 auto 0',
            boxShadow: '0 4px 20px rgba(232,52,26,0.12)',
          }}>
            👩
          </div>

          {/* Speech bubble */}
          <div style={{
            position: 'relative', marginTop: '12px',
            background: 'rgba(255,255,255,0.85)',
            border: '1.5px solid rgba(232,52,26,0.15)',
            borderRadius: '18px 18px 18px 4px',
            padding: '14px 20px',
            maxWidth: '340px',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.07)',
            minHeight: '56px',
            display: 'flex', alignItems: 'center',
          }}>
            <p style={{
              fontFamily: "'Fraunces', serif",
              fontStyle: 'italic',
              fontSize: '1rem',
              color: 'var(--text-primary)',
              lineHeight: 1.5,
              margin: 0,
              textAlign: 'left',
            }}>
              "{typed}<span style={{ opacity: typing ? 1 : 0, transition: 'opacity 0.1s', borderRight: '2px solid var(--accent)', marginLeft: '1px' }}>&nbsp;</span>"
            </p>
          </div>
          {/* Bubble tail */}
          <div style={{
            position: 'absolute', top: '88px', left: '50%',
            transform: 'translateX(-50%)',
            width: 0, height: 0,
            borderLeft: '8px solid transparent',
            borderRight: '8px solid transparent',
            borderBottom: '10px solid rgba(255,255,255,0.85)',
          }} />
        </div>

        {/* Main headline — cycles through languages */}
        <div className="animate-reveal-up delay-100 mb-3">
          <div style={{ minHeight: 'clamp(3.2rem, 8vw, 6rem)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', marginBottom:'8px' }}>
            <h1
              style={{
                fontFamily: "'Fraunces', serif",
                fontWeight: 900,
                fontSize: 'clamp(2.6rem, 7vw, 5rem)',
                lineHeight: 0.95,
                letterSpacing: '-0.02em',
                color: nameVisible ? currentName.color : 'transparent',
                margin: 0,
                transition: 'color 0.3s ease, opacity 0.3s ease',
                opacity: nameVisible ? 1 : 0,
              }}
            >
              {currentName.name}
            </h1>
            <span style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: '0.65rem',
              textTransform: 'uppercase',
              letterSpacing: '0.15em',
              color: nameVisible ? currentName.color : 'transparent',
              opacity: nameVisible ? 0.6 : 0,
              transition: 'opacity 0.3s ease',
              marginTop: '6px',
            }}>
              {currentName.lang}
            </span>
          </div>
          <p style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: '1rem',
            color: 'var(--text-secondary)',
            fontStyle: 'italic',
            marginTop: '10px',
          }}>
            Spending advice from the one person who's always right.
          </p>
        </div>

        {/* Stats */}
        <div className="animate-reveal-up delay-200 flex flex-wrap justify-center gap-6 mb-10 mt-6">
          {[
            { val: '90 days', label: 'analyzed' },
            { val: 'Price Compare', label: 'across stores' },
            { val: 'Mom Knows', label: 'best' },
          ].map(({ val, label }) => (
            <div key={label} className="text-center">
              <div style={{ fontFamily:"'Fraunces', serif", fontWeight:700, fontSize:'1.2rem', color:'var(--text-primary)' }}>{val}</div>
              <div style={{ fontFamily:"'Plus Jakarta Sans', sans-serif", fontSize:'0.65rem', textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--text-muted)', marginTop:'2px' }}>{label}</div>
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div className="animate-reveal-up delay-300 flex flex-col sm:flex-row items-center gap-3 mb-12">
          <button
            onClick={() => setStage(STAGES.CONNECTING)}
            className="btn-primary"
            style={{ fontSize:'0.875rem', padding:'0.9rem 2rem', fontFamily:"'Plus Jakarta Sans', sans-serif" }}
          >
            🏦 Connect My Bank
          </button>
          <button
            onClick={() => { setDemoMode(true); setStage(STAGES.CONNECTING); }}
            className="btn-ghost"
            style={{ fontSize:'0.82rem', fontFamily:"'Plus Jakarta Sans', sans-serif" }}
          >
            Try Demo Mode →
          </button>
        </div>

        {/* Feature cards */}
        <div className="animate-reveal-up delay-500 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl w-full">
          {[
            { emoji: '🔍', name: 'Price Compare', hint: 'Amazon vs Walmart vs Costco' },
            { emoji: '📊', name: 'Spending Insights', hint: 'Spot patterns clearly' },
            { emoji: '💬', name: 'Mom\'s Advice', hint: 'Honest, warm, a little blunt' },
            { emoji: '📧', name: 'Receipt Scan', hint: 'Amazon & Costco orders' },
          ].map(v => (
            <div key={v.name} className="card-glass p-4 hover:shadow-md transition-all cursor-default group" style={{ textAlign:'left' }}>
              <div style={{ fontSize:'1.3rem', marginBottom:'6px' }} className="group-hover:animate-float">{v.emoji}</div>
              <div style={{ fontFamily:"'Fraunces', serif", fontWeight:700, fontSize:'0.75rem', color:'var(--text-primary)', marginBottom:'3px' }}>{v.name}</div>
              <div style={{ fontFamily:"'Plus Jakarta Sans', sans-serif", fontSize:'0.65rem', color:'var(--text-muted)' }}>{v.hint}</div>
            </div>
          ))}
        </div>
      </main>

      <div className="relative z-10 flex flex-col items-center pb-6 animate-reveal-up delay-700">
        <div className="w-px h-8 mb-2" style={{ background:'linear-gradient(to bottom, transparent, rgba(232,52,26,0.3))' }} />
        <span style={{ fontFamily:"'Plus Jakarta Sans', sans-serif", fontSize:'0.62rem', textTransform:'uppercase', letterSpacing:'0.18em', color:'var(--text-muted)' }}>connect to begin</span>
      </div>
    </div>
  );
}