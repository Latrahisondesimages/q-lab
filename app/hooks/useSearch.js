"use client";
import { useState, useCallback } from "react";

/*
 * NASDAQ 종목 검색 훅
 * Alpaca API로 종목 검색
 */
export function useSearch() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cache, setCache] = useState({});

  const search = useCallback(async (query) => {
    if (!query || query.length < 1) {
      setResults([]);
      return;
    }

    // 캐시에 있으면 바로 반환 (API 호출 절약)
    const q = query.toUpperCase();
    if (cache[q]) {
      setResults(cache[q]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `https://paper-api.alpaca.markets/v2/assets?status=active&asset_class=us_equity`,
        {
          headers: {
            "APCA-API-KEY-ID": process.env.NEXT_PUBLIC_ALPACA_KEY,
            "APCA-API-SECRET-KEY": process.env.NEXT_PUBLIC_ALPACA_SECRET,
          },
        }
      );
      const data = await res.json();

      // 티커 또는 회사명으로 필터링
      const filtered = data
        .filter(a =>
          a.tradable &&
          (a.symbol.includes(q) || a.name.toLowerCase().includes(query.toLowerCase()))
        )
        .slice(0, 10)
        .map(a => ({
          symbol: a.symbol,
          name: a.name,
          exchange: a.exchange,
        }));

      setResults(filtered);

      // 캐시에 저장
      setCache(prev => ({ ...prev, [q]: filtered }));
    } catch (e) {
      console.error("검색 실패:", e);
      setResults([]);
    }
    setLoading(false);
  }, [cache]);

  // 검색 초기화
  const clear = useCallback(() => {
    setResults([]);
  }, []);

  return { results, loading, search, clear };
}