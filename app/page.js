"use client";
import { useAlpacaRealtime } from "./hooks/useAlpaca";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ComposedChart, ReferenceLine } from "recharts";
import { ArrowUpRight, ArrowDownRight, Minus, AlertTriangle, CheckCircle, Zap, Bell, ChevronDown } from "lucide-react";

/*
 * ═══════════════════════════════════════════════════════════════
 *  macOS 26 Light Tokens (Apple 공식 — 정확한 값)
 *  원칙 3: 색은 정보를 전달할 때만
 * ═══════════════════════════════════════════════════════════════
 */
const C = {
  bg: "#FFFFFF",
  surface: "#F5F5F7",      // Apple secondary bg
  accent: "#0088FF",
  green: "#34C759",
  red: "#FF383C",
  orange: "#FF8D28",
  yellow: "#FFCC00",
  // Label Colors — Light (공식 토큰)
  lp: "#000000D9",          // label-primary 85%
  ls: "#00000080",          // label-secondary 50%
  lt: "#00000040",          // label-tertiary 25%
  lq: "#0000001A",          // label-quaternary 10%
  // Fill Colors — Light
  fp: "#0000001A",
  fs: "#00000014",
  ft: "#0000000D",
  fq: "#00000008",
  // Separator
  sep: "#3C3C434A",
  sepLight: "#00000014",
  // Liquid Glass — Light Regular Medium (공식)
  glass: {
    fill: "#FFFFFFB3",
    fill2: "#FAFAFA",
    shadow: "0 8px 40px #0000001F, 0 0 8px 1px #00000033, -1px -1px 2px #1A1A1A14, 1px 1px 2px #1A1A1A14",
    smallShadow: "0 0 1px 1px #00000012",
  },
  blur: "blur(40px) saturate(180%)",
  font: "'SF Pro Display','SF Pro Text',-apple-system,BlinkMacSystemFont,system-ui,'Helvetica Neue',sans-serif",
  mono: "'SF Mono','Fira Code',ui-monospace,monospace",
};
const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
const R = { sm: 6, md: 8, lg: 12, xl: 16, pill: 9999 };

/*
 * ═══════════════════════════════════════════════════════════════
 *  Real-time Market Simulator
 *  원칙 6: 현실적 범위의 데이터만
 * ═══════════════════════════════════════════════════════════════
 */
const SYMBOLS = {
  QQQ:  { base: 512.40, vol: 0.8,  drift: 0.002 },
  NVDA: { base: 137.85, vol: 1.2,  drift: 0.005 },
  AAPL: { base: 232.47, vol: 0.5,  drift: 0.001 },
  MSFT: { base: 448.92, vol: 0.6,  drift: 0.002 },
  GOOGL:{ base: 181.30, vol: 0.7,  drift: 0.003 },
  META: { base: 625.15, vol: 1.0,  drift: 0.004 },
  AMZN: { base: 213.60, vol: 0.65, drift: 0.002 },
  AVGO: { base: 228.40, vol: 0.9,  drift: 0.003 },
};

function useRealtimePrice(sym, intervalMs = 1000, basePrice) {
  const [history, setHistory] = useState(() => {
    const cfg = SYMBOLS[sym];
    let p = (basePrice || cfg.base) - cfg.vol * 30;
    return Array.from({ length: 60 }, (_, i) => {
      p += cfg.drift + (Math.random() - 0.48) * cfg.vol;
      return { t: i, p: Math.round(p * 100) / 100, v: Math.floor(Math.random() * 500000 + 100000) };
    });
  });

  useEffect(() => {
    const cfg = SYMBOLS[sym];
    const iv = setInterval(() => {
      setHistory(prev => {
        const last = prev[prev.length - 1].p;
        const next = Math.round((last + cfg.drift + (Math.random() - 0.48) * cfg.vol) * 100) / 100;
        const vol = Math.floor(Math.random() * 500000 + 100000);
        const arr = [...prev.slice(-119), { t: prev[prev.length - 1].t + 1, p: next, v: vol }];
        return arr;
      });
    }, intervalMs);
    return () => clearInterval(iv);
  }, [sym, intervalMs]);

  return history;
}

function calcMA(data, period) {
  return data.map((d, i) => {
    if (i < period - 1) return null;
    const slice = data.slice(i - period + 1, i + 1);
    return Math.round(slice.reduce((s, v) => s + v.p, 0) / period * 100) / 100;
  });
}

