'use client';
import { useEffect, useRef, useState } from 'react';
import { Search, MapPin, ChevronDown, X } from 'lucide-react';
import type { Language } from '../i18n';
import { useLanguage } from '../LanguageProvider';
import './places.css';
import FeaturedList from './FeaturedList';
import areaSeed from './areaSeed.json';
import featured from './featured.json';
import expanded from './expanded.json';

const searchPlaces = [...featured, ...expanded];
const normalize = (value: string) => value.toLocaleLowerCase().normalize('NFKC').replace(/ย่าน|สถานี|area|station|駅周辺|駅/g, '').replace(/[\s\-_]+/g, ' ').trim();
const matches = (query: string, fields: string[]) => {
  const words = normalize(query).split(' ').filter(Boolean);
  const haystack = normalize(fields.join(' '));
  return words.every(word => haystack.includes(word));
};

type Area = { id: string; city: string; th: string; en: string; ja: string; station: string; lat: number | null; lng: number | null };
const initialAreas: Area[] = [
  { id: 'shibuya' , city: 'tokyo', th: 'ชิบูยะ', en: 'Shibuya', ja: '渋谷', station: 'Shibuya Station', lat: 35.658, lng: 139.7016 },
  { id: 'shinjuku' , city: 'tokyo', th: 'ชินจูกุ', en: 'Shinjuku', ja: '新宿', station: 'Shinjuku Station', lat: 35.6909, lng: 139.7003 },
  { id: 'asakusa' , city: 'tokyo', th: 'อาซากุสะ', en: 'Asakusa', ja: '浅草', station: 'Asakusa Station', lat: 35.7115, lng: 139.7967 },
  { id: 'ueno' , city: 'tokyo', th: 'อุเอโนะ', en: 'Ueno', ja: '上野', station: 'Ueno Station', lat: 35.7138, lng: 139.7772 },
  { id: 'tokyo' , city: 'tokyo', th: 'สถานีโตเกียว', en: 'Tokyo Station', ja: '東京駅', station: 'Tokyo Station', lat: 35.6812, lng: 139.7671 },
];
const fallbackAreas: Area[] = areaSeed.map(item => {
  const known = initialAreas.find(a => a.station === item.station && a.city === item.city);
  return { id: known?.id ?? item.id, city: item.city, th: item.th, en: item.en, ja: item.ja, station: item.station, lat: known?.lat ?? null, lng: known?.lng ?? null };
});
const areas = [...initialAreas, ...fallbackAreas.filter(a => !initialAreas.some(k => k.station === a.station && k.city === a.city))];
const ui = {
  th: { title: 'แนะนำสถานที่เที่ยว', subtitle: 'เลือกย่านที่อยู่ แล้วค้นพบที่เที่ยวใกล้และไกลจากคุณ', search: 'ค้นหาย่านในญี่ปุ่น', choose: 'เลือกย่าน', popular: 'สถานที่แนะนำยอดนิยม', note: 'เรียงตามความโดดเด่นสำหรับนักท่องเที่ยว ไม่ใช่จำนวนผู้เข้าชมจริง', from: 'เริ่มจากย่าน', distance: 'ระยะทางเส้นตรงประมาณ', route: 'วิธีเดินทาง', map: 'Map', source: 'ข้อมูลสถานที่', take: 'ขึ้นรถไฟสาย', getoff: 'ลงที่', walk: 'เดินต่อประมาณ', min: 'นาที', same: 'อยู่ในย่านเดียวกัน เดินจาก', warning: 'เส้นทางเป็นคำแนะนำเบื้องต้น ตรวจเที่ยวรถและทางออกล่าสุดใน Google Maps', empty: 'ไม่พบย่าน ลองพิมพ์ Shibuya, Asakusa หรือ Ueno', km: 'กม.', transit: 'เปิดเส้นทางรถไฟใน Google Maps' },
  en: { title: 'Places to visit', subtitle: 'Choose your area and discover Tokyo attractions', search: 'Search areas in Japan', choose: 'Choose an area', popular: 'Popular picks', note: 'Curated by tourist appeal, not actual visitor counts', from: 'Starting from', distance: 'Approx. straight-line distance', route: 'How to get there', map: 'Map', source: 'Place information', take: 'Take', getoff: 'Get off at', walk: 'Then walk about', min: 'min', same: 'In the same area. Walk from', warning: 'Route is a guide. Check current trains and station exits in Google Maps.', empty: 'No area found. Try Shibuya, Asakusa or Ueno.', km: 'km', transit: 'Open train directions in Google Maps' },
  ja: { title: 'おすすめ観光スポット', subtitle: 'エリアを選んで、東京の観光スポットを探そう', search: '日本のエリアを検索', choose: 'エリアを選択', popular: '人気スポット', note: '観光客向けのおすすめ順。実際の来訪者数による順位ではありません', from: '出発エリア', distance: '直線距離の目安', route: '行き方', map: '地図', source: 'スポット情報', take: '利用路線：', getoff: '下車駅：', walk: '徒歩約', min: '分', same: '同じエリアです。徒歩で', warning: '経路は目安です。最新の運行状況と出口は Google Maps で確認してください。', empty: 'エリアが見つかりません。渋谷、浅草、上野などで検索してください。', km: 'km', transit: 'Google Maps で電車の経路を見る' },
};
export default function Places() {
  const searchRef = useRef<HTMLDivElement>(null);
  const { language } = useLanguage(); const [availableAreas, setAvailableAreas] = useState<Area[]>(areas); const [area, setArea] = useState<Area | null>(null); const [placeSlug, setPlaceSlug] = useState<string | null>(null); const [query, setQuery] = useState(''); const [open, setOpen] = useState(false); const t = ui[language];
  useEffect(() => {
    try {
      const saved = localStorage.getItem('japung-selected-area');
      if (saved) setArea(areas.find(item => item.id === saved) ?? null);
    } catch { /* The search still works when storage is unavailable. */ }
  }, []);
  useEffect(() => { document.documentElement.lang = language; document.title = `${t.title} — jipoon Travel`; }, [language, t.title]);
  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!searchRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);
  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return;
    const controller = new AbortController();
    fetch(url + '/rest/v1/japung_areas?select=slug,city_slug,name_th,name_en,name_ja,station_name,latitude,longitude&order=sort_order.asc&limit=1000', { headers: { apikey: key, Authorization: 'Bearer ' + key }, signal: controller.signal })
      .then(response => response.ok ? response.json() : Promise.reject(response.status))
      .then((rows: Array<{ slug: string; city_slug: string; name_th: string; name_en: string; name_ja: string; station_name: string; latitude: number | null; longitude: number | null }>) => {
        const merged = [...areas];
        for (const row of rows) {
          const next: Area = { id: initialAreas.find(a => a.station === row.station_name && a.city === row.city_slug)?.id ?? row.slug, city: row.city_slug, th: row.name_th, en: row.name_en, ja: row.name_ja, station: row.station_name, lat: row.latitude, lng: row.longitude };
          const index = merged.findIndex(a => a.station === next.station && a.city === next.city);
          if (index >= 0) merged[index] = next; else merged.push(next);
        }
        setAvailableAreas(merged);
      }).catch(() => {});
    return () => controller.abort();
  }, []);
  const filtered = availableAreas.filter(a => matches(query, [a.th, a.en, a.ja, a.city, a.station, a.id]));
  const placeSuggestions = query.trim() ? searchPlaces.filter(p => matches(query, [p.th, p.en, p.ja, p.city, availableAreas.find(a => a.id === p.area)?.th ?? '', availableAreas.find(a => a.id === p.area)?.en ?? '', availableAreas.find(a => a.id === p.area)?.ja ?? ''])).slice(0, 8) : [];
  function select(a: Area, slug: string | null = null) { setArea(a); setPlaceSlug(slug); setQuery(''); setOpen(false); try { localStorage.setItem('japung-selected-area', a.id); } catch {} }
  function selectPlace(slug: string, areaId: string) { const match = availableAreas.find(a => a.id === areaId); if (match) select(match, slug); }
  return <main className="places-page">
    <section className="places-intro"><span className="eyebrow">JIPOON TRAVEL GUIDE</span><h1>{t.title}</h1><p>{t.subtitle}</p><div className="place-search" ref={searchRef}><Search size={20}/><input aria-label={t.search} placeholder={language === 'th' ? 'ค้นหาย่านหรือสถานที่เที่ยว' : language === 'ja' ? 'エリア・スポットを検索' : 'Search areas or places'} value={query} onFocus={() => setOpen(true)} onChange={e => { setQuery(e.target.value); setOpen(true); }} onKeyDown={e => { if (e.key === 'Enter') { if (placeSuggestions[0]) selectPlace(placeSuggestions[0].slug, placeSuggestions[0].area); else if (filtered[0]) select(filtered[0]); } if (e.key === 'Escape') setOpen(false); }}/><button type="button" onClick={() => setOpen(!open)} aria-label={open ? (language === "th" ? "ปิดรายการแนะนำ" : language === "ja" ? "候補を閉じる" : "Close suggestions") : t.choose} aria-expanded={open}>{open ? <X size={19}/> : <ChevronDown size={19}/>}</button>{open && <div className="area-options" role="listbox">{filtered.slice(0, 12).map(a => <button key={a.id} role="option" aria-selected={area?.id === a.id && !placeSlug} onClick={() => select(a)}><MapPin size={16}/>{a[language]}<small>{a.en}</small></button>)}{placeSuggestions.map(p => <button key={p.slug} role="option" aria-selected={placeSlug === p.slug} onClick={() => selectPlace(p.slug, p.area)}><Search size={16}/>{p[language]}<small>{p.en}</small></button>)}{!filtered.length && !placeSuggestions.length && <p>{language === 'th' ? 'ไม่พบย่านหรือสถานที่ ลองค้นชื่ออื่น' : language === 'ja' ? 'エリア・スポットが見つかりません' : 'No areas or places found'}</p>}</div>}</div>{area && <p className="selected-area"><MapPin size={15}/>{t.from}: <strong>{area[language]}</strong><button type="button" className="clear-area" aria-label={language === 'th' ? 'ล้างย่านที่เลือก' : language === 'ja' ? '選択したエリアを解除' : 'Clear selected area'} onClick={() => { setArea(null); setPlaceSlug(null); setQuery(''); setOpen(false); try { localStorage.removeItem('japung-selected-area'); } catch {} }}><X size={15}/></button></p>}</section>
    <FeaturedList area={area} language={language} placeSlug={placeSlug}/></main>;
}
