"use client";
import { C } from "../../lib/tokens";

// 숫자 표시 — 항상 monospace, 부호에 따라 색 자동 변경 (원칙 6: 정직)
export default function Num({ v, prefix = "", suffix = "", sign = false, size = 13, weight = 400, style = {} }) {
  const isNum = typeof v === "number";
  const color = sign && isNum ? (v > 0 ? C.green : v < 0 ? C.red : C.lt) : style.color || C.lp;
  const display = `${sign && isNum && v > 0 ? "+" : ""}${prefix}${isNum ? v.toLocaleString(undefined, { minimumFractionDigits: suffix === "%" ? 1 : 0, maximumFractionDigits: 2 }) : v}${suffix}`;
  return (
    <span style={{
      fontFamily: C.mono, fontSize: size, fontWeight: weight, color,
      letterSpacing: -0.3, fontVariantNumeric: "tabular-nums", ...style
    }}>{display}</span>
  );
}