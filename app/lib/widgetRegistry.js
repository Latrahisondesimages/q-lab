/*
 * 위젯 카탈로그
 * 모든 위젯이 여기에 등록됨
 * 위젯 추가/삭제 메뉴에서 이 목록을 보여줌
 */

// 위젯 컴포넌트는 나중에 dynamic import로 불러옴
export const WIDGET_CATALOG = {
  portfolio: {
    id: "portfolio",
    name: "포트폴리오",
    description: "보유종목 관리, 실시간 평가액",
    defaultLayout: { w: 4, h: 5, minW: 3, minH: 3 },
    icon: "💼",
  },
  pnl: {
    id: "pnl",
    name: "오늘 손익",
    description: "일간 실현/미실현 손익",
    defaultLayout: { w: 2, h: 2, minW: 2, minH: 2 },
    icon: "📊",
  },
  search: {
    id: "search",
    name: "종목 검색",
    description: "NASDAQ 종목 검색, 매수/매도 타점, AI 분석",
    defaultLayout: { w: 4, h: 5, minW: 3, minH: 3 },
    icon: "🔍",
  },
  chart: {
    id: "chart",
    name: "차트",
    description: "TradingView 실시간 차트",
    defaultLayout: { w: 6, h: 5, minW: 4, minH: 3 },
    icon: "📈",
  },
  technical: {
    id: "technical",
    name: "매수/매도 타점",
    description: "TradingView 기술적 분석 게이지",
    defaultLayout: { w: 3, h: 4, minW: 2, minH: 3 },
    icon: "🎯",
  },
  aiAnalysis: {
    id: "aiAnalysis",
    name: "AI 재무 분석",
    description: "LLM 기반 재무제표 분석",
    defaultLayout: { w: 4, h: 4, minW: 3, minH: 3 },
    icon: "🤖",
  },
  news: {
    id: "news",
    name: "뉴스",
    description: "종목별 최신 뉴스",
    defaultLayout: { w: 4, h: 4, minW: 3, minH: 3 },
    icon: "📰",
  },
  screener: {
    id: "screener",
    name: "스크리너",
    description: "기술적 조건 종목 필터링",
    defaultLayout: { w: 6, h: 4, minW: 4, minH: 3 },
    icon: "⚡",
  },
  alerts: {
    id: "alerts",
    name: "알림",
    description: "RSI/MACD 기반 실시간 알림",
    defaultLayout: { w: 3, h: 4, minW: 2, minH: 2 },
    icon: "🔔",
  },
  risk: {
    id: "risk",
    name: "리스크 지표",
    description: "샤프, 소르티노, MDD 등",
    defaultLayout: { w: 3, h: 4, minW: 2, minH: 3 },
    icon: "🛡️",
  },
};

// 기본 레이아웃 (처음 접속 시)
export const DEFAULT_LAYOUT = [
  { i: "portfolio", x: 0, y: 0, w: 4, h: 5 },
  { i: "chart",     x: 4, y: 0, w: 5, h: 5 },
  { i: "technical", x: 9, y: 0, w: 3, h: 5 },
  { i: "search",    x: 0, y: 5, w: 4, h: 5 },
  { i: "aiAnalysis",x: 4, y: 5, w: 4, h: 5 },
  { i: "news",      x: 8, y: 5, w: 4, h: 5 },
];

// 기본으로 활성화된 위젯 목록
export const DEFAULT_WIDGETS = ["portfolio", "chart", "technical", "search", "aiAnalysis", "news"];