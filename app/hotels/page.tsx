'use client';

import { useEffect, useRef, useState } from 'react';
import { BedDouble, ChevronDown, ExternalLink, MapPin, Navigation, Search, X } from 'lucide-react';
import { useLanguage } from '../LanguageProvider';
import type { Language } from '../i18n';
import areaSeed from '../places/areaSeed.json';
import ImageGallery from '../places/ImageGallery';
import hotelsData from './hotels.json';
import '../places/places.css';
import './hotels.css';

type Hotel = {
  slug: string; area: string; th: string; en: string; ja: string;
  kind: 'hotel' | 'guest_house' | 'hostel' | 'motel';
  lat: number; lng: number; distanceKm: number; source: string;
  website: string | null;
  image: { url: string; original: string; source: string; author: string; license: string } | null;
};
const hotels = hotelsData as Hotel[];
const areas = areaSeed.map(area => ({ id: area.id, th: area.th, en: area.en, ja: area.ja, city: area.city, station: area.station }));
const normalize = (value: string) => value.toLocaleLowerCase().normalize('NFKC').replace(/[\s\-_]+/g, ' ').trim();
const matches = (query: string, values: string[]) => normalize(values.join(' ')).includes(normalize(query));
const copy = {
  th: { title: 'แนะนำที่พัก', subtitle: 'เลือกย่าน แล้วดูโรงแรมและที่พักใกล้สถานี', search: 'ค้นหาย่านหรือชื่อที่พัก', from: 'ย่านที่เลือก', list: 'ที่พักใกล้ย่านที่เลือก', popular: 'สำรวจที่พักในญี่ปุ่น', note: 'เรียงตามระยะทางเส้นตรงจากสถานี ไม่ใช่คะแนนรีวิว', distance: 'ห่างจากสถานีประมาณ', map: 'ดูแผนที่', route: 'วิธีเดินทาง', website: 'เว็บไซต์ที่พัก', source: 'ข้อมูลที่พัก', photos: 'ดูรูป', noPhoto: 'ยังไม่มีรูปที่ใช้ได้', empty: 'ยังไม่มีข้อมูลที่พักในย่านนี้', select: 'เลือกย่าน', clear: 'ล้างย่านที่เลือก', noMatch: 'ไม่พบย่านหรือที่พัก', kind: { hotel: 'โรงแรม', guest_house: 'เกสต์เฮาส์', hostel: 'โฮสเทล', motel: 'โมเทล' } },
  en: { title: 'Where to stay', subtitle: 'Choose an area and explore stays near its station', search: 'Search areas or hotels', from: 'Selected area', list: 'Stays near your area', popular: 'Explore stays in Japan', note: 'Sorted by straight-line distance from the station, not review ratings', distance: 'About', map: 'Map', route: 'Directions', website: 'Hotel website', source: 'Hotel information', photos: 'View photo', noPhoto: 'Photo unavailable', empty: 'No listed stays are available for this area yet', select: 'Choose area', clear: 'Clear selected area', noMatch: 'No matching areas or hotels', kind: { hotel: 'Hotel', guest_house: 'Guest house', hostel: 'Hostel', motel: 'Motel' } },
  ja: { title: 'おすすめの宿泊先', subtitle: 'エリアを選んで駅周辺の宿泊先を探そう', search: 'エリア・宿泊先を検索', from: '選択したエリア', list: '選択したエリア周辺の宿泊先', popular: '日本の宿泊先を探す', note: '駅からの直線距離順。レビュー評価順ではありません', distance: '駅から約', map: '地図', route: '行き方', website: '公式サイト', source: '宿泊先情報', photos: '写真を見る', noPhoto: '利用可能な写真はありません', empty: 'このエリアの宿泊先情報はまだありません', select: 'エリアを選択', clear: '選択を解除', noMatch: 'エリア・宿泊先が見つかりません', kind: { hotel: 'ホテル', guest_house: 'ゲストハウス', hostel: 'ホステル', motel: 'モーテル' } },
} as const;

