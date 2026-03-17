/*
 * macOS 26 공식 디자인 토큰 (Light)
 * 이 파일 하나에서 모든 색상/폰트/간격을 관리
 * 원칙 8: 마지막 디테일까지 철저하다
 */

// 색상 — 정보를 전달할 때만 사용 (원칙 3)
export const C = {
  bg: "#FFFFFF",
  surface: "#F5F5F7",
  accent: "#0088FF",        // 유일한 강조색
  green: "#34C759",         // 상승
  red: "#FF383C",           // 하락
  orange: "#FF8D28",        // 주의
  lp: "#000000D9",          // 텍스트 1순위 (85%)
  ls: "#00000080",          // 텍스트 2순위 (50%)
  lt: "#00000040",          // 텍스트 3순위 (25%)
  lq: "#0000001A",          // 텍스트 4순위 (10%)
  fp: "#0000001A",          // 채우기 1순위
  fs: "#00000014",          // 채우기 2순위
  ft: "#0000000D",          // 채우기 3순위
  fq: "#00000008",          // 채우기 4순위
  sep: "#3C3C434A",         // 구분선
  sepLight: "#00000014",    // 얇은 구분선
  glass: {
    fill: "#FFFFFFB3",
    shadow: "0 8px 40px #0000001F, 0 0 8px 1px #00000033",
  },
  blur: "blur(40px) saturate(180%)",
  font: "'SF Pro Display','SF Pro Text',-apple-system,BlinkMacSystemFont,system-ui,sans-serif",
  mono: "'SF Mono','Fira Code',ui-monospace,monospace",
};

// 간격 — 4의 배수만 (원칙 8)
export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

// border-radius 체계 (원칙 8)
export const R = { sm: 6, md: 8, lg: 12, xl: 16, pill: 9999 };