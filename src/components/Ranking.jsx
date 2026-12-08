/* 대학 온기 랭킹전: 보낸 등유(L)가 많은 순, 같으면 참여자 수 순. 참여자 수도 항상 함께 보여 줌 */
import React, { useState, useEffect, useMemo, useRef } from "react";
import { Coffee, Crown, ChevronUp, Loader2, Trophy, Droplet, Users } from "lucide-react";
import { won, josa } from "./theme.js";
import { md, START, END, byLiters } from "../config.js";

const ROW = 78;
const MEDAL = ["linear-gradient(135deg,#FFE7A3,#E2AE3E)", "linear-gradient(135deg,#F2F2F2,#AEB4B8)", "linear-gradient(135deg,#F1C59B,#B8743F)"];

export default function Ranking({ schools, loading, mySchool, feed, total, tag = "우리 학교" }) {
  const sorted = useMemo(() => [...schools].sort(byLiters), [schools]);
  const myRank = sorted.findIndex((s) => s.name === mySchool);
  const me = myRank >= 0 ? sorted[myRank] : null;
  const top = Math.max(1, sorted[0]?.liters ?? 0);
  const prev = useRef(null); // 첫 데이터가 오기 전에는 비교하지 않음
  const [up, setUp] = useState(null);

  useEffect(() => {
    if (loading) return;
    const was = prev.current;
    prev.current = myRank;
    if (was === null) return;
    if (myRank >= 0 && (was < 0 || myRank < was)) {
      setUp({ n: was < 0 ? null : was - myRank, k: Date.now() });
      const t = setTimeout(() => setUp(null), 2800);
      return () => clearTimeout(t);
    }
  }, [myRank, loading]);

  const visible = sorted.slice(0, 12);
  const rows = Math.min(10, sorted.length);

  return (
    <div className="rounded-[28px] bg-[#FBF6EC] p-4 text-[#143326] shadow-[0_20px_50px_rgba(0,0,0,.3)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[24px] font-extrabold tracking-[-0.02em]">대학 온기 랭킹전</h2>
          <p className="mt-0.5 text-[13.5px] text-[#143326]/60">보낸 등유(L)가 많은 순서로 순위를 매겨요</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#B8322F] px-2.5 py-1 text-[12px] font-bold text-white">
          <span className="wc-anim h-2 w-2 rounded-full bg-white" style={{ animation: "wc-twinkle 1.2s infinite" }} /> 실시간
        </span>
      </div>

      {/* 전체 누적: 참여 인원 · 보낸 등유 */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {[["전체 참여", Users, total ? `${won(total.participants)}명` : "–"], ["보낸 등유", Droplet, total ? `${won(total.liters)}L` : "–"]].map(([label, Icon, v]) => (
          <div key={label} className="flex items-center justify-between gap-2 rounded-2xl bg-white px-3.5 py-2.5">
            <span className="flex items-center gap-1.5 text-[13px] text-[#143326]/60"><Icon size={14} className="text-[#B8322F]" />{label}</span>
            <span key={v} className="wc-anim wc-num text-[18px] font-extrabold" style={{ animation: "wc-pop .45s ease-out" }}>{v}</span>
          </div>
        ))}
      </div>

      <div className="mt-2 flex items-center gap-2 rounded-2xl bg-[#143326] px-3 py-2.5 text-[13px] text-[#FBF6EC]">
        <Coffee size={16} className="shrink-0 text-[#F2C97D]" />
        <span className="min-w-0">크리스마스까지 등유를 가장 많이 보낸 <b className="text-[#F2C97D]">TOP 3</b> 대학에 무료 핫초코 트럭이 찾아가요</span>
      </div>
      <div className="mt-2 h-5 truncate text-[12.5px] text-[#143326]/55" aria-live="polite">{feed}</div>

      {loading && !sorted.length && (
        <div className="grid h-40 place-items-center"><Loader2 size={20} className="wc-anim text-[#143326]/40" style={{ animation: "wc-spin 1s linear infinite" }} /></div>
      )}
      {!loading && !sorted.length && (
        <div className="mt-1 rounded-2xl border border-dashed border-[#143326]/20 bg-white/60 px-5 py-8 text-center">
          <Trophy className="mx-auto text-[#F2C97D]" size={30} />
          <p className="mt-2 text-[16px] font-bold">아직 1위 자리가 비어 있어요</p>
          <p className="mt-1 text-[13.5px] text-[#143326]/60">첫 온기를 보내면 {josa(mySchool, "이", "가")} 랭킹에 올라가요.</p>
        </div>
      )}

      <div className="relative mt-1 overflow-hidden transition-[height] duration-500" style={{ height: ROW * rows }}>
        {visible.map((s, i) => {
          const mine = s.name === mySchool;
          return (
            <div key={s.name} className="wc-rank-row absolute left-0 right-0" style={{ height: ROW, transform: `translateY(${i * ROW}px)`, transition: "transform .8s cubic-bezier(.2,.8,.2,1)", zIndex: mine ? 2 : 1 }}>
              <div className={`flex h-[70px] items-center gap-3 rounded-2xl px-3 transition-colors ${mine ? "bg-[#FFF1CF] ring-2 ring-[#F2C97D]" : i < 3 ? "bg-white" : "bg-white/55"}`}>
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[15px] font-extrabold"
                  style={i < 3 ? { background: MEDAL[i], color: "#3A2A10", boxShadow: "0 3px 8px rgba(0,0,0,.15)" } : { color: "rgba(20,51,38,.55)" }}>
                  {i === 0 ? <Crown size={17} /> : i + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[16px] font-bold">{s.name}</span>
                    {mine && <span className="shrink-0 rounded-full bg-[#B8322F] px-1.5 py-0.5 text-[11px] font-bold text-white">{tag}</span>}
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#143326]/10" title="1위 대비 보낸 등유">
                    <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${Math.max(4, (s.liters / top) * 100)}%`, background: i < 3 ? "linear-gradient(90deg,#E0714A,#F2C97D)" : "#2F6B4F" }} />
                  </div>
                  <div className={`mt-1 flex items-center gap-1 truncate text-[12px] ${i < 3 ? "font-bold text-[#B8322F]" : "text-[#143326]/55"}`}>
                    {i < 3 && <><Coffee size={12} className="shrink-0" /> 핫초코 트럭 후보 ·</>}
                    <Users size={12} className="shrink-0" /> {won(s.participants)}명 참여
                  </div>
                </div>
                <div key={s.liters} className="wc-anim wc-num shrink-0 text-right text-[19px] font-extrabold" style={{ animation: "wc-pop .45s ease-out" }}>
                  {won(s.liters)}<span className="ml-0.5 text-[13px] font-semibold">L</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {myRank >= 10 && me && (
        <div className="mt-1 flex items-center gap-3 rounded-2xl border border-dashed border-[#B8322F]/40 bg-white px-3 py-3">
          <span className="wc-num w-9 text-center text-[15px] font-extrabold text-[#B8322F]">{myRank + 1}</span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[15px] font-bold">{me.name} <span className="text-[12px] font-semibold text-[#B8322F]">{tag}</span></div>
            <div className="text-[12px] text-[#143326]/55">{won(me.participants)}명 참여 · 10위까지 {won(Math.max(1, sorted[9].liters - me.liters + 1))}L 더!</div>
          </div>
          <div className="wc-num text-[19px] font-extrabold">{won(me.liters)}<span className="ml-0.5 text-[13px]">L</span></div>
        </div>
      )}

      {up && (
        <div key={up.k} className="wc-anim pointer-events-none mt-2 flex items-center justify-center gap-1 rounded-full bg-[#2F6B4F] py-2 text-[14px] font-bold text-white" style={{ animation: "wc-pop .5s ease-out" }}>
          <ChevronUp size={18} /> {up.n ? `${mySchool} ${up.n}계단 상승! 지금 ${myRank + 1}위` : `${mySchool} 랭킹 진입! 지금 ${myRank + 1}위`}
        </div>
      )}
      <p className="mt-3 text-[11.5px] leading-relaxed text-[#143326]/45">{md(START)} 0L에서 시작해 {md(END)} 크리스마스까지 쌓여요 · 체험 참여 기준 쇼케이스 집계</p>
    </div>
  );
}