function calcRSI(data, period = 14) {
  const changes = data.map((d, i) => i === 0 ? 0 : d.p - data[i - 1].p);
  let avgGain = 0, avgLoss = 0;
  return changes.map((c, i) => {
    if (i < period) {
      avgGain += Math.max(c, 0) / period;
      avgLoss += Math.max(-c, 0) / period;
      return i === period - 1 ? (avgLoss === 0 ? 100 : Math.round((100 - 100 / (1 + avgGain / avgLoss)) * 10) / 10) : 50;
    }
    avgGain = (avgGain * (period - 1) + Math.max(c, 0)) / period;
    avgLoss = (avgLoss * (period - 1) + Math.max(-c, 0)) / period;
    return avgLoss === 0 ? 100 : Math.round((100 - 100 / (1 + avgGain / avgLoss)) * 10) / 10;
  });
}

function calcMACD(data) {
  let ema12 = data[0]?.p || 0, ema26 = ema12, emaSignal = 0;
  return data.map((d, i) => {
    ema12 = i === 0 ? d.p : d.p * 0.1538 + ema12 * 0.8462;
    ema26 = i === 0 ? d.p : d.p * 0.0741 + ema26 * 0.9259;
    const macdVal = ema12 - ema26;
    emaSignal = i === 0 ? 0 : macdVal * 0.2 + emaSignal * 0.8;
    return { m: Math.round(macdVal * 100) / 100, s: Math.round(emaSignal * 100) / 100, h: Math.round((macdVal - emaSignal) * 100) / 100 };
  });
}

/*
 * ═══════════════════════════════════════════════════════════════
 *  Base Components — 최소 요소 (원칙 10)
 * ═══════════════════════════════════════════════════════════════
 */
const Glass = ({ children, style, onClick }) => (
  <div onClick={onClick} style={{
    background: C.glass.fill,
    backdropFilter: C.blur, WebkitBackdropFilter: C.blur,
    boxShadow: C.glass.shadow,
    borderRadius: R.lg, border: `0.5px solid ${C.sepLight}`,
    ...style,
  }}>{children}</div>
);

const Card = ({ children, style, onClick }) => (
  <div onClick={onClick} style={{
    background: C.bg, borderRadius: R.lg,
    border: `0.5px solid ${C.sepLight}`,
    boxShadow: "0 1px 3px #0000000A",
    ...style,
  }}>{children}</div>
);

const Num = ({ v, prefix = "", suffix = "", sign = false, size = 13, weight = 400, style = {} }) => {
  const isNum = typeof v === "number";
  const color = sign && isNum ? (v > 0 ? C.green : v < 0 ? C.red : C.lt) : style.color || C.lp;
  const display = `${sign && isNum && v > 0 ? "+" : ""}${prefix}${isNum ? v.toLocaleString(undefined, { minimumFractionDigits: suffix === "%" ? 1 : 0, maximumFractionDigits: 2 }) : v}${suffix}`;
  return <span style={{ fontFamily: C.mono, fontSize: size, fontWeight: weight, color, letterSpacing: -0.3, tabularNums: "lining-nums tabular-nums", fontVariantNumeric: "tabular-nums", ...style }}>{display}</span>;
};

const Label = ({ children, style }) => (
  <span style={{ fontSize: 10, fontWeight: 500, color: C.lt, fontFamily: C.font, letterSpacing: 0.6, textTransform: "uppercase", ...style }}>{children}</span>
);

const Dot = ({ color, pulse }) => (
  <div style={{ width: 5, height: 5, borderRadius: "50%", background: color, flexShrink: 0, animation: pulse ? "pulse 2s infinite" : "none" }} />
);

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#FFFFFFE8", padding: "5px 8px", borderRadius: R.sm, border: `0.5px solid ${C.sepLight}`, boxShadow: "0 4px 12px #00000012", fontSize: 10, fontFamily: C.mono, color: C.lp }}>
      {payload.filter(p => p.value != null).map((p, i) => (
        <div key={i} style={{ color: p.color || C.lp }}>{p.name}: {typeof p.value === "number" ? p.value.toLocaleString() : p.value}</div>
      ))}
    </div>
  );
};

/* Live price ticker with flash on change (원칙 5: 상태변화 전달에만 애니메이션) */
const LivePrice = ({ value, size = 22, weight = 600 }) => {
  const prev = useRef(value);
  const [flash, setFlash] = useState(null);

  useEffect(() => {
    if (value !== prev.current) {
      setFlash(value > prev.current ? "up" : "down");
      prev.current = value;
      const t = setTimeout(() => setFlash(null), 400);
      return () => clearTimeout(t);
    }
  }, [value]);

  return (
    <span style={{
      fontFamily: C.mono, fontSize: size, fontWeight: weight, letterSpacing: -0.5,
      color: C.lp,
      transition: "color 0.4s ease",
      ...(flash === "up" ? { color: C.green } : flash === "down" ? { color: C.red } : {}),
    }}>
      ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
    </span>
  );
};

