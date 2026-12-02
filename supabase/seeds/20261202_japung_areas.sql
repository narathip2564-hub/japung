-- Japung Travel curated station-area starter, covering 47 prefectures plus 18 major city areas.
-- This is NOT a complete list of every neighborhood in Japan.
-- JNTO destination index: https://www.japan.travel/en/destinations/
-- JNTO area examples: https://www.japan.travel/en/spot/2109/
-- https://www.japan.travel/en/destinations/kansai/osaka/nanba/
-- https://www.japan.travel/en/destinations/kansai/kyoto/gion-and-higashiyama/
-- Station surroundings are curated search anchors inferred from the destination guide.
-- Coordinates are deliberately NULL and rows unpublished until verified.
-- Run 20261202_japung_travel_places.sql first.

alter table public.japung_areas add column if not exists region_slug text;
alter table public.japung_areas add column if not exists prefecture_slug text;
alter table public.japung_areas alter column latitude drop not null;
alter table public.japung_areas alter column longitude drop not null;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'japung_areas_coordinates_together' and conrelid = 'public.japung_areas'::regclass) then
    alter table public.japung_areas add constraint japung_areas_coordinates_together check ((latitude is null) = (longitude is null));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'japung_areas_published_coordinates' and conrelid = 'public.japung_areas'::regclass) then
    alter table public.japung_areas add constraint japung_areas_published_coordinates check (not is_published or latitude is not null);
  end if;
end;
$$;

