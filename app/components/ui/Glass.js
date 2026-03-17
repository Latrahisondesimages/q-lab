"use client";
import { C } from "../../lib/tokens";

export default function Label({ children, style }) {
  return (
    <span style={{
      fontSize: 13, fontWeight: 600, color: C.lp, fontFamily: C.font,
      letterSpacing: -0.08,
      ...style
    }}>{children}</span>
  );
}