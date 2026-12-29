// Быстрый тест вида метро (29.12.2026, owl: «эскалатор ... без дырок между ними», «там зеркальное отражение какое-то — исправь»):
// на каждой станции (1) поперёк эскалатора нет щелей, сквозь которые видно пустоту под ступенями; (2) ни один надпись (название, табло, указатель, схема)
// не видна с прохожих мест задом наперёд. Запуск: node tools/test/metro-look.mjs [станция]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');const lib=await import(path.join(repo,'tools/test/lib.mjs'));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kh-mlook-'));
fs.copyFileSync(path.join(repo,'build.py'),path.join(tmp,'build.py'));fs.mkdirSync(path.join(tmp,'tools'));
fs.copyFileSync(path.join(repo,'tools/modules.py'),path.join(tmp,'tools/modules.py'));fs.cpSync(path.join(repo,'src'),path.join(tmp,'src'),{recursive:true});
execFileSync('python3',['build.py'],{cwd:tmp,stdio:'pipe'});
const {srv,url}=await lib.serve(repo,{'/index.html':path.join(tmp,'index.html'),'/city.json':path.join(tmp,'city.json')});
const g=await lib.openGame(url,{query:'?nostream&noao',viewport:{width:1000,height:600}});
let bad=0;
try{
 await g.page.evaluate(()=>{document.querySelectorAll('[data-lp]').forEach(e=>e.remove());begin(null,'derzh')});await g.page.waitForTimeout(2000);
 const only=process.argv[2];
 for(const st of ['Університет','Держпром','Історичний музей','Майдан Конституції','Архітектора Бекетова']){if(only&&st!==only)continue;
  const t0=Date.now();const s=await g.page.evaluate(st=>__zb.run('(st)=>metLook(st)',st),st);
  /* мини-карта в метро — схема метро, герой на своей станции (красная метка в точке станции) */
  const mm=await g.page.evaluate(st=>__zb.run(`(st)=>{drawMini({x:0,z:0});const m=__msch.metMiniPos();if(!m)return 'нет места на схеме';const d=document.getElementById('mini').getContext('2d').getImageData(Math.round(m.x),Math.round(m.y),1,1).data;return d[0]>180&&d[1]<80&&d[2]<80?'':'в точке станции не метка: '+[...d].slice(0,3)}`,st),st);
  if(mm){console.log('FAIL мини-карта',st,mm);bad++}
  {const bw=await g.page.evaluate(()=>__msch.bigCheck());console.log(`${bw?'FAIL':'ok  '} ${st}: большая карта в метро — ${bw||'схема метро, герой на своей станции, «Карта города» переключает'}`);if(bw)bad++}
  const q=await g.page.evaluate(st=>__zb.run('(st)=>{const q=metSim(st,150);return{inSeat:q.inSeat,outCar:q.outCar,exT:q.exT,board:q.board,alight:q.alight}}',st),st);
  const tl=await g.page.evaluate(st=>__zb.run('(st)=>metTrainLook(st)',st),st);const tb=tl.flatMap(x=>x.bad.map(w=>x.lv+': '+w));
  console.log(`${tb.length?'FAIL':'ok  '} ${st}: вагоны ${tl.map(x=>x.lv+' '+x.tri+' тр.').join(', ')}${tb.length?' — '+tb.slice(0,5).join('; '):' — объёмные (маска, дах, скло, рамки, фары, тележки)'}`);if(tb.length)bad++;
  const ok=!s.gaps.length&&!s.back.length&&!s.doors.length&&!q.inSeat&&!q.outCar&&s.rails&&!s.rails.length;if(!ok)bad++;
  if(s.look&&s.look.length){bad++;console.log('FAIL',st,'вид станции:',s.look.join('; '))}else if(st==='Держпром')console.log('ok   Держпром: путевая стена как на фото — серый гранит, светлая плитка, белый верх');
  console.log(`${s.rails&&!s.rails.length?'ok  ':'FAIL'} ${st}: перила и лампы эскалатора твёрдые, ленты свободны${s.rails&&s.rails.length?' — '+s.rails.slice(0,5).join('; '):''}`);
  console.log(`${ok?'ok  ':'FAIL'} ${st}: щелей в эскалаторе ${s.gaps.length}, надписей задом наперёд ${s.back.length}, дверей с закрытым проёмом ${s.doors.length}, в вагоне в сидениях ${q.inSeat} / за бортом ${q.outCar} (сели ${q.board}, вышли ${q.alight}; ${((Date.now()-t0)/1000).toFixed(0)} с)`);
  for(const d of s.doors.slice(0,4))console.log('   двери',JSON.stringify(d));for(const e of(q.exT||[]).slice(0,4))console.log('   в вагоне',e);
  for(const q of s.gaps.slice(0,6))console.log('   щель x',q[0],'z',q[1],'…',q[2],'видно',q[3]);for(const q of s.back.slice(0,8))console.log('   зад',JSON.stringify(q))}
 {const lb=await g.page.evaluate(()=>__zb.run('()=>{const f=drawBig.toString();const bad=[];if(/ln\\(\'Історичний музей\',\'Університет\'/.test(f)||/lineTo\\(a2,b2\\)/.test(f))bad.push(\'на карте центра снова линии метро\');const P=__msch.MSCH.P;for(const n of METIN)if(!P[n])bad.push(\'нет на схеме \'+n);return bad}'));console.log(`${lb.length?'FAIL':'ok  '} карта: ${lb.length?lb.join('; '):'без полосок линий, все станции игры есть на схеме'}`);if(lb.length)bad++}
 {const rb=await g.page.evaluate(()=>__zb.run('()=>metRideLook()'));console.log(`${rb.length?'FAIL':'ok  '} вагон поездки: ${rb.length?rb.slice(0,6).join('; '):'сидят на сиденьях, стоят в проходе'}`);if(rb.length)bad++}
 for(const e of g.errors){console.log('ERR',e.slice(0,400));bad++}
}finally{await g.browser.close();srv.close();fs.rmSync(tmp,{recursive:true,force:true})}
process.exit(bad?1:0);
