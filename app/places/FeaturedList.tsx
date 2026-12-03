'use client';
import { Fragment, useEffect, useState } from 'react';
import { MapPin, Navigation, TrainFront } from 'lucide-react';
import type { Language } from '../i18n';
import featured from './featured.json';
import expanded from './expanded.json';
import ImageGallery from './ImageGallery';
import RouteModal from './RouteModal';
import { trainRoutes } from './trainRoutes';

type Area = { id: string; city: string; station: string; lat: number | null; lng: number | null };
type Place = (typeof featured)[number];
const bundledCatalog: Place[] = [...featured, ...expanded];
function distance(a: Area, b: { lat: number; lng: number }) {
  if (a.lat == null || a.lng == null) return null;
  const rad = Math.PI / 180, dlat = (b.lat - a.lat) * rad, dlng = (b.lng - a.lng) * rad;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.sin(dlat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dlng / 2) ** 2));
}
export default function FeaturedList({ area, language, placeSlug }: { area: Area | null; language: Language; placeSlug?: string | null }) {
  const [catalog, setCatalog] = useState<Place[]>(bundledCatalog);
  const [gallery, setGallery] = useState<string | null>(null);
  const [route, setRoute] = useState<string | null>(null);
  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return;
    const controller = new AbortController();
    const headers = { apikey: key, Authorization: `Bearer ${key}` };
    const fetchAll = async <T,>(path: string): Promise<T[]> => {
      const pageSize = 500;
      const all: T[] = [];
      for (let offset = 0; ; offset += pageSize) {
        const separator = path.includes('?') ? '&' : '?';
        const response = await fetch(`${url}/rest/v1/${path}${separator}limit=${pageSize}&offset=${offset}`, { headers, signal: controller.signal });
        if (!response.ok) throw new Error(`Supabase ${response.status}`);
        const page = await response.json() as T[];
        all.push(...page);
        if (page.length < pageSize) return all;
      }
    };
    type PlaceRow = { id: string; area_id: string | null; slug: string; city_slug: string; name_th: string; name_en: string; name_ja: string; description_th: string; description_en: string; description_ja: string; nearest_station: string | null; walk_minutes: number | null; latitude: number; longitude: number; source_url: string; popularity_rank: number };
    type ImageRow = { place_id: string; position: number; image_url: string; original_url: string; source_url: string; author: string; license: string };
    Promise.all([
      fetchAll<PlaceRow>('japung_places?select=id,area_id,slug,city_slug,name_th,name_en,name_ja,description_th,description_en,description_ja,nearest_station,walk_minutes,latitude,longitude,source_url,popularity_rank&order=popularity_rank.asc,slug.asc'),
      fetchAll<ImageRow>('japung_place_images?select=place_id,position,image_url,original_url,source_url,author,license&order=place_id.asc,position.asc'),
    ]).then(([rows, images]) => {
      if (!rows.length) return;
      const byPlace = new Map<string, Place['images']>();
      for (const image of images) {
        const list = byPlace.get(image.place_id) ?? [];
        list.push({ url: image.image_url, original: image.original_url, source: image.source_url, author: image.author, license: image.license, title: '' });
        byPlace.set(image.place_id, list);
      }
      const remote = rows.filter(row => byPlace.get(row.id)?.length).map(row => ({
        slug: row.slug, city: row.city_slug, area: bundledCatalog.find(place => place.slug === row.slug)?.area ?? row.slug.replace(/-q\d+$/, ''), th: row.name_th, en: row.name_en, ja: row.name_ja,
        description_th: row.description_th, description_en: row.description_en, description_ja: row.description_ja,
        lat: row.latitude, lng: row.longitude, station: row.nearest_station ?? '', walk: row.walk_minutes ?? 0,
        source: row.source_url, rank: row.popularity_rank, images: byPlace.get(row.id)!,
      }));
      const remoteSlugs = new Set(remote.map(place => place.slug));
      setCatalog([...remote, ...bundledCatalog.filter(place => !remoteSlugs.has(place.slug))].sort((a, b) => a.rank - b.rank));
    }).catch(() => {});
    return () => controller.abort();
  }, []);
  const cityPlaces = area ? catalog.filter(p => p.city === area.city) : [];
  const neighborhoodPlaces = area ? cityPlaces.filter(p => area.id === p.area || area.id.endsWith(`-${p.area}`) || p.area.endsWith(`-${area.id}`)) : [];
  const shown = placeSlug ? catalog.filter(p => p.slug === placeSlug) : area ? (neighborhoodPlaces.length ? neighborhoodPlaces : cityPlaces) : catalog.slice(0, 10);
  const selectedImagePlace = catalog.find(p => p.slug === gallery);
  const selectedRoutePlace = catalog.find(p => p.slug === route);
  const labels = {
    th: { title: '10 สถานที่แนะนำทั่วญี่ปุ่น', near: 'สถานที่แนะนำใกล้ย่านที่เลือก', note: 'เรียงลำดับแนะนำโดยทีมงาน ไม่ใช่ยอดผู้เข้าชมจริง', empty: 'ยังไม่มีสถานที่เที่ยวในเมืองนี้ เรากำลังเพิ่มข้อมูล', distance: 'ระยะทางเส้นตรงประมาณ', pending: 'ยังไม่มีพิกัดย่าน', photos: 'ดูรูปภาพ', route: 'วิธีเดินทาง', ad: 'พื้นที่โฆษณา', contact: 'สนใจลงโฆษณาติดต่อ', source: 'ข้อมูลสถานที่' },
    en: { title: '10 places to discover in Japan', near: 'Places near your area', note: 'Editorial order, not actual visitor counts', empty: 'Places in this city are coming soon', distance: 'Approx. straight-line distance', pending: 'Area coordinates pending', photos: 'View photos', route: 'How to get there', ad: 'Advertisement', contact: 'Advertise with us', source: 'Place information' },
    ja: { title: '日本のおすすめ観光スポット 10 選', near: '選択エリア周辺のスポット', note: '編集部のおすすめ順。実際の来訪者数ではありません', empty: 'この街の観光スポットは準備中です', distance: '直線距離の目安', pending: 'エリアの位置情報なし', photos: '写真を見る', route: '行き方', ad: '広告スペース', contact: '広告掲載のお問い合わせ', source: 'スポット情報' },
  }[language];
  return <><section className="places-list"><div className="places-list-heading"><div><h2>{area ? labels.near : labels.title}</h2><p>{labels.note}</p></div><span>{shown.length} places</span></div>
    {shown.length === 0 && <p className="places-empty">{labels.empty}</p>}
    {shown.map((place, index) => <Fragment key={place.slug}><article className="place-card"><button className="place-photo" onClick={() => setGallery(place.slug)} aria-label={`${labels.photos} ${place[language]}`}><img src={place.images[0].url} alt={place[language]} loading={index > 1 ? 'lazy' : 'eager'}/><span>{place.images.length} photos</span></button><div className="place-body"><div className="place-rank">{String(index + 1).padStart(2, '0')} · {place.city.toUpperCase()}</div><h3>{place[language]}</h3><small>{place.en}</small><p>{place[`description_${language}`]}</p>{area && <div className="place-distance"><Navigation size={16}/>{labels.distance} <strong>{distance(area, place) === null ? labels.pending : `${distance(area, place)!.toLocaleString(language === 'th' ? 'th-TH' : language === 'ja' ? 'ja-JP' : 'en-US', { maximumFractionDigits: 1 })} km`}</strong></div>}<div className="place-actions"><button onClick={() => setRoute(place.slug)}><TrainFront size={17}/>{labels.route}</button><a href={`https://www.google.com/maps/search/?api=1&query=${place.lat}%2C${place.lng}`} target="_blank" rel="noreferrer"><MapPin size={17}/>Map</a></div><a className="source-link" href={place.source} target="_blank" rel="noreferrer">{labels.source} ↗</a></div></article>{!area && (index === 1 || index === 4) && <article className="place-ad-card"><span>{labels.ad}</span><small>{labels.contact}</small><a href="tel:0882288944">088-228-8944</a></article>}</Fragment>)}
  </section>{selectedImagePlace && <ImageGallery language={language} name={selectedImagePlace[language]} images={selectedImagePlace.images} onClose={() => setGallery(null)}/ >}{selectedRoutePlace && <RouteModal language={language} place={selectedRoutePlace} origin={area ?? { station: '' }} route={area ? trainRoutes[area.id]?.[selectedRoutePlace.station] ?? '' : ''} onClose={() => setRoute(null)}/>}</>;
}
