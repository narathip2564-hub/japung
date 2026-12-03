'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BedDouble, CalendarDays, Download, GripVertical, MapPinned, Plus, TrainFront, Trash2, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../LanguageProvider';
import featured from '../places/featured.json';
import expanded from '../places/expanded.json';
import expandedRound2 from '../places/expandedRound2.json';
import areas from '../places/areaSeed.json';
import hotels from '../hotels/hotels.json';
import { stickerData, type ItemType } from './illustrations';
import { makePosterPages, type PosterItem } from './poster';
import { estimatedMinutes, formatTravelDuration, knownTrainLines, suggestedTrainRoute, type TransportMode, type TravelChoice } from './travel';
import TravelControls from './TravelControls';
import TripCatalogSearch from './TripCatalogSearch';
import './trip.css';

type Item = { key:string; slug:string; type:ItemType; area:string; th:string; en:string; ja:string; image?:string|null; imageCredit?:string; lat:number|null; lng:number|null; station:string };
type Entry = { id:string; key:string; day:number; slot:string; time:string; cell?:number };
const slots=['morning','afternoon','evening'];
const dictionaries={
  th:{title:'จัดทริปในแบบของคุณ',subtitle:'เลือกสถานที่เที่ยวและที่พัก ลากลงวันและช่วงเวลาที่อยากไป แล้วสร้างภาพทริปน่ารัก ๆ ได้เลย',tripName:'ชื่อทริป',tripNamePlaceholder:'เช่น โตเกียว 5 วันกับเพื่อน',start:'วันเริ่มทริป',days:'จำนวนวัน',places:'สถานที่เที่ยว',hotels:'ที่พัก',search:'ค้นหาย่านในญี่ปุ่น',area:'ทุกย่าน',add:'เพิ่ม',more:'ดูเพิ่มเติม',morning:'เช้า',afternoon:'บ่าย',evening:'เย็น',day:'วันที่',drop:'ลากรายการมาวาง หรือเลือกสถานที่จากด้านซ้าย',empty:'ยังไม่มีรายการ',create:'สร้างภาพทริป',creating:'กำลังสร้างภาพ...',download:'ดาวน์โหลด PNG',close:'ปิด',remove:'ลบ',move:'ย้ายไป',saved:'บันทึกแผนอัตโนมัติในเครื่องนี้',error:'สร้างภาพไม่สำเร็จ กรุณาลองอีกครั้ง',catalog:'เลือกสถานที่',poster:'ภาพทริปของคุณ',count:'รายการ',pageLabel:'หน้า',downloadPage:'ดาวน์โหลดภาพ A4',loadingPoster:'กำลังวาดแผนที่ทริปของคุณ…',travel:'การเดินทาง',train:'รถไฟ',bus:'รถบัส/รถทัวร์',taxi:'แท็กซี่',railLine:'สายรถไฟ / เส้นทาง',linePlaceholder:'เลือกสายรถไฟ',estimate:'ประมาณ',minutes:'นาที',estimateUnavailable:'ไม่มีพิกัดสำหรับประมาณเวลา',estimateNote:'คำนวณคร่าว ๆ จากระยะทางตรง ไม่ใช่เวลาเดินทางจริง'},
  en:{title:'Plan your Japan trip',subtitle:'Choose places and stays, drag them into each day and time, then make a cute trip poster.',tripName:'Trip name',tripNamePlaceholder:'e.g. Five days in Tokyo',start:'Start date',days:'Number of days',places:'Places',hotels:'Stays',search:'Search areas in Japan',area:'All areas',add:'Add',more:'Show more',morning:'Morning',afternoon:'Afternoon',evening:'Evening',day:'Day',drop:'Drag an item here or add from the list',empty:'No items yet',create:'Create trip poster',creating:'Creating poster...',download:'Download PNG',close:'Close',remove:'Remove',move:'Move to',saved:'Your draft is saved on this device',error:'Could not create the poster. Please try again.',catalog:'Explore the catalog',poster:'Your trip poster',count:'items',pageLabel:'Page',downloadPage:'Download A4 image',loadingPoster:'Drawing your trip poster…',travel:'Travel',train:'Train',bus:'Bus / coach',taxi:'Taxi',railLine:'Train line / route',linePlaceholder:'Choose a train line',estimate:'About',minutes:'min',estimateUnavailable:'Coordinates unavailable for an estimate',estimateNote:'Rough estimate from straight-line distance, not a live route'},
  ja:{title:'自分だけの旅を計画',subtitle:'観光スポットとホテルを選び、日付と時間帯にドラッグして旅の画像を作りましょう。',tripName:'旅の名前',tripNamePlaceholder:'例：東京5日間',start:'開始日',days:'日数',places:'観光スポット',hotels:'宿泊先',search:'日本のエリアを検索',area:'すべてのエリア',add:'追加',more:'もっと見る',morning:'午前',afternoon:'午後',evening:'夕方',day:'日目',drop:'ここにドラッグ、または左の一覧から追加',empty:'予定はまだありません',create:'旅の画像を作成',creating:'画像を作成中...',download:'PNGをダウンロード',close:'閉じる',remove:'削除',move:'移動先',saved:'プランはこの端末に自動保存されます',error:'画像を作成できませんでした。もう一度お試しください。',catalog:'場所を探す',poster:'旅の画像',count:'件',pageLabel:'ページ',downloadPage:'A4画像をダウンロード',loadingPoster:'旅の画像を作成中…',travel:'移動',train:'電車',bus:'バス',taxi:'タクシー',railLine:'路線・経路',linePlaceholder:'路線を選択',estimate:'約',minutes:'分',estimateUnavailable:'座標がないため推定できません',estimateNote:'直線距離からの概算です。実際の所要時間とは異なります'}
};
const areaNames=new Map(areas.map(a=>[a.id,a]));
const localPlaces=[...featured,...expanded,...expandedRound2].map(p=>({key:`place:${p.slug}`,slug:p.slug,type:'place' as const,area:areaNames.has(p.area)?p.area:`${p.city}-${p.area}`,th:p.th,en:p.en,ja:p.ja,image:p.images?.[0]?.url,imageCredit:p.images?.[0]?`${p.images[0].author} · ${p.images[0].license} · Wikimedia Commons`:undefined,lat:p.lat,lng:p.lng,station:p.station||''}));
const hotelItems=hotels.map(h=>({key:`hotel:${h.slug}`,slug:h.slug,type:'hotel' as const,area:h.area,th:h.th,en:h.en,ja:h.ja,image:h.image?.url,imageCredit:h.image?`${h.image.author} · ${h.image.license} · Wikimedia Commons`:undefined,lat:h.lat,lng:h.lng,station:areaNames.get(h.area)?.station||''}));
const uniqueLocal=Array.from(new Map(localPlaces.map(p=>[p.key,p])).values());
const initialItems:Item[]=[...uniqueLocal,...hotelItems];
function id() { return typeof crypto!=='undefined'&&'randomUUID' in crypto?crypto.randomUUID():`${Date.now()}-${Math.random()}`; }
function safeDraft(raw:string|null){try{if(!raw)return null;const value=JSON.parse(raw);if(typeof value!=='object'||!value)return null;return value as {title?:string;startDate?:string;days?:number;entries?:Entry[];travel?:Record<string,TravelChoice>};}catch{return null;}}

