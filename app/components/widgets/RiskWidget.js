"use client";
import { useMemo } from "react";
import { usePortfolio } from "../../hooks/usePortfolio";
import Num from "../ui/Num";
import Label from "../ui/Label";
import { C, S } from "../../lib/tokens";

/*
 * 리스크 지표 위젯
 * 포트폴리오 기반 리스크 계산
 * 원칙 2: 의사결정에 필요한 숫자만
 */
export default function RiskWidget({ livePrices }) {
  const { holdings, totalCost } = usePortfolio();

  const metrics = useMemo(() => {
    if (holdings.length === 0) return null;

    // 현재 평가액
    const totalValue = holdings.reduce((sum, h) => {
      const cur = livePrices?.[h.symbol] || h.avgPrice;
      return sum + h.shares * cur;
    }, 0);

    // 종목 수
    const count = holdings.length;

    // 최대 비중 종목
    const weights = holdings.map(h => {
      const cur = livePrices?.[h.symbol] || h.avgPrice;
      const val = h.shares * cur;
      return { symbol: h.symbol, weight: totalValue > 0 ? (val / totalValue * 100) : 0 };
    }).sort((a, b) => b.weight - a.weight);

    const maxWeight = weights[0];

    // 집중도 (상위 3종목 비중)
    const top3 = weights.slice(0, 3).reduce((s, w) => s + w.weight, 0);

    // 총 수익률
    const totalReturn = totalCost > 0 ? ((totalValue - totalCost) / totalCost * 100) : 0;

    return {
      totalValue,
      count,
      maxWeight,
      top3Concentration: top3,
      totalReturn,
      diversified: maxWeight?.weight < 30 && count >= 5,
    };
  }, [holdings, livePrices, totalCost]);

  if (!metrics) {
    return (
      <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: S.lg }}>
        <div style={{ color: C.lt, fontSize: 12, textAlign: "center" }}>
          포트폴리오에 종목을 추가하면<br />리스크 지표가 표시됩니다
        </div>
      </div>
    );
  }

  const rows = [
    { l: "종목 수", v: `${metrics.count}개`, g: metrics.count >= 5 },
    { l: "총 수익률", v: `${metrics.totalReturn.toFixed(1)}%`, g: metrics.totalReturn > 0 },
    { l: "최대 비중", v: `${metrics.maxWeight.symbol} ${metrics.maxWeight.weight.toFixed(1)}%`, g: metrics.maxWeight.weight < 30 },
    { l: "상위 3 집중도", v: `${metrics.top3Concentration.toFixed(1)}%`, g: metrics.top3Concentration < 70 },
    { l: "분산 상태", v: metrics.diversified ? "양호" : "집중", g: metrics.diversified },
  ];

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", padding: S.lg }}>
      <Label style={{ marginBottom: S.md }}>리스크 지표</Label>
      <div style={{ flex: 1 }}>
        {rows.map((m, i) => (
          <div key={i} style={{
            display: "flex", justifyContent: "space-between", padding: `${S.xs + 1}px 0`,
            borderBottom: i < rows.length - 1 ? `0.5px solid ${C.sepLight}` : "none",
          }}>
            <span style={{ fontSize: 11, color: C.ls }}>{m.l}</span>
            <span style={{
              fontSize: 12, fontWeight: 600, fontFamily: C.mono,
              color: m.g === true ? C.green : m.g === false ? C.orange : C.lp,
            }}>{m.v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}