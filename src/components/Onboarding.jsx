import React, { useState } from "react";
import { CalendarDays, Search, Plus, ArrowRight } from "lucide-react";
import { TOP_SCHOOLS, searchSchools, exactSchool } from "../schools.js";
import { PERIOD_LABEL, CAMPAIGN } from "../config.js";
import { NightHouse, ShowcaseNote } from "./Decor.jsx";

/* ---------- 온보딩 ---------- */
export default function Onboarding({ onStart }) {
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
            <CalendarDays size={14} /> {PERIOD_LABEL} · 크리스마스까지 매일 한 칸
          </span>
          <h1 className="mt-3 text-[40px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#FBF6EC]">{CAMPAIGN}</h1>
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

