'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, MapPin, Search, X } from 'lucide-react';
import type { Language } from '../i18n';

type Area = { id: string; th: string; en: string; ja: string; city: string; station: string };
const normalize = (value: string) => value.toLocaleLowerCase().normalize('NFKC').replace(/ย่าน|สถานี|area|station|駅周辺|駅/g, '').replace(/[\s\-_]+/g, ' ').trim();

export default function TripCatalogSearch({ language, label, query, onQuery, areas, selectedArea, onSelect }: {
  language: Language;
  label: string;
  query: string;
  onQuery: (value: string) => void;
  areas: Area[];
  selectedArea: string;
  onSelect: (area: Area | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const words = normalize(query).split(' ').filter(Boolean);
  const matches = areas.filter(area => {
    const text = normalize([area.th, area.en, area.ja, area.city, area.station, area.id].join(' '));
    return words.every(word => text.includes(word));
  });
  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);
  const empty = language === 'th' ? 'ไม่พบย่าน ลองค้นชื่ออื่น' : language === 'ja' ? 'エリアが見つかりません' : 'No areas found. Try another name.';
  const clearLabel = language === 'th' ? 'ล้างย่านที่เลือก' : language === 'ja' ? '選択したエリアを解除' : 'Clear selected area';
  return <div className="trip-search-wrap">
    <div className="trip-search" ref={root}>
      <Search size={19} aria-hidden="true"/>
      <input aria-label={label} value={query} placeholder={label} autoComplete="off" onFocus={event => { event.currentTarget.select(); setOpen(true); }} onChange={event => { onQuery(event.target.value); setOpen(true); }} onKeyDown={event => { if (event.key === 'Escape') setOpen(false); if (event.key === 'Enter' && open && matches[0]) { onSelect(matches[0]); setOpen(false); } }}/>
      <button type="button" aria-label={open ? (language === 'th' ? 'ปิดรายการย่าน' : 'Close areas') : (language === 'th' ? 'แสดงรายการย่าน' : 'Show areas')} aria-expanded={open} onClick={() => setOpen(value => !value)}>{open ? <X size={18}/> : <ChevronDown size={18}/>}</button>
      {open && <div className="trip-search-options" role="listbox" aria-label={label}>
        {matches.map(area => <button type="button" role="option" aria-selected={selectedArea === area.id} key={area.id} onClick={() => { onSelect(area); setOpen(false); }}><MapPin size={17} aria-hidden="true"/><span><strong>{area[language]}</strong><small>{area.en}</small></span></button>)}
        {!matches.length && <p>{empty}</p>}
      </div>}
    </div>
    {selectedArea && <button className="trip-clear-area" type="button" aria-label={clearLabel} onClick={() => onSelect(null)}><MapPin size={14}/>{areas.find(item => item.id === selectedArea)?.[language]}<X size={14}/></button>}
  </div>;
}
