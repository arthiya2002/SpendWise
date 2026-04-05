import React, { useMemo } from 'react';
import { ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useApp } from '../context/AppContext';

const PALETTE = ['#E8341A','#f97316','#eab308','#22c55e','#3b82f6','#8b5cf6'];

const CATEGORY_LABELS = {
  FOOD_AND_DRINK: '🍔 Food & Drink',
  GENERAL_MERCHANDISE: '🛍️ Shopping',
  ENTERTAINMENT: '🎬 Entertainment',
  TRANSPORTATION: '🚗 Transport',
  APPAREL_AND_ACCESSORIES: '👕 Apparel',
  TRANSFER_IN: '💰 Income',
  TRANSFER_OUT: '💸 Transfers',
  OTHER: '📦 Other',
};

const LightTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'white', border:'1px solid #e5e7eb', borderRadius:'10px', padding:'8px 14px', boxShadow:'0 4px 12px rgba(0,0,0,0.08)' }}>
      {label && <p style={{ fontSize:'11px', color:'#9ca3af', marginBottom:'4px' }}>{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ fontWeight:700, fontSize:'14px', color: p.color || '#E8341A' }}>
          ${typeof p.value === 'number' ? p.value.toFixed(2) : p.value}
        </p>
      ))}
    </div>
  );
};

// ── Single 3D bar (SVG) ──────────────────────────────────────────────────────
function Bar3DItem({ value, maxValue, label, color, index }) {
  const barHeight = Math.max(8, (value / maxValue) * 140);
  const barW = 28;
  const depth = 8;
  const x = index * (barW + 14) + 10;
  const y = 160 - barHeight;
  const sideColor = color + 'bb';
  const topColor  = color + 'dd';

  return (
    <g>
      <rect x={x} y={y} width={barW} height={barHeight} fill={color} rx="3" />
      <polygon points={`${x},${y} ${x+barW},${y} ${x+barW+depth},${y-depth} ${x+depth},${y-depth}`} fill={topColor} opacity="0.95" />
      <polygon points={`${x+barW},${y} ${x+barW+depth},${y-depth} ${x+barW+depth},${y+barHeight-depth} ${x+barW},${y+barHeight}`} fill={sideColor} opacity="0.85" />
      <text x={x + barW/2} y={y - 14} textAnchor="middle" style={{ fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:'11px', fill:'#374151' }}>
        ${value >= 1000 ? (value/1000).toFixed(1)+'k' : value.toFixed(0)}
      </text>
      <text x={x + barW/2 + depth/2} y={175} textAnchor="middle" style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'9px', fill:'#9ca3af' }}>
        {label.length > 7 ? label.slice(0,7) : label}
      </text>
    </g>
  );
}

// ── 3D chart container ───────────────────────────────────────────────────────
function Chart3D({ data }) {
  const maxVal = Math.max(...data.map(d => d.value), 1);
  const svgWidth = Math.max(300, data.length * 44 + 40);
  return (
    <div style={{ overflowX:'auto' }}>
      <svg width={svgWidth} height={195} style={{ display:'block' }}>
        {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => (
          <g key={i}>
            <line x1="8" y1={160 - pct*140} x2={svgWidth-10} y2={160 - pct*140} stroke="#f3f4f6" strokeWidth="1" strokeDasharray="4,4"/>
            <text x="2" y={163 - pct*140} style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'8px', fill:'#d1d5db' }} textAnchor="start">
              ${Math.round(maxVal*pct) >= 1000 ? (maxVal*pct/1000).toFixed(1)+'k' : Math.round(maxVal*pct)}
            </text>
          </g>
        ))}
        {data.map((d, i) => (
          <Bar3DItem key={d.label} value={d.value} maxValue={maxVal} label={d.label} color={PALETTE[i % PALETTE.length]} index={i} />
        ))}
        <line x1="8" y1="160" x2={svgWidth-10} y2="160" stroke="#e5e7eb" strokeWidth="1.5"/>
      </svg>
    </div>
  );
}

