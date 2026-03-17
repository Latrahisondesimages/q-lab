/*
 * 기술적 지표 라이브러리
 * 모든 계산은 브라우저에서 직접 수행 (서버 불필요)
 */

// 단순 이동평균 (SMA)
// period = 몇 개의 데이터를 평균낼지 (20이면 최근 20개 평균)
export function sma(data, period) {
  return data.map((_, i) => {
    if (i < period - 1) return null;
    const slice = data.slice(i - period + 1, i + 1);
    return Math.round(slice.reduce((s, d) => s + d.close, 0) / period * 100) / 100;
  });
}

// 지수 이동평균 (EMA) — 최근 데이터에 더 높은 가중치
export function ema(data, period) {
  const k = 2 / (period + 1); // 가중치 계수
  let prev = data[0]?.close || 0;
  return data.map((d, i) => {
    if (i === 0) return d.close;
    prev = d.close * k + prev * (1 - k);
    return Math.round(prev * 100) / 100;
  });
}

// RSI (Relative Strength Index) — 과매수/과매도 판단
// 70 이상 = 과매수 (곧 내려갈 수 있음)
// 30 이하 = 과매도 (곧 올라갈 수 있음)
export function rsi(data, period = 14) {
  let avgGain = 0, avgLoss = 0;
  return data.map((d, i) => {
    if (i === 0) return 50;
    const change = d.close - data[i - 1].close;
    if (i <= period) {
      avgGain += Math.max(change, 0) / period;
      avgLoss += Math.max(-change, 0) / period;
      if (i < period) return 50;
      return avgLoss === 0 ? 100 : Math.round((100 - 100 / (1 + avgGain / avgLoss)) * 10) / 10;
    }
    avgGain = (avgGain * (period - 1) + Math.max(change, 0)) / period;
    avgLoss = (avgLoss * (period - 1) + Math.max(-change, 0)) / period;
    return avgLoss === 0 ? 100 : Math.round((100 - 100 / (1 + avgGain / avgLoss)) * 10) / 10;
  });
}

// MACD — 추세 전환 판단
// MACD 선이 Signal 선 위로 올라가면 = 매수 신호
// MACD 선이 Signal 선 아래로 내려가면 = 매도 신호
export function macd(data, fast = 12, slow = 26, signal = 9) {
  const emaFast = ema(data, fast);
  const emaSlow = ema(data, slow);
  const macdLine = emaFast.map((f, i) => Math.round((f - emaSlow[i]) * 100) / 100);

  // Signal line = MACD의 EMA
  const k = 2 / (signal + 1);
  let prev = macdLine[0];
  const signalLine = macdLine.map((m, i) => {
    if (i === 0) return m;
    prev = m * k + prev * (1 - k);
    return Math.round(prev * 100) / 100;
  });

  return data.map((_, i) => ({
    macd: macdLine[i],
    signal: signalLine[i],
    histogram: Math.round((macdLine[i] - signalLine[i]) * 100) / 100,
  }));
}

// 볼린저 밴드 — 가격이 범위를 벗어나는지 판단
export function bollingerBands(data, period = 20, stdDev = 2) {
  return data.map((_, i) => {
    if (i < period - 1) return { upper: null, middle: null, lower: null };
    const slice = data.slice(i - period + 1, i + 1).map(d => d.close);
    const mean = slice.reduce((s, v) => s + v, 0) / period;
    const std = Math.sqrt(slice.reduce((s, v) => s + (v - mean) ** 2, 0) / period);
    return {
      upper: Math.round((mean + stdDev * std) * 100) / 100,
      middle: Math.round(mean * 100) / 100,
      lower: Math.round((mean - stdDev * std) * 100) / 100,
    };
  });
}

// 샤프 비율 — 위험 대비 수익률 (높을수록 좋음, 2 이상 우수)
export function sharpeRatio(returns, riskFreeRate = 0.05) {
  const dailyRf = riskFreeRate / 252; // 연간 → 일간
  const excessReturns = returns.map(r => r - dailyRf);
  const mean = excessReturns.reduce((s, r) => s + r, 0) / excessReturns.length;
  const std = Math.sqrt(excessReturns.reduce((s, r) => s + (r - mean) ** 2, 0) / excessReturns.length);
  return std === 0 ? 0 : Math.round(mean / std * Math.sqrt(252) * 100) / 100;
}

// 최대 낙폭 (MDD) — 최고점 대비 최대 하락 (낮을수록 좋음)
export function maxDrawdown(equityCurve) {
  let peak = equityCurve[0];
  let maxDD = 0;
  equityCurve.forEach(eq => {
    peak = Math.max(peak, eq);
    const dd = (eq - peak) / peak;
    maxDD = Math.min(maxDD, dd);
  });
  return Math.round(maxDD * 1000) / 10; // 퍼센트로 반환
}