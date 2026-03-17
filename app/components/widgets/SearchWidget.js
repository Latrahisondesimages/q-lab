"use client";
import { useState, useEffect, useRef } from "react";
import Card from "../ui/Card";
import Num from "../ui/Num";
import Label from "../ui/Label";
import { C, S, R } from "../../lib/tokens";

/*
 * 주식 검색 위젯
 * 1. 종목 티커 입력 → Alpaca에서 실시간 가격 조회
 * 2. 클릭 → 차트 위젯에 심볼 전달
 * 3. AI 분석 & 뉴스 트리거
 */
export default function SearchWidget({ onSelectSymbol, livePrices }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  // 인기 종목 (기본 표시)
  const popular = ["NVDA", "AAPL", "MSFT", "GOOGL", "META", "AMZN", "TSLA", "AVGO", "AMD", "NFLX"];

  // Alpaca에서 종목 검색
  const searchSymbol = async (q) => {
    if (!q || q.length < 1) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `https://paper-api.alpaca.markets/v2/assets?status=active&asset_class=us_equity&exchange=NASDAQ`,
        {
          headers: {
            "APCA-API-KEY-ID": process.env.NEXT_PUBLIC_ALPACA_KEY,
            "APCA-API-SECRET-KEY": process.env.NEXT_PUBLIC_ALPACA_SECRET,
          },
        }
      );
      const data = await res.json();
      // 검색어로 필터링 (티커 또는 이름에 포함)
      const filtered = data
        .filter(a => a.symbol.includes(q.toUpperCase()) || a.name.toLowerCase().includes(q.toLowerCase()))
        .slice(0, 8);
      setResults(filtered);
    } catch (e) {
      console.error("검색 실패:", e);
    }
    setLoading(false);
  };

  // 타이핑할 때마다 검색 (300ms 딜레이)
  useEffect(() => {
    const timer = setTimeout(() => searchSymbol(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const displayList = query ? results : popular.map(s => ({ symbol: s, name: "" }));

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", padding: S.lg }}>
      <Label style={{ marginBottom: S.sm }}>종목 검색</Label>

      {/* 검색 입력 */}
      <input
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="티커 또는 회사명 (예: NVDA, Apple)"
        style={{
          width: "100%", padding: `${S.sm + 2}px ${S.md}px`, borderRadius: R.md,
          border: `0.5px solid ${C.sepLight}`, fontSize: 13, fontFamily: C.font,
          outline: "none", background: C.surface, marginBottom: S.md,
        }}
      />

      {/* 결과 목록 */}
      <div style={{ flex: 1, overflow: "auto" }}>
        {loading && <div style={{ fontSize: 11, color: C.lt, padding: S.sm }}>검색 중...</div>}
        {displayList.map((item, i) => {
          const sym = item.symbol || item;
          const price = livePrices?.[sym];
          return (
            <div
              key={sym + i}
              onClick={() => onSelectSymbol?.(sym)}
              style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: `${S.sm}px ${S.xs}px`, cursor: "pointer",
                borderBottom: `0.5px solid ${C.sepLight}`,
                borderRadius: R.sm,
                transition: "background 0.15s ease",
              }}
              onMouseOver={e => e.currentTarget.style.background = C.fq}
              onMouseOut={e => e.currentTarget.style.background = "transparent"}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, fontFamily: C.font }}>{sym}</div>
                {item.name && <div style={{ fontSize: 10, color: C.lt, marginTop: 1 }}>{item.name}</div>}
              </div>
              {price && <Num v={price} prefix="$" size={12} weight={500} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}