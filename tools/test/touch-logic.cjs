// Логіка сенсорного керування без браузера (19.12.2026): плаваючий джойстик, камера свайпом, кнопка дії, камера за спиною.
// Запуск: node tools/test/touch-logic.cjs   (код виходу 0 — усе гаразд)
// Перевірка сенсорного керування без браузера: фейкові елементи й дотики
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..','..','src','js');const src=fs.readFileSync(path.join(R,'08-ui-hero.js'),'utf8');
const a=src.indexOf("const joy={x:0"),b=src.indexOf("/* натиснута кнопка");const code=src.slice(a,b);
function El(rect){const L={};return{style:{},offsetWidth:112,classList:{s:new Set(),add(...c){c.forEach(x=>this.s.add(x))},remove(...c){c.forEach(x=>this.s.delete(x))},toggle(c,v){v?this.s.add(c):this.s.delete(c)},contains(c){return this.s.has(c)}},
 addEventListener(t,f){(L[t]=L[t]||[]).push(f)},fire(t,e){(L[t]||[]).forEach(f=>f(e))},querySelector(){return this.i||(this.i={style:{}})},
 getBoundingClientRect(){const m=/translate\(([-\d.]+)px,([-\d.]+)px\)/.exec(this.style.transform||'');const dx=m?+m[1]:0,dy=m?+m[2]:0;return{left:rect[0]+dx,top:rect[1]+dy,width:112,height:112}}}}
const W=393,H=700;const J=El([24,H-24-112]);const cv=El([0,0]);
const pitchC=v=>Math.max(-.7,Math.min(1.3,v));const ctx={pitchC,TOUCHDEV:true,innerWidth:W,innerHeight:H,inCar:null,ADM:{free:false},SET:{cam:1},camYaw:0,camPitch:.3,cv,getComputedStyle:()=>({display:'block'}),$:id=>id==='joy'?J:null};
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
// 8) 29.12, owl: «джойстик движения не должен нажиматься по центру экрана» — на всіх розмірах екрана (телефон вертикально й горизонтально, планшет) дотик у середню смугу (40–60 % ширини) і праворуч — лише камера; ліва частина внизу — джойстик
for(const[w,h]of[[393,700],[375,667],[390,844],[430,932],[852,393],[932,430],[667,375],[768,1024],[1024,768]]){const J2=El([24,h-24-112]),cv2=El([0,0]);const c2=Object.assign({},ctx,{innerWidth:w,innerHeight:h,cv:cv2,$:id=>id==='joy'?J2:null});
 const g2=new Function(...Object.keys(c2),code+';return {joy,get tdrag(){return tdrag}}')(...Object.values(c2));let mid=0,left=0,id=100;
 for(let fx=.4;fx<=1.0001;fx+=.05)for(let fy=.05;fy<=.95;fy+=.1){const x=Math.min(w-1,w*fx),y=h*fy;cv2.fire('touchstart',ev(T(++id,x,y)));if(g2.joy.id!=null)mid++;cv2.fire('touchend',ev(T(id,x,y)))}
 for(const fx of[.08,.2,.3])for(const fy of[.75,.9]){cv2.fire('touchstart',ev(T(++id,w*fx,h*fy)));if(g2.joy.id===id)left++;cv2.fire('touchend',ev(T(id,w*fx,h*fy)))}
 chk(mid===0,`${w}×${h}: дотик у центр/праворуч запустив джойстик ${mid} раз`);chk(left===6,`${w}×${h}: ліворуч унизу джойстик ${left}/6`)}
console.log(`джойстик: ok ${ok}, fail ${bad}`);if(bad)process.exitCode=1;

