-- Showcase: RLS, limits and replace_showcase(). Run with: pnpm db:test
begin;
create extension if not exists pgtap with schema extensions;

select plan(13);

insert into auth.users (id, email)
values
  ('11111111-1111-1111-1111-111111111111', 'alice@example.test'),
  ('22222222-2222-2222-2222-222222222222', 'bob@example.test');
insert into public.profiles (id, display_name, ign)
values
  ('11111111-1111-1111-1111-111111111111', 'Alice', 'alice_plays'),
  ('22222222-2222-2222-2222-222222222222', 'Bob', 'bob_plays');
insert into public.showcase (user_id, achievement_id, position, featured)
values ('22222222-2222-2222-2222-222222222222', 'smw-ach-all-exits', 1, true);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);

select lives_ok(
  $$ select public.replace_showcase('[{"achievement_id":"er-ach-malenia","featured":true},{"achievement_id":"smw-ach-all-exits"}]') $$,
  'a user can save their showcase'
);

select results_eq(
  $$ select achievement_id, position::int, featured from public.showcase
     where user_id = '11111111-1111-1111-1111-111111111111' order by position $$,
  $$ values ('er-ach-malenia', 1, true), ('smw-ach-all-exits', 2, false) $$,
  'positions follow the list order; featured defaults to false'
);

select lives_ok(
  $$ select public.replace_showcase('[{"achievement_id":"sb-ach-story"}]') $$,
  'saving again replaces the whole list'
);

select is(
  (select count(*)::int from public.showcase where user_id = '11111111-1111-1111-1111-111111111111'),
  1,
  'the old rows are gone'
);

select throws_ok(
  $$ select public.replace_showcase('[{"achievement_id":"a-1"},{"achievement_id":"a-2"},{"achievement_id":"a-3"},{"achievement_id":"a-4"},{"achievement_id":"a-5","featured":true}]') $$,
  '23514',
  null,
  'at most 4 featured: featured ones must be in the first four places'
);

select throws_ok(
  $$ select public.replace_showcase('[{"achievement_id":"a-1"},{"achievement_id":"a-2"},{"achievement_id":"a-3"},{"achievement_id":"a-4"},{"achievement_id":"a-5"},{"achievement_id":"a-6"},{"achievement_id":"a-7"},{"achievement_id":"a-8"},{"achievement_id":"a-9"},{"achievement_id":"a-10"},{"achievement_id":"a-11"},{"achievement_id":"a-12"},{"achievement_id":"a-13"},{"achievement_id":"a-14"},{"achievement_id":"a-15"},{"achievement_id":"a-16"},{"achievement_id":"a-17"},{"achievement_id":"a-18"},{"achievement_id":"a-19"},{"achievement_id":"a-20"},{"achievement_id":"a-21"},{"achievement_id":"a-22"},{"achievement_id":"a-23"},{"achievement_id":"a-24"},{"achievement_id":"a-25"},{"achievement_id":"a-26"},{"achievement_id":"a-27"},{"achievement_id":"a-28"},{"achievement_id":"a-29"},{"achievement_id":"a-30"},{"achievement_id":"a-31"},{"achievement_id":"a-32"},{"achievement_id":"a-33"},{"achievement_id":"a-34"},{"achievement_id":"a-35"},{"achievement_id":"a-36"},{"achievement_id":"a-37"}]') $$,
  '23514',
  null,
  'at most 36 achievements (4 featured + a 32-place shelf)'
);

select is(
  (select achievement_id from public.showcase where user_id = '11111111-1111-1111-1111-111111111111'),
  'sb-ach-story',
  'a refused save leaves the showcase as it was'
);

select lives_ok(
  $$ select public.replace_showcase('[{"achievement_id":"a-1"},{"achievement_id":"a-2"},{"achievement_id":"a-3"},{"achievement_id":"a-4"},{"achievement_id":"a-5"},{"achievement_id":"a-6"},{"achievement_id":"a-7"},{"achievement_id":"a-8"},{"achievement_id":"a-9"},{"achievement_id":"a-10"},{"achievement_id":"a-11"},{"achievement_id":"a-12"},{"achievement_id":"a-13"},{"achievement_id":"a-14"},{"achievement_id":"a-15"},{"achievement_id":"a-16"},{"achievement_id":"a-17"},{"achievement_id":"a-18"},{"achievement_id":"a-19"},{"achievement_id":"a-20"},{"achievement_id":"a-21"},{"achievement_id":"a-22"},{"achievement_id":"a-23"},{"achievement_id":"a-24"},{"achievement_id":"a-25"},{"achievement_id":"a-26"},{"achievement_id":"a-27"},{"achievement_id":"a-28"},{"achievement_id":"a-29"},{"achievement_id":"a-30"},{"achievement_id":"a-31"},{"achievement_id":"a-32"},{"achievement_id":"a-33"},{"achievement_id":"a-34"},{"achievement_id":"a-35"},{"achievement_id":"a-36"}]') $$,
  'a full showcase fits: 36 places'
);

select is(
  (select max(position)::int from public.showcase where user_id = '11111111-1111-1111-1111-111111111111'),
  36,
  'the last place is 36'
);

select throws_ok(
  $$ select public.replace_showcase('[{"achievement_id":"Not An ID"}]') $$,
  '23514',
  null,
  'achievement IDs must look like IDs'
);

select throws_ok(
  $$ insert into public.showcase (user_id, achievement_id, position)
     values ('22222222-2222-2222-2222-222222222222', 'er-ach-fake', 2) $$,
  '42501',
  null,
  'a user cannot add to someone else''s showcase'
);

delete from public.showcase where user_id = '22222222-2222-2222-2222-222222222222';
select is(
  (select count(*)::int from public.showcase where user_id = '22222222-2222-2222-2222-222222222222'),
  1,
  'a user cannot remove from someone else''s showcase'
);

set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select throws_ok(
  $$ select public.replace_showcase('[]') $$,
  '42501',
  null,
  'signed-out visitors cannot save a showcase'
);

select * from finish();
rollback;
