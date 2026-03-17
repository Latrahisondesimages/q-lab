/*
 * OpenRouter AI 분석
 * 시장 데이터를 AI에게 보내서 분석을 받습니다.
 */

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const API_KEY = process.env.NEXT_PUBLIC_OPENROUTER_KEY;

// 빠른 분석용 (실시간 알림)
const FAST_MODEL = "nvidia/nemotron-3-super-120b-a12b:free";

// 심층 분석용 (전략 분석)
const DEEP_MODEL = "nvidia/nemotron-3-super-120b-a12b:free";

// 가장 저렴한 모델 (단순 분류)
const CHEAP_MODEL = "ometa-llama/llama-3.1-8b-instruct:free";


async function askAI(model, systemPrompt, userMessage) {
  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${API_KEY}`,
      "HTTP-Referer": "https://quant-lab.vercel.app", // 본인 사이트 URL
    },
    body: JSON.stringify({
      model: model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      max_tokens: 500, // 비용 절약: 응답 길이 제한
      temperature: 0.3, // 낮을수록 일관된 응답 (분석에 적합)
    }),
  });

  const data = await response.json();
  return data.choices[0].message.content;
}


/*
 * 사용 가능한 분석 함수들
 */

// 1. 시장 상황 요약 (실시간 — Haiku 사용, 빠르고 저렴)
export async function analyzeMarket(priceData, indicators) {
  return askAI(FAST_MODEL,
    `당신은 NASDAQ 퀀트 트레이딩 분석가입니다.
     데이터를 기반으로 간결하게 분석하세요.
     응답 형식: JSON {"signal": "buy|sell|hold", "confidence": 0-100, "reason": "한 줄 사유"}`,
    `현재가: $${priceData.price}
     RSI: ${indicators.rsi}
     MACD 히스토그램: ${indicators.macdHist}
     MA20 대비: ${priceData.price > indicators.ma20 ? "위" : "아래"}
     MA50 대비: ${priceData.price > indicators.ma50 ? "위" : "아래"}
     최근 5봉 추세: ${indicators.trend}`
  );
}

// 2. 전략 성과 분석 (심층 — Sonnet 사용, 더 정확)
export async function analyzeStrategy(strategyStats) {
  return askAI(DEEP_MODEL,
    `당신은 퀀트 전략 분석가입니다. 전략 성과를 평가하고 개선점을 제안하세요.`,
    `전략: ${strategyStats.name}
     샤프 비율: ${strategyStats.sharpe}
     소르티노: ${strategyStats.sortino}
     최대 낙폭: ${strategyStats.mdd}%
     승률: ${strategyStats.winRate}%
     총 거래: ${strategyStats.totalTrades}건
     수익률: ${strategyStats.return}%`
  );
}

// 3. 뉴스 영향 분석 (저렴 — GPT-4o mini)
export async function analyzeNews(headline, symbol) {
  return askAI(CHEAP_MODEL,
    `주식 뉴스 헤드라인이 ${symbol}에 미치는 영향을 분석하세요.
     응답: JSON {"impact": "positive|negative|neutral", "magnitude": 1-5, "summary": "한 줄"}`,
    headline
  );
}

// 4. 포트폴리오 리밸런싱 제안 (심층)
export async function suggestRebalance(portfolio) {
  return askAI(DEEP_MODEL,
    `퀀트 포트폴리오 매니저로서, 현재 포트폴리오를 분석하고 리밸런싱을 제안하세요.
     섹터 분산, 상관관계, 리스크 기여도를 고려하세요.`,
    `현재 포트폴리오:\n${portfolio.map(p =>
      `${p.symbol}: ${p.weight}% (손익 ${p.pnl}%)`
    ).join("\n")}`
  );
}