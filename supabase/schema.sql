-- 7일간의 온기 캘린더 · Supabase 스키마 v2 (12.7 ~ 12.25 매일 한 칸)
-- Supabase 대시보드 > SQL Editor 에 전체를 붙여넣고 Run 하세요. 여러 번 실행해도 안전합니다.
--
-- v1(7일 캘린더)에서 처음 실행하면 단 한 번, 참여 기록과 응원 메시지를 비우고
-- 날짜 기반 구조로 바꿉니다. (캘린더 자체와 내 캘린더 링크는 그대로 유지)
--
-- v3: 닉네임 + 비밀번호(숫자 4자리)로 어느 기기에서든 내 캘린더에 다시 들어올 수 있어요.
-- 기존 캘린더·참여 기록·응원은 그대로 두고 열만 추가합니다. 비밀번호는 bcrypt 해시로만 저장돼요.
-- 비밀번호 없이 만든 예전 캘린더는, 그 브라우저에서 비밀번호를 설정하면 똑같이 로그인할 수 있어요.
--
-- 보안 구조: 모든 테이블은 RLS로 잠겨 있고(정책 없음 = 직접 접근 불가),
-- 방문자는 아래 함수(RPC)로만 읽고 쓸 수 있습니다. 함수가 입력 길이·금칙어·소유권·날짜를 검사합니다.

-- ---------- 캠페인 기간 (src/config.js 와 같게) ----------
create or replace function public._start() returns date language sql immutable as $$ select date '2026-12-07' $$;
create or replace function public._end()   returns date language sql immutable as $$ select date '2026-12-25' $$;
create or replace function public._today() returns date language sql stable as $$ select (now() at time zone 'Asia/Seoul')::date $$;

-- ---------- 테이블 ----------
create table if not exists public.calendars (
  id text primary key default substr(replace(gen_random_uuid()::text, '-', ''), 1, 10),
  token uuid not null default gen_random_uuid(),   -- 캘린더 주인만 아는 비밀값 (브라우저에만 저장)
  nickname text not null check (char_length(nickname) between 1 and 10),
  school text not null check (char_length(school) between 2 and 20),
  created_at timestamptz not null default now()
);

-- v3: 로그인용 열 (비밀번호 해시 · 연속 실패 횟수 · 잠금 시각)
create extension if not exists pgcrypto with schema extensions;
alter table public.calendars
  add column if not exists pin_hash text,
  add column if not exists pin_fails int not null default 0,
  add column if not exists pin_locked_until timestamptz;
-- 비밀번호가 있는 캘린더끼리는 닉네임이 겹칠 수 없어요 (닉네임 = 로그인 아이디)
create unique index if not exists calendars_login_uq on public.calendars (lower(nickname)) where pin_hash is not null;

create table if not exists public.cheers (
  id bigint generated always as identity primary key,
  calendar_id text not null references public.calendars(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 12),
  orn text not null check (orn in ('coffee', 'scarf', 'mitten', 'star', 'tree')),
  body text not null check (char_length(body) between 1 and 40),
  reports int not null default 0,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

-- v1 → v2 업그레이드 (한 번만 실행됨): 요일 번호(0~6) 기록을 지우고 날짜 기록으로, 응원은 0개부터, 학교 초기값 제거
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'donations' and column_name = 'day' and data_type = 'smallint') then
    drop table public.donations;
    truncate public.cheers;
  end if;
end $$;
drop table if exists public.schools;
drop function if exists public.donate(text, text, int);

create table if not exists public.donations (      -- 체험 결제 기록 (실제 돈은 오가지 않음)
  calendar_id text not null references public.calendars(id) on delete cascade,
  day date not null check (day between date '2026-12-07' and date '2026-12-25'),
  created_at timestamptz not null default now(),
  primary key (calendar_id, day)
);

create index if not exists cheers_calendar_idx on public.cheers (calendar_id, created_at);
create index if not exists donations_recent_idx on public.donations (created_at desc);
create index if not exists calendars_school_idx on public.calendars (school);

alter table public.calendars enable row level security;
alter table public.donations enable row level security;
alter table public.cheers    enable row level security;

-- ---------- 내부 도우미 ----------
create or replace function public._clean(t text) returns text
language sql immutable as $$ select btrim(regexp_replace(coalesce(t, ''), '\s+', ' ', 'g')) $$;

create or replace function public._bad(t text) returns boolean
language sql immutable as $$
  select coalesce(t, '') ~* '(시발|씨발|ㅅㅂ|ㅆㅂ|병신|ㅂㅅ|좆|개새|지랄|fuck|shit)'
$$;

create or replace function public._owns(p_id text, p_token text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from calendars c where c.id = p_id and c.token::text = p_token)
$$;

