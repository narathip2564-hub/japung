import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync('supabase/research/area_attractions_round2_review.json', 'utf8'));
for (const [i,item] of data.entries()) {
  if(item.lat != null && item.source) continue;
  const url = new URL('https://www.wikidata.org/w/api.php');
  Object.entries({action:'wbsearchentities',search:item.wiki,language:'en',format:'json',limit:'4'}).forEach(([k,v])=>url.searchParams.set(k,v));
  try {const json=await (await fetch(url,{headers:{'User-Agent':'JapungTravelResearch/1.0 (contact: research@example.org)'}})).json(); console.log(i,item.wiki,JSON.stringify((json.search??[]).map(x=>[x.id,x.label,x.description])));} catch(e){console.log(i,String(e));}
}
