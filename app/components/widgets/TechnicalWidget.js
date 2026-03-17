"use client";
import { useEffect, useRef } from "react";

export default function TechnicalWidget({ symbol = "QQQ" }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.innerHTML = "";

    const widgetDiv = document.createElement("div");
    widgetDiv.className = "tradingview-widget-container__widget";
    widgetDiv.style.height = "100%";
    widgetDiv.style.width = "100%";
    container.appendChild(widgetDiv);

    const script = document.createElement("script");
    script.type = "text/javascript";
    script.async = true;
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-technical-analysis.js";

    const tvSymbol = symbol.includes(":") ? symbol : `NASDAQ:${symbol}`;
    script.textContent = JSON.stringify({
      interval: "15m",
      width: "100%",
      height: "100%",
      isTransparent: true,
      symbol: tvSymbol,
      showIntervalTabs: true,
      displayMode: "single",
      locale: "kr",
      colorTheme: "light",
    });

    container.appendChild(script);
    return () => { if (container) container.innerHTML = ""; };
  }, [symbol]);

  return (
    <div style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "8px 12px", fontSize: 13, fontWeight: 600, flexShrink: 0 }}>매수/매도 · {symbol}</div>
      <div ref={containerRef} style={{ flex: 1, minHeight: 0 }} />
    </div>
  );
}