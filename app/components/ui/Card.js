"use client";
import { C, R } from "../../lib/tokens";

export default function Card({ children, style, onClick, className }) {
  return (
    <div onClick={onClick} className={className} style={{
      background: C.bg,
      borderRadius: R.lg,
      border: `0.5px solid ${C.sepLight}`,
      boxShadow: "0 1px 3px #0000000A",
      ...style,
    }}>{children}</div>
  );
}