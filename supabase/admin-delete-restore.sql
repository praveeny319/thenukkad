-- Admin: delete / restore stores and users (soft delete).
-- Run in the Supabase SQL editor. Safe to re-run: it only creates what is
-- missing and replaces its own functions/policies; existing data is untouched.
-- Undo: see the commented block at the end of this file.
--
-- Model
--   * Nothing is physically removed. "Delete" stamps deleted_at; "Restore"
--     clears it. Orders, products, photos and chat history stay intact, so a
--     mistake is always recoverable.
--   * The user is the parent. Deleting a user also deletes all of their live
--     stores (marked deleted_with_user = true). Restoring the user brings back
--     exactly those stores — a store the admin deleted on its own stays
--     deleted until the admin restores it.
--   * A store cannot be restored while its owner is deleted (restore the user
--     first), so a live store never belongs to a deleted user.
--   * Every action is written to admin_actions (who, what, when).
--   * Deleted rows are hidden by RESTRICTIVE RLS policies. Restrictive
--     policies are ANDed with whatever permissive policies already exist in
--     security.sql, so this works without knowing or editing those.
--
-- Keep the admin email in sync with ADMIN_EMAIL in src/app.js.

-- ── 0. Helpers ────────────────────────────────────────────────
create or replace function public.is_nukkad_admin() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'y319praveen@gmail.com'
$$;

-- ── 1. Columns ────────────────────────────────────────────────
alter table public.stores
  add column if not exists deleted_at timestamptz,
  add column if not exists deleted_with_user boolean not null default false;

alter table public.seller_profiles
  add column if not exists deleted_at timestamptz;

create index if not exists stores_owner_email_idx on public.stores (owner_email);

-- These run as the table owner, so they see rows that RLS hides from the
-- caller. Needed inside policies (a plain subquery would itself be filtered).
create or replace function public.store_is_live(h text) returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.stores
                     where handle = h and deleted_at is not null)
$$;

create or replace function public.user_is_live(e text) returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.seller_profiles
                     where email = e and deleted_at is not null)
$$;

-- ── 2. Audit log ─────────────────────────────────────────────
create table if not exists public.admin_actions (
  id          bigint generated always as identity primary key,
  action      text not null,
  target_type text not null check (target_type in ('store', 'user')),
  target      text not null,          -- store handle or user email
  detail      jsonb,
  admin_email text not null,
  created_at  timestamptz not null default now()
);
-- 'purge' is reserved for a future permanent delete
alter table public.admin_actions drop constraint if exists admin_actions_action_check;
alter table public.admin_actions add constraint admin_actions_action_check
  check (action in ('delete', 'restore', 'purge'));
alter table public.admin_actions enable row level security;
drop policy if exists "admin reads audit" on public.admin_actions;
create policy "admin reads audit" on public.admin_actions
  for select using (public.is_nukkad_admin());
-- No insert policy: only the security-definer functions below write here.

-- ── 3. Hide deleted data (RESTRICTIVE = applied on top of existing rules) ──
drop policy if exists "hide deleted stores" on public.stores;
create policy "hide deleted stores" on public.stores as restrictive
  for all using (deleted_at is null or public.is_nukkad_admin());

drop policy if exists "deleted users cannot create stores" on public.stores;
create policy "deleted users cannot create stores" on public.stores as restrictive
  for insert with check (public.is_nukkad_admin()
                         or public.user_is_live(auth.jwt() ->> 'email'));

drop policy if exists "hide products of deleted stores" on public.products;
create policy "hide products of deleted stores" on public.products as restrictive
  for all using (public.is_nukkad_admin() or public.store_is_live(store_handle));

drop policy if exists "no orders to deleted stores" on public.orders;
create policy "no orders to deleted stores" on public.orders as restrictive
  for insert with check (public.store_is_live(store_handle));

-- ── 4. Only the admin may change the delete columns ─────────
create or replace function public.guard_store_delete_cols() returns trigger as $$
begin
  if not public.is_nukkad_admin() then
    new.deleted_at := old.deleted_at;
    new.deleted_with_user := old.deleted_with_user;
  end if;
  return new;
end $$ language plpgsql security definer set search_path = public;

drop trigger if exists guard_store_delete_cols on public.stores;
create trigger guard_store_delete_cols before update on public.stores
  for each row execute function public.guard_store_delete_cols();

create or replace function public.guard_profile_delete_col() returns trigger as $$
begin
  if not public.is_nukkad_admin() then
    new.deleted_at := old.deleted_at;
  end if;
  return new;
end $$ language plpgsql security definer set search_path = public;

drop trigger if exists guard_profile_delete_col on public.seller_profiles;
create trigger guard_profile_delete_col before update on public.seller_profiles
  for each row execute function public.guard_profile_delete_col();

