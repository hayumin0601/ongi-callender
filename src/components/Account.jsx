/* 닉네임 + 비밀번호(숫자 4자리) 입력 부품과 비밀번호 설정 창 */
import React, { useState, useRef, useEffect } from "react";
import { Eye, EyeOff, KeyRound, Loader2, X } from "lucide-react";
import { PIN_RE, errorText } from "../api.js";

export const FIELD = "h-12 w-full rounded-2xl border bg-white px-4 text-[16px] outline-none transition focus:border-[#B8322F] focus:ring-4 focus:ring-[#B8322F]/15";
const border = (bad) => (bad ? "border-[#B8322F]" : "border-[#143326]/15");

export function NickInput({ id = "wc-nick", value, onChange, invalid, inputRef, autoComplete = "username" }) {
  return (
    <input id={id} ref={inputRef} value={value} maxLength={10} onChange={(e) => onChange(e.target.value)} placeholder="예: 겨울산타"
      autoComplete={autoComplete} autoCapitalize="off" spellCheck={false} aria-invalid={invalid || undefined}
      className={`mt-2 ${FIELD} ${border(invalid)}`} />
  );
}

/** 라벨 + 채워지는 점 4개 + 보기/숨기기 */
export function PinField({ id = "wc-pin", label, value, onChange, autoComplete, invalid, inputRef, hint }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-[14px] font-bold">{label}</label>
        <span className="flex gap-1" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`h-1.5 w-1.5 rounded-full transition ${i < value.length ? "bg-[#B8322F]" : "bg-[#143326]/15"}`} />
          ))}
        </span>
      </div>
      <div className="relative mt-2">
        <KeyRound size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#143326]/40" />
        <input id={id} ref={inputRef} type={show ? "text" : "password"} inputMode="numeric" pattern="[0-9]*"
          autoComplete={autoComplete} value={value} aria-invalid={invalid || undefined}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="숫자 4자리"
          className={`${FIELD} ${border(invalid)} pl-11 pr-12 font-bold tracking-[.35em] placeholder:font-normal placeholder:tracking-normal`} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "비밀번호 숨기기" : "비밀번호 보기"}
          className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl text-[#143326]/45 transition hover:text-[#143326]">
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {hint && <p className="mt-1.5 text-[12.5px] text-[#143326]/50">{hint}</p>}
    </div>
  );
}

export function FormError({ children }) {
  if (!children) return null;
  return (
    <p role="alert" className="wc-anim mt-4 rounded-2xl bg-[#B8322F]/10 px-3.5 py-2.5 text-[13.5px] font-semibold leading-snug text-[#B8322F]"
      style={{ animation: "wc-shake .4s ease-out" }}>
      {children}
    </p>
  );
}

/* 캘린더 주인이 닉네임·비밀번호를 정하거나 바꾸는 창 */
export function CredentialsModal({ nickname, hasPin, onSave, onClose }) {
  const [nick, setNick] = useState(nickname);
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const pinRef = useRef(null);
  const ready = nick.trim() && PIN_RE.test(pin);

  useEffect(() => {
    const f = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [onClose]);

  const submit = async (e) => {
    e.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    setErr(null);
    try { await onSave(nick.trim(), pin); }
    catch (e2) { setErr(e2); setBusy(false); }
  };
  const taken = String(err?.message || "").includes("nickname taken");

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/70 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="닉네임과 비밀번호">
      <div className="flex min-h-full items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <form onSubmit={submit} className="wc-anim relative w-full max-w-[400px] rounded-[30px] bg-[#FBF6EC] p-5 text-[#143326]" style={{ animation: "wc-rise .35s ease-out" }}>
          <button type="button" onClick={onClose} aria-label="닫기" className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full text-[#143326]/50 transition hover:bg-[#143326]/5 hover:text-[#143326]"><X size={20} /></button>
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#B8322F]/10 text-[#B8322F]"><KeyRound size={22} /></span>
          <h3 className="mt-3 text-[21px] font-extrabold tracking-[-0.02em]">{hasPin ? "닉네임·비밀번호 바꾸기" : "비밀번호를 설정해 주세요"}</h3>
          <p className="mt-1 text-[13.5px] leading-relaxed text-[#143326]/60">
            다른 기기나 브라우저에서는 첫 화면에서 <b className="text-[#143326]">닉네임과 비밀번호 4자리</b>로 내 캘린더에 들어와요.
          </p>

          <label htmlFor="wc-cred-nick" className="mt-5 block text-[14px] font-bold">닉네임</label>
          <NickInput id="wc-cred-nick" value={nick} onChange={(v) => { setNick(v); setErr(null); }} invalid={taken} />
          <div className="mt-4">
            <PinField id="wc-cred-pin" label={hasPin ? "새 비밀번호" : "비밀번호"} value={pin} onChange={(v) => { setPin(v); setErr(null); }}
              autoComplete="new-password" inputRef={pinRef} hint="생일·1234처럼 쉬운 숫자는 피해 주세요" />
          </div>
          <FormError>{err && errorText(err)}</FormError>
          <button type="submit" disabled={!ready || busy}
            className="mt-5 flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#B8322F] text-[16px] font-bold text-white transition enabled:hover:brightness-110 enabled:active:scale-[.98] disabled:cursor-not-allowed disabled:bg-[#143326]/20">
            {busy ? <><Loader2 size={18} className="wc-anim" style={{ animation: "wc-spin 1s linear infinite" }} /> 저장하는 중…</> : "저장하기"}
          </button>
        </form>
      </div>
    </div>
  );
}
