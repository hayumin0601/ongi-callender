-- 7일간의 온기 캘린더 · Supabase 스키마
-- Supabase 대시보드 > SQL Editor 에 전체를 붙여넣고 Run 하세요. 여러 번 실행해도 안전합니다.
--
-- 보안 구조: 모든 테이블은 RLS로 잠겨 있고(정책 없음 = 직접 접근 불가),
-- 방문자는 아래 함수(RPC)로만 읽고 쓸 수 있습니다. 함수가 입력 길이·금칙어·소유권을 검사합니다.

-- ---------- 테이블 ----------
create table if not exists public.schools (
  name text primary key,
  base int not null default 0            -- 쇼케이스용 초기 수치 (0으로 바꾸면 실제 참여만 집계)
);

create table if not exists public.calendars (
  id text primary key default substr(replace(gen_random_uuid()::text, '-', ''), 1, 10),
  token uuid not null default gen_random_uuid(),   -- 캘린더 주인만 아는 비밀값 (브라우저에만 저장)
  nickname text not null check (char_length(nickname) between 1 and 10),
  school text not null check (char_length(school) between 2 and 20),
  created_at timestamptz not null default now()
);

create table if not exists public.donations (      -- 체험 결제 기록 (실제 돈은 오가지 않음)
  calendar_id text not null references public.calendars(id) on delete cascade,
  day smallint not null check (day between 0 and 6),
  created_at timestamptz not null default now(),
  primary key (calendar_id, day)
);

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

create index if not exists cheers_calendar_idx on public.cheers (calendar_id, created_at);
create index if not exists donations_recent_idx on public.donations (created_at desc);
create index if not exists calendars_school_idx on public.calendars (school);

alter table public.schools   enable row level security;
alter table public.calendars enable row level security;
alter table public.donations enable row level security;
alter table public.cheers    enable row level security;

insert into public.schools (name, base) values
  ('연세대', 742), ('고려대', 739), ('서울대', 731), ('성균관대', 726), ('한양대', 720), ('중앙대', 715),
  ('경희대', 711), ('한국외대', 706), ('이화여대', 702), ('서강대', 698), ('건국대', 694), ('부산대', 690)
on conflict (name) do nothing;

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
create or replace function public.create_calendar(p_nickname text, p_school text) returns json
language plpgsql security definer set search_path = public as $$
declare
  n text := _clean(p_nickname);
  s text := _clean(p_school);
  r calendars;
begin
  if char_length(n) not between 1 and 10 then raise exception 'invalid nickname'; end if;
  if char_length(s) not between 2 and 20 then raise exception 'invalid school'; end if;
  if _bad(n) or _bad(s) then raise exception 'blocked words'; end if;
  if (select count(*) from calendars where created_at > now() - interval '1 minute') > 300 then
    raise exception 'too many requests';
  end if;
  insert into calendars (nickname, school) values (n, s) returning * into r;
  return json_build_object('id', r.id, 'token', r.token);
end $$;

create or replace function public.get_calendar(p_id text) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'id', c.id, 'nickname', c.nickname, 'school', c.school,
    'days', coalesce((select json_agg(d.day order by d.day) from donations d where d.calendar_id = c.id), '[]'::json)
  )
  from calendars c where c.id = p_id
$$;

create or replace function public.donate(p_id text, p_token text, p_day int) returns json
language plpgsql security definer set search_path = public as $$
begin
  if not _owns(p_id, p_token) then raise exception 'forbidden'; end if;
  if p_day not between 0 and 6 then raise exception 'invalid day'; end if;
  insert into donations (calendar_id, day) values (p_id, p_day) on conflict do nothing;
  return json_build_object('ok', true);
end $$;

-- 학교별 합계 = 초기 수치 + 체험 참여 수. 상위 200곳 + 내 학교를 순위와 함께 돌려줍니다.
create or replace function public.get_ranking(p_school text default null) returns json
language sql stable security definer set search_path = public as $$
  with counts as (
    select c.school, count(*)::int as n from donations d join calendars c on c.id = d.calendar_id group by c.school
  ),
  names as (select name from schools union select distinct school from calendars),
  totals as (
    select nm.name as school, coalesce(s.base, 0) + coalesce(ct.n, 0) as total
    from names nm left join schools s on s.name = nm.name left join counts ct on ct.school = nm.name
  ),
  ranked as (select school, total, row_number() over (order by total desc, school) as rank from totals)
  select coalesce(json_agg(json_build_object('school', school, 'total', total, 'rank', rank) order by rank), '[]'::json)
  from ranked where rank <= 200 or school = p_school
$$;

create or replace function public.get_feed() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'school', (select c.school from donations d join calendars c on c.id = d.calendar_id order by d.created_at desc limit 1),
    'at', (select max(created_at) from donations),
    'calendars', (select count(*) from calendars)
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
  public.create_calendar(text, text),
  public.get_calendar(text),
  public.donate(text, text, int),
  public.get_ranking(text),
  public.get_feed(),
  public.get_cheers(text),
  public.add_cheer(text, text, text, text),
  public.report_cheer(bigint),
  public.delete_cheer(text, text, bigint)
to anon, authenticated;
