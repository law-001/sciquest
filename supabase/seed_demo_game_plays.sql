-- ============================================================
-- Seed: demo plays for the Games hub "Most played" row
--
--   #1  food-chain-survival    8 players   19 plays
--   #2  matter-state-sandbox   8 players   16 plays
--   #3  quake-ready            7 players   12 plays
--                             --
--                             23 players (8 + 8 + 7)
--
-- The order holds under every admin switch: plays are 19 > 16 > 12;
-- by players the 8/8 tie falls to plays and 7 is last; every play is
-- inside the last 27 days, so "last 30 days" shows the same numbers.
-- The HOT badge lands on food-chain-survival too.
--
-- Built on the demo students from seed_demo_students.sql (run that
-- first). Students are taken in email order: #1 gets 1–8, #2 gets
-- 9–16, #3 gets 17–23, so every player is a different student. Plays
-- per player are fixed (not random) so the totals are exact; only the
-- times are random.
--
-- Real plays by real students are added on top: if any exist for
-- these games, the hub shows the combined numbers.
--
-- NOT a migration. Run manually for dev/demo only. If you run it on
-- the live project, students see these numbers: remove them before
-- real use. Supabase Dashboard -> SQL Editor -> paste -> Run
--
-- Idempotent: re-running first deletes the demo students' plays of
-- these three games, then inserts them fresh. Real students' plays
-- are never touched.
--
-- Remove everything this seeded:
--   delete from public.game_sessions
--   where game_id in ('food-chain-survival', 'matter-state-sandbox', 'quake-ready')
--     and student_id in (
--       select id from public.students
--       where email ~ '^sq-o[bp]-[0-9]{3}@sciquest\.demo$'
--     );
--   (deleting the demo students also removes them: sessions cascade)
-- ============================================================

do $$
declare
  demo uuid[];
  plan record;
  p int;
  k int;
  n_plays int;
  started timestamptz;
  dur int;
begin
  select array_agg(id order by email) into demo
  from public.students
  where email ~ '^sq-o[bp]-[0-9]{3}@sciquest\.demo$';

  if coalesce(array_length(demo, 1), 0) < 23 then
    raise exception 'Found % demo students, need 23. Run supabase/seed_demo_students.sql first.',
      coalesce(array_length(demo, 1), 0);
  end if;

  delete from public.game_sessions
  where student_id = any(demo)
    and game_id in ('food-chain-survival', 'matter-state-sandbox', 'quake-ready');

  for plan in
    select * from (values
      ('food-chain-survival',   1, 8, 19),
      ('matter-state-sandbox',  9, 8, 16),
      ('quake-ready',          17, 7, 12)
    ) as t(game_id, first_student, players, plays)
  loop
    for p in 0 .. plan.players - 1 loop
      -- Spread the plays evenly: everyone gets plays / players, and the
      -- first (plays mod players) students get one extra.
      n_plays := plan.plays / plan.players
               + case when p < plan.plays % plan.players then 1 else 0 end;
      for k in 1 .. n_plays loop
        started := now() - interval '1 hour' - random() * interval '27 days';
        dur := 180 + floor(random() * 720)::int;  -- 3 to 15 minutes
        insert into public.game_sessions (student_id, game_id, started_at, ended_at, duration_seconds)
        values (
          demo[plan.first_student + p],
          plan.game_id,
          started,
          started + make_interval(secs => dur),
          dur
        );
      end loop;
    end loop;
  end loop;
end $$;

-- What the hub will rank on (all students, demo + real).
select game_id,
       count(*)                   as plays,
       count(distinct student_id) as players
from public.game_sessions
where game_id in ('food-chain-survival', 'matter-state-sandbox', 'quake-ready')
group by game_id
order by plays desc;