-- ---------- 공개 함수 (RPC) ----------
-- 새 캘린더. p_pin(숫자 4자리)을 주면 닉네임 + 비밀번호로 로그인할 수 있어요.
-- (p_pin 없이 부르는 예전 화면도 계속 동작하도록 기본값 null)
drop function if exists public.create_calendar(text, text);
create or replace function public.create_calendar(p_nickname text, p_school text, p_pin text default null) returns json
language plpgsql security definer set search_path = public as $$
declare
  n text := _clean(p_nickname);
  s text := _clean(p_school);
  r calendars;
begin
  if char_length(n) not between 1 and 10 then raise exception 'invalid nickname'; end if;
  if char_length(s) not between 2 and 20 then raise exception 'invalid school'; end if;
  if p_pin is not null and p_pin !~ '^[0-9]{4}$' then raise exception 'invalid pin'; end if;
  if _bad(n) or _bad(s) then raise exception 'blocked words'; end if;
  if (select count(*) from calendars where created_at > now() - interval '1 minute') > 300 then
    raise exception 'too many requests';
  end if;
  if p_pin is not null and exists (select 1 from calendars where lower(nickname) = lower(n) and pin_hash is not null) then
    raise exception 'nickname taken';
  end if;
  insert into calendars (nickname, school, pin_hash)
    values (n, s, case when p_pin is null then null else extensions.crypt(p_pin, extensions.gen_salt('bf')) end)
    returning * into r;
  return json_build_object('id', r.id, 'token', r.token, 'nickname', r.nickname);
exception when unique_violation then
  raise exception 'nickname taken';
end $$;

-- 닉네임 + 비밀번호로 다시 들어오기 → 같은 캘린더의 {id, token}
-- 5번 연속 틀리면 잠시 잠겨요 (5분부터 시작해 최대 1시간). 틀린 횟수가 남도록 예외 대신 결과로 알려 줘요.
create or replace function public.login(p_nickname text, p_pin text) returns json
language plpgsql security definer set search_path = public as $$
declare
  n text := _clean(p_nickname);
  r calendars;
  f int;
begin
  if char_length(n) not between 1 and 10 or coalesce(p_pin, '') !~ '^[0-9]{4}$' then
    return json_build_object('error', 'wrong');
  end if;
  select * into r from calendars where lower(nickname) = lower(n) and pin_hash is not null for update;
  if not found then return json_build_object('error', 'wrong'); end if;
  if r.pin_locked_until > now() then
    return json_build_object('error', 'locked', 'minutes', ceil(extract(epoch from r.pin_locked_until - now()) / 60)::int);
  end if;
  if r.pin_hash = extensions.crypt(p_pin, r.pin_hash) then
    update calendars set pin_fails = 0, pin_locked_until = null where id = r.id;
    return json_build_object('id', r.id, 'token', r.token, 'nickname', r.nickname);
  end if;
  f := r.pin_fails + 1;
  if f % 5 = 0 then
    update calendars set pin_fails = f, pin_locked_until = now() + least(f / 5, 12) * interval '5 minutes' where id = r.id;
    return json_build_object('error', 'locked', 'minutes', least(f / 5, 12) * 5);
  end if;
  update calendars set pin_fails = f where id = r.id;
  return json_build_object('error', 'wrong', 'left', 5 - f % 5);
end $$;

-- 캘린더 주인이 닉네임·비밀번호를 정하거나 바꿔요 (비밀번호 없이 만든 예전 캘린더도 여기서 설정)
create or replace function public.set_credentials(p_id text, p_token text, p_nickname text, p_pin text) returns json
language plpgsql security definer set search_path = public as $$
declare
  n text := _clean(p_nickname);
begin
  if not _owns(p_id, p_token) then raise exception 'forbidden'; end if;
  if char_length(n) not between 1 and 10 then raise exception 'invalid nickname'; end if;
  if coalesce(p_pin, '') !~ '^[0-9]{4}$' then raise exception 'invalid pin'; end if;
  if _bad(n) then raise exception 'blocked words'; end if;
  if exists (select 1 from calendars where lower(nickname) = lower(n) and pin_hash is not null and id <> p_id) then
    raise exception 'nickname taken';
  end if;
  update calendars
    set nickname = n, pin_hash = extensions.crypt(p_pin, extensions.gen_salt('bf')), pin_fails = 0, pin_locked_until = null
    where id = p_id;
  return json_build_object('ok', true, 'nickname', n);
exception when unique_violation then
  raise exception 'nickname taken';
end $$;

create or replace function public.get_calendar(p_id text) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'id', c.id, 'nickname', c.nickname, 'school', c.school, 'has_pin', c.pin_hash is not null,
    'days', coalesce((select json_agg(to_char(d.day, 'YYYY-MM-DD') order by d.day) from donations d where d.calendar_id = c.id), '[]'::json)
  )
  from calendars c where c.id = p_id
