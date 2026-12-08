import { START, END, todayKST } from "./config.js";

/* 데이터 계층
 * - VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY 가 있으면: 모든 사용자가 공유하는 온라인 모드
 * - 없으면: 이 브라우저에만 저장되는 로컬 데모 모드 (배포 전 미리보기용)
 * 두 모드 모두 같은 함수 모양을 가집니다.
 */

const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const ONLINE = Boolean(URL_ && KEY);

export const BAD_WORDS = /(시발|씨발|ㅅㅂ|ㅆㅂ|병신|ㅂㅅ|좆|개새|지랄|fuck|shit)/i;

export const PIN_RE = /^[0-9]{4}$/;

export function errorText(e) {
  const m = String(e?.message || e || "");
  if (m.includes("blocked")) return "고운 말로 다시 적어 주세요";
  if (m.includes("nickname taken")) return "이미 누가 쓰고 있는 닉네임이에요. 다른 닉네임을 적어 주세요";
  if (m.includes("invalid pin")) return "비밀번호는 숫자 4자리로 정해 주세요";
  const lock = m.match(/^locked:(\d+)/);
  if (lock) return `비밀번호를 여러 번 틀렸어요. ${lock[1]}분 뒤에 다시 시도해 주세요`;
  const wrong = m.match(/^wrong:(\d*)/);
  if (wrong) {
    const left = Number(wrong[1]);
    return `닉네임 또는 비밀번호가 맞지 않아요${left && left <= 2 ? ` · ${left}번 더 틀리면 잠시 잠겨요` : ""}`;
  }
  if (m.includes("too many")) return "잠시 후 다시 시도해 주세요";
  if (m.includes("forbidden")) return "캘린더 주인만 할 수 있어요";
  if (m.includes("not yet")) return "아직 열 수 없는 창문이에요";
  if (m.includes("campaign ended")) return "캠페인이 끝났어요. 함께해 줘서 고마워요";
  if (m.includes("invalid")) return "입력한 내용을 다시 확인해 주세요";
  if (m.includes("not found")) return "캘린더를 찾을 수 없어요";
  return "연결이 불안정해요. 잠시 후 다시 시도해 주세요";
}

/* 로그인 실패는 서버가 결과로 알려 줌 (틀린 횟수를 남기려고 예외 대신) → 여기서 오류로 바꿈 */
function loginResult(r) {
  if (r?.error === "locked") throw new Error(`locked:${r.minutes ?? 5}`);
  if (r?.error || !r?.token) throw new Error(`wrong:${r?.left ?? ""}`);
  return r;
}

/* ---------- 온라인 (Supabase · 라이브러리는 필요할 때 불러옴) ---------- */
function onlineApi() {
  let client;
  const sb = () => (client ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false } })));
  sb(); // 첫 화면을 그리는 동안 미리 받아 둠
  const rpc = async (fn, args = {}) => {
    const { data, error } = await (await sb()).rpc(fn, args);
    if (error) throw new Error(error.message);
    return data;
  };
  return {
    createCalendar: (nickname, school, pin) => rpc("create_calendar", { p_nickname: nickname, p_school: school, p_pin: pin }),
    login: async (nickname, pin) => loginResult(await rpc("login", { p_nickname: nickname, p_pin: pin })),
    setCredentials: (id, token, nickname, pin) => rpc("set_credentials", { p_id: id, p_token: token, p_nickname: nickname, p_pin: pin }),
    getCalendar: (id) => rpc("get_calendar", { p_id: id }),
    donate: (id, token, day) => rpc("donate", { p_id: id, p_token: token, p_day: day }),
    getRanking: (school) => rpc("get_ranking", { p_school: school ?? null }),
    getFeed: () => rpc("get_feed"),
    getCheers: (id) => rpc("get_cheers", { p_id: id }),
    addCheer: (id, c) => rpc("add_cheer", { p_id: id, p_name: c.name, p_orn: c.orn, p_text: c.text }),
    reportCheer: (cheerId) => rpc("report_cheer", { p_cheer_id: cheerId }),
    deleteCheer: (id, token, cheerId) => rpc("delete_cheer", { p_id: id, p_token: token, p_cheer_id: cheerId }),
  };
}

