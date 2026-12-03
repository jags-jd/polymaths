-- Profile settings (phase 0.5, step 3): IGN changes at most once per 30 days,
-- and "Use initials instead of my photo".
-- See docs/decisions/2026-12-03-public-profiles-scope.md and docs/data-model.md.

alter table public.profiles
  -- Null until the player first changes their IGN (onboarding doesn't count).
  add column ign_changed_at timestamptz,
  -- When true, initials are shown instead of the sign-in photo, everywhere.
  add column use_initials boolean not null default false;

comment on column public.profiles.ign_changed_at is
  'When the IGN last changed. Set by a trigger; players cannot write it.';

-- The 30-day rule lives in the database, so it holds for any client, not just
-- the settings page. A change in capitals only (kiko → Kiko) counts too
-- (Jan, 2026-12-03), so compare as text: citext would call them equal.
create function public.limit_ign_changes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.ign::text is distinct from old.ign::text then
    if old.ign_changed_at is not null and old.ign_changed_at > now() - interval '30 days' then
      -- A custom SQLSTATE so the app can tell this apart from format errors.
      raise exception 'You can change your IGN once every 30 days.'
        using errcode = 'PM429',
              detail = 'next_change_at=' || (old.ign_changed_at + interval '30 days')::text;
    end if;
    new.ign_changed_at = now();
  end if;
  return new;
end;
$$;

create trigger profiles_limit_ign_changes
  before update of ign on public.profiles
  for each row execute function public.limit_ign_changes();

-- Players may set the photo option; ign_changed_at stays trigger-only.
grant update (use_initials) on public.profiles to authenticated;
