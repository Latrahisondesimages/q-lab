"use client";
import { useMemo, useState, useCallback } from "react";
import Card from "./ui/Card";
import { C, R } from "../lib/tokens";

export default function WidgetWrapper({ children, editMode, onRemove }) {
  const [removing, setRemoving] = useState(false);

  const jiggle = useMemo(() => ({
    type: Math.random() > 0.5 ? "jiggle-a" : "jiggle-b",
    dur: (1.0 + Math.random() * 0.4).toFixed(2),
    delay: (Math.random() * 0.3).toFixed(2),
  }), []);

  const handleRemove = useCallback(() => {
    setRemoving(true);
    setTimeout(() => onRemove(), 250);
  }, [onRemove]);

  return (
    <div
      onMouseDown={e => { if (!editMode) e.stopPropagation(); }}
      onTouchStart={e => { if (!editMode) e.stopPropagation(); }}
      style={{
        height: "100%", position: "relative",
        animation: removing
          ? "shrinkOut 0.25s cubic-bezier(0.4, 0, 1, 1) forwards"
          : editMode
            ? `${jiggle.type} ${jiggle.dur}s ease-in-out ${jiggle.delay}s infinite`
            : "none",
        transition: "transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)",
      }}
    >
      <Card style={{
        height: "100%", overflow: "hidden",
        animation: "none",
      }}>
        {children}
      </Card>

      {editMode && !removing && (
        <button
          onMouseDown={e => e.stopPropagation()}
          onClick={e => { e.stopPropagation(); handleRemove(); }}
          style={{
            position: "absolute", top: -8, left: -8, zIndex: 20,
            width: 26, height: 26, borderRadius: "50%",
            background: "rgba(255,255,255,0.82)",
            backdropFilter: "blur(24px) saturate(180%)",
            WebkitBackdropFilter: "blur(24px) saturate(180%)",
            border: "none",
            boxShadow: "0 0 0 0.5px rgba(0,0,0,0.06), 0 2px 10px rgba(0,0,0,0.1)",
            color: C.red, fontSize: 18, fontWeight: 400,
            cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "transform 0.15s ease, background 0.15s ease",
          }}
          onMouseOver={e => {
            e.currentTarget.style.background = "rgba(255,59,48,0.1)";
            e.currentTarget.style.transform = "scale(1.1)";
          }}
          onMouseOut={e => {
            e.currentTarget.style.background = "rgba(255,255,255,0.82)";
            e.currentTarget.style.transform = "scale(1)";
          }}
        >−</button>
      )}
    </div>
  );
}