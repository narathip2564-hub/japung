import fs from 'node:fs/promises';

const areas = JSON.parse(await fs.readFile(new URL('../../app/places/areaSeed.json', import.meta.url)));
const centers = JSON.parse(await fs.readFile(new URL('./nearby_wikidata_candidates.json', import.meta.url)));
const raw = JSON.parse(await fs.readFile(new URL('./nearby_hotels_osm.json', import.meta.url)));
const existingMetadata = JSON.parse(await fs.readFile(new URL('./nearby_image_metadata.json', import.meta.url)));
const metadataPath = new URL('./hotel_image_metadata.json', import.meta.url);
const metadata = await fs.readFile(metadataPath, 'utf8').then(JSON.parse).catch(() => ({}));
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const clean = value => String(value ?? '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0*39;|&apos;/g, "'").replace(/\s+/g, ' ').trim();
const haversine = (a, b) => { const rad = Math.PI / 180, dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad; return 6371 * 2 * Math.asin(Math.sqrt(Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2)); };
const wikiImages = new Map();
for (const entry of Object.values(centers)) for (const row of entry.candidates) {
  const id = row.item?.split('/').pop();
  if (id && row.image && !wikiImages.has(id)) wikiImages.set(id, decodeURIComponent(row.image.split('/').pop()).replaceAll('_', ' '));
}
const selected = [];
const coverage = [];
for (const area of areas) {
  const center = centers[area.id]?.center;
  const candidates = [];
  for (const item of raw[area.id] ?? []) {
    const tags = item.tags ?? {};
    const lat = Number(item.lat ?? item.center?.lat), lng = Number(item.lon ?? item.center?.lon);
    const name = clean(tags['name:en'] ?? tags.name);
    const kind = tags.tourism;
    if (!name || !Number.isFinite(lat) || !Number.isFinite(lng) || kind !== 'hotel') continue;
    if (tags.love_hotel === 'yes' || tags['hotel:type'] === 'love_hotel' || /ラブホテル|love hotel/i.test(name) || tags.disused === 'yes' || tags.abandoned === 'yes' || tags.demolished === 'yes') continue;
    const distanceKm = haversine(center, { lat, lng });
    if (distanceKm > 4.5) continue;
    const websiteValue = String(tags.website ?? tags['contact:website'] ?? '').split(';')[0].trim();
    const website = /^https?:\/\/[^\s]+$/i.test(websiteValue) ? websiteValue : null;
    candidates.push({ slug: `${area.id}-${item.type}-${item.id}`, area: area.id, th: clean(tags['name:th'] ?? name), en: name, ja: clean(tags['name:ja'] ?? tags.name ?? name), kind, lat, lng, distanceKm: +distanceKm.toFixed(2), source: `https://www.openstreetmap.org/${item.type}/${item.id}`, website, wikidata: tags.wikidata ?? null });
  }
  candidates.sort((a, b) => a.distanceKm - b.distanceKm || Number(Boolean(b.website)) - Number(Boolean(a.website)));
  const distinct = [];
  const seen = new Set();
  for (const item of candidates) {
    const key = item.en.toLocaleLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]/gu, '');
    if (seen.has(key)) continue;
    seen.add(key);
    distinct.push(item);
    if (distinct.length === 12) break;
  }
  selected.push(...distinct);
  coverage.push({ area: area.id, found: candidates.length, selected: distinct.length });
}

const missingIds = [...new Set(selected.map(row => row.wikidata).filter(id => /^Q\d+$/.test(id ?? '') && !wikiImages.has(id)))];
for (let start = 0; start < missingIds.length; start += 80) {
  const query = `SELECT ?item ?image WHERE { VALUES ?item { ${missingIds.slice(start, start + 80).map(id => `wd:${id}`).join(' ')} } ?item wdt:P18 ?image . }`;
  try {
    const response = await fetch('https://query.wikidata.org/sparql?' + new URLSearchParams({ query, format: 'json' }), { headers: { 'User-Agent': 'jipoon Travel hotel catalog research' }, signal: AbortSignal.timeout(60000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    for (const row of (await response.json()).results.bindings) {
      const id = row.item.value.split('/').pop();
      if (!wikiImages.has(id)) wikiImages.set(id, decodeURIComponent(row.image.value.split('/').pop()).replaceAll('_', ' '));
    }
  } catch (error) { console.error('Wikidata image batch', start, error.message); }
}

const files = [...new Set(selected.map(row => wikiImages.get(row.wikidata)).filter(Boolean))];
for (let start = 0; start < files.length; start += 50) {
  const pending = files.slice(start, start + 50).filter(file => !metadata[file] && !existingMetadata[file]);
  if (!pending.length) continue;
  const url = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '960', format: 'json', titles: pending.map(file => `File:${file}`).join('|') });
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const response = await fetch(url, { headers: { 'User-Agent': 'jipoon Travel hotel research' }, signal: AbortSignal.timeout(60000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const pages = (await response.json()).query?.pages ?? {};
      for (const page of Object.values(pages)) {
        const image = page.imageinfo?.[0];
        if (!image) continue;
        metadata[page.title.slice(5)] = { url: image.thumburl ?? image.url, original: image.url, source: image.descriptionurl, author: clean(image.extmetadata?.Artist?.value || image.extmetadata?.Credit?.value || 'Wikimedia Commons contributor'), license: clean(image.extmetadata?.LicenseShortName?.value || image.extmetadata?.License?.value || 'See file page') };
      }
      await fs.writeFile(metadataPath, JSON.stringify(metadata));
      console.log('Commons images', Math.min(start + 50, files.length), '/', files.length);
      break;
    } catch (error) {
      console.error('Commons batch', start, error.message);
      if (attempt < 4) await sleep(15000 * (attempt + 1));
    }
  }
  await sleep(700);
}

const hotels = selected.map(({ wikidata, ...item }) => ({ ...item, image: metadata[wikiImages.get(wikidata)] ?? existingMetadata[wikiImages.get(wikidata)] ?? null }));
await fs.writeFile(new URL('../../app/hotels/hotels.json', import.meta.url), JSON.stringify(hotels, null, 2));
await fs.writeFile(new URL('./hotel_coverage.json', import.meta.url), JSON.stringify(coverage, null, 2));
console.log('Hotels', hotels.length, 'areas', coverage.filter(row => row.selected > 0).length, 'with photos', hotels.filter(row => row.image).length);
