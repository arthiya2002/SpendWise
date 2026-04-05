# 💸 SpendWise — Mom's Financial Advisor

> *"Spending advice from the one person who's always right."*

SpendWise is a personal finance app that connects to your real bank, analyzes your spending habits, compares prices across stores, and gives you Mom-style financial advice — warm, honest, and always right.

---

## 📱 What It Does

| Feature | Description |
|---------|-------------|
| 🏦 **Bank Connect** | Links to your real bank via Plaid (read-only, secure) |
| 👩 **Spending Persona** | AI analyzes 90 days of transactions and assigns your spending type |
| 🔍 **Transaction Review** | Every purchase reviewed with verdict + price comparison |
| 📈 **Dashboard** | Spending trends, category breakdown, 3D merchant chart |
| 💰 **Budget Tracker** | Rocket Money-style budget bars + subscription audit |
| 🏷️ **Price Compare** | BuyHatke-style — find cheapest store for any item |
| 💬 **Ask Mom** | Chat with an AI mom for personalized financial advice |
| 📧 **Receipt Scanner** | Gmail OAuth to analyze Amazon & Costco receipts |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### Step 1 — Extract & Install

```bash
# Extract the archive
tar -xzf spendwise-v4.tar.gz
cd spendshame

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### Step 2 — Configure Environment Variables

```bash
cd server
cp .env.example .env
```

Open `server/.env` and fill in your keys:

```env
# Plaid — get free at dashboard.plaid.com
PLAID_CLIENT_ID=your_plaid_client_id
PLAID_SECRET=your_plaid_sandbox_secret
PLAID_ENV=sandbox

# Anthropic — get at console.anthropic.com
ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxx

# Google Gmail (optional — for receipt scanning)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3001/auth/google/callback

# Server config
PORT=3001
CLIENT_URL=http://localhost:5173
DEMO_MODE=false
```

```bash
cd ../client
cp .env.example .env
# No changes needed for local dev
```

### Step 3 — Run Both Servers

Open **two terminals**:

```bash
# Terminal 1 — Backend (port 3001)
cd server
npm run dev

# Terminal 2 — Frontend (port 5173)
cd client
npm run dev
```

### Step 4 — Open the App

Go to **http://localhost:5173**

---

## 🎮 Demo Mode (No Bank Needed)

Click **"Try Demo Mode"** on the landing page. Uses pre-loaded realistic transactions — full AI analysis, price comparisons, charts, and budget tracker all work without a real bank account.

**For Plaid Sandbox on stage:**
- Bank: **First Platypus Bank**
- Username: `user_good`
- Password: `pass_good`

---

## 🔑 Getting Your API Keys

### Anthropic (Required)
1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Sign up → **API Keys** → **Create Key**
3. Copy the key (starts with `sk-ant-api03-...`)
4. Model used: `claude-sonnet-4-5`

### Plaid (Required for real bank data)
1. Go to [dashboard.plaid.com](https://dashboard.plaid.com)
2. Create a free account
3. Go to **Team Settings → Keys**
4. Copy **Client ID** and **Sandbox Secret**
5. Sandbox is free, instant, no approval needed

### Google Gmail (Optional — receipt scanner)
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a project → Enable **Gmail API**
3. **APIs & Services → Credentials → Create OAuth Client ID**
4. Application type: **Web application**
5. Add redirect URI: `http://localhost:3001/auth/google/callback`
6. Copy Client ID and Client Secret
7. Go to **OAuth consent screen → Test users** → add your Gmail

---

## 🏗️ Project Structure

