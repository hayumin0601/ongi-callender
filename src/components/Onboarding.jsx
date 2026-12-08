import React, { useState, useEffect } from "react";
import { CalendarDays, Search, Plus, ArrowRight, Gift, Coffee, ChevronDown } from "lucide-react";
import { TOP_SCHOOLS, searchSchools, exactSchool, SCHOOLS } from "../schools.js";
import { PERIOD_LABEL, CAMPAIGN, KEYRING_WINNERS } from "../config.js";
import { api } from "../api.js";
import { won } from "./theme.js";
import { NightHouse, ShowcaseNote } from "./Decor.jsx";
import Why from "./Why.jsx";

/* ---------- 온보딩 ---------- */
export default function Onboarding({ onStart }) {
  const [nick, setNick] = useState("");
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState("");
  const [leaving, setLeaving] = useState(false);
  const [stats, setStats] = useState(null);
  const query = q.trim();
  // 검색어가 없으면 상위 10개, 있으면 4년제 전체·주요 전문대 목록에서 검색 (고른 학교는 항상 맨 앞에 유지)
  const found = query ? searchSchools(query) : TOP_SCHOOLS;
  const matches = picked && !found.includes(picked) ? [picked, ...found] : found;
  const canCustom = query.length >= 2 && !exactSchool(query) && picked !== query;
  const ready = nick.trim().length > 0 && picked;

  // 지금까지의 참여 인원 · 등유 (20초마다, 화면이 보일 때만)
  useEffect(() => {
    let alive = true;
    const load = () => document.visibilityState !== "hidden" && api.getFeed().then((f) => alive && f && setStats(f)).catch(() => {});
    load();
    const iv = setInterval(load, 20000);
    return () => { alive = false; clearInterval(iv); };
  }, []);

  const submit = (e) => {
    e.preventDefault();
    if (!ready) return;
    setLeaving(true);
    setTimeout(() => Promise.resolve(onStart(nick.trim(), picked)).catch(() => setLeaving(false)), 420);
  };

  return (
    <div className={`relative z-10 mx-auto w-full max-w-[460px] px-5 py-8 transition-all duration-500 lg:grid lg:max-w-[1120px] lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start lg:gap-16 lg:px-10 lg:py-16 ${leaving ? "scale-[.97] opacity-0" : "opacity-100"}`}>
      <div>
      <div className="wc-anim" style={{ animation: "wc-rise .7s ease-out both" }}>
        <NightHouse className="mx-auto w-full max-w-[360px] lg:mx-0 lg:max-w-[400px]" />
        <div className="mt-5 text-center lg:text-left">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F2C97D]/40 bg-[#F2C97D]/10 px-3 py-1 text-[13px] font-semibold text-[#F2C97D]">
            <CalendarDays size={14} /> {PERIOD_LABEL} · 크리스마스까지 매일 한 칸
          </span>
          <h1 className="mt-3 text-[40px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#FBF6EC] lg:text-[54px]">{CAMPAIGN}</h1>
          <p className="mt-3 text-[16px] leading-relaxed text-[#FBF6EC]/75 lg:text-[18px]">내 방 보일러 1도 올릴 때,<br /><b className="font-bold text-[#F2C97D]">아이의 방에도 온기를</b></p>
          <p className="mt-3 flex min-h-5 items-center justify-center gap-1.5 text-[13.5px] text-[#FBF6EC]/65 lg:justify-start" aria-live="polite">
            {stats && (
              <>
                <span className="wc-anim h-1.5 w-1.5 shrink-0 rounded-full bg-[#F2C97D]" style={{ animation: "wc-twinkle 1.6s infinite" }} />
                {stats.participants ? <span>지금까지 <b className="wc-num text-[#FBF6EC]">{won(stats.participants)}명</b>이 등유 <b className="wc-num text-[#F2C97D]">{won(stats.liters)}L</b>를 보냈어요</span>
                  : <span>아직 참여자 0명 · 첫 번째 산타가 되어 보세요</span>}
              </>
            )}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-1.5 text-[12.5px] font-semibold lg:justify-start">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF6EC]/10 px-2.5 py-1 text-[#FBF6EC]/80"><Gift size={13} className="text-[#F2C97D]" /> 완주하면 터니 키링 추첨 {won(KEYRING_WINNERS)}명</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF6EC]/10 px-2.5 py-1 text-[#FBF6EC]/80"><Coffee size={13} className="text-[#F2C97D]" /> TOP 3 대학 핫초코 트럭</span>
          </div>
          <a href="#wc-start" onClick={(e) => { e.preventDefault(); document.getElementById("wc-start")?.scrollIntoView({ behavior: "smooth", block: "start" }); setTimeout(() => document.getElementById("wc-nick")?.focus({ preventScroll: true }), 500); }}
            className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-[#FBF6EC]/55 underline-offset-4 transition hover:text-[#FBF6EC] hover:underline lg:hidden">
            바로 시작하기 <ChevronDown size={15} />
          </a>
        </div>
      </div>
      <Why />
      </div>

      <div id="wc-start" className="scroll-mt-6 lg:sticky lg:top-10">
      <form onSubmit={submit} className="wc-anim mt-8 rounded-[28px] bg-[#FBF6EC] p-5 text-[#143326] shadow-[0_20px_60px_rgba(0,0,0,.35)] lg:mt-0" style={{ animation: "wc-rise .7s ease-out .12s both" }}>
        <div className="mb-4">
          <div className="text-[19px] font-extrabold tracking-[-0.02em]">지금 시작해요</div>
          <p className="mt-0.5 text-[13px] text-[#143326]/55">크리스마스까지 하루 한 칸, 함께해요</p>
        </div>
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
          {query ? (found.length ? `검색 결과 ${found.length}곳` : "목록에 없는 학교예요") : `자주 찾는 10곳 · 4년제·전문대 ${SCHOOLS.length}곳 검색 가능`}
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
    </div>
  );
}

