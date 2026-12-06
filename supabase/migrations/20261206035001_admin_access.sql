-- ============================================================
-- 1. Who is an admin. Rows are added by hand (SQL Editor), never via the API.
-- ============================================================
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
revoke all on table public.admins from anon, authenticated;
-- No grants and no policies: the table is invisible through the API.

-- ============================================================
-- 2. is_admin(): used inside RLS policies.
-- security definer = runs with the owner's rights, so it can read `admins`
-- even though `authenticated` cannot. It only ever answers about the caller.
-- ============================================================
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ============================================================
-- 3. Layer 1 — column-level GRANT: what an admin may change.
-- id, code, created_at, updated_at, sold_at are NOT listed:
-- nobody can change them through the API (triggers still maintain the last two).
-- deleted_at is granted now for soft delete on Day 23.
-- ============================================================
grant update (
  slug, title, description, category_id, condition, quantity, unit,
  price_per_unit, location_area, status, deleted_at
) on table public.items to authenticated;

-- ============================================================
-- 4. Layer 2 — RLS: only rows an admin touches, and only admins.
-- (select ...) lets Postgres evaluate is_admin() once per query, not per row.
-- ============================================================
create policy "Admins can update items"
  on public.items
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));