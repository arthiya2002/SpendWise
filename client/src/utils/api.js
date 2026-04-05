const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || err.details || 'Request failed');
  }
  return res.json();
}

async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(res.statusText);
  return res.json();
}

export const api = {
  health: () => get('/health'),

  // Plaid
  createLinkToken: () => post('/api/plaid/create_link_token', {}),
  exchangeToken: (public_token) => post('/api/plaid/exchange_token', { public_token }),
  getTransactions: (user_id, demo_mode = false) =>
    post('/api/plaid/transactions', { user_id, demo_mode }),

  // AI
  generateVillain: (transactions) => post('/api/ai/generate_villain', { transactions }),
  roastTransactions: (transactions, villain_name) =>
    post('/api/ai/roast_transactions', { transactions, villain_name }),
  chat: (message, villain, stats, history) =>
    post('/api/ai/chat', { message, villain, stats, history }),
  analyzeReceipt: (receipt_text, merchant) =>
    post('/api/ai/analyze_receipt', { receipt_text, merchant }),

  // Price comparison
  comparePrice: (query, transactions) =>
    post('/api/price/compare', { query, transactions }),

  // Budget analysis (Rocket Money style)
  analyzeBudget: (transactions) =>
    post('/api/budget/analyze', { transactions }),
};
