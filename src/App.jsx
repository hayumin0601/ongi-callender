import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { CalendarDays, Trophy, MessagesSquare, Flame, School, Loader2, Heart, ArrowRight, Info, KeyRound, LogIn } from "lucide-react";
import { C, santa, won, josa, GLOBAL_CSS } from "./components/theme.js";
import { Snow, Confetti, makeBurst, NightHouse, ornOf } from "./components/Decor.jsx";
import Onboarding from "./components/Onboarding.jsx";
import Dashboard from "./components/Dashboard.jsx";
import { TodayCard, CalendarGrid } from "./components/Calendar.jsx";
import DayModal from "./components/DayModal.jsx";
import CertModal from "./components/CertModal.jsx";
import Ranking from "./components/Ranking.jsx";
import Cheer from "./components/Cheer.jsx";
import Reward from "./components/Reward.jsx";
import { CredentialsModal } from "./components/Account.jsx";
import { loadSession, saveSession } from "./session.js";
import { CONTENT } from "./content.js";
import { START, END, TOTAL, PERIOD_LABEL, CAMPAIGN, todayKST, diffDays, md, weekday, streakOf, ddayLabel, byLiters } from "./config.js";
import { api, ONLINE, errorText, BAD_WORDS } from "./api.js";

const calIdOf = (path) => path.match(/^\/c\/([A-Za-z0-9_-]{4,40})\/?$/)?.[1] ?? null;

