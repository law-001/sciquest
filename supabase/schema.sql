-- ============================================================
-- SciQuest Database Schema
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
--
-- Two-table user model:
--   students  → learners (signUp() flow)
--   staff     → teachers + admins (seeded manually with role)
-- ============================================================

create or replace function public.valid_avatar_style(value jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  sticker jsonb;
begin
  if value is null or jsonb_typeof(value) <> 'object' or octet_length(value::text) > 4096 then return false; end if;
  if not (value ? 'background' and value ? 'stickers') then return false; end if;
  if jsonb_typeof(value->'background') <> 'string' or value->>'background' not in ('original', 'sunrise', 'lagoon', 'meadow', 'peach', 'midnight') then return false; end if;
  if jsonb_typeof(value->'stickers') <> 'array' then return false; end if;
  if jsonb_array_length(value->'stickers') > 6 then return false; end if;
  for sticker in select * from jsonb_array_elements(value->'stickers') loop
    if jsonb_typeof(sticker) <> 'object' or not (sticker ?& array['id', 'stickerId', 'x', 'y', 'rotation']) then return false; end if;
    if jsonb_typeof(sticker->'id') <> 'string' or length(sticker->>'id') not between 1 and 64 then return false; end if;
    -- Retain legacy IDs so existing saved profiles remain valid.
    if jsonb_typeof(sticker->'stickerId') <> 'string' or sticker->>'stickerId' not in ('star', 'heart', 'sparkles', 'crown', 'glasses', 'flower', 'leaf', 'rocket', 'atom', 'lightning', 'music', 'rainbow', 'bow', 'bowtie', 'flowers', 'speech', 'gradcap', 'potion', 'partyhat') then return false; end if;
    if jsonb_typeof(sticker->'x') <> 'number' or jsonb_typeof(sticker->'y') <> 'number' or jsonb_typeof(sticker->'rotation') <> 'number' then return false; end if;
    if (sticker->>'x')::numeric not between 0 and 100 or (sticker->>'y')::numeric not between 0 and 100 or (sticker->>'rotation')::numeric not between -180 and 180 then return false; end if;
    if sticker ? 'width' or sticker ? 'height' then
      if not (sticker ?& array['width', 'height']) then return false; end if;
      if jsonb_typeof(sticker->'width') <> 'number' or jsonb_typeof(sticker->'height') <> 'number' then return false; end if;
      if (sticker->>'width')::numeric not between 12 and 48 or (sticker->>'height')::numeric not between 12 and 48 then return false; end if;
    else
      -- Old profiles used a single square size; the client upgrades on save.
      if not (sticker ? 'size') or jsonb_typeof(sticker->'size') <> 'number' then return false; end if;
      if (sticker->>'size')::numeric not between 20 and 38 then return false; end if;
    end if;
  end loop;
  return true;
end;
$$;

-- True for any teacher/admin. plpgsql so it can be defined before `staff`.
-- Added in migrations/20260911010000_sections_table.sql.
create or replace function public.is_staff()
returns boolean
language plpgsql
stable
security definer set search_path = public
as $$
begin
  return exists (select 1 from public.staff where id = auth.uid());
end;
$$;

-- 1. STUDENTS TABLE
create table if not exists public.students (
  id              uuid references auth.users(id) on delete cascade primary key,
  first_name      text,
  last_name       text,
  email           text,
  student_number  text unique,
  section         text,
  avatar          text,
  avatar_style    jsonb not null default '{"background":"meadow","stickers":[]}'::jsonb,
  -- True = keep me off the leaderboard (migrations/20260912020000_leaderboard_opt_out.sql).
  leaderboard_opt_out boolean not null default false,
  constraint students_avatar_style_valid check (public.valid_avatar_style(avatar_style)),
  created_at      timestamptz default now()
);

-- 2. STAFF TABLE (teachers + admins live together, distinguished by role)
create table if not exists public.staff (
  id          uuid references auth.users(id) on delete cascade primary key,
  role        text not null check (role in ('teacher', 'admin')),
  first_name  text,
  last_name   text,
  email       text,
  created_at  timestamptz default now()
);

-- 3. STUDENT PROGRESS TABLE
--    One row per (student, lesson). `completed` flips to true when the student
--    finishes the lesson. `xp_awarded` is the lesson-completion XP captured at
--    completion time (insulates totals from later config changes). Week-level
--    completion is derived client-side.
create table if not exists public.student_progress (
  id           uuid default gen_random_uuid() primary key,
  student_id   uuid references public.students(id) on delete cascade not null,
  lesson_id    text not null,
  week_id      text not null,
  completed    boolean default false,
  completed_at timestamptz,
  xp_awarded   integer default 0 not null,
  created_at   timestamptz default now(),
  unique(student_id, lesson_id)
);

-- 3b. QUIZ ATTEMPTS TABLE
--     Insert-only: one row per submission so retries are preserved.
--     `pending_grade_count` is the number of essay/short-answer questions in
--     the submission that still need teacher review.
create table if not exists public.quiz_attempts (
  id                  uuid default gen_random_uuid() primary key,
  student_id          uuid references public.students(id) on delete cascade not null,
  lesson_id           text not null,
  week_id             text not null,
  score               integer not null,
  max_score           integer not null,
  xp_awarded          integer default 0 not null,
  pending_grade_count integer default 0 not null,
  answers             jsonb,
  submitted_at        timestamptz default now()
);
create index if not exists quiz_attempts_student_lesson_idx
  on public.quiz_attempts(student_id, lesson_id);

-- 3c. STUDENT ACHIEVEMENTS TABLE
--     One row per (student, achievement). The catalog (icons, labels,
--     unlock criteria) lives in src/lib/achievements.js — this table
--     only records which keys a student has unlocked and when.
create table if not exists public.student_achievements (
  id               uuid default gen_random_uuid() primary key,
  student_id       uuid references public.students(id) on delete cascade not null,
  achievement_key  text not null,
  unlocked_at      timestamptz default now() not null,
  unique(student_id, achievement_key)
);
create index if not exists student_achievements_student_idx
  on public.student_achievements(student_id);

-- 3d. QUIZ STUDENT ACCESS TABLE
--     Per-student re-open of a quiz that is closed for the class (make-up /
--     deadline extension). `open_until` null = until the teacher removes it.
--     Added in migrations/20260910000000_quiz_student_access.sql.
create table if not exists public.quiz_student_access (
  lesson_id   text not null,
  student_id  uuid not null references public.students(id) on delete cascade,
  open_until  timestamptz,
  granted_by  uuid references public.staff(id) on delete set null default auth.uid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (lesson_id, student_id)
);

-- 3e. CURRICULUM LESSONS TABLE
--     Which week each SEED lesson belongs to, so the server never trusts the
--     week_id a client sends with a quiz attempt. Custom lessons carry week_id
--     in `lessons`, which wins. Read-only to clients.
--
--     First seeded by migrations/20260910010000_enforce_quiz_availability.sql;
--     rebuilt for the MATATAG curriculum by
--     migrations/20260912000000_recurriculum_ids.sql, which holds the current
--     33 rows (week 1 keeps lesson-1 … lesson-3; weeks 2–19 use wNN-lN;
--     weeks 10 and 20 are examination weeks with no lessons). Week 2 moved off
--     lesson-4 / lesson-5 in
--     migrations/20260921010000_week2_lesson_ids.sql.
--
--     Adding a seed lesson means adding its row in a NEW migration. A lesson id
--     missing here resolves to NULL in quiz_week_for_lesson(), which falls back
--     to the client-supplied week_id — so a missing row silently weakens the
--     quiz_attempts insert policy.
create table if not exists public.curriculum_lessons (
  lesson_id  text primary key,
  week_id    text not null
);

-- 3f. CONTACT MESSAGES TABLE
--     Sent from the public Contact page, read in the admin Messages tab.
--     Added in migrations/20260911000000_contact_messages.sql.
create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(btrim(name)) between 1 and 100),
  email       text not null check (char_length(email) between 3 and 254 and email like '%@%'),
  message     text not null check (char_length(btrim(message)) between 1 and 5000),
  user_id     uuid references auth.users(id) on delete set null,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
