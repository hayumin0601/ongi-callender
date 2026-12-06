import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { TOP_SCHOOLS, searchSchools, exactSchool } from "./schools.js";
import {
  Snowflake, CalendarDays, Trophy, MessagesSquare, Coffee, Star, TreePine, Gift, Flame,
  X, Check, Fingerprint, Link2, Download, Crown, ChevronUp, Sparkles, School, Search,
  Plus, Send, Heart, Lock, Home, ArrowRight, Mail, Wand2, Loader2, Droplet, Users, Flag, Trash2, Info,
} from "lucide-react";

/* 7일간의 온기 캘린더 — 화면 구성 요소 */

const C = { g1: "#143326", g2: "#0E241B", cream: "#FBF6EC", red: "#B8322F", gold: "#F2C97D" };
const PRICE = 1225;
const won = (n) => n.toLocaleString("ko-KR");
const santa = (n) => (/산타$/.test(n) ? n : `${n} 산타`);

export const BASE_SCHOOLS = [
  ["연세대", 742], ["고려대", 739], ["서울대", 731], ["성균관대", 726], ["한양대", 720], ["중앙대", 715],
  ["경희대", 711], ["한국외대", 706], ["이화여대", 702], ["서강대", 698], ["건국대", 694], ["부산대", 690],
];

const DAYS = [
  { d: 19, w: "토", title: "에너지 빈곤 이야기", icon: Home },
  { d: 20, w: "일", title: "자취방 난방비 공감 퀴즈", icon: Sparkles },
  { d: 21, w: "월", title: "겨울 일러스트 부적", icon: Star },
  { d: 22, w: "화", title: "등유 1L의 기적", icon: Droplet },
  { d: 23, w: "수", title: "아이의 손편지", icon: Mail },
  { d: 24, w: "목", title: "이브 응원 미션", icon: Heart },
  { d: 25, w: "금", title: "크리스마스 산타 인증", icon: Gift },
];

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

const ORN = [
  { id: "coffee", label: "핫초코", c: "#8A4B2A", Icon: Coffee },
  { id: "scarf", label: "목도리", c: "#B8322F", Icon: ScarfIcon },
  { id: "mitten", label: "장갑", c: "#2F6B4F", Icon: MittenIcon },
  { id: "star", label: "별", c: "#C9952F", Icon: Star },
  { id: "tree", label: "트리", c: "#1F4D3A", Icon: TreePine },
];
const ornOf = (id) => ORN.find((o) => o.id === id) || ORN[0];

const INIT_MSGS = [
  { id: 1, seq: 0, name: "고향 친구 도윤", orn: "mitten", text: "멀리서 응원해! 크리스마스에 따뜻한 소식 들려줘" },
  { id: 2, seq: 1, name: "동아리 선배 수아", orn: "star", text: "완주하고 키링 받으면 인증샷 꼭 올려줘" },
  { id: 3, seq: 2, name: "룸메 현우", orn: "scarf", text: "우리 방 보일러 틀 때마다 생각날 듯. 7일 완주 가보자고" },
  { id: 4, seq: 3, name: "같은 과 지윤", orn: "coffee", text: "핫초코 한 잔 값으로 누군가의 밤이 따뜻해진다니, 나도 바로 참여!" },
];

const TREE_SLOTS = [
  [150, 104], [117, 124], [183, 121], [128, 174], [173, 180], [97, 196],
  [205, 196], [150, 222], [88, 262], [128, 266], [174, 268], [214, 259],
];

const GLOBAL_CSS = `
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
.wc-door{transform-origin:left center;transform-style:preserve-3d;transition:transform .9s cubic-bezier(.2,.8,.2,1)}
.wc-closed:hover .wc-door,.wc-closed:focus-visible .wc-door{transform:rotateY(-14deg)}
.wc-open .wc-door{transform:rotateY(-104deg);opacity:0;pointer-events:none;transition:transform .9s cubic-bezier(.2,.8,.2,1),opacity .35s ease .55s}
.wc-face{backface-visibility:hidden;-webkit-backface-visibility:hidden}
.wc-scroll::-webkit-scrollbar{display:none}.wc-scroll{scrollbar-width:none}
@media (prefers-reduced-motion: reduce){.wc-anim,.wc-snowflake{animation:none!important}.wc-door,.wc-rank-row{transition:none!important}}
`;

