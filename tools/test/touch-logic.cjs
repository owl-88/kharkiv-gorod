// Логіка сенсорного керування без браузера (19.12.2026): плаваючий джойстик, камера свайпом, кнопка дії, камера за спиною.
// Запуск: node tools/test/touch-logic.cjs   (код виходу 0 — усе гаразд)
// Перевірка сенсорного керування без браузера: фейкові елементи й дотики
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..','..','src','js');const src=fs.readFileSync(path.join(R,'08-ui-hero.js'),'utf8');
const a=src.indexOf("const joy={x:0"),b=src.indexOf("/* натиснута кнопка");const code=src.slice(a,b);
function El(rect){const L={};return{style:{},offsetWidth:112,classList:{s:new Set(),add(...c){c.forEach(x=>this.s.add(x))},remove(...c){c.forEach(x=>this.s.delete(x))},toggle(c,v){v?this.s.add(c):this.s.delete(c)},contains(c){return this.s.has(c)}},
 addEventListener(t,f){(L[t]=L[t]||[]).push(f)},fire(t,e){(L[t]||[]).forEach(f=>f(e))},querySelector(){return this.i||(this.i={style:{}})},
 getBoundingClientRect(){const m=/translate\(([-\d.]+)px,([-\d.]+)px\)/.exec(this.style.transform||'');const dx=m?+m[1]:0,dy=m?+m[2]:0;return{left:rect[0]+dx,top:rect[1]+dy,width:112,height:112}}}}
const W=393,H=700;const J=El([24,H-24-112]);const cv=El([0,0]);
const ctx={TOUCHDEV:true,innerWidth:W,innerHeight:H,inCar:null,ADM:{free:false},SET:{cam:1},camYaw:0,camPitch:.3,cv,getComputedStyle:()=>({display:'block'}),$:id=>id==='joy'?J:null};
const fn=new Function(...Object.keys(ctx),code+';return {joy,get camYaw(){return camYaw},get tdrag(){return tdrag}}');
const g=fn(...Object.values(ctx));const T=(id,x,y)=>({identifier:id,clientX:x,clientY:y});const ev=(...t)=>({changedTouches:t,preventDefault(){}});
let ok=0,bad=0;const chk=(c,m)=>{c?ok++:(bad++,console.log('FAIL',m))};
// 1) лівий палець посеред лівої половини — джойстик під пальцем
cv.fire('touchstart',ev(T(1,120,500)));chk(g.joy.id===1,'joy starts on left half');chk(J.style.transform==='translate(40px,-120px)',`base moves under finger: ${J.style.transform}`);
cv.fire('touchmove',ev(T(1,120,460)));chk(Math.abs(g.joy.y+0.93)<.02&&Math.abs(g.joy.x)<1e-9,`forward y=${g.joy.y}`);chk(J.classList.contains('run'),'push to edge = run ring');
cv.fire('touchmove',ev(T(1,130,500)));chk(g.joy.x>0&&g.joy.x<.3&&!J.classList.contains('run'),'small push = walk');
// 2) другий палець справа — камера, джойстик тримається
cv.fire('touchstart',ev(T(2,300,400)));chk(g.tdrag&&g.tdrag[2]===2,'right half = camera');cv.fire('touchmove',ev(T(2,250,400)));chk(Math.abs(g.camYaw-.3)<1e-9,`camera turns ${g.camYaw}`);chk(g.joy.id===1,'joystick kept');
// 3) палець далеко за краєм — основа підтягується
cv.fire('touchmove',ev(T(1,120,300)));chk(Math.hypot(g.joy.x,g.joy.y)<=1.0001&&g.joy.y<-.99,'clamped');chk(g.joy.cy<500,'base follows finger');
// 4) відпустили — усе скинуто, джойстик на місці
cv.fire('touchend',ev(T(1,120,300)));chk(g.joy.id===null&&g.joy.x===0&&g.joy.y===0&&J.style.transform==='','reset on release');
cv.fire('touchend',ev(T(2,250,400)));chk(g.tdrag===null,'camera finger released');
// 5) дотик угорі ліворуч (HUD) — камера, не джойстик
cv.fire('touchstart',ev(T(3,100,150)));chk(g.joy.id===null&&g.tdrag[2]===3,'top-left = camera');cv.fire('touchend',ev(T(3,100,150)));
// 6) у машині з кермом-кнопками джойстик схований — ліва половина крутить камеру
J.style.visibility='hidden';cv.fire('touchstart',ev(T(4,120,500)));chk(g.joy.id===null&&g.tdrag[2]===4,'hidden joystick = camera');cv.fire('touchend',ev(T(4,120,500)));J.style.visibility='visible';
// 7) дотик прямо в коло джойстика в спокої
J.fire('touchstart',ev(T(5,80,620)));chk(g.joy.id===5,'touch on joystick ring');J.fire('touchmove',ev(T(5,80+43,620)));chk(Math.abs(g.joy.x-1)<.01,`right x=${g.joy.x}`);J.fire('touchend',ev(T(5,80,620)));chk(g.joy.id===null,'ring release');
console.log(`джойстик: ok ${ok}, fail ${bad}`);if(bad)process.exitCode=1;

