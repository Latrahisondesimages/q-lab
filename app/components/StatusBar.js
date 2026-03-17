"use client";
import Dot from "./ui/Dot";
import { C, S } from "../lib/tokens";

export default function StatusBar({ connected, widgetCount }) {
  const utcH = new Date().getUTCHours();
  const utcM = new Date().getUTCMinutes();
  const mins = utcH * 60 + utcM;
  const isOpen = mins >= 870 && mins < 1260;

  return (
    <div style={{
      padding: `4px ${S.xl}px`, display: "flex", justifyContent: "space-between",
      fontSize: 11, fontFamily: C.font, color: C.ls, flexShrink: 0,
      borderTop: `0.5px solid ${C.sepLight}`, background: C.bg,
    }}>
      <div style={{ display: "flex", gap: S.lg, alignItems: "center" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
          <Dot color={connected ? C.green : C.orange} />{connected ? "Alpaca" : "대기"}
        </span>
        <span>{isOpen ? "● 개장" : "○ 폐장"}</span>
        <span>위젯 {widgetCount}</span>
      </div>
      <span style={{ color: C.lt }}>Q-Lab</span>
    </div>
  );
}