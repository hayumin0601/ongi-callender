/* 응원 방명록: 트리에 오너먼트로 달리는 친구 응원 */
import React, { useState } from "react";
import { Send, Flame, Heart, TreePine, Loader2, Trash2, Flag } from "lucide-react";
import { Bauble, ORN, ornOf, TREE_SLOTS } from "./Decor.jsx";
import { santa } from "./theme.js";

/* ---------- 친구 응원 & 트리 ---------- */
export default function Cheer({ messages, onAdd, onShare, onReport, onDelete, nickname, isOwner, onCreateOwn }) {
  const [name, setName] = useState("");
  const [orn, setOrn] = useState("coffee");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [sel, setSel] = useState(null);
  const [reported, setReported] = useState({});
  const onTree = messages.slice(-TREE_SLOTS.length);
  const selected = messages.find((m) => m.id === sel) || messages[messages.length - 1];
  const newestId = messages[messages.length - 1]?.id;

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !text.trim() || busy) return;
    setBusy(true);
    try {
      const id = await onAdd({ name: name.trim(), orn, text: text.trim() });
      setSel(id); setName(""); setText("");
    } catch { /* 안내는 상위에서 토스트로 */ }
    setBusy(false);
  };

  return (
    <div id="cheer" className="rounded-[28px] bg-[#FBF6EC] p-4 text-[#143326] shadow-[0_20px_50px_rgba(0,0,0,.3)] sm:p-5">
      <h2 className="text-[24px] font-extrabold tracking-[-0.02em]">응원 방명록</h2>
      <p className="mt-0.5 text-[13.5px] text-[#143326]/60">친구가 남긴 응원이 {santa(nickname)}의 트리에 달려요</p>
      {isOwner ? (
        <button onClick={() => onShare("내 캘린더 링크를 복사했어요. 친구에게 보내 보세요!")}
          className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#B8322F] text-[15px] font-bold text-white shadow-[0_8px_20px_rgba(184,50,47,.3)] transition hover:brightness-110 active:scale-[.98]">
          <Send size={17} /> 친구에게 내 캘린더 링크 보내기
        </button>
      ) : (
        <button onClick={onCreateOwn}
          className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#B8322F] text-[15px] font-bold text-white shadow-[0_8px_20px_rgba(184,50,47,.3)] transition hover:brightness-110 active:scale-[.98]">
          <Flame size={17} /> 나도 내 온기 캘린더 만들기
        </button>
      )}

      {/* 트리 */}
      <div className="relative mt-4 overflow-hidden rounded-[24px] bg-gradient-to-b from-[#143326] to-[#0E241B] px-3 pb-3 pt-4">
        {!selected && (
          <div className="relative z-10 mx-auto max-w-[320px] rounded-2xl border border-dashed border-[#F2C97D]/40 px-4 py-3 text-center text-[#FBF6EC]">
            <p className="text-[14.5px] font-semibold">아직 달린 오너먼트가 없어요</p>
            <p className="mt-0.5 text-[12.5px] text-[#FBF6EC]/60">{isOwner ? "링크를 보내 첫 응원을 받아 보세요" : "첫 번째 오너먼트를 달아 주세요"}</p>
          </div>
        )}
        {selected && (
          <div key={selected.id} className="wc-anim relative z-10 mx-auto max-w-[320px] rounded-2xl bg-[#FBF6EC] px-4 py-3 text-center shadow-lg" style={{ animation: "wc-rise .35s ease-out" }}>
            <p className="break-words text-[14.5px] font-semibold leading-snug">“{selected.text}”</p>
            <p className="mt-1 text-[12.5px] text-[#143326]/55">— {selected.name}</p>
            <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-[#FBF6EC]" />
          </div>
        )}
        <div className="relative mx-auto mt-2 w-full max-w-[300px]" style={{ aspectRatio: "300 / 330" }}>
          <svg viewBox="0 0 300 330" className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <linearGradient id="wc-tree" x1="0" x2="1"><stop offset="0" stopColor="#2E7254" /><stop offset=".55" stopColor="#1F5640" /><stop offset="1" stopColor="#163F2F" /></linearGradient>
              <radialGradient id="wc-star"><stop offset="0" stopColor="#FFF3CF" /><stop offset="1" stopColor="#F2C97D" stopOpacity="0" /></radialGradient>
            </defs>
            <ellipse cx="150" cy="318" rx="120" ry="10" fill="#FBF6EC" opacity=".9" />
            <rect x="136" y="286" width="28" height="30" rx="3" fill="#5A3522" />
            <path d="M150 150 L38 290 H262Z" fill="url(#wc-tree)" />
            <path d="M150 82 L62 212 H238Z" fill="url(#wc-tree)" />
            <path d="M150 28 L88 132 H212Z" fill="url(#wc-tree)" />
            <path d="M62 212 Q150 236 238 212 M38 290 Q150 312 262 290 M88 132 Q150 152 212 132" fill="none" stroke="#FBF6EC" strokeWidth="5" strokeLinecap="round" opacity=".9" />
            <path d="M96 160 Q150 190 214 150 M72 246 Q150 280 236 236" fill="none" stroke="#F2C97D" strokeWidth="1.5" strokeDasharray="1 9" strokeLinecap="round" opacity=".9" />
            {[[110, 170], [190, 158], [150, 260], [90, 248], [210, 245], [130, 140]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="2.6" fill="#FFE2A8" className="wc-anim" style={{ animation: `wc-twinkle ${1.4 + (i % 3) * 0.5}s ease-in-out ${i * 0.25}s infinite` }} />
            ))}
            <circle cx="150" cy="26" r="26" fill="url(#wc-star)" />
            <path d="M150 10 l4.7 9.6 10.6 1.5 -7.7 7.5 1.8 10.5 -9.4-5 -9.4 5 1.8-10.5 -7.7-7.5 10.6-1.5z" fill="#F2C97D" />
          </svg>
          {onTree.map((m) => {
            const [x, y] = TREE_SLOTS[m.seq % TREE_SLOTS.length];
            return (
              <button key={m.id} onClick={() => setSel(m.id)} aria-label={`${m.name}의 응원 보기`}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#F2C97D]"
                style={{ left: `${(x / 300) * 100}%`, top: `${(y / 330) * 100}%` }}>
                <span className="wc-anim block transition-transform hover:scale-110" style={{ animation: m.id === newestId ? "wc-pop .6s ease-out" : "none" }}>
                  <Bauble orn={m.orn} size={34} ring={selected?.id === m.id} />
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-center text-[12.5px] text-[#FBF6EC]/55">
          {messages.length ? `오너먼트를 누르면 응원을 볼 수 있어요 · ${messages.length}개` : "응원이 달리면 트리가 반짝여요"}
        </p>
      </div>

      {/* 친구 시점 작성 폼 */}
      <form onSubmit={submit} className="mt-4 rounded-[22px] border border-[#143326]/10 bg-white p-4">
        <div className="flex items-center gap-2 text-[15px] font-bold">
          <Heart size={16} className="text-[#B8322F]" fill="#B8322F" /> {isOwner ? "친구 시점으로 응원 남기기" : `${santa(nickname)}에게 응원 남기기`}
        </div>
        <label htmlFor="wc-fname" className="sr-only">이름</label>
        <input id="wc-fname" value={name} maxLength={12} onChange={(e) => setName(e.target.value)} placeholder={isOwner ? "친구 이름 (예: 과대 민준)" : "내 이름 (예: 과대 민준)"}
          className="mt-3 h-12 w-full rounded-xl border border-[#143326]/15 bg-[#FBF6EC]/60 px-3.5 text-[16px] outline-none focus:border-[#B8322F] focus:ring-4 focus:ring-[#B8322F]/10" />
        <div className="mt-3 grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="오너먼트 선택">
          {ORN.map((o) => (
            <button type="button" key={o.id} role="radio" aria-checked={orn === o.id} onClick={() => setOrn(o.id)}
              className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[12px] font-semibold transition ${orn === o.id ? "bg-[#143326] text-[#FBF6EC]" : "bg-[#FBF6EC] text-[#143326]/70 hover:bg-[#F2C97D]/30"}`}>
              <Bauble orn={o.id} size={30} />{o.label}
            </button>
          ))}
        </div>
        <label htmlFor="wc-msg" className="sr-only">응원 메시지</label>
        <div className="relative mt-3">
          <input id="wc-msg" value={text} maxLength={40} onChange={(e) => setText(e.target.value)} placeholder="따뜻한 한 줄 메시지"
            className="h-12 w-full rounded-xl border border-[#143326]/15 bg-[#FBF6EC]/60 pl-3.5 pr-14 text-[16px] outline-none focus:border-[#B8322F] focus:ring-4 focus:ring-[#B8322F]/10" />
          <span className="wc-num absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-[#143326]/40">{text.length}/40</span>
        </div>
        <button type="submit" disabled={!name.trim() || !text.trim() || busy}
          className="mt-3 flex h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-[#143326] text-[15px] font-bold text-white transition enabled:hover:brightness-125 disabled:cursor-not-allowed disabled:opacity-35">
          {busy ? <Loader2 size={17} className="wc-anim" style={{ animation: "wc-spin 1s linear infinite" }} /> : <TreePine size={17} />} 트리에 오너먼트 달기
        </button>
        <p className="mt-2 text-[12px] text-[#143326]/45">남긴 응원은 링크를 가진 누구나 볼 수 있어요. 실명·연락처는 적지 마세요.</p>
      </form>

      {/* 오너먼트 카드 */}
      <div className={`${messages.length ? "mt-4" : ""} grid gap-2 sm:grid-cols-2 lg:grid-cols-1`}>
        {[...messages].reverse().map((m) => (
          <div key={m.id} role="button" tabIndex={0} onClick={() => setSel(m.id)} onKeyDown={(e) => e.key === "Enter" && setSel(m.id)}
            className={`wc-anim flex cursor-pointer items-start gap-3 rounded-2xl p-3 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-[#F2C97D] ${selected?.id === m.id ? "bg-[#F2C97D]/35" : "bg-white hover:bg-white/70"}`}
            style={{ animation: m.id === newestId ? "wc-rise .45s ease-out" : "none" }}>
            <Bauble orn={m.orn} size={36} />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-bold">{m.name} <span className="font-normal text-[#143326]/45">· {ornOf(m.orn).label}</span></span>
              <span className="mt-0.5 block break-words text-[14px] leading-snug text-[#143326]/80">{m.text}</span>
            </span>
            {isOwner ? (
              <button onClick={(e) => { e.stopPropagation(); onDelete(m.id); }} aria-label="응원 삭제"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#143326]/35 transition hover:bg-[#B8322F]/10 hover:text-[#B8322F]"><Trash2 size={15} /></button>
            ) : (
              <button onClick={(e) => { e.stopPropagation(); if (!reported[m.id]) { setReported((r) => ({ ...r, [m.id]: true })); onReport(m.id); } }} aria-label="응원 신고"
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition ${reported[m.id] ? "text-[#B8322F]" : "text-[#143326]/30 hover:bg-[#B8322F]/10 hover:text-[#B8322F]"}`}><Flag size={14} /></button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

