-- ============================================================
-- Seed: teacher account  isbenigla@fatima.edu.ph / 123456
--
-- NOT a migration. Run manually:
--   Supabase Dashboard -> SQL Editor -> paste -> Run
--
-- Idempotent: an existing account is left as-is (password not reset);
-- only the staff row and section links are filled in if missing.
--
-- Email is stored lowercase because GoTrue lowercases the email typed
-- at sign-in, so a mixed-case row would never match.
--
-- Change the password after first login (Profile), or here before running.
--
-- Remove:
--   delete from auth.users where email = 'isbenigla@fatima.edu.ph';
--   (staff / teacher_sections cascade)
-- ============================================================

do $$
declare
  em  text := 'isbenigla@fatima.edu.ph';
  uid uuid;
begin
  select id into uid from auth.users where email = em;

  if uid is null then
    uid := gen_random_uuid();

    -- Empty-string tokens, not NULL: GoTrue can't scan NULLs (see seed_test_user.sql).
    insert into auth.users (
      instance_id, id, aud, role, email,
      encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data,
      confirmation_token, recovery_token,
      email_change, email_change_token_new, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token,
      created_at, updated_at
    ) values (
      '00000000-0000-0000-0000-000000000000',
      uid, 'authenticated', 'authenticated', em,
      crypt('123456', gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('first_name', 'I.S.', 'last_name', 'Benigla', 'role', 'teacher'),
      '', '', '', '', '', '', '', '',
      now(), now()
    );

    insert into auth.identities (
      provider_id, user_id, identity_data, provider,
      last_sign_in_at, created_at, updated_at
    ) values (
      uid::text, uid,
      jsonb_build_object('sub', uid::text, 'email', em, 'email_verified', true),
      'email', now(), now(), now()
    );
  end if;

  -- on_auth_user_created normally creates this; be safe if the trigger is missing.
  insert into public.staff (id, role, first_name, last_name, email)
  values (uid, 'teacher', 'I.S.', 'Benigla', em)
  on conflict (id) do nothing;

  -- My Sections: the two Grade 7 sections the demo students are in.
  insert into public.teacher_sections (teacher_id, section)
  values (uid, '7 - Obedience'), (uid, '7 - Optimistic')
  on conflict do nothing;

  -- "Joined" in the admin tables reads staff.created_at: copy a random real
  -- (non-demo) student's join time. Skipped once it already matches one,
  -- so a re-run doesn't move it.
  update public.staff set created_at = coalesce((
    select created_at from public.students
    where email !~ '@sciquest\.demo$' and created_at is not null
    order by random() limit 1
  ), created_at)
  where id = uid and created_at not in (
    select created_at from public.students
    where email !~ '@sciquest\.demo$' and created_at is not null
  );
  update auth.users u set created_at = st.created_at
  from public.staff st where st.id = uid and u.id = uid;
end $$;
