/* 공통 장식: 눈송이 · 컨페티 · 일러스트 · 키링 · 오너먼트 · 안내 문구 */
import React, { useMemo, useId } from "react";
import { Coffee, Star, TreePine, Info } from "lucide-react";
import { C } from "./theme.js";

/* ---------- 커스텀 아이콘 (목도리 · 장갑) ---------- */
const ScarfIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 5.5c3 2.2 13 2.2 16 0v4c-3 2.2-13 2.2-16 0z" />
    <path d="M12.5 11.2V19l3.5-1.2v-7" />
    <path d="M13 19v2M14.7 18.5v2M16 17.9v2" />
  </svg>
);
const MittenIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M7 17.5V9a4 4 0 0 1 8 0v2.5l1.6-1.6a1.6 1.6 0 0 1 2.3 2.3L15 16.2v1.3" />
    <rect x="6" y="17.5" width="10" height="3.5" rx="1" />
  </svg>
);

export const ORN = [
  { id: "coffee", label: "핫초코", c: "#8A4B2A", Icon: Coffee },
  { id: "scarf", label: "목도리", c: "#B8322F", Icon: ScarfIcon },
  { id: "mitten", label: "장갑", c: "#2F6B4F", Icon: MittenIcon },
  { id: "star", label: "별", c: "#C9952F", Icon: Star },
  { id: "tree", label: "트리", c: "#1F4D3A", Icon: TreePine },
];
export const ornOf = (id) => ORN.find((o) => o.id === id) || ORN[0];

export const TREE_SLOTS = [
  [150, 104], [117, 124], [183, 121], [128, 174], [173, 180], [97, 196],
  [205, 196], [150, 222], [88, 262], [128, 266], [174, 268], [214, 259],
];


/* ---------- 배경: 눈송이 ---------- */
export function Snow() {
  const flakes = useMemo(
    () => Array.from({ length: typeof window !== "undefined" && window.innerWidth < 640 ? 28 : 44 }, () => ({
      left: Math.random() * 100, size: 2 + Math.random() * 4.5, dur: 9 + Math.random() * 13,
      delay: -Math.random() * 22, drift: Math.random() * 60 - 30, op: 0.3 + Math.random() * 0.6,
    })), []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(closest-side, rgba(242,201,125,.35), transparent)" }} />
      {flakes.map((f, i) => (
        <span key={i} className="wc-snowflake absolute top-0 rounded-full bg-white"
          style={{ left: `${f.left}%`, width: f.size, height: f.size, opacity: f.op, filter: f.size > 5 ? "blur(1px)" : "none",
            animation: `wc-snow ${f.dur}s linear ${f.delay}s infinite`, "--drift": `${f.drift}px` }} />
      ))}
    </div>
  );
}

/* ---------- 컨페티 ---------- */
export function makeBurst(big = true) {
  const colors = [C.red, C.gold, C.cream, "#ffffff", "#7BC59A", "#F59E7A"];
  const n = big ? 54 : 22;
  return {
    id: Date.now() + Math.random(),
    parts: Array.from({ length: n }, (_, i) => {
      const a = Math.random() * Math.PI * 2;
      const v = (big ? 140 : 90) + Math.random() * (big ? 220 : 120);
      const round = i % 3 === 0;
      return {
        dx: Math.cos(a) * v, dy: Math.sin(a) * v * 0.8 + 180 + Math.random() * 120,
        rot: Math.random() * 720 - 360, w: round ? 7 : 6 + Math.random() * 5, h: round ? 7 : 10 + Math.random() * 6,
        r: round ? "50%" : "2px", c: colors[i % colors.length], d: 1.2 + Math.random() * 0.7,
      };
    }),
  };
}
export function Confetti({ bursts }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      {bursts.map((b) => b.parts.map((p, i) => (
        <span key={`${b.id}-${i}`} className="wc-anim absolute"
          style={{ left: "50%", top: "38%", width: p.w, height: p.h, background: p.c, borderRadius: p.r,
            "--dx": `${p.dx}px`, "--dy": `${p.dy}px`, "--rot": `${p.rot}deg`,
            animation: `wc-conf ${p.d}s cubic-bezier(.15,.7,.3,1) forwards` }} />
      )))}
    </div>
  );
}

