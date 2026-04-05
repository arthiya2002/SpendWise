import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';

const CATEGORY_ICONS = {
  FOOD_AND_DRINK: '🍔',
  GENERAL_MERCHANDISE: '🛍️',
  ENTERTAINMENT: '🎬',
  TRANSPORTATION: '🚗',
  APPAREL_AND_ACCESSORIES: '👕',
  OTHER: '📦',
};

const CATEGORY_NAMES = {
  FOOD_AND_DRINK: 'Food & Drink',
  GENERAL_MERCHANDISE: 'Shopping',
  ENTERTAINMENT: 'Entertainment',
  TRANSPORTATION: 'Transport',
  APPAREL_AND_ACCESSORIES: 'Apparel',
  OTHER: 'Other',
};

function BudgetBar({ category, spent, budget, icon }) {
  const pct = Math.min(100, (spent / budget) * 100);
  const over = spent > budget;
  return (
    <div style={{ marginBottom:'18px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'6px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
          <span style={{ fontSize:'1.1rem' }}>{icon}</span>
          <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'13px', fontWeight:600, color:'#374151' }}>{CATEGORY_NAMES[category] || category}</span>
        </div>
        <div style={{ textAlign:'right' }}>
          <span style={{ fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:'14px', color: over ? '#dc2626' : '#111827' }}>${spent.toFixed(0)}</span>
          <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'11px', color:'#9ca3af' }}> / ${budget.toFixed(0)}</span>
        </div>
      </div>
      <div style={{ height:'8px', background:'#f3f4f6', borderRadius:'99px', overflow:'hidden' }}>
        <div style={{ height:'100%', width:`${pct}%`, background: over ? '#ef4444' : pct > 80 ? '#f97316' : '#22c55e', borderRadius:'99px', transition:'width 1s ease' }}/>
      </div>
      {over && (
        <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'11px', color:'#dc2626', marginTop:'3px', fontStyle:'italic' }}>
          Over budget by ${(spent - budget).toFixed(0)} 👩 "Honey..."
        </p>
      )}
    </div>
  );
}

function SubscriptionCard({ merchant, amount, onCancel, keep }) {
  return (
    <div style={{ background: keep ? '#f0fdf4' : 'white', border:`1px solid ${keep ? '#bbf7d0' : '#e5e7eb'}`, borderRadius:'12px', padding:'12px 16px', display:'flex', alignItems:'center', justifyContent:'space-between', boxShadow:'0 2px 6px rgba(0,0,0,0.03)' }}>
      <div>
        <div style={{ fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:'14px', color:'#111827' }}>{merchant}</div>
        <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'11px', color:'#6b7280', marginTop:'2px' }}>
          ${amount}/mo · ${(amount * 12).toFixed(0)}/year
        </div>
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
        <div style={{ fontFamily:"'Fraunces',serif", fontWeight:900, fontSize:'16px', color: keep ? '#16a34a' : '#E8341A' }}>
          {keep ? '✓ Keep' : '✕ Cancel'}
        </div>
      </div>
    </div>
  );
}

