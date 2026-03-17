"use client";
import { usePortfolio } from "../../hooks/usePortfolio";
import Num from "../ui/Num";
import Label from "../ui/Label";
import { C, S } from "../../lib/tokens";

/*
 * 오늘 손익 위젯
 * 포트폴리오의 총 미실현 손익을 표시
 * 원칙 6: 손실도 있는 그대로 빨간색
 */
export default function PnLWidget({ livePrices }) {
  const { holdings, totalCost } = usePortfolio();

  // 현재 평가액
  const totalValue = holdings.reduce((sum, h) => {
    const cur = livePrices?.[h.symbol] || h.avgPrice;
    return sum + h.shares * cur;
  }, 0);

  // 손익
  const pnl = totalValue - totalCost;
  const pnlPct = totalCost > 0 ? (pnl / totalCost * 100) : 0;

  // 종목별 손익 상위 3개
  const byStock = holdings.map(h => {
    const cur = livePrices?.[h.symbol] || h.avgPrice;
    const stockPnl = (cur - h.avgPrice) * h.shares;
    const stockPct = ((cur - h.avgPrice) / h.avgPrice * 100);
    return { symbol: h.symbol, pnl: stockPnl, pct: stockPct };
  }).sort((a, b) => Math.abs(b.pnl) - Math.abs(a.pnl));

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", padding: S.lg }}>
      <Label>오늘 손익</Label>

      {/* 총 손익 */}
      <div style={{ marginTop: S.sm }}>
        <Num v={pnl} prefix="$" sign size={22} weight={600} />
      </div>
      <div style={{ marginTop: 2 }}>
        <Num v={pnlPct} suffix="%" sign size={12} />
      </div>

      {/* 종목별 손익 */}
      <div style={{ flex: 1, overflow: "auto", marginTop: S.md }}>
        {holdings.length === 0 ? (
          <div style={{ color: C.lt, fontSize: 11, textAlign: "center", padding: S.lg }}>
            포트폴리오에 종목을 추가하세요
          </div>
        ) : (
          byStock.map((s, i) => (
            <div key={s.symbol} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: `${S.xs + 1}px 0`,
              borderBottom: i < byStock.length - 1 ? `0.5px solid ${C.sepLight}` : "none",
            }}>
              <span style={{ fontSize: 12, fontWeight: 500, fontFamily: C.font }}>{s.symbol}</span>
              <div style={{ display: "flex", gap: S.sm, alignItems: "center" }}>
                <Num v={s.pnl} prefix="$" sign size={11} weight={500} />
                <Num v={s.pct} suffix="%" sign size={10} style={{ opacity: 0.7 }} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}