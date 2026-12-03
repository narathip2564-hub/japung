import fs from 'node:fs/promises';

const input = JSON.parse(await fs.readFile(new URL('./nearby_wikidata_candidates.json', import.meta.url)));
const metadataPath = new URL('./nearby_image_metadata.json', import.meta.url);
const existing = (await Promise.all(['featured', 'expanded', 'expandedRound2'].map(async name =>
  JSON.parse(await fs.readFile(new URL(`../../app/places/${name}.json`, import.meta.url)))))).flat();
const existingByArea = new Map();
for (const place of existing) existingByArea.set(place.area, (existingByArea.get(place.area) ?? 0) + 1);
const exclude = /station|airport|runway|railway|train|tram|subway|metro|bus stop|interchange|junction|expressway|highway|national route|prefectur(?:e|al) route|road in|school|university|hospital|medical clinic|clinic|pharmacy|police|court|prison|post office|fire station|warehouse|factory|power station|office building|residential|apartment|hotel|hostel|ryokan|restaurant|company|corporation|organization|football club|sports club|election|incident|accident|disaster|earthquake|battle|siege|river in|bridge on|dam in|town in|city in|village in|prefecture of|special ward|neighborhood in|district in|municipality|person|politician|athlete|temple bell|tombstone|grave of|railway line|rail line|port in|harbour in/i;
const types = [
  [/museum|gallery|exhibition|art center|science center|aquarium/i, 8, 'พิพิธภัณฑ์และนิทรรศการ', '博物館・展示施設'],
  [/temple|shrine|sanctuary|church|cathedral|monastery/i, 8, 'วัด ศาลเจ้า หรือสถานที่สำคัญทางศาสนา', '寺社・宗教施設'],
  [/castle|fortress|historic|heritage|ruins|archaeolog|monument|memorial/i, 8, 'แหล่งประวัติศาสตร์และวัฒนธรรม', '歴史・文化スポット'],
  [/park|garden|botanical|zoo|nature reserve|forest|wetland|beach|waterfall|lake|mountain|cave/i, 7, 'สวนและแหล่งธรรมชาติ', '公園・自然スポット'],
  [/observation|tower|landmark|viewpoint|scenic|skywalk|ferris wheel/i, 7, 'จุดชมวิวและแลนด์มาร์ก', '展望・ランドマーク'],
  [/theater|theatre|concert hall|performance|stadium|arena|sports facility/i, 5, 'สถานที่จัดการแสดงหรือกิจกรรม', '公演・イベント施設'],
  [/shopping|market|department store|mall|commercial complex|amusement park|theme park|cultural center|library|public building|historic building/i, 4, 'สถานที่เดินเที่ยวและทำกิจกรรม', '街歩き・施設'],
];
const q = value => `'${String(value ?? '').replaceAll("'", "''")}'`;
const point = raw => { const m = /^Point\(([-\d.]+) ([-\d.]+)\)$/.exec(raw ?? ''); return m ? { lng: +m[1], lat: +m[2] } : null; };
const km = (a, b) => { const rad = Math.PI / 180, dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad; return 6371 * 2 * Math.asin(Math.sqrt(Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2)); };
const clean = s => String(s ?? '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0*39;|&apos;/g, "'").replace(/\s+/g, ' ').trim();
const selections = [];
const coverage = [];
for (const [areaId, data] of Object.entries(input)) {
  const center = data.center;
  const byQid = new Map();
  for (const c of data.candidates) {
    // Q1010226 has a misplaced Wikidata point; the castle's Wikipedia/OSM point is 34.57583, 136.52583.
    const id = c.item?.match(/Q\d+$/)?.[0], coord = id === 'Q1010226' ? { lat: 34.57583, lng: 136.52583 } : point(c.coord);
    const name = c.enLabel ?? c.jaLabel;
    const description = c.enDescription ?? '';
    if (!id || !coord || !name || !description || !c.image || exclude.test(description) || exclude.test(name)) continue;
    const kind = types.find(([re]) => re.test(description) || re.test(name));
    if (!kind) continue;
    const distance = km(center, coord);
    if (distance > (areaId === 'tsu-tsu' ? 20 : data.candidates.length >= 500 ? 5 : 12)) continue;
    if (existing.some(place => (place.area === areaId || areaId.endsWith(`-${place.area}`)) &&
      (place.en.toLocaleLowerCase() === name.toLocaleLowerCase() || km(coord, { lat: place.lat, lng: place.lng }) < 0.08))) continue;
    const score = kind[1] * 10 + Math.min(Number(c.sitelinks ?? 0), 100) / 5 - distance * 1.2;
    const row = { ...c, id, coord, name, kind, distance, score, areaId };
    if (!byQid.has(id) || byQid.get(id).score < score) byQid.set(id, row);
  }
  const target = Math.max(0, 20 - (existingByArea.get(areaId) ?? 0));
  const selected = [...byQid.values()].sort((a, b) => b.score - a.score).slice(0, target);
  selections.push(...selected);
  coverage.push({ area: areaId, existing: existingByArea.get(areaId) ?? 0, candidates: byQid.size, added: selected.length, total: (existingByArea.get(areaId) ?? 0) + selected.length });
}
console.log('Selected', selections.length, 'areas at 20', coverage.filter(x => x.total >= 20).length, 'short', coverage.filter(x => x.total < 20).length);

const uniqueFiles = [...new Set(selections.map(x => decodeURIComponent(x.image.split('/').pop()).replaceAll('_', ' ')))];
const metadata = await fs.readFile(metadataPath, 'utf8').then(JSON.parse).catch(() => ({}));
for (let i = 0; i < uniqueFiles.length; i += 50) {
  const pending = uniqueFiles.slice(i, i + 50).filter(name => !metadata[name]);
  if (!pending.length) continue;
  const titles = pending.map(name => `File:${name}`).join('|');
  const url = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '960', format: 'json', titles });
  for (let attempt = 0; attempt < 5; attempt++) try {
    const response = await fetch(url, { headers: { 'User-Agent': 'JapungTravelResearch/1.0 (image attribution)' }, signal: AbortSignal.timeout(60000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const pages = (await response.json()).query?.pages ?? {};
    for (const page of Object.values(pages)) {
      const info = page.imageinfo?.[0];
      if (!info) continue;
      metadata[page.title.slice(5)] = { url: info.thumburl ?? info.url, original: info.url, source: info.descriptionurl, author: clean(info.extmetadata?.Artist?.value || info.extmetadata?.Credit?.value || 'Wikimedia Commons contributor'), license: clean(info.extmetadata?.LicenseShortName?.value || info.extmetadata?.License?.value || 'See file page') };
    }
    await fs.writeFile(metadataPath, JSON.stringify(metadata));
    console.log('Commons', Math.min(i + 50, uniqueFiles.length), '/', uniqueFiles.length);
    break;
  } catch (error) {
    console.error('Commons batch', i, 'attempt', attempt + 1, error.message);
    if (attempt < 4) await new Promise(resolve => setTimeout(resolve, 15000 * (attempt + 1)));
  }
  await new Promise(resolve => setTimeout(resolve, 600));
}

const usable = selections.filter(x => metadata[decodeURIComponent(x.image.split('/').pop()).replaceAll('_', ' ')]);
await fs.writeFile(new URL('./nearby_selected_review.json', import.meta.url), JSON.stringify(usable.map(x => ({ area: x.areaId, id: x.id, name: x.name, description: x.enDescription, distance_km: +x.distance.toFixed(2), image: x.image })), null, 2));
const sql = [
  '-- Additional researched places near Japung station areas. Generated from Wikidata coordinates and Wikimedia Commons images.',
  '-- Sources are recorded per place and image. Editorial rank is an estimate, not visitor statistics.',
  '-- One place can appear in multiple adjacent area lists; slugs include the area and Wikidata ID.',
  'begin;',
  'alter table public.japung_places alter column nearest_station drop not null;',
];
const statementsByArea = new Map();
for (const x of usable) {
  const title = x.name;
  const slug = `${x.areaId}-${x.id.toLowerCase()}`;
  const image = metadata[decodeURIComponent(x.image.split('/').pop()).replaceAll('_', ' ')];
  const source = `https://www.wikidata.org/wiki/${x.id}`;
  const descriptionTh = `${title} เป็น${x.kind[2]}ใกล้${input[x.areaId].area.th} สามารถแวะชมสถานที่และบริเวณโดยรอบได้`;
  const descriptionEn = `${title}: ${x.enDescription}. Explore the site and its surroundings near ${input[x.areaId].area.en}.`;
  const descriptionJa = `${x.jaLabel ?? title}は${x.kind[3]}です。${input[x.areaId].area.ja}から周辺を散策できます。`;
  const rank = Math.max(141, 141 + Math.round(100 - x.score));
  sql.push(`insert into public.japung_places (slug, area_id, city_slug, name_th, name_en, name_ja, description_th, description_en, description_ja, image_url, source_url, nearest_station, walk_minutes, latitude, longitude, popularity_rank, popularity_basis, is_published) values (${q(slug)}, (select id from public.japung_areas where slug=${q(x.areaId)}), ${q(input[x.areaId].area.city)}, ${q(x.thLabel ?? title)}, ${q(title)}, ${q(x.jaLabel ?? title)}, ${q(descriptionTh)}, ${q(descriptionEn)}, ${q(descriptionJa)}, ${q(image.url)}, ${q(source)}, null, null, ${x.coord.lat}, ${x.coord.lng}, ${rank}, 'editorial', true) on conflict (slug) do update set area_id=excluded.area_id, name_th=excluded.name_th, name_en=excluded.name_en, name_ja=excluded.name_ja, description_th=excluded.description_th, description_en=excluded.description_en, description_ja=excluded.description_ja, image_url=excluded.image_url, source_url=excluded.source_url, latitude=excluded.latitude, longitude=excluded.longitude, popularity_rank=excluded.popularity_rank, is_published=true;`);
  sql.push(`insert into public.japung_place_images (place_id, position, image_url, original_url, source_url, author, license, alt_th, alt_en, alt_ja) values ((select id from public.japung_places where slug=${q(slug)}), 1, ${q(image.url)}, ${q(image.original)}, ${q(image.source)}, ${q(image.author)}, ${q(image.license)}, ${q(x.thLabel ?? title)}, ${q(title)}, ${q(x.jaLabel ?? title)}) on conflict (place_id, position) do update set image_url=excluded.image_url, original_url=excluded.original_url, source_url=excluded.source_url, author=excluded.author, license=excluded.license, alt_th=excluded.alt_th, alt_en=excluded.alt_en, alt_ja=excluded.alt_ja;`);
  const areaStatements = statementsByArea.get(x.areaId) ?? [];
  areaStatements.push(...sql.slice(-2));
  statementsByArea.set(x.areaId, areaStatements);
}
sql.push('commit;');
await fs.writeFile(new URL('../seeds/20261203_japung_nearby_places.sql', import.meta.url), sql.join('\n') + '\n');
const areaIds = Object.keys(input);
for (let part = 0; part < 5; part++) {
  const partAreas = areaIds.slice(part * 13, (part + 1) * 13);
  const lines = [`-- Japung nearby expansion, part ${part + 1}/5. Run after the base seed; each part is rerunnable.`, 'begin;', 'alter table public.japung_places alter column nearest_station drop not null;', ...partAreas.flatMap(id => statementsByArea.get(id) ?? []), 'commit;'];
  await fs.writeFile(new URL(`../seeds/20261203_japung_nearby_places_part_${String(part + 1).padStart(2, '0')}.sql`, import.meta.url), lines.join('\n') + '\n');
}
await fs.writeFile(new URL('./nearby_coverage.json', import.meta.url), JSON.stringify(coverage, null, 2));
console.log('Usable', usable.length, 'SQL written');