-- 3f. TEACHER SECTIONS TABLE
--     The sections each teacher handles (teacher portal "My Sections").
--     Publishing and per-student quiz grants are limited to these.
--     Added in migrations/20260911000000_section_publish_state.sql.
create table if not exists public.teacher_sections (
  teacher_id  uuid not null references public.staff(id) on delete cascade,
  section     text not null,
  created_at  timestamptz not null default now(),
  primary key (teacher_id, section)
);

-- 3g. SECTION PUBLISH STATE TABLE
--     A section's override of a course_publish_state scope. No row for a
--     scope = inherit the global row; no global row = built-in default.
--     Added in migrations/20260911000000_section_publish_state.sql.
create table if not exists public.section_publish_state (
  section     text not null,
  scope       text not null check (scope in (
                'lessons', 'open', 'quizzes', 'quizzes-individual', 'lessons-individual'
              )),
  item_ids    text[] not null default '{}',
  updated_at  timestamptz not null default now(),
  primary key (section, scope)
);

-- 3h. QUIZ SETTINGS TABLE
--     Per-lesson quiz configuration. A missing row means "all defaults".
--     Added in migrations/20260524000000_course_settings.sql; attempt cap and
--     answer reveal in migrations/20260525000000_quiz_attempt_settings.sql;
--     the availability window in
--     migrations/20260921000000_quiz_schedule_window.sql.
--
--     time_limit_seconds   null = no per-attempt timer.
--     max_attempts         null = unlimited (the app default is 3).
--     show_correct_answers false hides the answer key on the results screen.
--     available_from       null = no opening time.
--     available_until      null = the quiz never closes on its own.
--       Both are instants, so one window fits a class across timezones. The
--       window gates ALL attempts: a student with 3 attempts takes all three
--       inside it. is_quiz_scheduled_open() enforces it.
create table if not exists public.quiz_settings (
  lesson_id            text primary key,
  time_limit_seconds   integer check (time_limit_seconds is null or time_limit_seconds > 0),
  max_attempts         integer check (max_attempts is null or max_attempts > 0),
  show_correct_answers boolean not null default true,
  available_from       timestamptz,
  available_until      timestamptz,
  updated_at           timestamptz not null default now(),
  constraint quiz_settings_window_order_check check (
    available_from is null
    or available_until is null
    or available_until > available_from
  )
);

