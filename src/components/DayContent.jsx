/* 날짜별 '오늘의 온기' 콘텐츠 화면. 데이터는 src/content.js */
import React, { useState } from "react";
import { Check, Link2, ArrowRight, Snowflake, RotateCcw, Trophy, Flame, Droplet, PenLine } from "lucide-react";
import { Turny } from "./Decor.jsx";
import { santa, won } from "./theme.js";
import { TOTAL, PRICE, KEYRING_WINNERS } from "../config.js";

const P = "text-[15.5px] leading-relaxed text-[#143326]/80";
const Box = ({ children, className = "" }) => <div className={`rounded-2xl border border-[#143326]/10 bg-white p-4 ${className}`}>{children}</div>;
const Rise = ({ children, className = "" }) => <div className={`wc-anim ${className}`} style={{ animation: "wc-rise .4s ease-out" }}>{children}</div>;

function Story({ c }) {
  return (
    <div className="space-y-3">
      {c.body.map((t) => <p key={t} className={P}>{t}</p>)}
      {c.highlight && (
        <div className="rounded-2xl bg-[#143326] p-4 text-[#FBF6EC]">
          <div className="text-[13px] text-[#F2C97D]">{c.highlight.label}</div>
          <p className="mt-1 text-[16.5px] font-semibold leading-snug">{c.highlight.text}</p>
        </div>
      )}
    </div>
  );
}

function Quiz({ c }) {
  const [pick, setPick] = useState(null);
  return (
    <div>
      {c.lead && <p className={P}>{c.lead}</p>}
      <Box className={c.lead ? "mt-3" : ""}>
        <div className="text-[16px] font-bold text-[#143326]">Q. {c.q}</div>
        <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: `repeat(${c.options.length > 3 ? 2 : c.options.length}, minmax(0,1fr))` }}>
          {c.options.map((o, i) => {
            const right = i === c.answer;
            const cls = pick === null ? "border-[#143326]/15 hover:border-[#B8322F]"
              : right ? "border-[#2F6B4F] bg-[#2F6B4F] text-white"
              : pick === i ? "border-[#B8322F]/40 bg-[#B8322F]/10 text-[#B8322F]" : "border-[#143326]/10 opacity-45";
            return (
              <button key={o} disabled={pick !== null} onClick={() => setPick(i)}
                className={`min-h-12 rounded-xl border px-2 py-2 text-[15px] font-bold leading-tight transition ${cls}`}>{o}</button>
            );
          })}
        </div>
        {pick !== null && (
          <Rise className="mt-3 text-[14.5px] font-semibold leading-relaxed text-[#2F6B4F]">
            {pick === c.answer ? "정답! " : `아쉽지만 정답은 ${c.options[c.answer]}! `}{c.explain}
          </Rise>
        )}
      </Box>
    </div>
  );
}

