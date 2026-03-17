"use client";
import { useState, useEffect, useCallback } from "react";
import { DEFAULT_LAYOUT, DEFAULT_WIDGETS, WIDGET_CATALOG } from "../lib/widgetRegistry";

export function useWidgetLayout() {
  const [layout, setLayout] = useState(DEFAULT_LAYOUT);
  const [activeWidgets, setActiveWidgets] = useState(DEFAULT_WIDGETS);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    try {
      const sl = localStorage.getItem("q-lab-layout");
      const sw = localStorage.getItem("q-lab-widgets");
      if (sl) setLayout(JSON.parse(sl));
      if (sw) setActiveWidgets(JSON.parse(sw));
    } catch (e) {}
  }, []);

  const onLayoutChange = useCallback((newLayout) => {
    setLayout(newLayout);
    try { localStorage.setItem("q-lab-layout", JSON.stringify(newLayout)); } catch (e) {}
  }, []);

  // 위젯 추가 — w 파라미터로 S/M/L 크기 지원
  const addWidget = useCallback((widgetId, customW) => {
    if (activeWidgets.includes(widgetId)) return;
    const updated = [...activeWidgets, widgetId];
    setActiveWidgets(updated);
    localStorage.setItem("q-lab-widgets", JSON.stringify(updated));

    // 레이아웃에 추가 (선택한 크기 적용)
    const cat = WIDGET_CATALOG[widgetId];
    const w = customW || cat?.defaultLayout?.w || 4;
    const newItem = {
      i: widgetId, x: 0, y: Infinity,
      w, h: 1,
      minW: cat?.defaultLayout?.minW || 2, minH: 1,
    };
    setLayout(prev => {
      const next = [...prev, newItem];
      localStorage.setItem("q-lab-layout", JSON.stringify(next));
      return next;
    });
  }, [activeWidgets]);

  const removeWidget = useCallback((widgetId) => {
    const updated = activeWidgets.filter(id => id !== widgetId);
    setActiveWidgets(updated);
    setLayout(prev => {
      const next = prev.filter(item => item.i !== widgetId);
      localStorage.setItem("q-lab-layout", JSON.stringify(next));
      localStorage.setItem("q-lab-widgets", JSON.stringify(updated));
      return next;
    });
  }, [activeWidgets]);

  const resetLayout = useCallback(() => {
    setLayout(DEFAULT_LAYOUT);
    setActiveWidgets(DEFAULT_WIDGETS);
    localStorage.removeItem("q-lab-layout");
    localStorage.removeItem("q-lab-widgets");
  }, []);

  return {
    layout, activeWidgets, editMode,
    setEditMode, onLayoutChange, addWidget, removeWidget, resetLayout
  };
}