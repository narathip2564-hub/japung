import fs from 'node:fs';
const path='supabase/research/area_attractions_round2_review.json';
const data=JSON.parse(fs.readFileSync(path,'utf8'));
const coords={
  8:[36.6,139.82475],14:[37.92361111,139.02797222],15:[36.68858333,137.21475],29:[34.18516667,135.19002778],
  31:[35.478303,133.050678],34:[34.17919444,131.47311111],38:[33.49549722,133.57383611],42:[32.79109167,130.73459444],
  47:[35.65905556,139.70058333],55:[34.66122222,135.49669444],61:[34.95136111,135.77169444],62:[33.58961,130.400101],
};
for(const [key,[lat,lng]] of Object.entries(coords)){const p=data[Number(key)];p.lat=lat;p.lng=lng;}
const sources={8:'https://ja.wikipedia.org/wiki/大谷資料館',14:'https://ja.wikipedia.org/wiki/新潟市水族館_マリンピア日本海',15:'https://ja.wikipedia.org/wiki/富山市ガラス美術館',29:'https://ja.wikipedia.org/wiki/紀三井寺',31:'https://www.japan.travel/en/spot/2306/',34:'https://ja.wikipedia.org/wiki/山口サビエル記念聖堂',38:'https://ja.wikipedia.org/wiki/桂浜',42:'https://ja.wikipedia.org/wiki/水前寺成趣園',47:'https://en.wikipedia.org/wiki/Statue_of_Hachik%C5%8D',55:'https://ja.wikipedia.org/wiki/難波八阪神社',62:'https://mapcarta.com/37462098'};
for(const [key,url] of Object.entries(sources))data[Number(key)].source=url;
data[47].en='Statue of Hachikō';data[47].wiki='Statue of Hachikō';
data[61].en='Fujinomori Shrine';data[61].wiki='Fujinomori Shrine';data[61].th='ศาลเจ้าฟูจิโนโมริ';data[61].ja='藤森神社';
data[61].source='https://ja.wikipedia.org/wiki/藤森神社';
const headers={'User-Agent':'JapungTravelResearch/1.0 (contact: research@example.org)'};
const config={
  0:{q:'Sapporo TV Tower',allow:/sapporo tv tower/i,deny:/shrine/i},
  3:{q:'Zuihoden Sendai',allow:/zuiho|zuihō/i},
  4:{q:'Akita Museum of Art',allow:/akita museum of art/i},
  5:{q:'Risshakuji Yamadera',allow:/risshaku|yamadera/i},
  11:{category:'Chiba-jinja',allow:/chiba.?jinja|chibajinja/i},
  21:{q:'Gifu Park Gifu',allow:/gifu park/i},
  24:{q:'Enryakuji',allow:/enryaku/i,deny:/sutra box/i},
  25:{q:'Kyoto Imperial Palace',allow:/kyoto imperial palace|kyoto, imperial palace/i,deny:/family|families|car|banner|patrol|garden/i},
  38:{q:'Katsurahama beach Kochi',allow:/katsurahama/i,deny:/aquarium/i},
  44:{q:'Aoshima Shrine Miyazaki',allow:/aoshima/i,deny:/tuktuk|island/i},
  56:{q:'HEP FIVE Osaka',allow:/hep.?five/i},
  58:{category:'Five-storied Pagoda, Shitennoji',allow:/shitenno/i},
  59:{q:'Kenninji Kyoto',allow:/kenninji|kennin-ji/i,deny:/plan/i},
  60:{category:'Tenryū-ji Garden',allow:/tenryu|tenryū/i,deny:/road|street|station/i},
  61:{q:'Fujinomori Shrine Kyoto',allow:/fujinomori|fujimori/i},
  62:{q:'Tenjin Chikagai',allow:/tenjin/i},
  63:{q:'Sapporo Beer Museum',allow:/sapporo beer museum/i},
  64:{q:'Yamashita Park Yokohama',allow:/yamashita park/i,deny:/1930|exhibition|pier/i},
};
async function getJSON(url){for(let attempt=0;attempt<5;attempt++){try{const response=await fetch(url,{headers});const text=await response.text();if(response.ok&&text.startsWith('{'))return JSON.parse(text);}catch{}await new Promise(r=>setTimeout(r,1500*(attempt+1)));}throw Error(`API failed ${url}`);}
for(const [key,setting] of Object.entries(config)){
  const i=Number(key), item=data[i], url=new URL('https://commons.wikimedia.org/w/api.php');
  const params=setting.category?{action:'query',generator:'categorymembers',gcmtitle:`Category:${setting.category}`,gcmtype:'file',gcmlimit:'50',prop:'imageinfo',iiprop:'url|size|extmetadata',iiurlwidth:'960',format:'json'}:{action:'query',generator:'search',gsrsearch:setting.q,gsrnamespace:'6',gsrlimit:'40',prop:'imageinfo',iiprop:'url|size|extmetadata',iiurlwidth:'960',format:'json'};
  Object.entries(params).forEach(([k,v])=>url.searchParams.set(k,v));
  const json=await getJSON(url);
  const pages=Object.values(json.query?.pages??{}).sort((a,b)=>(a.index??0)-(b.index??0));
  const candidates=pages.filter(p=>{const x=p.imageinfo?.[0];return x?.thumburl&&x.width>=900&&/\.(jpe?g|png)$/i.test(p.title)&&/^(CC|Public domain|PD)/i.test(x.extmetadata?.LicenseShortName?.value??'')&&setting.allow.test(p.title)&&!setting.deny?.test(p.title);});
  item.images=candidates.slice(0,3).map(p=>{const x=p.imageinfo[0],m=x.extmetadata??{};return{url:x.thumburl,original:x.url,source:`https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title).replaceAll('%2F','/')}`,author:(m.Artist?.value??'Wikimedia Commons contributor').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,160),license:m.LicenseShortName?.value??'',title:p.title};});
  console.log(i,item.wiki,item.images.length,item.images.map(x=>x.title).join(' | '));
  fs.writeFileSync(path,JSON.stringify(data,null,2));
  await new Promise(r=>setTimeout(r,350));
}
console.log('complete',data.filter(x=>x.lat!=null&&x.lng!=null&&x.source&&x.images.length===3).length,'/',data.length);
