-- Run once in the Supabase SQL Editor to enable the community sharing page.
create or replace function public.jipoon_share_valid_images(paths text[])
returns boolean language sql immutable set search_path = '' as $$
  select cardinality(paths) between 1 and 10
    and not exists (
      select 1 from unnest(paths) as item(path)
      where item.path is null or item.path !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\.(jpg|png|webp)$'
    );
$$;
revoke all on function public.jipoon_share_valid_images(text[]) from public;
grant execute on function public.jipoon_share_valid_images(text[]) to anon, authenticated;

create table if not exists public.jipoon_share_posts (
  id uuid primary key default gen_random_uuid(),
  author_name text not null check (char_length(trim(author_name)) between 2 and 40),
  title text not null check (char_length(trim(title)) between 3 and 120),
  body text not null check (char_length(trim(body)) between 20 and 5000),
  hashtags text[] not null default '{}' check (cardinality(hashtags) <= 8 and octet_length(array_to_string(hashtags, '')) <= 256),
  images text[] not null check (public.jipoon_share_valid_images(images)),
  created_at timestamptz not null default now()
);

create index if not exists jipoon_share_posts_newest_idx
  on public.jipoon_share_posts (created_at desc, id desc);

alter table public.jipoon_share_posts enable row level security;
revoke all on table public.jipoon_share_posts from anon, authenticated;
grant select on table public.jipoon_share_posts to anon, authenticated;
grant insert (author_name, title, body, hashtags, images)
  on table public.jipoon_share_posts to anon, authenticated;

drop policy if exists jipoon_share_posts_read on public.jipoon_share_posts;
create policy jipoon_share_posts_read on public.jipoon_share_posts
  for select to anon, authenticated using (true);
drop policy if exists jipoon_share_posts_create on public.jipoon_share_posts;
create policy jipoon_share_posts_create on public.jipoon_share_posts
  for insert to anon, authenticated with check (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('jipoon-share', 'jipoon-share', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists jipoon_share_images_read on storage.objects;
create policy jipoon_share_images_read on storage.objects
  for select to anon, authenticated using (bucket_id = 'jipoon-share');
drop policy if exists jipoon_share_images_upload on storage.objects;
create policy jipoon_share_images_upload on storage.objects
  for insert to anon, authenticated with check (
    bucket_id = 'jipoon-share'
    and name ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\.(jpg|png|webp)$'
  );