export default function HotelsPage() {
  const { language } = useLanguage();
  const t = copy[language];
  const searchRef = useRef<HTMLDivElement>(null);
  const [areaId, setAreaId] = useState<string | null>(null);
  const [hotelSlug, setHotelSlug] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [gallerySlug, setGallerySlug] = useState<string | null>(null);
  useEffect(() => {
    document.title = `${t.title} — jipoon Travel`;
    document.documentElement.lang = language;
  }, [language, t.title]);
  useEffect(() => {
    try {
      const saved = localStorage.getItem('jipoon-selected-hotel-area') ?? localStorage.getItem('japung-selected-area');
      if (saved) setAreaId(areas.find(area => area.id === saved || area.id.endsWith(`-${saved}`))?.id ?? null);
    } catch { /* Area selection remains available without storage. */ }
  }, []);
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => { if (!searchRef.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);
  const area = areas.find(item => item.id === areaId) ?? null;
  const filteredAreas = areas.filter(item => matches(query, [item.th, item.en, item.ja, item.station, item.city]));
  const filteredHotels = query.trim() ? hotels.filter(item => matches(query, [item.th, item.en, item.ja])).slice(0, 8) : [];
  const shown = hotelSlug ? hotels.filter(item => item.slug === hotelSlug) : areaId ? hotels.filter(item => item.area === areaId) : areas.filter((_, index) => index % 5 === 0).map(item => hotels.find(hotel => hotel.area === item.id)).filter((item): item is Hotel => Boolean(item)).slice(0, 12);
  const gallery = hotels.find(item => item.slug === gallerySlug);
  const selectArea = (id: string, slug: string | null = null) => {
    setAreaId(id); setHotelSlug(slug); setQuery(''); setOpen(false);
    try { localStorage.setItem('jipoon-selected-hotel-area', id); } catch { /* Selection still works. */ }
  };
  const directions = (hotel: Hotel) => `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent((area?.station ?? areas.find(item => item.id === hotel.area)?.station ?? '') + ', Japan')}&destination=${hotel.lat}%2C${hotel.lng}&travelmode=transit`;
  return <main className="places-page hotels-page">
    <section className="places-intro">
      <span className="eyebrow">JIPOON STAY GUIDE</span>
      <h1>{t.title}</h1><p>{t.subtitle}</p>
      <div className="place-search" ref={searchRef}>
        <Search size={20}/>
        <input aria-label={t.search} placeholder={t.search} value={query} onFocus={() => setOpen(true)} onChange={event => { setQuery(event.target.value); setOpen(true); }} onKeyDown={event => { if (event.key === 'Escape') setOpen(false); if (event.key === 'Enter') { if (filteredHotels[0]) selectArea(filteredHotels[0].area, filteredHotels[0].slug); else if (filteredAreas[0]) selectArea(filteredAreas[0].id); } }}/>
        <button type="button" aria-label={open ? t.clear : t.select} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={19}/> : <ChevronDown size={19}/>}</button>
        {open && <div className="area-options" role="listbox">
          {filteredAreas.slice(0, 12).map(item => <button key={item.id} role="option" aria-selected={areaId === item.id && !hotelSlug} onClick={() => selectArea(item.id)}><MapPin size={16}/>{item[language]}<small>{item.station}</small></button>)}
          {filteredHotels.map(item => <button key={item.slug} role="option" aria-selected={hotelSlug === item.slug} onClick={() => selectArea(item.area, item.slug)}><BedDouble size={16}/>{item[language]}<small>{item.en}</small></button>)}
          {!filteredAreas.length && !filteredHotels.length && <p>{t.noMatch}</p>}
        </div>}
      </div>
      {area && <p className="selected-area"><MapPin size={15}/>{t.from}: <strong>{area[language]}</strong><button type="button" className="clear-area" aria-label={t.clear} onClick={() => { setAreaId(null); setHotelSlug(null); try { localStorage.removeItem('jipoon-selected-hotel-area'); } catch {} }}><X size={15}/></button></p>}
    </section>
    <section className="places-list">
      <div className="places-list-heading"><div><h2>{area ? t.list : t.popular}</h2><p>{t.note}</p></div><span>{shown.length} stays</span></div>
      {!shown.length && <p className="places-empty">{t.empty}</p>}
      {shown.map((hotel, index) => <article className="place-card hotel-card" key={hotel.slug}>
        {hotel.image ? <button className="place-photo" type="button" onClick={() => setGallerySlug(hotel.slug)} aria-label={`${t.photos} ${hotel[language]}`}><img src={hotel.image.url} alt={hotel[language]} loading={index > 1 ? 'lazy' : 'eager'}/><span>{t.photos}</span></button> : <div className="place-photo hotel-placeholder" role="img" aria-label={t.noPhoto}><BedDouble size={44}/><span>{t.noPhoto}</span></div>}
        <div className="place-body"><div className="place-rank">{String(index + 1).padStart(2, '0')} · {t.kind[hotel.kind]}</div><h3>{hotel[language]}</h3>{hotel.en !== hotel[language] && <small>{hotel.en}</small>}
          <p>{language === 'th' ? `ที่พักใกล้${areas.find(item => item.id === hotel.area)?.th ?? 'ย่านนี้'} เหมาะสำหรับใช้เป็นจุดเริ่มต้นสำรวจพื้นที่โดยรอบ` : language === 'ja' ? `${areas.find(item => item.id === hotel.area)?.ja ?? 'このエリア'}周辺の宿泊施設です。` : `A place to stay near ${areas.find(item => item.id === hotel.area)?.en ?? 'this area'}.`}</p>
          <div className="place-distance"><Navigation size={16}/>{t.distance} <strong>{hotel.distanceKm.toLocaleString(language === 'th' ? 'th-TH' : language === 'ja' ? 'ja-JP' : 'en-US', { maximumFractionDigits: 1 })} {language === 'th' ? 'กม.' : 'km'}</strong></div>
          <div className="place-actions"><a href={directions(hotel)} target="_blank" rel="noreferrer"><Navigation size={17}/>{t.route}</a><a href={`https://www.google.com/maps/search/?api=1&query=${hotel.lat}%2C${hotel.lng}`} target="_blank" rel="noreferrer"><MapPin size={17}/>{t.map}</a>{hotel.website && <a href={hotel.website} target="_blank" rel="noreferrer"><ExternalLink size={17}/>{t.website}</a>}</div>
          <a className="source-link" href={hotel.source} target="_blank" rel="noreferrer">{t.source} ↗</a>
        </div>
      </article>)}
      <p className="hotel-attribution"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a></p>
    </section>
    {gallery?.image && <ImageGallery name={gallery[language]} images={[gallery.image]} language={language as Language} onClose={() => setGallerySlug(null)}/ >}
  </main>;
}
