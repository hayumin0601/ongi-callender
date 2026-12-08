/* 캠페인 설정 · 날짜 도우미
 * 기간을 바꾸려면 START/END 와 supabase/schema.sql 의 _start()/_end() 를 함께 바꾸세요.
 * 날짜는 모두 한국 시간(Asia/Seoul) 기준 'YYYY-MM-DD' 문자열로 다룹니다.
 */
export const START = "2026-12-07";
export const END = "2026-12-25";
export const PRICE = 1225;
/** 완주 리워드: 터니 키링 추첨 인원 (19칸을 모두 연 사람 중에서) */
export const KEYRING_WINNERS = 100;

const WEEK = ["일", "월", "화", "수", "목", "금", "토"];
const DAY_MS = 86400000;
const toUTC = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const fromUTC = (ms) => new Date(ms).toISOString().slice(0, 10);

/** 한국 시간 기준 오늘 */
export function todayKST(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(now);
}
export const addDays = (iso, n) => fromUTC(toUTC(iso) + n * DAY_MS);
export const diffDays = (a, b) => Math.round((toUTC(a) - toUTC(b)) / DAY_MS); // a - b
export const weekday = (iso) => WEEK[new Date(toUTC(iso)).getUTCDay()];
export const weekdayIndexMon = (iso) => (new Date(toUTC(iso)).getUTCDay() + 6) % 7; // 월=0 … 일=6
export const md = (iso) => `${+iso.slice(5, 7)}.${+iso.slice(8, 10)}`;
export const dayNum = (iso) => +iso.slice(8, 10);

/** 캠페인 날짜 목록 (START~END) */
export const DATES = Array.from({ length: diffDays(END, START) + 1 }, (_, i) => addDays(START, i));
export const TOTAL = DATES.length;
export const PERIOD_LABEL = `${md(START)}(${weekday(START)}) – ${md(END)}(${weekday(END)})`;

/** 날짜 상태: opened · today · missed(지난 날, 열 수 있음) · future · ended */
export function dayState(iso, today, opened) {
  if (opened) return "opened";
  if (today > END) return "ended";
  if (iso === today) return "today";
  if (iso < today) return "missed";
  return "future";
}

/** 오늘(또는 어제)부터 거꾸로 이어진 연속 참여 일수 */
export function streakOf(openedSet, today) {
  let d = openedSet.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (d >= START && openedSet.has(d)) { n += 1; d = addDays(d, -1); }
  return n;
}

/** 머리말 배지: 크리스마스 D-n · 메리 크리스마스 · 캠페인 종료 */
export function ddayLabel(today) {
  const n = diffDays(END, today);
  return n > 0 ? `크리스마스 D-${n}` : n === 0 ? "메리 크리스마스" : "캠페인 종료";
}

/** 대학 랭킹 정렬: 보낸 등유(L) 많은 순 → 참여자 많은 순 → 이름 순 */
export const byLiters = (a, b) => b.liters - a.liters || b.participants - a.participants || a.name.localeCompare(b.name, "ko");

/** 화면에 쓰는 캠페인 이름 */
export const CAMPAIGN = "온기 캘린더";
