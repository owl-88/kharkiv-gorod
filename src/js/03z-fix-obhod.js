
/* ===== Обхід карти 22.12 (задача «Найти и исправить баги по всей карте») =====
   1) Багатоквартирні будинки з OSM building:levels=1 (3,3 м) при 6+ квартирах або площі > 300 м² — помилка розмітки: ставимо 5 поверхів (17,3 м).
   2) Храми з частин OSM (Успенський собор з дзвіницею, Покровський монастир): стіни були з фото-фасадом житлового будинку (сітка вікон квартир) —
      тепер гладка штукатурка з високими арковими вікнами.
   3) Костел Успіння Пресвятої Діви Марії (Гоголя, 4): в OSM коробка 7,4 м і вежа 17 м пірамідою — тепер червона цегла, неоготичні вікна,
      двосхилий дах нави, вежа 26 м зі шпилем до ~44 м (висоти приблизні, за фото).
   4) Великі нежитлові будинки (≥ 500 м²: yes/office/retail/…) в OSM в 1 поверх (3,3 м) — плоскі «млинці» з половиною ряду вікон: ставимо 2 поверхи (6,6 м).
      Висота приблизна (OSM і фото з контейнера недоступні). Не чіпаємо будинки з власною моделлю (книжковий ринок, КЗ «Україна», Villa Tartufo, HOUSEKIT) і Гостиний Двір 12/3 (його піднімає 06k).
   5) Будинок ≥ 7 м на крутому схилі стоїть на нижній вулиці, а з верхнього боку видно менше поверху стіни (дім у Лопані (713, 1143): 1,6 м над дверима) —
      додаємо поверхи вниз по схилу (кратно 3,3 м), щоб згори було видно ≥ 4,5 м стіни. Основа не змінюється: внизу більше поверхів, як у справжніх домів на схилі. */
