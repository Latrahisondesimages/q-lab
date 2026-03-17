"use client";
import { useState, useEffect } from "react";
import { usePortfolio } from "../../hooks/usePortfolio";
import Label from "../ui/Label";
import { C, S, R } from "../../lib/tokens";

export default function AlertsWidget({ livePrices }) {
  const { holdings } = usePortfolio();
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    if (!livePrices || holdings.length === 0) {
      setAlerts([{ id: "0", msg: "포트폴리오에 종목을 추가하면 알림이 표시됩니다", time: "", level: "info" }]);
      return;
    }
    const arr = [];
    holdings.forEach(h => {
      const cur = livePrices[h.symbol];
      if (!cur) return;
      const pct = ((cur - h.avgPrice) / h.avgPrice * 100);
      if (pct > 5) arr.push({ id: h.id + "u", msg: `${h.symbol} +${pct.toFixed(1)}% — 익절 검토`, time: "실시간", level: "positive" });
      if (pct < -3) arr.push({ id: h.id + "d", msg: `${h.symbol} ${pct.toFixed(1)}% — 손절 검토`, time: "실시간", level: "negative" });
    });
    if (arr.length === 0) arr.push({ id: "ok", msg: "특이사항 없음", time: "실시간", level: "info" });
    setAlerts(arr);
  }, [livePrices, holdings]);

  const removeAlert = (id) => setAlerts(prev => prev.filter(a => a.id !== id));
  const clearAll = () => setAlerts([]);

  const dot = { positive: C.green, negative: C.red, info: C.lt };

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", padding: S.lg }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: S.md }}>
        <Label>알림</Label>
        {alerts.length > 1 && (
          <button onClick={clearAll} style={{
            padding: `2px ${S.sm}px`, borderRadius: R.sm, border: "none",
            background: C.fp, color: C.ls, fontSize: 11, cursor: "pointer", fontFamily: C.font,
          }}>전체 삭제</button>
        )}
      </div>

      <div style={{ flex: 1, overflow: "auto" }}>
        {alerts.map(a => (
          <div key={a.id} style={{
            display: "flex", gap: S.sm, padding: `${S.sm}px 0`,
            borderBottom: `0.5px solid ${C.sepLight}`,
            alignItems: "flex-start",
          }}>
            <div style={{
              width: 6, height: 6, borderRadius: "50%",
              background: dot[a.level] || C.lt,
              marginTop: 5, flexShrink: 0,
            }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, lineHeight: 1.4, color: C.lp }}>{a.msg}</div>
              {a.time && <div style={{ fontSize: 11, color: C.lt, marginTop: 1 }}>{a.time}</div>}
            </div>
            {a.level !== "info" && (
              <button onClick={() => removeAlert(a.id)} style={{
                background: "none", border: "none", cursor: "pointer",
                color: C.lt, fontSize: 14, padding: "0 2px", flexShrink: 0,
              }}>×</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}