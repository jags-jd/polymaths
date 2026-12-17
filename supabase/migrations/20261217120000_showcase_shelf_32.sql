-- The showcase gets a 32-place gold shelf (Jan, 2026-12-17): up to 4 featured
-- platinums plus up to 32 golds, so positions go up to 36 (was 12).
-- See docs/decisions/2026-12-17-gold-card-shelf.md. Which tier goes where is
-- checked by the server action: the database doesn't know the game data.

alter table public.showcase
  drop constraint showcase_position_range,
  add constraint showcase_position_range check (position between 1 and 36);