/* ---------- 배경: 눈송이 ---------- */
function Snow() {
  const flakes = useMemo(
    () => Array.from({ length: 44 }, () => ({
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
function makeBurst(big = true) {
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
function Confetti({ bursts }) {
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
function NightHouse({ className = "" }) {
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

/* ---------- 터니 키링 ---------- */
function Turny({ size = 96 }) {
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 100 120" aria-label="한정판 터니 키링">
      <circle cx="50" cy="12" r="9" fill="none" stroke="#F2C97D" strokeWidth="3.5" />
      <path d="M50 21 V31" stroke="#F2C97D" strokeWidth="3" strokeDasharray="3 2" />
      <g className="wc-anim" style={{ transformOrigin: "50px 30px", animation: "wc-swing 3s ease-in-out infinite" }}>
        <path d="M50 30 C34 46 22 62 22 80 a28 28 0 0 0 56 0 C78 62 66 46 50 30Z" fill="#F2C97D" />
        <path d="M50 44 C40 56 34 66 34 79 a16 16 0 0 0 32 0 C66 66 60 56 50 44Z" fill="#FFE2A8" />
        <ellipse cx="41" cy="79" rx="2.6" ry="3.4" fill="#2B1A14" />
        <ellipse cx="59" cy="79" rx="2.6" ry="3.4" fill="#2B1A14" />
        <circle cx="35" cy="88" r="4" fill="#E8836B" opacity=".7" />
        <circle cx="65" cy="88" r="4" fill="#E8836B" opacity=".7" />
        <path d="M45 88 Q50 92 55 88" fill="none" stroke="#2B1A14" strokeWidth="2" strokeLinecap="round" />
        <path d="M24 95 Q50 104 76 95 L74 101 Q50 110 26 101Z" fill="#B8322F" />
        <rect x="58" y="99" width="7" height="14" rx="2" fill="#B8322F" transform="rotate(-10 61 106)" />
      </g>
    </svg>
  );
}

/* ---------- 오너먼트 방울 ---------- */
function Bauble({ orn, size = 40, ring = false }) {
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

/* ---------- 온보딩 ---------- */
function Onboarding({ onStart }) {
  const [nick, setNick] = useState("");
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState("");
  const [leaving, setLeaving] = useState(false);
  const query = q.trim();
  // 검색어가 없으면 상위 10개, 있으면 70개 목록에서 검색 (고른 학교는 항상 맨 앞에 유지)
  const found = query ? searchSchools(query) : TOP_SCHOOLS;
  const matches = picked && !found.includes(picked) ? [picked, ...found] : found;
  const canCustom = query.length >= 2 && !exactSchool(query) && picked !== query;
  const ready = nick.trim().length > 0 && picked;

  const submit = (e) => {
    e.preventDefault();
    if (!ready) return;
    setLeaving(true);
    setTimeout(() => Promise.resolve(onStart(nick.trim(), picked)).catch(() => setLeaving(false)), 420);
  };

  return (
    <div className={`relative z-10 mx-auto flex min-h-screen w-full max-w-[460px] flex-col justify-center px-5 py-8 transition-all duration-500 ${leaving ? "scale-[.97] opacity-0" : "opacity-100"}`}>
      <div className="wc-anim" style={{ animation: "wc-rise .7s ease-out both" }}>
        <NightHouse className="mx-auto w-full max-w-[360px]" />
        <div className="mt-5 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F2C97D]/40 bg-[#F2C97D]/10 px-3 py-1 text-[13px] font-semibold text-[#F2C97D]">
            <CalendarDays size={14} /> 12.19(토) – 12.25(금) · 크리스마스 D-7
          </span>
          <h1 className="mt-3 text-[38px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#FBF6EC]">7일간의<br />온기 캘린더</h1>
          <p className="mt-3 text-[16px] leading-relaxed text-[#FBF6EC]/75">내 방 보일러 1도 올릴 때,<br /><b className="font-bold text-[#F2C97D]">아이의 방에도 온기를</b></p>
        </div>
      </div>

      <form onSubmit={submit} className="wc-anim mt-6 rounded-[28px] bg-[#FBF6EC] p-5 text-[#143326] shadow-[0_20px_60px_rgba(0,0,0,.35)]" style={{ animation: "wc-rise .7s ease-out .12s both" }}>
        <label htmlFor="wc-nick" className="text-[14px] font-bold">내 닉네임</label>
        <input id="wc-nick" value={nick} maxLength={10} onChange={(e) => setNick(e.target.value)} placeholder="예: 겨울산타"
          className="mt-2 h-12 w-full rounded-2xl border border-[#143326]/15 bg-white px-4 text-[16px] outline-none transition focus:border-[#B8322F] focus:ring-4 focus:ring-[#B8322F]/15" />

        <label htmlFor="wc-school" className="mt-4 block text-[14px] font-bold">소속 대학교</label>
        <div className="relative mt-2">
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#143326]/40" />
          <input id="wc-school" value={q} onChange={(e) => setQ(e.target.value)} placeholder="학교 이름 검색 또는 직접 입력"
            className="h-12 w-full rounded-2xl border border-[#143326]/15 bg-white pl-11 pr-4 text-[16px] outline-none transition focus:border-[#B8322F] focus:ring-4 focus:ring-[#B8322F]/15" />
        </div>
        <p className="mt-2 text-[12.5px] text-[#143326]/50">
          {query ? (found.length ? `검색 결과 ${found.length}곳` : "목록에 없는 학교예요") : "자주 찾는 10곳 · 그 외 학교는 검색해 주세요 (70곳)"}
        </p>
        <div className="wc-scroll mt-2 flex max-h-[184px] flex-wrap gap-2 overflow-y-auto">
          {matches.map((s) => (
            <button type="button" key={s} onClick={() => setPicked(s)}
              className={`h-10 rounded-full border px-3.5 text-[14px] font-semibold transition ${picked === s ? "border-[#B8322F] bg-[#B8322F] text-white shadow-md" : "border-[#143326]/15 bg-white text-[#143326] hover:border-[#143326]/40"}`}>
              {s}
            </button>
          ))}
          {canCustom && (
            <button type="button" onClick={() => setPicked(query)}
              className="inline-flex h-10 items-center gap-1 rounded-full border border-dashed border-[#B8322F]/60 px-3.5 text-[14px] font-semibold text-[#B8322F] transition">
              <Plus size={15} /> ‘{query}’ 직접 입력
            </button>
          )}
          {query.length < 2 && !found.length && <p className="text-[13px] text-[#143326]/55">두 글자 이상 입력하면 직접 추가할 수 있어요</p>}
        </div>

        <button type="submit" disabled={!ready}
          className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#B8322F] text-[17px] font-bold text-white shadow-[0_10px_24px_rgba(184,50,47,.35)] transition enabled:hover:brightness-110 enabled:active:scale-[.98] disabled:cursor-not-allowed disabled:bg-[#143326]/20 disabled:shadow-none">
          내 온기 캘린더 만들기 <ArrowRight size={19} />
        </button>
        <p className="mt-3 text-center text-[13px] text-[#143326]/55">
          {picked ? <>‘<b className="text-[#143326]">{picked}</b>’ 대표 산타로 참여해요</> : "닉네임과 학교만 고르면 10초 만에 시작"}
        </p>
      </form>
      <ShowcaseNote className="mt-4" />
    </div>
  );
}

/* ---------- 온기 대시보드 ---------- */
function Dashboard({ count, nickname, school, schoolCount }) {
  const temp = 18 + count;
  const pct = (count / 7) * 100;
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-[#F2C97D]/20 bg-gradient-to-br from-[#1E4A37] to-[#0E241B] p-5 shadow-[0_20px_50px_rgba(0,0,0,.35)]">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-2xl transition-opacity duration-700" style={{ background: "radial-gradient(closest-side, rgba(242,201,125,.55), transparent)", opacity: 0.25 + count * 0.1 }} />
      <div className="relative flex items-center gap-5">
        {/* 온도계 */}
        <div className="relative flex shrink-0 flex-col items-center" aria-hidden>
          <div className="relative h-[132px] w-[26px] overflow-hidden rounded-t-full border-2 border-[#FBF6EC]/25 bg-[#FBF6EC]/10">
            {[1, 2, 3, 4, 5, 6].map((i) => (<span key={i} className="absolute right-0 h-px w-2 bg-[#FBF6EC]/30" style={{ bottom: `${(i / 7) * 100}%` }} />))}
            <div className="absolute bottom-0 left-0 right-0 transition-[height] duration-[1200ms] ease-out"
              style={{ height: `${8 + pct * 0.92}%`, background: "linear-gradient(to top, #B8322F, #E0714A 55%, #F2C97D)", boxShadow: "0 0 18px rgba(242,201,125,.6)" }} />
          </div>
          <div className="-mt-1 h-11 w-11 rounded-full border-2 border-[#FBF6EC]/25 bg-[#B8322F]" style={{ boxShadow: `0 0 ${12 + count * 4}px rgba(242,140,90,.7)` }} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex max-w-full items-center gap-1 truncate rounded-full bg-[#F2C97D] px-2.5 py-1 text-[12px] font-bold text-[#143326]">
              <School size={13} /> {school}
            </span>
            <span className="truncate text-[13px] text-[#FBF6EC]/65">{santa(nickname)}가 데운 아이의 방</span>
          </div>
          <div className="mt-2 flex items-end gap-2">
            <span key={temp} className="wc-anim wc-num text-[56px] font-extrabold leading-none text-[#F2C97D]" style={{ animation: "wc-pop .6s ease-out", textShadow: "0 0 24px rgba(242,201,125,.45)" }}>
              {temp}<span className="text-[26px]">℃</span>
            </span>
            <span className="mb-1.5 whitespace-nowrap text-[14px] text-[#FBF6EC]/60">현재 → 목표 25℃</span>
          </div>
          <div className="mt-3 grid grid-cols-7 gap-1" role="progressbar" aria-valuemin={18} aria-valuemax={25} aria-valuenow={temp} aria-label="아이의 방 온도">
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i} className="h-2.5 rounded-full transition-all duration-700"
                style={{ background: i < count ? "linear-gradient(90deg,#E0714A,#F2C97D)" : "rgba(251,246,236,.12)", boxShadow: i < count ? "0 0 10px rgba(242,201,125,.55)" : "none", transitionDelay: `${i * 40}ms` }} />
            ))}
          </div>
          <div className="mt-1 flex justify-between text-[12px] text-[#FBF6EC]/45"><span>18℃</span><span>25℃</span></div>
        </div>
      </div>

      <div className="relative mt-4 grid grid-cols-3 gap-2">
        {[
          { label: "누적 등유", v: `${count}L`, Icon: Droplet },
          { label: "보낸 온기", v: `${won(count * PRICE)}원`, Icon: Flame },
          { label: "우리 학교", v: `${won(schoolCount)}명`, Icon: Users },
        ].map(({ label, v, Icon }) => (
          <div key={label} className="rounded-2xl bg-[#FBF6EC]/[.07] px-3 py-2.5">
            <div className="flex items-center gap-1 text-[12px] text-[#FBF6EC]/55"><Icon size={13} />{label}</div>
            <div key={v} className="wc-anim wc-num mt-0.5 truncate text-[18px] font-extrabold text-[#FBF6EC]" style={{ animation: "wc-pop .5s ease-out" }}>{v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 어드벤트 창문 ---------- */
function Door({ day, idx, open, onClick }) {
  const last = idx === 6;
  const Icon = day.icon;
  const red = idx % 2 === 0 || last;
  const face = red ? "linear-gradient(150deg,#C83A36,#9E2826 70%,#86201F)" : "linear-gradient(150deg,#2A6A4E,#1C4A37 70%,#153A2B)";
  return (
    <button onClick={onClick} aria-label={`12월 ${day.d}일 ${day.title} ${open ? "(열림)" : "(닫힘)"}`}
      className={`group relative w-full rounded-[22px] text-left outline-none focus-visible:ring-4 focus-visible:ring-[#F2C97D]/60 ${open ? "wc-open" : "wc-closed"} ${last ? "col-span-2 h-[150px] sm:col-span-3" : "aspect-[5/6]"}`}
      style={{ perspective: "1100px" }}>
      {/* 열린 안쪽: 따뜻한 불빛 */}
      <div className={`absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-[22px] border text-center transition-colors duration-700 ${open ? "wc-anim border-[#F2C97D]/70" : "border-black/30"}`}
        style={{ background: open ? "radial-gradient(circle at 50% 42%, #FFF0CC 0%, #F2C97D 30%, #C46A35 68%, #4A2414 100%)" : "#0A1C15",
          animation: open ? "wc-glow 3.2s ease-in-out infinite" : "none", boxShadow: open ? undefined : "inset 0 6px 18px rgba(0,0,0,.65)" }}>
        {open && (
          <div className="px-3 text-[#3A1A0E]">
            <Flame size={last ? 30 : 26} className="mx-auto" />
            <div className="wc-num mt-1 text-[26px] font-extrabold leading-none">{last ? "메리 크리스마스" : "+1℃"}</div>
            <div className="mt-1.5 text-[12.5px] font-semibold opacity-80">{last ? "25일 · 등유 1L 도착" : "등유 1L 도착"}</div>
          </div>
        )}
      </div>
      {/* 문짝 */}
      <div className="wc-door absolute inset-0">
        <div className="wc-face absolute inset-0 overflow-hidden rounded-[22px] border border-[#FBF6EC]/15 shadow-[0_12px_26px_rgba(0,0,0,.4)]" style={{ background: face }}>
          <div className="absolute inset-[7px] rounded-[16px] border border-[#FBF6EC]/15" />
          <div className="absolute bottom-0 top-0 w-[14px] bg-[#F2C97D]/90 shadow-[0_0_10px_rgba(0,0,0,.25)]" style={{ right: last ? "18%" : "24%" }} />
          <div className="absolute left-0 right-0 h-[14px] bg-[#F2C97D]/90" style={{ bottom: last ? "12%" : "26%" }} />
          <svg className="absolute" width="46" height="30" viewBox="0 0 46 30" style={{ right: last ? "calc(18% - 16px)" : "calc(24% - 16px)", bottom: last ? "calc(12% - 8px)" : "calc(26% - 8px)" }} aria-hidden>
            <path d="M23 15 C12 2 2 6 6 15 C2 24 12 28 23 15Z M23 15 C34 2 44 6 40 15 C44 24 34 28 23 15Z" fill="#F2C97D" stroke="#B98A3E" strokeWidth="1.5" />
            <circle cx="23" cy="15" r="4.5" fill="#E0B565" />
          </svg>
          <div className="absolute left-4 top-3.5 text-[#FBF6EC]">
            <div className="flex items-baseline gap-1.5">
              <span className="wc-num text-[40px] font-extrabold leading-none">{day.d}</span>
              <span className="text-[14px] font-semibold opacity-75">{day.w}</span>
            </div>
            {last ? (
              <>
                <div className="mt-2 text-[17px] font-bold">크리스마스 · 마지막 문</div>
                <div className="mt-0.5 text-[13px] opacity-75">열면 산타 인증서가 발급돼요</div>
              </>
            ) : (
              <div className="mt-1.5 flex items-center gap-1 text-[12.5px] font-semibold opacity-80"><Icon size={13} /> DAY {idx + 1}</div>
            )}
          </div>
          {!last && <div className="absolute bottom-3 left-4 right-[34%] text-[12.5px] font-semibold leading-snug text-[#FBF6EC]/85">{day.title}</div>}
                    <span className="absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-[#F2C97D] shadow-[inset_0_-2px_0_rgba(0,0,0,.25)]" />
          <Lock size={14} className="absolute right-3 top-3 text-[#FBF6EC]/50" />
        </div>
        <div className="wc-face absolute inset-0 rounded-[22px] border border-[#FBF6EC]/10" style={{ transform: "rotateY(180deg)", background: red ? "#6E1B19" : "#123326" }} />
      </div>
    </button>
  );
}

/* ---------- 날짜별 콘텐츠 ---------- */
function DayContent({ idx, nickname, school, onShare }) {
  const [answer, setAnswer] = useState(null);
  const [mission, setMission] = useState(false);
  const p = "text-[15.5px] leading-relaxed text-[#143326]/80";
  switch (idx) {
    case 0:
      return (
        <div className="space-y-3">
          <p className={p}>겨울이 오면 어떤 아이는 집 안에서도 패딩을 입고 잠들어요. 등유 보일러를 쓰는 집은 기름통이 비는 순간, 그날 밤 난방도 함께 멈추죠.</p>
          <div className="rounded-2xl bg-[#143326] p-4 text-[#FBF6EC]">
            <div className="text-[13px] text-[#F2C97D]">에너지 빈곤이란</div>
            <p className="mt-1 text-[16px] font-semibold leading-snug">추운 집이 아니라, 따뜻함을 <span className="text-[#F2C97D]">선택할 수 없는</span> 상태예요.</p>
          </div>
          <p className={p}>오늘 보내는 1,225원은 등유 1L가 되어, 아이의 방 온도를 1℃ 올려요.</p>
        </div>
      );
    case 1: {
      const opts = ["0.5L", "1L", "2L"];
      return (
        <div>
          <p className={p}>자취방 가스비 고지서 보고 놀란 적, 있죠? 그 마음으로 풀어보는 오늘의 퀴즈.</p>
          <div className="mt-3 rounded-2xl border border-[#143326]/10 bg-white p-4">
            <div className="text-[16px] font-bold text-[#143326]">Q. 1,225원으로 아이의 방에 보낼 수 있는 등유는?</div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {opts.map((o, i) => {
                const chosen = answer === i; const right = i === 1;
                return (
                  <button key={o} onClick={() => setAnswer(i)}
                    className={`h-12 rounded-xl border text-[16px] font-bold transition ${answer === null ? "border-[#143326]/15 hover:border-[#B8322F]" : right ? "border-[#2F6B4F] bg-[#2F6B4F] text-white" : chosen ? "border-[#B8322F]/40 bg-[#B8322F]/10 text-[#B8322F]" : "border-[#143326]/10 opacity-50"}`}>
                    {o}
                  </button>
                );
              })}
            </div>
            {answer !== null && (
              <p className="wc-anim mt-3 text-[14.5px] font-semibold text-[#2F6B4F]" style={{ animation: "wc-rise .4s ease-out" }}>
                {answer === 1 ? "정답!" : "아쉽지만 정답은 1L!"} 1,225원 = 등유 1L = 아이의 방 +1℃. 내 방 보일러 1도처럼요.
              </p>
            )}
          </div>
        </div>
      );
    }
    case 2:
      return (
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
          <div className="relative w-[150px] shrink-0 rotate-[-3deg] rounded-md border-[3px] border-[#B8322F] bg-[#F7E3B5] p-3 text-center shadow-lg">
            <div className="rounded border border-[#B8322F]/60 px-2 py-3">
              <Snowflake size={26} className="mx-auto text-[#B8322F]" />
              <div className="wc-hand mt-2 text-[26px] font-bold leading-none text-[#B8322F]">온기 부적</div>
              <div className="wc-hand mt-2 text-[17px] leading-tight text-[#5A2A1A]">등 따숩고<br />마음 따숩고</div>
              <div className="mx-auto mt-2 h-8 w-8 rounded-full border-2 border-[#B8322F] text-[13px] font-bold leading-7 text-[#B8322F]">吉</div>
            </div>
          </div>
          <p className={p}>{santa(nickname)}에게 드리는 겨울 부적이에요. 시험기간에도, 첫눈 오는 날에도 등은 따숩고 마음은 든든하길. 오늘의 온기를 보내면 부적이 캘린더에 걸려요.</p>
        </div>
      );
    case 3:
      return (
        <div>
          <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1.5 text-center">
            {[["1,225원", "하루 커피 반 잔"], ["등유 1L", "보일러 연료"], ["+1℃", "아이의 방"]].map(([a, b], i) => (
              <React.Fragment key={a}>
                <div className={`rounded-2xl p-3 ${i === 2 ? "bg-[#B8322F] text-white" : "bg-white text-[#143326]"}`}>
                  <div className="wc-num text-[18px] font-extrabold">{a}</div>
                  <div className="text-[12px] opacity-70">{b}</div>
                </div>
                {i < 2 && <ArrowRight size={16} className="text-[#143326]/40" />}
              </React.Fragment>
            ))}
          </div>
          <p className={`${p} mt-4`}>혼자서는 1℃지만, <b className="text-[#143326]">{school}</b>에서 100명이 모이면 아동 가정 한 곳의 한 달 난방비가 완성돼요.</p>
        </div>
      );
    case 4:
      return (
        <div>
          <div className="relative rounded-2xl bg-white p-5 shadow-inner" style={{ backgroundImage: "repeating-linear-gradient(transparent 0 31px, rgba(20,51,38,.12) 31px 32px)" }}>
            <p className="wc-hand text-[21px] leading-[32px] text-[#3A2A20]">
              산타 언니 오빠들에게<br />요즘 우리 집 방이 조금 따뜻해졌어요.<br />이불 밖으로 손 내밀어도 안 추워요.<br />크리스마스에 저도 누군가를 도울래요!
            </p>
            <p className="wc-hand mt-1 text-right text-[19px] text-[#B8322F]">— 겨울을 좋아하게 된 아이가</p>
          </div>
          <p className="mt-2 text-[12.5px] text-[#143326]/50">캠페인 연출을 위해 만든 예시 편지예요.</p>
        </div>
      );
    case 5:
      return (
        <div>
          <p className={p}>이브 밤 미션! 친구 한 명에게 내 캘린더를 보내 온기를 이어주세요. 친구가 응원을 남기면 내 트리에 오너먼트가 달려요.</p>
          <button onClick={() => { onShare("미션 성공! 내 캘린더 링크를 복사했어요"); setMission(true); }}
            className={`mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 text-[15px] font-bold transition ${mission ? "border-[#2F6B4F] bg-[#2F6B4F] text-white" : "border-[#143326] text-[#143326] hover:bg-[#143326] hover:text-white"}`}>
            {mission ? <><Check size={18} /> 미션 완료</> : <><Link2 size={18} /> 친구에게 링크 보내기</>}
          </button>
        </div>
      );
    default:
      return (
        <div className="flex items-center gap-4">
          <Turny size={74} />
          <p className={p}>드디어 크리스마스! 마지막 문을 열면 <b className="text-[#143326]">{santa(nickname)}</b>의 이름이 적힌 산타 인증서가 발급되고, 한정판 터니 키링 응모가 완료돼요.</p>
        </div>
      );
  }
}

/* ---------- 오늘의 온기 열기 모달 + 간편결제 체험 ---------- */
function DayModal({ idx, opened, payState, onPay, onClose, nickname, school, onShare }) {
  const day = DAYS[idx];
  useEffect(() => {
    const k = (e) => e.key === "Escape" && payState === "idle" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose, payState]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-[3px] sm:items-center sm:p-6" onClick={() => payState === "idle" && onClose()}
      role="dialog" aria-modal="true" aria-label={`12월 ${day.d}일 오늘의 온기`}>
      <div onClick={(e) => e.stopPropagation()}
        className="wc-anim relative max-h-[90vh] w-full max-w-[480px] overflow-y-auto rounded-t-[30px] bg-[#FBF6EC] sm:rounded-[30px]"
        style={{ animation: "wc-sheet .45s cubic-bezier(.2,.8,.2,1)" }}>
        <div className="relative overflow-hidden bg-gradient-to-br from-[#1E4A37] to-[#0E241B] px-5 pb-5 pt-5 text-[#FBF6EC]">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full blur-2xl" style={{ background: "radial-gradient(closest-side, rgba(242,201,125,.5), transparent)" }} />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <div className="text-[13px] font-semibold text-[#F2C97D]">12.{day.d} ({day.w}) · DAY {idx + 1} · 오늘의 온기</div>
              <h2 className="mt-1 text-[26px] font-extrabold leading-tight tracking-[-0.02em]">{day.title}</h2>
            </div>
            <button onClick={onClose} aria-label="닫기" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 transition hover:bg-white/20"><X size={20} /></button>
          </div>
        </div>
        <div className="px-5 py-5"><DayContent idx={idx} nickname={nickname} school={school} onShare={onShare} /></div>
        <div className="sticky bottom-0 border-t border-[#143326]/10 bg-[#FBF6EC]/95 px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-4 backdrop-blur">
          {opened ? (
            <div className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-[#2F6B4F]/10 text-[15px] font-bold text-[#2F6B4F]"><Check size={18} /> 이 날의 온기는 이미 전달됐어요</div>
          ) : (
            <>
              <button onClick={onPay} className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#B8322F] text-[16px] font-bold text-white shadow-[0_10px_24px_rgba(184,50,47,.35)] transition hover:brightness-110 active:scale-[.98]">
                <Flame size={19} /> 1,225원으로 등유 1L 보내기
              </button>
              <p className="mt-2 text-center text-[12.5px] text-[#143326]/55">간편결제 체험 · 실제로 결제·기부되지 않아요</p>
            </>
          )}
        </div>

        {payState !== "idle" && (
          <div className="absolute inset-0 z-10 flex items-end bg-black/45">
            <div className="wc-anim w-full rounded-t-[28px] bg-white px-5 pb-7 pt-5 text-[#143326]" style={{ animation: "wc-sheet .35s ease-out" }}>
              <div className="mx-auto h-1.5 w-10 rounded-full bg-[#143326]/15" />
              <div className="mt-4 flex items-center justify-between">
                <span className="rounded-full bg-[#FFE45C] px-3 py-1 text-[13px] font-extrabold text-[#2B1A14]">간편결제</span>
                <span className="text-[12.5px] font-semibold text-[#B8322F]">쇼케이스 체험 · 실제 결제 아님</span>
              </div>
              <div className="mt-4 space-y-2 text-[14.5px]">
                <div className="flex justify-between"><span className="text-[#143326]/60">받는 곳</span><span className="font-semibold">온기 캘린더 · 난방비 지원</span></div>
                <div className="flex justify-between"><span className="text-[#143326]/60">결제 수단</span><span className="font-semibold">온기머니</span></div>
                <div className="flex items-end justify-between pt-1"><span className="text-[#143326]/60">결제 금액</span><span className="wc-num text-[26px] font-extrabold">1,225원</span></div>
              </div>
              <div className="mt-5 flex h-16 items-center justify-center gap-3 rounded-2xl bg-[#F4F1EA]">
                {payState === "paying" ? (
                  <><Fingerprint size={28} className="wc-anim text-[#3182F6]" style={{ animation: "wc-twinkle 1s ease-in-out infinite" }} /><span className="text-[16px] font-bold">결제 중…</span><Loader2 size={18} className="wc-anim text-[#143326]/50" style={{ animation: "wc-spin 1s linear infinite" }} /></>
                ) : (
                  <><span className="wc-anim grid h-9 w-9 place-items-center rounded-full bg-[#2F6B4F] text-white" style={{ animation: "wc-pop .45s ease-out" }}><Check size={20} /></span><span className="text-[16px] font-bold">체험 결제 완료 · 아이의 방 +1℃</span></>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- 산타 인증서 모달 ---------- */
function CertModal({ nickname, school, onClose, onCopy, onSave }) {
  const cardRef = useRef(null);
  const [saving, setSaving] = useState(false);
  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/70 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="크리스마스 산타 인증서">
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="wc-anim w-full max-w-[420px] rounded-[30px] bg-[#FBF6EC] p-5 text-[#143326]" style={{ animation: "wc-pop .55s ease-out" }}>
          <div className="text-center">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#B8322F]/10 px-3 py-1 text-[13px] font-bold text-[#B8322F]"><Sparkles size={14} /> 7일 완주</span>
            <h3 className="mt-2 text-[24px] font-extrabold leading-tight tracking-[-0.02em]">산타 인증서 발급 &<br />터니 키링 응모 완료</h3>
            <p className="mt-1.5 text-[12.5px] text-[#143326]/55">쇼케이스용 체험 인증서예요 · 실제 결제·기부와 응모는 이루어지지 않아요</p>
          </div>

          <div ref={cardRef} className="relative mx-auto mt-4 aspect-[9/16] w-[min(244px,64vw)] overflow-hidden rounded-[24px] text-center text-[#FBF6EC] shadow-[0_18px_40px_rgba(20,51,38,.45)]"
            style={{ background: "radial-gradient(circle at 50% 30%, #2A6A4E 0%, #143326 55%, #0E241B 100%)" }}>
            {Array.from({ length: 22 }, (_, i) => (
              <span key={i} className="absolute rounded-full bg-white" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, width: (i % 3) + 2, height: (i % 3) + 2, opacity: 0.5 }} />
            ))}
            <div className="relative flex h-full flex-col items-center justify-between px-4 py-5">
              <div>
                <div className="wc-hand text-[22px] font-bold leading-none text-[#F2C97D]">Merry Christmas</div>
                <div className="mt-1 text-[12px] opacity-70">크리스마스 산타 인증서</div>
              </div>
              <div className="flex flex-col items-center">
                <Turny size={84} />
                <div className="mt-2 max-w-full truncate text-[24px] font-extrabold leading-tight">{santa(nickname)}</div>
                <div className="mt-0.5 max-w-full truncate text-[13px] opacity-75">{school}</div>
                <div className="mt-3 rounded-full bg-[#F2C97D] px-3 py-1 text-[13px] font-extrabold text-[#143326]">등유 7L · 아이의 방 +7℃</div>
              </div>
              <div className="flex w-full items-end justify-between">
                <div className="text-left text-[10.5px] leading-tight opacity-60">7일간의 온기 캘린더 · 체험<br />2026.12.19 – 12.25</div>
                <div className="grid h-14 w-14 rotate-[-12deg] place-items-center rounded-full border-2 border-[#B8322F] bg-[#FBF6EC] text-[11px] font-extrabold leading-tight text-[#B8322F]">7일<br />완주</div>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-white px-4 py-3 text-[14px]">
            <div className="flex items-center gap-2 font-bold"><Gift size={16} className="text-[#B8322F]" /> 한정판 ‘터니 키링’ 응모 완료</div>
            <p className="mt-0.5 text-[13px] text-[#143326]/60">인스타 스토리에 인증서를 올리고 친구를 태그해 보세요.</p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button onClick={async () => { setSaving(true); await onSave(cardRef.current); setSaving(false); }} disabled={saving} className="flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-[#143326] text-[15px] font-bold text-white transition hover:brightness-125">{saving ? <Loader2 size={17} className="wc-anim" style={{ animation: "wc-spin 1s linear infinite" }} /> : <Download size={17} />} 이미지 저장</button>
            <button onClick={onCopy} className="flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-[#B8322F] text-[15px] font-bold text-white transition hover:brightness-110"><Link2 size={17} /> 링크 복사</button>
          </div>
          <button onClick={onClose} className="mt-2 h-11 w-full rounded-2xl text-[14px] font-semibold text-[#143326]/60 hover:text-[#143326]">캘린더로 돌아가기</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- 대학 온기 랭킹전 ---------- */
const ROW = 78;
function Ranking({ schools, mySchool, feed, tag = "우리 학교" }) {
  const sorted = useMemo(() => [...schools].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ko")), [schools]);
  const myRank = sorted.findIndex((s) => s.name === mySchool);
  const prev = useRef(myRank);
  const [up, setUp] = useState(null);
  useEffect(() => {
    if (myRank >= 0 && prev.current >= 0 && myRank < prev.current) {
      setUp({ n: prev.current - myRank, k: Date.now() });
      const t = setTimeout(() => setUp(null), 2800);
      prev.current = myRank;
      return () => clearTimeout(t);
    }
    prev.current = myRank;
  }, [myRank]);
  const me = myRank >= 0 ? sorted[myRank] : null;
  const visible = sorted.slice(0, 12);
  const medal = ["linear-gradient(135deg,#FFE7A3,#E2AE3E)", "linear-gradient(135deg,#F2F2F2,#AEB4B8)", "linear-gradient(135deg,#F1C59B,#B8743F)"];

  return (
    <div className="rounded-[28px] bg-[#FBF6EC] p-4 text-[#143326] shadow-[0_20px_50px_rgba(0,0,0,.3)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[24px] font-extrabold tracking-[-0.02em]">대학 온기 랭킹전</h2>
          <p className="mt-0.5 text-[13.5px] text-[#143326]/60">100명 참여 = 아동 가정 1곳 한 달 난방비</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#B8322F] px-2.5 py-1 text-[12px] font-bold text-white">
          <span className="wc-anim h-2 w-2 rounded-full bg-white" style={{ animation: "wc-twinkle 1.2s infinite" }} /> 실시간
        </span>
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-2xl bg-[#143326] px-3 py-2.5 text-[13px] text-[#FBF6EC]">
        <Coffee size={16} className="shrink-0 text-[#F2C97D]" />
        <span className="min-w-0">참여 <b className="text-[#F2C97D]">TOP 3</b> 대학에 무료 핫초코 트럭이 찾아가요</span>
      </div>
      <div className="mt-2 h-5 truncate text-[12.5px] text-[#143326]/55" aria-live="polite">{feed}</div>

      {!sorted.length && (
        <div className="grid h-40 place-items-center text-[14px] text-[#143326]/50"><Loader2 size={20} className="wc-anim" style={{ animation: "wc-spin 1s linear infinite" }} /></div>
      )}
      <div className="relative mt-1 overflow-hidden" style={{ height: ROW * Math.min(10, sorted.length) }}>
        {visible.map((s, i) => {
          const mine = s.name === mySchool;
          const hh = Math.floor(s.count / 100);
          return (
            <div key={s.name} className="wc-rank-row absolute left-0 right-0" style={{ height: ROW, transform: `translateY(${i * ROW}px)`, transition: "transform .8s cubic-bezier(.2,.8,.2,1)", zIndex: mine ? 2 : 1 }}>
              <div className={`flex h-[70px] items-center gap-3 rounded-2xl px-3 transition-colors ${mine ? "bg-[#FFF1CF] ring-2 ring-[#F2C97D]" : i < 3 ? "bg-white" : "bg-white/55"}`}>
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[15px] font-extrabold"
                  style={i < 3 ? { background: medal[i], color: "#3A2A10", boxShadow: "0 3px 8px rgba(0,0,0,.15)" } : { color: "rgba(20,51,38,.55)" }}>
                  {i === 0 ? <Crown size={17} /> : i + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[16px] font-bold">{s.name}</span>
                    {mine && <span className="shrink-0 rounded-full bg-[#B8322F] px-1.5 py-0.5 text-[11px] font-bold text-white">{tag}</span>}
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#143326]/10">
                    <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${s.count % 100}%`, background: i < 3 ? "linear-gradient(90deg,#E0714A,#F2C97D)" : "#2F6B4F" }} />
                  </div>
                  {i < 3 ? (
                    <div className="mt-1 flex items-center gap-1 truncate text-[12px] font-bold text-[#B8322F]"><Coffee size={12} className="shrink-0" /> 핫초코 트럭 방문 예정</div>
                  ) : (
                    <div className="mt-1 truncate text-[12px] text-[#143326]/55">다음 가구까지 {100 - (s.count % 100)}명</div>
                  )}
                </div>
                <div className="shrink-0 text-right">
                  <div key={s.count} className="wc-anim wc-num text-[17px] font-extrabold" style={{ animation: "wc-pop .45s ease-out" }}>{won(s.count)}<span className="text-[12px] font-semibold">명</span></div>
                  <div className="text-[12px] text-[#143326]/55"><Home size={11} className="-mt-0.5 inline" /> {hh}가구 완성</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {myRank >= 10 && me && (
        <div className="mt-1 flex items-center gap-3 rounded-2xl border border-dashed border-[#B8322F]/40 bg-white px-3 py-3">
          <span className="wc-num w-9 text-center text-[15px] font-extrabold text-[#B8322F]">{me.rank ?? myRank + 1}</span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[15px] font-bold">{me.name} <span className="text-[12px] font-semibold text-[#B8322F]">{tag}</span></div>
            <div className="text-[12px] text-[#143326]/55">10위까지 {won(sorted[9].count - me.count + 1)}명 더!</div>
          </div>
          <div className="wc-num text-[17px] font-extrabold">{won(me.count)}<span className="text-[12px]">명</span></div>
        </div>
      )}

      {up && (
        <div key={up.k} className="wc-anim pointer-events-none mt-2 flex items-center justify-center gap-1 rounded-full bg-[#2F6B4F] py-2 text-[14px] font-bold text-white" style={{ animation: "wc-pop .5s ease-out" }}>
          <ChevronUp size={18} /> {mySchool} {up.n}계단 상승! 지금 {myRank + 1}위
        </div>
      )}
      <p className="mt-3 text-[11.5px] text-[#143326]/45">쇼케이스용 집계예요. 데모 초기 수치에 체험 참여 수가 더해져요.</p>
    </div>
  );
}

/* ---------- 친구 응원 & 트리 ---------- */
function Cheer({ messages, isExample, onAdd, onShare, onReport, onDelete, nickname, isOwner, onCreateOwn }) {
  const [name, setName] = useState("");
  const [orn, setOrn] = useState("coffee");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [sel, setSel] = useState(null);
  const [reported, setReported] = useState({});
  const onTree = messages.slice(-TREE_SLOTS.length);
  const selected = messages.find((m) => m.id === sel) || messages[messages.length - 1];
  const newestId = messages[messages.length - 1]?.id;

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !text.trim() || busy) return;
    setBusy(true);
    try {
      const id = await onAdd({ name: name.trim(), orn, text: text.trim() });
      setSel(id); setName(""); setText("");
    } catch { /* 안내는 상위에서 토스트로 */ }
    setBusy(false);
  };

  return (
    <div id="cheer" className="rounded-[28px] bg-[#FBF6EC] p-4 text-[#143326] shadow-[0_20px_50px_rgba(0,0,0,.3)] sm:p-5">
      <h2 className="text-[24px] font-extrabold tracking-[-0.02em]">응원 방명록</h2>
      <p className="mt-0.5 text-[13.5px] text-[#143326]/60">친구가 남긴 응원이 {santa(nickname)}의 트리에 달려요</p>
      {isOwner ? (
        <button onClick={() => onShare("내 캘린더 링크를 복사했어요. 친구에게 보내보세요!")}
          className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#B8322F] text-[15px] font-bold text-white shadow-[0_8px_20px_rgba(184,50,47,.3)] transition hover:brightness-110 active:scale-[.98]">
          <Send size={17} /> 친구에게 내 캘린더 링크 보내기
        </button>
      ) : (
        <button onClick={onCreateOwn}
          className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#B8322F] text-[15px] font-bold text-white shadow-[0_8px_20px_rgba(184,50,47,.3)] transition hover:brightness-110 active:scale-[.98]">
          <Flame size={17} /> 나도 내 온기 캘린더 만들기
        </button>
      )}

      {/* 트리 */}
      <div className="relative mt-4 overflow-hidden rounded-[24px] bg-gradient-to-b from-[#143326] to-[#0E241B] px-3 pb-3 pt-4">
        {selected && (
          <div key={selected.id} className="wc-anim relative z-10 mx-auto max-w-[320px] rounded-2xl bg-[#FBF6EC] px-4 py-3 text-center shadow-lg" style={{ animation: "wc-rise .35s ease-out" }}>
            <p className="break-words text-[14.5px] font-semibold leading-snug">“{selected.text}”</p>
            <p className="mt-1 text-[12.5px] text-[#143326]/55">— {selected.name}</p>
            <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-[#FBF6EC]" />
          </div>
        )}
        <div className="relative mx-auto mt-2 w-full max-w-[300px]" style={{ aspectRatio: "300 / 330" }}>
          <svg viewBox="0 0 300 330" className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <linearGradient id="wc-tree" x1="0" x2="1"><stop offset="0" stopColor="#2E7254" /><stop offset=".55" stopColor="#1F5640" /><stop offset="1" stopColor="#163F2F" /></linearGradient>
              <radialGradient id="wc-star"><stop offset="0" stopColor="#FFF3CF" /><stop offset="1" stopColor="#F2C97D" stopOpacity="0" /></radialGradient>
            </defs>
            <ellipse cx="150" cy="318" rx="120" ry="10" fill="#FBF6EC" opacity=".9" />
            <rect x="136" y="286" width="28" height="30" rx="3" fill="#5A3522" />
            <path d="M150 150 L38 290 H262Z" fill="url(#wc-tree)" />
            <path d="M150 82 L62 212 H238Z" fill="url(#wc-tree)" />
            <path d="M150 28 L88 132 H212Z" fill="url(#wc-tree)" />
            <path d="M62 212 Q150 236 238 212 M38 290 Q150 312 262 290 M88 132 Q150 152 212 132" fill="none" stroke="#FBF6EC" strokeWidth="5" strokeLinecap="round" opacity=".9" />
            <path d="M96 160 Q150 190 214 150 M72 246 Q150 280 236 236" fill="none" stroke="#F2C97D" strokeWidth="1.5" strokeDasharray="1 9" strokeLinecap="round" opacity=".9" />
            {[[110, 170], [190, 158], [150, 260], [90, 248], [210, 245], [130, 140]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="2.6" fill="#FFE2A8" className="wc-anim" style={{ animation: `wc-twinkle ${1.4 + (i % 3) * 0.5}s ease-in-out ${i * 0.25}s infinite` }} />
            ))}
            <circle cx="150" cy="26" r="26" fill="url(#wc-star)" />
            <path d="M150 10 l4.7 9.6 10.6 1.5 -7.7 7.5 1.8 10.5 -9.4-5 -9.4 5 1.8-10.5 -7.7-7.5 10.6-1.5z" fill="#F2C97D" />
          </svg>
          {onTree.map((m) => {
            const [x, y] = TREE_SLOTS[m.seq % TREE_SLOTS.length];
            return (
              <button key={m.id} onClick={() => setSel(m.id)} aria-label={`${m.name}의 응원 보기`}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#F2C97D]"
                style={{ left: `${(x / 300) * 100}%`, top: `${(y / 330) * 100}%` }}>
                <span className="wc-anim block transition-transform hover:scale-110" style={{ animation: m.id === newestId && !isExample ? "wc-pop .6s ease-out" : "none" }}>
                  <Bauble orn={m.orn} size={34} ring={selected?.id === m.id} />
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-center text-[12.5px] text-[#FBF6EC]/55">
          {isExample ? "아직 응원이 없어서 예시 오너먼트를 걸어뒀어요" : `오너먼트를 누르면 응원을 볼 수 있어요 · ${messages.length}개`}
        </p>
      </div>

      {/* 친구 시점 작성 폼 */}
      <form onSubmit={submit} className="mt-4 rounded-[22px] border border-[#143326]/10 bg-white p-4">
        <div className="flex items-center gap-2 text-[15px] font-bold">
          <Heart size={16} className="text-[#B8322F]" fill="#B8322F" /> {isOwner ? "친구 시점으로 응원 남기기" : `${santa(nickname)}에게 응원 남기기`}
        </div>
        <label htmlFor="wc-fname" className="sr-only">이름</label>
        <input id="wc-fname" value={name} maxLength={12} onChange={(e) => setName(e.target.value)} placeholder={isOwner ? "친구 이름 (예: 과대 민준)" : "내 이름 (예: 과대 민준)"}
          className="mt-3 h-12 w-full rounded-xl border border-[#143326]/15 bg-[#FBF6EC]/60 px-3.5 text-[16px] outline-none focus:border-[#B8322F] focus:ring-4 focus:ring-[#B8322F]/10" />
        <div className="mt-3 grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="오너먼트 선택">
          {ORN.map((o) => (
            <button type="button" key={o.id} role="radio" aria-checked={orn === o.id} onClick={() => setOrn(o.id)}
              className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[12px] font-semibold transition ${orn === o.id ? "bg-[#143326] text-[#FBF6EC]" : "bg-[#FBF6EC] text-[#143326]/70 hover:bg-[#F2C97D]/30"}`}>
              <Bauble orn={o.id} size={30} />{o.label}
            </button>
          ))}
        </div>
        <label htmlFor="wc-msg" className="sr-only">응원 메시지</label>
        <div className="relative mt-3">
          <input id="wc-msg" value={text} maxLength={40} onChange={(e) => setText(e.target.value)} placeholder="따뜻한 한 줄 메시지"
            className="h-12 w-full rounded-xl border border-[#143326]/15 bg-[#FBF6EC]/60 pl-3.5 pr-14 text-[16px] outline-none focus:border-[#B8322F] focus:ring-4 focus:ring-[#B8322F]/10" />
          <span className="wc-num absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-[#143326]/40">{text.length}/40</span>
        </div>
        <button type="submit" disabled={!name.trim() || !text.trim() || busy}
          className="mt-3 flex h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-[#143326] text-[15px] font-bold text-white transition enabled:hover:brightness-125 disabled:cursor-not-allowed disabled:opacity-35">
          {busy ? <Loader2 size={17} className="wc-anim" style={{ animation: "wc-spin 1s linear infinite" }} /> : <TreePine size={17} />} 트리에 오너먼트 달기
        </button>
        <p className="mt-2 text-[12px] text-[#143326]/45">남긴 응원은 링크를 가진 누구나 볼 수 있어요. 실명·연락처는 적지 마세요.</p>
      </form>

      {/* 오너먼트 카드 */}
      {isExample && <p className="mt-4 text-[12.5px] font-semibold text-[#143326]/50">예시 응원 · 친구가 응원을 남기면 사라져요</p>}
      <div className={`${isExample ? "mt-2" : "mt-4"} grid gap-2 sm:grid-cols-2 lg:grid-cols-1`}>
        {[...messages].reverse().map((m) => (
          <div key={m.id} role="button" tabIndex={0} onClick={() => setSel(m.id)} onKeyDown={(e) => e.key === "Enter" && setSel(m.id)}
            className={`wc-anim flex cursor-pointer items-start gap-3 rounded-2xl p-3 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-[#F2C97D] ${selected?.id === m.id ? "bg-[#F2C97D]/35" : "bg-white hover:bg-white/70"} ${isExample ? "opacity-80" : ""}`}
            style={{ animation: m.id === newestId && !isExample ? "wc-rise .45s ease-out" : "none" }}>
            <Bauble orn={m.orn} size={36} />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-bold">{m.name} <span className="font-normal text-[#143326]/45">· {ornOf(m.orn).label}</span></span>
              <span className="mt-0.5 block break-words text-[14px] leading-snug text-[#143326]/80">{m.text}</span>
            </span>
            {!isExample && (isOwner ? (
              <button onClick={(e) => { e.stopPropagation(); onDelete(m.id); }} aria-label="응원 삭제"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#143326]/35 transition hover:bg-[#B8322F]/10 hover:text-[#B8322F]"><Trash2 size={15} /></button>
            ) : (
              <button onClick={(e) => { e.stopPropagation(); if (!reported[m.id]) { setReported((r) => ({ ...r, [m.id]: true })); onReport(m.id); } }} aria-label="응원 신고"
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition ${reported[m.id] ? "text-[#B8322F]" : "text-[#143326]/30 hover:bg-[#B8322F]/10 hover:text-[#B8322F]"}`}><Flag size={14} /></button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 쇼케이스 안내 ---------- */
function ShowcaseNote({ className = "" }) {
  return (
    <p className={`flex items-start justify-center gap-1.5 text-center text-[12.5px] leading-snug text-[#FBF6EC]/60 ${className}`}>
      <Info size={14} className="mt-[1px] shrink-0" />
      <span>캠페인 쇼케이스용 데모예요. 결제·기부는 실제로 이루어지지 않아요.</span>
    </p>
  );
}

export {
  C, PRICE, won, santa, DAYS, ORN, ornOf, INIT_MSGS, TREE_SLOTS, GLOBAL_CSS,
  Snow, Confetti, makeBurst, NightHouse, Turny, Bauble, Onboarding, Dashboard, Door,
  DayModal, CertModal, Ranking, Cheer, ShowcaseNote,
};
