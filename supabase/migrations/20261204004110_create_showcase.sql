-- Showcase (phase 0.5, step 4): the achievements a player chose for their
-- profile, in order, up to 4 of them featured.
-- See docs/decisions/2026-12-03-profile-achievements.md and docs/data-model.md.
--
-- The database doesn't know the game data: the server action checks that every
-- achievement exists and is earned before saving. With no rows, the profile
-- shows the player's best achievements (worked out in the app).

create table public.showcase (
  user_id uuid not null references public.profiles (id) on delete cascade,
  achievement_id text not null
    constraint showcase_achievement_id_format check (
      char_length(achievement_id) <= 200 and achievement_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    ),
  position smallint not null
    constraint showcase_position_range check (position between 1 and 12),
  featured boolean not null default false,
  -- Featured achievements come first, so unique positions cap them at 4.
  constraint showcase_featured_first check (not featured or position <= 4),
  primary key (user_id, achievement_id),
  constraint showcase_position_key unique (user_id, position)
);

comment on table public.showcase is
  'Profile showcase: chosen achievement IDs (from the game data in the repo). Public read, owner write.';

alter table public.showcase enable row level security;

create policy "Showcases are readable by everyone"
  on public.showcase for select
  to anon, authenticated
  using (true);

create policy "Users can add to their own showcase"
  on public.showcase for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can remove from their own showcase"
  on public.showcase for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Rows are replaced, never edited: no update at all.
revoke insert, update, delete on public.showcase from anon;
revoke update on public.showcase from authenticated;

-- Replaces the caller's whole showcase in one transaction, so a failed save
-- never leaves it half-written. Runs as the caller: RLS still applies.
-- items: [{ "achievement_id": "...", "featured": true }, ...] in display order.
create function public.replace_showcase(items jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if jsonb_typeof(items) <> 'array' then
    raise exception 'items must be an array' using errcode = '22023';
  end if;
  delete from public.showcase where user_id = (select auth.uid());
  insert into public.showcase (user_id, achievement_id, position, featured)
  select (select auth.uid()), item.achievement_id, item.n::smallint, coalesce(item.featured, false)
  from rows from (jsonb_to_recordset(items) as (achievement_id text, featured boolean))
    with ordinality as item(achievement_id, featured, n);
end;
$$;

revoke execute on function public.replace_showcase(jsonb) from public, anon;
grant execute on function public.replace_showcase(jsonb) to authenticated;
