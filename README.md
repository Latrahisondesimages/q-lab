# Q-Lab

![Next.js](https://img.shields.io/badge/Next.js-16.1-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-10B981?style=flat-square&logo=vercel&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)

**Modular market & quantitative research workspace** built with **Next.js 16** and **React 19**—combining a 12-column drag-and-drop widget grid, live **Alpaca** & **Yahoo Finance** feeds, **TradingView** embedded charts/screeners, portfolio & risk tracking, and **server-side OpenRouter AI financial analysis**.

Live deployment: **[q-lab-six.vercel.app](https://q-lab-six.vercel.app)**

---

## Architecture

```mermaid
flowchart LR
    subgraph UI["12-Column Widget Grid (react-grid-layout)"]
        Core["Core: Chart · Technical · Portfolio · Search · News"]
        Tools["Analysis & Tools: AI Analysis · PnL · Risk · Alerts · Screener"]
    end

    subgraph Hooks["Client State & Data Hooks"]
        H1["useWidgetLayout / usePortfolio"]
        H2["useAlpaca / useYahoo / useSearch"]
        H3["useAI"]
    end

    subgraph API["Next.js App Router API Routes"]
        AI["/api/ai<br/>Server-side OpenRouter Proxy"]
        Yahoo["/api/yahoo<br/>Yahoo Finance v8 Proxy"]
    end

    Core --> Hooks
    Tools --> Hooks
    H2 --> Yahoo
    H3 --> AI
    Core -.-> TV["TradingView Embeds"]
    H2 -.-> Alpaca["Alpaca Markets API"]
```

---

## Widget Catalog (10 Widgets)

| Widget | Category | Size (Cols) | Purpose |
| :--- | :--- | :---: | :--- |
| **Chart** | Core | 6 | Real-time TradingView advanced chart |
| **Technical** | Core | 3 | Buy/sell technical indicator summary |
| **Portfolio** | Core | 3 | Holdings & allocation tracker |
| **Search** | Core | 3 | Equity ticker search & quick lookup |
| **News** | Core | 6 | Symbol-linked market news timeline |
| **Alerts** | Tools | 3 | Price movement threshold alerts |
| **Screener** | Tools | 12 | Full-width multi-factor market screener |
| **PnL** | Analysis | 3 | Daily profit-and-loss breakdown |
| **Risk** | Analysis | 3 | Portfolio risk metrics overview |
| **AI Analysis** | Analysis | 6 | LLM-powered financial statement analysis via `/api/ai` |

---

## Environment Variables

Copy `.env.example` to `.env.local` and configure only the feeds you need:

| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `OPENROUTER_KEY` | Server-only | API key used exclusively by `app/api/ai/route.js` (never exposed to browser) |
| `NEXT_PUBLIC_ALPACA_KEY` | Client | Optional Alpaca Market Data API key for live quotes/bars |
| `NEXT_PUBLIC_ALPACA_SECRET` | Client | Optional Alpaca Market Data API secret |

---

## Quickstart

```bash
npm install
cp .env.example .env.local
npm run dev
# Open http://localhost:3000
```

## License

MIT © 2026 Latrahisondesimages
