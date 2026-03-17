"use client";
import { C } from "../../lib/tokens";

export default function Label({ children, style }) {
  return (
    <span style={{
      fontSize: 10, fontWeight: 500, color: C.lt, fontFamily: C.font,
      letterSpacing: 0.6, textTransform: "uppercase", ...style
    }}>{children}</span>
  );
}