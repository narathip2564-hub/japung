import fs from 'node:fs/promises';

const areas = JSON.parse(await fs.readFile(new URL('../../app/places/areaSeed.json', import.meta.url)));
const outPath = new URL('./nearby_wikidata_candidates.json', import.meta.url);
const headers = { 'User-Agent': 'JapungTravelResearch/1.0 (place catalog; https://www.wikidata.org/)' };
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const existing = await fs.readFile(outPath, 'utf8').then(JSON.parse).catch(() => ({}));

async function getJson(url, retries = 3) {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await fetch(url, { headers, signal: AbortSignal.timeout(60000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      if (attempt === retries - 1) throw error;
      await sleep(3000 * (attempt + 1));
    }
  }
}

async function geocode(area) {
  const verified = {
    'takamatsu-takamatsu': { lat: '34.350781', lon: '134.046472', display_name: 'Takamatsu Station, Takamatsu, Kagawa, Japan' },
    'tottori-tottori': { lat: '35.494316', lon: '134.225378', display_name: 'Tottori Station, Tottori, Japan' },
  };
  if (verified[area.id]) return verified[area.id];
  const q = `${area.station}, ${area.city}, Japan`;
  const url = 'https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ q, format: 'jsonv2', limit: '3' });
  const results = await getJson(url);
  return results.find(row => row.category === 'railway' || row.type === 'station') ?? results[0];
}

function query(lat, lng, radius) {
  return `SELECT DISTINCT ?item ?coord ?image ?enLabel ?jaLabel ?thLabel ?enDescription ?jaDescription ?sitelinks WHERE {
  SERVICE wikibase:around {
    ?item wdt:P625 ?coord .
    bd:serviceParam wikibase:center "Point(${lng} ${lat})"^^geo:wktLiteral .
    bd:serviceParam wikibase:radius "${radius}" .
  }
  ?item wdt:P18 ?image .
  OPTIONAL { ?item rdfs:label ?enLabel FILTER(LANG(?enLabel)="en") }
  OPTIONAL { ?item rdfs:label ?jaLabel FILTER(LANG(?jaLabel)="ja") }
  OPTIONAL { ?item rdfs:label ?thLabel FILTER(LANG(?thLabel)="th") }
  OPTIONAL { ?item schema:description ?enDescription FILTER(LANG(?enDescription)="en") }
  OPTIONAL { ?item schema:description ?jaDescription FILTER(LANG(?jaDescription)="ja") }
  OPTIONAL { ?item wikibase:sitelinks ?sitelinks }
} LIMIT 600`;
}

for (const [index, area] of areas.entries()) {
  if (process.env.ONLY_AREA && process.env.ONLY_AREA !== area.id) continue;
  if (!process.env.FORCE_REFRESH && existing[area.id]?.candidates?.length) continue;
  try {
    const geo = await geocode(area);
    if (!geo) throw new Error('station not found');
    const lat = Number(geo.lat), lng = Number(geo.lon);
    const sparql = query(lat, lng, Number(process.env.SEARCH_RADIUS_KM || 12));
    const url = 'https://query.wikidata.org/sparql?' + new URLSearchParams({ query: sparql, format: 'json' });
    const data = await getJson(url);
    const candidates = data.results.bindings.map(row => Object.fromEntries(Object.entries(row).map(([key, val]) => [key, val.value])));
    existing[area.id] = { area, center: { lat, lng, display_name: geo.display_name }, candidates };
    await fs.writeFile(outPath, JSON.stringify(existing, null, 2));
    console.log(`${index + 1}/${areas.length} ${area.id}: ${candidates.length}`);
  } catch (error) {
    console.error(`${index + 1}/${areas.length} ${area.id}: ${error.message}`);
  }
  await sleep(1200);
}
