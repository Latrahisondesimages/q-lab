"use client";
import { useState, useEffect, useCallback } from "react";

/*
 * 포트폴리오 CRUD (Create, Read, Update, Delete)
 * localStorage에 저장 — 서버 불필요
 *
 * 구조: [{ id, symbol, shares, avgPrice, addedAt }]
 * 금액은 $0에서 시작, 종목 추가하면 올라감
 */
export function usePortfolio() {
  const [holdings, setHoldings] = useState([]);

  // 저장된 데이터 불러오기
  useEffect(() => {
    try {
      const saved = localStorage.getItem("q-lab-portfolio");
      if (saved) setHoldings(JSON.parse(saved));
    } catch (e) {}
  }, []);

  // 변경될 때마다 자동 저장
  const save = (data) => {
    setHoldings(data);
    localStorage.setItem("q-lab-portfolio", JSON.stringify(data));
  };

  // 종목 추가
  const addHolding = useCallback((symbol, shares, avgPrice) => {
    const newHolding = {
      id: Date.now().toString(),  // 고유 ID (현재 시간)
      symbol: symbol.toUpperCase(),
      shares: Number(shares),
      avgPrice: Number(avgPrice),
      addedAt: new Date().toISOString(),
    };
    save([...holdings, newHolding]);
  }, [holdings]);

  // 종목 수정
  const updateHolding = useCallback((id, updates) => {
    save(holdings.map(h => h.id === id ? { ...h, ...updates } : h));
  }, [holdings]);

  // 종목 삭제
  const removeHolding = useCallback((id) => {
    save(holdings.filter(h => h.id !== id));
  }, [holdings]);

  // 전체 삭제
  const clearAll = useCallback(() => {
    save([]);
  }, []);

  // 총 투자금액 (매입가 기준)
  const totalCost = holdings.reduce((sum, h) => sum + h.shares * h.avgPrice, 0);

  return {
    holdings, addHolding, updateHolding, removeHolding, clearAll, totalCost
  };
}