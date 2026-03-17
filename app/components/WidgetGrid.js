"use client";
import { useRef, useEffect, useState, useMemo, useCallback } from "react";
import ReactGridLayout from "react-grid-layout";
import WidgetWrapper from "./WidgetWrapper";
import { WIDGET_CATALOG } from "../lib/widgetRegistry";

import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

import PortfolioWidget from "./widgets/PortfolioWidget";
import PnLWidget from "./widgets/PnLWidget";
import ChartWidget from "./widgets/ChartWidget";
import TechnicalWidget from "./widgets/TechnicalWidget";
import SearchWidget from "./widgets/SearchWidget";
import AIAnalysisWidget from "./widgets/AIAnalysisWidget";
import NewsWidget from "./widgets/NewsWidget";
import ScreenerWidget from "./widgets/ScreenerWidget";
import AlertsWidget from "./widgets/AlertsWidget";
import RiskWidget from "./widgets/RiskWidget";

const WIDGETS = {
  portfolio: PortfolioWidget, pnl: PnLWidget, chart: ChartWidget,
  technical: TechnicalWidget, search: SearchWidget, aiAnalysis: AIAnalysisWidget,
  news: NewsWidget, screener: ScreenerWidget, alerts: AlertsWidget, risk: RiskWidget,
};

// 가로: S=3, M=6, L=12
const W_SNAPS = [3, 6, 12];
// 세로: S=1, M=2, L=3, XL=4, XXL=5, XXXL=6
const H_SNAPS = [1, 2, 3, 4, 5, 6];

function snapW(w) {
  let best = 3, minD = Infinity;
  for (const s of W_SNAPS) {
    const d = Math.abs(w - s);
    if (d < minD) { minD = d; best = s; }
  }
  return best;
}

function snapH(h) {
  return Math.max(1, Math.min(6, Math.round(h)));
}

const COLS = 12;

export default function WidgetGrid({
  layout, activeWidgets, editMode, onLayoutChange, onRemoveWidget,
  selectedSymbol, onSelectSymbol, livePrices,
}) {
  const ref = useRef(null);
  const [containerW, setContainerW] = useState(1200);
  const [containerH, setContainerH] = useState(700);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0) setContainerW(r.width);
      if (r.height > 0) setContainerH(r.height);
    };
    measure();
    const obs = new ResizeObserver(measure);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const margin = 8;
  const maxRow = useMemo(() => {
    let max = 1;
    layout.forEach(l => { max = Math.max(max, (l.y || 0) + (l.h || 1)); });
    return max;
  }, [layout]);

  const rowHeight = Math.max(Math.floor((containerH - margin * (maxRow + 1)) / maxRow), 100);

  const gridLayout = useMemo(() => activeWidgets.map(id => {
    const existing = layout.find(l => l.i === id);
    const cat = WIDGET_CATALOG[id];
    const def = cat?.defaultLayout || { w: 6, h: 1, minW: 3, minH: 1 };
    if (existing) return { ...existing, minW: 3, minH: 1, maxW: 12, maxH: 6 };
return { i: id, x: 0, y: Infinity, ...def, maxW: 12, maxH: 6 };
  }), [activeWidgets, layout]);

  const handleLayoutChange = useCallback((newLayout) => {
    onLayoutChange(newLayout);
  }, [onLayoutChange]);

  const handleResizeStop = useCallback((newLayout, oldItem, newItem) => {
  const snapped = newLayout.map(item =>
    item.i === newItem.i
      ? { ...item, w: snapW(newItem.w), h: snapH(newItem.h) }
      : item
  );
  onLayoutChange(snapped);
}, [onLayoutChange]);

  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <ReactGridLayout
        layout={gridLayout}
        cols={COLS}
        rowHeight={rowHeight}
        margin={[margin, margin]}
        width={containerW}
        isDraggable={editMode}
        isResizable={editMode}
        onLayoutChange={handleLayoutChange}
        onResizeStop={handleResizeStop}
        compactType="vertical"
        useCSSTransforms={true}
        resizeHandles={["e", "s", "se"]}
      >
        {activeWidgets.map(id => {
          const W = WIDGETS[id];
          if (!W) return null;
          return (
            <div key={id}>
              <WidgetWrapper editMode={editMode} onRemove={() => onRemoveWidget(id)}>
                <W symbol={selectedSymbol} onSelectSymbol={onSelectSymbol} livePrices={livePrices} />
              </WidgetWrapper>
            </div>
          );
        })}
      </ReactGridLayout>
    </div>
  );
}