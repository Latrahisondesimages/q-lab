/*
 * Q-Lab 위젯 카탈로그 + 초기 레이아웃
 *
 * 디터 람스 원칙 적용:
 * 원칙 2 — 유용한 것만 존재한다
 * 원칙 4 — 크기 자체가 중요도를 말한다
 * 원칙 10 — 가능한 한 적게
 *
 * 크기 규칙:
 * L(12칸) = 가장 중요한 것. 한 줄 전체를 차지할 가치가 있는 것만.
 * M(6칸)  = 자주 보는 것. 한 줄에 둘.
 * S(3칸)  = 한눈에 확인하는 것. 한 줄에 넷.
 *
 * 초기 배치 논리:
 * "트레이더가 화면을 열었을 때 눈이 가는 순서"
 * 1. 차트 (지금 시장이 어떻게 움직이나)
 * 2. 내 포트폴리오 (나는 어떤 상태인가)
 * 3. 매수/매도 신호 (지금 사야 하나 팔아야 하나)
 * 4. 뉴스 (왜 움직이나)
 */

export const WIDGET_CATALOG = {
  chart: {
    id: "chart", name: "차트", description: "TradingView 실시간 차트",
    defaultLayout: { w: 6, h: 1, minW: 3, minH: 1 },
    icon: "📈", category: "핵심",
  },
  technical: {
    id: "technical", name: "매수/매도", description: "기술적 분석 매수·매도 신호",
    defaultLayout: { w: 3, h: 1, minW: 3, minH: 1 },
    icon: "🎯", category: "핵심",
  },
  portfolio: {
    id: "portfolio", name: "포트폴리오", description: "보유종목 관리",
    defaultLayout: { w: 3, h: 1, minW: 3, minH: 1 },
    icon: "💼", category: "핵심",
  },
  search: {
    id: "search", name: "검색", description: "종목 검색",
    defaultLayout: { w: 3, h: 1, minW: 3, minH: 1 },
    icon: "🔍", category: "핵심",
  },
  news: {
    id: "news", name: "뉴스", description: "종목별 뉴스",
    defaultLayout: { w: 6, h: 1, minW: 3, minH: 1 },
    icon: "📰", category: "핵심",
  },
  alerts: {
    id: "alerts", name: "알림", description: "가격 변동 알림",
    defaultLayout: { w: 3, h: 1, minW: 3, minH: 1 },
    icon: "🔔", category: "도구",
  },
  pnl: {
    id: "pnl", name: "손익", description: "일간 손익",
    defaultLayout: { w: 3, h: 1, minW: 3, minH: 1 },
    icon: "📊", category: "분석",
  },
  aiAnalysis: {
    id: "aiAnalysis", name: "AI 분석", description: "재무제표 분석",
    defaultLayout: { w: 6, h: 1, minW: 3, minH: 1 },
    icon: "🤖", category: "분석",
  },
  screener: {
    id: "screener", name: "스크리너", description: "종목 필터링",
    defaultLayout: { w: 12, h: 1, minW: 6, minH: 1 },
    icon: "⚡", category: "도구",
  },
  risk: {
    id: "risk", name: "리스크", description: "리스크 지표",
    defaultLayout: { w: 3, h: 1, minW: 3, minH: 1 },
    icon: "🛡️", category: "분석",
  },
};

/*
 * 초기 레이아웃 — 디터 람스의 시선
 *
 * "무엇이 가장 중요한가?"
 * → 차트. 시장의 현재. L 사이즈로 가장 넓게.
 *
 * "그 다음은?"
 * → 내 상태(포트폴리오) + 행동(매수/매도). 차트 옆에 S로 나란히.
 *
 * "왜 움직이나?"
 * → 뉴스. M 사이즈. 읽을 공간이 필요하다.
 *
 * "나머지는?"
 * → 검색과 알림. S. 필요할 때만 쓴다.
 *
 * ┌─────────────────────┬──────┬──────┐
 * │                     │매수/ │포트  │
 * │    차트 (M=6)       │매도  │폴리오│  ← 행 1
 * │                     │(S=3) │(S=3) │
 * ├───────────────┬─────┴──────┴──────┤
 * │               │                   │
 * │  뉴스 (M=6)   │  검색(S=3)+알림(S=3) │  ← 행 2
 * │               │                   │
 * └───────────────┴───────────────────┘
 *
 * 6개 위젯, S/M만 사용, 한 화면에 전부.
 * L은 스크리너처럼 "추가"할 때만.
 */
export const DEFAULT_LAYOUT = [
  // 행 1: 차트(M) + 타점(S) + 포트폴리오(S) = 6+3+3 = 12
  { i: "chart",     x: 0, y: 0, w: 6, h: 1 },
  { i: "technical", x: 6, y: 0, w: 3, h: 1 },
  { i: "portfolio", x: 9, y: 0, w: 3, h: 1 },

  // 행 2: 뉴스(M) + 검색(S) + 알림(S) = 6+3+3 = 12
  { i: "news",      x: 0, y: 1, w: 6, h: 1 },
  { i: "search",    x: 6, y: 1, w: 3, h: 1 },
  { i: "alerts",    x: 9, y: 1, w: 3, h: 1 },
];

export const DEFAULT_WIDGETS = ["chart", "technical", "portfolio", "news", "search", "alerts"];