/* 오늘의 온기 열기 모달 + 간편결제 체험 */
import React, { useEffect } from "react";
import { X, Check, Flame, Fingerprint, Loader2 } from "lucide-react";
import DayContent from "./DayContent.jsx";
import { md, weekday, TOTAL } from "../config.js";

export default function DayModal({ c, isToday, opened, payState, onPay, onClose, ctx }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && payState === "idle" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose, payState]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-[3px] sm:items-center sm:p-6" onClick={() => payState === "idle" && onClose()}
      role="dialog" aria-modal="true" aria-label={`${md(c.date)} ${c.title}`}>
      <div onClick={(e) => e.stopPropagation()}
        className="wc-anim relative max-h-[90vh] w-full max-w-[480px] overflow-y-auto rounded-t-[30px] bg-[#FBF6EC] sm:rounded-[30px]"
        style={{ animation: "wc-sheet .45s cubic-bezier(.2,.8,.2,1)" }}>
        <div className="relative overflow-hidden bg-gradient-to-br from-[#1E4A37] to-[#0E241B] px-5 pb-5 pt-5 text-[#FBF6EC]">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full blur-2xl" style={{ background: "radial-gradient(closest-side, rgba(242,201,125,.5), transparent)" }} />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <div className="text-[13px] font-semibold text-[#F2C97D]">{md(c.date)} ({weekday(c.date)}) · DAY {c.index + 1}/{TOTAL} · {isToday ? "오늘의 온기" : "지난 창문"}</div>
              <h2 className="mt-1 text-[26px] font-extrabold leading-tight tracking-[-0.02em]">{c.title}</h2>
            </div>
            <button onClick={onClose} aria-label="닫기" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 transition hover:bg-white/20"><X size={20} /></button>
          </div>
        </div>
        <div className="px-5 py-5"><DayContent key={c.date} c={c} ctx={ctx} /></div>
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