/*
 * ═══════════════════════════════════════════════════════════════
 *  Positions & Strategies (static structure, live prices)
 * ═══════════════════════════════════════════════════════════════
 */
const POSITIONS = [
  { sym: "NVDA", shares: 120, avg: 131.42, w: 22.1 },
  { sym: "AAPL", shares: 200, avg: 228.10, w: 18.4 },
  { sym: "MSFT", shares: 85,  avg: 441.20, w: 15.2 },
  { sym: "GOOGL",shares: 150, avg: 178.55, w: 12.8 },
  { sym: "META", shares: 60,  avg: 612.80, w: 10.5 },
  { sym: "AMZN", shares: 95,  avg: 208.35, w: 8.7 },
  { sym: "AVGO", shares: 25,  avg: 222.10, w: 6.4 },
];

const STRATS = [
  { name: "Momentum Α", state: "live", sharpe: 2.31, mdd: -7.4, ret: 38.2, n: 1247, sortino: 3.12, wr: 61.8 },
  { name: "Mean-Rev Β", state: "live", sharpe: 1.94, mdd: -11.2, ret: 26.8, n: 2031, sortino: 2.54, wr: 58.3 },
  { name: "Stat-Arb Γ", state: "paused", sharpe: 1.67, mdd: -14.8, ret: 19.4, n: 876, sortino: 2.01, wr: 55.1 },
  { name: "ML Ensemble", state: "backtest", sharpe: 2.58, mdd: -5.9, ret: 44.1, n: 412, sortino: 3.68, wr: 66.2 },
];

/*
 * ═══════════════════════════════════════════════════════════════
 *  Main — "Weniger, aber besser"
 * ═══════════════════════════════════════════════════════════════
 */
