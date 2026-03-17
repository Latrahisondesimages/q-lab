"use client";
import { useState } from "react";
import { usePortfolio } from "../../hooks/usePortfolio";
import Card from "../ui/Card";
import Num from "../ui/Num";
import Label from "../ui/Label";
import { C, S, R } from "../../lib/tokens";

/*
 * 포트폴리오 위젯
 * - $0에서 시작
 * - 종목 추가하면 금액 올라감
 * - 실시간 현재가 × 수량 = 평가액
 * - 작은 글씨로 손익비 표시
 */
export default function PortfolioWidget({ livePrices, onSelectSymbol }) {
  const { holdings, addHolding, removeHolding, totalCost } = usePortfolio();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ symbol: "", shares: "", avgPrice: "" });

  // 현재 평가액 계산
  const totalValue = holdings.reduce((sum, h) => {
    const currentPrice = livePrices?.[h.symbol] || h.avgPrice;
    return sum + h.shares * currentPrice;
  }, 0);

  // 총 손익
  const totalPnl = totalValue - totalCost;
  const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost * 100) : 0;

  // 종목 추가 처리
  const handleAdd = () => {
    if (!formData.symbol || !formData.shares || !formData.avgPrice) return;
    addHolding(formData.symbol, formData.shares, formData.avgPrice);
    setFormData({ symbol: "", shares: "", avgPrice: "" });
    setShowForm(false);
  };

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", padding: S.lg }}>
      {/* 총 평가액 */}
      <div style={{ marginBottom: S.md }}>
        <Label>포트폴리오</Label>
        <div style={{ marginTop: S.xs }}>
          <Num v={totalValue} prefix="$" size={22} weight={600} />
        </div>
        {/* 작은 글씨 손익비 */}
        <div style={{ marginTop: 2, display: "flex", gap: S.sm }}>
          <Num v={totalPnl} prefix="$" sign size={11} weight={500} />
          <Num v={totalPnlPct} suffix="%" sign size={11} />
        </div>
      </div>

      {/* 보유종목 목록 */}
      <div style={{ flex: 1, overflow: "auto" }}>
        {holdings.length === 0 ? (
          <div style={{ textAlign: "center", padding: S.xl, color: C.lt, fontSize: 12 }}>
            종목을 추가하면 포트폴리오가 시작됩니다
          </div>
        ) : (
          holdings.map(h => {
            const curPrice = livePrices?.[h.symbol] || h.avgPrice;
            const pnl = (curPrice - h.avgPrice) * h.shares;
            const pnlPct = ((curPrice - h.avgPrice) / h.avgPrice * 100);
            return (
              <div
                key={h.id}
                onClick={() => onSelectSymbol?.(h.symbol)}
                style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: `${S.sm}px 0`, cursor: "pointer",
                  borderBottom: `0.5px solid ${C.sepLight}`,
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, fontFamily: C.font }}>{h.symbol}</div>
                  <div style={{ fontSize: 10, color: C.lt, fontFamily: C.mono }}>{h.shares}주 · 평단 ${h.avgPrice}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <Num v={curPrice} prefix="$" size={13} weight={500} />
                  <div><Num v={pnlPct} suffix="%" sign size={10} /></div>
                </div>
                {/* 삭제 버튼 */}
                <button
                  onClick={(e) => { e.stopPropagation(); removeHolding(h.id); }}
                  style={{
                    background: "none", border: "none", cursor: "pointer",
                    color: C.lt, fontSize: 14, padding: "0 4px", marginLeft: S.sm,
                  }}
                >×</button>
              </div>
            );
          })
        )}
      </div>

      {/* 종목 추가 폼 */}
      {showForm ? (
        <div style={{ borderTop: `0.5px solid ${C.sepLight}`, paddingTop: S.md, marginTop: S.sm }}>
          <div style={{ display: "flex", gap: S.xs, marginBottom: S.sm }}>
            <input
              placeholder="티커 (예: NVDA)"
              value={formData.symbol}
              onChange={e => setFormData({ ...formData, symbol: e.target.value })}
              style={{
                flex: 1, padding: `${S.sm}px`, borderRadius: R.sm, fontSize: 12,
                border: `0.5px solid ${C.sepLight}`, fontFamily: C.mono,
                outline: "none", background: C.surface,
              }}
            />
            <input
              placeholder="수량"
              type="number"
              value={formData.shares}
              onChange={e => setFormData({ ...formData, shares: e.target.value })}
              style={{
                width: 60, padding: `${S.sm}px`, borderRadius: R.sm, fontSize: 12,
                border: `0.5px solid ${C.sepLight}`, fontFamily: C.mono,
                outline: "none", background: C.surface,
              }}
            />
            <input
              placeholder="매입가"
              type="number"
              step="0.01"
              value={formData.avgPrice}
              onChange={e => setFormData({ ...formData, avgPrice: e.target.value })}
              style={{
                width: 70, padding: `${S.sm}px`, borderRadius: R.sm, fontSize: 12,
                border: `0.5px solid ${C.sepLight}`, fontFamily: C.mono,
                outline: "none", background: C.surface,
              }}
            />
          </div>
          <div style={{ display: "flex", gap: S.xs }}>
            <button onClick={handleAdd} style={{
              flex: 1, padding: `${S.sm}px`, borderRadius: R.sm, border: "none",
              background: C.accent, color: "#FFF", fontSize: 12, fontWeight: 600,
              cursor: "pointer", fontFamily: C.font,
            }}>추가</button>
            <button onClick={() => setShowForm(false)} style={{
              padding: `${S.sm}px ${S.md}px`, borderRadius: R.sm, border: `0.5px solid ${C.sepLight}`,
              background: "transparent", color: C.ls, fontSize: 12, cursor: "pointer", fontFamily: C.font,
            }}>취소</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setShowForm(true)} style={{
          width: "100%", padding: `${S.sm}px`, borderRadius: R.sm,
          border: `0.5px dashed ${C.sepLight}`, background: "transparent",
          color: C.lt, fontSize: 11, cursor: "pointer", fontFamily: C.font,
          marginTop: S.sm,
        }}>+ 종목 추가</button>
      )}
    </div>
  );
}