const OBH={apts:[],chu:[],katol:null,nonres:[],slope:[],ver:2};window.__OBH=OBH;
function obhPA(p){return Math.abs(p.reduce((s,q,i)=>{const n=p[(i+1)%p.length];return s+q[0]*n[1]-n[0]*q[1]},0))/2}
function obhC(p){let x=0,z=0;for(const q of p){x+=q[0];z+=q[1]}return[x/p.length,z/p.length]}
function fixObhod(D){if(!D||!D.b||D.__obh)return D;D.__obh=1;const B=D.b;
 /* 1) низькі багатоквартирні */
 for(const b of B){if(b.k!=='apartments'||b.part||!(b.h<6))continue;const a=obhPA(b.p);if((b.fl||0)>=6||a>300){b.h=17.3;b.obh=1;const c=obhC(b.p);OBH.apts.push([+c[0].toFixed(1),+c[1].toFixed(1),b.ad||''])}}
 /* 4) великі нежитлові в 1 поверх */
 const NRK=['yes','office','retail','commercial','civic','public','government','school','university','hotel','kindergarten','college'];
 for(const b of B){if(b.part||b.hp||!(b.h>3.2&&b.h<3.4)||!NRK.includes(b.k))continue;if(/Книжковий ринок|Кіноконцертна зала "Україна"|Villa Tartufo/.test(b.n||'')||b.ad==='Гостиний Двір, 12/3'||(typeof HOUSEKIT!=='undefined'&&HOUSEKIT[b.ad]))continue;
  if(obhPA(b.p)<500)continue;b.h=6.6;b.obh2=1;const c=obhC(b.p);OBH.nonres.push([+c[0].toFixed(1),+c[1].toFixed(1),b.ad||b.n||''])}
 /* 2) храми з частин OSM: скупчення бань (≥3 частини з roof:shape=dome/onion, хоч одна цибулина) — усі частини поруч отримують стіни храму.
    Благовіщенський собор (≈(−340,1430)) не чіпаємо: його переробляє задача «Візуал і реалістичність». */
 const cl=[];for(const b of B){if(!b.part||!['onion','dome'].includes(b.rs))continue;const[x,z]=obhC(b.p);let k=cl.find(k=>Math.hypot(k.x0-x,k.z0-z)<40);if(!k)cl.push(k={x0:x,z0:z,n:0,on:0,pts:[]});k.n++;if(b.rs==='onion')k.on++;k.pts.push([x,z])}
 for(const k of cl){if(k.n<3||!k.on)continue;const x=k.pts.reduce((s,p)=>s+p[0],0)/k.n,z=k.pts.reduce((s,p)=>s+p[1],0)/k.n;if(Math.hypot(x+340,z-1430)<90)continue;
  const R=Math.max(...k.pts.map(p=>Math.hypot(p[0]-x,p[1]-z)))+8;let n=0;
  for(const b of B){if(!b.part||b.chu)continue;const c=obhC(b.p);if(Math.hypot(c[0]-x,c[1]-z)>=R)continue;b.chu=1;n++;
   /* Успенський собор: дзвіниця в OSM сіра (#b1b1a1) — на фото біла з кремовим */if(Math.hypot(x-126,z-1503)<30&&/^#(b1b1a1|abab9b)$/i.test(b.c||''))b.c='#ece6d6'}
  OBH.chu.push([Math.round(x),Math.round(z),n])}
 /* 3) костел Успіння Пресвятої Діви Марії, Гоголя 4 */
 const kb=B.find(b=>!b.part&&b.ad==='Гоголя, 4'&&/Успіння Пресвятої/.test(b.n||''));
 if(kb){kb.h=14;kb.rs='gabled';kb.c='#9a4430';kb.rc='#4a5056';kb.chu=2;
  const t=B.find(b=>b.part&&/Успіння Пресвятої/.test(b.pn||''));if(t){t.m=0;t.h=26;t.rs='flat';t.c='#9a4430';t.chu=2;const c=obhC(t.p);OBH.katol={x:c[0],z:c[1],p:t.p,top:26}}}
 return D}
/* стіни храму: 4 × 8 м на плитку текстури (UV у метрах), аркові вікна; gothic — цегла і стрільчасті вікна */
const OBH_MC={};
function churchMat(base,ground,gothic){const key=(gothic?'g':'c')+base+(ground?'1':'0');if(OBH_MC[key])return OBH_MC[key];
 const t=canvasTex(256,512,(g,w,h)=>{const col=new THREE.Color(base||'#f2efe6');g.fillStyle='#'+col.getHexString();g.fillRect(0,0,w,h);
  if(gothic){/* цегла: ряди 0,094 м (6 px), шви світліші, перев'язка */for(let y=0;y<h;y+=6){g.fillStyle='rgba(225,205,190,.35)';g.fillRect(0,y,w,1);const off=(y/6)%2?8:0;for(let x=-off;x<w;x+=16){g.fillStyle='rgba(225,205,190,.3)';g.fillRect(x,y,1,6);const v=(Math.sin(x*12.9+y*78.2)*43758.5)%1;g.fillStyle=v>0?'rgba(0,0,0,'+(v*.12).toFixed(3)+')':'rgba(255,230,210,'+(-v*.08).toFixed(3)+')';g.fillRect(x+1,y+1,15,5)}}}
  else{for(let i=0;i<900;i++){const x=Math.random()*w,y=Math.random()*h;g.fillStyle='rgba(0,0,0,'+(Math.random()*.05).toFixed(3)+')';g.fillRect(x,y,2,2)}}
  /* карниз угорі плитки */g.fillStyle=gothic?'rgba(70,30,20,.55)':'rgba(255,255,255,.55)';g.fillRect(0,0,w,10);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,10,w,3);
  /* вікно: 1,3 × 3,4 м, низ на 2,2 м */const ww=84,x0=(w-ww)/2,yb=h-2.2*64,yt=yb-3.4*64;
  const path=()=>{g.beginPath();g.moveTo(x0,yb);g.lineTo(x0,yt+ww*.6);if(gothic){g.quadraticCurveTo(x0,yt,x0+ww/2,yt-6);g.quadraticCurveTo(x0+ww,yt,x0+ww,yt+ww*.6)}else g.arc(x0+ww/2,yt+ww*.6,ww/2,Math.PI,0);g.lineTo(x0+ww,yb);g.closePath()};
  g.save();g.translate(0,0);g.lineWidth=14;g.strokeStyle=gothic?'#c9b8a2':'#fbf9f2';path();g.stroke();g.restore();
  const gr=g.createLinearGradient(0,yt,0,yb);gr.addColorStop(0,gothic?'#3c4a5c':'#2c3440');gr.addColorStop(1,gothic?'#1b2029':'#151a20');g.fillStyle=gr;path();g.fill();
  g.strokeStyle=gothic?'rgba(200,190,170,.7)':'rgba(240,236,226,.8)';g.lineWidth=3;g.beginPath();g.moveTo(x0+ww/2,yt);g.lineTo(x0+ww/2,yb);g.moveTo(x0,yb-1.5*64);g.lineTo(x0+ww,yb-1.5*64);g.stroke();
  /* підвіконня */g.fillStyle=gothic?'#cdbfa9':'#ffffff';g.fillRect(x0-10,yb,ww+20,8)},true);
 t.repeat.set(1/4,1/8);const m=RMat({color:0xffffff,map:t},2.5,5,0x0b0b0b);m.userData.church=1;return OBH_MC[key]=m}
/* вежа костелу: восьмигранний шпиль, чотири башточки, хрест */
function obhExtras(){const k=OBH.katol;if(!k)return;const y0=THmin(k.p)+k.top,r=Math.sqrt(obhPA(k.p))/2;
 const M=new THREE.MeshPhongMaterial({color:0x3e4a4c,specular:0x445555,shininess:30}),S=mat(0xb48a6a);
 const g=new THREE.Group();g.position.set(k.x,y0,k.z);scene.add(g);g.userData.obhSpire=1;g.userData.dr=1;/* уже на рельєфі — liftScene не піднімає вдруге */
 mesh(CYL8,S,0,.4,0,r*1.02,.8,r*1.02,g);
 const sp=new THREE.Mesh(new THREE.ConeGeometry(r*.92,17,8),M);sp.position.set(0,.8+8.5,0);sp.castShadow=true;g.add(sp);
 for(const[dx,dz]of[[1,1],[1,-1],[-1,1],[-1,-1]]){mesh(BOX,S,dx*r*.82,1.1,dz*r*.82,.7,2.2,.7,g);const c=new THREE.Mesh(new THREE.ConeGeometry(.42,2.6,6),M);c.position.set(dx*r*.82,3.5,dz*r*.82);g.add(c)}
 const cr=mat(0xd9b24a);mesh(BOX,cr,0,.8+17+.9,0,.12,1.8,.12,g);mesh(BOX,cr,0,.8+17+1.2,0,.9,.12,.12,g);
 OBH.katol.spireTop=y0+.8+17+1.8;OBH.katol.y0=y0}
/* підключення без правок у 09-loop: виправлення даних одразу після завантаження міста, доробки — після build() */
/* «Пам'ятник засновникам міста» (козак Харко, Церетелі, 2004) на початку проспекту Науки: в OSM лише майданчик — бронзовий вершник ~6 м
   зі списом, щитом і луком на гранітному постаменті ~7 м (опис: travelsinua). Кінь і вершник спрощені, дивиться вздовж проспекту. */
function obhZasn(){const A=D.areas.find(a=>a.t==='monument'&&/засновникам/.test(a.n||''));if(!A)return;const[cx,cz]=obhC(A.p);
 let ang=0,bd=1e9;for(const r of D.roads||[]){const P=r.p||r.pts;if(!P)continue;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1];const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<1)continue;const t=Math.max(0,Math.min(1,((cx-a[0])*dx+(cz-a[1])*dz)/L/L));const d=Math.hypot(a[0]+dx*t-cx,a[1]+dz*t-cz);if(d<bd){bd=d;ang=Math.atan2(dx,dz)}}}
 if(Math.cos(ang)<0)ang+=Math.PI;/* обличчям на південь — до центру міста */
 const G=new THREE.MeshPhongMaterial({color:0x6d6a66,specular:0x333333,shininess:12}),G2=mat(0x55524f),M=new THREE.MeshPhongMaterial({color:0x5b4a30,specular:0x9a8460,shininess:45});
 const g=new THREE.Group();g.position.set(cx,0,cz);g.rotation.y=ang;scene.add(g);g.userData.obhZasn=1;
 mesh(BOX,G2,0,-.05,0,4.6,1.1,7.6,g);mesh(BOX,G2,0,.65,0,4,.3,7,g);mesh(BOX,G,0,4,0,3.1,6.4,5.8,g);mesh(BOX,G2,0,7.35,0,3.5,.3,6.2,g);
 const s=new THREE.Group();s.position.y=7.5;s.scale.setScalar(2.2);g.add(s);
 mesh(SPH,M,0,1.35,0,.38,.42,.92,s);for(const[x,z]of[[.2,.62],[-.2,.62],[.2,-.62],[-.2,-.62]])mesh(CYL,M,x,.6,z,.08,1.2,.08,s);
 const nk=mesh(CYL,M,0,1.78,.82,.15,.75,.19,s);nk.rotation.x=.65;const hd=mesh(BOX,M,0,2.08,1.12,.16,.22,.52,s);hd.rotation.x=.45;
 const tl=mesh(CONE,M,0,1.05,-1.0,.1,.8,.1,s);tl.rotation.x=-2.6;
 mesh(CYL,M,0,2.12,0,.17,.7,.17,s);mesh(SPH,M,0,2.62,0,.13,.14,.13,s);mesh(CONE,M,0,2.82,0,.13,.26,.13,s);
 for(const x of[.22,-.22]){const l=mesh(CYL,M,x,1.55,.12,.07,.6,.07,s);l.rotation.x=.4}
 const sp=mesh(CYL6,M,.3,2.5,.5,.025,3.2,.025,s);sp.rotation.x=.35;const st=mesh(CONE,M,.3,3.98,1.03,.05,.25,.05,s);st.rotation.x=.35;
 const sh=mesh(CYL,M,-.32,2.15,.08,.32,.05,.32,s);sh.rotation.z=Math.PI/2;
 const q=mesh(CYL,M,.12,2.3,-.2,.05,.55,.05,s);q.rotation.x=-.4;const bw=mesh(BOX,M,-.08,2.3,-.22,.03,.9,.03,s);bw.rotation.z=.6;
 const c=Math.cos(ang),sn=Math.sin(ang),fp=[[-2.3,-3.8],[2.3,-3.8],[2.3,3.8],[-2.3,3.8]].map(([x,z])=>[cx+x*c+z*sn,cz-x*sn+z*c]);addPoly(fp,14,'Пам\'ятник засновникам міста');
 OBH.zasn={x:cx,z:cz}}