/* ---------- 일러스트: 불 켜진 겨울 집 ---------- */
export function NightHouse({ className = "" }) {
  return (
    <svg viewBox="0 0 360 210" className={className} role="img" aria-label="눈 내린 밤, 창문에 불이 켜진 작은 집">
      <defs>
        <radialGradient id="wc-warm" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FFE2A8" stopOpacity=".95" />
          <stop offset=".45" stopColor="#F2C97D" stopOpacity=".45" />
          <stop offset="1" stopColor="#F2C97D" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wc-hill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#245640" /><stop offset="1" stopColor="#143326" />
        </linearGradient>
      </defs>
      <circle cx="298" cy="42" r="26" fill="#FBF6EC" opacity=".12" />
      <circle cx="298" cy="42" r="15" fill="#FBF6EC" />
      {[[40, 30], [90, 18], [150, 36], [220, 22], [250, 60], [60, 70], [330, 90]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 2 ? 1.6 : 1.1} fill="#FBF6EC" className="wc-anim" style={{ animation: `wc-twinkle ${2 + i * 0.4}s ease-in-out ${i * 0.3}s infinite` }} />
      ))}
      <path d="M0 150 Q70 112 150 136 T360 120 V210 H0Z" fill="url(#wc-hill)" />
      <circle cx="168" cy="132" r="70" fill="url(#wc-warm)" />
      <path d="M118 102 L180 56 L242 102Z" fill="#2B1A14" />
      <path d="M116 103 L180 54 L244 103" fill="none" stroke="#FBF6EC" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="206" y="62" width="15" height="30" fill="#3A221A" />
      <rect x="203" y="58" width="21" height="6" rx="2" fill="#FBF6EC" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx="214" cy="50" r="6" fill="#FBF6EC" opacity=".5" className="wc-anim" style={{ animation: `wc-smoke 3s ease-out ${i}s infinite` }} />
      ))}
      <rect x="128" y="100" width="104" height="72" fill="#8E2724" />
      <rect x="128" y="100" width="104" height="8" fill="#000" opacity=".18" />
      <rect x="146" y="116" width="40" height="32" rx="3" fill="#F2C97D" />
      <rect x="146" y="116" width="40" height="32" rx="3" fill="none" stroke="#3A221A" strokeWidth="3" />
      <path d="M166 116 V148 M146 132 H186" stroke="#3A221A" strokeWidth="2.5" />
      <rect x="198" y="126" width="22" height="46" rx="2" fill="#3A221A" />
      <circle cx="215" cy="150" r="1.8" fill="#F2C97D" />
      <path d="M0 176 Q90 158 180 170 T360 166 V210 H0Z" fill="#FBF6EC" />
      {[[52, 150], [300, 146]].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x} ${y - 46} L${x - 20} ${y} H${x + 20}Z`} fill="#1F4D3A" />
          <path d={`M${x} ${y - 46} L${x - 9} ${y - 25} L${x + 9} ${y - 25}Z`} fill="#FBF6EC" opacity=".85" />
          <rect x={x - 3} y={y} width="6" height="10" fill="#3A221A" />
        </g>
      ))}
    </svg>
  );
}

/* ---------- 터니 키링 (아크릴 키링 + 금속 링 + '+1℃' 참) ---------- */
const DROP = "M60 72 C46 88 30 104 30 122 a30 30 0 0 0 60 0 C90 104 74 88 60 72 Z";
export function Turny({ size = 96, swing = true }) {
  const u = useId().replace(/:/g, "");
  const id = (k) => `${k}${u}`;
  const url = (k) => `url(#${id(k)})`;
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 120 168" role="img" aria-label="한정판 터니 키링" className="shrink-0 overflow-visible">
      <defs>
        <linearGradient id={id("m")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF4CC" /><stop offset=".38" stopColor="#E8BE63" /><stop offset=".72" stopColor="#B07E2A" /><stop offset="1" stopColor="#F3D58A" />
        </linearGradient>
        <radialGradient id={id("b")} cx=".4" cy=".42" r=".78">
          <stop offset="0" stopColor="#FFF3CF" /><stop offset=".42" stopColor="#F8D68C" /><stop offset=".82" stopColor="#EDB15A" /><stop offset="1" stopColor="#DC9440" />
        </radialGradient>
        <linearGradient id={id("s")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D54C40" /><stop offset="1" stopColor="#9C2725" /></linearGradient>
        <radialGradient id={id("t")} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#E0574A" /><stop offset="1" stopColor="#8E1F1E" /></radialGradient>
        <filter id={id("sh")} x="-30%" y="-20%" width="160%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="2.6" floodColor="#000" floodOpacity=".32" /></filter>
        <clipPath id={id("c")}><path d={DROP} /></clipPath>
      </defs>
      <g className={swing ? "wc-anim" : undefined} style={swing ? { transformOrigin: "60px 6px", animation: "wc-swing 3.4s ease-in-out infinite" } : undefined}>
        {/* 스플릿 링 */}
        <circle cx="60" cy="18" r="13" fill="none" stroke={url("m")} strokeWidth="3.4" />
        <path d="M48.6 24.5 A13 13 0 0 1 52 8.2" fill="none" stroke={url("m")} strokeWidth="3.4" strokeLinecap="round" transform="translate(1.6 .6)" />
        <path d="M49.5 11.5 A12 12 0 0 1 60 6" fill="none" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity=".75" />
        {/* +1℃ 참 */}
        <g filter={url("sh")} transform="rotate(-20 69 27.4)">
          <ellipse cx="69" cy="30.5" rx="2.4" ry="3.6" fill="none" stroke={url("m")} strokeWidth="1.8" />
          <circle cx="69" cy="44.5" r="9.6" fill={url("t")} stroke={url("m")} strokeWidth="2.2" />
          <circle cx="69" cy="35.9" r="1.4" fill="#FBF6EC" />
          <text x="69" y="47.5" textAnchor="middle" fontFamily="Pretendard,system-ui,sans-serif" fontSize="8.2" fontWeight="800" fill="#FBF6EC" letterSpacing="-.3">+1℃</text>
          <path d="M63 40 A7 7 0 0 1 67.5 37.5" fill="none" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity=".55" />
        </g>
        {/* 체인 */}
        <ellipse cx="60" cy="35.5" rx="3" ry="5" fill="none" stroke={url("m")} strokeWidth="2.2" />
        <rect x="58.9" y="39.5" width="2.2" height="10" rx="1.1" fill={url("m")} />
        <ellipse cx="60" cy="53" rx="3" ry="5" fill="none" stroke={url("m")} strokeWidth="2.2" />
        {/* 아크릴 판 */}
        <g filter={url("sh")}>
          <circle cx="60" cy="66" r="7.5" fill="#FFFDF6" />
          <path d={DROP} fill="#FFFDF6" stroke="#FFFDF6" strokeWidth="9" strokeLinejoin="round" />
          <rect x="64" y="138" width="10" height="20" rx="2.5" fill="#FFFDF6" stroke="#FFFDF6" strokeWidth="9" strokeLinejoin="round" transform="rotate(-8 69 147)" />
        </g>
        <circle cx="60" cy="65" r="2.3" fill="#0E241B" opacity=".55" />
        <circle cx="60" cy="60.5" r="4.4" fill="none" stroke={url("m")} strokeWidth="2" />
        {/* 터니 */}
        <path d={DROP} fill={url("b")} />
        <path d={DROP} fill="none" stroke="#C7832F" strokeWidth="1" opacity=".55" />
        <g clipPath={url("c")}><path d="M70 160 L98 100 L104 100 L76 160Z" fill="#fff" opacity=".16" /></g>
        <path d="M45 93 C39.5 101 36.5 108 36 115" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".75" />
        <circle cx="37.6" cy="121" r="1.5" fill="#fff" opacity=".75" />
        <ellipse cx="49" cy="119" rx="3.1" ry="3.9" fill="#2B1A14" />
        <ellipse cx="71" cy="119" rx="3.1" ry="3.9" fill="#2B1A14" />
        <circle cx="50.2" cy="117.5" r="1.15" fill="#fff" />
        <circle cx="72.2" cy="117.5" r="1.15" fill="#fff" />
        <ellipse cx="41.5" cy="127" rx="5" ry="2.8" fill="#F08C76" opacity=".6" />
        <ellipse cx="78.5" cy="127" rx="5" ry="2.8" fill="#F08C76" opacity=".6" />
        <path d="M56 126 Q60 130 64 126" fill="none" stroke="#2B1A14" strokeWidth="1.8" strokeLinecap="round" />
        {/* 목도리 */}
        <g transform="rotate(-8 69 147)">
          <rect x="64" y="138" width="10" height="19" rx="2.5" fill={url("s")} />
          <rect x="64" y="145" width="10" height="2" fill="#FBF6EC" opacity=".9" />
          <path d="M66.2 157 v3.6 M69 157 v3.6 M71.8 157 v3.6" stroke="#9C2725" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <path d="M31 130 Q60 145 89 130 L86.5 138.5 Q60 153 33.5 138.5 Z" fill={url("s")} />
        <path d="M32.4 134.3 Q60 149 87.6 134.3" fill="none" stroke="#FBF6EC" strokeWidth="1.7" opacity=".9" />
        <path d="M31.8 131.6 Q60 146.4 88.2 131.6 M33 137 Q60 151.4 87 137" fill="none" stroke="#7A1C1B" strokeWidth=".8" strokeDasharray="1.4 1.8" opacity=".55" />
      </g>
    </svg>
  );
}

/* ---------- 오너먼트 방울 ---------- */
export function Bauble({ orn, size = 40, ring = false }) {
  const o = ornOf(orn);
  const Icon = o.Icon;
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center rounded-full"
      style={{ width: size, height: size, background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,.55), transparent 38%), ${o.c}`,
        boxShadow: ring ? `0 0 0 3px ${C.gold}, 0 6px 14px rgba(0,0,0,.35)` : "0 4px 10px rgba(0,0,0,.28)" }}>
      <span className="absolute -top-[3px] left-1/2 h-[6px] w-[34%] -translate-x-1/2 rounded-sm" style={{ background: C.gold }} />
      <Icon size={Math.round(size * 0.48)} className="text-[#FBF6EC]" />
    </span>
  );
}

/* ---------- 쇼케이스 안내 ---------- */
export function ShowcaseNote({ className = "" }) {
  return (
    <p className={`flex items-start justify-center gap-1.5 text-center text-[12.5px] leading-snug text-[#FBF6EC]/60 ${className}`}>
      <Info size={14} className="mt-[1px] shrink-0" />
      <span>캠페인 쇼케이스용 데모예요. 결제·기부는 실제로 이루어지지 않아요.</span>
    </p>
  );
}
