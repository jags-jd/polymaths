-- Profile settings: the 30-day IGN rule and the photo option. Run with: pnpm db:test
begin;
create extension if not exists pgtap with schema extensions;

select plan(9);

insert into auth.users (id, email)
values
  ('11111111-1111-1111-1111-111111111111', 'alice@example.test'),
  ('22222222-2222-2222-2222-222222222222', 'bob@example.test');

insert into public.profiles (id, display_name, ign)
values
  ('11111111-1111-1111-1111-111111111111', 'Alice', 'alice_plays'),
  -- Bob changed his IGN 31 days ago, so he may change it again.
  ('22222222-2222-2222-2222-222222222222', 'Bob', 'bob_plays');
update public.profiles set ign_changed_at = now() - interval '31 days'
  where id = '22222222-2222-2222-2222-222222222222';

-- Act as Alice.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);

select is(
  (select ign_changed_at from public.profiles where id = '11111111-1111-1111-1111-111111111111'),
  null,
  'a new profile has never changed its IGN'
);

select lives_ok(
  $$ update public.profiles set display_name = 'Alice B', bio = 'Hi', use_initials = true
     where id = '11111111-1111-1111-1111-111111111111' $$,
  'a user can change their name, bio and photo option'
);

select is(
  (select ign_changed_at from public.profiles where id = '11111111-1111-1111-1111-111111111111'),
  null,
  'other changes leave the IGN clock alone'
);

select lives_ok(
  $$ update public.profiles set ign = 'alice_new' where id = '11111111-1111-1111-1111-111111111111' $$,
  'the first IGN change is allowed'
);

select is(
  (select ign_changed_at from public.profiles where id = '11111111-1111-1111-1111-111111111111'),
  now(),
  'an IGN change records when it happened'
);

select throws_ok(
  $$ update public.profiles set ign = 'ALICE_NEW' where id = '11111111-1111-1111-1111-111111111111' $$,
  'PM429',
  'You can change your IGN once every 30 days.',
  'a second change within 30 days is refused, even in capitals only'
);

select throws_ok(
  $$ update public.profiles set ign_changed_at = null where id = '11111111-1111-1111-1111-111111111111' $$,
  '42501',
  null,
  'a user cannot reset the IGN clock'
);

-- Act as Bob, whose last change was 31 days ago.
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', true);

select lives_ok(
  $$ update public.profiles set ign = 'Bob_Plays' where id = '22222222-2222-2222-2222-222222222222' $$,
  'after 30 days the IGN can change again'
);

-- The old IGN is free at once: a new player can take it.
reset role;
insert into auth.users (id, email)
values ('33333333-3333-3333-3333-333333333333', 'carol@example.test');
select lives_ok(
  $$ insert into public.profiles (id, display_name, ign)
     values ('33333333-3333-3333-3333-333333333333', 'Carol', 'alice_plays') $$,
  'an old IGN is free for anyone at once'
);

select * from finish();
rollback;