-- 3i. COURSE UNLOCK SETTINGS TABLE
--     Course-wide "open all" switches from the portal Settings tabs. One row
--     per scope; is_unlocked = true drops that scope's prerequisites for every
--     student. A missing row means false. Publish / hide / schedule settings
--     still apply. Added in migrations/20261205000000_course_unlock_settings.sql.
create table if not exists public.course_unlock_settings (
  scope        text primary key check (scope in ('lessons', 'quizzes', 'games')),
  is_unlocked  boolean not null default false,
  updated_at   timestamptz not null default now()
);

-- 3j. GAMES HUB SETTINGS TABLE
--     Admin switches for the Games hub "Most played" row, as one row (id is
--     always true). A missing row means all defaults; the first admin save
--     upserts it. Added in migrations/20261211000000_games_hub_most_played.sql.
--
--     rank_by_players     false = rank by total plays; true = by distinct players
--     recent_window_only  false = all time; true = last 30 days only
--     show_locked_games   true = a top game the student hasn't unlocked shows
--                         locked; false = skipped, the next game fills in
create table if not exists public.games_hub_settings (
  id                  boolean primary key default true check (id),
  rank_by_players     boolean not null default false,
  recent_window_only  boolean not null default false,
  show_locked_games   boolean not null default true,
  updated_at          timestamptz not null default now()
);

-- ============================================================
-- 4. TRIGGER: auto-create the correct row on new auth user
--    Reads role from user_metadata.role:
--      'teacher' / 'admin' → staff
--      anything else        → students
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  meta_role text := coalesce(new.raw_user_meta_data->>'role', 'student');
begin
  if meta_role in ('teacher', 'admin') then
    insert into public.staff (id, role, first_name, last_name, email)
    values (
      new.id,
      meta_role,
      new.raw_user_meta_data->>'first_name',
      new.raw_user_meta_data->>'last_name',
      new.email
    )
    on conflict (id) do nothing;
  else
    insert into public.students (id, first_name, last_name, email, student_number, section)
    values (
      new.id,
      new.raw_user_meta_data->>'first_name',
      new.raw_user_meta_data->>'last_name',
      new.email,
      new.raw_user_meta_data->>'student_number',
      new.raw_user_meta_data->>'section'
    )
    on conflict (id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- 5. ROW LEVEL SECURITY
-- ============================================================
alter table public.students             enable row level security;
alter table public.staff                enable row level security;
alter table public.student_progress     enable row level security;
alter table public.quiz_attempts        enable row level security;
alter table public.student_achievements enable row level security;

-- Students: a student reads their own row; staff read all
-- (migrations/20260911020000_student_data_access.sql). The leaderboard goes
-- through leaderboard_entries() instead.
create policy "own_or_staff_read_students"
  on public.students for select
  to authenticated
  using (id = auth.uid() or public.is_staff());

-- Students: a student can update their own row, but section, student_number
-- and email are frozen — section decides whose leaderboard they appear on
-- (migrations/20260912020000_leaderboard_opt_out.sql).
create policy "own_student_update"
  on public.students for update
  to authenticated
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and section        is not distinct from (select section        from public.students where id = auth.uid())
    and student_number is not distinct from (select student_number from public.students where id = auth.uid())
    and email          is not distinct from (select email          from public.students where id = auth.uid())
  );

-- Staff: authenticated users can read staff rows (needed to identify teachers/admins).
create policy "auth_read_staff"
  on public.staff for select
  to authenticated
  using (true);

-- Staff: a staff member can update their own row, but cannot change their role.
create policy "own_staff_update"
  on public.staff for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.staff where id = auth.uid()));

-- Progress: students manage their own; all authenticated can read.
create policy "own_progress_all"
  on public.student_progress for all
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

create policy "own_or_staff_read_progress"
  on public.student_progress for select
  to authenticated
  using (student_id = auth.uid() or public.is_staff());

-- Quiz availability, enforced server-side (migrations/20260910010000_enforce_quiz_availability.sql).
-- Mirrors isQuizLocked in src/App.jsx: open to the class, or the student holds a
-- grant that hasn't ended (+2 min grace for auto-submit). course_publish_state is
-- defined in migrations/20260524000000_course_settings.sql.
create or replace function public.quiz_week_for_lesson(p_lesson_id text)
returns text
language plpgsql
stable
security definer set search_path = public
as $$
declare
  v_week text;
begin
  select week_id into v_week from public.lessons where id = p_lesson_id;
  if v_week is null then
    select week_id into v_week from public.curriculum_lessons where lesson_id = p_lesson_id;
  end if;
  return v_week;
end;
$$;

-- Section-scoped publishing (migrations/20260911000000_section_publish_state.sql).
create or replace function public.is_staff_admin()
returns boolean
language plpgsql
stable
security definer set search_path = public
as $$
begin
  return exists (select 1 from public.staff where id = auth.uid() and role = 'admin');
end;
$$;

create or replace function public.can_manage_section(p_section text)
returns boolean
language plpgsql
stable
security definer set search_path = public
as $$
begin
  return public.is_staff_admin() or exists (
    select 1 from public.teacher_sections
    where teacher_id = auth.uid() and section = p_section
  );
end;
$$;

create or replace function public.can_manage_student(p_student_id uuid)
returns boolean
language plpgsql
stable
security definer set search_path = public
as $$
begin
  return public.is_staff_admin() or exists (
    select 1
    from public.students s
    join public.teacher_sections ts on ts.section = s.section
    where s.id = p_student_id and ts.teacher_id = auth.uid()
  );
end;
$$;

