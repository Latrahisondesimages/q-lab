/*
 * Yahoo Finance 프록시
 * 브라우저에서 직접 Yahoo를 호출하면 차단(CORS)되므로
 * 서버를 거쳐서 호출합니다.
 * Next.js가 이 파일을 자동으로 서버 API로 만들어줍니다.
 */
export async function GET(request) {
  // URL에서 파라미터 추출
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol");
  const period = searchParams.get("period") || "1y";
  const interval = searchParams.get("interval") || "1d";

  // Yahoo Finance에 요청
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?range=${period}&interval=${interval}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0" }
  });
  const data = await res.json();

  // 필요한 데이터만 추출해서 반환
  const result = data.chart.result[0];
  const timestamps = result.timestamp;
  const quotes = result.indicators.quote[0];

  const bars = timestamps.map((t, i) => ({
    date: new Date(t * 1000).toISOString().split("T")[0],
    open: Math.round(quotes.open[i] * 100) / 100,
    high: Math.round(quotes.high[i] * 100) / 100,
    low: Math.round(quotes.low[i] * 100) / 100,
    close: Math.round(quotes.close[i] * 100) / 100,
    volume: quotes.volume[i],
  })).filter(b => b.close); // null 값 제거

  return Response.json(bars);
}