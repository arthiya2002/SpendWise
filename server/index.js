require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PlaidApi, PlaidEnvironments, Configuration, Products, CountryCode } = require('plaid');
const Anthropic = require('@anthropic-ai/sdk');
const { google } = require('googleapis');

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));

// ─── Plaid Setup ────────────────────────────────────────────────────────────
const plaidConfig = new Configuration({
  basePath: PlaidEnvironments[process.env.PLAID_ENV || 'sandbox'],
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
      'PLAID-SECRET': process.env.PLAID_SECRET,
    },
  },
});
const plaidClient = new PlaidApi(plaidConfig);

// ─── Anthropic Setup ─────────────────────────────────────────────────────────
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ─── In-memory store (replace with DB in production) ─────────────────────────
const tokenStore = {};

// ─── MOCK DATA for Sandbox / Demo ────────────────────────────────────────────
const MOCK_TRANSACTIONS = [
  { transaction_id: 't1', merchant_name: 'Starbucks', amount: 7.45, date: '2024-03-15', personal_finance_category: { primary: 'FOOD_AND_DRINK' } },
  { transaction_id: 't2', merchant_name: 'Starbucks', amount: 6.90, date: '2024-03-14', personal_finance_category: { primary: 'FOOD_AND_DRINK' } },
  { transaction_id: 't3', merchant_name: 'Starbucks', amount: 8.20, date: '2024-03-12', personal_finance_category: { primary: 'FOOD_AND_DRINK' } },
  { transaction_id: 't4', merchant_name: 'Amazon', amount: 47.99, date: '2024-03-11', personal_finance_category: { primary: 'GENERAL_MERCHANDISE' } },
  { transaction_id: 't5', merchant_name: 'Amazon', amount: 23.50, date: '2024-03-10', personal_finance_category: { primary: 'GENERAL_MERCHANDISE' } },
  { transaction_id: 't6', merchant_name: 'Amazon', amount: 89.99, date: '2024-03-08', personal_finance_category: { primary: 'GENERAL_MERCHANDISE' } },
  { transaction_id: 't7', merchant_name: 'Netflix', amount: 15.99, date: '2024-03-01', personal_finance_category: { primary: 'ENTERTAINMENT' } },
  { transaction_id: 't8', merchant_name: 'Spotify', amount: 9.99, date: '2024-03-01', personal_finance_category: { primary: 'ENTERTAINMENT' } },
  { transaction_id: 't9', merchant_name: 'Hulu', amount: 17.99, date: '2024-03-01', personal_finance_category: { primary: 'ENTERTAINMENT' } },
  { transaction_id: 't10', merchant_name: 'Disney+', amount: 13.99, date: '2024-03-01', personal_finance_category: { primary: 'ENTERTAINMENT' } },
  { transaction_id: 't11', merchant_name: 'Apple TV+', amount: 9.99, date: '2024-03-01', personal_finance_category: { primary: 'ENTERTAINMENT' } },
  { transaction_id: 't12', merchant_name: 'Uber Eats', amount: 34.20, date: '2024-03-13', personal_finance_category: { primary: 'FOOD_AND_DRINK' } },
  { transaction_id: 't13', merchant_name: 'Uber Eats', amount: 28.50, date: '2024-03-09', personal_finance_category: { primary: 'FOOD_AND_DRINK' } },
  { transaction_id: 't14', merchant_name: 'DoorDash', amount: 42.10, date: '2024-03-07', personal_finance_category: { primary: 'FOOD_AND_DRINK' } },
  { transaction_id: 't15', merchant_name: 'Taco Bell', amount: 18.40, date: '2024-03-06', personal_finance_category: { primary: 'FOOD_AND_DRINK' } },
  { transaction_id: 't16', merchant_name: 'Target', amount: 127.40, date: '2024-03-05', personal_finance_category: { primary: 'GENERAL_MERCHANDISE' } },
  { transaction_id: 't17', merchant_name: 'Costco', amount: 234.80, date: '2024-03-03', personal_finance_category: { primary: 'GENERAL_MERCHANDISE' } },
  { transaction_id: 't18', merchant_name: 'Nike', amount: 189.00, date: '2024-03-02', personal_finance_category: { primary: 'APPAREL_AND_ACCESSORIES' } },
  { transaction_id: 't19', merchant_name: 'Apple Store', amount: 299.00, date: '2024-02-28', personal_finance_category: { primary: 'GENERAL_MERCHANDISE' } },
  { transaction_id: 't20', merchant_name: 'Lyft', amount: 24.50, date: '2024-03-14', personal_finance_category: { primary: 'TRANSPORTATION' } },
];

