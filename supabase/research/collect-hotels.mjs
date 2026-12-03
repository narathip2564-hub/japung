import fs from 'node:fs/promises';

const areas = JSON.parse(await fs.readFile(new URL('../../app/places/areaSeed.json', import.meta.url)));
const centers = JSON.parse(await fs.readFile(new URL('./nearby_wikidata_candidates.json', import.meta.url)));
const path = new URL('./nearby_hotels_osm.json', import.meta.url);
const found = await fs.readFile(path, 'utf8').then(JSON.parse).catch(() => ({}));
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const distance = (a, b) => { const rad = Math.PI / 180, dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad; return 6371 * 2 * Math.asin(Math.sqrt(Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2)); };
const pending = areas.filter(area => !found[area.id]?.length && centers[area.id]?.center);

const groupSize = 5;
for (let start = 0; start < pending.length; start += groupSize) {
  const group = pending.slice(start, start + groupSize);
  const clauses = group.map(area => { const c = centers[area.id].center; return `nwr["tourism"="hotel"](around:4500,${c.lat},${c.lng});`; }).join('');
  const query = `[out:json][timeout:150];(${clauses});out center tags;`;
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const response = await fetch('https://ovp.dresel.systems/api-as/interpreter', { method: 'POST', headers: { 'User-Agent': 'jipoon-travel/1.0 (hotel catalog research)', 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ data: query }), signal: AbortSignal.timeout(180000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const elements = (await response.json()).elements;
      for (const area of group) {
        const center = centers[area.id].center;
        found[area.id] = elements.filter(item => {
          const lat = Number(item.lat ?? item.center?.lat), lng = Number(item.lon ?? item.center?.lon);
          return Number.isFinite(lat) && Number.isFinite(lng) && distance(center, { lat, lng }) <= 4.5;
        });
        console.log(`${area.id}: ${found[area.id].length}`);
      }
      await fs.writeFile(path, JSON.stringify(found));
      break;
    } catch (error) {
      console.error(`Group ${Math.floor(start / groupSize) + 1}, attempt ${attempt + 1}: ${error.message}`);
      if (attempt === 5) throw error;
      await sleep(30000 * (attempt + 1));
    }
  }
  await sleep(3000);
}
