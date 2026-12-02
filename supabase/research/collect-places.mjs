import fs from 'node:fs';

const input = process.argv[2] ?? 'supabase/research/area_attractions.tsv';
const output = process.argv[3] ?? 'supabase/research/area_attractions_review.json';
const lines = fs.readFileSync(input, 'utf8').trim().split(/\r?\n/).map(x => x.split('|'));
const areas = JSON.parse(fs.readFileSync('app/places/areaSeed.json', 'utf8'));
if (lines.length !== areas.length) throw Error(`Candidate count ${lines.length} does not match area count ${areas.length}`);
const agent = { 'User-Agent': 'JapungTravelResearch/1.0 (contact: research@example.org)' };
const pages = new Map();
for (let i = 0; i < lines.length; i += 10) {
  const url = new URL('https://en.wikipedia.org/w/api.php');
  Object.entries({ action: 'query', redirects: '1', prop: 'coordinates|extracts', exintro: '1', explaintext: '1', titles: lines.slice(i, i + 10).map(x => x[0]).join('|'), format: 'json' }).forEach(([k, v]) => url.searchParams.set(k, v));
  const data = await (await fetch(url, { headers: agent })).json();
  const aliases = new Map((data.query?.redirects ?? []).map(x => [x.from, x.to]));
  for (const page of Object.values(data.query?.pages ?? {})) pages.set(page.title, page);
  for (const [from, to] of aliases) pages.set(from, pages.get(to));
}
const results = [];
for (let i = 0; i < lines.length; i++) {
  const [wiki, th, ja, search] = lines[i];
  const area = areas[i];
  const page = pages.get(wiki);
  const url = new URL('https://commons.wikimedia.org/w/api.php');
  Object.entries({ action: 'query', generator: 'search', gsrsearch: search, gsrnamespace: '6', gsrlimit: '18', prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '960', format: 'json' }).forEach(([k, v]) => url.searchParams.set(k, v));
  let data;
  try { data = await (await fetch(url, { headers: agent })).json(); } catch { data = {}; }
  const candidates = Object.values(data.query?.pages ?? {}).sort((a, b) => a.index - b.index).filter(p => {
    const x = p.imageinfo?.[0];
    const license = x?.extmetadata?.LicenseShortName?.value ?? '';
    return x?.thumburl && x.width >= 900 && /\.(jpe?g|png)$/i.test(p.title) && /^(CC|Public domain|PD)/i.test(license) && !/(map|diagram|illustration|drawing|poster|ticket|logo|stamp|menu|food|construction|interior)/i.test(p.title);
  });
  const key = search.toLowerCase().split(/\s+/).filter(x => x.length > 4 && !['japan', 'tokyo', 'kyoto', 'osaka', 'sapporo', 'park'].includes(x));
  const relevant = candidates.filter(p => key.some(word => p.title.toLowerCase().includes(word)));
  const images = relevant.slice(0, 3).map(p => { const x = p.imageinfo[0], m = x.extmetadata ?? {}; return { url: x.thumburl, original: x.url, source: `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title).replaceAll('%2F', '/')}`, author: (m.Artist?.value ?? 'Wikimedia Commons contributor').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160), license: m.LicenseShortName?.value ?? '', title: p.title }; });
  const coords = page?.coordinates?.[0];
  results.push({ area_id: area.id, city: area.city, wiki, th, en: wiki, ja, search, lat: coords?.lat ?? null, lng: coords?.lon ?? null, source: page?.missing === undefined ? `https://en.wikipedia.org/wiki/${encodeURIComponent(page?.title ?? wiki).replaceAll('%2F', '/')}` : null, extract: page?.extract?.replace(/\s+/g, ' ').trim().slice(0, 600) ?? '', images });
  if (i % 10 === 9) console.log(`researched ${i + 1}/${lines.length}`);
}
fs.writeFileSync(output, JSON.stringify(results, null, 2));
console.log('coordinates', results.filter(x => x.lat !== null).length, '3 images', results.filter(x => x.images.length >= 3).length);
console.log('missing', results.filter(x => x.lat === null || x.images.length < 3).map(x => `${x.area_id}: coords=${x.lat !== null} photos=${x.images.length}`).join('\n'));
