/* 매일의 '온기 퀴즈'. 맞혀야 체험 후원 버튼이 열려요.
 * 틀린 보기는 흔들린 뒤 잠기고, 힌트가 나와요. 남은 보기로 몇 번이든 다시 고를 수 있어요.
 * 데이터: src/content.js 의 quiz 필드 */
import React, { useState } from "react";
import { Check, X, Lightbulb, ExternalLink, Sparkles } from "lucide-react";

export default function DailyQuiz({ quiz, solved, onSolve }) {
  const [wrong, setWrong] = useState([]);
  const [shake, setShake] = useState(null);
  const [fresh, setFresh] = useState(false); // 이번에 직접 맞혔는지 (이미 푼 날은 false)
  const tries = wrong.length + 1;
  const wide = quiz.options.length % 2 === 1 || quiz.options.some((o) => o.length > 13); // 홀수·긴 보기는 한 줄에 하나

  const choose = (i) => {
    if (solved || wrong.includes(i)) return;
    if (i === quiz.answer) { setFresh(true); onSolve(); return; }
    setWrong((w) => [...w, i]);
    setShake(i);
  };

  return (
    <section aria-label="오늘의 온기 퀴즈">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B8322F]/10 px-2.5 py-1 text-[12.5px] font-bold text-[#B8322F]">
          <Sparkles size={13} /> 오늘의 온기 퀴즈
        </span>
        {!solved && wrong.length > 0 && <span className="wc-num text-[12.5px] font-semibold text-[#143326]/45">{tries}번째 도전</span>}
      </div>
      <h3 className="mt-2.5 text-[18px] font-extrabold leading-snug tracking-[-0.01em] text-[#143326]">Q. {quiz.q}</h3>

      <div className={`mt-3.5 grid gap-2 ${wide ? "grid-cols-1" : "grid-cols-2"}`}>
        {quiz.options.map((o, i) => {
          const isAnswer = i === quiz.answer;
          const isWrong = wrong.includes(i);
          const cls = solved
            ? isAnswer ? "border-[#2F6B4F] bg-[#2F6B4F] text-white shadow-[0_8px_18px_rgba(47,107,79,.28)]" : "border-[#143326]/10 bg-white text-[#143326] opacity-40"
            : isWrong ? "border-[#B8322F]/25 bg-[#B8322F]/[.06] text-[#B8322F]/70"
            : "border-[#143326]/[.14] bg-white text-[#143326] hover:border-[#B8322F] hover:shadow-sm active:scale-[.98]";
          return (
            <button key={o} type="button" data-quiz-option disabled={solved || isWrong} onClick={() => choose(i)}
              aria-label={isWrong ? `${o} (오답)` : solved && isAnswer ? `${o} (정답)` : o}
              className={`wc-anim flex min-h-[52px] items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-2 text-center text-[15.5px] font-bold leading-tight transition ${cls}`}
              style={shake === i ? { animation: "wc-shake .42s ease-in-out" } : undefined}>
              {solved && isAnswer && <Check size={18} className="shrink-0" />}
              {isWrong && <X size={16} className="shrink-0" />}
              <span>{o}</span>
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {!solved && wrong.length > 0 && (
          <div key={wrong.length} className="wc-anim mt-3 flex items-start gap-2.5 rounded-2xl bg-[#F2C97D]/30 px-4 py-3" style={{ animation: "wc-rise .35s ease-out" }}>
            <Lightbulb size={18} className="mt-0.5 shrink-0 text-[#B8322F]" />
            <div className="text-[14.5px] leading-relaxed text-[#143326]/85">
              <b className="text-[#143326]">아쉬워요! 힌트</b> · {quiz.hint}
              <div className="mt-0.5 text-[13px] text-[#143326]/55">괜찮아요, 남은 보기에서 다시 골라 보세요.</div>
            </div>
          </div>
        )}

        {solved && (
          <div className="wc-anim mt-4 overflow-hidden rounded-[22px] bg-gradient-to-br from-[#1E4A37] to-[#0E241B] p-5 text-[#FBF6EC]" style={fresh ? { animation: "wc-rise .45s ease-out" } : undefined}>
            <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#F2C97D]">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-[#F2C97D] text-[#143326]"><Check size={13} strokeWidth={3} /></span>
              {fresh ? (wrong.length ? `정답! ${tries}번 만에 맞혔어요` : "정답! 한 번에 맞혔어요") : "오늘의 숫자"}
            </div>
            <div className="wc-num mt-3 text-[40px] font-extrabold leading-none tracking-[-0.03em] text-[#F2C97D]">{quiz.fact.value}</div>
            <div className="mt-1.5 text-[14.5px] font-semibold leading-snug text-[#FBF6EC]/90">{quiz.fact.label}</div>
            <p className="mt-3 text-[14.5px] leading-relaxed text-[#FBF6EC]/75">{quiz.fact.text}</p>
            <a href={quiz.src.url} target="_blank" rel="noopener noreferrer"
              className="mt-3 inline-flex items-start gap-1 text-[12px] leading-snug text-[#FBF6EC]/50 underline decoration-[#FBF6EC]/25 underline-offset-2 hover:text-[#FBF6EC]/80">
              <span>출처 · {quiz.src.name}</span><ExternalLink size={12} className="mt-[1px] shrink-0" />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
