"use client";
import { useEffect, useRef } from "react";

/*
 * TradingView 스크리너 위젯
 * 기술적/펀더멘털 조건으로 NASDAQ 종목 필터링
 * 데이터가 말하게 하고, 판단은 사용자가 한다 (원칙 6)
 * 비용: $0
 */
export default function ScreenerWidget() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.innerHTML = "";
    }

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-screener.js";
    script.async = true;
    script.innerHTML = JSON.stringify({
      width: "100%",
      height: "100%",
      defaultColumn: "overview",
      defaultScreen: "most_capitalized",
      market: "america",
      showToolbar: true,
      colorTheme: "light",
      locale: "kr",
      isTransparent: true,
    });

    const widgetDiv = document.createElement("div");
    widgetDiv.className = "tradingview-widget-container__widget";
    widgetDiv.style.height = "100%";
    widgetDiv.style.width = "100%";

    containerRef.current.appendChild(widgetDiv);
    containerRef.current.appendChild(script);
  }, []);

  return (
  <div style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column" }}>
    <div style={{ padding: "8px 12px", fontSize: 13, fontWeight: 600, flexShrink: 0 }}>스크리너</div>
    <div ref={containerRef} style={{ flex: 1, minHeight: 0 }} />
  </div>
);
}