-- Section row wins; a section that never touched this scope inherits the
-- global row. Null means neither exists (caller applies the default).
create or replace function public.publish_ids_for(p_section text, p_scope text)
returns text[]
language plpgsql
stable
security definer set search_path = public
as $$
declare
  v_ids text[];
begin
  select item_ids into v_ids
  from public.section_publish_state
  where section = p_section and scope = p_scope;
  if found then
    return v_ids;
  end if;
  select week_ids into v_ids from public.course_publish_state where scope = p_scope;
  return v_ids;
end;
$$;

-- Scheduled availability window (migrations/20260921000000_quiz_schedule_window.sql).
-- No window, or now() inside it. The closing edge gets the same 2-minute grace
-- as a grant so an auto-submit fired at the bell still saves; the browser
-- applies no grace, so students see the quiz close on time.
create or replace function public.is_quiz_scheduled_open(p_lesson_id text)
returns boolean
language plpgsql
stable
security definer set search_path = public
as $$
declare
  v_from  timestamptz;
  v_until timestamptz;
begin
  select available_from, available_until
    into v_from, v_until
  from public.quiz_settings
  where lesson_id = p_lesson_id;

  if not found then
    return true;
  end if;
  if v_from is not null and now() < v_from then
    return false;
  end if;
  if v_until is not null and now() >= v_until + interval '2 minutes' then
    return false;
  end if;
  return true;
end;
$$;

create or replace function public.is_quiz_open_for(
  p_student_id uuid,
  p_lesson_id  text,
  p_week_id    text
)
returns boolean
language plpgsql
stable
security definer set search_path = public
as $$
declare
  v_week      text := coalesce(public.quiz_week_for_lesson(p_lesson_id), p_week_id);
  v_section   text;
  v_published text[];
  v_hidden    text[];
  v_closed    boolean;
begin
  select section into v_section from public.students where id = p_student_id;
  v_published := public.publish_ids_for(v_section, 'quizzes');
  v_hidden    := public.publish_ids_for(v_section, 'quizzes-individual');

  v_closed :=
       (v_published is not null and not coalesce(v_week = any(v_published), false))
    or (v_hidden is not null and coalesce(p_lesson_id = any(v_hidden), false))
    or not public.is_quiz_scheduled_open(p_lesson_id);

  if not v_closed then
    return true;
  end if;

  return exists (
    select 1 from public.quiz_student_access
    where lesson_id = p_lesson_id
      and student_id = p_student_id
      and (open_until is null or open_until + interval '2 minutes' > now())
  );
end;
$$;

-- Quiz attempts: students can insert their own, and only while the quiz is
-- open to them; all authenticated can read (teachers/admins need read access
-- for portals).
create policy "own_attempt_insert"
  on public.quiz_attempts for insert
  to authenticated
  with check (
    auth.uid() = student_id
    and public.is_quiz_open_for(auth.uid(), lesson_id, week_id)
  );

create policy "own_or_staff_read_attempts"
  on public.quiz_attempts for select
  to authenticated
  using (student_id = auth.uid() or public.is_staff());

-- Quiz attempts: staff (teachers + admins) can grade — set score,
-- xp_awarded, and clear pending_grade_count from the Teacher Portal.
create policy "staff_grade_attempts"
  on public.quiz_attempts for update
  to authenticated
  using (exists (select 1 from public.staff where id = auth.uid()))
  with check (exists (select 1 from public.staff where id = auth.uid()));

-- Achievements: students manage their own; all authenticated can read.
create policy "own_achievements_all"
  on public.student_achievements for all
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

create policy "own_or_staff_read_achievements"
  on public.student_achievements for select
  to authenticated
  using (student_id = auth.uid() or public.is_staff());

-- Curriculum lessons: reference data, readable by everyone signed in, written only by migrations.
alter table public.curriculum_lessons enable row level security;

create policy "anyone_read_curriculum_lessons"
  on public.curriculum_lessons for select
  to authenticated
  using (true);

-- Quiz student access: a student reads only their own grants; staff manage all.
alter table public.quiz_student_access enable row level security;

create policy "own_read_quiz_access"
  on public.quiz_student_access for select
  to authenticated
  using (auth.uid() = student_id);

create policy "staff_read_quiz_access"
  on public.quiz_student_access for select
  to authenticated
  using (exists (select 1 from public.staff where id = auth.uid()));

-- Only teachers of the student's section (or an admin) can grant/revoke.
create policy "section_staff_insert_quiz_access"
  on public.quiz_student_access for insert
  to authenticated
  with check (public.can_manage_student(student_id));

create policy "section_staff_update_quiz_access"
  on public.quiz_student_access for update
  to authenticated
  using      (public.can_manage_student(student_id))
  with check (public.can_manage_student(student_id));

create policy "section_staff_delete_quiz_access"
  on public.quiz_student_access for delete
  to authenticated
  using (public.can_manage_student(student_id));

-- Teacher sections: a teacher manages her own list; admins see and edit all.
-- NOTE: self-assigned — any teacher can add any section. Tighten before
-- production if an admin should assign sections instead.
alter table public.teacher_sections enable row level security;

create policy "own_read_teacher_sections"
  on public.teacher_sections for select
  to authenticated
  using (teacher_id = auth.uid() or public.is_staff_admin());

create policy "own_insert_teacher_sections"
  on public.teacher_sections for insert
  to authenticated
  with check (
    (teacher_id = auth.uid() and exists (select 1 from public.staff where id = auth.uid()))
    or public.is_staff_admin()
  );

