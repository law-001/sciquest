-- ============================================================
-- Migration: course-wide "open all" switches
--
-- One row per scope, flipped from the Settings tab of the teacher
-- and admin portals. is_unlocked = true drops that scope's
-- prerequisites for every student:
--   lessons  every week and lesson opens without the quiz / week
--            before it being finished
--   quizzes  a lesson's quiz opens without its signature
--            interactive being finished
--   games    every game opens without its related lesson being
--            finished
-- A missing row means false, so the course behaves exactly as
-- before until someone flips a switch.
--
-- Publish / hide / schedule settings are separate and still apply.
-- The prerequisites are enforced client-side only (no server policy
-- checks them), so nothing server-side reads this table.
--
-- RLS: anyone signed in reads (students need it); any staff member
-- writes. TIGHTEN BEFORE PRODUCTION: a teacher's switch changes
-- access for every section, not only the ones they handle.
--
-- Idempotent: safe to re-run.
--
-- Rollback:
--   alter publication supabase_realtime drop table public.course_unlock_settings;
--   drop table if exists public.course_unlock_settings;
-- ============================================================

begin;

create table if not exists public.course_unlock_settings (
  scope        text primary key check (scope in ('lessons', 'quizzes', 'games')),
  is_unlocked  boolean not null default false,
  updated_at   timestamptz not null default now()
);

alter table public.course_unlock_settings enable row level security;

drop policy if exists "anyone_read_unlock_settings" on public.course_unlock_settings;
create policy "anyone_read_unlock_settings"
  on public.course_unlock_settings for select
  to authenticated
  using (true);

drop policy if exists "staff_write_unlock_settings" on public.course_unlock_settings;
create policy "staff_write_unlock_settings"
  on public.course_unlock_settings for all
  to authenticated
  using      (public.is_staff())
  with check (public.is_staff());

-- Realtime publication: a flip reaches every open student page at once.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      execute 'alter publication supabase_realtime add table public.course_unlock_settings';
    exception when duplicate_object then null;
    end;
  end if;
end$$;

commit;
