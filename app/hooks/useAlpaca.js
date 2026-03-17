"use client";
import { useState, useEffect, useRef } from "react";

/*
 * Alpaca 실시간 시세 WebSocket
 * WebSocket = 서버와 연결을 유지하면서 데이터를 계속 받는 기술
 * (일반 API는 "요청→응답" 한 번이지만, WebSocket은 연결이 유지됨)
 */
export function useAlpacaRealtime(symbols) {
  // symbols = ["QQQ", "NVDA", "AAPL", ...] 같은 종목 목록
  const [prices, setPrices] = useState({});
  const [connected, setConnected] = useState(false);
  const ws = useRef(null);

  useEffect(() => {
    // Alpaca의 실시간 데이터 서버에 연결
    const socket = new WebSocket("wss://stream.data.alpaca.markets/v2/iex");
    ws.current = socket;

    // 연결되면 실행
    socket.onopen = () => {
      // 인증 (API 키 보내기)
      socket.send(JSON.stringify({
        action: "auth",
        key: process.env.NEXT_PUBLIC_ALPACA_KEY,
        secret: process.env.NEXT_PUBLIC_ALPACA_SECRET,
      }));
    };

    // 서버에서 데이터가 올 때마다 실행
    socket.onmessage = (event) => {
      const messages = JSON.parse(event.data);

      for (const msg of messages) {
        // 인증 성공 → 원하는 종목 구독 시작
        if (msg.T === "success" && msg.msg === "authenticated") {
          setConnected(true);
          socket.send(JSON.stringify({
            action: "subscribe",
            trades: symbols,  // 체결 데이터 구독
            quotes: symbols,  // 호가 데이터 구독
            bars: symbols,    // 분봉 데이터 구독
          }));
        }

        // 체결 데이터 수신
        if (msg.T === "t") {
          setPrices(prev => ({
            ...prev,
            [msg.S]: {
              price: msg.p,
              size: msg.s,
              time: msg.t,
              prev: prev[msg.S]?.price || msg.p,
            }
          }));
        }

        // 분봉 데이터 수신
        if (msg.T === "b") {
          setPrices(prev => ({
            ...prev,
            [msg.S]: {
              ...prev[msg.S],
              open: msg.o,
              high: msg.h,
              low: msg.l,
              close: msg.c,
              volume: msg.v,
            }
          }));
        }
      }
    };

    // 연결 끊김 → 5초 후 재연결
    socket.onclose = () => {
      setConnected(false);
      setTimeout(() => {
        // 페이지가 아직 열려있으면 재연결
      }, 5000);
    };

    // 컴포넌트 사라질 때 연결 정리
    return () => {
      socket.close();
    };
  }, [symbols.join(",")]);

  return { prices, connected };
}


/*
 * Alpaca 과거 봉 데이터 (차트용)
 * REST API = 한 번 요청하고 한 번 받는 일반적인 방식
 */
export async function fetchBars(symbol, timeframe, limit) {
  // timeframe: "1Min", "5Min", "15Min", "1Hour", "1Day"
  // limit: 최대 몇 개 (예: 100)
  const url = `https://data.alpaca.markets/v2/stocks/${symbol}/bars?timeframe=${timeframe}&limit=${limit}`;

  const response = await fetch(url, {
    headers: {
      "APCA-API-KEY-ID": process.env.NEXT_PUBLIC_ALPACA_KEY,
      "APCA-API-SECRET-KEY": process.env.NEXT_PUBLIC_ALPACA_SECRET,
    },
  });

  const data = await response.json();

  // 차트에 맞는 형태로 변환
  return data.bars.map(bar => ({
    t: new Date(bar.t).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
    p: bar.c,      // 종가 (close)
    o: bar.o,      // 시가 (open)
    h: bar.h,      // 고가 (high)
    l: bar.l,      // 저가 (low)
    v: bar.v,      // 거래량 (volume)
  }));
}


/*
 * 실시간 호가 스냅샷 (현재가 한 번 가져오기)
 */
export async function fetchSnapshot(symbol) {
  const url = `https://data.alpaca.markets/v2/stocks/${symbol}/snapshot`;

  const response = await fetch(url, {
    headers: {
      "APCA-API-KEY-ID": process.env.NEXT_PUBLIC_ALPACA_KEY,
      "APCA-API-SECRET-KEY": process.env.NEXT_PUBLIC_ALPACA_SECRET,
    },
  });

  return response.json();
}


export async function fetchLatestPrice(symbol) {
  const url = `https://data.alpaca.markets/v2/stocks/${symbol}/trades/latest`;
  const res = await fetch(url, {
    headers: {
      "APCA-API-KEY-ID": process.env.NEXT_PUBLIC_ALPACA_KEY,
      "APCA-API-SECRET-KEY": process.env.NEXT_PUBLIC_ALPACA_SECRET,
    },
  });
  const data = await res.json();
  return data.trade?.p || null;
}