create policy "own_delete_teacher_sections"
  on public.teacher_sections for delete
  to authenticated
  using (teacher_id = auth.uid() or public.is_staff_admin());

-- Section publish state: everyone signed in reads (students need their own
-- section's); only that section's teachers or an admin write.
-- course_publish_state (the global default) is admin-write-only; its policies
-- live in the migrations.
alter table public.section_publish_state enable row level security;

create policy "anyone_read_section_publish_state"
  on public.section_publish_state for select
  to authenticated
  using (true);

create policy "section_staff_insert_publish_state"
  on public.section_publish_state for insert
  to authenticated
  with check (public.can_manage_section(section));

create policy "section_staff_update_publish_state"
  on public.section_publish_state for update
  to authenticated
  using      (public.can_manage_section(section))
  with check (public.can_manage_section(section));

create policy "section_staff_delete_publish_state"
  on public.section_publish_state for delete
  to authenticated
  using (public.can_manage_section(section));

-- Quiz settings: everyone signed in reads (students need the timer, the
-- attempt cap and the availability window); only staff write.
alter table public.quiz_settings enable row level security;

create policy "anyone_read_quiz_settings"
  on public.quiz_settings for select
  to authenticated
  using (true);

create policy "staff_write_quiz_settings"
  on public.quiz_settings for all
  to authenticated
  using      (public.is_staff())
  with check (public.is_staff());

-- Course unlock settings: everyone signed in reads (students need them); any
-- staff member writes. TIGHTEN BEFORE PRODUCTION: a teacher's switch changes
-- access for every section, not only the ones they handle.
alter table public.course_unlock_settings enable row level security;

create policy "anyone_read_unlock_settings"
  on public.course_unlock_settings for select
  to authenticated
  using (true);

create policy "staff_write_unlock_settings"
  on public.course_unlock_settings for all
  to authenticated
  using      (public.is_staff())
  with check (public.is_staff());

-- Games hub settings: everyone signed in reads (the hub needs them); only
-- admins write.
alter table public.games_hub_settings enable row level security;

create policy "anyone_read_games_hub_settings"
  on public.games_hub_settings for select
  to authenticated
  using (true);

create policy "admin_write_games_hub_settings"
  on public.games_hub_settings for all
  to authenticated
  using      (public.is_staff_admin())
  with check (public.is_staff_admin());

-- Sections (migrations/20260911010000_sections_table.sql): signup lists them
-- before an account exists, so anon can read; staff create; admins delete.
create table if not exists public.sections (
  id               uuid primary key default gen_random_uuid(),
  name             text not null unique,
  created_by_role  text not null check (created_by_role in ('admin', 'teacher')),
  created_at       timestamptz not null default now()
);

alter table public.sections enable row level security;

create policy "sections_select"
  on public.sections for select
  to anon, authenticated
  using (true);

create policy "sections_insert"
  on public.sections for insert
  to authenticated
  with check (
    public.is_staff()
    and (created_by_role = 'teacher' or public.is_staff_admin())
  );

create policy "sections_delete"
  on public.sections for delete
  to authenticated
  using (public.is_staff_admin());

-- Leaderboard (migrations/20260911020000_student_data_access.sql): what the
-- leaderboard shows, without exposing other students' rows. Achievement XP
-- is added client-side from the keys. First name only — surnames are never
-- sent to the client (migrations/20260912000000_leaderboard_first_name_only.sql)
-- and a student only ever ranks against their own section; staff see every
-- student (migrations/20260912010000_leaderboard_section_scoped.sql). Students
-- who opted out are excluded for every viewer
-- (migrations/20260912020000_leaderboard_opt_out.sql).
create or replace function public.leaderboard_entries(p_since timestamptz default null)
returns table (
  student_id        uuid,
  first_name        text,
  avatar            text,
  avatar_style      jsonb,
  progress_xp       bigint,
  achievement_keys  text[]
)
language plpgsql
stable
security definer set search_path = public
as $$
#variable_conflict use_column
declare
  v_is_staff boolean := public.is_staff();
  v_section  text;
begin
  if not v_is_staff then
    select section into v_section from public.students where id = auth.uid();
  end if;

  return query
  with lesson_xp as (
    select sp.student_id as sid, sum(sp.xp_awarded)::bigint as xp
    from public.student_progress sp
    where sp.completed
      and (p_since is null or coalesce(sp.completed_at, sp.created_at) >= p_since)
    group by sp.student_id
  ),
  quiz_xp as (
    select qa.student_id as sid, sum(qa.xp_awarded)::bigint as xp
    from public.quiz_attempts qa
    where p_since is null or qa.submitted_at >= p_since
    group by qa.student_id
  ),
  ach as (
    select sa.student_id as sid, array_agg(sa.achievement_key) as keys
    from public.student_achievements sa
    where p_since is null or sa.unlocked_at >= p_since
    group by sa.student_id
  )
  select
    s.id,
    s.first_name,
    s.avatar,
    s.avatar_style,
    coalesce(l.xp, 0) + coalesce(q.xp, 0),
    coalesce(a.keys, '{}'::text[])
  from public.students s
  left join lesson_xp l on l.sid = s.id
  left join quiz_xp   q on q.sid = s.id
  left join ach       a on a.sid = s.id
  where (l.sid is not null or q.sid is not null or a.sid is not null)
    and not s.leaderboard_opt_out
    and (v_is_staff or s.section is not distinct from v_section);
end;
$$;

revoke execute on function public.leaderboard_entries(timestamptz) from public, anon;
grant execute on function public.leaderboard_entries(timestamptz) to authenticated;

-- Games hub "Most played" counts: plays and distinct players per game, all
-- time and last 30 days. Counts only, so no student id leaves the database.
-- game_sessions itself (and its game_sessions_game_id_started_at_idx index)
-- comes from migrations/20260515000000_games_platform.sql and
-- 20261211000100_game_sessions_game_idx.sql. The 30-day interval must match
-- RECENT_WINDOW_DAYS in src/lib/games/most-played.js.
-- Added in migrations/20261211000000_games_hub_most_played.sql.
create or replace function public.game_play_stats()
returns table (
  game_id         text,
  plays           bigint,
  players         bigint,
  recent_plays    bigint,
  recent_players  bigint
)
language plpgsql
stable
security definer set search_path = public
as $$
#variable_conflict use_column
begin
  return query
  select
    gs.game_id,
    count(*),
    count(distinct gs.student_id),
    count(*) filter (where gs.started_at >= now() - interval '30 days'),
    count(distinct gs.student_id) filter (where gs.started_at >= now() - interval '30 days')
  from public.game_sessions gs
  where gs.student_id is not null
  group by gs.game_id;
end;
$$;

revoke execute on function public.game_play_stats() from public, anon;
grant execute on function public.game_play_stats() to authenticated;

-- Teacher portal roster "remove": only for students in a section the caller
-- handles (students' own-row update policy can't allow it).
create or replace function public.remove_student_from_section(p_student_id uuid)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  if not public.can_manage_student(p_student_id) then
    raise exception 'You can only remove students from sections you handle'
      using errcode = '42501';
  end if;
  update public.students set section = null where id = p_student_id;
end;
$$;

revoke execute on function public.remove_student_from_section(uuid) from public, anon;
grant execute on function public.remove_student_from_section(uuid) to authenticated;

-- Contact messages: anyone may send (unread, own user_id or none); only admins read/manage.
-- TIGHTEN BEFORE PRODUCTION: anonymous insert has no rate limit.
alter table public.contact_messages enable row level security;

create policy "anyone_insert_contact_message"
  on public.contact_messages for insert
  to anon, authenticated
  with check (
    is_read = false
    and (user_id is null or user_id = auth.uid())
  );

create policy "admin_all_contact_messages"
  on public.contact_messages for all
  to authenticated
  using      (exists (select 1 from public.staff where id = auth.uid() and role = 'admin'))
  with check (exists (select 1 from public.staff where id = auth.uid() and role = 'admin'));

-- Live Quest (migrations/20261024000000_live_quest.sql): teacher-hosted live
-- quiz rooms. Answers live only in host-readable live_room_questions; players,
-- answers and scores are written by the RPCs below, never directly.
-- TIGHTEN BEFORE PRODUCTION: any staff can host; any student with a code can join.
create table if not exists public.live_rooms (
  id                    uuid primary key default gen_random_uuid(),
  code                  text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  host_id               uuid not null references public.staff(id) on delete cascade,
  lesson_ids            text[] not null default '{}',
  set_ids               uuid[] not null default '{}',
  seconds_per_question  int not null default 20 check (seconds_per_question between 5 and 120),
  status                text not null default 'lobby'
                          check (status in ('lobby', 'question', 'reveal', 'ended')),
  question_count        int not null default 0,
  current_index         int not null default -1,
  current_question      jsonb,
  current_answer        jsonb,
  question_started_at   timestamptz,
  created_at            timestamptz not null default now()
);

create index if not exists live_rooms_host_idx on public.live_rooms (host_id, status);

create table if not exists public.live_room_questions (
  room_id   uuid not null references public.live_rooms(id) on delete cascade,
  idx       int not null,
  question  jsonb not null,
  primary key (room_id, idx)
);

create table if not exists public.live_room_players (
  room_id       uuid not null references public.live_rooms(id) on delete cascade,
  student_id    uuid not null references public.students(id) on delete cascade,
  display_name  text not null,
  score         int not null default 0,
  joined_at     timestamptz not null default now(),
  primary key (room_id, student_id)
);

create table if not exists public.live_room_answers (
  room_id         uuid not null,
  student_id      uuid not null,
  question_index  int not null,
  answer          jsonb not null,
  is_correct      boolean not null,
  points          int not null default 0,
  answered_at     timestamptz not null default now(),
  primary key (room_id, student_id, question_index),
  foreign key (room_id, student_id)
    references public.live_room_players(room_id, student_id) on delete cascade
);

-- plpgsql (not sql) so creation doesn't validate table references — keeps
-- the schema.sql snapshot runnable in any order. Security definer so the
-- policies below can look across tables without recursing into RLS.
create or replace function public.is_live_host(p_room_id uuid)
returns boolean
language plpgsql
stable
security definer set search_path = public
as $
begin
  return exists (
    select 1 from public.live_rooms where id = p_room_id and host_id = auth.uid()
  );
end;
$;

create or replace function public.is_live_player(p_room_id uuid)
returns boolean
language plpgsql
stable
security definer set search_path = public
as $
begin
  return exists (
    select 1 from public.live_room_players
    where room_id = p_room_id and student_id = auth.uid()
  );
end;
$;

alter table public.live_rooms          enable row level security;
alter table public.live_room_questions enable row level security;
alter table public.live_room_players   enable row level security;
alter table public.live_room_answers   enable row level security;

drop policy if exists "live_rooms_select" on public.live_rooms;
create policy "live_rooms_select"
  on public.live_rooms for select
  to authenticated
  using (host_id = auth.uid() or public.is_live_player(id));

drop policy if exists "live_rooms_insert" on public.live_rooms;
create policy "live_rooms_insert"
  on public.live_rooms for insert
  to authenticated
  with check (host_id = auth.uid() and public.is_staff() and status = 'lobby');

drop policy if exists "live_rooms_update" on public.live_rooms;
create policy "live_rooms_update"
  on public.live_rooms for update
  to authenticated
  using (host_id = auth.uid())
  with check (host_id = auth.uid());

drop policy if exists "live_rooms_delete" on public.live_rooms;
create policy "live_rooms_delete"
  on public.live_rooms for delete
  to authenticated
  using (host_id = auth.uid());

drop policy if exists "live_room_questions_host" on public.live_room_questions;
create policy "live_room_questions_host"
  on public.live_room_questions for all
  to authenticated
  using (public.is_live_host(room_id))
  with check (public.is_live_host(room_id));

drop policy if exists "live_room_players_select" on public.live_room_players;
create policy "live_room_players_select"
  on public.live_room_players for select
  to authenticated
  using (public.is_live_host(room_id) or public.is_live_player(room_id));

drop policy if exists "live_room_answers_select" on public.live_room_answers;
create policy "live_room_answers_select"
  on public.live_room_answers for select
  to authenticated
  using (student_id = auth.uid() or public.is_live_host(room_id));

-- Join by code. The name comes from the student's own row, so nobody can
-- join under someone else's name. Re-joining the same room is a no-op.
create or replace function public.join_live_room(p_code text)
returns uuid
language plpgsql
security definer set search_path = public
as $
declare
  v_name text;
  v_room uuid;
begin
  select first_name into v_name from public.students where id = auth.uid();
  if not found then
    raise exception 'Only students can join a Live Quest' using errcode = '42501';
  end if;

  select id into v_room
  from public.live_rooms
  where code = upper(btrim(p_code)) and status <> 'ended';
  if v_room is null then
    raise exception 'No open Live Quest uses that code' using errcode = 'P0002';
  end if;

  insert into public.live_room_players (room_id, student_id, display_name)
  values (v_room, auth.uid(), coalesce(nullif(btrim(v_name), ''), 'Student'))
  on conflict do nothing;

  return v_room;
end;
$;

-- Opens question p_index. The clock starts on the server, the per-question
-- timer is resolved here so every screen counts down from the same number,
-- and every answer key is stripped before it reaches students.
create or replace function public.start_live_question(p_room_id uuid, p_index int)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  v_question jsonb;
  v_seconds  int;
begin
  if not public.is_live_host(p_room_id) then
    raise exception 'Only the host can run this room' using errcode = '42501';
  end if;

  select q.question, coalesce((q.question ->> 'seconds')::int, r.seconds_per_question)
  into v_question, v_seconds
  from public.live_room_questions q
  join public.live_rooms r on r.id = q.room_id
  where q.room_id = p_room_id and q.idx = p_index;
  if v_question is null then
    raise exception 'No question at that position' using errcode = 'P0002';
  end if;

  update public.live_rooms
  set status = 'question',
      current_index = p_index,
      current_question = (v_question - 'correctAnswer' - 'correctAnswers' - 'explanation')
                         || jsonb_build_object('seconds', v_seconds),
      current_answer = null,
      question_started_at = now()
  where id = p_room_id;
end;
$$;

create or replace function public.reveal_live_question(p_room_id uuid)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  if not public.is_live_host(p_room_id) then
    raise exception 'Only the host can run this room' using errcode = '42501';
  end if;

  update public.live_rooms r
  set status = 'reveal',
      current_answer = jsonb_build_object(
        'correctAnswer',  q.question -> 'correctAnswer',
        'correctAnswers', coalesce(
                            q.question -> 'correctAnswers',
                            jsonb_build_array(q.question -> 'correctAnswer')
                          ),
        'explanation',    q.question -> 'explanation'
      )
  from public.live_room_questions q
  where r.id = p_room_id
    and r.status = 'question'
    and q.room_id = r.id
    and q.idx = r.current_index;
end;
$$;

-- Scoring: 1000 for an instant correct answer, sliding to 500 at the buzzer), times
-- the question's points setting: double = x2, none = 0 but still marked right.
create or replace function public.submit_live_answer(
  p_room_id uuid,
  p_index int,
  p_answer jsonb
)
returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  v_room       public.live_rooms;
  v_question   jsonb;
  v_seconds    int;
  v_elapsed    numeric;
  v_correct    jsonb;
  v_multiplier int;
  v_is_right   boolean;
  v_points     int;
