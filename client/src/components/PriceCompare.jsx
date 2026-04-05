import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';

const QUICK_SEARCHES = [
  'eggs', 'milk', 'coffee', 'bread', 'chicken breast',
  'paper towels', 'laundry detergent', 'streaming services', 'gas',
];

function PriceCard({ store, price, unit, per_unit, per_unit_label, is_best, tip }) {
  return (
    <div style={{
      background: is_best ? 'linear-gradient(135deg,#fff7ed,#fef3c7)' : 'white',
      border: is_best ? '2px solid #f97316' : '1px solid #e5e7eb',
      borderRadius: '14px',
      padding: '14px 16px',
      position: 'relative',
      boxShadow: is_best ? '0 4px 16px rgba(249,115,22,0.15)' : '0 2px 8px rgba(0,0,0,0.04)',
      transition: 'transform 0.15s ease',
    }}
    onMouseEnter={e => e.currentTarget.style.transform='translateY(-2px)'}
    onMouseLeave={e => e.currentTarget.style.transform='translateY(0)'}
    >
      {is_best && (
        <div style={{ position:'absolute', top:'-10px', left:'12px', background:'#f97316', color:'white', fontSize:'10px', fontWeight:700, fontFamily:"'Plus Jakarta Sans',sans-serif", padding:'2px 10px', borderRadius:'99px', letterSpacing:'0.08em', textTransform:'uppercase' }}>
          👩 Mom Recommends
        </div>
      )}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'6px' }}>
        <div style={{ fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:'15px', color:'#111827' }}>{store}</div>
        <div style={{ fontFamily:"'Fraunces',serif", fontWeight:900, fontSize:'18px', color: is_best ? '#f97316' : '#E8341A' }}>${typeof price === 'number' ? price.toFixed(2) : price}</div>
      </div>
      <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'12px', color:'#6b7280', marginBottom: tip ? '6px' : 0 }}>
        {unit} {per_unit && per_unit_label ? `· $${typeof per_unit === 'number' ? per_unit.toFixed(2) : per_unit} ${per_unit_label}` : ''}
      </div>
      {tip && (
        <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'11px', color: is_best ? '#92400e' : '#9ca3af', fontStyle:'italic' }}>
          {tip}
        </div>
      )}
    </div>
  );
}