// ─── Villain Archetypes ───────────────────────────────────────────────────────
const VILLAIN_ARCHETYPES = {
  LATTE_PHANTOM: {
    emoji: '☕',
    name: 'The Latte Phantom',
    color: '#8B4513',
    tagline: 'Haunts every coffee shop in a 5-mile radius',
    weakness: 'A French press. Which you already own. Unused.',
  },
  IMPULSE_KING: {
    emoji: '👑',
    name: 'The Impulse King',
    color: '#C0392B',
    tagline: '2am purchase champion. No regrets. All regrets.',
    weakness: 'A 24-hour waiting period on any purchase over $30.',
  },
  SUBSCRIPTION_HOARDER: {
    emoji: '📱',
    name: 'The Subscription Hoarder',
    color: '#8E44AD',
    tagline: 'Pays for 9 streaming services. Uses 1.5 of them.',
    weakness: 'Log in and count. Just count.',
  },
  DELIVERY_PHANTOM: {
    emoji: '🛵',
    name: 'The Delivery Phantom',
    color: '#E67E22',
    tagline: 'Has a stove. Considers it decorative furniture.',
    weakness: 'Grocery shopping on Sunday. Allegedly.',
  },
  AMAZON_OVERLORD: {
    emoji: '📦',
    name: 'The Amazon Overlord',
    color: '#FF9900',
    tagline: 'Prime membership paying for itself. In boxes. Unopened.',
    weakness: 'A 30-day "do I need this?" list.',
  },
};

// ─── Plaid Endpoints ──────────────────────────────────────────────────────────

