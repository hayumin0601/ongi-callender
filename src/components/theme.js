/* 색 · 전역 스타일 */
export const C = { g1: "#143326", g2: "#0E241B", cream: "#FBF6EC", red: "#B8322F", gold: "#F2C97D" };
export const won = (n) => Number(n || 0).toLocaleString("ko-KR");
export const santa = (n) => (/산타$/.test(n) ? n : `${n} 산타`);
/** 받침에 따라 조사를 붙임: josa("고려대", "이", "가") → "고려대가" */
export const josa = (w, withFinal, without) => {
  const c = String(w).charCodeAt(String(w).length - 1);
  const has = c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 > 0 : false;
  return `${w}${has ? withFinal : without}`;
};

export const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Gaegu:wght@400;700&display=swap');
.wc-root{font-family:'Pretendard',-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif;-webkit-font-smoothing:antialiased;word-break:keep-all}
.wc-hand{font-family:'Gaegu','Pretendard',cursive}
.wc-num{font-variant-numeric:tabular-nums;letter-spacing:-0.02em}
@keyframes wc-snow{0%{transform:translate3d(0,-12vh,0)}100%{transform:translate3d(var(--drift),112vh,0)}}
@keyframes wc-conf{0%{transform:translate(0,0) rotate(0);opacity:1}80%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--rot));opacity:0}}
@keyframes wc-pop{0%{transform:scale(.5);opacity:0}60%{transform:scale(1.15);opacity:1}100%{transform:scale(1)}}
@keyframes wc-rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes wc-fade{from{opacity:0}to{opacity:1}}
@keyframes wc-sheet{from{transform:translateY(100%)}to{transform:none}}
@keyframes wc-twinkle{0%,100%{opacity:.3}50%{opacity:1}}
@keyframes wc-smoke{0%{transform:translate(0,0) scale(.6);opacity:.55}100%{transform:translate(10px,-34px) scale(1.5);opacity:0}}
@keyframes wc-glow{0%,100%{box-shadow:0 0 18px rgba(242,201,125,.35),inset 0 0 26px rgba(255,214,140,.45)}50%{box-shadow:0 0 36px rgba(242,201,125,.7),inset 0 0 34px rgba(255,214,140,.65)}}
@keyframes wc-swing{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
@keyframes wc-spin{to{transform:rotate(360deg)}}
@keyframes wc-ring{0%,100%{box-shadow:0 0 0 2px #F2C97D,0 0 12px rgba(242,201,125,.45)}50%{box-shadow:0 0 0 2px #F2C97D,0 0 26px rgba(242,201,125,.9)}}
@keyframes wc-shine{from{transform:translateX(-120%) skewX(-20deg)}to{transform:translateX(260%) skewX(-20deg)}}
@keyframes wc-shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-7px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}
.wc-door{transform-origin:left center;transform-style:preserve-3d;transition:transform .9s cubic-bezier(.2,.8,.2,1)}
.wc-closed:hover .wc-door,.wc-closed:focus-visible .wc-door{transform:rotateY(-14deg)}
.wc-open .wc-door{transform:rotateY(-104deg);opacity:0;pointer-events:none;transition:transform .9s cubic-bezier(.2,.8,.2,1),opacity .35s ease .55s}
.wc-face{backface-visibility:hidden;-webkit-backface-visibility:hidden}
.wc-scroll::-webkit-scrollbar{display:none}.wc-scroll{scrollbar-width:none}
@media (prefers-reduced-motion: reduce){.wc-anim,.wc-snowflake{animation:none!important}.wc-door,.wc-rank-row{transition:none!important}}
.wc-hidden .wc-anim,.wc-hidden .wc-snowflake{animation-play-state:paused}
`;