export default function BudgetTracker() {
  const { transactions } = useApp();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [budgets, setBudgets] = useState({});
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    if (transactions.length && !analysis) {
      runAnalysis();
    }
  }, [transactions]);

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const data = await api.analyzeBudget(transactions);
      setAnalysis(data);
      // Set suggested budgets as defaults
      setBudgets(data.monthly_budget_suggestion || {});
    } catch (err) {
      console.error('Budget analysis failed:', err);
    } finally {
      setLoading(false);
    }
  };

  // Calculate actual monthly spend from transactions
  const monthlySpend = {};
  transactions.forEach(t => {
    const cat = t.personal_finance_category?.primary || 'OTHER';
    monthlySpend[cat] = (monthlySpend[cat] || 0) + (t.amount / 3); // 90 days → monthly avg
  });

  const cardStyle = { background:'white', border:'1px solid #e5e7eb', borderRadius:'16px', padding:'20px', boxShadow:'0 2px 12px rgba(0,0,0,0.04)', marginBottom:'16px' };

  if (loading) return (
    <div style={{ padding:'40px', textAlign:'center' }}>
      <div style={{ fontSize:'2.5rem', marginBottom:'12px' }}>👩</div>
      <p style={{ fontFamily:"'Fraunces',serif", fontStyle:'italic', fontSize:'15px', color:'#92400e' }}>
        "I'm going through every transaction. Give me a moment."
      </p>
      <div style={{ display:'flex', justifyContent:'center', gap:'6px', marginTop:'14px' }}>
        {[0,1,2].map(i => <div key={i} style={{ width:'8px', height:'8px', borderRadius:'50%', background:'#E8341A', animation:'bounce 0.8s infinite', animationDelay:`${i*150}ms` }}/>)}
      </div>
    </div>
  );

  return (
    <div style={{ padding:'20px 24px', maxWidth:'720px', margin:'0 auto' }}>

      {/* Header */}
      <div style={{ marginBottom:'20px' }}>
        <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.18em', textTransform:'uppercase', color:'#E8341A', marginBottom:'4px' }}>Budget Tracker</div>
        <h2 style={{ fontFamily:"'Fraunces',serif", fontWeight:900, fontSize:'1.6rem', color:'#111827', margin:'0 0 6px' }}>Your Monthly Budget</h2>
        <p style={{ fontFamily:"'Fraunces',serif", fontStyle:'italic', fontSize:'13px', color:'#6b7280', margin:0 }}>
          "Based on your actual spending. I set the limits. You try not to break them." 👩
        </p>
      </div>

      {/* Mom's summary */}
      {analysis?.mom_summary && (
        <div style={{ background:'#fff7ed', border:'1px solid #fed7aa', borderRadius:'16px', padding:'16px 20px', marginBottom:'20px', display:'flex', gap:'14px' }}>
          <span style={{ fontSize:'1.8rem', flexShrink:0 }}>👩</span>
          <div>
            <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'#92400e', marginBottom:'4px' }}>Mom's Assessment</div>
            <p style={{ fontFamily:"'Fraunces',serif", fontStyle:'italic', fontSize:'14px', color:'#78350f', margin:0, lineHeight:1.6 }}>
              "{analysis.mom_summary}"
            </p>
          </div>
        </div>
      )}

      {/* Savings opportunity */}
      {analysis?.potential_monthly_saving > 0 && (
        <div style={{ background:'linear-gradient(135deg,#E8341A,#ff5733)', borderRadius:'16px', padding:'16px 20px', marginBottom:'20px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'rgba(255,255,255,0.7)', marginBottom:'4px' }}>If You Follow Mom's Advice</div>
            <div style={{ fontFamily:"'Fraunces',serif", fontWeight:900, fontSize:'1.1rem', color:'white' }}>You could save</div>
          </div>
          <div style={{ textAlign:'right' }}>
            <div style={{ fontFamily:"'Fraunces',serif", fontWeight:900, fontSize:'2rem', color:'white' }}>${analysis.potential_monthly_saving}/mo</div>
            <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'12px', color:'rgba(255,255,255,0.8)' }}>${(analysis.potential_monthly_saving * 12).toFixed(0)}/year</div>
          </div>
        </div>
      )}

      {/* Budget bars */}
      <div style={cardStyle}>
        <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'#E8341A', marginBottom:'4px' }}>Monthly Budget vs Actual</div>
        <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'12px', color:'#9ca3af', marginBottom:'18px' }}>Click any budget to edit it</p>
        {Object.entries(budgets).map(([cat, budget]) => {
          const spent = monthlySpend[cat] || 0;
          return (
            <div key={cat}>
              {editing === cat ? (
                <div style={{ display:'flex', gap:'8px', alignItems:'center', marginBottom:'18px' }}>
                  <span style={{ fontSize:'1.1rem' }}>{CATEGORY_ICONS[cat] || '📦'}</span>
                  <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'13px', color:'#374151', flex:1 }}>{CATEGORY_NAMES[cat] || cat}</span>
                  <input
                    type="number"
                    defaultValue={budget}
                    autoFocus
                    onBlur={e => { setBudgets(b => ({ ...b, [cat]: parseFloat(e.target.value) || budget })); setEditing(null); }}
                    onKeyDown={e => { if (e.key === 'Enter') e.target.blur(); }}
                    style={{ width:'90px', border:'1.5px solid #E8341A', borderRadius:'8px', padding:'4px 8px', fontSize:'13px', fontFamily:"'Plus Jakarta Sans',sans-serif", outline:'none' }}
                  />
                  <span style={{ fontSize:'12px', color:'#9ca3af' }}>/ mo</span>
                </div>
              ) : (
                <div onClick={() => setEditing(cat)} style={{ cursor:'pointer' }}>
                  <BudgetBar category={cat} spent={spent} budget={budget} icon={CATEGORY_ICONS[cat] || '📦'} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Top 3 actions */}
      {analysis?.top_3_actions?.length > 0 && (
        <div style={{ ...cardStyle, background:'linear-gradient(135deg,#f0fdf4,#dcfce7)', border:'1px solid #86efac' }}>
          <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'#15803d', marginBottom:'14px' }}>Mom's Top 3 Actions</div>
          {analysis.top_3_actions.map((action, i) => (
            <div key={i} style={{ display:'flex', gap:'12px', alignItems:'flex-start', marginBottom: i < 2 ? '14px' : 0, paddingBottom: i < 2 ? '14px' : 0, borderBottom: i < 2 ? '1px solid #bbf7d0' : 'none' }}>
              <div style={{ width:'28px', height:'28px', borderRadius:'50%', background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Fraunces',serif", fontWeight:900, fontSize:'13px', flexShrink:0, boxShadow:'0 2px 8px rgba(22,163,74,0.3)' }}>{i+1}</div>
              <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'13px', color:'#166534', margin:0, lineHeight:1.6 }}>{action}</p>
            </div>
          ))}
        </div>
      )}

      {/* Subscription audit */}
      {(analysis?.subscriptions_to_cancel?.length > 0 || analysis?.subscriptions_to_keep?.length > 0) && (
        <div style={cardStyle}>
          <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'#E8341A', marginBottom:'4px' }}>Subscription Audit</div>
          <p style={{ fontFamily:"'Fraunces',serif", fontStyle:'italic', fontSize:'12px', color:'#6b7280', marginBottom:'16px' }}>
            "You have {(analysis.subscriptions_to_cancel?.length || 0) + (analysis.subscriptions_to_keep?.length || 0)} subscriptions. Let me tell you which ones to keep."
          </p>

          {analysis.subscriptions_to_cancel?.length > 0 && (
            <div style={{ marginBottom:'16px' }}>
              <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'11px', fontWeight:600, color:'#dc2626', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'8px' }}>Cancel These ({analysis.subscriptions_to_cancel.length})</div>
              <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
                {analysis.subscriptions_to_cancel.map((s, i) => (
                  <div key={i}>
                    <SubscriptionCard merchant={s.merchant} amount={s.amount} keep={false} />
                    <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'11px', color:'#dc2626', margin:'4px 0 0 12px', fontStyle:'italic' }}>{s.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {analysis.subscriptions_to_keep?.length > 0 && (
            <div>
              <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'11px', fontWeight:600, color:'#16a34a', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'8px' }}>Keep These ({analysis.subscriptions_to_keep.length})</div>
              <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
                {analysis.subscriptions_to_keep.map((s, i) => (
                  <div key={i}>
                    <SubscriptionCard merchant={s.merchant} amount={s.amount} keep={true} />
                    <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'11px', color:'#16a34a', margin:'4px 0 0 12px', fontStyle:'italic' }}>{s.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop:'16px', background:'#f9fafb', borderRadius:'10px', padding:'12px 14px', display:'flex', justifyContent:'space-between' }}>
            <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'12px', color:'#6b7280' }}>Total subscription spend</span>
            <span style={{ fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:'14px', color:'#E8341A' }}>${analysis.total_subscription_spend?.toFixed(2)}/mo</span>
          </div>
        </div>
      )}
    </div>
  );
}