function Checklist({ c }) {
  const [on, setOn] = useState(() => c.items.map(() => false));
  const all = on.every(Boolean);
  return (
    <div>
      <p className={P}>{c.lead}</p>
      <ul className="mt-3 space-y-2">
        {c.items.map((t, i) => (
          <li key={t}>
            <button onClick={() => setOn((x) => x.map((v, j) => (j === i ? !v : v)))} aria-pressed={on[i]}
              className={`flex min-h-12 w-full items-center gap-3 rounded-xl border px-3.5 text-left text-[15px] transition ${on[i] ? "border-[#2F6B4F]/40 bg-[#2F6B4F]/10 font-semibold" : "border-[#143326]/10 bg-white"}`}>
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 transition ${on[i] ? "border-[#2F6B4F] bg-[#2F6B4F] text-white" : "border-[#143326]/25"}`}>{on[i] && <Check size={15} />}</span>
              {t}
            </button>
          </li>
        ))}
      </ul>
      {all && <Rise className="mt-3 rounded-xl bg-[#143326] px-4 py-3 text-[14.5px] font-semibold text-[#F2C97D]">{c.done}</Rise>}
    </div>
  );
}

function Flow({ c, fill }) {
  return (
    <div>
      <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1.5 text-center">
        {c.steps.map(([a, b], i) => (
          <React.Fragment key={a}>
            <div className={`rounded-2xl p-3 ${i === c.steps.length - 1 ? "bg-[#B8322F] text-white" : "bg-white text-[#143326]"}`}>
              <div className="wc-num text-[18px] font-extrabold">{a}</div>
              <div className="text-[12px] opacity-70">{b}</div>
            </div>
            {i < c.steps.length - 1 && <ArrowRight size={16} className="text-[#143326]/40" />}
          </React.Fragment>
        ))}
      </div>
      <p className={`${P} mt-4`}>{fill(c.note)}</p>
    </div>
  );
}

function Talisman({ c, fill }) {
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
      <div className="w-[150px] shrink-0 rotate-[-3deg] rounded-md border-[3px] border-[#B8322F] bg-[#F7E3B5] p-3 text-center shadow-lg">
        <div className="rounded border border-[#B8322F]/60 px-2 py-3">
          <Snowflake size={26} className="mx-auto text-[#B8322F]" />
          <div className="wc-hand mt-2 text-[26px] font-bold leading-none text-[#B8322F]">온기 부적</div>
          <div className="wc-hand mt-2 text-[17px] leading-tight text-[#5A2A1A]">{c.charm.map((t) => <div key={t}>{t}</div>)}</div>
          <div className="mx-auto mt-2 h-8 w-8 rounded-full border-2 border-[#B8322F] text-[13px] font-bold leading-7 text-[#B8322F]">吉</div>
        </div>
      </div>
      <p className={P}>{fill(c.text)}</p>
    </div>
  );
}

function Pick({ c }) {
  const [pick, setPick] = useState(null);
  return (
    <div>
      <div className="text-[16px] font-bold">{c.q}</div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {c.options.map(([o], i) => (
          <button key={o} onClick={() => setPick(i)}
            className={`min-h-14 rounded-2xl border px-3 text-[15px] font-bold transition ${pick === i ? "border-[#B8322F] bg-[#B8322F] text-white shadow-md" : "border-[#143326]/[.12] bg-white hover:border-[#B8322F]/50"}`}>{o}</button>
        ))}
      </div>
      {pick !== null && <Rise key={pick} className="mt-3 rounded-2xl bg-[#F2C97D]/35 px-4 py-3 text-[15px] font-semibold leading-relaxed">{c.options[pick][1]}</Rise>}
    </div>
  );
}

function FlipCard({ c }) {
  const [flip, setFlip] = useState(false);
  return (
    <button onClick={() => setFlip((f) => !f)} aria-pressed={flip} className="block w-full outline-none focus-visible:ring-4 focus-visible:ring-[#F2C97D]/60 rounded-[22px]" style={{ perspective: "1000px" }}>
      <div className="relative h-[168px] transition-transform duration-700" style={{ transformStyle: "preserve-3d", transform: flip ? "rotateY(180deg)" : "none" }}>
        <div className="wc-face absolute inset-0 grid place-items-center rounded-[22px] bg-[#143326] p-5 text-center text-[#FBF6EC]">
          <div><RotateCcw className="mx-auto text-[#F2C97D]" size={24} /><p className="mt-2 text-[15px] font-semibold">{c.front}</p></div>
        </div>
        <div className="wc-face absolute inset-0 grid place-items-center rounded-[22px] bg-[#F2C97D] p-5 text-center text-[#143326]" style={{ transform: "rotateY(180deg)" }}>
          <p className="wc-hand text-[23px] font-bold leading-snug">{c.back}</p>
        </div>
      </div>
    </button>
  );
}

function Letter({ c }) {
  return (
    <div>
      <div className="rounded-2xl bg-white p-5 shadow-inner" style={{ backgroundImage: "repeating-linear-gradient(transparent 0 31px, rgba(20,51,38,.12) 31px 32px)" }}>
        <p className="wc-hand text-[21px] leading-[32px] text-[#3A2A20]">{c.lines.map((t) => <span key={t} className="block">{t}</span>)}</p>
        <p className="wc-hand mt-1 text-right text-[19px] text-[#B8322F]">{c.sign}</p>
      </div>
      <p className="mt-2 text-[12.5px] text-[#143326]/50">캠페인 연출을 위해 만든 예시 편지예요.</p>
    </div>
  );
}

function Balance({ c }) {
  const [picks, setPicks] = useState([]);
  const round = picks.length;
  if (round >= c.rounds.length) {
    return (
      <Rise>
        <div className="space-y-2">
          {c.rounds.map((r, i) => (
            <div key={i} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-[15px]">
              <span className="text-[#143326]/50">{r.join(" vs ")}</span><b>{r[picks[i]]}</b>
            </div>
          ))}
        </div>
        <p className="mt-3 rounded-xl bg-[#143326] px-4 py-3 text-[14.5px] font-semibold text-[#F2C97D]">{c.done}</p>
      </Rise>
    );
  }
  return (
    <div>
      <div className="flex items-center justify-between text-[13px] font-semibold text-[#143326]/55"><span>둘 중 하나만!</span><span className="wc-num">{round + 1}/{c.rounds.length}</span></div>
      <div key={round} className="wc-anim mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2" style={{ animation: "wc-rise .35s ease-out" }}>
        <button onClick={() => setPicks((p) => [...p, 0])} className="h-24 rounded-2xl bg-[#B8322F] px-2 text-[17px] font-extrabold text-white transition hover:brightness-110 active:scale-[.97]">{c.rounds[round][0]}</button>
        <span className="text-[13px] font-bold text-[#143326]/40">VS</span>
        <button onClick={() => setPicks((p) => [...p, 1])} className="h-24 rounded-2xl bg-[#2F6B4F] px-2 text-[17px] font-extrabold text-white transition hover:brightness-110 active:scale-[.97]">{c.rounds[round][1]}</button>
      </div>
    </div>
  );
}

function Recipe({ c }) {
  const [step, setStep] = useState(0);
  return (
    <div>
      <ol className="space-y-2">
        {c.steps.map((t, i) => (
          <li key={t} className={`flex items-start gap-3 rounded-xl px-3.5 py-3 text-[15px] transition ${i < step ? "bg-[#2F6B4F]/10 text-[#143326]/55 line-through" : i === step ? "bg-white font-semibold shadow-sm" : "bg-white/50 text-[#143326]/60"}`}>
            <span className={`wc-num grid h-6 w-6 shrink-0 place-items-center rounded-full text-[13px] font-bold ${i < step ? "bg-[#2F6B4F] text-white" : "bg-[#F2C97D]"}`}>{i < step ? <Check size={14} /> : i + 1}</span>{t}
          </li>
        ))}
      </ol>
      {step < c.steps.length ? (
        <button onClick={() => setStep((s) => s + 1)} className="mt-3 h-12 w-full rounded-xl bg-[#143326] text-[15px] font-bold text-white">{step === 0 ? "따라 만들기 시작" : "다음 단계"}</button>
      ) : <Rise className="mt-3 rounded-xl bg-[#F2C97D]/40 px-4 py-3 text-[14.5px] font-semibold">{c.tip}</Rise>}
    </div>
  );
}

function SchoolCheer({ ctx }) {
  const s = ctx.schoolStat;
  return (
    <div>
      <div className="rounded-2xl bg-[#143326] p-5 text-center text-[#FBF6EC]">
        <Trophy className="mx-auto text-[#F2C97D]" size={28} />
        <div className="mt-2 text-[22px] font-extrabold">{ctx.school}</div>
        {s ? (
          <p className="mt-1 text-[15px] text-[#FBF6EC]/75">지금 <b className="text-[#F2C97D]">{s.rank}위</b> · 등유 {won(s.liters)}L · {won(s.participants)}명 참여</p>
        ) : <p className="mt-1 text-[15px] text-[#FBF6EC]/75">아직 랭킹에 오르지 않았어요. 첫 주자가 되어 주세요!</p>}
      </div>
      <p className={`${P} mt-3`}>등유를 가장 많이 보낸 TOP 3 대학에 무료 핫초코 트럭이 찾아가요. 같은 학교 친구에게 링크를 보내 순위를 올려 보세요.</p>
      <ShareButton ctx={ctx} label="같은 학교 친구에게 보내기" />
    </div>
  );
}

function Recap({ ctx }) {
  const n = ctx.openedCount;
  return (
    <div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[["열린 창문", `${n}/${TOTAL}`, Flame], ["보낸 등유", `${n}L`, Droplet], ["연속 참여", `${ctx.streak}일`, Check]].map(([l, v, Icon]) => (
          <div key={l} className="rounded-2xl bg-white p-3"><Icon size={16} className="mx-auto text-[#B8322F]" /><div className="wc-num mt-1 text-[20px] font-extrabold">{v}</div><div className="text-[12px] text-[#143326]/55">{l}</div></div>
        ))}
      </div>
      <p className={`${P} mt-4`}>
        {n ? `지금까지 ${won(n * PRICE)}원어치 온기로 아이의 방을 ${n}일 동안 따뜻하게 했어요.` : "아직 보낸 온기가 없어요. 지난 창문도 열 수 있으니 오늘부터 시작해요."}
        {" "}크리스마스까지 {TOTAL - n}칸 남았어요.
      </p>
    </div>
  );
}

function Wish({ ctx }) {
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);
  return done ? (
    <Rise>
      <div className="relative rounded-[22px] bg-[#143326] px-5 py-6 text-center text-[#FBF6EC]">
        <div className="text-[12.5px] text-[#F2C97D]">{santa(ctx.nickname)}의 한 줄</div>
        <p className="wc-hand mt-2 break-words text-[25px] font-bold leading-snug">“{text}”</p>
      </div>
      <button onClick={() => setDone(false)} className="mt-2 text-[13px] font-semibold text-[#143326]/55 underline underline-offset-4">다시 쓰기</button>
    </Rise>
  ) : (
    <div>
      <p className={P}>추운 겨울을 보내는 아이에게 건네고 싶은 한 줄을 적어 보세요.</p>
      <label htmlFor="wc-wish" className="sr-only">한 줄 메시지</label>
      <div className="relative mt-3">
        <PenLine size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#143326]/35" />
        <input id="wc-wish" value={text} maxLength={30} onChange={(e) => setText(e.target.value)} placeholder="예: 올겨울은 따뜻할 거야"
          className="h-12 w-full rounded-xl border border-[#143326]/15 bg-white pl-10 pr-14 text-[16px] outline-none focus:border-[#B8322F] focus:ring-4 focus:ring-[#B8322F]/10" />
        <span className="wc-num absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-[#143326]/40">{text.length}/30</span>
      </div>
      <button disabled={!text.trim()} onClick={() => setDone(true)} className="mt-2 h-12 w-full rounded-xl bg-[#143326] text-[15px] font-bold text-white disabled:opacity-35">카드로 만들기</button>
      <p className="mt-2 text-[12px] text-[#143326]/45">이 메시지는 저장되거나 전달되지 않아요.</p>
    </div>
  );
}

function ShareButton({ ctx, label = "친구에게 링크 보내기" }) {
  const [done, setDone] = useState(false);
  return (
    <button onClick={() => { ctx.onShare("링크를 복사했어요. 친구에게 보내 보세요!"); setDone(true); }}
      className={`mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 text-[15px] font-bold transition ${done ? "border-[#2F6B4F] bg-[#2F6B4F] text-white" : "border-[#143326] text-[#143326] hover:bg-[#143326] hover:text-white"}`}>
      {done ? <><Check size={18} /> 링크 복사 완료</> : <><Link2 size={18} /> {label}</>}
    </button>
  );
}

function Mission({ ctx }) {
  return (
    <div>
      <p className={P}>이브 밤 미션! 친구 한 명에게 내 캘린더를 보내 온기를 이어 주세요. 친구가 응원을 남기면 내 트리에 오너먼트가 달려요.</p>
      <ShareButton ctx={ctx} />
    </div>
  );
}

function Finale({ ctx }) {
  return (
    <div className="flex items-center gap-4">
      <Turny size={70} />
      <p className={P}>메리 크리스마스! {TOTAL}칸을 모두 열면 <b className="text-[#143326]">{santa(ctx.nickname)}</b>의 이름이 적힌 산타 인증서가 발급되고, 한정판 터니 키링 추첨(완주자 중 {won(KEYRING_WINNERS)}명)에 자동으로 응모돼요.</p>
    </div>
  );
}

const VIEWS = {
  story: Story, quiz: Quiz, checklist: Checklist, flow: Flow, talisman: Talisman, pick: Pick, card: FlipCard,
  letter: Letter, balance: Balance, recipe: Recipe, school: SchoolCheer, recap: Recap, wish: Wish, mission: Mission, finale: Finale,
};

export default function DayContent({ c, ctx }) {
  const View = VIEWS[c.type] || Story;
  const fill = (t = "") => t.replaceAll("{school}", ctx.school).replaceAll("{santa}", santa(ctx.nickname));
  return <View c={c} ctx={ctx} fill={fill} />;
}
