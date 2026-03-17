"use client";
import { useEffect, useRef, memo } from "react";

/*
 * TradingView Advanced Chart
 * Next.js에서 작동하도록 스크립트 로딩 방식 수정
 */
const ChartWidget = memo(function ChartWidget({ symbol = "QQQ" }) {
  const containerRef = useRef(null);
  const scriptRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 기존 내용 제거
    container.innerHTML = "";

    // 위젯 컨테이너
    const widgetDiv = document.createElement("div");
    widgetDiv.style.height = "100%";
    widgetDiv.style.width = "100%";
    container.appendChild(widgetDiv);

    // TradingView 스크립트
    const script = document.createElement("script");
    script.type = "text/javascript";
    script.async = true;
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";

    const tvSymbol = symbol.includes(":") ? symbol : `NASDAQ:${symbol}`;

    script.textContent = JSON.stringify({
      autosize: true,
      symbol: tvSymbol,
      interval: "15",
      timezone: "America/New_York",
      theme: "light",
      style: "1",
      locale: "kr",
      backgroundColor: "rgba(255,255,255,1)",
      gridColor: "rgba(0,0,0,0.03)",
      allow_symbol_change: true,
      calendar: false,
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: false,
      withdateranges: true,
      studies: ["MASimple@tv-basicstudies"],
    });

    container.appendChild(script);
    scriptRef.current = script;

    return () => {
      if (container) container.innerHTML = "";
    };
  }, [symbol]);

  return (
  <div style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column" }}>
    <div style={{ padding: "8px 12px", fontSize: 13, fontWeight: 600, flexShrink: 0 }}>차트 · {symbol}</div>
    <div ref={containerRef} style={{ flex: 1, minHeight: 0 }} />
  </div>
);
});

export default ChartWidget;