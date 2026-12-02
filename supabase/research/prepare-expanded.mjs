import fs from 'node:fs';

const input = process.argv[2] ?? 'supabase/research/area_attractions_review.json';
const outputJSON = process.argv[3] ?? 'app/places/expanded.json';
const outputSQL = process.argv[4] ?? 'supabase/seeds/20261202_japung_more_places.sql';
const rankStart = Number(process.argv[5] ?? '11');
const reviewed = JSON.parse(fs.readFileSync(input, 'utf8'));
const areas = JSON.parse(fs.readFileSync('app/places/areaSeed.json', 'utf8'));
const quote = value => value == null ? 'null' : `'${String(value).replaceAll("'", "''")}'`;
const slugify = text => text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function kind(name) {
  if (/castle|fort|ruin/i.test(name)) return ['ชมสถาปัตยกรรมและเรื่องราวประวัติศาสตร์ของเมือง พร้อมเดินเล่นในบริเวณรอบปราสาท', 'Explore the castle architecture, local history and surrounding grounds.', '城の建築や地域の歴史に触れ、周辺を散策できます。'];
  if (/shrine|jingu|jinja/i.test(name)) return ['สัมผัสบรรยากาศศาลเจ้าญี่ปุ่นและเดินชมอาคารกับทางเดินโดยรอบ', 'Visit a Japanese shrine and explore its buildings and approach.', '神社の建物や参道を歩き、日本の文化に触れられます。'];
  if (/temple|zenko|tofu|ruriko|pagoda/i.test(name)) return ['ชมวัดและงานสถาปัตยกรรมดั้งเดิม พร้อมเดินสำรวจบริเวณรอบวัด', 'Explore the temple architecture and grounds.', '寺院の建築と境内をゆっくり巡れます。'];
  if (/park|garden|kairaku|kenroku|koraku|sengan/i.test(name)) return ['เดินเล่นชมสวนและธรรมชาติที่เปลี่ยนไปตามฤดูกาล เหมาะกับการพักระหว่างเที่ยวเมือง', 'Walk through gardens and seasonal scenery, a relaxing stop during a city trip.', '季節ごとの景色を楽しみながら、園内を散策できます。'];
  if (/tower|sky|harukas/i.test(name)) return ['ชมวิวเมืองจากมุมสูง และสำรวจย่านโดยรอบ', 'Enjoy city views from above and explore the surrounding district.', '高い場所から街を眺め、周辺エリアも楽しめます。'];
  if (/market|ichiba|canal city|grand front|chinatown|akihabara|susukino|amerikamura|sunshine/i.test(name)) return ['เดินชมร้านค้า อาหาร และบรรยากาศของย่านยอดนิยม', 'Explore the shops, food and street atmosphere of this popular district.', 'お店やグルメ、街歩きの雰囲気を楽しめます。'];
  if (/museum|aquarium|kaikan/i.test(name)) return ['แวะชมนิทรรศการและเรียนรู้เรื่องราวของท้องถิ่น เหมาะกับการเที่ยวแบบสบาย ๆ', 'Discover exhibits and local stories at a relaxed pace.', '展示を見ながら、地域の文化や自然について学べます。'];
  if (/bridge|canal|harbor|waterfront/i.test(name)) return ['เดินชมวิวริมน้ำและถ่ายภาพจุดเด่นของเมือง', 'Walk by the water and photograph a well-known city landmark.', '水辺を歩きながら、街の名所を写真に収められます。'];
  return ['เดินชมจุดเด่นของย่านและบรรยากาศท้องถิ่น เหมาะกับการแวะเที่ยวระหว่างวัน', 'Explore a local landmark and the surrounding neighborhood.', '地域の名所と街の雰囲気を楽しめます。'];
}
const result = reviewed.map((item, index) => {
  if (item.lat == null || item.lng == null || item.images.length !== 3 || !item.source) throw Error(`Incomplete ${item.area_id}`);
  const area = areas.find(a => a.id === item.area_id);
  const [thai, english, japanese] = kind(item.wiki);
  const firstSentence = item.extract.match(/^(.{35,240}?[.!?])(?:\s|$)/)?.[1] ?? '';
  return {
    slug: `${item.city}-${slugify(item.en)}`, city: item.city, area: area.id, th: item.th, en: item.en, ja: item.ja,
    description_th: `${item.th}เป็นสถานที่แนะนำเมื่อเริ่มเที่ยวจาก${area.th} ${thai}`,
    description_en: firstSentence && !/\[|\{/.test(firstSentence) ? firstSentence : `${item.en} is a landmark in ${item.city}. ${english}`,
    description_ja: `${item.ja}は${area.ja}から出かけたい観光スポットです。${japanese}`,
    lat: item.lat, lng: item.lng, station: '', walk: 0, source: item.source, rank: rankStart + index, images: item.images,
  };
});
if (new Set(result.map(x => x.slug)).size !== result.length) throw Error('Duplicate place slugs');
fs.writeFileSync(outputJSON, JSON.stringify(result, null, 2));

let sql = `-- Japung Travel researched expansion: ${result.length} additional attractions, ${result.length * 3} Commons images.\n-- Run 20261202_japung_featured_places.sql first.\n-- Editorial popularity_rank is NOT measured attendance.\n-- Sources: per-place Wikipedia/Wikidata URL and per-image Wikimedia Commons file URL.\n-- Image author and license are stored for visible attribution.\n-- The selected area's station is an origin; a destination station is not asserted until verified.\n\nbegin;\nalter table public.japung_places alter column nearest_station drop not null;\n\ninsert into public.japung_places (slug, area_id, city_slug, name_th, name_en, name_ja, description_th, description_en, description_ja, image_url, source_url, nearest_station, walk_minutes, latitude, longitude, popularity_rank, popularity_basis, is_published) values\n`;
sql += result.map(x => `(${[x.slug].map(quote)}, (select id from public.japung_areas where slug=${quote(x.area)}), ${[x.city,x.th,x.en,x.ja,x.description_th,x.description_en,x.description_ja,x.images[0].url,x.source].map(quote).join(', ')}, null, null, ${x.lat}, ${x.lng}, ${x.rank}, 'editorial', true)`).join(',\n');
sql += `\non conflict (slug) do update set area_id=excluded.area_id, city_slug=excluded.city_slug, name_th=excluded.name_th, name_en=excluded.name_en, name_ja=excluded.name_ja, description_th=excluded.description_th, description_en=excluded.description_en, description_ja=excluded.description_ja, image_url=excluded.image_url, source_url=excluded.source_url, latitude=excluded.latitude, longitude=excluded.longitude, popularity_rank=excluded.popularity_rank, popularity_basis='editorial', is_published=true;\n\ninsert into public.japung_place_images (place_id, position, image_url, original_url, source_url, author, license, alt_th, alt_en, alt_ja) values\n`;
sql += result.flatMap(place => place.images.map((image, index) => `((select id from public.japung_places where slug=${quote(place.slug)}), ${index + 1}, ${[image.url,image.original,image.source,image.author,image.license,place.th,place.en,place.ja].map(quote).join(', ')})`)).join(',\n');
sql += `\non conflict (place_id, position) do update set image_url=excluded.image_url, original_url=excluded.original_url, source_url=excluded.source_url, author=excluded.author, license=excluded.license, alt_th=excluded.alt_th, alt_en=excluded.alt_en, alt_ja=excluded.alt_ja;\ncommit;\n`;
fs.writeFileSync(outputSQL, sql);
console.log(`${result.length} places; ${result.length * 3} images; ${sql.length} SQL characters`);
