/* 첫 화면 '왜 온기 캘린더인가요' — 캠페인의 이유를 짧게 전하는 섹션
 * 숫자는 매일 퀴즈(src/content.js)와 같은 출처를 씁니다. */
import React from "react";
import { Sparkles, Flame, School } from "lucide-react";
import { TOTAL } from "../config.js";

const STATS = [
  { value: "94만 명", label: "주거빈곤 속에서 자라는 아동", sub: "10명 중 1명" },
  { value: "10.0%", label: "소득 하위 20%의 에너지 지출 비중", sub: "평균의 2배" },
  { value: "18℃", label: "겨울 방 최소 온도", sub: "WHO 권고" },
];

const WAYS = [
  { Icon: Sparkles, title: "매일 숫자 하나를 알아요", text: "창문을 열면 아이들의 겨울을 보여 주는 퀴즈가 나와요. 알게 되면, 그냥 지나치기 어려우니까요." },
  { Icon: Flame, title: "하루 1,225원, 등유 1L", text: `커피 반 잔 값으로 아이의 방을 하루 1℃씩. 크리스마스까지 ${TOTAL}일 동안 조금씩 이어 가요.` },
  { Icon: School, title: "혼자보다 우리 학교와 함께", text: "보낸 온기는 학교 이름으로 쌓이고, 친구들의 응원은 트리의 오너먼트가 돼요." },
];

export default function Why() {
  return (
    <section aria-labelledby="wc-why" className="wc-anim mt-10 lg:mt-14" style={{ animation: "wc-rise .7s ease-out .08s both" }}>
      <div className="flex items-center gap-2.5 text-[12.5px] font-bold tracking-[0.06em] text-[#F2C97D]">
        <span className="h-px w-7 bg-[#F2C97D]/60" /> 왜 온기 캘린더인가요
      </div>
      <h2 id="wc-why" className="mt-3 text-[27px] font-extrabold leading-[1.28] tracking-[-0.025em] text-[#FBF6EC] lg:text-[34px]">
        카드는 마음을 전하고,<br />온기 캘린더는 <span className="text-[#F2C97D]">온도</span>를 전해요
      </h2>
      <p className="mt-4 text-[15.5px] leading-[1.75] text-[#FBF6EC]/70 lg:max-w-[560px] lg:text-[16.5px]">
        연말이면 따뜻한 메시지는 넘쳐나지만, 어떤 아이의 방은 여전히 차가워요. 반지하·옥탑방·고시원에서, 기름통이 비면 그날 밤 난방도 멈추는 집에서 겨울을 나는 아이들이 있어요.
      </p>

      <ul className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
        {STATS.map((s) => (
          <li key={s.value} className="flex flex-col rounded-[20px] border border-[#FBF6EC]/10 bg-[#FBF6EC]/[.05] p-3 sm:p-4">
            <span className="wc-num text-[21px] font-extrabold leading-none tracking-[-0.03em] text-[#F2C97D] sm:text-[26px]">{s.value}</span>
            <span className="mt-2 text-balance text-[12px] leading-snug text-[#FBF6EC]/75 sm:text-[13px]">{s.label}</span>
            <span className="mt-auto pt-2 text-[11px] font-semibold text-[#FBF6EC]/40 sm:text-[12px]">{s.sub}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2.5 text-[11px] leading-snug text-[#FBF6EC]/35">
        출처 · 한국도시연구소·초록우산어린이재단(2015 인구주택총조사 분석), 통계청 가계동향조사(2025년 4분기), WHO 주거·건강 가이드라인(2018)
      </p>

      <h3 className="mt-9 text-[17px] font-bold text-[#FBF6EC]">그래서 이렇게 만들었어요</h3>
      <ol className="mt-3 divide-y divide-[#FBF6EC]/[.08] border-y border-[#FBF6EC]/[.08]">
        {WAYS.map(({ Icon, title, text }, i) => (
          <li key={title} className="flex gap-3.5 py-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#B8322F]/[.18] text-[#F2C97D]"><Icon size={19} /></span>
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="wc-num text-[12px] font-bold text-[#F2C97D]/60">0{i + 1}</span>
                <span className="text-[15.5px] font-bold text-[#FBF6EC]">{title}</span>
              </div>
              <p className="mt-1 text-[14px] leading-relaxed text-[#FBF6EC]/60">{text}</p>
            </div>
          </li>
        ))}
      </ol>

      <blockquote className="mt-7 text-balance border-l-2 border-[#F2C97D] pl-4 text-[16px] font-semibold leading-relaxed text-[#FBF6EC]/90 lg:text-[17px]">
        한 번의 큰 기부보다, {TOTAL}일 동안 이어지는 작은 관심이 더 오래 남는다고 믿어요.
      </blockquote>
    </section>
  );
}
