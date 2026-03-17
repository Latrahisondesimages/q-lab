"use client";
import { C, R } from "../../lib/tokens";

export default function Card({ children, style, onClick, className }) {
  return (
    <div onClick={onClick} className={className} style={{
      background: C.bg,
      borderRadius: R.xl,
      border: "none",
      boxShadow: "0 0.5px 0 0 rgba(0,0,0,0.04), 0 2px 8px rgba(0,0,0,0.06), 0 0 0 0.5px rgba(0,0,0,0.06)",
      ...style,
    }}>{children}</div>
  );
}