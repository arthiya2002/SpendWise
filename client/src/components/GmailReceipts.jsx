import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';

const SAMPLE_RECEIPTS = [
  {
    id: 'demo1',
    snippet: 'Your Amazon order #112-3456789. Wireless Earbuds $49.99, Phone Case $12.99, USB Cable 3-pack $8.99, Ring Light for selfies $34.99, Fidget Spinner $6.99',
    date: '2024-03-10',
    merchant: 'Amazon',
  },
  {
    id: 'demo2',
    snippet: 'Costco receipt: Organic Chicken $28.50, Kirkland Olive Oil $18.99, Giant Bear Plush Toy $29.99, 48-pack Sparkling Water $21.99, 5lb Bag Gummy Bears $14.99, Air Fryer $89.99',
    date: '2024-03-08',
    merchant: 'Costco',
  },
];

function ReceiptAnalysisCard({ receipt, analysis, loading }) {
  if (loading) {
    return (
      <div className="card-glass p-5">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xl">🧾</span>
          <span className="font-display font-bold text-sm text-gray-500">Analyzing receipt...</span>
        </div>
        <div className="space-y-2">
          {[80, 60, 70, 50].map((w, i) => (
            <div key={i} className="h-3 bg-gray-100 animate-pulse" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  const unnecessaryItems = analysis.items?.filter(i => !i.necessary) || [];
  const necessaryItems = analysis.items?.filter(i => i.necessary) || [];

  return (
    <div className="card-glass overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">{receipt.merchant === 'Amazon' ? '📦' : '🛒'}</span>
            <span className="font-display font-bold text-sm text-gray-800">{receipt.merchant} Receipt</span>
          </div>
          <span className="text-xs text-gray-500">{receipt.date}</span>
        </div>
        <div className="flex gap-4">
          <div>
            <span className="text-xs text-gray-500">Total: </span>
            <span className="font-display font-bold text-gray-800">${analysis.total?.toFixed(2)}</span>
          </div>
          <div>
            <span className="text-xs text-gray-500">Unnecessary: </span>
            <span className="font-display font-bold text-shame-red">${analysis.unnecessary_total?.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Verdict */}
      <div className="bg-shame-red/10 border-b border-shame-red/20 px-4 py-3">
        <div className="section-label mb-1">Villain's Verdict</div>
        <p className="text-sm font-body italic text-gray-800/70">"{analysis.verdict}"</p>
      </div>

      {/* Items */}
      <div className="p-4">
        {/* Unnecessary items */}
        {unnecessaryItems.length > 0 && (
          <div className="mb-4">
            <div className="section-label mb-3 text-shame-red">🚫 Unnecessary ({unnecessaryItems.length} items)</div>
            <div className="space-y-2">
              {unnecessaryItems.map((item, i) => (
                <div key={i} className="flex items-start justify-between gap-3 bg-red-500/5 border border-red-500/15 p-3">
                  <div className="flex-1 min-w-0">
                    <div className="font-body text-sm text-gray-800/80 mb-1">{item.name}</div>
                    <div className="text-xs text-gray-800/40 italic">"{item.roast}"</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="font-display font-bold text-shame-red text-sm">${item.price?.toFixed(2)}</div>
                    <div className="text-xs text-shame-red/50">{'🔥'.repeat(Math.min(item.shame_level || 1, 5))}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Necessary items */}
        {necessaryItems.length > 0 && (
          <div className="mb-4">
            <div className="section-label mb-3 text-green-400">✓ Justified ({necessaryItems.length} items)</div>
            <div className="space-y-1">
              {necessaryItems.map((item, i) => (
                <div key={i} className="flex items-center justify-between py-1.5 border-b border-gray-100">
                  <span className="text-xs text-gray-500">{item.name}</span>
                  <span className="text-xs font-display font-bold text-green-400">${item.price?.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Savings tip */}
        {analysis.savings_tip && (
          <div className="bg-green-900/20 border border-green-500/20 p-3">
            <div className="section-label mb-1 text-green-400">💡 Savings Tip</div>
            <p className="text-xs text-green-200/70 font-body">{analysis.savings_tip}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function GmailReceipts() {
  const { userId, gmailConnected, setGmailConnected } = useApp();
  const [receipts, setReceipts] = useState([]);
  const [analyses, setAnalyses] = useState({});
  const [loadingReceipts, setLoadingReceipts] = useState(false);
  const [analyzingId, setAnalyzingId] = useState(null);
  const [useDemoReceipts, setUseDemoReceipts] = useState(false);

  const connectGmail = () => {
    window.location.href = `/auth/google?user_id=${userId}`;
  };

  const fetchReceipts = async () => {
    setLoadingReceipts(true);
    try {
      const data = await api.getReceipts(userId);
      if (data.receipts?.length) {
        setReceipts(data.receipts);
      } else {
        setReceipts([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingReceipts(false);
    }
  };

  const loadDemoReceipts = () => {
    setUseDemoReceipts(true);
    setReceipts(SAMPLE_RECEIPTS);
  };

  const analyzeReceipt = async (receipt) => {
    setAnalyzingId(receipt.id);
    try {
      const result = await api.analyzeReceipt(receipt.snippet, receipt.merchant || 'Online Store');
      setAnalyses(prev => ({ ...prev, [receipt.id]: result }));
    } catch (err) {
      console.error('Analysis failed:', err);
    } finally {
      setAnalyzingId(null);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto">

      {/* Header */}
      <div className="mb-6">
        <div className="section-label mb-2">Gmail Receipt Analyzer</div>
        <h3 className="font-display font-bold text-2xl text-gray-800 mb-2">
          Amazon & Costco Receipts
        </h3>
        <p className="text-sm text-gray-500 font-body">
          Connect Gmail to pull your Amazon and Costco receipts. The villain will analyze each purchase and call out unnecessary items.
        </p>
      </div>

      {/* Connection options */}
      {!gmailConnected && receipts.length === 0 && (
        <div className="space-y-3 mb-6">
          {/* Real Gmail connect */}
          <div className="card-glass p-5">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">📧</span>
              <div>
                <div className="font-display font-bold text-sm text-gray-800">Connect Gmail</div>
                <div className="text-xs text-gray-500">Pull real Amazon & Costco receipts</div>
              </div>
            </div>
            <p className="text-xs text-gray-500 mb-4 font-body leading-relaxed">
              We request <strong className="text-gray-500">read-only</strong> access. Only searches for purchase receipts from Amazon and Costco. We never store email content.
            </p>
            <button onClick={connectGmail} className="btn-primary py-3 px-6 text-sm w-full">
              🔗 Connect Google Account
            </button>
          </div>

          {/* Demo option */}
          <div className="text-center">
            <span className="text-xs text-gray-400">— or —</span>
          </div>
          <button onClick={loadDemoReceipts} className="btn-ghost w-full py-3 text-sm">
            📦 Try Demo Receipts (Amazon + Costco samples)
          </button>
        </div>
      )}

      {/* Fetch receipts button (after Gmail connected) */}
      {gmailConnected && receipts.length === 0 && (
        <button
          onClick={fetchReceipts}
          disabled={loadingReceipts}
          className="btn-primary w-full py-4 mb-6 disabled:opacity-40"
        >
          {loadingReceipts ? 'Scanning Gmail...' : '📧 Fetch My Receipts'}
        </button>
      )}

      {/* Receipt list */}
      {receipts.length > 0 && (
        <div className="space-y-4">
          {useDemoReceipts && (
            <div className="bg-amber-500/10 border border-amber-500/20 p-3 mb-2">
              <p className="text-xs text-amber-300/70">
                📌 Demo Mode: Using sample receipts. Connect Gmail for real receipts.
              </p>
            </div>
          )}

          {receipts.map((receipt) => (
            <div key={receipt.id}>
              {/* Receipt preview card (not yet analyzed) */}
              {!analyses[receipt.id] && analyzingId !== receipt.id && (
                <div className="card-glass p-4">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-lg">{receipt.merchant === 'Costco' ? '🛒' : '📦'}</span>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-sm text-gray-800">
                          {receipt.merchant || 'Purchase Receipt'}
                        </div>
                        <div className="text-xs text-gray-500">{receipt.date}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => analyzeReceipt(receipt)}
                      className="btn-primary text-xs px-4 py-2 flex-shrink-0"
                    >
                      Analyze →
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 font-body line-clamp-2 leading-relaxed">
                    {receipt.snippet}
                  </p>
                </div>
              )}

              {/* Loading state */}
              {analyzingId === receipt.id && (
                <ReceiptAnalysisCard receipt={receipt} loading />
              )}

              {/* Analysis result */}
              {analyses[receipt.id] && (
                <ReceiptAnalysisCard
                  receipt={receipt}
                  analysis={analyses[receipt.id]}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* How it works */}
      <div className="mt-8 card-dark border border-gray-100 p-5">
        <div className="section-label mb-3">How It Works</div>
        <div className="space-y-3">
          {[
            { emoji: '🔗', text: 'Connect Gmail with read-only OAuth' },
            { emoji: '🔍', text: 'We search for Amazon & Costco receipt emails' },
            { emoji: '🧠', text: 'Mom analyzes each item — necessary vs unnecessary' },
            { emoji: '💀', text: 'Your villain roasts the impulse purchases' },
          ].map(({ emoji, text }) => (
            <div key={text} className="flex items-center gap-3">
              <span>{emoji}</span>
              <span className="text-xs text-gray-500 font-body">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
