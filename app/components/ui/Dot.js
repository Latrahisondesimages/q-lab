"use client";

export default function Dot({ color, pulse }) {
  return (
    <div style={{
      width: 5, height: 5, borderRadius: "50%", background: color, flexShrink: 0,
      animation: pulse ? "pulse 2s infinite" : "none"
    }} />
  );
}