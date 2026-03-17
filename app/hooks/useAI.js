"use client";
import { useState, useCallback } from "react";

/*
 * OpenRouter AI 분석
 * 무료 모델 3개 역할 분리
 */
const MODELS = {
  deep: "arcee-ai/trinity-large-preview:free",   // 심층 분석
  fast: "openrouter/hunter-alpha",                // 실시간
  cheap: "arcee-ai/trinity-mini:free",            // 단순 분류
};

async function askAI(model, systemPrompt, userMessage) {
  try {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
      }),
    });
    const data = await res.json();
    return data.choices?.[0]?.message?.content || "분석 실패";
  } catch (e) {
    return "AI 서비스 연결 실패";
  }
}

export function useAI() {
  const [loading, setLoading] = useState(false);

  // 재무제표 분석
  const analyzeFinancials = useCallback(async (symbol) => {
    setLoading(true);
    const result = await askAI(
      MODELS.deep,
      `당신은 월스트리트 시니어 재무 분석가입니다.
       주어진 종목의 재무 상태를 분석하세요.
       응답은 한국어로, 300자 이내로 간결하게.
       포함할 항목: 매출 추세, 수익성, 부채 비율, 밸류에이션, 종합 의견`,
      `${symbol} 종목의 최근 재무제표를 분석해주세요.`
    );
    setLoading(false);
    return result;
  }, []);

  // 최근 뉴스 분석
  const analyzeNews = useCallback(async (symbol) => {
    setLoading(true);
    const result = await askAI(
      MODELS.fast,
      `당신은 금융 뉴스 분석가입니다.
       주어진 종목의 최근 주요 뉴스와 시장 영향을 요약하세요.
       응답은 한국어로, 3개 뉴스를 각 1-2줄로.
       형식: "📰 [뉴스 제목 요약] - [영향: 긍정/부정/중립]"`,
      `${symbol} 종목의 최근 주요 뉴스를 알려주세요.`
    );
    setLoading(false);
    return result;
  }, []);

  // 매수/매도 의견 (단순 분류)
  const getSignal = useCallback(async (symbol, rsi, macd) => {
    setLoading(true);
    const result = await askAI(
      MODELS.cheap,
      `기술적 지표를 기반으로 단순 분류만 하세요.
       응답 형식 (JSON만, 다른 텍스트 없이):
       {"signal":"buy|sell|hold","confidence":0-100,"reason":"한 줄 사유"}`,
      `종목: ${symbol}, RSI: ${rsi}, MACD 히스토그램: ${macd}`
    );
    setLoading(false);
    try { return JSON.parse(result); } catch { return { signal: "hold", confidence: 50, reason: result }; }
  }, []);

  return { analyzeFinancials, analyzeNews, getSignal, loading };
}