// Create link token
app.post('/api/plaid/create_link_token', async (req, res) => {
  try {
    const response = await plaidClient.linkTokenCreate({
      user: { client_user_id: 'user-spendshame-' + Date.now() },
      client_name: 'SpendShame',
      products: [Products.Transactions],
      country_codes: [CountryCode.Us],
      language: 'en',
    });
    res.json({ link_token: response.data.link_token });
  } catch (err) {
    console.error('Plaid link token error:', err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to create link token', details: err.message });
  }
});

// Exchange public token
app.post('/api/plaid/exchange_token', async (req, res) => {
  try {
    const { public_token } = req.body;
    const response = await plaidClient.itemPublicTokenExchange({ public_token });
    const access_token = response.data.access_token;
    const item_id = response.data.item_id;
    const user_id = 'user_' + Date.now();
    tokenStore[user_id] = { access_token, item_id };
    res.json({ user_id, success: true });
  } catch (err) {
    console.error('Plaid exchange error:', err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to exchange token', details: err.message });
  }
});

// Get transactions
app.post('/api/plaid/transactions', async (req, res) => {
  try {
    const { user_id, demo_mode } = req.body;

    if (demo_mode || process.env.DEMO_MODE === 'true') {
      return res.json({ transactions: MOCK_TRANSACTIONS, demo: true });
    }

    const stored = tokenStore[user_id];
    if (!stored) return res.status(404).json({ error: 'User not found' });

    const endDate = new Date().toISOString().split('T')[0];
    const startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const response = await plaidClient.transactionsGet({
      access_token: stored.access_token,
      start_date: startDate,
      end_date: endDate,
      options: { count: 250 },
    });

    res.json({ transactions: response.data.transactions });
  } catch (err) {
    console.error('Plaid transactions error:', err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to get transactions', details: err.message });
  }
});

// ─── Claude AI Endpoints ──────────────────────────────────────────────────────

// Generate villain persona
app.post('/api/ai/generate_villain', async (req, res) => {
  try {
    const { transactions } = req.body;

    // Analyze spending patterns
    const categoryTotals = {};
    const merchantCounts = {};
    transactions.forEach(t => {
      const cat = t.personal_finance_category?.primary || 'OTHER';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + t.amount;
      const m = t.merchant_name || t.name || 'Unknown';
      merchantCounts[m] = (merchantCounts[m] || 0) + 1;
    });

    const topCategories = Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([k, v]) => `${k}: $${v.toFixed(2)}`);

    const topMerchants = Object.entries(merchantCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([k, v]) => `${k} (${v}x)`);

    const totalSpend = transactions.reduce((s, t) => s + t.amount, 0);
    const transactionSummary = transactions.slice(0, 20).map(t =>
      `${t.merchant_name || t.name}: $${t.amount} on ${t.date}`
    ).join('\n');

    const prompt = `You are a loving but brutally honest mom analyzing your child's spending. You're warm and caring but you don't sugarcoat things. You notice everything, you remember everything, and you're always right. You're not mean — you're a mom. There's a difference.

TRANSACTION DATA:
Total spend: $${totalSpend.toFixed(2)}
Top categories: ${topCategories.join(', ')}
Most visited merchants: ${topMerchants.join(', ')}
Recent transactions:
${transactionSummary}

Generate a spending persona as JSON with this EXACT structure:
{
  "villain_type": "one of: LATTE_PHANTOM, IMPULSE_KING, SUBSCRIPTION_HOARDER, DELIVERY_PHANTOM, AMAZON_OVERLORD",
  "custom_name": "a mom-style nickname for their habit e.g. 'The Late Night Snacker' or 'My Little Subscription Collector'",
  "hp": number between 60 and 100,
  "origin_story": "2-sentence mom-style story about how this habit started — loving but a little exasperated. Reference real merchants.",
  "signature_taunt": "1 classic mom observation about their spending — the kind of thing mom says at dinner that makes everyone go quiet. Use real numbers and merchants.",
  "worst_stat": "their biggest spending opportunity — framed the way mom would: disappointed but still loves you. Real numbers.",
  "redemption_tip": "one specific mom-approved tip with real numbers — practical, no nonsense, slightly smug because she was right all along",
  "power_level": "number 1-10 representing how many gray hairs this spending has given mom",
  "special_attack": "a mom-style name for their habit e.g. 'The 2am Amazon Spiral' or 'The Sunday Delivery Guilt'"
}

Be specific with real merchant names and amounts. Sound like a real mom — warm, direct, a little exasperated, always right. Not vulgar. Return ONLY valid JSON.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = message.content[0].text.replace(/```json|```/g, '').trim();
    const villain = JSON.parse(raw);
    const archetype = VILLAIN_ARCHETYPES[villain.villain_type] || VILLAIN_ARCHETYPES.IMPULSE_KING;

    res.json({
      villain: { ...villain, ...archetype },
      stats: { totalSpend, topCategories, topMerchants, categoryTotals },
    });
  } catch (err) {
    console.error('Claude villain error:', err);
    res.status(500).json({ error: 'Failed to generate villain', details: err.message });
  }
});

// Generate transaction roasts
app.post('/api/ai/roast_transactions', async (req, res) => {
  try {
    const { transactions, villain_name } = req.body;
    const toRoast = transactions.slice(0, 10);

    const prompt = `You are a loving but honest mom reviewing your child's recent purchases. You notice everything. You remember everything. You're not cruel — you're a mom. You say what needs to be said, you find better deals because you always do, and you end with something encouraging because you love them.

Transactions to review:
${toRoast.map((t, i) => `${i + 1}. ${t.merchant_name || t.name}: $${t.amount} on ${t.date}`).join('\n')}

For each transaction think carefully:
- Is there somewhere cheaper? (Costco vs Walmart vs Amazon vs store brand)
- Is this something mom would raise an eyebrow at?
- Is this actually a sensible purchase mom would approve of?

Generate a JSON array, one per transaction:
[
  {
    "transaction_id": "transaction id",
    "roast": "a mom-style one-liner — warm but direct. Could be approving ('Good choice, that's where I shop too') or gently questioning ('Honey, again?'). Never vulgar.",
    "verdict": "UNNECESSARY | REVIEW | LOOKS GOOD",
    "alternative": "a SPECIFIC price comparison the way mom would give it — 'Costco sells eggs for $0.18 each, not $0.35. I've been telling you.' or 'Amazon Subscribe & Save gets you 15% off. Set it up.' or null if it's already a good deal",
    "savings_per_month": "estimated monthly saving if they switch, as a number, or null"
  }
]

Sound like a real mom — loving, a little exasperated, always right, never mean. Be specific with real store names and prices. Return ONLY valid JSON array.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = message.content[0].text.replace(/```json|```/g, '').trim();
    const roasts = JSON.parse(raw);
    res.json({ roasts });
  } catch (err) {
    console.error('Roast error:', err);
    res.status(500).json({ error: 'Failed to roast transactions', details: err.message });
  }
});

// Villain chat (redemption mode)
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message, villain, stats, history } = req.body;

    const systemPrompt = `You are a loving but honest mom giving financial advice to your child. You're warm, you care deeply, but you don't sugarcoat things and you're always right (and you know it). 
The user's spending overview: ${JSON.stringify(stats?.topCategories || [])}.
Total spend analyzed: $${stats?.totalSpend?.toFixed(2) || '???'}.
When giving advice:
- Sound like a real mom — "Honey, listen to me.", "I'm not going to say I told you so, but...", "This is exactly what I was talking about."
- When asked where to buy something cheaper, give SPECIFIC store prices. Example: "Eggs at Costco are $0.18 each. Jewel charges $0.35. That's $10 a month wasted, sweetheart."
- For Chicago area: mention Jewel-Osco, Mariano's, Costco, Walmart, Target, Amazon Fresh
- Give real current US grocery prices when asked. Mom has been shopping for decades.
- For subscriptions: know that Netflix with ads is $6.99, Disney Bundle is $13.99, Spotify is $9.99
- Suggest the Price Compare tab for detailed comparisons
- End with something warm because you love them.
- Keep responses to 3-4 sentences. Direct, loving, slightly exasperated, always practical.
- Never vulgar or mean. Just mom-level honest.`;

    const messages = [
      ...(history || []).map(h => ({ role: h.role, content: h.content })),
      { role: 'user', content: message },
    ];

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 512,
      system: systemPrompt,
      messages,
    });

    res.json({ reply: response.content[0].text });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ error: 'Chat failed', details: err.message });
  }
});

