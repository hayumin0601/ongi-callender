/* 완주 리워드 카드: 터니 키링 추첨 + 산타 인증서, 대학 TOP 3 핫초코 트럭 */
import React from "react";
import { Gift, Coffee, Check, Eye } from "lucide-react";
import { Turny } from "./Decor.jsx";
import { santa, won } from "./theme.js";
import { TOTAL, KEYRING_WINNERS } from "../config.js";

export default function Reward({ count, isOwner, nickname, onCert }) {
  const left = Math.max(0, TOTAL - count);
  const done = left === 0;
  return (
    <div className="space-y-2">
      <div className="relative overflow-hidden rounded-[24px] border border-[#F2C97D]/25 bg-gradient-to-br from-[#1E4A37] via-[#163C2D] to-[#0E241B] p-4 sm:p-5">
        <div className="pointer-events-none absolute -left-10 top-1/2 h-44 w-44 -translate-y-1/2 rounded-full blur-2xl" style={{ background: "radial-gradient(closest-side, rgba(242,201,125,.45), transparent)" }} />
        <div className="relative flex items-center gap-4">
          <div className="relative -my-1 shrink-0">
            <Turny size={78} />
            <span className="absolute bottom-0 left-1/2 h-2 w-14 -translate-x-1/2 rounded-full bg-black/25 blur-[3px]" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12.5px] font-bold text-[#F2C97D]">{TOTAL}칸 완주 리워드</div>
            <h3 className="mt-0.5 text-[20px] font-extrabold leading-tight tracking-[-0.02em]">한정판 터니 키링</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="rounded-full bg-[#B8322F] px-2.5 py-1 text-[12px] font-bold text-white">완주자 중 추첨 {won(KEYRING_WINNERS)}명</span>
              <span className="rounded-full border border-[#FBF6EC]/25 px-2.5 py-1 text-[12px] font-semibold text-[#FBF6EC]/80">산타 인증서 즉시 발급</span>
            </div>
          </div>
        </div>

        <div className="relative mt-4">
          <div className="flex items-center justify-between text-[12.5px]">
            <span className="font-semibold text-[#FBF6EC]/80">
              {done ? <><Check size={14} className="-mt-0.5 mr-0.5 inline text-[#F2C97D]" />{isOwner ? "추첨 응모 완료" : `${santa(nickname)} 응모 완료`}</>
                : isOwner ? `완주까지 ${left}칸 남았어요` : `${santa(nickname)}의 완주까지 ${left}칸`}
            </span>
            <span className="wc-num text-[#FBF6EC]/55">{count}/{TOTAL}칸</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#FBF6EC]/[.12]">
            <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${(count / TOTAL) * 100}%`, background: "linear-gradient(90deg,#E0714A,#F2C97D)", boxShadow: "0 0 10px rgba(242,201,125,.5)" }} />
          </div>
          <p className="mt-2.5 text-[12px] leading-relaxed text-[#FBF6EC]/50">
            {TOTAL}칸을 모두 열면 자동으로 응모돼요. 크리스마스가 지나면 완주자 중 {won(KEYRING_WINNERS)}명을 추첨해 키링을 보내 드려요.
            <br />쇼케이스 체험이라 실제 응모·추첨·발송은 이루어지지 않아요.
          </p>
          {isOwner && (
            <button onClick={onCert} className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-full border border-[#F2C97D]/40 px-3.5 text-[13px] font-semibold text-[#F2C97D] transition hover:bg-[#F2C97D]/10">
              {done ? <><Gift size={15} /> 산타 인증서 다시 보기</> : <><Eye size={15} /> 완주 인증서 미리보기</>}
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl bg-[#FBF6EC]/[.07] p-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#8A4B2A]"><Coffee size={20} /></span>
        <div className="text-[13.5px] leading-snug"><b className="text-[#F2C97D]">대학 랭킹 TOP 3</b><br />등유를 가장 많이 보낸 3개 대학에 핫초코 트럭이 찾아가요</div>
      </div>
    </div>
  );
}
