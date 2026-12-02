import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync('supabase/research/area_attractions_round2_review.json', 'utf8'));
const queries = {
  11: 'Chiba jinja', 25: 'Kyoto Imperial Palace building', 38: 'Katsurahama beach Kochi', 44: 'Aoshima Shrine Miyazaki', 56: 'HEP FIVE Osaka', 58: 'Shitennoji pagoda', 60: 'Tenryuji temple garden',
};
for (const [number, search] of Object.entries(queries)) {
  const i = Number(number), item = data[i];
  const url = new URL('https://commons.wikimedia.org/w/api.php');
  Object.entries({ action: 'query', generator: 'search', gsrsearch: search, gsrnamespace: '6', gsrlimit: '20', prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '960', format: 'json' }).forEach(([k,v]) => url.searchParams.set(k,v));
  try {
    const json = await (await fetch(url, {headers: {'User-Agent':'JapungTravelResearch/1.0 (contact: research@example.org)'}})).json();
    const pages = Object.values(json.query?.pages ?? {}).sort((a,b)=>a.index-b.index).filter(p=>p.imageinfo?.[0]?.thumburl && p.imageinfo[0].width>=900 && /\.(jpe?g|png)$/i.test(p.title) && /^(CC|Public domain|PD)/i.test(p.imageinfo[0].extmetadata?.LicenseShortName?.value ?? ''));
    console.log(i,item.wiki,'=>',pages.slice(0,10).map(p=>p.title).join(' | '));
  } catch(e) {console.log(i,'ERROR',String(e));}
}