// Analyze Amazon/Costco receipts from Gmail
app.post('/api/ai/analyze_receipt', async (req, res) => {
  try {
    const { receipt_text, merchant } = req.body;

    const prompt = `You are a loving but honest mom reviewing your child's ${merchant} receipt. You know every price at every store. You've been grocery shopping since before they were born. You'll tell them what was a good buy and what made you shake your head — lovingly.

Receipt content:
${receipt_text}

Return JSON:
{
  "total": number,
  "items": [
    {
      "name": "item name",
      "price": number,
      "necessary": boolean,
      "shame_level": 1-5,
      "roast": "a mom-style comment — approving or gently questioning, never mean",
      "cheaper_option": "specific mom-approved alternative with price e.g. 'Costco sells this 2x bigger for the same price, I buy it there every time' or 'The store brand is just as good and $2 cheaper, I've been saying this for years' or null if it's already a good deal"
    }
  ],
  "unnecessary_total": number,
  "verdict": "a mom-style summary — proud of the good choices, gently pointing out the opportunities, ends with love",
  "savings_tip": "mom's single best tip from this receipt — specific store, specific price, delivered with loving exasperation"
}

Sound like a real mom. Use real ballpark prices. Be specific. Return ONLY valid JSON.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = message.content[0].text.replace(/```json|```/g, '').trim();
    res.json(JSON.parse(raw));
  } catch (err) {
    console.error('Receipt analysis error:', err);
    res.status(500).json({ error: 'Failed to analyze receipt', details: err.message });
  }
});

// ─── Gmail OAuth ─────────────────────────────────────────────────────────────
const oAuth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

const GMAIL_SCOPES = ['https://www.googleapis.com/auth/gmail.readonly'];
const gmailTokens = {};

app.get('/auth/google', (req, res) => {
  const url = oAuth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: GMAIL_SCOPES,
    state: req.query.user_id || 'default',
  });
  res.redirect(url);
});

app.get('/auth/google/callback', async (req, res) => {
  try {
    const { code, state } = req.query;
    const { tokens } = await oAuth2Client.getToken(code);
    gmailTokens[state] = tokens;
    res.redirect(`${process.env.CLIENT_URL}?gmail_connected=true&user_id=${state}`);
  } catch (err) {
    res.redirect(`${process.env.CLIENT_URL}?gmail_error=true`);
  }
});

// Fetch Gmail receipts (Amazon, Costco, etc.)
app.post('/api/gmail/receipts', async (req, res) => {
  try {
    const { user_id } = req.body;
    const tokens = gmailTokens[user_id];

    if (!tokens) {
      return res.status(401).json({ error: 'Gmail not connected', auth_url: `/auth/google?user_id=${user_id}` });
    }

    oAuth2Client.setCredentials(tokens);
    const gmail = google.gmail({ version: 'v1', auth: oAuth2Client });

    // Search for Amazon and Costco receipts
    const queries = [
      'from:auto-confirm@amazon.com subject:"Your order"',
      'from:@costco.com subject:"order"',
      'subject:"receipt" from:amazon',
    ];

    const allMessages = [];
    for (const q of queries) {
      try {
        const list = await gmail.users.messages.list({ userId: 'me', q, maxResults: 5 });
        if (list.data.messages) allMessages.push(...list.data.messages);
      } catch (e) { /* continue */ }
    }

    const receipts = [];
    for (const msg of allMessages.slice(0, 10)) {
      try {
        const full = await gmail.users.messages.get({ userId: 'me', id: msg.id, format: 'snippet' });
        receipts.push({
          id: msg.id,
          snippet: full.data.snippet,
          date: new Date(parseInt(full.data.internalDate)).toISOString().split('T')[0],
        });
      } catch (e) { /* skip */ }
    }

    res.json({ receipts });
  } catch (err) {
    console.error('Gmail error:', err);
    res.status(500).json({ error: 'Gmail fetch failed', details: err.message });
  }
});

// ─── Price Comparison Engine ─────────────────────────────────────────────────
// Built-in price database (updated periodically — real-world ballpark prices)
const PRICE_DATABASE = {
  eggs: [
    { store: 'Costco', price: 10.99, unit: '60-pack', per_unit: 0.18, note: 'Kirkland large eggs' },
    { store: 'Walmart', price: 4.98, unit: '18-pack', per_unit: 0.28, note: 'Great Value large eggs' },
    { store: 'Jewel-Osco', price: 5.49, unit: '18-pack', per_unit: 0.31, note: 'Store brand' },
    { store: 'Target', price: 5.79, unit: '18-pack', per_unit: 0.32, note: 'Good & Gather' },
    { store: 'Whole Foods', price: 7.99, unit: '18-pack', per_unit: 0.44, note: 'Organic cage-free' },
    { store: 'Amazon Fresh', price: 5.29, unit: '18-pack', per_unit: 0.29, note: 'Subscribe & Save available' },
  ],
  milk: [
    { store: 'Costco', price: 4.99, unit: 'gallon', per_unit: 4.99, note: 'Kirkland 2%' },
    { store: 'Walmart', price: 3.48, unit: 'gallon', per_unit: 3.48, note: 'Great Value' },
    { store: 'Jewel-Osco', price: 4.29, unit: 'gallon', per_unit: 4.29, note: 'Lucerne' },
    { store: 'Target', price: 3.99, unit: 'gallon', per_unit: 3.99, note: 'Good & Gather' },
    { store: 'Whole Foods', price: 6.49, unit: 'gallon', per_unit: 6.49, note: '365 Organic' },
  ],
  coffee: [
    { store: 'Costco', price: 16.99, unit: '2.5lb bag', per_unit: 0.42, note: 'Kirkland Colombian' },
    { store: 'Walmart', price: 8.98, unit: '1lb bag', per_unit: 0.56, note: 'Folgers Classic' },
    { store: 'Target', price: 9.99, unit: '1lb bag', per_unit: 0.62, note: 'Good & Gather' },
    { store: 'Amazon', price: 14.99, unit: '2lb bag', per_unit: 0.47, note: 'Subscribe & Save 15% off' },
    { store: 'Starbucks (cafe)', price: 6.50, unit: 'per cup', per_unit: 6.50, note: 'vs making at home for ~$0.30/cup' },
  ],
  bread: [
    { store: 'Costco', price: 5.49, unit: '2 loaves', per_unit: 2.75, note: 'Nature\'s Own' },
    { store: 'Walmart', price: 2.98, unit: 'loaf', per_unit: 2.98, note: 'Great Value' },
    { store: 'Jewel-Osco', price: 3.99, unit: 'loaf', per_unit: 3.99, note: 'Wonder Bread' },
    { store: 'Target', price: 3.49, unit: 'loaf', per_unit: 3.49, note: 'Good & Gather' },
  ],
  chicken: [
    { store: 'Costco', price: 3.49, unit: 'per lb', per_unit: 3.49, note: 'Boneless skinless breast' },
    { store: 'Walmart', price: 4.98, unit: 'per lb', per_unit: 4.98, note: 'Fresh boneless breast' },
    { store: 'Jewel-Osco', price: 5.99, unit: 'per lb', per_unit: 5.99, note: 'Boneless breast' },
    { store: 'Target', price: 5.49, unit: 'per lb', per_unit: 5.49, note: 'Good & Gather' },
  ],
  paper_towels: [
    { store: 'Costco', price: 21.99, unit: '12 rolls', per_unit: 1.83, note: 'Kirkland — best value' },
    { store: 'Walmart', price: 9.97, unit: '6 rolls', per_unit: 1.66, note: 'Bounty Select-A-Size' },
    { store: 'Target', price: 11.99, unit: '6 rolls', per_unit: 2.00, note: 'Bounty' },
    { store: 'Amazon', price: 18.99, unit: '8 rolls', per_unit: 2.37, note: 'Subscribe & Save saves 15%' },
  ],
  laundry_detergent: [
    { store: 'Costco', price: 19.99, unit: '200 loads', per_unit: 0.10, note: 'Kirkland Ultra Clean' },
    { store: 'Walmart', price: 11.97, unit: '64 loads', per_unit: 0.19, note: 'Tide Original' },
    { store: 'Target', price: 13.99, unit: '64 loads', per_unit: 0.22, note: 'Tide' },
    { store: 'Amazon', price: 22.99, unit: '105 loads', per_unit: 0.22, note: 'Tide, Subscribe & Save available' },
  ],
  gas: [
    { store: 'Costco Gas', price: 0.10, unit: 'per gallon savings', per_unit: 0.10, note: '~$0.10-0.20 cheaper per gallon vs nearby stations' },
    { store: 'GasBuddy App', price: 0, unit: 'free', per_unit: 0, note: 'Find cheapest gas near you in real time' },
    { store: 'Shell/BP/Mobil', price: 0.05, unit: 'per gallon cashback', per_unit: 0.05, note: 'Use their app for cashback rewards' },
  ],
  streaming: [
    { store: 'Netflix (Standard)', price: 15.49, unit: 'per month', per_unit: 15.49, note: 'Most popular plan' },
    { store: 'Netflix (with ads)', price: 6.99, unit: 'per month', per_unit: 6.99, note: 'Save $8.50/mo with ad plan' },
    { store: 'Disney Bundle', price: 13.99, unit: 'per month', per_unit: 13.99, note: 'Disney+ Hulu + ESPN+ — vs $40+ separately' },
    { store: 'Apple One', price: 19.95, unit: 'per month', per_unit: 19.95, note: 'Apple TV+ Music Arcade iCloud — vs $35+ separately' },
    { store: 'Cancel unused', price: 0, unit: 'instant saving', per_unit: 0, note: 'Average household wastes $32/mo on unused streaming' },
  ],
};

// Fuzzy match product to price database
function findPriceData(query) {
  const q = query.toLowerCase().trim();
  const mappings = {
    eggs: ['egg', 'eggs', 'dozen'],
    milk: ['milk', 'dairy'],
    coffee: ['coffee', 'espresso', 'latte', 'cappuccino', 'starbucks'],
    bread: ['bread', 'loaf', 'toast'],
    chicken: ['chicken', 'poultry', 'breast'],
    paper_towels: ['paper towel', 'bounty', 'paper towels'],
    laundry_detergent: ['detergent', 'laundry', 'tide', 'washing'],
    gas: ['gas', 'fuel', 'gasoline', 'petrol'],
    streaming: ['netflix', 'hulu', 'disney', 'streaming', 'subscription', 'spotify', 'apple tv'],
  };
  for (const [key, terms] of Object.entries(mappings)) {
    if (terms.some(t => q.includes(t))) return { key, data: PRICE_DATABASE[key] };
  }
  return null;
}

// Price comparison endpoint
app.post('/api/price/compare', async (req, res) => {
  try {
    const { query, transactions } = req.body;

    // Try built-in database first
    const localMatch = findPriceData(query);

    // Use Claude to analyze + enhance with real knowledge
    const txSummary = transactions
      ? transactions.slice(0, 30).map(t => `${t.merchant_name}: $${t.amount}`).join(', ')
      : '';

    const prompt = `You are a smart price comparison assistant — like BuyHatke but for groceries and everyday items.

User asked: "${query}"
Their recent merchants: ${txSummary || 'not provided'}

${localMatch ? `Here is our local price database for ${localMatch.key}:
${JSON.stringify(localMatch.data, null, 2)}` : ''}

Return a JSON price comparison:
{
  "item": "clean item name",
  "found_in_database": ${localMatch ? 'true' : 'false'},
  "summary": "1 sentence mom-style verdict on where to buy this",
  "prices": [
    {
      "store": "store name",
      "price": number,
      "unit": "what you get for that price",
      "per_unit": number,
      "per_unit_label": "per egg / per oz / per load etc",
      "is_best": boolean,
      "tip": "short helpful note e.g. 'needs membership' or 'Subscribe & Save saves 15%' or 'store brand equally good'"
    }
  ],
  "best_store": "name of cheapest store",
  "monthly_saving_if_switched": number or null,
  "mom_says": "a mom-style quote about this comparison e.g. 'Costco eggs are 18 cents each. Jewel charges 35. I've been saying this for years.'"
}

Use real, current US prices. Sort prices from cheapest to most expensive. Return ONLY valid JSON.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = message.content[0].text.replace(/```json|```/g, '').trim();
    const result = JSON.parse(raw);

    // Merge with local data if available
    if (localMatch && (!result.prices || result.prices.length < 3)) {
      result.prices = localMatch.data.map(d => ({
        store: d.store,
        price: d.price,
        unit: d.unit,
        per_unit: d.per_unit,
        per_unit_label: 'per unit',
        is_best: false,
        tip: d.note,
      }));
      if (result.prices.length) result.prices[0].is_best = true;
    }

    res.json(result);
  } catch (err) {
    console.error('Price compare error:', err);
    res.status(500).json({ error: 'Price comparison failed', details: err.message });
  }
});