begin
  select * into v_room from public.live_rooms where id = p_room_id;
  if v_room.id is null or v_room.status <> 'question' or v_room.current_index <> p_index then
    raise exception 'This question is closed' using errcode = 'P0001';
  end if;
  if not public.is_live_player(p_room_id) then
    raise exception 'Join the room first' using errcode = '42501';
  end if;

  select question into v_question
  from public.live_room_questions
  where room_id = p_room_id and idx = p_index;

  v_seconds := coalesce((v_question ->> 'seconds')::int, v_room.seconds_per_question);
  v_elapsed := extract(epoch from now() - v_room.question_started_at);
  if v_elapsed > v_seconds + 2 then
    raise exception 'Time is up' using errcode = 'P0001';
  end if;

  v_correct := coalesce(
    v_question -> 'correctAnswers',
    jsonb_build_array(v_question -> 'correctAnswer')
  );
  v_multiplier := case v_question ->> 'points'
    when 'double' then 2
    when 'none' then 0
    else 1
  end;

  v_is_right := v_correct @> jsonb_build_array(p_answer);
  v_points := case
    when v_is_right then
      round(v_multiplier * 1000 * (1 - least(v_elapsed / v_seconds, 1) / 2))::int
    else 0
  end;

  insert into public.live_room_answers
    (room_id, student_id, question_index, answer, is_correct, points)
  values (p_room_id, auth.uid(), p_index, p_answer, v_is_right, v_points)
  on conflict do nothing;
  if not found then
    raise exception 'You already answered this one' using errcode = 'P0001';
  end if;

  update public.live_room_players
  set score = score + v_points
  where room_id = p_room_id and student_id = auth.uid();

  return jsonb_build_object('isCorrect', v_is_right, 'points', v_points);
