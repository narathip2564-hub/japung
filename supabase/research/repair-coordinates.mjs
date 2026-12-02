import fs from 'node:fs';
const path = 'supabase/research/area_attractions_round2_review.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));
const override = { 5:'Yama-dera', 8:'Ōya History Museum', 14:'Niigata City Aquarium', 15:'Toyama Glass Art Museum', 16:'Kanazawa Castle', 22:'Atsuta Shrine', 29:'Kimiidera', 30:'Tottori Castle', 31:'Shiomi Nawate', 34:'Yamaguchi Xavier Memorial Church', 38:'Katsurahama', 42:'Suizenji Jōjuen', 43:'Takasakiyama Natural Zoological Garden', 47:'Hachikō', 55:'Namba Yasaka Shrine', 62:'Tenjin Underground Shopping Center' };
const headers={'User-Agent':'JapungTravelResearch/1.0 (contact: research@example.org)'};
for (const [i,item] of data.entries()) {
  if(item.lat != null && item.source) continue;
  const name = override[i] ?? item.wiki;
  const url = new URL('https://en.wikipedia.org/w/api.php');
  Object.entries({action:'query',titles:name,redirects:'1',prop:'pageprops',format:'json'}).forEach(([k,v])=>url.searchParams.set(k,v));
  let page=Object.values((await (await fetch(url,{headers})).json()).query?.pages ?? {})[0];
  if(!page || page.missing!==undefined) {
    const search = new URL('https://en.wikipedia.org/w/api.php');
    Object.entries({action:'query',generator:'search',gsrsearch:`${name} ${item.city}`,gsrlimit:'5',prop:'pageprops',format:'json'}).forEach(([k,v])=>search.searchParams.set(k,v));
    const found=Object.values((await (await fetch(search,{headers})).json()).query?.pages ?? {}).sort((a,b)=>a.index-b.index);
    page=found.find(p=>p.pageprops?.wikibase_item);
  }
  const id=page?.pageprops?.wikibase_item;
  if(!id){console.log(i,item.wiki,'NO ITEM');continue;}
  const entity=(await (await fetch(`https://www.wikidata.org/wiki/Special:EntityData/${id}.json`,{headers})).json()).entities?.[id];
  const coordinate=entity?.claims?.P625?.[0]?.mainsnak?.datavalue?.value;
  if(!coordinate){console.log(i,item.wiki,id,'NO COORDINATE');continue;}
  item.lat=coordinate.latitude;item.lng=coordinate.longitude;
  item.source=`https://en.wikipedia.org/wiki/${encodeURIComponent(page.title).replaceAll('%2F','/')}`;
  console.log(i,item.wiki,id,item.lat,item.lng,page.title);
}
fs.writeFileSync(path,JSON.stringify(data,null,2));