{
const s=fs.readFileSync(path.join(R,'08-ui-hero.js'),'utf8');const L=fs.readFileSync(path.join(R,'09-loop.js'),'utf8');
const a=s.indexOf('function ctxAct()'),b=s.indexOf('let tbMode=null;');const code=s.slice(a,b);
ok=0;bad=0;
const btn2={style:{},innerHTML:''};
const mk=over=>{const env=Object.assign({running:true,ADM:{free:false},inCar:null,TAXI:null,P:{userData:{},position:{x:0,z:0}},Z:[],CARS:[],PARKED:[],BENCHES:[],kwNearLm:null,TOUCHDEV:true,performance:{n:0,now(){return this.n+=200}},$:()=>btn2,
 interact:()=>'i',spZ:q=>q,ICO:new Proxy({},{get:(t,k)=>'<svg data-i="'+String(k)+'"></svg>'}),toggleCar:()=>'c',nearBench:r=>env.BENCHES.find(q=>Math.hypot(q[0],q[1])<r),
 nearest:(list,maxD,get)=>{let best=null,bd=maxD;for(const o of list){const p=get(o);const d=Math.hypot(p.x,p.z);if(d<bd){bd=d;best=o}}return best}},over);
 const f=new Function(...Object.keys(env),code+';return{ctxAct,ctxTick}');return f(...Object.values(env))};
let g=mk({});chk(g.ctxAct()===null,'nothing near → no button');g.ctxTick();chk(btn2.style.display==='none','hidden');
g=mk({CARS:[{g:{position:{x:2,z:0}},ai:true,kind:'car'}]});let r=g.ctxAct();chk(r&&r[1]==='УГНАТЬ'&&r[2]()==='c','ai car → УГНАТЬ');g.ctxTick();chk(btn2.style.display==='block'&&btn2.innerHTML.includes('УГНАТЬ'),'shown');
g=mk({CARS:[{g:{position:{x:2,z:0}},kind:'police'}]});chk(g.ctxAct()===null,'police car → nothing');
g=mk({Z:[{x:1,z:0,name:'Кафе'}],CARS:[{g:{position:{x:2,z:0}},kind:'car'}]});r=g.ctxAct();chk(r[1]==='ВОЙТИ'&&r[2]()==='i','zone first');
g=mk({Z:[{x:5,z:0,metro:'Держпром'}]});r=g.ctxAct();chk(r&&r[1]==='МЕТРО','metro within 6.5');
g=mk({Z:[{x:1,z:0,metro:'Університет',sp:{}}]});r=g.ctxAct();chk(r&&r[1]==='ВОЙТИ'&&r[2]()==='i','metro stairs: ВОЙТИ at doors');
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

// 4) нахил камери (20.12.2026): можна опустити камеру нижче героя й подивитися вгору; камера не йде під землю
{const s=fs.readFileSync(path.join(R,'08-ui-hero.js'),'utf8'),L=fs.readFileSync(path.join(R,'09-loop.js'),'utf8');ok=0;bad=0;
 const a=s.indexOf('const PITCH_LO'),b=s.indexOf("cv.addEventListener('mousedown'");const env=new Function(s.slice(a,b)+';return{PITCH_LO,PITCH_HI,pitchC,camOrbit,camSmooth}')();
 chk(env.PITCH_LO<=-.6,`можна дивитися знизу: ${env.PITCH_LO}`);chk(env.PITCH_HI>=1.2,`можна дивитися згори: ${env.PITCH_HI}`);chk(env.pitchC(-5)===env.PITCH_LO&&env.pitchC(5)===env.PITCH_HI,'межі тримаються');
 chk(!/Math\.max\(\.04,Math\.min\(1\.2,camPitch/.test(s),'старої межі .04…1.2 ніде нема (миша, перетягування, дотик)');chk((s.match(/camPitch=pitchC\(/g)||[]).length===3,'миша, перетягування й дотик — через pitchC');
 chk(/camOrbit\(tq,cs\.y,cs\.p,dist,TH,inCar\?/.test(L)&&/cs=camSmooth\(dt,[^,]+,camYaw,camPitch,/.test(L)&&/cam\.lookAt\(tq\.x,camLY,tq\.z\)/.test(L),'цикл бере камеру з camOrbit');
 /* згладжений поворот камери (23.12): наздоганяє за ~0,1–0,2 с, не перескакує ціль, через 2π не крутиться довгим шляхом, телепорт — одразу */
 {const C=env.camSmooth;C(1/60,false,0,.3,false);C(1/60,true,0,.3,false);let r;for(let i=0;i<6;i++)r=C(1/60,true,.5,.3,false);chk(r.y>.2&&r.y<.5,`за 0,1 с камера пройшла частину повороту: ${r.y.toFixed(3)}`);
  for(let i=0;i<30;i++)r=C(1/60,true,.5,.3,false);chk(Math.abs(r.y-.5)<.005,`за 0,6 с дійшла: ${r.y.toFixed(4)}`);
  let mx=0;C(1/60,false,0,.3,false);C(1/60,true,0,.3,false);for(let i=0;i<120;i++){r=C(1/60,true,.8,.3,false);mx=Math.max(mx,r.y)}chk(mx<=.8+1e-9,'не перескакує ціль');
  C(1/60,false,3.1,.3,false);C(1/60,true,3.1,.3,false);for(let i=0;i<60;i++)r=C(1/60,true,3.1,.3,false);let mn=9;for(let i=0;i<5;i++){r=C(1/60,true,3.3-2*Math.PI,.3,false);const e=Math.abs(Math.atan2(Math.sin(r.y-3.2),Math.cos(r.y-3.2)));mn=Math.min(mn,9-e)}chk(Math.abs(Math.atan2(Math.sin(r.y-3.3),Math.cos(r.y-3.3)))<.12&&9-mn<.12,'через ±π — коротким шляхом, без обороту');
  C(1/60,false,0,.3,false);C(1/60,true,0,.3,false);r=C(1/60,true,2,.3,false);chk(r.y===2,'стрибок кута >1,4 рад — одразу (телепорт, метро)');
  r=C(1/60,false,1,.5,false);chk(r.y===1&&r.p===.5,'вимкнено (квартира, метро) — без згладжування');
  C(1/60,false,0,.3,false);C(1/60,true,0,.3,false);let a1=C(1/60,true,.3,.3,true).y;C(1/60,false,0,.3,false);C(1/60,true,0,.3,false);let a2=C(1/60,true,.3,.3,false).y;chk(a1>a2,'миша з захопленням — швидше за дотик');
  C(1/60,false,0,.3,false);C(1/60,true,0,.3,false);for(let i=0;i<12;i++)r=C(1/60,true,0,.9,false);chk(r.p>.6&&r.p<.9,`нахил теж плавно: ${r.p.toFixed(3)}`)}
 const tp={x:0,y:0,z:0},flat=()=>0,hill=(x,z)=>x*.3;
 // звичайний нахил — як раніше
 {const[cx,cy,cz,ly]=env.camOrbit(tp,0,.3,6,flat);chk(Math.abs(Math.hypot(cx,cz)-6*Math.cos(.3))<1e-9&&Math.abs(cy-(1.7+6*Math.sin(.3)))<1e-9&&ly===1.6,'нахил .3 як раніше')}
 // знизу: камера над землею, нижче голови, ближче, погляд угору
 for(const g of[flat,hill])for(const p of[-.1,-.4,-.7])for(const yaw of[0,1.5,3,4.5]){const[cx,cy,cz,ly]=env.camOrbit(tp,yaw,p,6,g);const up=Math.atan2(ly-cy,Math.hypot(cx,cz));
  chk(cy>=g(cx,cz)+.6-1e-9||Math.hypot(cx,cz)<=1.1*Math.cos(p)+1e-9,`над землею p=${p} yaw=${yaw}: y=${cy.toFixed(2)} земля=${g(cx,cz).toFixed(2)}`);chk(cy<1.7,`нижче голови p=${p}`);chk(up>0,`дивиться вгору p=${p}`)}
 {const[,cy,,ly]=env.camOrbit(tp,0,-.7,6,flat),[cx2,cy2,cz2]=env.camOrbit(tp,0,-.7,6,flat);const up=Math.atan2(ly-cy2,Math.hypot(cx2,cz2));chk(up>.6,`знизу видно високо вгору: ${(up*57.3).toFixed(0)}°`)}
 {const[cx,,cz]=env.camOrbit(tp,0,-.7,11,flat,4.2*.6+1);chk(Math.hypot(cx,cz)>=(4.2*.6+1)*Math.cos(.7)-1e-9,'у машині камера знизу лишається за кузовом')}
 console.log(`нахил камери: ok ${ok}, fail ${bad}`);if(bad)process.exitCode=1}

// 5) рух героя з вагою, камера з запізненням, стрибок і присід (20.12.2026)
{const s=fs.readFileSync(path.join(R,'08-ui-hero.js'),'utf8'),L=fs.readFileSync(path.join(R,'09-loop.js'),'utf8'),T=fs.readFileSync(path.join(R,'..','index.tpl.html'),'utf8');ok=0;bad=0;
 const a=s.indexOf('const PITCH_LO'),b=s.indexOf("cv.addEventListener('mousedown'");const acts=[];const btn={classList:{on:false,toggle(c,v){this.on=v}}};
 const env={P:{userData:{},rotation:{x:0,y:0,z:0,order:'XYZ'}},P3:{H:null},running:true,inCar:null,ADM:{free:false},APT:{on:false},SND:null,WINTER:false,stepSnd:()=>acts.push('step'),
  $:id=>id==='menu'?{classList:{contains:()=>false}}:id==='tbC'?btn:null,p3Act:(g,c,d)=>{g.userData.act3={c,t:0,d};acts.push(c)}};
 const E=new Function(...Object.keys(env),s.slice(a,b)+';return{heroSteer,heroGait,heroLean,camFollow,heroJump,heroCrouch,heroJumpTick,JMP}')(...Object.values(env));
 const dt=1/60,run=(u,dir,vt,isRun,t)=>{for(let i=0;i<t/dt;i++)E.heroSteer(u,dir,vt,isRun,dt)};
 // 21.12 «стало резким»: розгін і гальмування без ривка — прискорення наростає, біля мети сходить нанівець; але не затяжне
 const jerk=(u,dir,vt,isRun,t)=>{let mx=0,pa=u.a||0;for(let i=0;i<t/dt;i++){E.heroSteer(u,dir,vt,isRun,dt);if(u.v!==vt)mx=Math.max(mx,Math.abs((u.a-pa)/dt));pa=u.a}return mx};/* кадр, де вже стала на мету, не рахуємо: там лишок прискорення менший за 1,5 м/с² */
 {const u={v:0,hd:0};run(u,0,5.6,true,.1);chk(u.v<.25,`старт бігу не ривком: ${u.v.toFixed(2)} за 0,1 с`);run(u,0,5.6,true,.9);chk(u.v>4.3,`але за 1 с уже ${u.v.toFixed(2)} м/с`);run(u,0,5.6,true,.8);chk(Math.abs(u.v-5.6)<.01,'біг 5,6 м/с');
  run(u,0,0,true,.25);chk(u.v<4.5&&u.v>2,`гальмування з бігу плавне: ${u.v.toFixed(2)}`);run(u,0,0,true,.8);chk(u.v===0,'з бігу стоїть за ~1 с')}
 {const u={v:0,hd:0};chk(jerk(u,0,5.6,true,2)<=20.01&&jerk(u,0,0,true,2)<=40.01,'прискорення змінюється поступово (ривок обмежено)')}
 // крок: рушає й зупиняється м'яко, але за пів секунди
 {const u={v:1.55,hd:0};run(u,0,0,false,.17);chk(u.v>.6,`крок не завмирає миттєво: ${u.v.toFixed(2)}`);run(u,0,0,false,.4);chk(u.v===0,'але за 0,6 с стоїть');run(u,0,1.55,false,.1);chk(u.v<.2,`рушає без ривка: ${u.v.toFixed(2)}`);run(u,0,1.55,false,1);chk(u.v===1.55,'і виходить на крок')}
 // стоячи повертається плавно, але швидко; на бігу — дугою
 {const u={v:0,hd:0};run(u,Math.PI/2,1.55,false,.05);chk(u.hd>.2&&u.hd<.8,`стоячи поворот починається одразу, без ривка: ${u.hd.toFixed(2)}`);run(u,Math.PI/2,1.55,false,.3);chk(Math.abs(u.hd-Math.PI/2)<.05,`і за 0,35 с доходить: ${u.hd.toFixed(2)}`)}
 {const u={v:5.6,hd:0};run(u,Math.PI/2,5.6,true,.12);chk(u.hd>.15&&u.hd<1,`на бігу 90° не миттєво: ${u.hd.toFixed(2)}`);run(u,Math.PI/2,5.6,true,.9);chk(Math.abs(u.hd-Math.PI/2)<.02,'але доходить')}
 // джойстик: легкий наклон — крок, сильний і втриманий — біг, з бігу назад — коли відпустив до 3/4
 {const u={};const G=(jm,t)=>{let g;for(let i=0;i<t/dt;i++)g=E.heroGait(u,jm,false,jm,dt);return g};
  let g=G(.3,.3);chk(!g.run&&g.k>.25&&g.k<.45,`легкий наклон — повільний крок (${g.k.toFixed(2)})`);g=G(.7,.3);chk(!g.run&&g.k===1,'середній — звичайний крок');
  g=G(.95,.1);chk(!g.run,'ривок пальцем до краю — ще не біг');g=G(.95,.4);chk(g.run,'втримав біля краю — біг');g=G(.82,.5);chk(g.run,'трохи відпустив — біг триває');g=G(.6,.3);chk(!g.run,'відпустив — знову крок');
  g=G(0,.1);chk(!g.run&&g.k===0,'відпустив джойстик — стоїть');const w={};chk(E.heroGait(w,0,true,1,dt).run&&!E.heroGait(w,0,false,1,dt).run&&E.heroGait(w,0,false,1,dt).k===1,'ПК: Shift — біг, без Shift — крок')}
 // розворот назад на бігу: спершу гальмує
 {const u={v:5.6,hd:0};run(u,Math.PI,5.6,true,.3);chk(u.v<4,`розворот на бігу — гальмує: ${u.v.toFixed(2)}`)}
 // нахил: у поворот і вперед при розгоні, у межах
 {const u={v:5.6,hd:0};E.heroSteer(u,1,5.6,true,dt);for(let i=0;i<20;i++)E.heroSteer(u,u.hd+1,5.6,true,dt);chk(u.roll<0&&u.roll>=-.16,`крен у поворот ліворуч (до центру повороту): ${u.roll.toFixed(3)}`);
  const w={v:0,hd:0};for(let i=0;i<10;i++)E.heroSteer(w,0,5.6,true,dt);chk(w.pitch>.02&&w.pitch<=.14,`нахил уперед при розгоні: ${w.pitch.toFixed(3)}`);
  const g={rotation:{x:0,y:0,z:0,order:'XYZ'}};for(let i=0;i<60;i++)E.heroLean(g,u,dt);chk(g.rotation.order==='YXZ'&&Math.abs(g.rotation.z-u.roll)<.01,'тіло нахиляється за креном, осі YXZ');
  const gk={rotation:{x:-1.35,y:0,z:0,order:'YXZ'}};E.heroLean(gk,{knock:1,pitch:.1,roll:0},dt);chk(gk.rotation.x===-1.35,'збитий герой лежить — нахил не чіпає')}
 // камера: наздоганяє з запізненням, телепорт — одразу, у машині — точно на героя
 {const tp={x:0,y:0,z:0};E.camFollow(tp,dt,true);tp.x=.5;const q=E.camFollow(tp,dt,true);chk(q.x>0&&q.x<.5,`камера трохи запізнюється: ${q.x.toFixed(3)}`);
  for(let i=0;i<60;i++)E.camFollow(tp,dt,true);chk(Math.abs(E.camFollow(tp,dt,true).x-.5)<.01,'і наздоганяє');tp.x=50;chk(E.camFollow(tp,dt,true).x===50,'телепорт — одразу');
  chk(E.camFollow(tp,dt,false)===tp,'у машині/квартирі — без запізнення')}
 // гойдання на бігу — у межах 4 см, на кроці нема
 {env.P.userData.v=5.6;let mx=0;const tp={x:0,y:0,z:0};E.camFollow(tp,dt,true);for(let i=0;i<120;i++){env.P.userData.ph=i*.2;mx=Math.max(mx,Math.abs(E.camFollow(tp,dt,true).y))}chk(mx>.02&&mx<=.0401,`гойдання на бігу ${mx.toFixed(3)} м`);
  env.P.userData.v=1.5;chk(E.camFollow(tp,dt,true).y===0,'на кроці не гойдає');env.P.userData.v=0}
 // стрибок: висота ~0,6 м, у повітрі ~0,7 с, приземлення — рух Jump_Land і звук кроку
 {const u=env.P.userData;E.heroJump();chk(acts.includes('jumpS'),'стрибок — рух Jump_Start');let h=0,t=0;for(;t<3;t+=dt){const y=E.heroJumpTick(u,dt,0);h=Math.max(h,y);if(!(u.jy>0))break}
  chk(h>.5&&h<.75,`висота ${h.toFixed(2)} м`);chk(t>.6&&t<.8,`у повітрі ${t.toFixed(2)} с`);chk(u.act3&&u.act3.c==='jumpE'&&acts.includes('step'),'приземлення — Jump_Land і звук');
  E.heroJump();E.heroJump();chk(u.jv===JMP_V(),'другий стрибок у повітрі не можна');function JMP_V(){return E.JMP.v0-0}while(u.jy>0||u.jv>0)E.heroJumpTick(u,dt,0)}
 // присід: перемикається, кнопка жовта, рушив — устає; у машині й на лавці — ні
 {const u=env.P.userData;u.act3=null;E.heroCrouch();chk(u.crouch&&u.act3.c==='crouch'&&btn.classList.on===false,'присів (рух Crouch_Idle_Loop)');E.heroJumpTick(u,dt,0);chk(btn.classList.on,'кнопка ПРИСЕСТЬ світиться');
  E.heroJumpTick(u,dt,.8);chk(!u.crouch&&!u.act3,'рушив — устав');E.heroJumpTick(u,dt,0);chk(!btn.classList.on,'кнопка згасла');
  u.sit=1;E.heroCrouch();E.heroJump();chk(!u.crouch&&!(u.jy>0),'на лавці не стрибає й не присідає');u.sit=0}
 // підключено в грі
 chk(/heroGait\(u,inCar\|\|ADM\.free\?0:Math\.hypot\(joy\.x,joy\.y\)/.test(L)&&/heroSteer\(u,m>\.1\?u\.dir:null,vt,run,dt\)/.test(L)&&/const a=u\.hd;/.test(L)&&/heroLean\(P,u,dt\)/.test(L),'цикл ходьби: heroSteer, рух по u.hd, heroLean');
 chk(/heroJumpTick\(u,dt,/.test(L)&&/P\.position\.y=nb\+/.test(L),'висота стрибка над землею');
 chk(/e\.code==='Space'\)heroJump\(\)/.test(s)&&/e\.code==='KeyC'\)heroCrouch\(\)/.test(s),'ПК: Пробіл — стрибок, C — присід');
 chk(/id="tbJ"/.test(T)&&/id="tbC"/.test(T)&&/tap\('tbJ'/.test(s)&&/tap\('tbC'/.test(s)&&/\$\('tbJ'\)\.style\.display=\$\('tbC'\)\.style\.display=\(inCar\|\|ADM\.free\)\?'none':'block'/.test(s),'телефон: кнопки ПРЫЖОК і ПРИСЕСТЬ біля кулака, у машині сховані');
 chk(/"ПРЫЖОК":"СТРИБОК"/.test(L)&&/"ПРИСЕСТЬ":"ПРИСІСТИ"/.test(L),'переклад кнопок');
 console.log(`рух героя, стрибок, присід: ok ${ok}, fail ${bad}`);if(bad)process.exitCode=1}
