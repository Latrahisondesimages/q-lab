"use client";
import { C, R } from "../../lib/tokens";

export default function Glass({ children, style, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: C.glass.fill,
      backdropFilter: C.blur,
      WebkitBackdropFilter: C.blur,
      boxShadow: C.glass.shadow,
      borderRadius: R.lg,
      border: `0.5px solid ${C.sepLight}`,
      ...style,
    }}>{children}</div>
  );
}