end;
$$;

revoke execute on function public.join_live_room(text) from public, anon;
revoke execute on function public.start_live_question(uuid, int) from public, anon;
revoke execute on function public.reveal_live_question(uuid) from public, anon;
revoke execute on function public.submit_live_answer(uuid, int, jsonb) from public, anon;
grant execute on function public.join_live_room(text) to authenticated;
grant execute on function public.start_live_question(uuid, int) to authenticated;
grant execute on function public.reveal_live_question(uuid) to authenticated;
grant execute on function public.submit_live_answer(uuid, int, jsonb) to authenticated;

-- Live Quest question sets (migrations/20261025000000_live_quest_sets.sql):
-- teacher-written questions, private to their author. `questions` is the
-- whole ordered list as a JSON array.
create table if not exists public.live_quest_sets (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.staff(id) on delete cascade,
  title       text not null default 'Untitled set'
                check (char_length(title) between 1 and 120),
  questions   jsonb not null default '[]'::jsonb
                check (jsonb_typeof(questions) = 'array'),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists live_quest_sets_owner_idx
  on public.live_quest_sets (owner_id, updated_at desc);

-- Same body as 20260906000000_lesson_interactives_and_materials.sql; repeated
-- so this file runs on its own.
create or replace function public.bump_updated_at() returns trigger as $$
begin new.updated_at = now(); return new; end $$ language plpgsql;

drop trigger if exists live_quest_sets_updated_at on public.live_quest_sets;
create trigger live_quest_sets_updated_at before update on public.live_quest_sets
  for each row execute function public.bump_updated_at();

alter table public.live_quest_sets enable row level security;

drop policy if exists "live_quest_sets_owner" on public.live_quest_sets;
create policy "live_quest_sets_owner"
  on public.live_quest_sets for all
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid() and public.is_staff());

