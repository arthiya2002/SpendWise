import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

export default function ShareCard({ onClose }) {
  const { villain, stats } = useApp();
  const cardRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const totalSpend = stats?.totalSpend?.toFixed(0) || '???';
  const hp = villain?.hp || 75;

  const downloadCard = async () => {
    setDownloading(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#0F0D0C',
        scale: 2,
        useCORS: true,
      });
      const link = document.createElement('a');
      link.download = `spendwise-${(villain?.custom_name || 'villain').toLowerCase().replace(/\s+/g, '-')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Download failed:', err);
    } finally {
      setDownloading(false);
    }
  };

  const copyText = () => {
    const text = `💸 My Spend Wise persona is "${villain?.custom_name || villain?.name}" — ${villain?.worst_stat || `I spent $${totalSpend} in 90 days`}. Get roasted at spendwise.app`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="max-w-md w-full">
        <div className="flex items-center justify-between mb-4">
          <div className="section-label">Share Your Villain</div>
          <button onClick={onClose} className="text-gray-500 hover:text-white/70 text-xl">✕</button>
        </div>

        {/* Shareable card (rendered to canvas) */}
        <div
          ref={cardRef}
          style={{
            background: 'linear-gradient(135deg, #1a0a00 0%, #0F0D0C 100%)',
            border: '1px solid rgba(232,52,26,0.3)',
            padding: '32px',
            position: 'relative',
            overflow: 'hidden',
            fontFamily: 'DM Sans, sans-serif',
          }}
        >
          {/* BG skull */}
          <div style={{
            position: 'absolute', right: -20, bottom: -20,
            fontSize: 120, opacity: 0.05,
          }}>💀</div>

          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
            <div>
              <div style={{
                fontFamily: 'Syne, sans-serif', fontSize: 10, fontWeight: 800,
                letterSpacing: '0.2em', textTransform: 'uppercase', color: '#E8341A', marginBottom: 6,
              }}>
                Spend Wise · Mom's Financial Advice
              </div>
              <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: '#F7F2EC', lineHeight: 1.1 }}>
                {villain?.custom_name || villain?.name || 'The Spender'}
              </div>
            </div>
            <div style={{ fontSize: 48, lineHeight: 1 }}>{villain?.emoji || '💀'}</div>
          </div>

          {/* Tagline */}
          <div style={{
            fontStyle: 'italic', fontSize: 13, color: 'rgba(247,242,236,0.5)',
            marginBottom: 20, lineHeight: 1.6,
          }}>
            "{villain?.tagline}"
          </div>

          {/* Stats row */}
          <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
            {[
              { label: 'Power Level', val: `${villain?.power_level || 7}/10` },
              { label: 'Total Spent', val: `$${totalSpend}` },
              { label: 'Villain HP', val: `${hp}/100` },
            ].map(({ label, val }) => (
              <div key={label} style={{ flex: 1 }}>
                <div style={{ fontSize: 9, color: '#E8341A', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>
                  {label}
                </div>
                <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 20, color: '#F7F2EC' }}>
                  {val}
                </div>
              </div>
            ))}
          </div>

          {/* HP bar */}
          <div style={{ height: 6, background: 'rgba(255,255,255,0.05)', marginBottom: 20, overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${hp}%`,
              background: 'linear-gradient(90deg, #E8341A, #ff5722)',
            }} />
          </div>

          {/* Worst stat */}
          {villain?.worst_stat && (
            <div style={{
              background: 'rgba(232,52,26,0.1)', border: '0.5px solid rgba(232,52,26,0.3)',
              padding: '10px 14px', marginBottom: 20, fontSize: 12, color: 'rgba(247,242,236,0.7)',
              fontStyle: 'italic', lineHeight: 1.5,
            }}>
              {villain.worst_stat}
            </div>
          )}

          {/* Footer */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            borderTop: '0.5px solid rgba(255,255,255,0.08)', paddingTop: 14,
          }}>
            <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, color: '#F7F2EC', fontSize: 14 }}>
              Spend <span style={{ color: '#E8341A' }}>Wise</span>
            </div>
            <div style={{ fontSize: 10, color: 'rgba(247,242,236,0.3)' }}>spendwise.app</div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 mt-4">
          <button
            onClick={downloadCard}
            disabled={downloading}
            className="btn-primary flex-1 py-3.5 text-sm disabled:opacity-40"
          >
            {downloading ? 'Generating...' : '⬇️ Download Card'}
          </button>
          <button
            onClick={copyText}
            className="btn-ghost flex-1 py-3.5 text-sm"
          >
            {copied ? '✓ Copied!' : '📋 Copy Text'}
          </button>
        </div>

        <p className="text-xs text-center text-gray-400 mt-3">
          Share your shame. Make your friends question their purchases too.
        </p>
      </div>
    </div>
  );
}
