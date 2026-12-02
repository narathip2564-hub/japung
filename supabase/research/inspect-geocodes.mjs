import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync('supabase/research/area_attractions_round2_review.json', 'utf8'));
for (const [i,item] of data.entries()) {
  if(item.lat != null) continue;
  const url = new URL('https://nominatim.openstreetmap.org/search');
  Object.entries({q:`${item.wiki}, ${item.city}, Japan`,format:'jsonv2',limit:'3'}).forEach(([k,v])=>url.searchParams.set(k,v));
  try {const res=await fetch(url,{headers:{'User-Agent':'JapungTravelResearch/1.0 (contact: research@example.org)'}}); const json=await res.json(); console.log(i,item.wiki,JSON.stringify(json.map(x=>[x.lat,x.lon,x.display_name,x.osm_type,x.osm_id])));} catch(e){console.log(i,String(e));}
  await new Promise(resolve=>setTimeout(resolve,1100));
}
