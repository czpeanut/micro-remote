-- 酷丁狐遊戲工坊：學生作品存檔（Supabase 版）
-- 和 student-app（codexstudy.com）共用同一個 Supabase 專案，但只新增 arcade_ 開頭的表和函式，
-- 不碰 student-app／parent-app 的任何資料表。
-- 安裝：Supabase → SQL Editor → 貼上整份 → Run。可以重複執行。
--
-- 安全設計：
--   * arcade_works 開 RLS、沒有 policy，並收回 anon/authenticated 的權限：網頁不能直接讀表。
--   * 網頁只能呼叫兩個函式 arcade_login / arcade_save（security definer），用 學號＋4 位數密碼 驗證。
--   * 密碼用 bcrypt 存；同一個學號連錯 8 次鎖 10 分鐘（4 位數密碼才不會被猜出來）。
--   * 每個學生一列、各自更新，沒有全域鎖：全班同時存檔也不用排隊。

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.arcade_works (
  course       text        not null,
  sid          text        not null,
  name         text        not null default '',
  pw_hash      text        not null,           -- bcrypt；從試算表搬來的舊帳號是 'sha256$鹽$雜湊'，登入成功後自動換成 bcrypt
  data         text        not null default '',
  fails        int         not null default 0,
  locked_until timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  primary key (course, sid)
);
alter table public.arcade_works enable row level security;
revoke all on public.arcade_works from anon, authenticated;

-- 驗證輸入；回傳錯誤訊息，沒問題回 null
create or replace function public.arcade_check_(p_course text, p_sid text, p_pw text)
returns text language sql immutable as $$
  select case
    when p_course is null or p_course !~ '^[a-z][a-z0-9_-]{1,19}$' then '沒有這個課程'
    when p_sid is null or length(btrim(p_sid)) = 0 then '請輸入學號'
    when length(btrim(p_sid)) > 30 then '學號太長了'
    when p_pw is null or p_pw !~ '^\d{4}$' then '密碼是 4 位數字'
  end
$$;

-- 比對密碼（支援舊試算表的 sha256 格式）
create or replace function public.arcade_pw_ok_(p_hash text, p_pw text)
returns boolean language plpgsql
set search_path = public, extensions as $$
declare parts text[];
begin
  if p_hash like 'sha256$%' then
    parts := string_to_array(p_hash, '$');
    return encode(digest(parts[2] || '|' || p_pw, 'sha256'), 'hex') = parts[3];
  end if;
  return crypt(p_pw, p_hash) = p_hash;
end $$;

-- 讀到一列並驗證密碼；失敗時記錄次數。回傳 null＝通過，否則是錯誤 jsonb
create or replace function public.arcade_auth_(r public.arcade_works, p_pw text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
begin
  if r.locked_until is not null and r.locked_until > now() then
    return jsonb_build_object('ok', false, 'err', '密碼錯太多次，請 10 分鐘後再試，或請老師幫忙');
  end if;
  if not public.arcade_pw_ok_(r.pw_hash, p_pw) then
    update public.arcade_works
       set fails = case when fails + 1 >= 8 then 0 else fails + 1 end,
           locked_until = case when fails + 1 >= 8 then now() + interval '10 minutes' else locked_until end
     where course = r.course and sid = r.sid;
    return jsonb_build_object('ok', false, 'err', '密碼不對');
  end if;
  update public.arcade_works
     set fails = 0, locked_until = null,
         pw_hash = case when pw_hash like 'sha256$%' then crypt(p_pw, gen_salt('bf', 8)) else pw_hash end
   where course = r.course and sid = r.sid and (fails <> 0 or locked_until is not null or pw_hash like 'sha256$%');
  return null;
end $$;

create or replace function public.arcade_login(p_course text, p_sid text, p_pw text, p_create boolean default false, p_name text default '')
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare e text; r public.arcade_works; bad jsonb; s text := btrim(p_sid);
begin
  e := public.arcade_check_(p_course, p_sid, p_pw);
  if e is not null then return jsonb_build_object('ok', false, 'err', e); end if;
  select * into r from public.arcade_works where course = p_course and sid = s;
  if not found then
    if not coalesce(p_create, false) then return jsonb_build_object('ok', true, 'exists', false); end if;
    insert into public.arcade_works (course, sid, name, pw_hash)
    values (p_course, s, left(btrim(coalesce(p_name, '')), 20), crypt(p_pw, gen_salt('bf', 8)))
    on conflict (course, sid) do nothing;
    if not found then return jsonb_build_object('ok', false, 'err', '這個學號剛剛被建立了，請重新登入'); end if;
    return jsonb_build_object('ok', true, 'exists', true, 'created', true, 'data', '');
  end if;
  bad := public.arcade_auth_(r, p_pw);
  if bad is not null then return bad; end if;
  return jsonb_build_object('ok', true, 'exists', true, 'name', r.name, 'data', r.data);
end $$;

create or replace function public.arcade_save(p_course text, p_sid text, p_pw text, p_data text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare e text; r public.arcade_works; bad jsonb; s text := btrim(p_sid);
begin
  e := public.arcade_check_(p_course, p_sid, p_pw);
  if e is not null then return jsonb_build_object('ok', false, 'err', e); end if;
  if length(coalesce(p_data, '')) > 900000 then return jsonb_build_object('ok', false, 'err', '作品太大了'); end if;
  select * into r from public.arcade_works where course = p_course and sid = s;
  if not found then return jsonb_build_object('ok', false, 'err', '找不到這個學號，請重新登入'); end if;
  bad := public.arcade_auth_(r, p_pw);
  if bad is not null then return bad; end if;
  update public.arcade_works set data = coalesce(p_data, ''), updated_at = now() where course = p_course and sid = s;
  return jsonb_build_object('ok', true, 'saved', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'));
end $$;

-- 只開放兩個入口給網頁（anon 金鑰）
revoke all on function public.arcade_check_(text, text, text) from public, anon, authenticated;
revoke all on function public.arcade_pw_ok_(text, text) from public, anon, authenticated;
revoke all on function public.arcade_auth_(public.arcade_works, text) from public, anon, authenticated;
revoke all on function public.arcade_login(text, text, text, boolean, text) from public;
revoke all on function public.arcade_save(text, text, text, text) from public;
grant execute on function public.arcade_login(text, text, text, boolean, text) to anon, authenticated;
grant execute on function public.arcade_save(text, text, text, text) to anon, authenticated;
