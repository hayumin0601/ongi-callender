/* 온기 대시보드: 누적 등유 · 19칸 진행 · 연속 참여 · 우리 학교 */
import React from "react";
import { School, Droplet, Flame, Users } from "lucide-react";
import { won, santa } from "./theme.js";
import { PRICE, TOTAL, DATES, md, START, END } from "../config.js";

export default function Dashboard({ openedSet, streak, nickname, school, schoolStat, isOwner }) {
  const count = openedSet.size;
  const pct = (count / TOTAL) * 100;
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-[#F2C97D]/20 bg-gradient-to-br from-[#1E4A37] to-[#0E241B] p-5 shadow-[0_20px_50px_rgba(0,0,0,.35)]">
      <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full blur-2xl transition-opacity duration-700"
        style={{ background: "radial-gradient(closest-side, rgba(242,201,125,.55), transparent)", opacity: 0.2 + (count / TOTAL) * 0.7 }} />

      <div className="relative flex items-center gap-5">
        {/* 온도계 */}
        <div className="relative flex shrink-0 flex-col items-center" aria-hidden>
          <div className="relative h-[124px] w-[24px] overflow-hidden rounded-t-full border-2 border-[#FBF6EC]/25 bg-[#FBF6EC]/10">
            {[1, 2, 3, 4].map((i) => (<span key={i} className="absolute right-0 h-px w-2 bg-[#FBF6EC]/30" style={{ bottom: `${i * 20}%` }} />))}
            <div className="absolute bottom-0 left-0 right-0 transition-[height] duration-[1200ms] ease-out"
              style={{ height: `${6 + pct * 0.94}%`, background: "linear-gradient(to top, #B8322F, #E0714A 55%, #F2C97D)", boxShadow: "0 0 18px rgba(242,201,125,.6)" }} />
          </div>
          <div className="-mt-1 h-10 w-10 rounded-full border-2 border-[#FBF6EC]/25 bg-[#B8322F]" style={{ boxShadow: `0 0 ${10 + count * 1.5}px rgba(242,140,90,.7)` }} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="inline-flex max-w-full items-center gap-1 truncate rounded-full bg-[#F2C97D] px-2.5 py-1 text-[12px] font-bold text-[#143326]">
              <School size={13} /> {school}
            </span>
            <span className="truncate text-[13px] text-[#FBF6EC]/65">{isOwner ? "내가" : `${santa(nickname)}가`} 보낸 온기</span>
          </div>
          <div className="mt-1.5 flex items-end gap-2">
            <span key={count} className="wc-anim wc-num text-[54px] font-extrabold leading-none text-[#F2C97D]" style={{ animation: "wc-pop .6s ease-out", textShadow: "0 0 24px rgba(242,201,125,.45)" }}>
              {count}<span className="text-[26px]">L</span>
            </span>
            <span className="mb-1.5 text-[13.5px] leading-tight text-[#FBF6EC]/60">
              {count ? <><span className="whitespace-nowrap">아이의 방 +1℃</span> <span className="whitespace-nowrap">× {count}일</span></> : <>첫 창문을<br className="sm:hidden" /> 기다려요</>}
            </span>
          </div>

          <div className="mt-3 flex gap-[3px]" role="progressbar" aria-valuemin={0} aria-valuemax={TOTAL} aria-valuenow={count} aria-label="열린 창문">
            {DATES.map((d, i) => (
              <span key={d} className="h-2.5 min-w-0 flex-1 rounded-full transition-all duration-700"
                title={md(d)}
                style={{ background: openedSet.has(d) ? "linear-gradient(90deg,#E0714A,#F2C97D)" : "rgba(251,246,236,.12)", boxShadow: openedSet.has(d) ? "0 0 8px rgba(242,201,125,.5)" : "none", transitionDelay: `${i * 20}ms` }} />
            ))}
          </div>
          <div className="mt-1 flex justify-between text-[12px] text-[#FBF6EC]/45">
            <span>{md(START)}</span><span className="wc-num">{count}/{TOTAL}칸</span><span>{md(END)}</span>
          </div>
        </div>
      </div>

      <div className="relative mt-4 grid grid-cols-3 gap-2">
        {[
          { label: "연속 참여", v: `${streak}일`, sub: `총 ${count}일 참여`, Icon: Flame },
          { label: "보낸 온기", v: `${won(count * PRICE)}원`, sub: `등유 ${count}L`, Icon: Droplet },
          { label: isOwner ? "우리 학교" : "친구 학교", v: schoolStat ? `${schoolStat.rank}위` : "–",
            sub: schoolStat ? `${won(schoolStat.liters)}L · ${won(schoolStat.participants)}명` : "아직 0명", Icon: Users },
        ].map(({ label, v, sub, Icon }) => (
          <div key={label} className="min-w-0 rounded-2xl bg-[#FBF6EC]/[.07] px-3 py-2.5">
            <div className="flex items-center gap-1 text-[12px] text-[#FBF6EC]/55"><Icon size={13} className="shrink-0" />{label}</div>
            <div key={v} className="wc-anim wc-num mt-0.5 truncate text-[18px] font-extrabold text-[#FBF6EC]" style={{ animation: "wc-pop .5s ease-out" }}>{v}</div>
            <div className="wc-num truncate text-[11.5px] text-[#FBF6EC]/50">{sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
