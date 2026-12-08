/* 내 캘린더 세션
 * - 지금 접속(탭)에서만 유지돼요 (sessionStorage). 새로 접속하면 첫 화면에서 닉네임 + 비밀번호 4자리로 다시 들어와요.
 * - 다음 접속 때 닉네임을 미리 채우려고 마지막 닉네임만 이 브라우저에 기억해요.
 * - 비밀번호 기능 이전에 만든 캘린더는 이 브라우저(localStorage)에 남아 있어요.
 *   그대로 열리고, 비밀번호를 설정하면 새 방식으로 옮겨져요. (legacy: true)
 */
const KEY = "onggi-session";
const LAST_NICK = "onggi-last-nick";

const read = (store) => {
  try {
    const s = JSON.parse(store.getItem(KEY));
    return s?.id && s?.token ? s : null;
  } catch { return null; }
};

export function loadSession() {
  try {
    const now = read(sessionStorage);
    if (now) return now;
    const old = read(localStorage);
    if (old) return { ...old, legacy: true };
  } catch { /* 저장소를 쓸 수 없는 환경 */ }
  return null;
}

/** s: 새 세션 {id, token, nickname} · null 이면 로그아웃 (prev: 로그아웃하는 세션) */
export function saveSession(s, prev) {
  try {
    const old = read(localStorage);
    if (s) {
      sessionStorage.setItem(KEY, JSON.stringify({ id: s.id, token: s.token, nickname: s.nickname }));
      if (s.nickname) localStorage.setItem(LAST_NICK, s.nickname);
      if (old?.id === s.id) localStorage.removeItem(KEY); // 예전 방식에서 옮겨 옴
    } else {
      sessionStorage.removeItem(KEY);
      if (old && (!prev || old.id === prev.id)) localStorage.removeItem(KEY);
    }
  } catch { /* 저장 불가 */ }
}

export function lastNick() {
  try { return localStorage.getItem(LAST_NICK) || ""; } catch { return ""; }
}
