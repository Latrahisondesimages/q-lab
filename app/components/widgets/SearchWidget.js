"use client";
import { useEffect, useRef, memo } from "react";

/*
 * TradingView Screener
 */
const ScreenerWidget = memo(function ScreenerWidget() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    const widgetDiv = document.createElement("div");
    widgetDiv.className = "tradingview-widget-container__widget";
    widgetDiv.style.height = "100%";
    container.appendChild(widgetDiv);

    const script = document.createElement("script");
    script.type = "text/javascript";
    script.async = true;
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-screener.js";
    script.textContent = JSON.stringify({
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

    container.appendChild(script);
    return () => { if (container) container.innerHTML = ""; };
  }, []);

  return <div ref={containerRef} style={{ height: "100%", width: "100%" }} />;
});

export default ScreenerWidget;