import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const VERDICT_STYLES = {
  UNNECESSARY: { bg: 'bg-red-50 border-red-200', badge: 'bg-red-100 text-red-600', label: 'Worth Reviewing' },
  REVIEW:      { bg: 'bg-amber-50 border-amber-200', badge: 'bg-amber-100 text-amber-700', label: '🤔 Optional' },
  'LOOKS GOOD':{ bg: 'bg-green-50 border-green-200', badge: 'bg-green-100 text-green-700', label: '✓ Good Spend' },
  GUILTY:      { bg: 'bg-red-50 border-red-200', badge: 'bg-red-100 text-red-600', label: 'Worth Reviewing' },
  QUESTIONABLE:{ bg: 'bg-amber-50 border-amber-200', badge: 'bg-amber-100 text-amber-700', label: '🤔 Optional' },
  FINE:        { bg: 'bg-green-50 border-green-200', badge: 'bg-green-100 text-green-700', label: '✓ Good Spend' },
};

function RoastCard({ roast, transaction, index }) {
  const [revealed, setRevealed] = useState(false);
  const verdict = VERDICT_STYLES[roast.verdict] || VERDICT_STYLES.REVIEW;
  const merchant = transaction?.merchant_name || transaction?.name || 'Unknown Merchant';
  const amount = transaction?.amount || 0;
  const date = transaction?.date || '';

  return (
    <div
      className={`border p-4 mb-3 cursor-pointer transition-all duration-200 rounded-lg ${verdict.bg}`}
      onClick={() => setRevealed(!revealed)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="font-display font-bold text-sm text-gray-800 truncate">{merchant}</span>
            <span className={`text-xs font-display font-bold px-2 py-0.5 rounded-full ${verdict.badge}`}>
              {verdict.label}
            </span>
            {roast.savings_per_month && (
              <span className="text-xs bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full">
                Save ~${roast.savings_per_month}/mo
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
            <span className="font-display font-bold text-orange-500">${amount.toFixed(2)}</span>
            <span>{date}</span>
          </div>
          <p className="font-body text-gray-600 text-sm leading-relaxed">
            {roast.roast}
          </p>
        </div>
        <div className="flex-shrink-0 text-gray-400 text-xs mt-1">
          {revealed ? '▲' : '▼'}
        </div>
      </div>

      {/* Expanded: price comparison */}
      {revealed && (
        <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
          {roast.alternative && (
            <div className="bg-blue-50 rounded-lg p-3">
              <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">💡 Better Deal: </span>
              <span className="text-xs text-blue-600 font-body">{roast.alternative}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function RoastFeed() {
  const { roasts, transactions, villain } = useApp();
  const [filter, setFilter] = useState('ALL');

  const FILTERS = ['ALL', 'UNNECESSARY', 'REVIEW', 'LOOKS GOOD'];

  const filteredRoasts = filter === 'ALL'
    ? roasts
    : roasts.filter(r => r.verdict === filter);

  // Match roasts to transactions
  const getTransaction = (roast) => {
    const idx = roasts.indexOf(roast);
    return transactions[idx] || transactions[0];
  };

  const guiltCount = roasts.filter(r => r.verdict === 'UNNECESSARY' || r.verdict === 'GUILTY').length;
  const totalRoasted = roasts.reduce((s, r) => {
    const t = transactions[roasts.indexOf(r)];
    return s + (t?.amount || 0);
  }, 0);

  if (!roasts.length) {
    return (
      <div className="p-6 text-center text-white/30">
        <div className="text-5xl mb-4">🔥</div>
        <p>No roasts generated yet. Go back and connect your bank!</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto">
      {/* Stats header */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="card-dark border border-white/8 p-4 text-center">
          <div className="font-display font-extrabold text-3xl text-shame-red">{guiltCount}</div>
          <div className="text-xs text-white/30 uppercase tracking-wider mt-1">To Review</div>
        </div>
        <div className="card-dark border border-white/8 p-4 text-center">
          <div className="font-display font-extrabold text-3xl text-shame-cream">{roasts.length}</div>
          <div className="text-xs text-white/30 uppercase tracking-wider mt-1">Analyzed</div>
        </div>
        <div className="card-dark border border-white/8 p-4 text-center">
          <div className="font-display font-extrabold text-2xl text-shame-cream">${totalRoasted.toFixed(0)}</div>
          <div className="text-xs text-white/30 uppercase tracking-wider mt-1">Reviewed</div>
        </div>
      </div>

      {/* Villain taunt header */}
      <div className="bg-orange-50 border border-orange-100 p-4 mb-5 flex items-start gap-3">
        <span className="text-2xl flex-shrink-0">{villain?.emoji || '💀'}</span>
        <p className="font-body italic text-gray-500 text-sm leading-relaxed">
          "Let's go through your transactions together and find some easy wins."
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5 overflow-x-auto">
        {FILTERS.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-shrink-0 text-xs font-display font-bold uppercase tracking-widest px-4 py-2 transition-all ${
              filter === f
                ? 'bg-shame-red text-white'
                : 'border border-white/10 text-white/40 hover:text-white/70'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Roast cards */}
      <div>
        {filteredRoasts.length === 0 ? (
          <p className="text-white/30 text-sm text-center py-8">No {filter.toLowerCase()} transactions found.</p>
        ) : (
          filteredRoasts.map((roast, i) => (
            <RoastCard
              key={roast.transaction_id || i}
              roast={roast}
              transaction={getTransaction(roast)}
              index={i}
            />
          ))
        )}
      </div>
    </div>
  );
}
