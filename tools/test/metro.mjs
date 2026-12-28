// Быстрый тест метро (28.12.2026, owl: «нпс там не просто стоять должны»): на каждой станции 300 с движения пассажиров.
// Падает, если кто-то видимый стоит на месте дольше 75 с, если никто не садится/не выходит из поезда, не проходит турникет,
// не едет на эскалаторе, если пассажиры стоят друг в друге или в пилонах. Запуск: node tools/test/metro.mjs [станция]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');const lib=await import(path.join(repo,'tools/test/lib.mjs'));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kh-metro-'));
fs.copyFileSync(path.join(repo,'build.py'),path.join(tmp,'build.py'));fs.mkdirSync(path.join(tmp,'tools'));
fs.copyFileSync(path.join(repo,'tools/modules.py'),path.join(tmp,'tools/modules.py'));fs.cpSync(path.join(repo,'src'),path.join(tmp,'src'),{recursive:true});
execFileSync('python3',['build.py'],{cwd:tmp,stdio:'pipe'});
const {srv,url}=await lib.serve(repo,{'/index.html':path.join(tmp,'index.html'),'/city.json':path.join(tmp,'city.json')});
const mob=process.env.MOB==='1';
const g=await lib.openGame(url,{query:'?nostream&noao',viewport:mob?{width:844,height:390}:{width:1000,height:600},userAgent:mob?'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1':null,isMobile:mob});
let bad=0;
try{
 await g.page.evaluate(()=>{document.querySelectorAll('[data-lp]').forEach(e=>e.remove());begin(null,'derzh')});await g.page.waitForTimeout(2000);
 const only=process.argv[2];
 for(const st of ['Університет','Держпром','Історичний музей','Майдан Конституції','Архітектора Бекетова']){if(only&&st!==only)continue;
  const s=await g.page.evaluate(st=>__zb.run('(st)=>{const t=performance.now();const s=metSim(st,300);s.ms=performance.now()-t;return s}',st),st);
  const minV=Math.min(...s.vis),avgV=s.vis.reduce((a,b)=>a+b,0)/s.vis.length;
  const why=[];if(s.maxStill>75)why.push(`стоит ${s.maxStill.toFixed(0)} с (${s.still})`);if(s.board<4)why.push('садятся '+s.board);if(s.alight<4)why.push('выходят '+s.alight);
  if(s.tap<3)why.push('турникет '+s.tap);if(s.esc<4)why.push('эскалатор '+s.esc);if(s.over>20)why.push('друг в друге '+s.over);if(s.inWall>0)why.push('в пилонах '+s.inWall);if(s.edge>0)why.push('у края платформы без поезда '+s.edge);if(minV<3)why.push('на станции мало людей '+minV);if(s.stuck>2)why.push('застряли '+s.stuck);
  console.log(`${why.length?'FAIL':'ok  '} ${st}: видно ${minV}…${avgV.toFixed(1)}, сели ${s.board}, вышли ${s.alight}, турникет ${s.tap}, эскалатор ${s.esc}, не успели ${s.miss||0}, пропуск точки ${s.skip}, застряли ${s.stuck}, дольше всех стоял ${s.maxStill.toFixed(0)} с (${s.still}), пересеклись ${s.over}, в пилонах ${s.inWall}, у края ${s.edge}, ${s.ms.toFixed(0)} мс ${why.join('; ')}`);
  if(why.length){bad++;if(process.env.V)console.log('   ',JSON.stringify({exO:s.exO,exW:s.exW,exS:s.exS,exE:s.exE}))}}
 for(const e of g.errors){console.log('ERR',e.slice(0,400));bad++}
}finally{await g.browser.close();srv.close();fs.rmSync(tmp,{recursive:true,force:true})}
process.exit(bad?1:0);