// ─── Budget Tracking (Rocket Money style) ────────────────────────────────────
app.post('/api/budget/analyze', async (req, res) => {
  try {
    const { transactions } = req.body;

    // Calculate spending by category per month
    const monthly = {};
    transactions.forEach(t => {
      const month = t.date?.slice(0, 7) || 'unknown';
      const cat = t.personal_finance_category?.primary || 'OTHER';
      if (!monthly[month]) monthly[month] = {};
      monthly[month][cat] = (monthly[month][cat] || 0) + t.amount;
    });

    // Detect subscriptions (recurring same-amount charges)
    const merchantAmounts = {};
    transactions.forEach(t => {
      const key = `${t.merchant_name}_${t.amount}`;
      merchantAmounts[key] = (merchantAmounts[key] || 0) + 1;
    });
    const subscriptions = Object.entries(merchantAmounts)
      .filter(([, count]) => count >= 2)
      .map(([key]) => {
        const [merchant, amount] = key.split('_');
        return { merchant, amount: parseFloat(amount), frequency: merchantAmounts[key] };
      })
      .sort((a, b) => b.amount - a.amount);

    const totalSpend = transactions.reduce((s, t) => s + t.amount, 0);
    const categoryTotals = {};
    transactions.forEach(t => {
      const cat = t.personal_finance_category?.primary || 'OTHER';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + t.amount;
    });

    const prompt = `You are a financial advisor (with mom energy) analyzing someone's spending patterns like Rocket Money would.

Total spend: $${totalSpend.toFixed(2)} over 90 days
Categories: ${JSON.stringify(categoryTotals)}
Detected subscriptions: ${JSON.stringify(subscriptions.slice(0, 10))}

Return a JSON budget analysis:
{
  "monthly_budget_suggestion": {
    "FOOD_AND_DRINK": number,
    "GENERAL_MERCHANDISE": number,
    "ENTERTAINMENT": number,
    "TRANSPORTATION": number,
    "OTHER": number
  },
  "subscriptions_to_cancel": [
    { "merchant": "name", "amount": number, "reason": "why mom says cancel this" }
  ],
  "subscriptions_to_keep": [
    { "merchant": "name", "amount": number, "reason": "why this one is worth it" }
  ],
  "total_subscription_spend": number,
  "potential_monthly_saving": number,
  "top_3_actions": ["action 1", "action 2", "action 3"],
  "mom_summary": "2-sentence mom-style summary of their financial health — loving but direct"
}

Return ONLY valid JSON.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = message.content[0].text.replace(/```json|```/g, '').trim();
    const analysis = JSON.parse(raw);
    res.json({ ...analysis, subscriptions, monthly, categoryTotals, totalSpend });
  } catch (err) {
    console.error('Budget analyze error:', err);
    res.status(500).json({ error: 'Budget analysis failed', details: err.message });
  }
});

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', version: '2.0.0', demo_mode: process.env.DEMO_MODE }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀 SpendShame server running on port ${PORT}`));