/* ---------- 로컬 데모 (이 기기에만 저장) ---------- */
function localApi() {
  const STORE = "onggi-local-db-v2";
  let mem;
  try { mem = JSON.parse(localStorage.getItem(STORE)); } catch { mem = null; }
  if (!mem) mem = { calendars: {}, cheers: [], feed: [], seq: 1 };
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(mem)); } catch { /* 저장 불가 환경 */ } };
  const later = (v) => new Promise((r) => setTimeout(() => r(JSON.parse(JSON.stringify(v ?? null))), 120));
  const rid = () => Math.random().toString(36).slice(2, 12);
  const clean = (t) => String(t || "").replace(/\s+/g, " ").trim();
  const owns = (id, token) => mem.calendars[id]?.token === token;
  // 로컬 데모라 비밀번호를 그대로 둠 (온라인에서는 서버가 bcrypt 해시로만 저장)
  const byLogin = (n, except) => Object.values(mem.calendars).find((c) => c.pin && c.id !== except && c.nickname.toLowerCase() === n.toLowerCase());

  return {
    async createCalendar(nickname, school, pin) {
      const n = clean(nickname), s = clean(school);
      if (!n || n.length > 10 || s.length < 2 || s.length > 20) throw new Error("invalid");
      if (pin != null && !PIN_RE.test(pin)) throw new Error("invalid pin");
      if (BAD_WORDS.test(n + s)) throw new Error("blocked");
      if (pin != null && byLogin(n)) throw new Error("nickname taken");
      const id = rid(), token = rid() + rid();
      mem.calendars[id] = { id, token, nickname: n, school: s, days: [], pin: pin ?? null, fails: 0, lockedUntil: 0 };
      save();
      return later({ id, token, nickname: n });
    },
    async login(nickname, pin) {
      const n = clean(nickname);
      const c = n && PIN_RE.test(pin || "") ? byLogin(n) : null;
      let r = { error: "wrong" };
      if (c && c.lockedUntil > Date.now()) r = { error: "locked", minutes: Math.ceil((c.lockedUntil - Date.now()) / 60000) };
      else if (c && c.pin === pin) { c.fails = 0; c.lockedUntil = 0; r = { id: c.id, token: c.token, nickname: c.nickname }; }
      else if (c) {
        c.fails = (c.fails || 0) + 1;
        const m = Math.min(c.fails / 5, 12) * 5;
        if (c.fails % 5 === 0) { c.lockedUntil = Date.now() + m * 60000; r = { error: "locked", minutes: m }; }
        else r = { error: "wrong", left: 5 - (c.fails % 5) };
      }
      save();
      return loginResult(await later(r));
    },
    async setCredentials(id, token, nickname, pin) {
      if (!owns(id, token)) throw new Error("forbidden");
      const n = clean(nickname);
      if (!n || n.length > 10) throw new Error("invalid");
      if (!PIN_RE.test(pin || "")) throw new Error("invalid pin");
      if (BAD_WORDS.test(n)) throw new Error("blocked");
      if (byLogin(n, id)) throw new Error("nickname taken");
      Object.assign(mem.calendars[id], { nickname: n, pin, fails: 0, lockedUntil: 0 });
      save();
      return later({ ok: true, nickname: n });
    },
    async getCalendar(id) {
      const c = mem.calendars[id];
      return later(c ? { id, nickname: c.nickname, school: c.school, has_pin: Boolean(c.pin), days: [...c.days].sort() } : null);
    },
    async donate(id, token, day) {
      if (!owns(id, token)) throw new Error("forbidden");
      const today = todayKST();
      if (day < START || day > END) throw new Error("invalid day");
      if (today > END) throw new Error("campaign ended");
      if (day > today) throw new Error("not yet");
      const c = mem.calendars[id];
      if (!c.days.includes(day)) { c.days.push(day); mem.feed = [...mem.feed.slice(-30), { school: c.school, at: Date.now() }]; }
      save();
      return later({ ok: true });
    },
    async getRanking(school) {
      const by = {};
      Object.values(mem.calendars).forEach((c) => {
        if (!c.days.length) return;
        const s = (by[c.school] ??= { school: c.school, participants: 0, liters: 0 });
        s.participants += 1;
        s.liters += c.days.length;
      });
      const ranked = Object.values(by)
        .sort((a, b) => b.liters - a.liters || b.participants - a.participants || a.school.localeCompare(b.school, "ko"))
        .map((x, i) => ({ ...x, rank: i + 1 }));
      return later(ranked.filter((x) => x.rank <= 100 || x.school === school));
    },
    async getFeed() {
      const last = mem.feed[mem.feed.length - 1];
      const cals = Object.values(mem.calendars);
      return later({
        school: last?.school ?? null, at: last?.at ?? null, today: todayKST(),
        participants: cals.filter((c) => c.days.length).length,
        liters: cals.reduce((n, c) => n + c.days.length, 0),
      });
    },
    async getCheers(id) {
      return later(mem.cheers.filter((c) => c.cal === id && !c.hidden).map(({ id: cid, name, orn, text, at }) => ({ id: cid, name, orn, text, at })));
    },
    async addCheer(id, c) {
      if (!mem.calendars[id]) throw new Error("not found");
      const name = clean(c.name), text = clean(c.text);
      if (!name || name.length > 12 || !text || text.length > 40) throw new Error("invalid");
      if (BAD_WORDS.test(name + text)) throw new Error("blocked");
      const row = { id: mem.seq++, cal: id, name, orn: c.orn, text, at: new Date().toISOString(), reports: 0, hidden: false };
      mem.cheers.push(row);
      save();
      return later({ id: row.id, name, orn: row.orn, text, at: row.at });
    },
    async reportCheer(cheerId) {
      const r = mem.cheers.find((c) => c.id === cheerId);
      if (r) { r.reports += 1; r.hidden = r.hidden || r.reports >= 3; save(); }
      return later({ ok: true });
    },
    async deleteCheer(id, token, cheerId) {
      if (!owns(id, token)) throw new Error("forbidden");
      mem.cheers = mem.cheers.filter((c) => !(c.id === cheerId && c.cal === id));
      save();
      return later({ ok: true });
    },
  };
}

export const api = ONLINE ? onlineApi() : localApi();