export default function PriceCompare() {
  const { transactions } = useApp();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);

  const search = async (q) => {
    const searchQuery = q || query.trim();
    if (!searchQuery) return;
    setLoading(true);
    setError(null);
    setQuery(searchQuery);
    try {
      const data = await api.comparePrice(searchQuery, transactions);
      setResult(data);
      setHistory(prev => [{ query: searchQuery, result: data }, ...prev.filter(h => h.query !== searchQuery)].slice(0, 8));
    } catch (err) {
      setError('Could not compare prices. Make sure the server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => { if (e.key === 'Enter') search(); };

  return (
    <div style={{ padding:'20px 24px', maxWidth:'720px', margin:'0 auto' }}>

      {/* Header */}
      <div style={{ marginBottom:'20px' }}>
        <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.18em', textTransform:'uppercase', color:'#E8341A', marginBottom:'4px' }}>Price Compare</div>
        <h2 style={{ fontFamily:"'Fraunces',serif", fontWeight:900, fontSize:'1.6rem', color:'#111827', margin:'0 0 6px' }}>Find the Best Price</h2>
        <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'13px', color:'#6b7280', margin:0, fontStyle:'italic' }}>
          "I've been comparison shopping since before the internet existed. Ask me anything." 👩
        </p>
      </div>

      {/* Search bar */}
      <div style={{ display:'flex', gap:'8px', marginBottom:'16px' }}>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKey}
          placeholder="e.g. eggs, coffee, laundry detergent, streaming..."
          style={{ flex:1, background:'white', border:'1.5px solid #e5e7eb', borderRadius:'12px', color:'#111827', fontSize:'14px', padding:'12px 16px', outline:'none', fontFamily:"'Plus Jakarta Sans',sans-serif", boxShadow:'0 2px 8px rgba(0,0,0,0.04)', transition:'border-color 0.15s' }}
          onFocus={e => e.target.style.borderColor='#E8341A'}
          onBlur={e => e.target.style.borderColor='#e5e7eb'}
        />
        <button
          onClick={() => search()}
          disabled={loading || !query.trim()}
          style={{ background:'linear-gradient(135deg,#E8341A,#ff5733)', color:'white', border:'none', borderRadius:'12px', padding:'12px 20px', fontSize:'14px', fontWeight:700, cursor:'pointer', fontFamily:"'Plus Jakarta Sans',sans-serif", boxShadow:'0 4px 12px rgba(232,52,26,0.3)', opacity:(loading||!query.trim())?0.5:1, whiteSpace:'nowrap' }}
        >
          {loading ? '⏳' : '🔍 Compare'}
        </button>
      </div>

      {/* Quick search pills */}
      <div style={{ display:'flex', flexWrap:'wrap', gap:'8px', marginBottom:'24px' }}>
        {QUICK_SEARCHES.map(q => (
          <button key={q} onClick={() => search(q)} style={{ fontSize:'12px', fontFamily:"'Plus Jakarta Sans',sans-serif", background:'white', border:'1px solid #e5e7eb', borderRadius:'99px', padding:'5px 14px', cursor:'pointer', color:'#6b7280', transition:'all 0.15s', boxShadow:'0 1px 4px rgba(0,0,0,0.04)' }}
            onMouseEnter={e => { e.target.style.borderColor='#E8341A'; e.target.style.color='#E8341A'; }}
            onMouseLeave={e => { e.target.style.borderColor='#e5e7eb'; e.target.style.color='#6b7280'; }}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'12px', padding:'14px 16px', marginBottom:'16px' }}>
          <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'13px', color:'#dc2626', margin:0 }}>{error}</p>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div style={{ background:'#fff7ed', border:'1px solid #fed7aa', borderRadius:'16px', padding:'24px', textAlign:'center', marginBottom:'20px' }}>
          <div style={{ fontSize:'2rem', marginBottom:'10px' }}>👩</div>
          <p style={{ fontFamily:"'Fraunces',serif", fontStyle:'italic', fontSize:'14px', color:'#92400e', margin:0 }}>
            "Hold on, I'm checking every store..."
          </p>
          <div style={{ display:'flex', justifyContent:'center', gap:'6px', marginTop:'12px' }}>
            {[0,1,2].map(i => <div key={i} style={{ width:'8px', height:'8px', borderRadius:'50%', background:'#f97316', animation:'bounce 0.8s infinite', animationDelay:`${i*150}ms` }}/>)}
          </div>
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div>
          {/* Mom's verdict banner */}
          <div style={{ background:'#fff7ed', border:'1px solid #fed7aa', borderRadius:'16px', padding:'16px 20px', marginBottom:'20px', display:'flex', gap:'14px', alignItems:'flex-start' }}>
            <span style={{ fontSize:'1.8rem', flexShrink:0 }}>👩</span>
            <div>
              <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'#92400e', marginBottom:'4px' }}>Mom's Verdict</div>
              <p style={{ fontFamily:"'Fraunces',serif", fontStyle:'italic', fontSize:'15px', color:'#78350f', margin:0, lineHeight:1.6 }}>
                "{result.mom_says}"
              </p>
            </div>
          </div>

          {/* Best price highlight */}
          <div style={{ background:'linear-gradient(135deg,#E8341A,#ff5733)', borderRadius:'16px', padding:'16px 20px', marginBottom:'20px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'rgba(255,255,255,0.7)', marginBottom:'4px' }}>Best Price For</div>
              <div style={{ fontFamily:"'Fraunces',serif", fontWeight:900, fontSize:'1.3rem', color:'white', textTransform:'capitalize' }}>{result.item}</div>
            </div>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'11px', color:'rgba(255,255,255,0.7)', marginBottom:'2px' }}>Buy at</div>
              <div style={{ fontFamily:"'Fraunces',serif", fontWeight:900, fontSize:'1.4rem', color:'white' }}>{result.best_store}</div>
              {result.monthly_saving_if_switched && (
                <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'12px', color:'rgba(255,255,255,0.85)', marginTop:'2px' }}>
                  Save ~${result.monthly_saving_if_switched}/mo
                </div>
              )}
            </div>
          </div>

          {/* Price comparison grid */}
          <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'#E8341A', marginBottom:'12px' }}>
            Price Comparison — {result.prices?.length || 0} stores
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:'12px', marginBottom:'24px' }}>
            {result.prices?.sort((a, b) => (a.per_unit || a.price) - (b.per_unit || b.price))
              .map((p, i) => <PriceCard key={i} {...p} is_best={i === 0} />)}
          </div>

          {/* Summary */}
          {result.summary && (
            <div style={{ background:'white', border:'1px solid #e5e7eb', borderRadius:'14px', padding:'14px 18px', boxShadow:'0 2px 8px rgba(0,0,0,0.04)' }}>
              <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'#9ca3af', marginBottom:'6px' }}>Summary</div>
              <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'13px', color:'#374151', margin:0, lineHeight:1.6 }}>{result.summary}</p>
            </div>
          )}
        </div>
      )}

      {/* Search history */}
      {history.length > 1 && !loading && (
        <div style={{ marginTop:'24px' }}>
          <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'#9ca3af', marginBottom:'10px' }}>Recent Searches</div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:'8px' }}>
            {history.slice(1).map(h => (
              <button key={h.query} onClick={() => { setResult(h.result); setQuery(h.query); }}
                style={{ fontSize:'12px', fontFamily:"'Plus Jakarta Sans',sans-serif", background:'white', border:'1px solid #e5e7eb', borderRadius:'99px', padding:'4px 12px', cursor:'pointer', color:'#6b7280' }}>
                {h.query}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!result && !loading && (
        <div style={{ textAlign:'center', padding:'40px 20px' }}>
          <div style={{ fontSize:'3rem', marginBottom:'12px' }}>🔍</div>
          <p style={{ fontFamily:"'Fraunces',serif", fontStyle:'italic', fontSize:'16px', color:'#9ca3af', margin:'0 0 6px' }}>
            "Type anything you buy regularly."
          </p>
          <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'12px', color:'#d1d5db', margin:0 }}>
            I'll tell you exactly where to buy it cheapest.
          </p>
        </div>
      )}
    </div>
  );
}
