"use client";
import { WIDGET_CATALOG } from "../lib/widgetRegistry";
import { C, S, R } from "../lib/tokens";

export default function WidgetPicker({ activeWidgets, onAdd, onClose }) {
  const available = Object.values(WIDGET_CATALOG).filter(w => !activeWidgets.includes(w.id));
  const categories = [...new Set(available.map(w => w.category))];

  return (
    <div style={{
      background: C.bg, borderRadius: R.xxl,
      boxShadow: "0 24px 80px rgba(0,0,0,0.16), 0 0 0 0.5px rgba(0,0,0,0.06)",
      maxHeight: "75vh", overflow: "auto",
      animation: "fadeIn 0.25s cubic-bezier(0.25,1,0.5,1) both",
    }}>
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: `${S.lg}px ${S.xl}px`,
        borderBottom: `0.5px solid ${C.sepLight}`,
        position: "sticky", top: 0, background: C.bg, zIndex: 10,
        borderRadius: `${R.xxl}px ${R.xxl}px 0 0`,
      }}>
        <span style={{ fontSize: 17, fontWeight: 600, fontFamily: C.font, color: C.lp }}>위젯 추가</span>
        <button onClick={onClose} style={{
          width: 28, height: 28, borderRadius: "50%",
          background: C.fp, border: "none", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: C.ls, fontSize: 14, fontWeight: 600,
        }}>✕</button>
      </div>

      {available.length === 0 ? (
        <div style={{ padding: S.xxl, textAlign: "center", color: C.ls, fontSize: 15 }}>
          모든 위젯이 추가되어 있습니다
        </div>
      ) : (
        categories.map(cat => (
          <div key={cat} style={{ padding: `${S.lg}px ${S.xl}px` }}>
            <div style={{
              fontSize: 13, fontWeight: 600, color: C.ls,
              marginBottom: S.md, textTransform: "uppercase", letterSpacing: 0.5,
            }}>{cat}</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: S.md }}>
              {available.filter(w => w.category === cat).map(w => (
                <button key={w.id} onClick={() => { onAdd(w.id); }} style={{
                  padding: S.lg, borderRadius: R.xl, border: "none",
                  background: C.surface, cursor: "pointer", textAlign: "left",
                  transition: "all 0.2s cubic-bezier(0.25,1,0.5,1)",
                }}
                  onMouseOver={e => {
                    e.currentTarget.style.transform = "scale(1.02)";
                    e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.06)";
                  }}
                  onMouseOut={e => {
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <div style={{ fontSize: 28, marginBottom: S.sm }}>{w.icon}</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: C.lp }}>{w.name}</div>
                  <div style={{ fontSize: 12, color: C.ls, marginTop: S.xs, lineHeight: 1.4 }}>{w.description}</div>
                </button>
              ))}
            </div>
          </div>
        ))
      )}
      <div style={{ height: S.xl }} />
    </div>
  );
}