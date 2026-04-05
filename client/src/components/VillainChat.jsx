import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';

const QUICK_PROMPTS = [
  'What am I spending too much on?',
  'Where can I find this cheaper?',
  'Give me a savings plan, Mom',
  'How much could I save monthly?',
  'Which subscriptions should I cancel?',
  'What would you do differently?',
];

export default function VillainChat() {
  const { villain, stats } = useApp();
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: `Sit down, honey. I've looked through your transactions and we need to talk. I'm not angry — I'm just going to help you. Ask me anything.`,
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('roast');
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages]);

  const sendMessage = async (text) => {
    const userMsg = text || input.trim();
    if (!userMsg || loading) return;
    const history = messages.map(m => ({ role:m.role, content:m.content }));
    setMessages(prev => [...prev, { role:'user', content:userMsg }]);
    setInput('');
    setLoading(true);
    try {
      const { reply } = await api.chat(userMsg, villain, stats, history);
      setMessages(prev => [...prev, { role:'assistant', content:reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role:'assistant', content:'Technical difficulty, sweetheart. Try again. (' + err.message + ')' }]);
    } finally { setLoading(false); }
  };

  const handleKeyDown = (e) => { if (e.key==='Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'calc(100vh - 120px)', maxWidth:'680px', margin:'0 auto' }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 20px', borderBottom:'1px solid #e5e7eb', flexShrink:0, background:'rgba(255,255,255,0.8)', backdropFilter:'blur(12px)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
          <div style={{ width:'44px', height:'44px', borderRadius:'50%', background:'linear-gradient(135deg,#fde8d8,#f9c5a0)', border:'2px solid #fed7aa', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.4rem', flexShrink:0 }}>
            👩
          </div>
          <div>
            <div style={{ fontFamily:"'Fraunces',serif", fontWeight:700, fontSize:'15px', color:'#111827' }}>Mom's Financial Advice</div>
            <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'11px', color:'#22c55e', display:'flex', alignItems:'center', gap:'5px' }}>
              <div style={{ width:'6px', height:'6px', borderRadius:'50%', background:'#22c55e', animation:'pulse 2s infinite' }}/>
              Online · Always right
            </div>
          </div>
        </div>
        <div style={{ display:'flex', border:'1px solid #e5e7eb', borderRadius:'8px', overflow:'hidden' }}>
          <button onClick={() => setMode('roast')} style={{ fontSize:'11px', padding:'6px 12px', fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer', border:'none', background: mode==='roast' ? '#E8341A' : 'white', color: mode==='roast' ? 'white' : '#9ca3af', transition:'all 0.15s' }}>
            💬 Mom Says
          </button>
          <button onClick={() => setMode('redemption')} style={{ fontSize:'11px', padding:'6px 12px', fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer', border:'none', borderLeft:'1px solid #e5e7eb', background: mode==='redemption' ? '#15803d' : 'white', color: mode==='redemption' ? 'white' : '#9ca3af', transition:'all 0.15s' }}>
            📋 Action Plan
          </button>
        </div>
      </div>

      {/* Action plan banner */}
      {mode === 'redemption' && (
        <div style={{ margin:'10px 20px 0', background:'linear-gradient(135deg,#fff7ed,#fef3c7)', border:'1.5px solid #f97316', borderRadius:'10px', padding:'10px 14px', flexShrink:0 }}>
          <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'12px', color:'#92400e', margin:0 }}>
            <strong>Action Plan Mode:</strong> Mom will give you a specific, numbered savings plan using your real spending data.
          </p>
        </div>
      )}

      {/* Quick prompts */}
      <div style={{ padding:'10px 20px 8px', display:'flex', gap:'8px', overflowX:'auto', flexShrink:0 }}>
        {QUICK_PROMPTS.map(p => (
          <button key={p} onClick={() => sendMessage(p)} disabled={loading} style={{ flexShrink:0, fontSize:'11px', fontFamily:"'Plus Jakarta Sans',sans-serif", border:'1px solid #e5e7eb', color:'#6b7280', background:'white', borderRadius:'99px', padding:'5px 12px', cursor:'pointer', whiteSpace:'nowrap', transition:'all 0.15s', opacity:loading?0.4:1 }}>
            {p}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div style={{ flex:1, overflowY:'auto', padding:'12px 20px', display:'flex', flexDirection:'column', gap:'12px' }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display:'flex', gap:'10px', justifyContent: msg.role==='user' ? 'flex-end' : 'flex-start', alignItems:'flex-start' }}>
            {msg.role === 'assistant' && (
              <div style={{ width:'32px', height:'32px', borderRadius:'50%', background:'linear-gradient(135deg,#fde8d8,#f9c5a0)', border:'1.5px solid #fed7aa', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1rem', flexShrink:0, marginTop:'2px' }}>👩</div>
            )}
            <div style={{
              maxWidth:'78%', padding:'12px 16px', borderRadius: msg.role==='user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
              fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'13px', lineHeight:1.65,
              background: msg.role==='user' ? '#fff7ed' : mode==='redemption' ? 'linear-gradient(135deg,#fff7ed,#fef3c7)' : 'white',
              border: msg.role==='user' ? '1px solid #fed7aa' : mode==='redemption' ? '1.5px solid #f97316' : '1px solid #e5e7eb',
              color: msg.role==='user' ? '#92400e' : mode==='redemption' ? '#78350f' : '#374151',
              fontStyle: msg.role==='assistant' ? 'italic' : 'normal',
              boxShadow:'0 2px 8px rgba(0,0,0,0.04)',
            }}>
              {msg.content}
            </div>
            {msg.role === 'user' && (
              <div style={{ width:'32px', height:'32px', borderRadius:'50%', background:'#f3f4f6', border:'1.5px solid #e5e7eb', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1rem', flexShrink:0, marginTop:'2px' }}>🙂</div>
            )}
          </div>
        ))}

        {loading && (
          <div style={{ display:'flex', gap:'10px', alignItems:'flex-start' }}>
            <div style={{ width:'32px', height:'32px', borderRadius:'50%', background:'linear-gradient(135deg,#fde8d8,#f9c5a0)', border:'1.5px solid #fed7aa', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1rem', flexShrink:0 }}>👩</div>
            <div style={{ background:'white', border:'1px solid #e5e7eb', borderRadius:'16px 16px 16px 4px', padding:'14px 18px', display:'flex', alignItems:'center', gap:'6px', boxShadow:'0 2px 8px rgba(0,0,0,0.04)' }}>
              {[0,1,2].map(i => <div key={i} style={{ width:'6px', height:'6px', borderRadius:'50%', background:'#E8341A', opacity:0.6, animation:'bounce 0.8s infinite', animationDelay:`${i*150}ms` }}/>)}
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      {/* Input */}
      <div style={{ padding:'12px 20px', borderTop:'1px solid #e5e7eb', flexShrink:0, background:'rgba(255,255,255,0.9)', backdropFilter:'blur(12px)' }}>
        <div style={{ display:'flex', gap:'8px' }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={mode === 'roast' ? "Ask Mom anything..." : "Ask for Mom's action plan..."}
            disabled={loading}
            style={{ flex:1, background:'white', border:'1.5px solid #e5e7eb', borderRadius:'10px', color:'#111827', fontSize:'13px', padding:'10px 14px', outline:'none', fontFamily:"'Plus Jakarta Sans',sans-serif", transition:'border-color 0.15s', opacity:loading?0.6:1 }}
            onFocus={e => e.target.style.borderColor='#E8341A'}
            onBlur={e => e.target.style.borderColor='#e5e7eb'}
          />
          <button onClick={() => sendMessage()} disabled={loading || !input.trim()} className="btn-primary" style={{ padding:'10px 18px', fontSize:'16px', opacity:(loading||!input.trim())?0.4:1 }}>→</button>
        </div>
        <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'11px', color:'#9ca3af', marginTop:'6px' }}>Press Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
