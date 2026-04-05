import React, { useState, useEffect, useCallback } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { useApp, STAGES } from '../context/AppContext';
import { api } from '../utils/api';

const LOADING_MESSAGES = [
  'Connecting to your account...',
  'Reading 90 days of transactions...',
  'Identifying spending patterns...',
  'Finding cheaper alternatives...',
  'Mom is reviewing your spending...',
  'Generating your spending persona...',
  'Almost ready...',
];

function LoadingScreen({ message }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={{ background:'linear-gradient(160deg,#fdf6f0 0%,#fef3ec 30%,#f8f4ff 70%,#eff6ff 100%)' }}>
      <div className="text-7xl mb-8 animate-float">💸</div>
      <div className="font-display font-bold text-xs uppercase tracking-[0.25em] mb-4" style={{ color:'var(--accent)' }}>
        Analyzing
      </div>
      <p className="font-body text-lg max-w-sm text-center" style={{ color:'var(--text-secondary)' }}>
        {message}
      </p>
      <div className="mt-10 flex gap-2">
        {[0,1,2].map(i => (
          <div
            key={i}
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ background:'var(--accent)', animationDelay:`${i * 200}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

function PlaidConnectButton({ onSuccess }) {
  const [linkToken, setLinkToken] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.createLinkToken()
      .then(d => setLinkToken(d.link_token))
      .catch(() => setError('Could not connect to server. Is the backend running?'));
  }, []);

  const { open, ready } = usePlaidLink({
    token: linkToken,
    onSuccess,
    onExit: (err) => { if (err) setError('Bank connection cancelled or failed.'); },
  });

  if (error) return (
    <div className="text-center">
      <p className="text-sm mb-4 font-body" style={{ color:'var(--accent)' }}>{error}</p>
      <button onClick={() => window.location.reload()} className="btn-ghost text-sm">Retry</button>
    </div>
  );

  return (
    <button
      onClick={() => open()}
      disabled={!ready}
      className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
      style={{ fontSize:'0.875rem', padding:'0.9rem 2.5rem' }}
    >
      {ready ? '🏦 Open Bank Connection' : 'Preparing secure link...'}
    </button>
  );
}

export default function ConnectPage() {
  const { setStage, setUserId, setTransactions, setVillain, setStats, setRoasts, demoMode } = useApp();
  const [loadingMsg, setLoadingMsg] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!loading) return;
    const iv = setInterval(() => setLoadingMsg(i => (i + 1) % LOADING_MESSAGES.length), 1800);
    return () => clearInterval(iv);
  }, [loading]);

  // Shared pipeline — accepts explicit isDemo flag to avoid React state timing issues
  const runPipeline = async (userId, isDemo) => {
    setLoading(true);
    setStage(STAGES.ANALYZING);
    try {
      const txData = await api.getTransactions(userId, isDemo);
      const txns = txData.transactions;
      setTransactions(txns);

      const villainData = await api.generateVillain(txns);
      setVillain(villainData.villain);
      setStats(villainData.stats);

      const roastData = await api.roastTransactions(
        txns,
        villainData.villain.custom_name || villainData.villain.name
      );
      setRoasts(roastData.roasts || []);

      setStage(STAGES.VILLAIN_REVEAL);
    } catch (err) {
      console.error('Pipeline error:', err);
      alert('Something went wrong: ' + err.message);
      setStage(STAGES.CONNECTING);
      setLoading(false);
    }
  };

  const onPlaidSuccess = useCallback(async (public_token) => {
    try {
      const { user_id } = await api.exchangeToken(public_token);
      setUserId(user_id);
      await runPipeline(user_id, false);
    } catch (err) {
      alert('Token exchange failed: ' + err.message);
    }
  }, []);

  // Demo — passes isDemo=true directly, never relies on tokenStore
  const handleDemo = async () => {
    const demoUserId = 'demo_' + Date.now();
    setUserId(demoUserId);
    await runPipeline(demoUserId, true);
  };

  if (loading) return <LoadingScreen message={LOADING_MESSAGES[loadingMsg]} />;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 relative" style={{ background:'linear-gradient(160deg,#fdf6f0 0%,#fef3ec 30%,#f8f4ff 70%,#eff6ff 100%)' }}>

      {/* Orbs */}
      <div className="animate-orb" style={{ position:'fixed',top:'-80px',right:'-60px',width:'350px',height:'350px',borderRadius:'50%',background:'radial-gradient(circle,rgba(255,138,100,0.12) 0%,transparent 70%)',pointerEvents:'none' }} />
      <div className="animate-orb delay-300" style={{ position:'fixed',bottom:'-60px',left:'-60px',width:'300px',height:'300px',borderRadius:'50%',background:'radial-gradient(circle,rgba(99,102,241,0.08) 0%,transparent 70%)',pointerEvents:'none' }} />

      <div className="relative z-10 max-w-md w-full text-center">

        {/* Back button */}
        <button
          onClick={() => setStage(STAGES.LANDING)}
          className="absolute -top-14 left-0 flex items-center gap-2 text-sm transition-colors"
          style={{ color:'var(--text-muted)' }}
        >
          ← Back
        </button>

        <div className="section-label mb-4">Step 1 of 1</div>

        <h2 className="font-display font-extrabold text-4xl mb-4 tracking-tight leading-tight" style={{ color:'var(--text-primary)' }}>
          Connect your bank.<br />
          <span style={{ color:'var(--accent)' }}>Spending advice from the one person who's always right.</span>
        </h2>

        <p className="font-body text-sm mb-10 leading-relaxed" style={{ color:'var(--text-secondary)' }}>
          We connect to your bank securely and let Mom analyze every transaction.
          Mom analyzes your spending and finds cheaper alternatives across
          Amazon, Walmart, Costco, and more.
          <br /><br />
          <strong style={{ color:'var(--text-primary)' }}>We never see your credentials.</strong>{' '}
          Plaid handles all authentication.
        </p>

        {/* Security badges */}
        <div className="flex items-center justify-center gap-3 mb-10 flex-wrap">
          {['Bank-level encryption', 'TLS 1.3 Secured', 'Read-only access'].map(b => (
            <span key={b} className="text-xs px-3 py-1.5 rounded-full" style={{ color:'var(--text-muted)', border:'1px solid rgba(0,0,0,0.1)', background:'rgba(255,255,255,0.6)' }}>
              ✓ {b}
            </span>
          ))}
        </div>

        {/* Plaid connect (only when not in demo mode) */}
        {!demoMode && (
          <div className="mb-6">
            <PlaidConnectButton onSuccess={onPlaidSuccess} />
            <p className="text-xs mt-4" style={{ color:'var(--text-muted)' }}>
              Sandbox demo: use <code style={{ color:'var(--text-secondary)' }}>user_good / pass_good</code> → First Platypus Bank
            </p>
          </div>
        )}

        {/* Demo CTA */}
        <div className={demoMode ? '' : 'mt-6 pt-6'} style={ !demoMode ? { borderTop:'1px solid rgba(0,0,0,0.07)' } : {}}>
          {demoMode && (
            <p className="font-display font-bold text-sm mb-6 uppercase tracking-widest" style={{ color:'var(--accent)' }}>
              Demo Mode Active
            </p>
          )}
          <button
            onClick={handleDemo}
            className={demoMode ? 'btn-primary w-full' : 'btn-ghost w-full'}
            style={ demoMode ? { fontSize:'0.875rem', padding:'0.9rem' } : {}}
          >
            {demoMode ? '💡 Analyze Demo Transactions' : 'Skip → Use Demo Data'}
          </button>
          {demoMode && (
            <p className="text-xs mt-4" style={{ color:'var(--text-muted)' }}>
              Uses realistic sample transaction data — no real bank needed
            </p>
          )}
        </div>

      </div>
    </div>
  );
}
