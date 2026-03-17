"use client";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useWidgetLayout } from "./hooks/useWidgetLayout";
import { useAlpacaRealtime } from "./hooks/useAlpaca";
import TopBar from "./components/TopBar";
import StatusBar from "./components/StatusBar";
import WidgetGrid from "./components/WidgetGrid";
import WidgetPicker from "./components/WidgetPicker";
import { C } from "./lib/tokens";

export default function App() {
  const [mounted, setMounted] = useState(false);
  const [selectedSymbol, setSelectedSymbol] = useState("QQQ");
  const [showPicker, setShowPicker] = useState(false);

  const {
    layout, activeWidgets, editMode,
    setEditMode, onLayoutChange, addWidget, removeWidget, resetLayout
  } = useWidgetLayout();

  const symbols = useMemo(() =>
    ["QQQ","NVDA","AAPL","MSFT","GOOGL","META","AMZN","AVGO","TSLA","AMD","NFLX"], []);
  const { prices: alpacaPrices, connected } = useAlpacaRealtime(symbols);

  const livePrices = useMemo(() => {
    const m = {};
    Object.keys(alpacaPrices).forEach(s => {
      if (alpacaPrices[s]?.price) m[s] = alpacaPrices[s].price;
    });
    return m;
  }, [alpacaPrices]);

  const handleSelect = useCallback(s => setSelectedSymbol(s), []);
  const handleToggle = useCallback(() => setEditMode(p => !p), [setEditMode]);

  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  return (
    <div
   style={{
    height: "100vh", display: "flex", flexDirection: "column",
    WebkitUserSelect: "none", userSelect: "none",
      background: C.surface, fontFamily: C.font, overflow: "hidden",
      position: "relative",
    }}>
      {/* 편집 모드: 배경 블러 오버레이 */}
      {editMode && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 5,
          background: "rgba(242,242,247,0.6)",
          backdropFilter: "blur(3px)",
          WebkitBackdropFilter: "blur(3px)",
          pointerEvents: "none",
          transition: "opacity 0.4s ease",
        }} />
      )}

      <div style={{ position: "relative", zIndex: 10, display: "flex", flexDirection: "column", height: "100%" }}>
        <TopBar
          editMode={editMode} connected={connected}
          onToggleEdit={handleToggle} onReset={resetLayout}
          onAddWidget={() => setShowPicker(true)}
        />

        {showPicker && (
          <div onClick={() => setShowPicker(false)} style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.2)",
            backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)",
            zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center",
            animation: "fadeIn 0.25s cubic-bezier(0.25,1,0.5,1) both",
          }}>
            <div onClick={e => e.stopPropagation()} style={{ maxWidth: 480, width: "92%" }}>
              <WidgetPicker activeWidgets={activeWidgets} onAdd={addWidget} onClose={() => setShowPicker(false)} />
            </div>
          </div>
        )}

        <div style={{ flex: 1, padding: "6px 8px", overflow: "auto" }}>
          <WidgetGrid
            layout={layout} activeWidgets={activeWidgets} editMode={editMode}
            onLayoutChange={onLayoutChange} onRemoveWidget={removeWidget}
            selectedSymbol={selectedSymbol} onSelectSymbol={handleSelect}
            livePrices={livePrices}
          />
        </div>

        <StatusBar connected={connected} widgetCount={activeWidgets.length} />
      </div>
    </div>
  );
}