export default function App() {
  // ── 1. 모든 useState를 여기에 먼저 ──
  const [mounted, setMounted] = useState(false);
  const initialPrices = useInitialPrices();
  const [now, setNow] = useState(new Date());
  const [sel, setSel] = useState(0);
  const [tradeLog, setTradeLog] = useState([]);
  const [equity, setEquity] = useState(() => {
    let eq = 250000;
    return Array.from({ length: 60 }, (_, i) => {
      eq += (Math.random() - 0.43) * 2800;
      return { t: i + 1, eq: Math.round(eq) };
    });
  });

  // ── 2. 모든 useRealtimePrice를 여기에 ──
  const alpacaSymbols = ["QQQ","NVDA","AAPL","MSFT","GOOGL","META","AMZN","AVGO"];
  const { prices: alpacaPrices, connected: alpacaConnected } = useAlpacaRealtime(alpacaSymbols);
  const qqqBase = initialPrices?.QQQ || SYMBOLS.QQQ.base;
  const nvdaBase = initialPrices?.NVDA || SYMBOLS.NVDA.base;
  const aaplBase = initialPrices?.AAPL || SYMBOLS.AAPL.base;
  const msftBase = initialPrices?.MSFT || SYMBOLS.MSFT.base;
  const googlBase = initialPrices?.GOOGL || SYMBOLS.GOOGL.base;
  const metaBase = initialPrices?.META || SYMBOLS.META.base;
  const amznBase = initialPrices?.AMZN || SYMBOLS.AMZN.base;
  const avgoBase = initialPrices?.AVGO || SYMBOLS.AVGO.base;

  const qqqH = useRealtimePrice("QQQ", 1200, qqqBase);
  const nvdaH = useRealtimePrice("NVDA", 1500, nvdaBase);
  const aaplH = useRealtimePrice("AAPL", 1800, aaplBase);
  const msftH = useRealtimePrice("MSFT", 1600, msftBase);
  const googlH = useRealtimePrice("GOOGL", 1700, googlBase);
  const metaH = useRealtimePrice("META", 1400, metaBase);
  const amznH = useRealtimePrice("AMZN", 1900, amznBase);
  const avgoH = useRealtimePrice("AVGO", 2000, avgoBase);

  // ── 3. 모든 useMemo를 여기에 ──
  const livePrices = useMemo(() => ({
  QQQ: alpacaPrices.QQQ?.price || qqqH[qqqH.length - 1]?.p,
  NVDA: alpacaPrices.NVDA?.price || nvdaH[nvdaH.length - 1]?.p,
  AAPL: alpacaPrices.AAPL?.price || aaplH[aaplH.length - 1]?.p,
  MSFT: alpacaPrices.MSFT?.price || msftH[msftH.length - 1]?.p,
  GOOGL: alpacaPrices.GOOGL?.price || googlH[googlH.length - 1]?.p,
  META: alpacaPrices.META?.price || metaH[metaH.length - 1]?.p,
  AMZN: alpacaPrices.AMZN?.price || amznH[amznH.length - 1]?.p,
  AVGO: alpacaPrices.AVGO?.price || avgoH[avgoH.length - 1]?.p,
}), [alpacaPrices, qqqH, nvdaH, aaplH, msftH, googlH, metaH, amznH, avgoH]);

  const ma20 = useMemo(() => calcMA(qqqH, 20), [qqqH]);
  const ma50 = useMemo(() => calcMA(qqqH, 50), [qqqH]);
  const rsiVals = useMemo(() => calcRSI(qqqH), [qqqH]);
  const macdVals = useMemo(() => calcMACD(qqqH), [qqqH]);

  const chartData = useMemo(() => qqqH.map((d, i) => ({
    ...d, ma20: ma20[i], ma50: ma50[i],
    rsi: rsiVals[i],
    ...macdVals[i],
  })), [qqqH, ma20, ma50, rsiVals, macdVals]);

  const portVal = useMemo(() => {
    const posVal = POSITIONS.reduce((s, p) => s + p.shares * (livePrices[p.sym] || p.avg), 0);
    return posVal + 14750;
  }, [livePrices]);

  const dayPnl = useMemo(() => {
    return POSITIONS.reduce((s, p) => {
      const cur = livePrices[p.sym] || p.avg;
      return s + p.shares * (cur - p.avg);
    }, 0);
  }, [livePrices]);

  const eqPeak = useMemo(() => Math.max(...equity.map(e => e.eq)), [equity]);
  const eqDD = useMemo(() => equity.map(e => ({ ...e, dd: Math.round((e.eq - eqPeak) / eqPeak * 1000) / 10 })), [equity, eqPeak]);

  // ── 4. 모든 useEffect를 여기에 ──
  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    const iv = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    const iv = setInterval(() => {
      const syms = Object.keys(SYMBOLS).filter(s => s !== "QQQ");
      const sym = syms[Math.floor(Math.random() * syms.length)];
      const side = Math.random() > 0.45 ? 1 : -1;
      const px = livePrices[sym] || SYMBOLS[sym].base;
      const qty = Math.floor(Math.random() * 40 + 5);
      const pnl = Math.round((Math.random() - 0.35) * 800);
      setTradeLog(prev => [{
        t: new Date().toLocaleTimeString("ko-KR", { hour12: false }),
        sym, side, qty, px, pnl,
      }, ...prev].slice(0, 12));
    }, 4000 + Math.random() * 3000);
    return () => clearInterval(iv);
  }, [livePrices]);

  useEffect(() => {
    const iv = setInterval(() => {
      setEquity(prev => {
        const last = prev[prev.length - 1].eq;
        const next = Math.round(last + (Math.random() - 0.43) * 1200);
        return [...prev.slice(-89), { t: prev[prev.length - 1].t + 1, eq: next }];
      });
    }, 3000);
    return () => clearInterval(iv);
  }, []);

  // ── 5. 마운트 체크는 모든 Hook 아래, return 바로 위에 ──
  if (!mounted) return null;

  // ── 6. 일반 변수 계산 (Hook 아님) ──
  const qqqLast = livePrices.QQQ || 512;
  const qqqPrev = qqqH.length > 1 ? qqqH[qqqH.length - 2].p : qqqLast;
  const qqqChg = ((qqqLast - qqqPrev) / qqqPrev * 100);
  const curRSI = rsiVals[rsiVals.length - 1] || 50;
  const curMACD = macdVals[macdVals.length - 1] || { h: 0 };
  const st = STRATS[sel];

  return (
    <div style={{ minHeight: "100vh", background: C.surface, color: C.lp, fontFamily: C.font, display: "flex", flexDirection: "column" }}>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:3px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:${C.fs};border-radius:2px}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        .fu{animation:fadeUp .4s cubic-bezier(.23,1,.32,1) both}
        .fu1{animation-delay:.04s}.fu2{animation-delay:.08s}.fu3{animation-delay:.12s}
        .fu4{animation-delay:.16s}.fu5{animation-delay:.2s}
      `}</style>

      {/* ═══ Top Bar — Glass 네비게이션 레이어 (원칙 5: 방해하지 않는다) ═══ */}
      <Glass style={{ margin: S.sm, padding: `8px ${S.xl}px`, borderRadius: R.xl, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: S.lg }}>
          <div style={{ display: "flex", alignItems: "center", gap: S.sm }}>
            <Dot color={C.green} pulse />
            <span style={{ fontSize: 14, fontWeight: 600, letterSpacing: -0.3, color: C.lp }}>Quant Lab</span>
          </div>
          <div style={{ height: 14, width: 0.5, background: C.sep }} />
          <span style={{ fontSize: 11, color: C.ls }}>NASDAQ</span>
          <div style={{ height: 14, width: 0.5, background: C.sep }} />
          <div style={{ display: "flex", alignItems: "center", gap: S.xs }}>
            <Dot color={C.green} />
            <span style={{ fontSize: 10, fontFamily: C.mono, color: C.ls }}>실시간</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: S.xl }}>
          <span style={{ fontSize: 11, fontFamily: C.mono, color: C.ls }}>
            {now.toLocaleTimeString("ko-KR", { hour12: false })}
          </span>
          <Bell size={14} color={C.ls} strokeWidth={1.5} />
        </div>
      </Glass>

      {/* ═══ Content ═══ */}
      <div style={{ flex: 1, padding: `0 ${S.sm}px ${S.sm}px`, display: "grid", gap: S.sm, overflow: "auto",
        gridTemplateColumns: "1fr 1fr 256px",
        gridTemplateRows: "auto 1fr auto",
        minHeight: 0,
      }}>

        {/* ═══ KPI — 의사결정에 필요한 숫자만 (원칙 2) ═══ */}
        <div className="fu" style={{ gridColumn: "1/-1", display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: S.sm }}>
          {[
            { l: "포트폴리오", v: portVal, pre: "$", tr: dayPnl },
            { l: "오늘 손익", v: dayPnl, pre: "$", tr: dayPnl, sign: true },
            { l: "샤프 비율", v: st.sharpe, tr: 1 },
            { l: "최대 낙폭", v: st.mdd, suf: "%", tr: st.mdd > -10 ? 1 : -1 },
            { l: "승률", v: st.wr, suf: "%", tr: st.wr > 55 ? 1 : -1 },
          ].map((k, i) => (
            <Card key={i} style={{ padding: `${S.md}px ${S.lg}px` }}>
              <Label>{k.l}</Label>
              <div style={{ marginTop: S.xs }}>
                <Num v={typeof k.v === "number" ? Math.round(k.v * 100) / 100 : k.v}
                  prefix={k.pre || ""} suffix={k.suf || ""} sign={k.sign}
                  size={18} weight={600} />
              </div>
              <div style={{ marginTop: 2, display: "flex", alignItems: "center", gap: 2 }}>
                {k.tr > 0 ? <ArrowUpRight size={9} color={C.green} /> : k.tr < 0 ? <ArrowDownRight size={9} color={C.red} /> : <Minus size={9} color={C.lt} />}
                <span style={{ fontSize: 10, fontFamily: C.mono, color: k.tr > 0 ? C.green : k.tr < 0 ? C.red : C.lt }}>
                  {k.l === "포트폴리오" ? `${dayPnl >= 0 ? "+" : ""}${(dayPnl / portVal * 100).toFixed(2)}%` :
                   k.l === "오늘 손익" ? `${(dayPnl / portVal * 100).toFixed(2)}%` :
                   st.name}
                </span>
              </div>
            </Card>
          ))}
        </div>

        {/* ═══ Col 1: QQQ 차트 + 지표 ═══ */}
        <div style={{ display: "flex", flexDirection: "column", gap: S.sm, minHeight: 0 }}>
          <Card className="fu fu1" style={{ padding: S.lg, flex: "1 1 0", minHeight: 0, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: S.md, flexShrink: 0 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: S.sm, marginBottom: 2 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: C.ls }}>QQQ</span>
                  <span style={{ fontSize: 10, color: C.lt }}>Invesco NASDAQ 100</span>
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: S.sm }}>
                  <LivePrice value={qqqLast} />
                  <Num v={Math.round(qqqChg * 100) / 100} sign suffix="%" size={12} weight={500} />
                </div>
              </div>
              <div style={{ display: "flex", gap: 2 }}>
                {["1m","5m","1H","1D"].map((tf, i) => (
                  <button key={tf} style={{ padding: "3px 8px", borderRadius: R.sm, border: "none", cursor: "pointer", background: i === 2 ? C.fp : "transparent", color: i === 2 ? C.lp : C.lt, fontSize: 10, fontFamily: C.font, fontWeight: 500 }}>{tf}</button>
                ))}
              </div>
            </div>
            <div style={{ flex: "1 1 0", minHeight: 80 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData.slice(-60)} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
                  <CartesianGrid stroke={C.fq} strokeDasharray="2 4" />
                  <XAxis dataKey="t" tick={false} axisLine={false} tickLine={false} />
                  <YAxis domain={["auto","auto"]} tick={{ fontSize: 9, fill: C.lt, fontFamily: C.mono }} tickLine={false} axisLine={false} width={44} />
                  <Tooltip content={<Tip />} />
                  <Area type="monotone" dataKey="p" stroke={C.accent} strokeWidth={1.5} fill={`${C.accent}08`} name="QQQ" />
                  <Line type="monotone" dataKey="ma20" stroke={C.orange} strokeWidth={0.7} dot={false} strokeDasharray="3 2" name="MA20" connectNulls={false} />
                  <Line type="monotone" dataKey="ma50" stroke={C.ls} strokeWidth={0.7} dot={false} strokeDasharray="3 2" name="MA50" connectNulls={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: S.sm, flexShrink: 0 }}>
            {/* RSI */}
            <Card className="fu fu2" style={{ padding: `${S.md}px ${S.lg}px` }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: S.sm }}>
                <Label>RSI 14</Label>
                <Num v={curRSI} size={13} weight={600}
                  style={{ color: curRSI > 70 ? C.red : curRSI < 30 ? C.green : C.lp }} />
              </div>
              <ResponsiveContainer width="100%" height={68}>
                <AreaChart data={chartData.slice(-60)} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                  <ReferenceLine y={70} stroke={C.red} strokeDasharray="2 2" strokeWidth={0.5} />
                  <ReferenceLine y={30} stroke={C.green} strokeDasharray="2 2" strokeWidth={0.5} />
                  <Area type="monotone" dataKey="rsi" stroke={C.ls} strokeWidth={1} fill={C.fq} name="RSI" />
                  <Tooltip content={<Tip />} />
                </AreaChart>
              </ResponsiveContainer>
            </Card>

            {/* MACD */}
            <Card className="fu fu3" style={{ padding: `${S.md}px ${S.lg}px` }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: S.sm }}>
                <Label>MACD</Label>
                <Num v={curMACD.h} sign size={13} weight={600} />
              </div>
              <ResponsiveContainer width="100%" height={68}>
                <ComposedChart data={chartData.slice(-60)} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                  <ReferenceLine y={0} stroke={C.sepLight} />
                  <Bar dataKey="h" barSize={2}>{chartData.slice(-60).map((d, i) => <Cell key={i} fill={d.h >= 0 ? `${C.green}30` : `${C.red}30`} />)}</Bar>
                  <Line type="monotone" dataKey="m" stroke={C.accent} strokeWidth={1} dot={false} name="MACD" />
                  <Line type="monotone" dataKey="s" stroke={C.orange} strokeWidth={1} dot={false} name="Signal" />
                  <Tooltip content={<Tip />} />
                </ComposedChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </div>

        {/* ═══ Col 2: 전략 + 에퀴티 ═══ */}
        <div style={{ display: "flex", flexDirection: "column", gap: S.sm, minHeight: 0 }}>
          <Card className="fu fu1" style={{ padding: S.lg, flexShrink: 0 }}>
            <Label style={{ display: "block", marginBottom: S.md }}>전략</Label>
            {STRATS.map((s, i) => (
              <div key={i} onClick={() => setSel(i)} style={{
                display: "grid", gridTemplateColumns: "1fr auto 52px 48px 48px",
                alignItems: "center", gap: S.sm, padding: `7px ${S.sm}px`,
                borderRadius: R.md, cursor: "pointer",
                background: sel === i ? C.fp : "transparent",
                transition: "background .15s ease",
                borderBottom: i < STRATS.length - 1 ? `0.5px solid ${C.sepLight}` : "none",
              }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: sel === i ? 600 : 400 }}>{s.name}</div>
                  <div style={{ fontSize: 9, color: C.lt, fontFamily: C.mono }}>{s.n}건</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <Dot color={s.state === "live" ? C.green : s.state === "paused" ? C.orange : C.accent} pulse={s.state === "live"} />
                  <span style={{ fontSize: 9, color: C.lt }}>{s.state === "live" ? "실행" : s.state === "paused" ? "대기" : "검증"}</span>
                </div>
                <div style={{ textAlign: "right" }}><Num v={s.ret} sign suffix="%" size={11} weight={600} /></div>
                <div style={{ textAlign: "right" }}><Num v={s.sharpe} size={10} /><div style={{ fontSize: 8, color: C.lt }}>Sharpe</div></div>
                <div style={{ textAlign: "right" }}><Num v={s.mdd} suffix="%" size={10} style={{ color: C.red }} /><div style={{ fontSize: 8, color: C.lt }}>MDD</div></div>
              </div>
            ))}
          </Card>

          <Card className="fu fu2" style={{ padding: S.lg, flex: "1 1 0", minHeight: 0, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: S.md, flexShrink: 0 }}>
              <Label>에퀴티 — {st.name}</Label>
              <Num v={equity[equity.length - 1]?.eq} prefix="$" size={11} weight={600} />
            </div>
            <div style={{ flex: "1 1 0", minHeight: 60 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={eqDD.slice(-60)} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                  <CartesianGrid stroke={C.fq} strokeDasharray="2 4" />
                  <XAxis dataKey="t" tick={false} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 8, fill: C.lt, fontFamily: C.mono }} tickLine={false} axisLine={false} width={36} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip content={<Tip />} />
                  <Area type="monotone" dataKey="eq" stroke={C.green} strokeWidth={1.5} fill={`${C.green}08`} name="Equity" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="fu fu3" style={{ padding: `${S.md}px ${S.lg}px`, flexShrink: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: S.sm }}>
              <Label>드로다운</Label>
              <Num v={Math.min(...eqDD.map(e => e.dd))} suffix="%" size={11} weight={600} style={{ color: C.red }} />
            </div>
            <ResponsiveContainer width="100%" height={44}>
              <AreaChart data={eqDD.slice(-60)} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <Area type="monotone" dataKey="dd" stroke={C.red} strokeWidth={1} fill={`${C.red}08`} name="DD%" />
                <Tooltip content={<Tip />} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* ═══ Col 3: 종목 + 리스크 + 알림 ═══ */}
        <div style={{ display: "flex", flexDirection: "column", gap: S.sm, minHeight: 0 }}>
          <Card className="fu fu1" style={{ padding: S.lg }}>
            <Label style={{ display: "block", marginBottom: S.md }}>보유 종목</Label>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>{["","비중","손익","현재가"].map(h => (
                  <th key={h} style={{ textAlign: h === "" ? "left" : "right", padding: `0 0 ${S.xs}px`, fontSize: 9, fontWeight: 400, color: C.lt, borderBottom: `0.5px solid ${C.sepLight}` }}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {POSITIONS.map((p, i) => {
                  const cur = livePrices[p.sym] || p.avg;
                  const pnlPct = ((cur - p.avg) / p.avg * 100);
                  return (
                    <tr key={i} style={{ borderBottom: i < POSITIONS.length - 1 ? `0.5px solid ${C.sepLight}` : "none" }}>
                      <td style={{ padding: `5px 0`, fontSize: 12, fontWeight: 600 }}>{p.sym}</td>
                      <td style={{ textAlign: "right" }}><Num v={p.w} suffix="%" size={11} /></td>
                      <td style={{ textAlign: "right" }}><Num v={Math.round(pnlPct * 10) / 10} sign suffix="%" size={11} weight={500} /></td>
                      <td style={{ textAlign: "right" }}><Num v={cur} prefix="$" size={11} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>

          <Card className="fu fu2" style={{ padding: S.lg }}>
            <Label style={{ display: "block", marginBottom: S.md }}>리스크 — {st.name}</Label>
            {[
              { l: "샤프", v: st.sharpe.toFixed(2), g: st.sharpe > 2 },
              { l: "소르티노", v: st.sortino.toFixed(2), g: st.sortino > 2.5 },
              { l: "MDD", v: `${st.mdd}%`, g: st.mdd > -10 },
              { l: "VaR 95%", v: "-1.8%", g: false },
              { l: "승률", v: `${st.wr}%`, g: st.wr > 55 },
              { l: "손익비", v: "1.94", g: true },
            ].map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: `${S.xs}px 0`, borderBottom: i < 5 ? `0.5px solid ${C.sepLight}` : "none" }}>
                <span style={{ fontSize: 11, color: C.ls }}>{m.l}</span>
                <Num v={m.v} size={12} weight={600} style={{ color: m.g === true ? C.green : m.g === false ? C.orange : C.lp }} />
              </div>
            ))}
          </Card>

          <Card className="fu fu3" style={{ padding: S.lg, flex: "1 1 0", minHeight: 0, overflow: "auto" }}>
            <Label style={{ display: "block", marginBottom: S.md }}>알림</Label>
            {[
              { msg: `QQQ RSI ${curRSI.toFixed(1)} ${curRSI > 65 ? "과매수 접근" : curRSI < 35 ? "과매도 접근" : "중립"}`, ago: "실시간", lvl: curRSI > 65 || curRSI < 35 ? 1 : 0 },
              { msg: `${st.name} MACD ${curMACD.h > 0 ? "매수" : "매도"} 시그널`, ago: "실시간", lvl: 0 },
              { msg: "일간 목표 수익률 1.2% 달성", ago: "48분 전", lvl: 2 },
            ].map((a, i) => (
              <div key={i} style={{ display: "flex", gap: S.sm, padding: `${S.sm}px 0`, borderBottom: i < 2 ? `0.5px solid ${C.sepLight}` : "none" }}>
                {a.lvl === 1 ? <AlertTriangle size={11} color={C.orange} style={{ marginTop: 1, flexShrink: 0 }} /> :
                 a.lvl === 2 ? <CheckCircle size={11} color={C.green} style={{ marginTop: 1, flexShrink: 0 }} /> :
                 <Zap size={11} color={C.accent} style={{ marginTop: 1, flexShrink: 0 }} />}
                <div>
                  <div style={{ fontSize: 11, lineHeight: 1.4 }}>{a.msg}</div>
                  <div style={{ fontSize: 9, color: C.lt, marginTop: 1 }}>{a.ago}</div>
                </div>
              </div>
            ))}
          </Card>
        </div>

        {/* ═══ Bottom: 실시간 거래 내역 ═══ */}
        <div className="fu fu4" style={{ gridColumn: "1/-1" }}>
          <Card style={{ padding: S.lg }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: S.md }}>
              <Label>거래 내역</Label>
              <div style={{ display: "flex", alignItems: "center", gap: S.xs }}>
                <Dot color={C.green} pulse />
                <span style={{ fontSize: 10, fontFamily: C.mono, color: C.lt }}>실시간 {tradeLog.length}건</span>
              </div>
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>{["시간","종목","방향","수량","체결가","손익"].map(h => (
                  <th key={h} style={{ textAlign: h === "시간" || h === "종목" ? "left" : "right", padding: `${S.xs}px ${S.md}px ${S.sm}px`, fontSize: 9, fontWeight: 400, color: C.lt, borderBottom: `0.5px solid ${C.sepLight}`, letterSpacing: 0.3, textTransform: "uppercase" }}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {(tradeLog.length > 0 ? tradeLog : [{ t: "—", sym: "—", side: 0, qty: 0, px: 0, pnl: 0 }]).slice(0, 8).map((t, i) => (
                  <tr key={i} style={{ borderBottom: `0.5px solid ${C.sepLight}`, opacity: t.sym === "—" ? 0.3 : 1 }}>
                    <td style={{ padding: `6px ${S.md}px`, fontFamily: C.mono, fontSize: 11, color: C.ls }}>{t.t}</td>
                    <td style={{ padding: `6px ${S.md}px`, fontSize: 12, fontWeight: 600 }}>{t.sym}</td>
                    <td style={{ padding: `6px ${S.md}px`, textAlign: "right" }}>
                      <span style={{ fontSize: 10, fontWeight: 600, color: t.side > 0 ? C.green : t.side < 0 ? C.red : C.lt }}>{t.side > 0 ? "BUY" : t.side < 0 ? "SELL" : "—"}</span>
                    </td>
                    <td style={{ padding: `6px ${S.md}px`, textAlign: "right", fontFamily: C.mono, fontSize: 11 }}>{t.qty || "—"}</td>
                    <td style={{ padding: `6px ${S.md}px`, textAlign: "right" }}>{t.px ? <Num v={t.px} prefix="$" size={11} /> : "—"}</td>
                    <td style={{ padding: `6px ${S.md}px`, textAlign: "right" }}>{t.pnl !== 0 ? <Num v={t.pnl} sign prefix="$" size={11} weight={600} /> : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      </div>

      {/* ═══ Status Bar ═══ */}
      <div style={{ padding: `4px ${S.xl}px`, display: "flex", justifyContent: "space-between", fontSize: 9, fontFamily: C.mono, color: C.lt, borderTop: `0.5px solid ${C.sepLight}`, flexShrink: 0, background: C.bg }}>
        <div style={{ display: "flex", gap: S.lg, alignItems: "center" }}>
          <span style={{ display: "flex", alignItems: "center", gap: S.xs }}><Dot color={alpacaConnected ? C.green : C.orange} /> {alpacaConnected ? "Alpaca 연결됨" : "시뮬레이션"}</span>
          <span>8ms</span>
          <span>{now.getHours() >= 9 && now.getHours() < 16 ? "● 마켓 개장" : "○ 마켓 폐장"}</span>
          <span>피드 {Object.keys(SYMBOLS).length}종목</span>
        </div>
        <span>Weniger, aber besser</span>
      </div>
    </div>
  );
}