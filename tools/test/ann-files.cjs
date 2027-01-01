/* Оголошення (01.01.2027, owl 30.12 «Нету озвучки станций»): кожен ключ у ANNK (07h-transport.js) має файл voice/ann/<ключ>.mp3 не менше 2 КБ,
   а список фраз phrases.json збігається з ANNK. Нові зупинки на мапі — node tools/ann.mjs. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..','..');
const s=fs.readFileSync(path.join(R,'src/js/07h-transport.js'),'utf8');const m=s.match(/\/\*ANN-KEYS\*\/(\[[^\]]*\])\/\*\/ANN-KEYS\*\//);
if(!m){console.error('ann-files: немає ANN-KEYS у 07h-transport.js');process.exit(1)}
const keys=JSON.parse(m[1]);let bad=[];
for(const k of keys){const f=path.join(R,'voice/ann',k+'.mp3');if(!fs.existsSync(f)||fs.statSync(f).size<2048)bad.push(k)}
const ph=JSON.parse(fs.readFileSync(path.join(R,'voice/ann/phrases.json'),'utf8'));const pk=new Set(Array.isArray(ph)?ph.map(x=>x.key||x.k):Object.keys(ph));
const notIn=keys.filter(k=>pk.size&&!pk.has(k));
if(keys.length<20||bad.length||notIn.length){console.error('ann-files: ключів',keys.length,'без файлу',bad,'без фрази',notIn);process.exit(1)}
console.log('ann-files ok',keys.length);
