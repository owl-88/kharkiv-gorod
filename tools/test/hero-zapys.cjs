/* Баги з запису owl 24.12 (iPhone), без браузера — справжній код гри з src/js:
   1) «персонаж начал прыгать сам без кнопки»: низька огорожа (до 0,4 м) далеко від героя (та сама клітинка колізій 40 м) не дає підскоку;
      підскок лише коли герой справді переступає огорожу (контроль: за 0,3 м перед нею, лицем до неї — підскок є);
   2) «персонаж замедленно бежит»: при 13–19 кадрах/с гра отримує повний час (раніше кадр обрізався до 0,05 с — 65–95 % швидкості), а один крок step() не довший 0,05 с;
   3) підказка «Телепорт: x, z» гасне за ≤ 2 с; у сквері чи на набережній далі 14 м від вулиці замість «Харьков» — назва скверу або найближча вулиця. */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..','..','src','js');
const rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const ter=rd('01-terrain.js'),zab=rd('08d-zabor.js'),loop=rd('09-loop.js'),hero=rd('08-ui-hero.js');
const bad=[];
const cut=(s,a,b)=>{const i=s.indexOf(a);if(i<0)throw new Error('не знайдено: '+a);const j=s.indexOf(b,i);if(j<0)throw new Error('не знайдено кінець: '+b);return s.slice(i,j+b.length)};
/* --- 1. автопідскок --- */
const col=ter.slice(ter.indexOf('const POLYS=[]'),ter.indexOf('return null}',ter.indexOf('function blocked('))+'return null}'.length);
function world(fenX){/* огорожа поперек осі z на x=fenX, висота 0,3 м; герой у (0,0) дивиться в бік +x (hd = π/2) */
 const env=`let BX1=-1e4,BX2=1e4,BZ1=-1e4,BZ2=1e4;const TH=()=>0,walkH=()=>0,surfBase=()=>0,TOUCHDEV=true,running=true,inCar=null;let sub=()=>{};const JMP={g:9.8,v0:3.5};const p3Act=()=>{};
  function addPoly(p){const o={p,x1:Math.min(...p.map(q=>q[0])),x2:Math.max(...p.map(q=>q[0])),z1:Math.min(...p.map(q=>q[1])),z2:Math.max(...p.map(q=>q[1]))};for(let i=Math.floor(o.x1/CS);i<=Math.floor(o.x2/CS);i++)for(let j=Math.floor(o.z1/CS);j<=Math.floor(o.z2/CS);j++){const k=gk(i,j);if(!GRID.has(k))GRID.set(k,[]);GRID.get(k).push(o)}return o}
  const P={position:{x:0,y:0,z:0},rotation:{y:Math.PI/2},userData:{hd:Math.PI/2,v:5.6,by:0}};`;
 const f=new Function('window','performance',env+col+'\n'+zab.replace(/window\.__zb=[\s\S]*$/,'')+`
  const o=addPoly([[${fenX}-.05,2],[${fenX}+.05,2],[${fenX}+.05,30],[${fenX}-.05,30]]);o.fen='c';o.fh=.3;o.p=[[${fenX},2],[${fenX},30]];
  return {P,heroBlk,o}`);
 return f({},{now:()=>1000});}
{/* далеко: огорожа за 15 м попереду (та сама клітинка 40 м) */const w=world(15);w.P.position.z=10;for(const r of[.05,.35,.25])w.heroBlk(.2,10,r);
 if((w.P.userData.jv||0)>0)bad.push('автопідскок: низька огорожа за 15 м дала стрибок без кнопки (jv='+w.P.userData.jv.toFixed(2)+')')}
{/* контроль: герой за 0,3 м перед огорожею — переступає з підскоком */const w=world(.3);w.P.position.z=10;w.heroBlk(.2,10,.35);
 if(!((w.P.userData.jv||0)>0))bad.push('контроль: біля низької огорожі (0,3 м) підскоку немає — переступання зламано')}
{/* біг уздовж огорожі за 3 м — без стрибків */const w=world(3);w.P.userData.hd=0;for(let z=3;z<29;z+=.3){w.heroBlk(0,z,.35);w.heroBlk(0,z+.28,.35)}
 if((w.P.userData.jv||0)>0)bad.push('автопідскок: біг уздовж низької огорожі за 3 м дав стрибок')}
/* --- 2. час кадру --- */
{const m=loop.match(/const dt=Math\.min\(FRAME_DT,\(now-last\)\/1000\);last=now;if\(running[^]*?bagPost\(dt\)\}/);const k=loop.match(/const FRAME_DT=([\d.]+),STEP_DT=([\d.]+)/);
 if(!m||!k)bad.push('час кадру: не знайдено FRAME_DT/STEP_DT у циклі 09-loop.js (кадр знову обрізається?)');
 else{const FRAME_DT=+k[1],STEP_DT=+k[2];if(/Math\.min\(\.05,\(now-last\)/.test(loop))bad.push('час кадру: знову Math.min(.05, …)');
  for(const fps of[13,15,19,30,60]){let last=0,game=0,maxStep=0;const step=d=>{game+=d;maxStep=Math.max(maxStep,d)};const run=new Function('FRAME_DT','STEP_DT','step','p3Tick','bagPost','mapOpen','$','running','S',`let last=S.last;return function(now){${m[0]};S.last=last}`);
   const S={last:0},f=run(FRAME_DT,STEP_DT,step,()=>{},()=>{},()=>false,()=>({classList:{contains:()=>false}}),true,S);for(let i=1;i<=fps*10;i++)f(i*1000/fps);
   if(game<9.9)bad.push(`час кадру: при ${fps} кадрах/с за 10 с гра прожила ${game.toFixed(2)} с (герой біжить повільніше)`);if(maxStep>STEP_DT+1e-9||maxStep>.05+1e-9)bad.push(`час кадру: крок step() ${maxStep.toFixed(3)} с довший за 0,05 с при ${fps} кадрах/с`)}}}
/* --- 3. підказки --- */
try{const t=loop.match(/sub\(`Телепорт: \$\{x\.toFixed\(0\)\}, \$\{z\.toFixed\(0\)\}`,([\d.]+)\)/);if(!t||+t[1]>2)bad.push('«Телепорт: x, z» висить довше 2 с');
 const sa=cut(hero,'const STREET_R=','return near||best}');const segD=(x,z,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az;const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));const px=ax+dx*t,pz=az+dz*t;return[Math.hypot(x-px,z-pz),px,pz]};
 const pip=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,zi]=p[i],[xj,zj]=p[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c};
 const D={roads:[{n:'Соборний узвіз',p:[[0,0],[100,0]]}],paths:[],areas:[{t:'park',n:'Сквер Вогню',p:[[0,30],[60,30],[60,80],[0,80]]},{t:'grass',n:'Лев',p:[[70,30],[90,30],[90,50],[70,50]]}]};
 const streetAt=new Function('D','segD','pip',sa+';return streetAt')(D,segD,pip);
 const cs=[[50,5,'Соборний узвіз'],[30,50,'Сквер Вогню'],[80,40,'Соборний узвіз'],[50,-40,'Соборний узвіз']];
 for(const[x,z,e]of cs){const g=streetAt(x,z);if(g!==e)bad.push(`назва місця в (${x}, ${z}): «${g||'Харьков'}», треба «${e}»`)}}catch(e){bad.push('назва місця: '+e.message)}
if(bad.length){console.log('hero-zapys: ПОМИЛКИ\n- '+bad.join('\n- '));process.exit(1)}console.log('hero-zapys: OK (огорожа далеко/поруч/уздовж, час кадру 13–60 к/с, телепорт, назва місця)');