{
const s=fs.readFileSync(path.join(R,'08-ui-hero.js'),'utf8');const L=fs.readFileSync(path.join(R,'09-loop.js'),'utf8');
const a=s.indexOf('function ctxAct()'),b=s.indexOf('let tbMode=null;');const code=s.slice(a,b);
ok=0;bad=0;
const btn2={style:{},innerHTML:''};
const mk=over=>{const env=Object.assign({running:true,ADM:{free:false},inCar:null,TAXI:null,P:{userData:{},position:{x:0,z:0}},Z:[],CARS:[],PARKED:[],BENCHES:[],kwNearLm:null,TOUCHDEV:true,performance:{n:0,now(){return this.n+=200}},$:()=>btn2,
 interact:()=>'i',toggleCar:()=>'c',nearBench:r=>env.BENCHES.find(q=>Math.hypot(q[0],q[1])<r),
 nearest:(list,maxD,get)=>{let best=null,bd=maxD;for(const o of list){const p=get(o);const d=Math.hypot(p.x,p.z);if(d<bd){bd=d;best=o}}return best}},over);
 const f=new Function(...Object.keys(env),code+';return{ctxAct,ctxTick}');return f(...Object.values(env))};
let g=mk({});chk(g.ctxAct()===null,'nothing near → no button');g.ctxTick();chk(btn2.style.display==='none','hidden');
g=mk({CARS:[{g:{position:{x:2,z:0}},ai:true,kind:'car'}]});let r=g.ctxAct();chk(r&&r[1]==='УГНАТЬ'&&r[2]()==='c','ai car → УГНАТЬ');g.ctxTick();chk(btn2.style.display==='block'&&btn2.innerHTML.includes('УГНАТЬ'),'shown');
g=mk({CARS:[{g:{position:{x:2,z:0}},kind:'police'}]});chk(g.ctxAct()===null,'police car → nothing');
g=mk({Z:[{x:1,z:0,name:'Кафе'}],CARS:[{g:{position:{x:2,z:0}},kind:'car'}]});r=g.ctxAct();chk(r[1]==='ВОЙТИ'&&r[2]()==='i','zone first');
g=mk({Z:[{x:5,z:0,metro:'Держпром'}]});r=g.ctxAct();chk(r&&r[1]==='МЕТРО','metro within 6.5');
g=mk({BENCHES:[[1,0,0]]});chk(g.ctxAct()[1]==='СЕСТЬ','bench');
g=mk({P:{userData:{sit:1},position:{x:0,z:0}}});chk(g.ctxAct()[1]==='ВСТАТЬ','sitting → ВСТАТЬ');
g=mk({inCar:{}});chk(g.ctxAct()===null,'own car → none (exit is F)');
g=mk({inCar:{taxi:1},TAXI:{phase:'ride'}});chk(g.ctxAct()[1]==='ДОЕХАТЬ','taxi ride → skip');
g=mk({ADM:{free:true},CARS:[{g:{position:{x:2,z:0}},kind:'car'}]});chk(g.ctxAct()===null,'flying → none');
g=mk({PARKED:[[2,0]]});chk(g.ctxAct()[1]==='ВСКРЫТЬ','parked');
// камера за спиною: та сама формула, що в 09-loop
const i=L.indexOf('/* телефон (19.12)');const line=L.slice(i,L.indexOf('\n',i));
const step=new Function('inCar','TOUCHDEV','tdrag','joy','APT','MET','ADM','P','dt','camYaw',line.replace(/^\/\*.*?\*\//,'')+';return camYaw');
function walk(jx,jy,secs,cy0){let camYaw=cy0||0;const P={rotation:{y:(cy0||0)+Math.PI},userData:{v:1.55}};for(let t=0;t<secs;t+=1/60){const fwd=-jy,str=jx;const dir=camYaw+Math.PI+Math.atan2(-str,fwd);let da=dir-P.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));P.rotation.y+=da*Math.min(1,10/60);camYaw=step(null,true,null,{x:jx,y:jy,id:1},{},{},{},P,1/60,camYaw)}return{camYaw,ry:P.rotation.y}}
let w=walk(0,-1,3,0);chk(Math.abs(w.camYaw)<1e-6,'straight forward: camera unchanged');
w=walk(.5,-.85,3,0);chk(w.camYaw<-.3,`forward-right: camera turns after hero ${w.camYaw.toFixed(2)}`);
w=walk(1,0,3,0);chk(Math.abs(w.camYaw)<1e-9,'pure strafe: camera still');
w=walk(0,1,3,0);chk(Math.abs(w.camYaw)<1e-9,'walking back: camera still');
console.log(`кнопка дії й камера: ok ${ok}, fail ${bad}`);if(bad)process.exitCode=1;

}
{ // «ВИЙТИ» з машини не має стояти внизу поруч із ГАЗ / ГАЛЬМО / РУЧНИК (19.12: зачіпали на ходу — машина різко зупинялась)
const t=fs.readFileSync(path.join(__dirname,'..','..','src','index.tpl.html'),'utf8');const okTop=/#tbF\{top:/.test(t)&&!/#tbF[^{]*\{[^}]*bottom:calc\(/.test(t)&&!/id="tbF" style="[^"]*bottom/.test(t);
console.log(`кнопка ВИЙТИ вгорі: ${okTop?'ok':'FAIL'}`);if(!okTop)process.exitCode=1}
