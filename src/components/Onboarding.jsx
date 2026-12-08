import React, { useState, useEffect, useRef } from "react";
import { CalendarDays, Search, Plus, ArrowRight, Gift, Coffee, ChevronDown, Loader2 } from "lucide-react";
import { TOP_SCHOOLS, searchSchools, exactSchool, SCHOOLS } from "../schools.js";
import { PERIOD_LABEL, CAMPAIGN, KEYRING_WINNERS } from "../config.js";
import { api, errorText, PIN_RE } from "../api.js";
import { lastNick } from "../session.js";
import { won, santa } from "./theme.js";
import { NightHouse, ShowcaseNote } from "./Decor.jsx";
import { NickInput, PinField, FormError, FIELD } from "./Account.jsx";
import Why from "./Why.jsx";

/* ---------- 온보딩 (처음이에요 = 새 캘린더 · 이어서 하기 = 닉네임 + 비밀번호로 다시 들어오기) ---------- */
export default function Onboarding({ onEnter, initialMode }) {
  const [remembered] = useState(lastNick); // 이 브라우저에서 마지막으로 쓴 닉네임
  const [mode, setMode] = useState(initialMode || (remembered ? "login" : "new"));
  const [nick, setNick] = useState(mode === "login" ? remembered : "");
  const [pin, setPin] = useState("");
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [leaving, setLeaving] = useState(false);
  const [stats, setStats] = useState(null);
  const nickRef = useRef(null);
  const pinRef = useRef(null);
  const isNew = mode === "new";
  const query = q.trim();
  // 검색어가 없으면 상위 10개, 있으면 4년제 전체·주요 전문대 목록에서 검색 (고른 학교는 항상 맨 앞에 유지)
  const found = query ? searchSchools(query) : TOP_SCHOOLS;
  const matches = picked && !found.includes(picked) ? [picked, ...found] : found;
  const canCustom = query.length >= 2 && !exactSchool(query) && picked !== query;
  const ready = nick.trim().length > 0 && PIN_RE.test(pin) && (!isNew || picked);
  const taken = String(err?.message || "").includes("nickname taken");

  // 지금까지의 참여 인원 · 등유 (20초마다, 화면이 보일 때만)
  useEffect(() => {
    let alive = true;
    const load = () => document.visibilityState !== "hidden" && api.getFeed().then((f) => alive && f && setStats(f)).catch(() => {});
    load();
    const iv = setInterval(load, 20000);
    return () => { alive = false; clearInterval(iv); };
  }, []);

  const switchMode = (m) => {
    if (m === mode) return;
    setMode(m);
    setErr(null);
    setPin("");
    if (m === "login" && !nick.trim()) setNick(remembered);
    if (m === "new" && nick === remembered) setNick("");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    setErr(null);
    try {
      const n = nick.trim();
      const r = isNew ? await api.createCalendar(n, picked, pin) : await api.login(n, pin);
      setLeaving(true);
      setTimeout(() => onEnter({ id: r.id, token: r.token, nickname: r.nickname || n }), 420);
    } catch (e2) {
      setErr(e2);
      setBusy(false);
      const m = String(e2?.message || "");
      if (m.includes("nickname taken")) nickRef.current?.focus();
      else if (m.startsWith("wrong")) { setPin(""); pinRef.current?.focus(); }
    }
  };

  // 모바일: 소개 아래에 있는 시작 카드로 이동 (이어서 하기면 비밀번호 칸으로)
  const jump = (e) => {
    e.preventDefault();
    document.getElementById("wc-start")?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => (!isNew && nick.trim() ? pinRef : nickRef).current?.focus({ preventScroll: true }), 500);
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
          {!isNew && remembered ? (
            <a href="#wc-start" onClick={jump}
              className="mt-5 inline-flex h-11 max-w-full items-center gap-1.5 rounded-full bg-[#FBF6EC] px-5 text-[14.5px] font-bold text-[#143326] shadow-[0_8px_24px_rgba(0,0,0,.25)] transition active:scale-[.98] lg:hidden">
              <span className="truncate">{santa(remembered)}로 이어서 하기</span> <ChevronDown size={16} className="shrink-0" />
            </a>
          ) : (
            <a href="#wc-start" onClick={jump}
              className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-[#FBF6EC]/55 underline-offset-4 transition hover:text-[#FBF6EC] hover:underline lg:hidden">
              {isNew ? "바로 시작하기" : "닉네임으로 이어서 하기"} <ChevronDown size={15} />
            </a>
          )}
        </div>
      </div>
      <Why />
      </div>

      <div id="wc-start" className="scroll-mt-6 lg:sticky lg:top-10">
      <form onSubmit={submit} noValidate className="wc-anim mt-8 rounded-[28px] bg-[#FBF6EC] p-5 text-[#143326] shadow-[0_20px_60px_rgba(0,0,0,.35)] lg:mt-0" style={{ animation: "wc-rise .7s ease-out .12s both" }}>
        <div role="tablist" aria-label="시작 방법" className="grid grid-cols-2 gap-1 rounded-2xl bg-[#143326]/[.07] p-1">
          {[["new", "처음이에요"], ["login", "이어서 하기"]].map(([m, label]) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => switchMode(m)}
              className={`h-10 rounded-xl text-[14px] font-bold transition ${mode === m ? "bg-white text-[#143326] shadow-[0_2px_8px_rgba(20,51,38,.12)]" : "text-[#143326]/50 hover:text-[#143326]/80"}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="mb-4 mt-4">
          <div className="text-[19px] font-extrabold tracking-[-0.02em]">{isNew ? "지금 시작해요" : "다시 오셨네요"}</div>
          <p className="mt-0.5 text-[13px] text-[#143326]/55">{isNew ? "크리스마스까지 하루 한 칸, 함께해요" : "닉네임과 비밀번호로 내 캘린더를 이어서 열어요"}</p>
        </div>

        <label htmlFor="wc-nick" className="text-[14px] font-bold">{isNew ? "내 닉네임" : "닉네임"}</label>
        <NickInput inputRef={nickRef} value={nick} onChange={(v) => { setNick(v); setErr(null); }} invalid={taken} />

        <div className="mt-4">
          <PinField label={isNew ? "비밀번호 정하기" : "비밀번호"} value={pin} onChange={(v) => { setPin(v); if (!taken) setErr(null); }} inputRef={pinRef}
            autoComplete={isNew ? "new-password" : "current-password"}
            hint={isNew ? "다른 기기에서 들어올 때 닉네임과 함께 입력해요" : null} />
        </div>

        {isNew && (
          <>
            <label htmlFor="wc-school" className="mt-4 block text-[14px] font-bold">소속 대학교</label>
            <div className="relative mt-2">
              <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#143326]/40" />
              <input id="wc-school" value={q} onChange={(e) => setQ(e.target.value)} placeholder="학교 이름 검색 또는 직접 입력"
                className={`${FIELD} border-[#143326]/15 pl-11 pr-4`} />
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
          </>
        )}

        <FormError>{err && errorText(err)}</FormError>

        <button type="submit" disabled={!ready || busy}
          className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#B8322F] text-[17px] font-bold text-white shadow-[0_10px_24px_rgba(184,50,47,.35)] transition enabled:hover:brightness-110 enabled:active:scale-[.98] disabled:cursor-not-allowed disabled:bg-[#143326]/20 disabled:shadow-none">
          {busy ? <><Loader2 size={19} className="wc-anim" style={{ animation: "wc-spin 1s linear infinite" }} /> {isNew ? "만드는 중…" : "확인하는 중…"}</>
            : <>{isNew ? "내 온기 캘린더 만들기" : "내 캘린더 이어서 열기"} <ArrowRight size={19} /></>}
        </button>
        <p className="mt-3 text-center text-[13px] text-[#143326]/55">
          {isNew
            ? (picked ? <>‘<b className="text-[#143326]">{picked}</b>’ 대표 산타로 참여해요</> : "닉네임·비밀번호·학교만 정하면 10초 만에 시작")
            : <>처음이라면 <button type="button" onClick={() => switchMode("new")} className="font-bold text-[#B8322F] underline-offset-4 hover:underline">새 캘린더 만들기</button></>}
        </p>
      </form>
      <ShowcaseNote className="mt-4" />
      </div>
    </div>
  );
}

