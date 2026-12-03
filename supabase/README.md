# Japung Travel place data

## Sharing page

To enable the “มาแชร์กัน” page for all visitors, run
`migrations/20261203_jipoon_share_posts.sql` once in the Supabase SQL Editor.
It creates the `jipoon_share_posts` table and the public `jipoon-share` image
bucket. The page uses the existing `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` settings. Posts accept 1–10 JPG, PNG,
or WebP images (maximum 5 MB each) and appear newest first, 10 per page.

This migration allows anonymous visitors to publish and upload images. Review
the feed and storage usage regularly if the site is publicly accessible.

The existing schema and 140-place seed are already included in `japung_travel_all.sql`.
For a database that already has those 140 places, run **only** the five
`seeds/20261203_japung_nearby_places_part_01.sql` through `_05.sql` files in
Supabase SQL Editor. Each part has 234 additional places and 234 credited
Wikimedia Commons images. All parts use upserts, so rerunning a part is safe.

Alternatively, `seeds/20261203_japung_nearby_places.sql` contains all five
parts in one transaction. `japung_travel_all.sql` is the full schema and all
seeds for a fresh database.

After all five parts, the catalog has 1,310 place rows. Each of the 65 station
areas has at least 20 assigned places. Adjacent areas can share the same
attraction under separate area-specific slugs. Ranking is editorial and does
not represent visitor numbers. New places have one credited image each, a
Wikidata source link, a short multilingual description, and a map point. The
route button opens current Google Maps transit directions; a verified
station-by-station route has not been researched for each new place.

Run this check in SQL Editor after importing:

```sql
select count(*) as total_places from public.japung_places;

select a.slug, count(p.id) as places
from public.japung_areas a
left join public.japung_places p on p.area_id = a.id
group by a.slug
order by places, a.slug;
```

The raw Wikidata candidates, selected review list, Commons metadata, and
generation scripts are in `research/`. Most newly assigned places are within
12 km of the area's station; very dense areas use a 5 km cutoff. Six Tsu
places are farther away, up to about 15 km, to reach 20 there. Distances are
straight-line estimates. Confirm the current route in Google Maps before
traveling.
