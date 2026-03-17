"use client";
import { useState } from "react";
import { useAI } from "../../hooks/useAI";
import Label from "../ui/Label";
import { C, S, R } from "../../lib/tokens";

/*
 * AI 재무 분석 위젯
 * 종목 선택 → 재무제표 분석 요청 → 결과 표시
 */
export default function AIAnalysisWidget({ symbol }) {
  const { analyzeFinancials, loading } = useAI();
  const [analysis, setAnalysis] = useState(null);
  const [analyzedSymbol, setAnalyzedSymbol] = useState(null);

  const handleAnalyze = async () => {
    if (!symbol) return;
    const result = await analyzeFinancials(symbol);
    setAnalysis(result);
    setAnalyzedSymbol(symbol);
  };

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", padding: S.lg }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: S.md }}>
        <Label>AI 재무 분석</Label>
        {symbol && (
          <button
            onClick={handleAnalyze}
            disabled={loading}
            style={{
              padding: `${S.xs}px ${S.md}px`, borderRadius: R.sm, border: "none",
              background: loading ? C.fq : C.accent, color: "#FFF",
              fontSize: 10, fontWeight: 600, cursor: loading ? "wait" : "pointer",
              fontFamily: C.font, opacity: loading ? 0.6 : 1,
            }}
          >{loading ? "분석 중..." : `${symbol} 분석`}</button>
        )}
      </div>

      <div style={{ flex: 1, overflow: "auto" }}>
        {!symbol && (
          <div style={{ color: C.lt, fontSize: 12, textAlign: "center", padding: S.xl }}>
            종목을 검색하거나 보유종목을 클릭하세요
          </div>
        )}
        {analysis && analyzedSymbol && (
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: S.sm }}>{analyzedSymbol}</div>
            <div style={{
              fontSize: 12, lineHeight: 1.7, color: C.lp, fontFamily: C.font,
              whiteSpace: "pre-wrap",
            }}>
              {analysis}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}