insert into public.japung_areas (slug, region_slug, prefecture_slug, city_slug, name_th, name_en, name_ja, station_name, sort_order, is_published)
values
('sapporo-sapporo', 'hokkaido', 'hokkaido', 'sapporo', 'ย่านซัปโปโร', 'Sapporo Area', '札幌駅周辺', 'Sapporo Station', 0, false),
('aomori-aomori', 'tohoku', 'aomori', 'aomori', 'ย่านอาโอโมริ', 'Aomori Area', '青森駅周辺', 'Aomori Station', 1, false),
('morioka-morioka', 'tohoku', 'iwate', 'morioka', 'ย่านโมริโอกะ', 'Morioka Area', '盛岡駅周辺', 'Morioka Station', 2, false),
('sendai-sendai', 'tohoku', 'miyagi', 'sendai', 'ย่านเซนได', 'Sendai Area', '仙台駅周辺', 'Sendai Station', 3, false),
('akita-akita', 'tohoku', 'akita', 'akita', 'ย่านอาคิตะ', 'Akita Area', '秋田駅周辺', 'Akita Station', 4, false),
('yamagata-yamagata', 'tohoku', 'yamagata', 'yamagata', 'ย่านยามากาตะ', 'Yamagata Area', '山形駅周辺', 'Yamagata Station', 5, false),
('fukushima-fukushima', 'tohoku', 'fukushima', 'fukushima', 'ย่านฟุกุชิมะ', 'Fukushima Area', '福島駅周辺', 'Fukushima Station', 6, false),
('mito-mito', 'kanto', 'ibaraki', 'mito', 'ย่านมิโตะ', 'Mito Area', '水戸駅周辺', 'Mito Station', 7, false),
('utsunomiya-utsunomiya', 'kanto', 'tochigi', 'utsunomiya', 'ย่านอุตสึโนมิยะ', 'Utsunomiya Area', '宇都宮駅周辺', 'Utsunomiya Station', 8, false),
('maebashi-maebashi', 'kanto', 'gunma', 'maebashi', 'ย่านมาเอบาชิ', 'Maebashi Area', '前橋駅周辺', 'Maebashi Station', 9, false),
('saitama-omiya', 'kanto', 'saitama', 'saitama', 'ย่านโอมิยะ', 'Omiya Area', '大宮駅周辺', 'Omiya Station', 10, false),
('chiba-chiba', 'kanto', 'chiba', 'chiba', 'ย่านชิบะ', 'Chiba Area', '千葉駅周辺', 'Chiba Station', 11, false),
('tokyo-tokyo', 'kanto', 'tokyo', 'tokyo', 'ย่านโตเกียว', 'Tokyo Area', '東京駅周辺', 'Tokyo Station', 12, false),
('yokohama-yokohama', 'kanto', 'kanagawa', 'yokohama', 'ย่านโยโกฮามะ', 'Yokohama Area', '横浜駅周辺', 'Yokohama Station', 13, false),
('niigata-niigata', 'hokuriku-shinetsu', 'niigata', 'niigata', 'ย่านนีงาตะ', 'Niigata Area', '新潟駅周辺', 'Niigata Station', 14, false),
('toyama-toyama', 'hokuriku-shinetsu', 'toyama', 'toyama', 'ย่านโทยามะ', 'Toyama Area', '富山駅周辺', 'Toyama Station', 15, false),
('kanazawa-kanazawa', 'hokuriku-shinetsu', 'ishikawa', 'kanazawa', 'ย่านคานาซาวะ', 'Kanazawa Area', '金沢駅周辺', 'Kanazawa Station', 16, false),
('fukui-fukui', 'hokuriku-shinetsu', 'fukui', 'fukui', 'ย่านฟุกุอิ', 'Fukui Area', '福井駅周辺', 'Fukui Station', 17, false),
('nagano-nagano', 'hokuriku-shinetsu', 'nagano', 'nagano', 'ย่านนากาโนะ', 'Nagano Area', '長野駅周辺', 'Nagano Station', 18, false),
('kofu-kofu', 'tokai', 'yamanashi', 'kofu', 'ย่านโคฟุ', 'Kofu Area', '甲府駅周辺', 'Kofu Station', 19, false),
('shizuoka-shizuoka', 'tokai', 'shizuoka', 'shizuoka', 'ย่านชิซูโอกะ', 'Shizuoka Area', '静岡駅周辺', 'Shizuoka Station', 20, false),
('gifu-gifu', 'tokai', 'gifu', 'gifu', 'ย่านกิฟุ', 'Gifu Area', '岐阜駅周辺', 'Gifu Station', 21, false),
('nagoya-nagoya', 'tokai', 'aichi', 'nagoya', 'ย่านนาโกยะ', 'Nagoya Area', '名古屋駅周辺', 'Nagoya Station', 22, false),
('tsu-tsu', 'tokai', 'mie', 'tsu', 'ย่านสึ', 'Tsu Area', '津駅周辺', 'Tsu Station', 23, false),
('otsu-otsu', 'kansai', 'shiga', 'otsu', 'ย่านโอสึ', 'Otsu Area', '大津駅周辺', 'Otsu Station', 24, false),
('kyoto-kyoto', 'kansai', 'kyoto', 'kyoto', 'ย่านเกียวโต', 'Kyoto Area', '京都駅周辺', 'Kyoto Station', 25, false),
('osaka-osaka', 'kansai', 'osaka', 'osaka', 'ย่านโอซาก้า', 'Osaka Area', '大阪駅周辺', 'Osaka Station', 26, false),
('kobe-sannomiya', 'kansai', 'hyogo', 'kobe', 'ย่านซันโนมิยะ', 'Sannomiya Area', '三ノ宮駅周辺', 'Sannomiya Station', 27, false),
('nara-nara', 'kansai', 'nara', 'nara', 'ย่านนาระ', 'Nara Area', '奈良駅周辺', 'Nara Station', 28, false),
('wakayama-wakayama', 'kansai', 'wakayama', 'wakayama', 'ย่านวากายามะ', 'Wakayama Area', '和歌山駅周辺', 'Wakayama Station', 29, false),
('tottori-tottori', 'chugoku', 'tottori', 'tottori', 'ย่านทตโตริ', 'Tottori Area', '鳥取駅周辺', 'Tottori Station', 30, false),
('matsue-matsue', 'chugoku', 'shimane', 'matsue', 'ย่านมัตสึเอะ', 'Matsue Area', '松江駅周辺', 'Matsue Station', 31, false),
('okayama-okayama', 'chugoku', 'okayama', 'okayama', 'ย่านโอคายามะ', 'Okayama Area', '岡山駅周辺', 'Okayama Station', 32, false),
('hiroshima-hiroshima', 'chugoku', 'hiroshima', 'hiroshima', 'ย่านฮิโรชิมะ', 'Hiroshima Area', '広島駅周辺', 'Hiroshima Station', 33, false),
('yamaguchi-yamaguchi', 'chugoku', 'yamaguchi', 'yamaguchi', 'ย่านยามากุจิ', 'Yamaguchi Area', '山口駅周辺', 'Yamaguchi Station', 34, false),
('tokushima-tokushima', 'shikoku', 'tokushima', 'tokushima', 'ย่านโทคุชิมะ', 'Tokushima Area', '徳島駅周辺', 'Tokushima Station', 35, false),
('takamatsu-takamatsu', 'shikoku', 'kagawa', 'takamatsu', 'ย่านทาคามัตสึ', 'Takamatsu Area', '高松駅周辺', 'Takamatsu Station', 36, false),
('matsuyama-matsuyama', 'shikoku', 'ehime', 'matsuyama', 'ย่านมัตสึยามะ', 'Matsuyama Area', '松山駅周辺', 'Matsuyama Station', 37, false),
('kochi-kochi', 'shikoku', 'kochi', 'kochi', 'ย่านโคจิ', 'Kochi Area', '高知駅周辺', 'Kochi Station', 38, false),
('fukuoka-hakata', 'kyushu', 'fukuoka', 'fukuoka', 'ย่านฮากาตะ', 'Hakata Area', '博多駅周辺', 'Hakata Station', 39, false),
('saga-saga', 'kyushu', 'saga', 'saga', 'ย่านซากะ', 'Saga Area', '佐賀駅周辺', 'Saga Station', 40, false),
('nagasaki-nagasaki', 'kyushu', 'nagasaki', 'nagasaki', 'ย่านนางาซากิ', 'Nagasaki Area', '長崎駅周辺', 'Nagasaki Station', 41, false),
('kumamoto-kumamoto', 'kyushu', 'kumamoto', 'kumamoto', 'ย่านคุมาโมโตะ', 'Kumamoto Area', '熊本駅周辺', 'Kumamoto Station', 42, false),
('oita-oita', 'kyushu', 'oita', 'oita', 'ย่านโออิตะ', 'Oita Area', '大分駅周辺', 'Oita Station', 43, false),
('miyazaki-miyazaki', 'kyushu', 'miyazaki', 'miyazaki', 'ย่านมิยาซากิ', 'Miyazaki Area', '宮崎駅周辺', 'Miyazaki Station', 44, false),
('kagoshima-kagoshima-chuo', 'kyushu', 'kagoshima', 'kagoshima', 'ย่านคาโกชิมะชูโอ', 'Kagoshima-Chuo Area', '鹿児島中央駅周辺', 'Kagoshima-Chuo Station', 45, false),
('naha-kencho-mae', 'okinawa', 'okinawa', 'naha', 'ย่านเค็นโจมาเอะ', 'Kencho-mae Area', '県庁前駅周辺', 'Kencho-mae Station', 46, false),
('tokyo-shibuya', 'kanto', 'tokyo', 'tokyo', 'ย่านชิบูยะ', 'Shibuya Area', '渋谷駅周辺', 'Shibuya Station', 47, false),
('tokyo-shinjuku', 'kanto', 'tokyo', 'tokyo', 'ย่านชินจูกุ', 'Shinjuku Area', '新宿駅周辺', 'Shinjuku Station', 48, false),
('tokyo-asakusa', 'kanto', 'tokyo', 'tokyo', 'ย่านอาซากุสะ', 'Asakusa Area', '浅草駅周辺', 'Asakusa Station', 49, false),
('tokyo-ueno', 'kanto', 'tokyo', 'tokyo', 'ย่านอุเอโนะ', 'Ueno Area', '上野駅周辺', 'Ueno Station', 50, false),
('tokyo-ginza', 'kanto', 'tokyo', 'tokyo', 'ย่านกินซ่า', 'Ginza Area', '銀座駅周辺', 'Ginza Station', 51, false),
('tokyo-akihabara', 'kanto', 'tokyo', 'tokyo', 'ย่านอากิฮาบาระ', 'Akihabara Area', '秋葉原駅周辺', 'Akihabara Station', 52, false),
('tokyo-ikebukuro', 'kanto', 'tokyo', 'tokyo', 'ย่านอิเคะบุคุโระ', 'Ikebukuro Area', '池袋駅周辺', 'Ikebukuro Station', 53, false),
('tokyo-harajuku', 'kanto', 'tokyo', 'tokyo', 'ย่านฮาราจูกุ', 'Harajuku Area', '原宿駅周辺', 'Harajuku Station', 54, false),
('osaka-namba', 'kansai', 'osaka', 'osaka', 'ย่านนัมบะ', 'Namba Area', '難波駅周辺', 'Namba Station', 55, false),
('osaka-umeda', 'kansai', 'osaka', 'osaka', 'ย่านอุเมดะ', 'Umeda Area', '梅田駅周辺', 'Umeda Station', 56, false),
('osaka-shinsaibashi', 'kansai', 'osaka', 'osaka', 'ย่านชินไซบาชิ', 'Shinsaibashi Area', '心斎橋駅周辺', 'Shinsaibashi Station', 57, false),
('osaka-tennoji', 'kansai', 'osaka', 'osaka', 'ย่านเท็นโนจิ', 'Tennoji Area', '天王寺駅周辺', 'Tennoji Station', 58, false),
('kyoto-gion-shijo', 'kansai', 'kyoto', 'kyoto', 'ย่านกิออน', 'Gion-Shijo Area', '祇園四条駅周辺', 'Gion-Shijo Station', 59, false),
('kyoto-saga-arashiyama', 'kansai', 'kyoto', 'kyoto', 'ย่านอาราชิยามะ', 'Saga-Arashiyama Area', '嵯峨嵐山駅周辺', 'Saga-Arashiyama Station', 60, false),
('kyoto-fushimi-inari', 'kansai', 'kyoto', 'kyoto', 'ย่านฟุชิมิอินาริ', 'Fushimi-Inari Area', '伏見稲荷駅周辺', 'Fushimi-Inari Station', 61, false),
('fukuoka-tenjin', 'kyushu', 'fukuoka', 'fukuoka', 'ย่านเท็นจิน', 'Tenjin Area', '天神駅周辺', 'Tenjin Station', 62, false),
('sapporo-susukino', 'hokkaido', 'hokkaido', 'sapporo', 'ย่านซูซูกิโนะ', 'Susukino Area', 'すすきの駅周辺', 'Susukino Station', 63, false),
('yokohama-motomachi-chukagai', 'kanto', 'kanagawa', 'yokohama', 'ย่านไชน่าทาวน์โยโกฮามะ', 'Motomachi-Chukagai Area', '元町・中華街駅周辺', 'Motomachi-Chukagai Station', 64, false)
on conflict (slug) do update set
  region_slug = excluded.region_slug, prefecture_slug = excluded.prefecture_slug,
  city_slug = excluded.city_slug, name_th = excluded.name_th,
  name_en = excluded.name_en, name_ja = excluded.name_ja,
  station_name = excluded.station_name, sort_order = excluded.sort_order;
-- Intentionally preserve existing coordinates and publication state on reruns.
