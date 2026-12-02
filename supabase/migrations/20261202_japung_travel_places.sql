-- Japung Travel place catalog. Safe to use alongside other apps in the same
-- Supabase project: every table and helper function has a japung_ prefix.
-- Run in Supabase SQL Editor or as a migration. This creates schema only.

create table if not exists public.japung_areas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  city_slug text not null check (city_slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name_th text not null check (length(trim(name_th)) > 0),
  name_en text not null check (length(trim(name_en)) > 0),
  name_ja text not null check (length(trim(name_ja)) > 0),
  station_name text not null check (length(trim(station_name)) > 0),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.japung_places (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  city_slug text not null check (city_slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name_th text not null check (length(trim(name_th)) > 0),
  name_en text not null check (length(trim(name_en)) > 0),
  name_ja text not null check (length(trim(name_ja)) > 0),
  description_th text not null default '',
  description_en text not null default '',
  description_ja text not null default '',
  highlight_th text,
  highlight_en text,
  highlight_ja text,
  emoji text,
  image_url text check (image_url is null or image_url ~ '^https://'),
  source_url text check (source_url is null or source_url ~ '^https://'),
  nearest_station text not null check (length(trim(nearest_station)) > 0),
  station_exit text,
  walk_minutes smallint check (walk_minutes between 0 and 240),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  popularity_rank integer check (popularity_rank > 0),
  popularity_basis text not null default 'editorial' check (popularity_basis in ('editorial', 'visitor_count')),
  visitor_count bigint check (visitor_count >= 0),
  visitor_count_period text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint japung_visitor_count_requires_source check
    (popularity_basis <> 'visitor_count' or (visitor_count is not null and visitor_count_period is not null and source_url is not null))
);

-- One curated route for each starting area and destination.
-- steps is an ordered JSON array, e.g.
-- [{"kind":"train","line":"Tokyo Metro Ginza Line","from":"Shibuya",
--   "to":"Asakusa"},{"kind":"walk","minutes":5}]
create table if not exists public.japung_routes (
  id uuid primary key default gen_random_uuid(),
  area_id uuid not null references public.japung_areas(id) on delete cascade,
  place_id uuid not null references public.japung_places(id) on delete cascade,
  steps jsonb not null default '[]'::jsonb check (jsonb_typeof(steps) = 'array'),
  travel_minutes smallint check (travel_minutes between 0 and 1440),
  route_note_th text,
  route_note_en text,
  route_note_ja text,
  last_verified_at timestamptz,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (area_id, place_id)
);

create index if not exists japung_areas_city_order_idx on public.japung_areas (city_slug, sort_order, name_en) where is_published;
create index if not exists japung_places_city_rank_idx on public.japung_places (city_slug, popularity_rank nulls last, name_en) where is_published;
create index if not exists japung_routes_place_idx on public.japung_routes (place_id);

create or replace function public.japung_set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists japung_areas_updated_at on public.japung_areas;
create trigger japung_areas_updated_at before update on public.japung_areas
for each row execute function public.japung_set_updated_at();
drop trigger if exists japung_places_updated_at on public.japung_places;
create trigger japung_places_updated_at before update on public.japung_places
for each row execute function public.japung_set_updated_at();
drop trigger if exists japung_routes_updated_at on public.japung_routes;
create trigger japung_routes_updated_at before update on public.japung_routes
for each row execute function public.japung_set_updated_at();

alter table public.japung_areas enable row level security;
alter table public.japung_places enable row level security;
alter table public.japung_routes enable row level security;

-- Supabase projects may grant broad privileges on new public tables by default.
-- Remove those privileges before allowing read-only public access.
revoke all on table public.japung_areas, public.japung_places, public.japung_routes from anon, authenticated;
grant select on table public.japung_areas, public.japung_places, public.japung_routes to anon, authenticated;
revoke all on function public.japung_set_updated_at() from public, anon, authenticated;

drop policy if exists japung_areas_public_read on public.japung_areas;
create policy japung_areas_public_read on public.japung_areas
for select to anon, authenticated using (is_published);

drop policy if exists japung_places_public_read on public.japung_places;
create policy japung_places_public_read on public.japung_places
for select to anon, authenticated using (is_published);

drop policy if exists japung_routes_public_read on public.japung_routes;
create policy japung_routes_public_read on public.japung_routes
for select to anon, authenticated using (
  is_published
  and exists (select 1 from public.japung_areas a where a.id = area_id and a.is_published)
  and exists (select 1 from public.japung_places p where p.id = place_id and p.is_published)
);
