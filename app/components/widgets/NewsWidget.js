"use client";
import { useState, useEffect } from "react";
import { useAI } from "../../hooks/useAI";
import Label from "../ui/Label";
import { C, S } from "../../lib/tokens";

/*
 * 뉴스 위젯
 * 선택된 종목의 최근 뉴스를 AI가 요약
 */
export default function NewsWidget({ symbol }) {
  const { analyzeNews, loading } = useAI();
  const [news, setNews] = useState(null);
  const [newsSymbol, setNewsSymbol] = useState(null);

  // 종목이 바뀌면 자동으로 뉴스 로드
  useEffect(() => {
    if (symbol && symbol !== newsSymbol) {
      analyzeNews(symbol).then(result => {
        setNews(result);
        setNewsSymbol(symbol);
      });
    }
  }, [symbol]);

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", padding: S.lg }}>
      <Label style={{ marginBottom: S.md }}>
        {symbol ? `${symbol} 뉴스` : "뉴스"}
      </Label>

      <div style={{ flex: 1, overflow: "auto" }}>
        {loading && <div style={{ fontSize: 11, color: C.lt }}>뉴스 로딩 중...</div>}
        {!symbol && !loading && (
          <div style={{ color: C.lt, fontSize: 12, textAlign: "center", padding: S.xl }}>
            종목을 선택하면 최근 뉴스가 표시됩니다
          </div>
        )}
        {news && !loading && (
          <div style={{ fontSize: 12, lineHeight: 1.8, color: C.lp, fontFamily: C.font, whiteSpace: "pre-wrap" }}>
            {news}
          </div>
        )}
      </div>
    </div>
  );
}