/* 탭이 보일 때만 true (숨겨지면 조회·애니메이션을 쉼) */
function useVisible() {
  const [v, setV] = useState(() => typeof document === "undefined" || document.visibilityState !== "hidden");
  useEffect(() => {
    const f = () => setV(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, []);
  return v;
}

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname);
  const [session, setSession] = useState(loadSession);
  const [toast, setToast] = useState(null);
  const [bursts, setBursts] = useState([]);
  const toastTimer = useRef(null);
  const visible = useVisible();

  useEffect(() => {
    const f = () => setPath(window.location.pathname);
    window.addEventListener("popstate", f);
    return () => window.removeEventListener("popstate", f);
  }, []);

  const navigate = useCallback((to, replace = false) => {
    if (replace) window.history.replaceState(null, "", to); else window.history.pushState(null, "", to);
    setPath(to);
    window.scrollTo(0, 0);
  }, []);

  const showToast = useCallback((msg) => {
    clearTimeout(toastTimer.current);
    setToast({ msg, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const burst = useCallback((big = true) => {
    const b = makeBurst(big);
    setBursts((x) => [...x, b]);
    setTimeout(() => setBursts((x) => x.filter((y) => y.id !== b.id)), 2200);
  }, []);

  const calId = calIdOf(path);
  const wantsNew = path === "/new";
  const wantsLogin = path === "/login";

  // 주소 정리: 이번 접속에서 들어온 캘린더가 있으면 첫 화면 대신 내 캘린더로
  useEffect(() => {
    if (!calId && session) navigate(`/c/${session.id}`, true);
    else if (!calId && !wantsNew && !wantsLogin && path !== "/") navigate("/", true);
  }, [calId, session, wantsNew, wantsLogin, path, navigate]);

  // 새로 만들었거나 닉네임 + 비밀번호로 들어왔을 때
  const enter = (s) => {
    saveSession(s);
    setSession(s);
    navigate(`/c/${s.id}`);
  };

  const logout = () => { saveSession(null, session); setSession(null); navigate("/"); };
  // 닉네임·비밀번호를 정하거나 바꿨을 때 (예전 방식 세션은 이때 새 방식으로 옮겨짐)
  const updateSession = (s) => { saveSession(s); setSession(s); };

  return (
    <div className={`wc-root relative min-h-screen w-full overflow-x-clip text-[#FBF6EC] ${visible ? "" : "wc-hidden"}`}
      style={{ background: `linear-gradient(180deg, ${C.g1} 0%, ${C.g2} 100%)`, backgroundAttachment: "fixed" }}>
      <style>{GLOBAL_CSS}</style>
      <Snow />
      {calId ? (
        <CalendarView key={calId} id={calId} session={session} navigate={navigate} toast={showToast} burst={burst}
          onLogout={logout} onCredentials={updateSession} visible={visible} />
      ) : !session ? (
        <Onboarding key={path} onEnter={enter} initialMode={wantsLogin ? "login" : wantsNew ? "new" : undefined} />
      ) : null}
      <Confetti bursts={bursts} />
      {toast && (
        <div key={toast.id} role="status" className="wc-anim fixed inset-x-0 bottom-24 z-[80] mx-auto w-fit max-w-[92vw] break-all rounded-[22px] bg-[#FBF6EC] px-5 py-3 text-center text-[14px] font-bold text-[#143326] shadow-[0_12px_30px_rgba(0,0,0,.4)] lg:bottom-8"
          style={{ animation: "wc-rise .35s ease-out" }}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}

/* ---------- 캘린더 화면 (주인 / 친구 방문) ---------- */
function CalendarView({ id, session, navigate, toast, burst, onLogout, onCredentials, visible }) {
  const isOwner = session?.id === id;
  const [cal, setCal] = useState(undefined); // undefined 로딩 · null 없음 · "error" 오류
  const [opened, setOpened] = useState(() => new Set());
  const [today, setToday] = useState(todayKST);
  const [ranking, setRanking] = useState([]);
  const [rankLoading, setRankLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [cheers, setCheers] = useState([]);
  const [feed, setFeed] = useState("");
  const [tab, setTab] = useState("calendar");
  const [activeDay, setActiveDay] = useState(null);
  const [payState, setPayState] = useState("idle");
  const [cert, setCert] = useState(null); // null | "earned" | "preview"
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [credOpen, setCredOpen] = useState(false);
  const [reload, setReload] = useState(0);
  const certShown = useRef(false);
  const busy = useRef(new Set());

  const ok = cal && typeof cal === "object";
  const count = opened.size;
  const streak = useMemo(() => streakOf(opened, today), [opened, today]);
  const link = `${window.location.origin}/c/${id}`;

  /* 자정이 지나면 '오늘'을 바꿈 (한국 시간) */
  useEffect(() => {
    const iv = setInterval(() => setToday((t) => { const n = todayKST(); return n > t ? n : t; }), 60000);
    return () => clearInterval(iv);
  }, []);

  /* 캘린더 + 응원 불러오기 */
  useEffect(() => {
    let alive = true;
    setCal(undefined);
    const timer = setTimeout(() => alive && setCal((c) => (c === undefined ? "error" : c)), 12000);
    Promise.all([api.getCalendar(id), api.getCheers(id)])
      .then(([c, ch]) => {
        if (!alive) return;
        clearTimeout(timer);
        if (!c) { setCal(null); return; }
        const s = new Set(c.days || []);
        certShown.current = s.size >= TOTAL;
        setOpened(s);
        setCheers(ch || []);
        setCal(c);
      })
      .catch(() => { if (alive) { clearTimeout(timer); setCal("error"); } });
    return () => { alive = false; clearTimeout(timer); };
  }, [id, reload]);

  /* 랭킹·피드: 화면이 보일 때만 주기적으로 새로고침 */
  const school = ok ? cal.school : null;
  useEffect(() => {
    if (!school || !visible) return;
    let alive = true;
    let lastAt;
    const tick = async () => {
      try {
        const [r, f] = await Promise.all([api.getRanking(school), api.getFeed()]);
        if (!alive) return;
        setRanking((r || []).map((x) => ({ name: x.school, participants: x.participants ?? x.total ?? 0, liters: x.liters ?? 0, rank: x.rank })));
        setRankLoading(false);
        if (f) {
          setStats({ participants: f.participants ?? 0, liters: f.liters ?? 0 });
          if (f.today) setToday((t) => (f.today > t ? f.today : t)); // 기기 시계가 늦어도 서버 날짜를 따름
          if (f.school && f.at !== lastAt) setFeed(lastAt === undefined ? `최근 ${f.school}에서 온기가 도착했어요` : `방금 ${f.school}에서 온기가 도착했어요`);
          else if (!f.school) setFeed("아직 조용해요. 첫 온기의 주인공이 되어 보세요");
          lastAt = f.at;
        }
      } catch { setRankLoading(false); }
    };
    tick();
    const iv = setInterval(tick, ONLINE ? 10000 : 6000);
    return () => { alive = false; clearInterval(iv); };
  }, [school, visible]);

  /* 새 응원 확인 (친구가 남긴 응원이 내 화면에도 뜨도록) */
  useEffect(() => {
    if (!ok || !ONLINE || !visible) return;
    const iv = setInterval(async () => {
      try {
        const ch = await api.getCheers(id);
        if (ch) setCheers((prev) => (ch.length !== prev.length || ch.at(-1)?.id !== prev.at(-1)?.id ? ch : prev));
      } catch { /* 다음에 다시 */ }
    }, 15000);
    return () => clearInterval(iv);
  }, [ok, id, visible]);

  /* 전체 완주 시 인증서 */
  useEffect(() => {
    if (count >= TOTAL && !certShown.current && isOwner) {
      certShown.current = true;
      const t = setTimeout(() => setCert("earned"), 1100);
      return () => clearTimeout(t);
    }
  }, [count, isOwner]);

  const copyLink = useCallback(async (msg = "내 캘린더 링크를 복사했어요") => {
    try { await navigator.clipboard.writeText(link); toast(msg); }
    catch { toast(`이 링크를 복사해 주세요 · ${link}`); }
  }, [link, toast]);

  /* 내 학교 순위표를 즉시 반영 (서버 응답 전) */
  const bumpSchool = (dp, dl) => setRanking((r) => {
    const has = r.some((x) => x.name === cal.school);
    const next = has ? r.map((x) => (x.name === cal.school ? { ...x, participants: x.participants + dp, liters: x.liters + dl } : x))
      : [...r, { name: cal.school, participants: dp, liters: dl }];
    return next.filter((x) => x.participants > 0);
  });

  const donate = async (date) => {
    if (!isOwner || opened.has(date) || busy.current.has(date)) return;
    busy.current.add(date);
    const first = opened.size === 0;
    setOpened((o) => new Set(o).add(date));
    bumpSchool(first ? 1 : 0, 1);
    setStats((s) => s && { participants: s.participants + (first ? 1 : 0), liters: s.liters + 1 });
    burst(true);
    try {
      await api.donate(id, session.token, date);
    } catch (e) {
      setOpened((o) => { const n = new Set(o); n.delete(date); return n; });
      bumpSchool(first ? -1 : 0, -1);
      setStats((s) => s && { participants: s.participants - (first ? 1 : 0), liters: s.liters - 1 });
      toast(errorText(e));
    }
    busy.current.delete(date);
  };

  const pay = () => {
    const d = activeDay;
    setPayState("paying");
    setTimeout(() => {
      setPayState("done");
      setTimeout(() => {
        setActiveDay(null);
        setPayState("idle");
        donate(d);
        toast(`체험 완료 · ${md(d)} 아이의 방 +1℃`);
      }, 750);
    }, 1000);
  };

  /* 창문 클릭 */
  const onDay = (d) => {
    if (!d || !isOwner) { toast("창문은 캘린더 주인만 열 수 있어요. 응원을 남겨 주세요!"); return; }
    if (today > END && !opened.has(d)) { toast("캠페인이 끝났어요. 함께해 줘서 고마워요"); return; }
    if (d > today) { toast(`${md(d)}(${weekday(d)})에 열려요 · ${diffDays(d, today)}일 남았어요`); return; }
    setActiveDay(d);
  };

  const addCheer = async (m) => {
    if (BAD_WORDS.test(m.name + m.text)) { toast("고운 말로 다시 적어 주세요"); throw new Error("blocked"); }
    try {
      const r = await api.addCheer(id, m);
      setCheers((c) => [...c, r]);
      toast(`${r.name}님의 ${ornOf(r.orn).label} 오너먼트가 트리에 달렸어요`);
      burst(false);
      return r.id;
    } catch (e) {
      toast(errorText(e));
      throw e;
    }
  };

  const reportCheer = async (cid) => {
    try { await api.reportCheer(cid); toast("신고가 접수됐어요. 3번 쌓이면 자동으로 가려져요"); }
    catch (e) { toast(errorText(e)); }
  };

  const deleteCheer = async (cid) => {
    try { await api.deleteCheer(id, session.token, cid); setCheers((c) => c.filter((x) => x.id !== cid)); toast("응원을 지웠어요"); }
    catch (e) { toast(errorText(e)); }
  };

  const saveCredentials = async (nickname, pin) => {
    const r = await api.setCredentials(id, session.token, nickname, pin);
    const nick = r?.nickname || nickname;
    setCal((c) => ({ ...c, nickname: nick, has_pin: true }));
    onCredentials({ id, token: session.token, nickname: nick });
    setCredOpen(false);
    toast(ok && cal.has_pin ? "닉네임과 비밀번호를 바꿨어요" : "비밀번호를 설정했어요 · 이제 어느 기기에서든 이어서 할 수 있어요");
  };

  const saveCert = async (node) => {
    if (!node) return;
    try {
      const { toPng } = await import("html-to-image"); // 저장할 때만 불러옴
      const url = await toPng(node, { pixelRatio: 3, cacheBust: true, backgroundColor: "#143326", style: { margin: "0", transform: "none" } });
      const a = document.createElement("a");
      a.href = url;
      a.download = "온기캘린더-산타인증서.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast("인증서 이미지를 저장했어요");
    } catch {
      toast("저장에 실패했어요. 화면을 캡처해 주세요");
    }
  };

  const goTab = (t) => { setTab(t); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const messages = useMemo(() => cheers.map((m, i) => ({ ...m, seq: i })), [cheers]);
  const schoolStat = useMemo(() => {
    if (!ok) return null;
    const sorted = [...ranking].sort(byLiters);
    const i = sorted.findIndex((s) => s.name === cal.school);
    return i < 0 ? null : { ...sorted[i], rank: i + 1 };
  }, [ranking, ok, cal]);

  /* ---------- 로딩 · 없음 · 오류 ---------- */
  if (cal === undefined) {
    return (
      <div className="relative z-10 grid min-h-screen place-items-center">
        <div className="flex flex-col items-center gap-3 text-[#FBF6EC]/70">
          <Loader2 size={28} className="wc-anim text-[#F2C97D]" style={{ animation: "wc-spin 1s linear infinite" }} />
          <span className="text-[14px]">온기 캘린더를 불러오는 중…</span>
        </div>
      </div>
    );
  }
  if (!ok) {
    return (
      <div className="relative z-10 mx-auto flex min-h-screen max-w-[420px] flex-col items-center justify-center px-6 text-center">
        <NightHouse className="w-full max-w-[300px] opacity-90" />
        <h1 className="mt-5 text-[26px] font-extrabold">{cal === null ? "캘린더를 찾을 수 없어요" : "연결이 잠시 불안정해요"}</h1>
        <p className="mt-2 text-[15px] text-[#FBF6EC]/65">{cal === null ? "링크가 정확한지 확인해 주세요." : "잠시 후 다시 시도해 주세요."}</p>
        {cal !== null && (
          <button onClick={() => setReload((n) => n + 1)} className="mt-5 h-12 w-full rounded-2xl border border-[#FBF6EC]/25 text-[15px] font-bold">다시 시도</button>
        )}
        <button onClick={() => navigate(session ? `/c/${session.id}` : "/new")}
          className="mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#B8322F] text-[16px] font-bold text-white">
          {session ? "내 캘린더로 가기" : "내 온기 캘린더 만들기"} <ArrowRight size={18} />
        </button>
        {!session && (
          <button onClick={() => navigate("/login")} className="mt-2 h-11 text-[14px] font-semibold text-[#FBF6EC]/65 underline-offset-4 hover:underline">
            이미 만들었다면 · 닉네임으로 이어서 하기
          </button>
        )}
      </div>
    );
  }

  const tabs = [
    { id: "calendar", label: isOwner ? "내 캘린더" : "친구 캘린더", Icon: CalendarDays },
    { id: "ranking", label: "대학 랭킹전", Icon: Trophy },
    { id: "cheer", label: "응원 방명록", Icon: MessagesSquare },
  ];
  const createOwn = () => navigate(session ? `/c/${session.id}` : "/new");
  const ctx = { nickname: cal.nickname, school: cal.school, onShare: copyLink, openedCount: count, streak, schoolStat, today };
  const active = activeDay ? CONTENT[diffDays(activeDay, START)] : null;
  const live = (
    <p className="flex items-center gap-1.5 text-[13.5px] text-[#FBF6EC]/65" aria-live="polite">
      <span className="wc-anim h-1.5 w-1.5 shrink-0 rounded-full bg-[#F2C97D]" style={{ animation: "wc-twinkle 1.6s infinite" }} />
      <span>
        {!stats ? "오늘부터 크리스마스까지, 하루 한 칸씩 온기를 보내요"
          : stats.participants ? <>지금까지 <b className="wc-num text-[#FBF6EC]">{won(stats.participants)}명</b>이 등유 <b className="wc-num text-[#F2C97D]">{won(stats.liters)}L</b>의 온기를 보냈어요</>
          : "아직 참여자 0명 · 첫 번째 온기의 주인공이 되어 보세요"}
      </span>
    </p>
  );

  return (
    <>
      <div className="relative z-10 border-b border-[#F2C97D]/15 bg-[#0E241B]/70 px-4 py-2 text-center text-[12.5px] text-[#FBF6EC]/70 backdrop-blur">
        <Info size={13} className="-mt-0.5 mr-1 inline" />쇼케이스용 데모 사이트예요 · 결제와 기부는 실제로 이루어지지 않아요
      </div>

      <div className="wc-anim relative z-10 mx-auto w-full max-w-[1000px] px-4 pb-32 pt-4 sm:px-6 lg:pb-14 lg:pt-7" style={{ animation: "wc-rise .6s ease-out both" }}>
        <header className="flex items-center justify-between gap-3">
          <a href={session ? `/c/${session.id}` : "/"} onClick={(e) => { e.preventDefault(); createOwn(); }} className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#F2C97D] text-[#143326] shadow-[0_0_20px_rgba(242,201,125,.45)]"><Flame size={21} /></span>
            <span className="min-w-0">
              <span className="block truncate text-[16px] font-extrabold">{CAMPAIGN}</span>
              <span className="block text-[12.5px] text-[#FBF6EC]/55">{PERIOD_LABEL}</span>
            </span>
          </a>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden items-center gap-1 rounded-full border border-[#FBF6EC]/20 px-3 py-1.5 text-[13px] font-semibold sm:inline-flex"><School size={14} /> {cal.school}</span>
            <span className="rounded-full bg-[#B8322F] px-3 py-1.5 text-[13px] font-extrabold shadow-[0_0_16px_rgba(184,50,47,.5)]">{ddayLabel(today)}</span>
          </div>
        </header>

        {isOwner ? (
          <div className="mt-5">
            <h1 className="text-[24px] font-extrabold leading-[1.2] tracking-[-0.03em] [text-wrap:balance] sm:text-[30px] lg:text-[36px]">
              내 방 보일러 1도 올릴 때,<br className="sm:hidden" /> <span className="text-[#F2C97D]">아이의 방에도 온기를</span>
            </h1>
            <div className="mt-2">{live}</div>
            {cal.has_pin === false && (
              <div className="mt-4 flex flex-col gap-3 rounded-[22px] border border-[#F2C97D]/35 bg-[#F2C97D]/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#F2C97D] text-[#143326]"><KeyRound size={19} /></span>
                  <div>
                    <p className="text-[15px] font-extrabold">비밀번호를 설정해 주세요</p>
                    <p className="mt-0.5 text-[13px] leading-snug text-[#FBF6EC]/65">지금은 이 브라우저에서만 열려요. 비밀번호 4자리를 정하면 어느 기기에서든 닉네임으로 이어서 할 수 있어요.</p>
                  </div>
                </div>
                <button onClick={() => setCredOpen(true)} className="h-11 shrink-0 rounded-2xl bg-[#F2C97D] px-4 text-[14px] font-bold text-[#143326] transition hover:brightness-105 active:scale-[.98]">
                  비밀번호 설정하기
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-5 rounded-[24px] border border-[#F2C97D]/30 bg-[#F2C97D]/10 p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
            <div>
              <h1 className="text-[22px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[28px]">
                <span className="text-[#F2C97D]">{santa(cal.nickname)}</span>의 온기 캘린더에 <span className="whitespace-nowrap">놀러 왔어요</span>
              </h1>
              <p className="mt-1 text-[14px] text-[#FBF6EC]/70">응원을 남기면 친구의 트리에 오너먼트가 달려요.</p>
              {!session && (
                <button onClick={() => navigate("/login")}
                  className="mt-2 inline-flex items-center gap-1.5 text-left text-[13px] font-semibold text-[#F2C97D]/85 underline-offset-4 transition hover:text-[#F2C97D] hover:underline">
                  <LogIn size={14} className="shrink-0" /> 내 캘린더인가요? 닉네임·비밀번호로 이어서 하기
                </button>
              )}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-0 sm:flex sm:shrink-0">
              <button onClick={() => { setTab("cheer"); document.getElementById("cheer")?.scrollIntoView({ behavior: "smooth" }); }}
                className="flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-[#FBF6EC] px-4 text-[14.5px] font-bold text-[#143326]"><Heart size={16} className="text-[#B8322F]" fill="#B8322F" /> 응원 남기기</button>
              <button onClick={createOwn} className="flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-[#B8322F] px-4 text-[14.5px] font-bold text-white">
                <Flame size={16} /> {session ? "내 캘린더" : "나도 만들기"}
              </button>
            </div>
            <div className="mt-3 border-t border-[#F2C97D]/20 pt-3 sm:hidden">{live}</div>
          </div>
        )}
        {!isOwner && <div className="mt-3 hidden sm:block">{live}</div>}

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,.92fr)] lg:gap-7">
          <section className={`${tab === "calendar" ? "block" : "hidden"} space-y-5 lg:block`} aria-label="온기 캘린더">
            <TodayCard today={today} openedSet={opened} isOwner={isOwner} nickname={cal.nickname} onOpen={onDay} />
            <Dashboard openedSet={opened} streak={streak} nickname={cal.nickname} school={cal.school} schoolStat={schoolStat} isOwner={isOwner} />
            <div>
              <div className="flex items-end justify-between gap-3">
                <h2 className="text-[22px] font-extrabold tracking-[-0.02em]">어드벤트 캘린더</h2>
                <span className="wc-num text-[14px] font-semibold text-[#F2C97D]">{count}/{TOTAL} 열림</span>
              </div>
              <p className="mb-3 mt-1 text-[13.5px] text-[#FBF6EC]/55">
                {isOwner ? "매일 한 칸씩 열려요. 지난 창문도 크리스마스까지 열 수 있어요" : `${santa(cal.nickname)}가 연 창문에 불이 켜져 있어요`}
              </p>
              <CalendarGrid today={today} openedSet={opened} onDay={onDay} />
            </div>

            <Reward count={count} isOwner={isOwner} nickname={cal.nickname} onCert={() => setCert(count >= TOTAL ? "earned" : "preview")} />
          </section>

          <div className="flex min-w-0 flex-col gap-5">
            <section className={`${tab === "ranking" ? "block" : "hidden"} lg:block`} aria-label="대학 온기 랭킹전">
              <Ranking schools={ranking} loading={rankLoading} mySchool={cal.school} feed={feed} total={stats} tag={isOwner ? "우리 학교" : "친구 학교"} />
            </section>
            <section className={`${tab === "cheer" ? "block" : "hidden"} lg:block`} aria-label="응원 방명록">
              <Cheer messages={messages} onAdd={addCheer} onShare={copyLink} onReport={reportCheer} onDelete={deleteCheer}
                nickname={cal.nickname} isOwner={isOwner} onCreateOwn={createOwn} />
            </section>
          </div>
        </div>

        <footer className="mt-10 space-y-2 text-center text-[12.5px] leading-relaxed text-[#FBF6EC]/45">
          <p>{josa(CAMPAIGN, "은", "는")} 캠페인 기획 쇼케이스입니다. 화면의 결제·기부·리워드 응모는 체험용이며 실제로 처리되지 않아요.</p>
          {!ONLINE && <p>오프라인 데모 모드 · 데이터가 이 기기에만 저장돼요.</p>}
          {isOwner && (
            <div className="flex flex-wrap items-center justify-center gap-x-1">
              {cal.has_pin !== false && (
                <button onClick={() => setCredOpen(true)} className="h-11 rounded-full px-3 text-[12.5px] font-semibold text-[#FBF6EC]/55 underline-offset-4 hover:underline">
                  닉네임·비밀번호 바꾸기
                </button>
              )}
              <button onClick={() => (confirmLogout ? onLogout() : setConfirmLogout(true))} onBlur={() => setConfirmLogout(false)}
                className={`h-11 rounded-full px-3 text-[12.5px] font-semibold underline-offset-4 hover:underline ${confirmLogout ? "text-[#F2C97D]" : "text-[#FBF6EC]/55"}`}>
                {!confirmLogout ? "로그아웃"
                  : cal.has_pin === false ? "비밀번호가 없어서 다시 들어올 수 없어요 · 한 번 더 누르면 로그아웃"
                  : "한 번 더 누르면 로그아웃돼요 · 닉네임과 비밀번호로 다시 들어올 수 있어요"}
              </button>
            </div>
          )}
        </footer>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#FBF6EC]/10 bg-[#0E241B]/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden" aria-label="하단 탭">
        <div className="mx-auto grid max-w-[520px] grid-cols-3">
          {tabs.map(({ id: t, label, Icon }) => (
            <button key={t} onClick={() => goTab(t)} aria-current={tab === t ? "page" : undefined}
              className={`relative flex h-16 flex-col items-center justify-center gap-1 text-[12px] font-semibold transition ${tab === t ? "text-[#F2C97D]" : "text-[#FBF6EC]/50"}`}>
              {tab === t && <span className="absolute top-0 h-[3px] w-10 rounded-b-full bg-[#F2C97D]" />}
              <span className="relative">
                <Icon size={22} />
                {t === "cheer" && cheers.length > 0 && <span className="absolute -right-2.5 -top-1.5 rounded-full bg-[#B8322F] px-1.5 text-[10px] font-bold leading-4 text-white">{cheers.length}</span>}
              </span>
              {label}
            </button>
          ))}
        </div>
      </nav>

      {active && (
        <DayModal key={activeDay} c={active} isToday={activeDay === today} opened={opened.has(activeDay)} payState={payState} onPay={pay}
          onClose={() => setActiveDay(null)} ctx={ctx} />
      )}
      {credOpen && (
        <CredentialsModal nickname={cal.nickname} hasPin={cal.has_pin !== false} onSave={saveCredentials} onClose={() => setCredOpen(false)} />
      )}
      {cert && (
        <CertModal nickname={cal.nickname} school={cal.school} preview={cert === "preview"} onClose={() => setCert(null)}
          onCopy={() => copyLink("링크를 복사했어요")} onSave={saveCert} />
      )}
    </>
  );
}
