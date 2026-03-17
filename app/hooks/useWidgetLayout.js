"use client";
import { useState, useEffect, useCallback } from "react";
import { DEFAULT_LAYOUT, DEFAULT_WIDGETS } from "../lib/widgetRegistry";

/*
 * 위젯 배치를 브라우저에 저장/복원
 * localStorage에 저장되므로 새로고침해도 유지
 */
export function useWidgetLayout() {
  const [layout, setLayout] = useState(DEFAULT_LAYOUT);
  const [activeWidgets, setActiveWidgets] = useState(DEFAULT_WIDGETS);
  const [editMode, setEditMode] = useState(false);

  // 브라우저에서 저장된 레이아웃 불러오기
  useEffect(() => {
    try {
      const savedLayout = localStorage.getItem("q-lab-layout");
      const savedWidgets = localStorage.getItem("q-lab-widgets");
      if (savedLayout) setLayout(JSON.parse(savedLayout));
      if (savedWidgets) setActiveWidgets(JSON.parse(savedWidgets));
    } catch (e) {
      // 저장된 게 없으면 기본값 사용
    }
  }, []);

  // 레이아웃 변경 시 자동 저장
  const onLayoutChange = useCallback((newLayout) => {
    setLayout(newLayout);
    try {
      localStorage.setItem("q-lab-layout", JSON.stringify(newLayout));
    } catch (e) {}
  }, []);

  // 위젯 추가
  const addWidget = useCallback((widgetId) => {
    if (activeWidgets.includes(widgetId)) return; // 이미 있으면 무시
    const updated = [...activeWidgets, widgetId];
    setActiveWidgets(updated);
    localStorage.setItem("q-lab-widgets", JSON.stringify(updated));
  }, [activeWidgets]);

  // 위젯 삭제
  const removeWidget = useCallback((widgetId) => {
    const updated = activeWidgets.filter(id => id !== widgetId);
    setActiveWidgets(updated);
    setLayout(prev => prev.filter(item => item.i !== widgetId));
    localStorage.setItem("q-lab-widgets", JSON.stringify(updated));
  }, [activeWidgets]);

  // 레이아웃 초기화 (기본값으로 복원)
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