export default function TripPage(){
  const {language}=useLanguage();const t=dictionaries[language];
  const [items,setItems]=useState<Item[]>(initialItems),[tab,setTab]=useState<ItemType>('place'),[query,setQuery]=useState(''),[area,setArea]=useState(''),[visible,setVisible]=useState(36);
  const [title,setTitle]=useState(''),[startDate,setStartDate]=useState(''),[days,setDays]=useState(3),[entries,setEntries]=useState<Entry[]>([]),[target,setTarget]=useState({day:1,slot:'morning'}),[travel,setTravel]=useState<Record<string,TravelChoice>>({});
  const [ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[posterUrls,setPosterUrls]=useState<string[]>([]),[posterPage,setPosterPage]=useState(0);const posterRef=useRef<string[]>([]);
  useEffect(()=>{const draft=safeDraft(localStorage.getItem('jipoon-trip-draft-v1'));if(draft){setTitle(typeof draft.title==='string'?draft.title:'');setStartDate(typeof draft.startDate==='string'?draft.startDate:'');setDays(Number.isInteger(draft.days)&&draft.days!>=1&&draft.days!<=10?draft.days!:3);setEntries(Array.isArray(draft.entries)?draft.entries.filter(e=>e&&typeof e.id==='string'&&typeof e.key==='string'&&Number.isInteger(e.day)&&e.day>=1&&e.day<=10&&slots.includes(e.slot)&&typeof e.time==='string').sort((a,b)=>a.day-b.day||slots.indexOf(a.slot)-slots.indexOf(b.slot)||(a.cell||0)-(b.cell||0)).map(({cell,...entry})=>entry):[]);if(draft.travel&&typeof draft.travel==='object')setTravel(Object.fromEntries(Object.entries(draft.travel).filter(([,choice])=>choice&&['train','bus','taxi'].includes(choice.mode)&&typeof choice.line==='string')));}setReady(true);},[]);
  useEffect(()=>{if(ready)localStorage.setItem('jipoon-trip-draft-v1',JSON.stringify({title,startDate,days,entries,travel}));},[ready,title,startDate,days,entries,travel]);
  useEffect(() => {
    let active = true;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return;
    const headers = { apikey: key, Authorization: `Bearer ${key}` };
    const fetchAll = async <T,>(path: string): Promise<T[]> => {
      const all: T[] = [];
      for (let offset = 0; ; offset += 500) {
        const response = await fetch(`${url}/rest/v1/${path}&limit=500&offset=${offset}`, { headers });
        if (!response.ok) throw new Error('catalog');
        const page = await response.json() as T[];
        all.push(...page);
        if (page.length < 500) return all;
      }
    };
    async function load() {
      try {
        type Row = { id: string; area_id: string | null; slug: string; city_slug: string; name_th: string; name_en: string; name_ja: string; latitude: number | null; longitude: number | null; nearest_station: string | null };
        type Photo = { place_id: string; image_url: string; position: number; author: string; license: string };
        type AreaRow = { id: string; slug: string };
        const [rows, photos, areaRows] = await Promise.all([
          fetchAll<Row>('japung_places?select=id,area_id,slug,city_slug,name_th,name_en,name_ja,latitude,longitude,nearest_station&order=popularity_rank.asc,slug.asc'),
          fetchAll<Photo>('japung_place_images?select=place_id,image_url,position,author,license&order=place_id.asc,position.asc'),
          fetchAll<AreaRow>('japung_areas?select=id,slug&order=sort_order.asc'),
        ]);
        const areaById = new Map(areaRows.map(row => [row.id, row.slug]));
        const localByKey = new Map(uniqueLocal.map(item => [item.key, item]));
        const firstPhoto = new Map<string, Photo>();
        for (const photo of photos) if (photo.image_url && !firstPhoto.has(photo.place_id)) firstPhoto.set(photo.place_id, photo);
        const remote: Item[] = rows.filter(row => row.slug).map(row => {
          const local = localByKey.get(`place:${row.slug}`);
          const slugBase = row.slug.replace(/-q\d+$/, '');
          const inferred = areas.find(item => slugBase === item.id || slugBase.startsWith(`${item.id}-`));
          const areaId = (row.area_id && areaById.get(row.area_id)) || local?.area || inferred?.id || row.city_slug || '';
          const photo = firstPhoto.get(row.id);
          return {
            key: `place:${row.slug}`, slug: row.slug, type: 'place', area: areaId,
            th: row.name_th || row.name_en || row.slug,
            en: row.name_en || row.name_th || row.slug,
            ja: row.name_ja || row.name_en || row.slug,
            image: photo?.image_url || local?.image,
            imageCredit: photo ? `${photo.author} · ${photo.license} · Wikimedia Commons` : local?.imageCredit,
            lat: row.latitude, lng: row.longitude,
            station: row.nearest_station || areaNames.get(areaId)?.station || '',
          };
        });
        if (active && remote.length) setItems(Array.from(new Map([...uniqueLocal, ...remote, ...hotelItems].map(item => [item.key, item])).values()));
      } catch { /* Bundled places and hotels remain available. */ }
    }
    load();
    return () => { active = false; };
  }, []);
  useEffect(()=>()=>{posterRef.current.forEach(url=>URL.revokeObjectURL(url));},[]);
  const byKey=useMemo(()=>new Map(items.map(item=>[item.key,item])),[items]);
  const filtered=useMemo(()=>items.filter(item=>item.type===tab&&(!area||item.area===area)),[items,tab,area]);
  const name=(item:Item)=>item[language]||item.en||item.th;
  const areaLabel=(id:string)=>{const found=areaNames.get(id);return found?.[language]||id.replaceAll('-',' ');};
  const add=(key:string,day=target.day,slot=target.slot)=>{setEntries(prev=>[...prev,{id:id(),key,day,slot,time:''}]);};
  const move=(entryId:string,day:number,slot:string,before?:string)=>setEntries(prev=>{const item=prev.find(e=>e.id===entryId);if(!item)return prev;const next=prev.filter(e=>e.id!==entryId);const updated={...item,day,slot};const position=before?next.findIndex(e=>e.id===before):-1;if(position<0)next.push(updated);else next.splice(position,0,updated);return next;});
  const drag=(event:React.DragEvent,payload:{key?:string;id?:string})=>{event.dataTransfer.setData('application/jipoon-trip',JSON.stringify(payload));event.dataTransfer.setData('text/plain',JSON.stringify(payload));event.dataTransfer.effectAllowed='copyMove';};
  const drop=(event:React.DragEvent,day:number,slot:string,before?:string)=>{event.preventDefault();event.stopPropagation();try{const raw=event.dataTransfer.getData('application/jipoon-trip')||event.dataTransfer.getData('text/plain');const payload=JSON.parse(raw) as {key?:string;id?:string};if(payload.id)move(payload.id,day,slot,before);else if(payload.key&&byKey.has(payload.key))add(payload.key,day,slot);}catch{/* unrelated drag */}};
  const create=async()=>{
    setBusy(true);setError('');
    try{
      await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
      const ordered=entries.filter(e=>e.day<=days).sort((a,b)=>a.day-b.day||slots.indexOf(a.slot)-slots.indexOf(b.slot));
      const posterItems:PosterItem[]=ordered.map((entry,index):PosterItem|null=>{
        const item=byKey.get(entry.key);if(!item)return null;
        const previous=index>0&&ordered[index-1].day===entry.day?byKey.get(ordered[index-1].key):null;
        const choice=travel[entry.id];const mode=choice?.mode||'train';
        const minutes=previous?estimatedMinutes(previous,item,mode):null;
        const line=previous&&mode==='train'?(choice?.line??suggestedTrainRoute(previous,item)):'';
        const travelBefore=previous?{mode,modeLabel:t[mode],duration:minutes===null?t.estimateUnavailable:`${t.estimate} ${formatTravelDuration(minutes,language)}`,line}:undefined;
        return {id:entry.id,slug:item.slug,type:item.type,name:name(item),time:entry.time,slot:entry.slot,day:entry.day,image:item.image,imageCredit:item.imageCredit,travelBefore};
      }).filter((value):value is PosterItem=>value!==null);
      const blobs=await makePosterPages({title,startDate,days,items:posterItems,slotNames:{morning:t.morning,afternoon:t.afternoon,evening:t.evening}});
      posterRef.current.forEach(url=>URL.revokeObjectURL(url));
      const urls=blobs.map(blob=>URL.createObjectURL(blob));posterRef.current=urls;setPosterUrls(urls);setPosterPage(0);
    }catch{setError(t.error);}finally{setBusy(false);}
  };
  const closePoster=()=>{posterRef.current.forEach(url=>URL.revokeObjectURL(url));posterRef.current=[];setPosterUrls([]);setPosterPage(0);};
  const changeDays=(value:number)=>{const next=Math.min(10,Math.max(1,value||1));setDays(Math.max(next,...entries.map(e=>e.day),1));};
  const renderTravel=(previous:Entry,current:Entry)=>{
    const from=byKey.get(previous.key),to=byKey.get(current.key);
    if(!from||!to)return null;
    const choice=travel[current.id];const mode=choice?.mode||'train';
    const suggestedLine=suggestedTrainRoute(from,to);
    const line=choice?.line??suggestedLine;
    const lineOptions=Array.from(new Set([suggestedLine,...knownTrainLines,...(choice?.line?[choice.line]:[])].filter(Boolean)));
    const minutes=estimatedMinutes(from,to,mode);
    return <div className="trip-travel" key={`travel-${current.id}`} aria-label={`${t.travel} ${name(from)} ${name(to)}`}>
      <div className="trip-travel-heading"><span className="trip-travel-icon" aria-hidden="true">↳</span><strong>{t.travel}</strong><span className="trip-travel-estimate">{minutes===null?t.estimateUnavailable:`${t.estimate} ${formatTravelDuration(minutes,language)}`}</span></div>
      <small className="trip-travel-places">{name(from)} → {name(to)}</small>
      <TravelControls mode={mode} line={line} lineOptions={lineOptions} labels={t} onModeChange={value=>setTravel(prev=>({...prev,[current.id]:{mode:value,line:prev[current.id]?.line??suggestedLine}}))} onLineChange={value=>setTravel(prev=>({...prev,[current.id]:{mode:'train',line:value}}))}/>
    </div>;
  };
  const renderSlot=(day:number,slot:string)=>{
    const slotEntries=entries.filter(e=>e.day===day&&e.slot===slot);
    const dayEntries=entries.filter(e=>e.day===day).sort((a,b)=>slots.indexOf(a.slot)-slots.indexOf(b.slot));
    return <div className="trip-slot" key={slot}>
      <div className="trip-slot-title"><span className={`trip-slot-dot ${slot}`}/>{t[slot as keyof typeof t]}</div>
      <div className="trip-cell" onDragOver={e=>e.preventDefault()} onDrop={e=>drop(e,day,slot)}>
        {slotEntries.map(entry=>{const item=byKey.get(entry.key);if(!item)return null;const index=dayEntries.findIndex(value=>value.id===entry.id);return <div className="trip-stop" key={entry.id}>{index>0&&renderTravel(dayEntries[index-1],entry)}<article className="trip-planned-card" draggable onDragStart={e=>drag(e,{id:entry.id})} onDragOver={e=>e.preventDefault()} onDrop={e=>drop(e,day,slot,entry.id)}><GripVertical size={17} className="trip-grip"/><img src={item.image||stickerData(item.slug,item.type)} alt="" loading="lazy" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=stickerData(item.slug,item.type)}}/><div className="trip-planned-detail"><strong>{name(item)}</strong><small>{item.type==='hotel'?t.hotels:t.places} · {areaLabel(item.area)}</small><div className="trip-entry-controls"><input type="time" aria-label={`${name(item)} time`} value={entry.time} onChange={e=>setEntries(prev=>prev.map(v=>v.id===entry.id?{...v,time:e.target.value}:v))}/><select aria-label={`${t.move} ${name(item)}`} value={`${day}-${slot}`} onChange={e=>{const [d,s]=e.target.value.split('-');move(entry.id,Number(d),s)}}>{Array.from({length:days},(_,i)=>slots.map(s=><option key={`${i+1}-${s}`} value={`${i+1}-${s}`}>{t.day} {i+1} · {t[s as keyof typeof t]}</option>))}</select></div></div><button type="button" className="trip-remove" aria-label={`${t.remove} ${name(item)}`} onClick={()=>setEntries(prev=>prev.filter(v=>v.id!==entry.id))}><Trash2 size={16}/></button></article></div>;})}
        <button type="button" className="trip-drop-hint" onClick={()=>setTarget({day,slot})}>{t.drop}</button>
      </div>
    </div>;
  };
  return <main className="trip-page"><section className="trip-hero"><div className="trip-hero-copy"><span className="trip-kicker"><CalendarDays size={17}/> JIPOON TRIP STUDIO</span><h1>{t.title}</h1><p>{t.subtitle}</p></div><div className="trip-hero-scene" aria-hidden="true"><div className="trip-sun"/><div className="trip-fuji"/><span className="trip-petal p1">✿</span><span className="trip-petal p2">✿</span><span className="trip-petal p3">✿</span><div className="trip-torii">⛩</div></div></section>
    <section className="trip-settings" aria-label={t.title}><label>{t.tripName}<input value={title} onChange={e=>setTitle(e.target.value)} maxLength={55} placeholder={t.tripNamePlaceholder}/></label><div className="trip-start-field"><label htmlFor="trip-start-date">{t.start}</label><div className="trip-date-control"><input id="trip-start-date" type="date" value={startDate} onInput={e=>setStartDate(e.currentTarget.value)} onChange={e=>setStartDate(e.target.value)}/>{startDate&&<button type="button" aria-label={language==='th'?'ล้างวันเริ่มทริป':language==='ja'?'開始日をクリア':'Clear start date'} onClick={()=>setStartDate('')}><X size={17}/></button>}</div></div><label>{t.days}<input type="number" min="1" max="10" value={days} onChange={e=>changeDays(Number(e.target.value))}/></label><p>{t.saved}</p></section>
    <div className="trip-workspace"><aside className="trip-catalog"><div className="trip-panel-heading"><h2>{t.catalog}</h2><span>{filtered.length} {t.count}</span></div><div className="trip-tabs"><button type="button" className={tab==='place'?'selected':''} onClick={()=>{setTab('place');setVisible(36)}}><MapPinned size={17}/>{t.places}</button><button type="button" className={tab==='hotel'?'selected':''} onClick={()=>{setTab('hotel');setVisible(36)}}><BedDouble size={17}/>{t.hotels}</button></div><div className="trip-filters"><TripCatalogSearch language={language} label={t.search} query={query} onQuery={value=>{setQuery(value);setArea('');setVisible(36)}} areas={areas} selectedArea={area} onSelect={selected=>{setArea(selected?.id||'');setQuery(selected?.[language]||'');setVisible(36)}}/></div><div className="trip-add-target"><select aria-label={t.day} value={target.day} onChange={e=>setTarget(v=>({...v,day:Number(e.target.value)}))}>{Array.from({length:days},(_,i)=><option key={i} value={i+1}>{t.day} {i+1}</option>)}</select><select aria-label={t.move} value={target.slot} onChange={e=>setTarget(v=>({...v,slot:e.target.value}))}>{slots.map(slot=><option key={slot} value={slot}>{t[slot as keyof typeof t]}</option>)}</select></div><div className="trip-catalog-list">{(area?filtered:filtered.slice(0,visible)).map(item=><article key={item.key} className="trip-library-card" draggable onDragStart={e=>drag(e,{key:item.key})}><img src={item.image||stickerData(item.slug,item.type)} alt="" loading="lazy" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=stickerData(item.slug,item.type)}}/><div><strong>{name(item)}</strong><small>{areaLabel(item.area)}</small></div><button type="button" aria-label={`${t.add} ${name(item)}`} onClick={()=>add(item.key)}><Plus size={16}/></button></article>)}{!area&&filtered.length>visible&&<button className="trip-more" type="button" onClick={()=>setVisible(v=>v+36)}>{t.more}</button>}</div></aside>
    <section className="trip-itinerary"><div className="trip-panel-heading"><h2>{t.title}</h2><div className="trip-heading-actions"><span>{entries.length} {t.count}</span><button type="button" className="trip-clear-plan" disabled={busy} onClick={()=>{if(window.confirm(language==='th'?'ล้างแผนทริปทั้งหมด รวมชื่อทริป วันที่ และการเดินทาง?':'Clear the entire trip?')){setEntries([]);setTravel({});setTitle('');setStartDate('');setDays(3);setTarget({day:1,slot:'morning'});closePoster();setError('')}}}><Trash2 size={15}/>{language==='th'?'เคลียร์ข้อมูล':language==='ja'?'クリア':'Clear trip'}</button></div></div>{Array.from({length:days},(_,index)=>{const day=index+1;const date=startDate?new Date(`${startDate}T12:00:00`):null;date?.setDate(date.getDate()+index);return <article className="trip-day" key={day}><header><span>{t.day} {day}</span>{date&&<time>{date.toLocaleDateString(language==='th'?'th-TH':language==='ja'?'ja-JP':'en-US',{day:'numeric',month:'short'})}</time>}</header>{slots.map(slot=>renderSlot(day,slot))}</article>})}<div className="trip-create-bar"><p className="trip-estimate-note">{t.estimateNote}</p><button type="button" onClick={create} disabled={busy||entries.length===0}>{busy?t.creating:t.create}</button>{error&&<p role="alert">{error}</p>}</div></section></div>
    {busy&&typeof document!=='undefined'&&createPortal(<div className="trip-loading-backdrop" role="status" aria-live="polite"><div className="trip-loading-card"><div className="trip-loading-road"><TrainFront size={34}/></div><strong>{t.loadingPoster}</strong><span className="trip-loading-dots"><i/><i/><i/></span></div></div>,document.body)}
    {posterUrls.length>0&&typeof document!=='undefined'&&createPortal(<div className="trip-modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)closePoster()}}><section className="trip-modal" role="dialog" aria-modal="true" aria-label={t.poster}><div className="trip-modal-header"><div><h2>{t.poster}</h2><small>A4 · {t.pageLabel} {posterPage+1} / {posterUrls.length}</small></div><button type="button" aria-label={t.close} onClick={closePoster}><X size={20}/></button></div><div className="trip-poster-preview"><img src={posterUrls[posterPage]} alt={`${t.poster} ${t.pageLabel} ${posterPage+1}`}/></div><div className="trip-modal-actions">{posterUrls.length>1&&<div className="trip-page-nav"><button type="button" aria-label="Previous page" disabled={posterPage===0} onClick={()=>setPosterPage(value=>value-1)}>‹</button><span>{posterPage+1} / {posterUrls.length}</span><button type="button" aria-label="Next page" disabled={posterPage===posterUrls.length-1} onClick={()=>setPosterPage(value=>value+1)}>›</button></div>}<a href={posterUrls[posterPage]} download={`jipoon-trip-${String(posterPage+1).padStart(2,'0')}.png`}><Download size={18}/>{t.downloadPage}</a></div></section></div>,document.body)}
  </main>;
}
