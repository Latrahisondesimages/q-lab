"use client";
import Glass from "./ui/Glass";
import Dot from "./ui/Dot";
import { C, S, R } from "../lib/tokens";

export default function TopBar({ editMode, connected, onToggleEdit, onReset, onAddWidget }) {
  return (
    <Glass style={{
      margin: `6px 8px 0`, padding: `7px ${S.xl}px`, borderRadius: R.xl,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      flexShrink: 0,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: S.md }}>
        <Dot color={connected ? C.green : C.orange} pulse={connected} />
        <span style={{ fontSize: 16, fontWeight: 600, letterSpacing: -0.4, color: C.lp }}>Q-Lab</span>
        <span style={{
          fontSize: 11, color: C.ls, padding: `1px ${S.sm}px`,
          borderRadius: R.sm, background: "rgba(0,0,0,0.03)",
        }}>NASDAQ</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        {editMode && (
          <>
            <button onClick={onAddWidget} style={{
              padding: `4px ${S.md}px`, borderRadius: R.md, border: "none",
              background: C.green, color: "#FFF", fontSize: 13, fontWeight: 600,
              cursor: "pointer", fontFamily: C.font,
            }}>＋</button>
            <button onClick={onReset} style={{
              padding: `4px ${S.md}px`, borderRadius: R.md, border: "none",
              background: "rgba(0,0,0,0.04)", color: C.ls, fontSize: 13,
              cursor: "pointer", fontFamily: C.font,
            }}>초기화</button>
          </>
        )}
        <button onClick={onToggleEdit} style={{
          padding: `4px ${S.lg}px`, borderRadius: R.md, border: "none",
          background: editMode ? C.accent : "rgba(0,0,0,0.04)",
          color: editMode ? "#FFF" : C.accent,
          fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: C.font,
        }}>{editMode ? "완료" : "편집"}</button>
      </div>
    </Glass>
  );
}