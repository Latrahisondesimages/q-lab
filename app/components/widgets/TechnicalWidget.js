"use client";
import { useEffect, useRef } from "react";

/*
 * TradingView Technical Analysis 게이지
 * 매수 / 중립 / 매도 자동 분석
 * RSI, MACD, 스토캐스틱, 이동평균 등 종합
 */
export default function TechnicalWidget({ symbol = "NASDAQ:QQQ" }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.innerHTML = "";
    }

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-technical-analysis.js";
    script.async = true;
    script.innerHTML = JSON.stringify({
      interval: "15m",
      width: "100%",
      isTransparent: true,
      height: "100%",
      symbol: symbol.includes(":") ? symbol : `NASDAQ:${symbol}`,
      showIntervalTabs: true,
      displayMode: "multiple",
      locale: "kr",
      colorTheme: "light",
    });

    const widgetDiv = document.createElement("div");
    widgetDiv.className = "tradingview-widget-container__widget";
    widgetDiv.style.height = "100%";

    containerRef.current.appendChild(widgetDiv);
    containerRef.current.appendChild(script);
  }, [symbol]);

  return (
    <div ref={containerRef} style={{ height: "100%", width: "100%" }} />
  );
}