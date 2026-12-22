/* Швидка перевірка дерев і газонів (задача «Деревья», 22.12): «Тормоза» (трикутники, як perf у predeploy), __treeLod (як trees_far) і знімки видів з деревами.
   node trees.mjs --repo DIR --out DIR [--season summer|winter] [--dev pc|mob|both] [--noshots] */
import fs from 'node:fs'; import path from 'node:path';
const arg=(k,d)=>{const i=process.argv.indexOf(k);return i>0?process.argv[i+1]:d};
const repo=path.resolve(arg('--repo','.')),out=path.resolve(arg('--out','/tmp/trees')),season=arg('--season','summer'),devs=arg('--dev','both'),noshots=process.argv.includes('--noshots');
fs.mkdirSync(out,{recursive:true});
const {serve,openGame}=await import(path.join(repo,'tools/test/lib.mjs'));
const {srv,url}=await serve(repo);
const IPH='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const res={};
for(const [dev,vp,ua,lim] of [['pc',{width:1600,height:900},null,2.0e6],['mob',{width:390,height:844},IPH,1.5e6]]){
 if(devs!=='both'&&devs!==dev)continue;
 const g=await openGame(url,{query:'?check&nofree&noao&season='+season,viewport:vp,userAgent:ua,isMobile:!!ua});
 await g.page.evaluate(()=>{document.querySelectorAll('[data-lp]').forEach(e=>e.remove());begin(null,'derzh');__q.set('high')});
 await g.page.waitForFunction('!window.__C3||!__C3.on||__C3.ready&&__C3.all!==false',null,{timeout:120000,polling:1000}).catch(()=>{});
 await g.page.waitForTimeout(5000);
 const pr=await g.page.evaluate(()=>new Promise(res=>{const G=__game,R=G.R;let shT=0;const SMr=R.shadowMap.render.bind(R.shadowMap);R.shadowMap.render=function(){const t0=R.info.render.triangles;SMr(...arguments);shT=Math.max(shT,R.info.render.triangles-t0)};
  const views=[['derzh',null],['center',[60,0,60]]];const o={views:{},shadow:{},trees:{}};let k=0;
  const next=()=>{if(k>=views.length){o.q=__q.Q.cur;o.mob=!!window.__MOB;res(JSON.stringify(o));return}const[n,v]=views[k++];__q.set('high');if(v)G.P.position.set(v[0],__TH(v[0],v[2]),v[2]);
   setTimeout(()=>{const a=[];let f=0;const tk=()=>{a.push(R.info.render.triangles);if(++f<10)requestAnimationFrame(tk);else{o.views[n]=Math.max(...a);o.shadow[n]=shT;shT=0;o.trees[n]=window.__treeLod?__treeLod():null;next()}};requestAnimationFrame(tk)},2500)};next()}));
 const r=JSON.parse(pr);r.lim=lim;r.load=g.loadSec;r.errors=g.errors.slice(0,5).concat(g.consoleErrors.filter(e=>!/net::ERR_|Failed to load/.test(e)).slice(0,5));res[dev]=r;
 if(!noshots){
  const shots=await g.page.evaluate(()=>{const D=__game.D;const f=n=>{const b=D.b.find(q=>q.n===n)||D.areas.find(q=>q.n===n);if(!b)return null;return[b.p.reduce((s,q)=>s+q[0],0)/b.p.length,b.p.reduce((s,q)=>s+q[1],0)/b.p.length]};const a=D.areas.find(q=>q.n&&q.n.includes('Шевченку'));
   return{ds:f('Дзеркальний струмінь'),sh:a?[a.p.reduce((s,q)=>s+q[0],0)/a.p.length,a.p.reduce((s,q)=>s+q[1],0)/a.p.length]:null}});
  const V=[];
  if(shots.ds){const[x,z]=shots.ds;V.push(['dzerkalnyi',x,z+34,[x,1.7,z+34,x,6,z]])}
  if(shots.sh){const[x,z]=shots.sh;V.push(['sad-shevchenka',x-40,z,[x-40,1.7,z+20,x+10,4,z-10]])}
  V.push(['derzhprom-dal',60,60,[60,30,60,300,0,300]]);
  for(const[n,px,pz,fc]of V){await g.page.evaluate(([px,pz,fc])=>{__game.S.t=13*60;__game.S.alerts=false;try{closeMenu()}catch(e){}document.querySelectorAll('div').forEach(e=>{if(e.offsetHeight<90&&/^Вышла новая версия/.test(e.textContent.trim()))e.style.display='none'});__game.view(px,pz);const y=__TH(fc[0],fc[2]);window.__fc=[fc[0],fc[1]+y,fc[2],fc[3],fc[4]+y,fc[5]];__q.set('high')},[px,pz,fc]);
   await g.page.waitForTimeout(4000);await g.page.evaluate(()=>{try{closeMenu()}catch(e){}});await g.page.waitForTimeout(300);await g.page.screenshot({timeout:300000,path:path.join(out,`${season}-${dev}-${n}.png`)})}
 }
 await g.browser.close();
}
srv.close();fs.writeFileSync(path.join(out,`res-${season}-${devs}.json`),JSON.stringify(res,null,1));
for(const[d,r]of Object.entries(res))console.log(season,d,'tris',JSON.stringify(r.views),'lim',r.lim,'shadow',JSON.stringify(r.shadow),'q',r.q,'trees',JSON.stringify(Object.fromEntries(Object.entries(r.trees).map(([k,t])=>[k,t&&{d3:t.d3,imp:t.imp,d3far:t.d3far,impNear:t.impNear,holes:t.holes,shadowOut:t.shadowOut,shadowFar:t.shadowFar,cov:t.cov}]))),'err',JSON.stringify(r.errors));
