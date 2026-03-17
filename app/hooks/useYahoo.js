/*
 * Yahoo Finance 과거 데이터
 * 무료. 일봉/주봉/월봉 과거 수십 년 치 데이터 제공.
 * 주의: 비공식 API이므로 과도한 호출은 차단될 수 있음.
 */
export async function fetchHistory(symbol, period, interval) {
  // period: "1d", "5d", "1mo", "3mo", "6mo", "1y", "5y", "max"
  // interval: "1m", "5m", "15m", "1h", "1d", "1wk", "1mo"

  // Next.js API Route를 통해 호출 (CORS 우회)
  const res = await fetch(`/api/yahoo?symbol=${symbol}&period=${period}&interval=${interval}`);
  return res.json();
}