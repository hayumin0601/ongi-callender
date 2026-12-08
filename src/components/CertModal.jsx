/* 산타 인증서 모달 (인스타 스토리 9:16) */
import React, { useRef, useState } from "react";
import { Sparkles, Gift, Download, Link2, Loader2 } from "lucide-react";
import { Turny } from "./Decor.jsx";
import { santa, won } from "./theme.js";
import { TOTAL, START, END, md, CAMPAIGN, KEYRING_WINNERS } from "../config.js";

export default function CertModal({ nickname, school, preview, onClose, onCopy, onSave }) {
  const cardRef = useRef(null);
  const [saving, setSaving] = useState(false);
  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/70 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="크리스마스 산타 인증서">
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="wc-anim w-full max-w-[420px] rounded-[30px] bg-[#FBF6EC] p-5 text-[#143326]" style={{ animation: "wc-pop .55s ease-out" }}>
          <div className="text-center">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#B8322F]/10 px-3 py-1 text-[13px] font-bold text-[#B8322F]"><Sparkles size={14} /> {preview ? "완주 인증서 미리보기" : `${TOTAL}칸 완주`}</span>
            <h3 className="mt-2 text-[24px] font-extrabold leading-tight tracking-[-0.02em]">{preview ? <>크리스마스까지 {TOTAL}칸을 열면<br />이 인증서가 발급돼요</> : <>산타 인증서 발급 &<br />터니 키링 응모 완료</>}</h3>
            <p className="mt-1.5 text-[12.5px] text-[#143326]/55">쇼케이스용 체험 인증서예요 · 실제 결제·기부와 응모·추첨은 이루어지지 않아요</p>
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
                <Turny size={86} swing={false} />
                <div className="mt-2 max-w-full truncate text-[24px] font-extrabold leading-tight">{santa(nickname)}</div>
                <div className="mt-0.5 max-w-full truncate text-[13px] opacity-75">{school}</div>
                <div className="mt-3 rounded-full bg-[#F2C97D] px-3 py-1 text-[13px] font-extrabold text-[#143326]">등유 {TOTAL}L · {TOTAL}일의 +1℃</div>
              </div>
              <div className="flex w-full items-end justify-between">
                <div className="text-left text-[10.5px] leading-tight opacity-60">{CAMPAIGN} · 체험<br />{START.replaceAll("-", ".")} – {md(END)}</div>
                <div className="grid h-14 w-14 rotate-[-12deg] place-items-center rounded-full border-2 border-[#B8322F] bg-[#FBF6EC] text-[11px] font-extrabold leading-tight text-[#B8322F]">{preview ? <>미리<br />보기</> : <>{TOTAL}칸<br />완주</>}</div>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-white px-4 py-3 text-[14px]">
            <div className="flex items-center gap-2 font-bold"><Gift size={16} className="text-[#B8322F]" /> 한정판 ‘터니 키링’ {preview ? `추첨 ${won(KEYRING_WINNERS)}명 · 완주하면 자동 응모` : `추첨 ${won(KEYRING_WINNERS)}명 · 응모 완료`}</div>
            <p className="mt-0.5 text-[13px] leading-snug text-[#143326]/60">크리스마스가 지나면 완주자 중 {won(KEYRING_WINNERS)}명을 추첨해 보내 드려요. 인스타 스토리에 인증서를 올리고 친구를 태그해 보세요.</p>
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