```
spendshame/
├── server/
│   ├── index.js              ← Express API (Plaid + AI + Gmail + Price Engine)
│   ├── package.json
│   └── .env.example
│
└── client/
    ├── index.html            ← Fraunces + Plus Jakarta Sans fonts
    ├── src/
    │   ├── App.jsx           ← Stage-based router
    │   ├── index.css         ← Light gradient theme + animations
    │   ├── context/
    │   │   └── AppContext.jsx
    │   ├── pages/
    │   │   ├── LandingPage.jsx         ← Mom avatar + typewriter taglines
    │   │   ├── ConnectPage.jsx         ← Plaid Link + Demo Mode
    │   │   ├── VillainRevealPage.jsx   ← Animated spending persona reveal
    │   │   └── DashboardPage.jsx       ← 7-tab dashboard shell
    │   ├── components/
    │   │   ├── VillainCard.jsx         ← Spending persona + action plan
    │   │   ├── RoastFeed.jsx           ← Transaction review + price tips
    │   │   ├── SpendCharts.jsx         ← Area chart + 3D bar chart
    │   │   ├── BudgetTracker.jsx       ← Rocket Money-style budget tracker
    │   │   ├── PriceCompare.jsx        ← BuyHatke-style price comparison
    │   │   ├── VillainChat.jsx         ← Mom AI chat
    │   │   ├── GmailReceipts.jsx       ← Amazon/Costco receipt analyzer
    │   │   └── ShareCard.jsx           ← Exportable summary card
    │   └── utils/
    │       └── api.js                  ← All API calls
    └── package.json
```

---

## 🖥️ Dashboard Tabs

| Tab | What it does |
|-----|-------------|
| 📊 **My Persona** | Spending type, savings opportunity score, Mom's action plan |
| 🔍 **Review** | Every transaction: Good Spend / Optional / Worth Reviewing + price alternatives |
| 📈 **Dashboard** | Daily trend, category bars, 3D merchant chart, savings scorecard |
| 💰 **Budget** | Monthly budget vs actual, subscription audit, Mom's top 3 actions |
| 🏷️ **Price Compare** | Type any item → ranked price comparison across Costco, Walmart, Target, Amazon, Jewel |
| 💬 **Ask Mom** | Chat for financial advice — Mom Says mode or Action Plan mode |
| 📧 **Receipts** | Connect Gmail → analyze Amazon & Costco orders item by item |

---

## 🎨 Design System

- **Fonts:** Fraunces (serif, display) + Plus Jakarta Sans (body)
- **Background:** Soft gradient — warm peach → lavender → mint, fixed attachment
- **Cards:** Frosted glass with `backdrop-filter: blur`
- **Accent:** `#E8341A` orange-red
- **Orbs:** Three floating gradient blobs that drift slowly for depth
- **Mom's color:** Warm peach `#fff7ed` / `#fed7aa` for her cards and speech bubbles

---

## 🔧 Troubleshooting

| Error | Fix |
|-------|-----|
| `401 invalid x-api-key` | Check `ANTHROPIC_API_KEY` in `server/.env` — no quotes, no spaces around `=` |
| `Failed to generate villain` | Wrong model name — must be `claude-sonnet-4-5` |
| `User not found` | Server restarted — click Demo Mode or reconnect bank |
| Plaid link token fails | Check `PLAID_CLIENT_ID` and `PLAID_SECRET` are correct |
| CORS error | Ensure `CLIENT_URL=http://localhost:5173` in server `.env` |
| Port already in use | Run `npx kill-port 3001` then restart server |
| Gmail not connecting | Add your email as a test user in Google Cloud OAuth consent screen |

---

## 🗺️ Roadmap

- [ ] Persistent storage (PostgreSQL / SQLite)
- [ ] Push notifications for over-budget alerts
- [ ] Weekly Mom's report email
- [ ] Live price API integration (Kroger API, Walmart API)
- [ ] Multi-user / family mode
- [ ] Mobile app (React Native)
- [ ] Export to CSV / PDF

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Bank Data | Plaid API (Sandbox/Production) |
| AI Engine | Anthropic API (`claude-sonnet-4-5`) |
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS + inline styles |
| Charts | Recharts + custom SVG 3D bars |
| Animation | CSS keyframes |
| Card Export | html2canvas |
| Backend | Node.js + Express |
| Email | Gmail API (Google OAuth 2.0) |

---

*"I raised you better than this credit card statement."* 👩
