"use client";
import { useEffect, useRef } from "react";

/*
 * TradingView Advanced Chart
 * 보유종목 클릭 → symbol이 바뀌면 차트도 바뀜
 * 100+ 기술적 지표 내장, 드로잉 도구 내장
 * 비용: $0
 */
export default function ChartWidget({ symbol = "NASDAQ:QQQ" }) {
  const containerRef = useRef(null);

  useEffect(() => {
    // 기존 차트 제거
    if (containerRef.current) {
      containerRef.current.innerHTML = "";
    }

    // TradingView 위젯 스크립트 생성
    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: symbol.includes(":") ? symbol : `NASDAQ:${symbol}`,
      interval: "15",
      timezone: "America/New_York",
      theme: "light",
      style: "1",
      locale: "kr",
      backgroundColor: "rgba(255, 255, 255, 1)",
      gridColor: "rgba(0, 0, 0, 0.04)",
      allow_symbol_change: true,
      calendar: false,
      support_host: "https://www.tradingview.com",
      hide_volume: false,
      // 기본 지표: MA 20, 50
      studies: [
        "MASimple@tv-basicstudies",
        "RSI@tv-basicstudies",
        "MACD@tv-basicstudies",
      ],
    });

    const widgetDiv = document.createElement("div");
    widgetDiv.className = "tradingview-widget-container__widget";
    widgetDiv.style.height = "100%";
    widgetDiv.style.width = "100%";

    containerRef.current.appendChild(widgetDiv);
    containerRef.current.appendChild(script);
  }, [symbol]); // symbol 바뀌면 차트 재생성

  return (
    <div ref={containerRef} style={{ height: "100%", width: "100%" }} />
  );
}