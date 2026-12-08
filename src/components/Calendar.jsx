/* 어드벤트 캘린더: 오늘의 창문(큰 카드) + 12.7~12.25 주간 달력 */
import React from "react";
import { Flame, Lock, ArrowRight, Check, TreePine, History } from "lucide-react";
import { santa } from "./theme.js";
import { CONTENT } from "../content.js";
import { DATES, TOTAL, START, END, md, weekday, dayNum, weekdayIndexMon, addDays, diffDays, dayState } from "../config.js";

const WEEK_HEAD = ["월", "화", "수", "목", "금", "토", "일"];

/* ---------- 창문 한 칸 ---------- */
export function Door({ date, state, onClick, big = false }) {
  const i = diffDays(date, START);
  const xmas = date === END;
  const red = xmas || i % 2 === 0;
  const face = xmas
    ? "linear-gradient(150deg,#D24A3F,#9E2826 60%,#7A1C1B)"
    : red ? "linear-gradient(150deg,#C83A36,#9E2826 70%,#86201F)" : "linear-gradient(150deg,#2A6A4E,#1C4A37 70%,#153A2B)";
  const locked = state === "future" || state === "ended";
  const open = state === "opened";
  const label = `${md(date)} ${weekday(date)}요일 · ${{ opened: "열림", today: "오늘의 창문", missed: "지난 창문, 열 수 있어요", future: "아직 잠겨 있어요", ended: "캠페인 종료" }[state]}`;
  const r = big ? "rounded-[22px]" : "rounded-[10px] sm:rounded-[14px]";

  if (locked) {
    return (
      <button onClick={onClick} aria-label={label}
        className={`relative aspect-square w-full ${r} border border-dashed border-[#FBF6EC]/15 bg-[#FBF6EC]/[.04] text-[#FBF6EC]/35 outline-none transition hover:bg-[#FBF6EC]/[.07] focus-visible:ring-2 focus-visible:ring-[#F2C97D]`}>
        <span className="wc-num absolute left-1.5 top-1 text-[12px] font-bold sm:left-2.5 sm:top-1.5 sm:text-[16px]">{dayNum(date)}</span>
        {state === "future" && <Lock className="absolute bottom-1.5 right-1.5 h-2.5 w-2.5 sm:bottom-2 sm:right-2 sm:h-3.5 sm:w-3.5" />}
      </button>
    );
  }

  return (
    <button onClick={onClick} aria-label={label}
      className={`group relative w-full ${r} text-left outline-none focus-visible:ring-4 focus-visible:ring-[#F2C97D]/60 ${open ? "wc-open" : "wc-closed"} ${big ? "h-full" : "aspect-square"}`}
      style={{ perspective: big ? "1100px" : "600px" }}>
      {/* 안쪽 불빛 */}
      <div className={`absolute inset-0 grid place-items-center overflow-hidden ${r} border ${open ? "wc-anim border-[#F2C97D]/70" : "border-black/30"}`}
        style={{ background: open ? "radial-gradient(circle at 50% 42%, #FFF0CC 0%, #F2C97D 32%, #C46A35 72%, #4A2414 100%)" : "#0A1C15",
          animation: open && big ? "wc-glow 3.2s ease-in-out infinite" : "none", boxShadow: open ? (big ? undefined : "0 0 14px rgba(242,201,125,.45)") : "inset 0 4px 12px rgba(0,0,0,.65)" }}>
        {open && (
          <span className="flex flex-col items-center text-[#3A1A0E]">
            <Flame className={big ? "h-8 w-8" : "h-3.5 w-3.5 sm:h-5 sm:w-5"} />
            {big ? <span className="wc-num mt-1 text-[24px] font-extrabold leading-none">+1℃</span>
              : <span className="wc-num text-[10px] font-extrabold leading-none sm:text-[13px]">{dayNum(date)}</span>}
          </span>
        )}
      </div>
      {/* 문짝 */}
      <div className="wc-door absolute inset-0">
        <div className={`wc-face absolute inset-0 overflow-hidden ${r} border border-[#FBF6EC]/15 shadow-[0_8px_18px_rgba(0,0,0,.4)]`} style={{ background: face }}>
          {big && <div className="absolute inset-[7px] rounded-[16px] border border-[#FBF6EC]/15" />}
          <div className={`absolute bottom-0 top-0 bg-[#F2C97D]/90 ${big ? "w-[12px]" : "w-[3px] sm:w-[5px]"}`} style={{ right: "24%" }} />
          <div className={`absolute left-0 right-0 bg-[#F2C97D]/90 ${big ? "h-[12px]" : "h-[3px] sm:h-[5px]"}`} style={{ bottom: "26%" }} />
          {big && (
            <svg className="absolute" width="46" height="30" viewBox="0 0 46 30" style={{ right: "calc(24% - 17px)", bottom: "calc(26% - 9px)" }} aria-hidden>
              <path d="M23 15 C12 2 2 6 6 15 C2 24 12 28 23 15Z M23 15 C34 2 44 6 40 15 C44 24 34 28 23 15Z" fill="#F2C97D" stroke="#B98A3E" strokeWidth="1.5" />
              <circle cx="23" cy="15" r="4.5" fill="#E0B565" />
            </svg>
          )}
          <span className={`wc-num absolute font-extrabold leading-none text-[#FBF6EC] ${big ? "left-4 top-4 text-[44px]" : "left-1.5 top-1 text-[12px] sm:left-2.5 sm:top-1.5 sm:text-[16px]"}`}>
            {dayNum(date)}
          </span>
          {state === "missed" && !big && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#F2C97D] sm:right-1.5 sm:top-1.5 sm:h-2 sm:w-2" />}
          {big && <span className="absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-[#F2C97D] shadow-[inset_0_-2px_0_rgba(0,0,0,.25)]" />}
          {big && <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent wc-anim" style={{ animation: "wc-shine 3.6s ease-in-out infinite" }} />}
        </div>
        <div className={`wc-face absolute inset-0 ${r}`} style={{ transform: "rotateY(180deg)", background: red ? "#6E1B19" : "#123326" }} />
      </div>
      {state === "today" && !big && <span className={`wc-anim pointer-events-none absolute inset-0 ${r}`} style={{ animation: "wc-ring 2s ease-in-out infinite" }} />}
    </button>
  );
}

/* ---------- 오늘의 창문 카드 ---------- */
export function TodayCard({ today, openedSet, isOwner, nickname, onOpen }) {
  const inRange = today >= START && today <= END;
  const missed = DATES.filter((d) => d < today && !openedSet.has(d));
  const done = openedSet.has(today);

  if (!inRange) {
    const before = today < START;
    return (
      <div className="rounded-[28px] border border-[#F2C97D]/25 bg-[#FBF6EC]/[.06] p-5 text-center">
        <TreePine className="mx-auto text-[#F2C97D]" size={28} />
        <h2 className="mt-2 text-[21px] font-extrabold">{before ? `${md(START)}에 첫 창문이 열려요` : "캠페인이 끝났어요"}</h2>
        <p className="mt-1 text-[14px] text-[#FBF6EC]/65">{before ? "조금만 기다려 주세요." : `${TOTAL}칸 중 ${openedSet.size}칸을 함께했어요. 고마워요!`}</p>
      </div>
    );
  }

  const c = CONTENT[diffDays(today, START)];
  const next = today < END ? addDays(today, 1) : null;

  return (
    <div className="relative overflow-hidden rounded-[28px] bg-[#FBF6EC] p-4 text-[#143326] shadow-[0_20px_50px_rgba(0,0,0,.35)] sm:p-5">
      <div className="flex items-stretch gap-4">
        <div className="w-[104px] shrink-0 sm:w-[128px]" style={{ aspectRatio: "4 / 5" }}>
          <Door big date={today} state={done ? "opened" : "today"} onClick={() => (isOwner ? onOpen(today) : onOpen(null))} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="text-[12.5px] font-bold text-[#B8322F]">오늘의 창문 · {md(today)}({weekday(today)}) · DAY {c.index + 1}/{TOTAL}</div>
          <h2 className="mt-1 text-[21px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[24px]">{c.title}</h2>
          {c.teaser && <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[#143326]/60 sm:text-[14px]">{c.teaser}</p>}
          <div className="mt-auto pt-3">
            {isOwner ? (
              done ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[14px] font-bold text-[#2F6B4F]"><Check size={17} /> 오늘의 온기 전달 완료</div>
                  <button onClick={() => onOpen(today)} className="text-[13px] font-semibold text-[#143326]/55 underline underline-offset-4">오늘 콘텐츠 다시 보기</button>
                  {next && <p className="text-[12.5px] leading-snug text-[#143326]/50">내일 {md(next)}({weekday(next)}) 창문 · ‘{CONTENT[c.index + 1].title}’</p>}
                </div>
              ) : (
                <button onClick={() => onOpen(today)}
                  className="flex h-12 w-full items-center justify-center gap-1.5 rounded-2xl bg-[#B8322F] text-[15px] font-bold text-white shadow-[0_8px_20px_rgba(184,50,47,.3)] transition hover:brightness-110 active:scale-[.98]">
                  퀴즈 풀고 온기 보내기 <ArrowRight size={17} />
                </button>
              )
            ) : (
              <p className="text-[14px] font-semibold text-[#143326]/70">
                {done ? `${santa(nickname)}는 오늘 창문을 열었어요` : `${santa(nickname)}의 오늘 창문은 아직 닫혀 있어요`}
              </p>
            )}
          </div>
        </div>
      </div>
      {isOwner && missed.length > 0 && (
        <button onClick={() => onOpen(missed[0])}
          className="mt-3 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#143326]/[.06] text-[13.5px] font-semibold text-[#143326]/75 transition hover:bg-[#143326]/10">
          <History size={15} /> 지난 창문 {missed.length}개도 열 수 있어요
        </button>
      )}
    </div>
  );
}

/* ---------- 주간 달력 ---------- */
export function CalendarGrid({ today, openedSet, onDay }) {
  const lead = weekdayIndexMon(START);
  const trail = 6 - weekdayIndexMon(END);
  return (
    <div>
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5" role="grid" aria-label="온기 캘린더">
        {WEEK_HEAD.map((w, i) => (
          <div key={w} className={`pb-0.5 text-center text-[11.5px] font-semibold sm:text-[12.5px] ${i >= 5 ? "text-[#F2C97D]/70" : "text-[#FBF6EC]/45"}`}>{w}</div>
        ))}
        {Array.from({ length: lead }, (_, i) => <div key={`l${i}`} />)}
        {DATES.map((d) => (
          <Door key={d} date={d} state={dayState(d, today, openedSet.has(d))} onClick={() => onDay(d)} />
        ))}
        {trail > 0 && (
          <div className="flex items-center justify-center gap-1 rounded-[10px] border border-[#F2C97D]/25 bg-[#F2C97D]/[.08] text-[#F2C97D] sm:rounded-[14px]" style={{ gridColumn: `span ${trail}` }} aria-hidden>
            <TreePine className="h-4 w-4 sm:h-6 sm:w-6" />
            {trail >= 2 && <span className="wc-hand hidden whitespace-nowrap text-[15px] font-bold leading-none sm:inline sm:text-[17px]">Merry X-mas</span>}
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-3.5 gap-y-1.5 text-[12px] text-[#FBF6EC]/55">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] bg-[#F2C97D] shadow-[0_0_6px_rgba(242,201,125,.7)]" />열림</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] bg-[#B8322F] ring-2 ring-[#F2C97D]" />오늘</span>
        <span className="inline-flex items-center gap-1.5"><span className="relative h-2.5 w-2.5 rounded-[3px] bg-[#2A6A4E]"><span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-[#F2C97D]" /></span>지난 날 · 열 수 있어요</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] border border-dashed border-[#FBF6EC]/40" />잠김</span>
      </div>
    </div>
  );
}
