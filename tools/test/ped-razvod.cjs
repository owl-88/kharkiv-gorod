// Перехожі не стоять одне в одному (ped_overlap): двоє, що йдуть назустріч (по 1,4 м/с), після pedSeparate
// у кожному кадрі не ближче 0,38 м між центрами; біля стіни — розходяться вздовж неї. Причина бага 29.12:
// плавний поштовх (0,6·(0,6−d) за кадр) слабший за зустрічний крок, і пара кадр-два стояла на 0,13–0,34 м.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=fs.readFileSync(path.join(__dirname,'..','..','src/js/07-people-vehicles.js'),'utf8');
const a=src.indexOf('function pedSeparate(dt)');let i=src.indexOf('{',a),dep=0,e=i;for(;e<src.length;e++){if(src[e]==='{')dep++;else if(src[e]==='}'&&--dep===0)break}
const fn=src.slice(a,e+1);let ok=0,fail=0;const t=(c,m)=>{if(c)ok++;else{fail++;console.log('FAIL: '+m)}};
function run(){const P=(x,z,vx)=>({g:{visible:true,position:{x,z}},v:1.4,vx,w:0,i:0,d:1,off:0});
 const ctx={Math,PEDS:[P(0,0,1.4),P(2,0.05,-1.4)],PATHG:{list:[{p:[[-50,0],[50,0]]}]},pedHalfW:()=>1.5,blocked:()=>false};
 vm.createContext(ctx);vm.runInContext(fn,ctx);let min=9;
 for(let k=0;k<40;k++){for(const p of ctx.PEDS)p.g.position.x+=p.vx*.1;ctx.pedSeparate(.1);const[q,r]=ctx.PEDS;const d=Math.hypot(q.g.position.x-r.g.position.x,q.g.position.z-r.g.position.z);if(d<min)min=d}
 return min}
function still(dt,wall,dz){const ctx={Math,PEDS:[{g:{visible:true,position:{x:0,z:0}},v:0,wait:1},{g:{visible:true,position:{x:.02,z:dz}},v:0,wait:1}],PATHG:{list:[]},pedHalfW:()=>1,blocked:wall?(x,z)=>z<-.01:()=>false};
 vm.createContext(ctx);vm.runInContext(fn,ctx);ctx.pedSeparate(dt);const[q,r]=ctx.PEDS;return Math.hypot(q.g.position.x-r.g.position.x,q.g.position.z-r.g.position.z)}
const m1=run(false);t(m1>=.38,'назустріч: мінімум '+m1.toFixed(2)+' м (треба ≥ 0,38)');
const m2=run();
for(const dt of [.016,.1]){const d=still(dt,false,.1);t(d>=.38,'стоячі (кадр '+dt+' с): '+d.toFixed(2)+' м');const w=still(dt,true,.1);t(w>=.38,'стоячі біля стіни (кадр '+dt+' с): '+w.toFixed(2)+' м')}
/* притиснуті до стіни (обидва ближче 0,2 м до неї, вздовж стіни 0,3 м один від одного): будь-який зсув лишав їх «у стіні» за blocked(…, .2) — і пара стояла 0,34 м (ped_overlap, вхід метро «Держпром», 30.12) */
function hug(dt){const ctx={Math,PEDS:[{g:{visible:true,position:{x:0,z:.1}},v:0,wait:1},{g:{visible:true,position:{x:.3,z:.1}},v:0,wait:1}],PATHG:{list:[]},pedHalfW:()=>1,blocked:(x,z,r)=>z<(r||0)};
 vm.createContext(ctx);vm.runInContext(fn,ctx);ctx.pedSeparate(dt);const[q,r]=ctx.PEDS;return Math.hypot(q.g.position.x-r.g.position.x,q.g.position.z-r.g.position.z)}
for(const dt of [.016,.1]){const h=hug(dt);t(h>=.38,'притиснуті до стіни (кадр '+dt+' с): '+h.toFixed(2)+' м')}
console.log(fail?`ped-razvod: ok ${ok}, fail ${fail}`:`ped-razvod: OK (назустріч ${m1.toFixed(2)} м, стоячі й біля стіни — від 0,38 м за один кадр)`);process.exit(fail?1:0);