// ── Category progress bar ────────────────────────────────────────────────────
function CategoryBar({ name, value, total, color, rank }) {
  const pct = Math.min(100, (value / total) * 100);
  return (
    <div style={{ marginBottom:'14px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'5px' }}>
        <span style={{ fontSize:'13px', color:'#374151', fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{name}</span>
        <span style={{ fontSize:'13px', fontWeight:700, color:'#E8341A', fontFamily:"'Fraunces',serif" }}>${value.toFixed(0)}</span>
      </div>
      <div style={{ height:'8px', background:'#f3f4f6', borderRadius:'99px', overflow:'hidden' }}>
        <div style={{ height:'100%', width:`${pct}%`, background:color, borderRadius:'99px', transition:`width 1s ease ${rank * 100}ms` }} />
      </div>
    </div>
  );
}

// ── Main component ───────────────────────────────────────────────────────────
export default function SpendCharts() {
  const { transactions, stats } = useApp();

  const pieData = useMemo(() => {
    const totals = {};
    transactions.forEach(t => {
      const cat = t.personal_finance_category?.primary || 'OTHER';
      totals[cat] = (totals[cat] || 0) + t.amount;
    });
    return Object.entries(totals)
      .map(([k, v]) => ({ name: CATEGORY_LABELS[k] || k.replace(/_/g,' '), value: parseFloat(v.toFixed(2)) }))
      .sort((a,b) => b.value - a.value).slice(0, 6);
  }, [transactions]);

  const dailyData = useMemo(() => {
    const byDate = {};
    transactions.forEach(t => { byDate[t.date] = (byDate[t.date]||0) + t.amount; });
    return Object.entries(byDate).sort(([a],[b]) => a.localeCompare(b)).slice(-14)
      .map(([date, amount]) => ({ date: date.slice(5), amount: parseFloat(amount.toFixed(2)) }));
  }, [transactions]);

  const merchantData = useMemo(() => {
    const counts = {};
    transactions.forEach(t => {
      const m = t.merchant_name || t.name || 'Unknown';
      counts[m] = (counts[m]||0) + t.amount;
    });
    return Object.entries(counts).sort(([,a],[,b]) => b-a).slice(0,6)
      .map(([name, amount]) => ({ label: name.slice(0,12), value: parseFloat(amount.toFixed(2)) }));
  }, [transactions]);

  const totalSpend = stats?.totalSpend || 0;
  const avgDaily = dailyData.length ? totalSpend / dailyData.length : 0;
  const maxDay = dailyData.reduce((m,d) => d.amount > m.amount ? d : m, { amount:0 });
  const foodSpend  = pieData.find(d => d.name.includes('Food'))?.value || 0;
  const entSpend   = pieData.find(d => d.name.includes('Entertain'))?.value || 0;
  const shopSpend  = pieData.find(d => d.name.includes('Shopping'))?.value || 0;

  const card = { background:'white', border:'1px solid #e5e7eb', borderRadius:'16px', padding:'20px', boxShadow:'0 2px 12px rgba(0,0,0,0.04)', marginBottom:'16px' };

  return (
    <div style={{ padding:'20px 24px', maxWidth:'760px', margin:'0 auto' }}>

      {/* KPI cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'12px', marginBottom:'20px' }}>
        {[
          { label:'Total Spend', val:`$${totalSpend.toFixed(0)}`, sub:'90 days', icon:'💳' },
          { label:'Avg / Day',   val:`$${avgDaily.toFixed(0)}`,   sub:'daily spend', icon:'📅' },
          { label:'Peak Day',    val:`$${maxDay.amount.toFixed(0)}`, sub:maxDay.date||'—', icon:'📈' },
          { label:'Transactions',val:transactions.length,         sub:'analyzed', icon:'🧾' },
        ].map(({ label, val, sub, icon }) => (
          <div key={label} style={{ background:'white', border:'1px solid #e5e7eb', borderRadius:'14px', padding:'16px', boxShadow:'0 2px 8px rgba(0,0,0,0.04)' }}>
            <div style={{ fontSize:'1.3rem', marginBottom:'8px' }}>{icon}</div>
            <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'#E8341A', marginBottom:'4px' }}>{label}</div>
            <div style={{ fontFamily:"'Fraunces',serif", fontWeight:900, fontSize:'1.6rem', color:'#111827', lineHeight:1 }}>{val}</div>
            <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'11px', color:'#9ca3af', marginTop:'4px' }}>{sub}</div>
          </div>
        ))}
      </div>

      {/* Mom's note */}
      <div style={{ background:'#fff7ed', border:'1px solid #fed7aa', borderRadius:'14px', padding:'14px 18px', marginBottom:'20px', display:'flex', alignItems:'center', gap:'12px' }}>
        <span style={{ fontSize:'1.5rem', flexShrink:0 }}>👩</span>
        <p style={{ fontFamily:"'Fraunces',serif", fontStyle:'italic', fontSize:'0.9rem', color:'#92400e', margin:0, lineHeight:1.5 }}>
          "I went through every single one of these transactions. Sit down."
        </p>
      </div>

      {/* Daily trend */}
      <div style={card}>
        <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'#E8341A', marginBottom:'4px' }}>Daily Spending Trend</div>
        <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'12px', color:'#9ca3af', marginBottom:'16px' }}>Last 14 days — Mom sees the spikes</p>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={dailyData} margin={{ top:5, right:5, bottom:0, left:0 }}>
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E8341A" stopOpacity={0.15}/>
                <stop offset="100%" stopColor="#E8341A" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="4 4" stroke="#f3f4f6" vertical={false}/>
            <XAxis dataKey="date" tick={{ fill:'#d1d5db', fontSize:10 }} tickLine={false} axisLine={false}/>
            <YAxis tick={{ fill:'#d1d5db', fontSize:10 }} tickLine={false} axisLine={false} tickFormatter={v=>`$${v}`} width={40}/>
            <Tooltip content={<LightTooltip/>}/>
            <Area type="monotone" dataKey="amount" stroke="#E8341A" strokeWidth={2.5} fill="url(#areaGrad)" dot={false} activeDot={{ r:5, fill:'#E8341A' }}/>
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Category breakdown */}
      <div style={card}>
        <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'#E8341A', marginBottom:'4px' }}>Where Your Money Goes</div>
        <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'12px', color:'#9ca3af', marginBottom:'20px' }}>Mom has opinions about every single category</p>
        {pieData.map((d, i) => (
          <CategoryBar key={d.name} name={d.name} value={d.value} total={totalSpend} color={PALETTE[i % PALETTE.length]} rank={i} />
        ))}
      </div>

      {/* 3D Bar chart — Top Merchants */}
      <div style={card}>
        <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'#E8341A', marginBottom:'4px' }}>Top Merchants</div>
        <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'12px', color:'#9ca3af', marginBottom:'20px' }}>Mom knows exactly where you've been</p>
        <Chart3D data={merchantData} />
      </div>

      {/* Savings scorecard */}
      <div style={{ ...card, background:'#fff7ed', border:'1px solid #fed7aa' }}>
        <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'10px', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'#92400e', marginBottom:'4px' }}>Mom's Savings Scorecard</div>
        <p style={{ fontFamily:"'Fraunces',serif", fontStyle:'italic', fontSize:'13px', color:'#b45309', marginBottom:'16px' }}>"Here's exactly where you're leaving money on the table, sweetheart."</p>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'12px' }}>
          {[
            { icon:'🍔', label:'Food & Delivery', potential:`$${Math.round(foodSpend * 0.3)}/mo` },
            { icon:'🎬', label:'Subscriptions',   potential:`$${Math.round(entSpend  * 0.4)}/mo` },
            { icon:'🛍️', label:'Shopping',        potential:`$${Math.round(shopSpend * 0.25)}/mo` },
          ].map(({ icon, label, potential }) => (
            <div key={label} style={{ background:'white', border:'1px solid #fed7aa', borderRadius:'14px', padding:'16px', textAlign:'center', boxShadow:'0 2px 8px rgba(0,0,0,0.04)' }}>
              <div style={{ fontSize:'1.6rem', marginBottom:'8px' }}>{icon}</div>
              <div style={{ fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:'1.6rem', color:'#E8341A', lineHeight:1 }}>{potential}</div>
              <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'0.7rem', color:'#9ca3af', textTransform:'uppercase', letterSpacing:'0.08em', marginTop:'4px' }}>{label}</div>
            </div>
          ))}
        </div>
        <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'11px', color:'#b45309', marginTop:'14px', textAlign:'center' }}>
          Estimated monthly savings if you followed Mom's advice
        </p>
      </div>
    </div>
  );
}