-- ── 5. Block / unblock login for a deleted user ─────────────
-- Sets auth.users.banned_until, which Supabase Auth checks on login and on
-- token refresh. If this project's SQL role may not touch the auth schema,
-- it is skipped; the app still signs a deleted user out on login.
create or replace function public.set_user_banned(e text, banned boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  update auth.users
     set banned_until = case when banned then now() + interval '100 years' else null end
   where email = e;
exception when insufficient_privilege then
  raise notice 'Could not update auth.users for %: %', e, sqlerrm;
end $$;
revoke execute on function public.set_user_banned(text, boolean) from public, anon, authenticated;

-- ── 6. Admin actions (each one runs as a single transaction) ─
create or replace function public.admin_delete_store(p_handle text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_nukkad_admin() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  update stores set deleted_at = now(), deleted_with_user = false
   where handle = p_handle and deleted_at is null;
  if not found then
    raise exception 'Store "%" not found or already deleted', p_handle using errcode = 'P0002';
  end if;
  insert into admin_actions (action, target_type, target, admin_email)
  values ('delete', 'store', p_handle, auth.jwt() ->> 'email');
end $$;

create or replace function public.admin_restore_store(p_handle text) returns void
language plpgsql security definer set search_path = public as $$
declare v_owner text;
begin
  if not public.is_nukkad_admin() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  select owner_email into v_owner from stores
   where handle = p_handle and deleted_at is not null;
  if not found then
    raise exception 'Store "%" not found or not deleted', p_handle using errcode = 'P0002';
  end if;
  if v_owner is not null and not public.user_is_live(v_owner) then
    raise exception 'The owner (%) is deleted. Restore the user first.', v_owner using errcode = 'P0001';
  end if;
  update stores set deleted_at = null, deleted_with_user = false where handle = p_handle;
  insert into admin_actions (action, target_type, target, admin_email)
  values ('restore', 'store', p_handle, auth.jwt() ->> 'email');
end $$;

-- Returns how many stores were deleted along with the user.
create or replace function public.admin_delete_user(p_email text) returns integer
language plpgsql security definer set search_path = public as $$
declare v_count integer;
begin
  if not public.is_nukkad_admin() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  if lower(p_email) = lower(auth.jwt() ->> 'email') then
    raise exception 'You cannot delete your own admin account' using errcode = 'P0001';
  end if;
  update seller_profiles set deleted_at = now()
   where email = p_email and deleted_at is null;
  if not found then
    raise exception 'User "%" not found or already deleted', p_email using errcode = 'P0002';
  end if;
  update stores set deleted_at = now(), deleted_with_user = true
   where owner_email = p_email and deleted_at is null;
  get diagnostics v_count = row_count;
  perform public.set_user_banned(p_email, true);
  insert into admin_actions (action, target_type, target, detail, admin_email)
  values ('delete', 'user', p_email, jsonb_build_object('stores_deleted', v_count),
          auth.jwt() ->> 'email');
  return v_count;
end $$;

-- Returns how many stores came back with the user.
create or replace function public.admin_restore_user(p_email text) returns integer
language plpgsql security definer set search_path = public as $$
declare v_count integer;
begin
  if not public.is_nukkad_admin() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  update seller_profiles set deleted_at = null
   where email = p_email and deleted_at is not null;
  if not found then
    raise exception 'User "%" not found or not deleted', p_email using errcode = 'P0002';
  end if;
  update stores set deleted_at = null, deleted_with_user = false
   where owner_email = p_email and deleted_with_user;
  get diagnostics v_count = row_count;
  perform public.set_user_banned(p_email, false);
  insert into admin_actions (action, target_type, target, detail, admin_email)
  values ('restore', 'user', p_email, jsonb_build_object('stores_restored', v_count),
          auth.jwt() ->> 'email');
  return v_count;
end $$;

-- Functions are executable by PUBLIC by default; limit them to logged-in
-- users (each one still checks for the admin itself).
revoke execute on function public.admin_delete_store(text)  from public, anon;
revoke execute on function public.admin_restore_store(text) from public, anon;
revoke execute on function public.admin_delete_user(text)   from public, anon;
revoke execute on function public.admin_restore_user(text)  from public, anon;
grant  execute on function public.admin_delete_store(text)  to authenticated;
grant  execute on function public.admin_restore_store(text) to authenticated;
grant  execute on function public.admin_delete_user(text)   to authenticated;
grant  execute on function public.admin_restore_user(text)  to authenticated;

-- ══════════════════════════════════════════════════════════════
-- UNDO (copy everything below, remove the leading "-- ", and run).
-- Removes everything above. Deleted stores/users become visible again,
-- because the deleted_at marks are dropped with the columns.
-- ══════════════════════════════════════════════════════════════
-- update auth.users set banned_until = null
--  where email in (select email from public.seller_profiles where deleted_at is not null);
-- drop policy if exists "hide deleted stores" on public.stores;
-- drop policy if exists "deleted users cannot create stores" on public.stores;
-- drop policy if exists "hide products of deleted stores" on public.products;
-- drop policy if exists "no orders to deleted stores" on public.orders;
-- drop trigger if exists guard_store_delete_cols on public.stores;
-- drop trigger if exists guard_profile_delete_col on public.seller_profiles;
-- drop function if exists public.admin_delete_store(text), public.admin_restore_store(text),
--   public.admin_delete_user(text), public.admin_restore_user(text),
--   public.set_user_banned(text, boolean), public.guard_store_delete_cols(),
--   public.guard_profile_delete_col(), public.store_is_live(text),
--   public.user_is_live(text), public.is_nukkad_admin();
-- drop table if exists public.admin_actions;
-- drop index if exists public.stores_owner_email_idx;
-- alter table public.stores drop column if exists deleted_at, drop column if exists deleted_with_user;
-- alter table public.seller_profiles drop column if exists deleted_at;