$$;

-- 오늘(한국 시간)까지의 창문만 열 수 있고, 크리스마스가 지나면 닫힙니다.
create or replace function public.donate(p_id text, p_token text, p_day date) returns json
language plpgsql security definer set search_path = public as $$
begin
  if not _owns(p_id, p_token) then raise exception 'forbidden'; end if;
  if p_day < _start() or p_day > _end() then raise exception 'invalid day'; end if;
  if _today() > _end() then raise exception 'campaign ended'; end if;
  if p_day > _today() then raise exception 'not yet'; end if;
  insert into donations (calendar_id, day) values (p_id, p_day) on conflict do nothing;
  return json_build_object('ok', true);
end $$;

-- 학교별 누적 등유(L) 순위 (같으면 참여자 수 순). 참여자 = 한 번이라도 온기를 보낸 사람. 참여한 학교만, 상위 100곳 + 내 학교.
create or replace function public.get_ranking(p_school text default null) returns json
language sql stable security definer set search_path = public as $$
  with s as (
    select c.school, count(distinct d.calendar_id)::int as participants, count(*)::int as liters
    from donations d join calendars c on c.id = d.calendar_id
    group by c.school
  ),
  ranked as (
    select *, row_number() over (order by liters desc, participants desc, school) as rank from s
  )
  select coalesce(json_agg(json_build_object('school', school, 'participants', participants, 'liters', liters, 'rank', rank) order by rank), '[]'::json)
  from ranked where rank <= 100 or school = p_school
$$;

create or replace function public.get_feed() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'school', (select c.school from donations d join calendars c on c.id = d.calendar_id order by d.created_at desc limit 1),
    'at', (select max(created_at) from donations),
    'participants', (select count(distinct calendar_id) from donations),
    'liters', (select count(*) from donations),
    'today', to_char(_today(), 'YYYY-MM-DD')
  )
$$;

create or replace function public.get_cheers(p_id text) returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('id', x.id, 'name', x.name, 'orn', x.orn, 'text', x.body, 'at', x.created_at) order by x.created_at), '[]'::json)
  from (select * from cheers where calendar_id = p_id and not hidden order by created_at desc limit 200) x
$$;

create or replace function public.add_cheer(p_id text, p_name text, p_orn text, p_text text) returns json
language plpgsql security definer set search_path = public as $$
declare
  n text := _clean(p_name);
  b text := _clean(p_text);
  r cheers;
begin
  if not exists (select 1 from calendars where id = p_id) then raise exception 'not found'; end if;
  if char_length(n) not between 1 and 12 or char_length(b) not between 1 and 40 then raise exception 'invalid cheer'; end if;
  if p_orn not in ('coffee', 'scarf', 'mitten', 'star', 'tree') then raise exception 'invalid cheer'; end if;
  if _bad(n) or _bad(b) then raise exception 'blocked words'; end if;
  if (select count(*) from cheers where calendar_id = p_id and created_at > now() - interval '1 minute') >= 6 then
    raise exception 'too many requests';
  end if;
  if (select count(*) from cheers where calendar_id = p_id) >= 300 then raise exception 'too many requests'; end if;
  insert into cheers (calendar_id, name, orn, body) values (p_id, n, p_orn, b) returning * into r;
  return json_build_object('id', r.id, 'name', r.name, 'orn', r.orn, 'text', r.body, 'at', r.created_at);
end $$;

-- 신고 3번이면 자동 숨김
create or replace function public.report_cheer(p_cheer_id bigint) returns json
language sql security definer set search_path = public as $$
  update cheers set reports = reports + 1, hidden = hidden or reports + 1 >= 3 where id = p_cheer_id
  returning json_build_object('ok', true)
$$;

create or replace function public.delete_cheer(p_id text, p_token text, p_cheer_id bigint) returns json
language plpgsql security definer set search_path = public as $$
begin
  if not _owns(p_id, p_token) then raise exception 'forbidden'; end if;
  delete from cheers where id = p_cheer_id and calendar_id = p_id;
  return json_build_object('ok', true);
end $$;

-- ---------- 권한: 테이블은 막고, 공개 함수만 허용 ----------
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.create_calendar(text, text, text),
  public.login(text, text),
  public.set_credentials(text, text, text, text),
  public.get_calendar(text),
  public.donate(text, text, date),
  public.get_ranking(text),
  public.get_feed(),
  public.get_cheers(text),
  public.add_cheer(text, text, text, text),
  public.report_cheer(bigint),
  public.delete_cheer(text, text, bigint)
to anon, authenticated;

-- API가 새 함수를 바로 알아보도록
notify pgrst, 'reload schema';