/* 5) будинок на крутому схилі: з верхнього боку видно менше поверху — додаємо поверхи вниз по схилу. Працює в build() перед циклом будинків
   (обгортка buildRoadPts: рельєф, площі й точки доріг уже ті самі, що й у циклі); кеш основи не лишаємо — цикл порахує її як завжди.
   Колізія (POLYS) теж отримує нову висоту */
function obhSlope(rp){if(!HG||!D||!D.b||!rp)return;const rp0=RP;RP=rp;try{
 for(const b of D.b){if(b.part||b.hp||b.hid||b.mast||b.obh||b.obhS||!(b.h>=7)||(b.m||0)>=1||b.p._custom)continue;if(['construction','ruins','roof','garages','garage'].includes(b.k))continue;
  if(/ТРЦ «Нікольський»/.test(b.n||'')||(typeof HOUSEKIT!=='undefined'&&HOUSEKIT[b.ad]))continue;
  const had=b.p._bh,bh=baseH(b.p);if(had==null)delete b.p._bh;const up=THmax(b.p),vis=bh+b.h-up;if(up-bh<2.5||vis>=3.3)continue;
  const k=Math.ceil((4.5-vis)/3.3);b.h0=b.h;b.h=+(b.h+k*3.3).toFixed(1);b.obhS=k;for(const o of POLYS)if(o.p===b.p)o.h=b.h;const c=obhC(b.p);OBH.slope.push([+c[0].toFixed(1),+c[1].toFixed(1),b.ad||b.n||'',b.h0,b.h])}}finally{RP=rp0}}
{const br0=buildRoadPts;buildRoadPts=function(){const r=br0.apply(this,arguments);try{obhSlope(r)}catch(e){console.warn('obhSlope',e)}return r}}
{const lc0=loadCity;loadCity=async function(){return fixObhod(await lc0.apply(this,arguments))};
 /* build асинхронний (етапи екрана завантаження): доробки — після того, як місто справді добудоване */
 const b0=build;build=async function(){const r=await b0.apply(this,arguments);try{obhExtras()}catch(e){console.warn('obhExtras',e)}try{obhZasn()}catch(e){console.warn('obhZasn',e)}return r}}