-- ============================================================
-- 7. READABLE VIEWS
--    Browse in the Table Editor without joining. `security_invoker = on`
--    keeps RLS on the underlying tables in effect.
-- ============================================================
create or replace view public.student_progress_view
  with (security_invoker = on) as
  select
    sp.id,
    s.first_name,
    s.last_name,
    s.email,
    sp.student_id,
    sp.week_id,
    sp.lesson_id,
    sp.completed,
    sp.completed_at,
    sp.xp_awarded,
    sp.created_at
  from public.student_progress sp
  join public.students s on s.id = sp.student_id;

create or replace view public.quiz_attempts_view
  with (security_invoker = on) as
  select
    qa.id,
    s.first_name,
    s.last_name,
    s.email,
    qa.student_id,
    qa.week_id,
    qa.lesson_id,
    qa.score,
    qa.max_score,
    qa.xp_awarded,
    qa.pending_grade_count,
    qa.submitted_at
  from public.quiz_attempts qa
  join public.students s on s.id = qa.student_id;

create or replace view public.student_achievements_view
  with (security_invoker = on) as
  select
    sa.id,
    s.first_name,
    s.last_name,
    s.email,
    sa.student_id,
    sa.achievement_key,
    sa.unlocked_at
  from public.student_achievements sa
  join public.students s on s.id = sa.student_id;

-- ============================================================
-- 6. SEED ADMIN & TEACHER ACCOUNTS
--
-- Step 1: In Supabase Dashboard → Authentication → Users → Add User
--   Create: admin@gmail.com   password: admin123
--   Create: teacher@gmail.com password: teacher123
--
-- Step 2: The trigger inserts these as students by default (no role
--   in user_metadata). Move them into staff with the right role:
-- ============================================================
do $$
declare
  admin_id uuid;
  teacher_id uuid;
begin
  select id into admin_id   from auth.users where email = 'admin@gmail.com';
  select id into teacher_id from auth.users where email = 'teacher@gmail.com';

  if admin_id is not null then
    delete from public.students where id = admin_id;
    insert into public.staff (id, role, email) values (admin_id, 'admin', 'admin@gmail.com')
      on conflict (id) do update set role = 'admin';
  end if;

  if teacher_id is not null then
    delete from public.students where id = teacher_id;
    insert into public.staff (id, role, email) values (teacher_id, 'teacher', 'teacher@gmail.com')
      on conflict (id) do update set role = 'teacher';
  end if;
end $$;
