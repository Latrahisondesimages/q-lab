"use client";
import { useEffect, useRef, memo } from "react";

/*
 * TradingView 뉴스 타임라인
 * AI 없이 작동. 심볼 바뀌면 뉴스도 바뀜.
 */
const NewsWidget = memo(function NewsWidget({ symbol = "QQQ" }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    const widgetDiv = document.createElement("div");
    widgetDiv.className = "tradingview-widget-container__widget";
    widgetDiv.style.height = "100%";
    container.appendChild(widgetDiv);

    const tvSymbol = symbol.includes(":") ? symbol : `NASDAQ:${symbol}`;

    const script = document.createElement("script");
    script.type = "text/javascript";
    script.async = true;
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-timeline.js";
    script.textContent = JSON.stringify({
      feedMode: "symbol",
      symbol: tvSymbol,
      isTransparent: true,
      displayMode: "regular",
      width: "100%",
      height: "100%",
      colorTheme: "light",
      locale: "kr",
    });

    container.appendChild(script);
    return () => { if (container) container.innerHTML = ""; };
  }, [symbol]);

  return (
  <div style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column" }}>
    <div style={{ padding: "8px 12px", fontSize: 13, fontWeight: 600, flexShrink: 0 }}>{symbol} 뉴스</div>
    <div ref={containerRef} style={{ flex: 1, minHeight: 0 }} />
  </div>
);
});

export default NewsWidget;