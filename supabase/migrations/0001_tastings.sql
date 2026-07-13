-- Community tastings, modelled on the SCA Coffee Value Assessment (2024).
--
-- Description is separated from judgment, exactly as the CVA prescribes:
--   * descriptors  — check-all-that-apply notes from the flavour wheel (max 5)
--   * intensities  — the five CVA 0-15 structure axes
--   * impression   — the single 9-point affective "impression of quality"
--
-- The jsonb columns keep stable wheel ids so community aggregation (descriptor
-- frequencies, median intensities, impression histograms) is cheap SQL.

create table if not exists public.tastings (
  id           uuid primary key default gen_random_uuid(),
  coffee_slug  text not null,
  user_id      uuid references auth.users (id) on delete set null,
  brew_method  text,
  descriptors  jsonb not null default '[]'::jsonb,
  intensities  jsonb not null default '{}'::jsonb,
  impression   int2  not null check (impression between 1 and 9),
  note         text,
  created_at   timestamptz not null default now(),

  -- Enforce the CVA's 5-descriptor cap at the database, not just the UI.
  constraint descriptors_is_array check (jsonb_typeof(descriptors) = 'array'),
  constraint descriptors_max_five check (jsonb_array_length(descriptors) <= 5)
);

create index if not exists tastings_coffee_slug_idx on public.tastings (coffee_slug);
create index if not exists tastings_created_at_idx on public.tastings (created_at desc);
create index if not exists tastings_descriptors_idx on public.tastings using gin (descriptors);

-- Row Level Security: anyone may read the community journal; a signed-in member
-- may add their own tastings and edit or delete only their own rows.
alter table public.tastings enable row level security;

create policy "tastings are readable by everyone"
  on public.tastings for select
  using (true);

create policy "members insert their own tastings"
  on public.tastings for insert
  with check (auth.uid() = user_id);

create policy "members update their own tastings"
  on public.tastings for update
  using (auth.uid() = user_id);

create policy "members delete their own tastings"
  on public.tastings for delete
  using (auth.uid() = user_id);

-- Community aggregate: descriptor pick-frequency per coffee, for a heat-mapped
-- community flavour wheel.
create or replace view public.coffee_descriptor_frequencies as
select
  t.coffee_slug,
  d ->> 'id'   as descriptor_id,
  d ->> 'name' as descriptor_name,
  count(*)     as picks
from public.tastings t
cross join lateral jsonb_array_elements(t.descriptors) as d
group by t.coffee_slug, d ->> 'id', d ->> 'name';
