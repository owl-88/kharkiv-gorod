/* значки кнопок (30.12, чистка екранів за deslop-ui): один набір лінійних SVG замість емодзі. Емодзі на iPhone — кольорові картинки, на ПК інші, і не схожі на значок режиму фото */
const ICO=(()=>{const D={enter:'<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M4 12h10"/><path d="M10 8l4 4-4 4"/>',exit:'<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M9 12h11"/><path d="M16 8l4 4-4 4"/>',
 car:'<path d="M3 16v-3l2.2-5h13.6L21 13v3z"/><path d="M3 13h18"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/>',taxi:'<path d="M3 16v-3l2.2-5h13.6L21 13v3z"/><path d="M3 13h18"/><path d="M10 8V5h4v3"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/>',
 seat:'<path d="M5 11V7h14v4"/><path d="M3 11h18"/><path d="M6 11v7M18 11v7"/>',talk:'<path d="M4 5h16v11H10l-5 4v-4H4z"/>',bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
 stand:'<circle cx="12" cy="4.5" r="2"/><path d="M12 8v7M8 11h8M12 15l-3 6M12 15l3 6"/>',skip:'<path d="M4 6l7 6-7 6zM12 6l7 6-7 6z"/>',metro:'<path d="M4 18L8 6l4 8 4-8 4 12"/>',
 horn:'<path d="M4 10v4h3l8 4V6l-8 4z"/><path d="M18.5 9a4 4 0 0 1 0 6"/>',punch:'<path d="M7 12V8.5a1.5 1.5 0 0 1 3 0V11M10 11V7.5a1.5 1.5 0 0 1 3 0V11M13 11V8.5a1.5 1.5 0 0 1 3 0V13a6 6 0 0 1-6 6H9a4.5 4.5 0 0 1-4.5-4.5V13a1.5 1.5 0 0 1 3 0"/>',
 jump:'<path d="M12 19V5M6 11l6-6 6 6"/>',crouch:'<path d="M12 5v14M6 13l6 6 6-6"/>',pause:'<path d="M9 5v14M15 5v14"/>',left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>',
 cup:'<path d="M6 8h10v6a5 5 0 0 1-10 0z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2"/><path d="M9 3v2M13 3v2"/>',food:'<path d="M4 13a8 6 0 0 1 16 0z"/><path d="M4 16.5h16"/>',torch:'<path d="M8 3h8l-2 6v11h-4V9z"/><path d="M10 9h4"/>',
 umb:'<path d="M3 12a9 8 0 0 1 18 0z"/><path d="M12 12v6a2 2 0 0 0 4 0"/>',cam:'<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.5"/>',trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
 gift:'<path d="M4 10h16v4H4zM6 14v6h12v-6M12 10v10"/><path d="M12 10C10 6 6 6 6 8.5S12 10 12 10s6 1 6-1.5S14 6 12 10"/>'};
 const o={};for(const k in D)o[k]='<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+D[k]+'</svg>';return o})();
document.querySelectorAll('[data-ico]').forEach(e=>{e.innerHTML=ICO[e.dataset.ico]||''});

/* хто з «вільних» перехожих зникає за 45 с: лише випадкові (водій угнаного авто, пасажири таксі). Люди історії (хозяйка, Тарас — sj:1) стоять, поки потрібні:
 раніше їх теж прибирало, а зона «Ганна Петрівна — ГОВОРИТЬ» лишалась без людини (owl 29.12 «Хозяйка пропала», «Тараса так и не нашел»). Автотест start.cjs */
function freeGone(p){return!!p.free&&!p.sj}
function heroMenu(done){if(document.pointerLockElement)document.exitPointerLock();for(const k in K)K[k]=0;$('menu').classList.add('on');
 const sw=(k,list)=>`<div class="hsw">${list.map((c,i)=>`<i data-k="${k}" data-v="${i}" class="${HERO[k]===i?'on':''}" style="background:#${c.toString(16).padStart(6,'0')}"></i>`).join('')}</div>`;
 const ch=(k)=>`<div class="hch">${HOPT[k].map(([v,t])=>`<b data-k="${k}" data-v="${v}" class="${String(HERO[k])===String(v)?'on':''}">${t}</b>`).join('')}</div>`;
 const row=(t,h)=>`<div class="hrow"><span>${t}</span>${h}</div>`;const f=HERO.sex==='f',sum=SEASON==='summer';
 $('box').innerHTML=`<h2>ПЕРСОНАЖ</h2><div class="hwrap"><canvas id="hcv" width="196" height="280"></canvas><div class="hcol">
  <input id="hnm" maxlength="20" placeholder="Имя" value="${esc(HERO.name)}">`+row('Пол',ch('sex'))+row('Возраст',ch('age'))+row('Кожа',sw('skin',HC.skin))+row('Волосы',sw('hair',HC.hair))+row('Причёска',ch('hairS'))+(f?'':row('Борода',ch('beard')))+`</div></div>`
  +row('Головной убор',ch('hatT'))+(HERO.hatT!=='none'?sw('hatC',HC.hat):'')+row('Шарф',ch('scarfOn'))+(HERO.scarfOn?sw('scarfC',HC.scarf):'')+row('Верхняя одежда',ch('coatT'))+sw('coatC',HC.coat)+row('Брюки',sw('pants',HC.pants))+row('Обувь',sw('shoe',HC.shoe))
  +`<p class="hnote">${sum?'Сейчас лето: вместо верхней одежды — футболка того же цвета, без шапки и шарфа.':WINTER?'Сейчас зима: шапка, шарф и перчатки — как выберете.':'Межсезонье: вязаная шапка только зимой, пуховик заменяется курткой.'}</p>
  <div class="hbt"><button id="hrnd">Случайно</button><button id="hok">Готово</button></div>`;
 const nm=$('hnm');nm.oninput=()=>{HERO.name=nm.value.replace(/[<>]/g,'').slice(0,20)};
 $('box').querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{const k=e.dataset.k;let v=e.dataset.v;HERO[k]=(e.tagName==='I'||k==='scarfOn')?+v:v;heroMenu(done)});
 $('hrnd').onclick=()=>{heroRand();heroMenu(done)};$('hok').onclick=()=>{if(!HERO.name.trim())HERO.name=HNAMES[HERO.sex][0];clearInterval(HPV&&HPV.iv);applyHero();done()};
 heroPrev();clearInterval(HPV.iv);let dr=null;const c=$('hcv');c.onpointerdown=e=>{dr=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(dr!=null){HPV.a+=(e.clientX-dr)*.02;dr=e.clientX;heroDraw()}};c.onpointerup=()=>dr=null;
 HPV.iv=setInterval(()=>{if(!$('hcv')){clearInterval(HPV.iv);return}if(P3.ready&&HPV.g&&!HPV.g.userData.r3p)heroPrev();/* 3D-модель довантажилась, поки меню відкрите — показати її, а не просту фігурку */if(dr==null){HPV.a+=.03;heroDraw()}},60)}
const S={alerts:true,money:2000,fo:70,en:90,t:8*60,day:1,wanted:0,wantT:0,ach:{},mission:null,delivered:0,wp:null};
let inCar=null,camYaw=Math.PI,camPitch=.3,running=false;const KEY='kharkiv-city-v3';
/* запис і читання — у 08f-sohr.js (версія формату, напрям погляду, доставка, мітка GPS, машина, заповнена пам'ять) */function save(){return sohrSave()}
function loadSave(){return sohrLoad()}
const K={};let drag=null;const cv=$('c');
addEventListener('keydown',e=>{if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;/* пишемо імʼя — не керуємо персонажем */if(e.code==='KeyM'&&running&&!$('menu').classList.contains('on')){mapOpen()?closeMap():openMap();return}if(mapOpen()){if(e.code==='Escape')closeMap();return}if($('menu').classList.contains('on'))return;K[e.code]=1;if(e.code==='KeyF')toggleCar();if(e.code==='KeyT')callTaxi();if(e.code==='KeyE')interact();if(!e.repeat&&!inCar&&!ADM.free){if(e.code==='Space')heroJump();if(e.code==='KeyC')heroCrouch()}if(e.code==='Escape')pause()});addEventListener('keyup',e=>K[e.code]=0);/* клавіша «залипла»: вікно втратило фокус — скидаємо всі натискання */const kReset=()=>{for(const k in K)K[k]=0};addEventListener('blur',kReset);document.addEventListener('visibilitychange',kReset);
/* нахил камери (20.12.2026, за словами власника: «камера не опускается ниже и нельзя глянуть что выше персонажа»): від −0,7 (знизу, видно небо й верх будинків над героєм) до 1,3 (майже згори) */const PITCH_LO=-.7,PITCH_HI=1.3;function pitchC(v){return Math.max(PITCH_LO,Math.min(PITCH_HI,v))}
/* камера за спиною по колу; якщо знизу вона пішла б під землю — підходить ближче до героя, лишається над землею й дивиться вгору. gh(x,z) — висота землі, dmin — не ближче (у машині — за кузовом). Повертає [x,y,z,висота точки погляду] */function camOrbit(tp,yaw,pitch,dist,gh,dmin){dmin=dmin||1.1;const hy=tp.y+1.7,cp=Math.cos(pitch),sp=Math.sin(pitch);let d=dist,cx=tp.x+Math.sin(yaw)*cp*d,cz=tp.z+Math.cos(yaw)*cp*d,cy=hy+sp*d;if(sp<0){for(let it=0;it<6;it++){const g=gh(cx,cz)+.6;if(cy>=g)break;d=Math.max(dmin,Math.min(d,(hy-g)/-sp));cx=tp.x+Math.sin(yaw)*cp*d;cz=tp.z+Math.cos(yaw)*cp*d;cy=hy+sp*d}cy=Math.max(cy,gh(cx,cz)+.6)}return[cx,cy,cz,tp.y+1.6+(pitch<0?-pitch*1.4:0)]}
/* камера не заходить у стіни (22.12, власник: біля входу в метро камера в стіні, екран майже чорний). Раніше — 8 вибірок уздовж відрізка «герой→камера»: тонку стінку (торець спуску в метро 0,5 м, парапети) крок ~0,9 м проскакував, а при стіні поруч із героєм камера все одно ставала не ближче 45 % відстані — тобто за стіною. Тепер — точний перетин відрізка від голови до камери з полігонами колізій з урахуванням висоти відрізка над кожним ребром (низьку перешкоду камера проходить згори) і входу в об'єм крізь дах. camHit повертає частку відрізка до першої перешкоди (1 — вільно). Автотест cam_in_wall */
function camHit(hx,hy,hz,cx,cy,cz){const dx=cx-hx,dz=cz-hz,dy=cy-hy;let best=1;const x0=Math.min(hx,cx)-.5,x1=Math.max(hx,cx)+.5,z0=Math.min(hz,cz)-.5,z1=Math.max(hz,cz)+.5,seen=new Set();
 for(let i=Math.floor(x0/CS);i<=Math.floor(x1/CS);i++)for(let j=Math.floor(z0/CS);j<=Math.floor(z1/CS);j++){const c=GRID.get(gk(i,j));if(!c)continue;
  for(const o of c){if(seen.has(o))continue;seen.add(o);if(o.dead||o.tree||o.x1>x1||o.x2<x0||o.z1>z1||o.z2<z0)continue;const bs=o.base||0,top=bs+o.h+.15;if(Math.max(hy,cy)<bs-.2||Math.min(hy,cy)>top)continue;
   const p=o.p;if(pip(hx,hz,p))continue;/* герой сам у межах перешкоди (виходить із неї, прохід, верх порталу) — її не рахуємо */
   for(let a=0,b=p.length-1;a<p.length;b=a++){const ax=p[b][0],az=p[b][1],ex=p[a][0]-ax,ez=p[a][1]-az,den=dx*ez-dz*ex;if(Math.abs(den)<1e-9)continue;const t=((ax-hx)*ez-(az-hz)*ex)/den,u=((ax-hx)*dz-(az-hz)*dx)/den;if(t<0||t>=best||u<0||u>1)continue;
    const y=hy+dy*t;if(y>top||y<bs-.2)continue;const px=hx+dx*t,pz=hz+dz*t;if(o.pass&&o.pass(px,pz))continue;if(ARCHS.length&&inArch(px,pz)&&y<bs+4)continue;best=t}
   /* відрізок опускається в об'єм крізь дах (камера нижче верху перешкоди, над її полігоном) */if(dy<0&&cy<top&&hy>top&&pip(cx,cz,p)){const t=(top-hy)/dy;if(t>=0&&t<best)best=t}}}
 return best}
/* сітки входів у метро для камери: стеля й задня стіна вестибюля «Держпрому», перемичка порталу, сходи, торці й стінки спусків — повних полігонів колізій у них нема (по вестибюлю ходять), тож камеру перевіряємо по самих деталях. Масиви вершин статичних сіток після завантаження у відеокарту звільняються (freeStatic), тому кожна деталь — її габаритна коробка у власних координатах (для коробок BOX — точно, для похилих щік сходів — із запасом). Збираємо раз (входи будуються на старті); стрижні (поручні, прути решіток) не рахуємо */
const CAMM={L:null,a:null,b:null};
function camMeshes(){/* перебудувати, коли у сцені з'явились чи зникли обʼєкти (підвантаження кварталів) */const now=performance.now();if(CAMM.L&&(CAMM.n===scene.children.length||now-CAMM.t<3000))return CAMM.L;CAMM.n=scene.children.length;CAMM.t=now;const L=[],mp=D.pts.filter(p=>p.t==='metro'),sz=new THREE.Vector3();
 for(const g of scene.children){if(!g.isGroup||!(g===window.__DRZ||mp.some(p=>Math.abs(g.position.x-p.x)<.5&&Math.abs(g.position.z-p.z)<.5)))continue;g.updateMatrixWorld(true);const ms=[];
  g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.geometry)return;const m=o.material;if(!m||(Array.isArray(m)?m.every(q=>!q||q.colorWrite===false||q.transparent):m.colorWrite===false||m.transparent))return;/* масив матеріалів (стіни й дах видавлених будинків) — теж */const ge=o.geometry;if(!ge.boundingBox){if(!ge.attributes.position||!ge.attributes.position.array)return;ge.computeBoundingBox()}ge.boundingBox.getSize(sz).multiply(o.scale);{const e3=[sz.x,sz.y,sz.z].sort((a,b)=>a-b);if(e3[1]<.2&&!(ge.type==='PlaneGeometry'&&Math.min(sz.x,sz.y)>1))return}/* стрижні (поручні, прути решіток) пропускаємо, плити (стеля вестибюля 0,1 м) — ні */ms.push({o,bb:ge.boundingBox.clone(),inv:o.matrixWorld.clone().invert()})});
  if(ms.length)L.push({g,ms,b:new THREE.Box3().setFromObject(g).expandByScalar(.5)})}
 /* інші сітки поруч із входом (до 14 м): павільйони, колони, навіси, сусідні кіоски — їх у групі входу нема (автотест cam_in_wall 22.12: «Університет», «Майдан Конституції»). Стовпи й тумби (обидва малі розміри < 0,6 м) і рухоме (люди, машини, герой) — ні */
 const dyn=new Set();for(const c of CARS)dyn.add(c.g);for(const p of PEDS)dyn.add(p.g);dyn.add(P);const sp=new THREE.Sphere(),taken=new Set(L.map(e=>e.g));
 for(const g of scene.children){if(taken.has(g)||dyn.has(g)||g===sky/* невидимі зараз (дальність, LOD) теж: видимість перевіряє camMeshHit у мить удару */)continue;g.updateMatrixWorld(true);const ms=[];
  g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry||dyn.has(o))return;const m=o.material;if(!m||(Array.isArray(m)?m.every(q=>!q||q.colorWrite===false||q.transparent):m.colorWrite===false||m.transparent))return;/* масив матеріалів (стіни й дах видавлених будинків) — теж */const ge=o.geometry;
   if(!ge.boundingSphere){if(!ge.attributes.position||!ge.attributes.position.array)return;ge.computeBoundingSphere()}sp.copy(ge.boundingSphere).applyMatrix4(o.matrixWorld);if(sp.radius>25||!mp.some(p=>Math.hypot(sp.center.x-p.x,sp.center.z-p.z)<sp.radius+14))return;
   let bb=ge.boundingBox;if(!bb){if(ge.attributes.position&&ge.attributes.position.array){ge.computeBoundingBox();bb=ge.boundingBox}else{const c=ge.boundingSphere.center,r=ge.boundingSphere.radius;bb=new THREE.Box3(new THREE.Vector3(c.x-r,c.y-r,c.z-r),new THREE.Vector3(c.x+r,c.y+r,c.z+r))}}
   bb.getSize(sz).multiply(o.getWorldScale(new THREE.Vector3()));const e3=[sz.x,sz.y,sz.z].sort((a,b)=>a-b);if(e3[1]<.6)return;ms.push({o,bb:bb.clone(),inv:o.matrixWorld.clone().invert()})});
  if(ms.length){const b=new THREE.Box3();for(const q of ms)b.union(q.bb.clone().applyMatrix4(q.o.matrixWorld));L.push({g,ms,b:b.expandByScalar(.5)})}}
 return CAMM.L=L}
/* частка відрізка (0..1) до першої деталі входу в метро; деталь, у якій уже голова героя, не рахуємо */
function camMeshHit(hx,hy,hz,cx,cy,cz){const L=camMeshes();if(!L.length)return 1;const x0=Math.min(hx,cx),x1=Math.max(hx,cx),z0=Math.min(hz,cz),z1=Math.max(hz,cz),y0=Math.min(hy,cy),y1=Math.max(hy,cy);let best=1;
 if(!CAMM.a){CAMM.a=new THREE.Vector3();CAMM.b=new THREE.Vector3()}const A=CAMM.a,B=CAMM.b;
 for(const e of L){const b=e.b;if(x1<b.min.x||x0>b.max.x||z1<b.min.z||z0>b.max.z||y1<b.min.y||y0>b.max.y||!e.g.visible)continue;
  for(const q of e.ms){if(!q.o.visible)continue;A.set(hx,hy,hz).applyMatrix4(q.inv);B.set(cx,cy,cz).applyMatrix4(q.inv);const bb=q.bb;if(bb.containsPoint(A)){/* голова в межах коробки великої деталі (навіс переходу, павільйон): коробка нічого не каже — точний промінь по трикутниках (масиви вершин біля входів у метро не звільняються, 05-stream freeStatic) */const ge=q.o.geometry,pa=ge.attributes.position;if(!pa||!pa.array)continue;
     const rc=CAMM.rc||(CAMM.rc=new THREE.Raycaster()),dl=Math.hypot(cx-hx,cy-hy,cz-hz)||1e-6;rc.ray.origin.set(hx,hy,hz);rc.ray.direction.set((cx-hx)/dl,(cy-hy)/dl,(cz-hz)/dl);rc.near=0;rc.far=dl*best;
     const ms=Array.isArray(q.o.material)?q.o.material:[q.o.material],sd=ms.map(m=>m.side);for(const m of ms)m.side=THREE.DoubleSide;const hs=CAMM.hs||(CAMM.hs=[]);hs.length=0;try{q.o.raycast(rc,hs)}catch(e){}ms.forEach((m,i)=>m.side=sd[i]);
     for(const h of hs)if(h.distance>.3&&h.distance/dl<best)best=h.distance/dl;continue}let t0=0,t1=best;
   for(const k of['x','y','z']){const d=B[k]-A[k],mn=bb.min[k],mx=bb.max[k];if(Math.abs(d)<1e-9){if(A[k]<mn||A[k]>mx){t0=2;break}continue}let u=(mn-A[k])/d,w=(mx-A[k])/d;if(u>w){const s=u;u=w;w=s}if(u>t0)t0=u;if(w<t1)t1=w;if(t0>t1){t0=2;break}}
   if(t0<best)best=t0}}
 return best}
/* ближня площина відсікання пішки: 0,1–0,5 м за відстанню камери до голови героя (dh) — камера впритул (біля стіни, знизу) інакше «зрізала» кепку й обличчя; камеру підтягнуло стіною (hit) — не більше 0,2 м, бо поруч бічні стіни й стеля. Автотест cap_visor */
function camNear(dh,hit){return Math.round(Math.max(.1,Math.min(hit?.2:.5,(dh-.3)*.5))*20)/20}
/* поставити камеру: камера на орбіті (cx,cy,cz) підтягується до героя перед першою перешкодою на відрізку від голови (запас 0,5 м). Повертає [x,y,z]; camWall.t — частка відрізка до перешкоди (1 — вільно), camWall.L — довжина відрізка.
   29.12 (owl: «подходишь к стенке упирается камера и резко подымается»): раніше підтягнута камера ще й підскакувала над героєм до +2,6 м — одним кадром, і лише коли піднятий відрізок вільний, тож біля стін з балконами й карнизами вона стрибала вгору-вниз. Підйом прибрано: камера лише плавно підходить ближче по тому ж відрізку (camBoom). Автотест cam_wall_jump */
function camWall(tp,cx,cy,cz){/* камеру цикл гри все одно ставить не нижче 0,6 м над землею — перевіряємо саме той відрізок (камера знизу на схилі: точка орбіти під землею, а справжня камера — у карнизі) */cy=Math.max(cy,TH(cx,cz)+.6);const hx=tp.x,hy=tp.y+1.6,hz=tp.z,L=Math.hypot(cx-hx,cy-hy,cz-hz)||1e-6;let t=Math.min(camHit(hx,hy,hz,cx,cy,cz),camMeshHit(hx,hy,hz,cx,cy,cz));camWall.t=t;camWall.L=L;camWall.hit=t<1;if(t>=1)return[cx,cy,cz];
 const f=Math.max(.04,(t*L-.5)/L)/* камера на 0,5 м перед стіною (карнизи й балкони виступають за полігон до ~0,4 м), не ближче 4 % відстані до голови */;
 return[hx+(cx-hx)*f,hy+(cy-hy)*f,hz+(cz-hz)*f]}
/* камера біля стін плавно (29.12): відстань камери від голови (CB.d, м) наздоганяє вільну відстань — до стіни підходить за ~0,1 с (не швидше 12 м/с), від стіни відходить м'яко за ~0,4 с (без ривка назад, коли стіна на мить «зникла» між балконами); але ніколи не далі за 0,35 м перед стіною — щоб не заходити в неї. Камера весь час на відрізку від голови до точки орбіти: висота змінюється лише разом із відстанню, без підскоку. on=false (квартира, метро, свобідна камера) або телепорт — одразу. Повертає [x,y,z] */
const CB={d:-1,x:0,z:0};
function camBoom(tp,cx,cy,cz,dt,on){const w=camWall(tp,cx,cy,cz);cy=Math.max(cy,TH(cx,cz)+.6);const hx=tp.x,hy=tp.y+1.6,hz=tp.z,L=camWall.L,t=camWall.t,mn=.04*L,dh=t>=1?L:Math.max(mn,t*L-.35);let ds=t>=1?L:Math.max(mn,t*L-.5);
 /* «товстий» промінь: ще три відрізки від голови: до точок за 0,2·L (до 1,4 м) обабіч камери і на 0,8 м над нею. Угол дому чи ганок, що заходить між героєм і камерою збоку, і низ навислої частини будинку, коли герой іде вгору по схилу під нею, вони бачать раніше — камера починає підходити заздалегідь, а не стрибає на кілька метрів одним кадром, коли перешкода вже на осі */
 {const ex=cx-hx,ez=cz-hz,eh=Math.hypot(ex,ez);if(eh>.5){const s=Math.min(1.4,.2*L),px=-ez/eh*s,pz=ex/eh*s;for(const k of[1,-1,0]){const sx=cx+px*k,sz=cz+pz*k,sy=k?Math.max(cy,TH(sx,sz)+.6):cy+.8,q=Math.min(camHit(hx,hy,hz,sx,sy,sz),camMeshHit(hx,hy,hz,sx,sy,sz));if(q<1)ds=Math.min(ds,Math.max(mn,q*Math.hypot(sx-hx,sy-hy,sz-hz)-.5))}}}
 if(!on||CB.d<0||Math.hypot(hx-CB.x,hz-CB.z)>4||!(dt>0))CB.d=ds;else{const e=Math.min(dt,.1),k=1-Math.exp(-e*(ds<CB.d?10:2.5));CB.d+=Math.max(-12*e,(ds-CB.d)*k)/* до стіни не швидше 12 м/с — без ривка за кадр */}
 CB.d=Math.min(CB.d,dh,L);CB.x=hx;CB.z=hz;const f=CB.d/L;camWall.hit=t<1||f<.99;return[hx+(cx-hx)*f,hy+(cy-hy)*f,hz+(cz-hz)*f]}
camBoom.reset=()=>{CB.d=-1};
/* рух героя з вагою (20.12.2026; 21.12 власник: «стало каким-то резким, сделай чуть плавнее»): u.hd — куди він справді йде; поворот плавно набирає й скидає швидкість (стоячи — за ~0,3 с, на бігу — ширшою дугою), різкий поворот на бігу пригальмовує; розгін і гальмування без ривка: прискорення наростає поступово (u.a, обмежений ривок), біля цільової швидкості м'яко сходить нанівець */function heroSteer(u,dir,vt,run,dt){const w=x=>Math.atan2(Math.sin(x),Math.cos(x));const v0=u.v||0;if(u.hd==null)u.hd=dir!=null?dir:0;let tgt=vt,tr=0;if(dir!=null&&vt>0){const dh=w(dir-u.hd);if(v0>2.2)tgt*=Math.max(.2,Math.pow((1+Math.cos(dh))/2,.7));/* різкий поворот на бігу — пригальмовує, розворот назад — майже до кроку */const rate=v0<.5?11:Math.max(2.6,7.5-v0*.9),K=v0<.5?12:6.5;tr=Math.max(-rate,Math.min(rate,dh*K));if(Math.abs(tr*dt)>Math.abs(dh))tr=dh/(dt||1);u.hd=w(u.hd+tr*dt)}const up=tgt>v0,amax=run||v0>2.5?6:2.8,bmax=v0>2.5?10:4.5;const aD=Math.max(-bmax,Math.min(amax,(tgt-v0)*(up?5:8)));const J=(up?20:40)*dt;let a=u.a||0;a+=Math.max(-J,Math.min(J,aD-a));let v=v0+a*dt;if((v0<=tgt&&v>=tgt&&a>0)||(v0>=tgt&&v<=tgt&&a<0)){v=tgt;a=0}if(Math.abs(tgt-v)<.03&&Math.abs(a)<1.5||tgt===0&&v<.1){v=tgt;a=0}if(v<0){v=0;a=0}u.v=v;u.a=a;u.tr=(u.tr||0)+(tr-(u.tr||0))*Math.min(1,dt*6);u.acc=(u.acc||0)+(a-(u.acc||0))*Math.min(1,dt*5);u.roll=Math.max(-.16,Math.min(.16,-u.tr*u.v*.028));u.pitch=Math.max(-.08,Math.min(.14,u.acc*.018+u.v*.008))}
/* хода за силою відхилу джойстика (21.12, власник: «когда тянешь ползунок движения вперед персонаж бежит»): легкий наклон — повільний крок, далі — звичайний крок, біг — лише коли палець майже біля краю й тримається там ~0,2 с; з бігу назад у крок — коли палець відпустив до 3/4 (щоб на межі не перемикалось туди-сюди). jm — відхил джойстика, sh — Shift на ПК, m — сила «йти» з клавіш. Повертає {run, k}: k — частка швидкості кроку */function heroGait(u,jm,sh,m,dt){if(jm>.05){u.js=(u.js||0)+(jm-(u.js||0))*Math.min(1,dt*(jm>(u.js||0)?7:14));if(u.js>.88){u.jh=(u.jh||0)+dt;if(u.jh>.2)u.gr=1}else{u.jh=0;if(u.js<.75)u.gr=0}return{run:!!(sh||u.gr),k:Math.max(.3,Math.min(1,(u.js-.1)/.55))}}u.js=0;u.jh=0;u.gr=0;return{run:!!sh,k:Math.min(1,m)}}
/* нахил корпусу: у поворот (крен) і вперед при розгоні; осі тіла — спершу поворот, потім нахил */function heroLean(g,u,dt){if(g.rotation.order!=='YXZ')g.rotation.order='YXZ';const k=Math.min(1,dt*5);g.rotation.z+=((u.roll||0)-g.rotation.z)*k;if(!(u.knock>0))g.rotation.x+=((u.pitch||0)-g.rotation.x)*k}
/* камера пішки (20.12.2026): точка, за якою стежить камера, наздоганяє героя з невеликим запізненням (~0,1 с) — без «прибитості»; на бігу легко гойдається вгору-вниз у такт крокам кліпу. У машині, квартирі, метро — як було. Великий стрибок (телепорт) — одразу */const CF={x:0,y:0,z:0,ok:false};function camFollow(tp,dt,on){if(!on||!CF.ok||Math.hypot(tp.x-CF.x,tp.z-CF.z,tp.y-CF.y)>4){CF.x=tp.x;CF.y=tp.y;CF.z=tp.z;CF.ok=on;if(!on)return tp}else{const k=1-Math.exp(-dt*8),ky=1-Math.exp(-dt*6);CF.x+=(tp.x-CF.x)*k;CF.z+=(tp.z-CF.z)*k;CF.y+=(tp.y-CF.y)*ky}const u=P.userData,r=u.r3,v=u.v||0;let b=0;if(v>2.6){let ph;if(r&&P3.H&&(r.c==='jog'||r.c==='run')){const C=P3.H.clips[r.c];ph=((r.t*P3.H.fps)%(C.nf-1))/(C.nf-1)}else ph=(u.ph||0)/(2*Math.PI);b=Math.cos(ph*4*Math.PI)*.04*Math.min(1,(v-2.6)/3)}return{x:CF.x,y:CF.y+b,z:CF.z}}
/* поворот камери (23.12, власник: «лёгкое сглаживание поворота камеры»): кути, якими камера справді дивиться (CSM), наздоганяють задані мишею / пальцем (camYaw, camPitch) за ~50–70 мс — без ривків від нерівних подій дотику й кадрів. Різкий стрибок кута (телепорт, вхід у метро, старт) — одразу. Миша з захопленням (приціл) — найшвидше */
const CSM={y:0,p:0,ok:false};function camSmooth(dt,on,yaw,pitch,fast){if(!on||!CSM.ok){CSM.y=yaw;CSM.p=pitch;CSM.ok=on;return CSM}let d=yaw-CSM.y;d=Math.atan2(Math.sin(d),Math.cos(d));const dp=pitch-CSM.p;if(Math.abs(d)>1.4||Math.abs(dp)>.8){CSM.y=yaw;CSM.p=pitch;return CSM}const e=Math.exp(-Math.min(dt,.1)*(fast?24:15));CSM.y=yaw-d*e;CSM.p=pitch-dp*e;return CSM}
/* стрибок і присід (20.12.2026, власник: «добавь кнопку прыжка и присесть к кнопке удара»): Пробіл / C на ПК, кнопки біля кулака на телефоні. Рухи — з того ж набору Quaternius (CC0), що й ходьба: Jump_Start (відштовхування), Jump_Loop (довгий політ), Jump_Land (приземлення), Crouch_Idle_Loop. Висота стрибка ~0,6 м, у повітрі ~0,7 с; присід — стійка: рушив — устає */const JMP={g:9.8,v0:3.5};function heroCanAct(){const u=P.userData;return running&&!inCar&&!ADM.free&&!APT.on&&!u.sit&&!(u.knock>0)&&!$('menu').classList.contains('on')}function heroJump(){const u=P.userData;if(!heroCanAct()||(u.jy||0)>0||(u.jv||0)>0)return;/* поруч низька огорожа — перелазимо (08d-zabor.js) */if(typeof heroVault==='function'&&heroVault())return;u.crouch=false;u.jv=JMP.v0;u.jy=1e-4;u.air=0;p3Act(P,'jumpS',9)}function heroCrouch(){const u=P.userData;if(!heroCanAct()||(u.jy||0)>0)return;u.crouch=!u.crouch;if(u.crouch){u.v=Math.min(u.v||0,.4);heroCrouchAct(u)}else u.act3=null}/* присід — цикл Crouch_Idle_Loop без кінця (23.12: раніше кліп грав один раз і застигав на останньому кадрі — герой у присіді не дихав, стояв як манекен) */function heroCrouchAct(u){p3Act(P,'crouch',1e9);if(u.act3)u.act3.loop=1}/* кожен кадр пішки: висота над землею у стрибку; рухи стрибка, приземлення, присіду; m — наскільки натиснуто «йти» */function heroJumpTick(u,dt,m){if(u.vault){u.jy=Math.max(1e-4,u.vault.y-u.by);return u.vault.y-u.by}if(u.crouch&&(m>.1||u.sit||u.knock>0)){u.crouch=false;if(u.act3&&u.act3.c==='crouch')u.act3=null}if(u.crouch&&!u.act3)heroCrouchAct(u);if(u.cOn!==!!u.crouch){u.cOn=!!u.crouch;const b=$('tbC');if(b)b.classList.toggle('on',u.cOn)}if(!((u.jy||0)>0||(u.jv||0)>0))return 0;u.air=(u.air||0)+dt;u.jv-=JMP.g*dt;u.jy+=u.jv*dt;if(u.jy<=0){u.jy=0;u.jv=0;u.act3={c:'jumpE',t:0,d:.45,rate:1.5};try{stepSnd(SND&&WINTER,true)}catch(e){}return 0}if(!u.act3)u.act3={c:'jumpL',t:0,d:9,loop:1};/* у повітрі завжди поза польоту (23.12: коли Jump_Start закінчувався раніше за 0,5 с, на мить проступала ходьба) */return u.jy}
cv.addEventListener('mousedown',e=>{if(e.button===0&&!inCar&&document.pointerLockElement===cv)punch();drag=[e.clientX,e.clientY,0]});let lastTouch=0;addEventListener('touchend',()=>{lastTouch=performance.now()},{passive:true});addEventListener('mouseup',()=>{/* на телефоні дотик породжує емульований клік — це не удар (для удару є кнопка) */if(drag&&!drag[2]&&!inCar&&document.pointerLockElement!==cv&&running&&performance.now()-lastTouch>800)punch();drag=null});
addEventListener('mousemove',e=>{if(document.pointerLockElement===cv){camYaw-=e.movementX*.0028*SET.cam;camPitch=pitchC(camPitch+e.movementY*.0028*SET.cam)}else if(drag){const dx=e.clientX-drag[0],dy=e.clientY-drag[1];if(Math.abs(dx)+Math.abs(dy)>3)drag[2]=1;camYaw-=dx*.005*SET.cam;camPitch=pitchC(camPitch+dy*.004*SET.cam);drag[0]=e.clientX;drag[1]=e.clientY}});
cv.addEventListener('dblclick',()=>{try{cv.requestPointerLock()}catch(e){}});
const joy={x:0,y:0,id:null,cx:0,cy:0,ox:0,oy:0};const J=$('joy'),Ji=J.querySelector('i');
/* плаваючий джойстик (телефон, 19.12): з'являється там, де великий палець торкнувся лівої половини екрана (нижче HUD); решта екрана — камера. Відпустив — джойстик повертається на місце й ледь видно, де він */
function joyOn(){return TOUCHDEV&&J.style.visibility!=='hidden'&&getComputedStyle(J).display!=='none'}
/* де плаваючий джойстик може з'явитись: лише ліва частина екрана (до 38 % ширини), нижче HUD. 29.12, owl: «джойстик движения не должен нажиматься по центру экрана» — раніше межа була посередині (50 %), і дотик у центр запускав ходьбу замість повороту камери. Центр і права частина — камера й кнопки. Автотест touch-logic.cjs і joy_zone у predeploy */const JOYW=.38;function joyZone(t){return t.clientX<innerWidth*JOYW&&t.clientY>innerHeight*(innerWidth>innerHeight?.3:.4)}
function joyPlace(){J.style.transform=`translate(${joy.cx-joy.ox}px,${joy.cy-joy.oy}px)`}
function joyStart(t){joy.id=t.identifier;J.style.transform='';const r=J.getBoundingClientRect();joy.ox=r.left+r.width/2;joy.oy=r.top+r.height/2;joy.cx=t.clientX;joy.cy=t.clientY;joyPlace();joy.x=joy.y=0;Ji.style.transform='';J.classList.add('dn')}
function joyMove(t){const c=J.offsetWidth/2||56,u=c*50/65;let dx=(t.clientX-joy.cx)/u,dy=(t.clientY-joy.cy)/u;let m=Math.hypot(dx,dy);
 /* палець пішов далеко за край — основа підтягується за ним, щоб не «відпускати» джойстик */if(m>1.5){const k=1-1.5/m;joy.cx+=(t.clientX-joy.cx)*k;joy.cy+=(t.clientY-joy.cy)*k;joyPlace();dx*=1.5/m;dy*=1.5/m;m=1.5}
 if(m>1){dx/=m;dy/=m}joy.x=dx;joy.y=dy;Ji.style.transform=`translate(${dx*c*40/65}px,${dy*c*40/65}px)`;J.classList.toggle('run',!inCar&&!ADM.free&&Math.hypot(dx,dy)>.9)}
function joyEnd(){joy.x=joy.y=0;joy.id=null;Ji.style.transform='';J.style.transform='';J.classList.remove('dn','run')}
J.addEventListener('touchstart',e=>{if(joy.id==null)joyStart(e.changedTouches[0]);e.preventDefault()},{passive:false});
J.addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(t.identifier===joy.id)joyMove(t);e.preventDefault()},{passive:false});
{const je=e=>{for(const t of e.changedTouches)if(t.identifier===joy.id)joyEnd()};J.addEventListener('touchend',je);J.addEventListener('touchcancel',je)}
/* сенсорне керування: ліва половина — джойстик, решта — камера (свій палець за ідентифікатором), кнопки спрацьовують одразу при дотику, навіть коли інший палець тримає джойстик */
let tdrag=null;cv.addEventListener('touchstart',e=>{for(const t of e.changedTouches){if(joy.id==null&&joyOn()&&joyZone(t))joyStart(t);else if(!tdrag)tdrag=[t.clientX,t.clientY,t.identifier]}},{passive:true});
cv.addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(t.identifier===joy.id){joyMove(t);continue}if(tdrag&&t.identifier===tdrag[2]){camYaw-=(t.clientX-tdrag[0])*.006*SET.cam;camPitch=pitchC(camPitch+(t.clientY-tdrag[1])*.004*SET.cam);tdrag[0]=t.clientX;tdrag[1]=t.clientY}}e.preventDefault()},{passive:false});
const tEnd=e=>{for(const t of e.changedTouches){if(t.identifier===joy.id)joyEnd();if(tdrag&&t.identifier===tdrag[2])tdrag=null}};cv.addEventListener('touchend',tEnd);cv.addEventListener('touchcancel',tEnd);
/* натиснута кнопка/джойстик — непрозорі (клас .dn; :active на iPhone не спрацьовує через preventDefault) */
{const dn=v=>e=>{for(const t of e.changedTouches||[]){const b=t.target&&t.target.closest&&t.target.closest('.tb,.tb2,#joy');if(b)b.classList.toggle('dn',v)}};document.addEventListener('touchstart',dn(true),{capture:true,passive:true});document.addEventListener('touchend',dn(false),{capture:true,passive:true});document.addEventListener('touchcancel',dn(false),{capture:true,passive:true})}
const tap=(id,fn)=>{const b=$(id);let tt=0;b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();tt=performance.now();fn()},{passive:false});b.addEventListener('click',()=>{if(performance.now()-tt>600)fn()})};
tap('tbE',()=>{const a=ctxAct();if(a)a[2]();else interact()});tap('tbF',()=>toggleCar());tap('tbP',()=>punch());tap('tbJ',()=>heroJump());tap('tbC',()=>heroCrouch());tap('tbT',()=>callTaxi());tap('tbM',()=>{if(running&&!$('menu').classList.contains('on'))pause()});
for(const[id,key]of[['tbG','PedG'],['tbB','PedB']]){const h=$(id);const on=v=>{K[key]=v;h.classList.toggle('on',!!v)};h.addEventListener('touchstart',e=>{e.preventDefault();on(1)},{passive:false});h.addEventListener('touchend',e=>{e.preventDefault();on(0)},{passive:false});h.addEventListener('touchcancel',()=>on(0));h.addEventListener('mousedown',()=>on(1));h.addEventListener('mouseup',()=>on(0))}
{const h=$('tbH');const on=v=>{K.Space=v;h.classList.toggle('on',!!v)};h.addEventListener('touchstart',e=>{e.preventDefault();on(1)},{passive:false});h.addEventListener('touchend',e=>{e.preventDefault();on(0)},{passive:false});h.addEventListener('touchcancel',()=>on(0));h.addEventListener('mousedown',()=>on(1));h.addEventListener('mouseup',()=>on(0))}
/* у машині — ручник замість таксі, без кулака */
/* одна кнопка дії на телефоні (19.12, замість E і F): видно лише, коли поруч є що робити; на ній значок і слово */
function ctxAct(){if(!running||ADM.free)return null;
 if(inCar)return inCar.taxi&&TAXI&&TAXI.phase==='ride'?[ICO.skip,'ДОЕХАТЬ',interact]:null;
 if(P.userData.sit)return[ICO.stand,'ВСТАТЬ',interact];
 const z=nearest(Z,3.2,spZ);if(z)return z.metro?[ICO.metro,z.sp?'ВОЙТИ':'МЕТРО',interact]:z.door?[ICO.bell,'ДОМОФОН',interact]:z.npc?[ICO.talk,'ГОВОРИТЬ',interact]:[ICO.enter,'ВОЙТИ',interact];
 const c=nearest(CARS,4,c=>c.g.position);if(c&&c.kind!=='police'&&c.kind!=='tram'&&!c.taxi)return[ICO.car,c.ai?'УГНАТЬ':'СЕСТЬ',toggleCar];
 if(nearest(PARKED,3.6,q=>({x:q[0],z:q[1]})))return[ICO.car,'ВСКРЫТЬ',toggleCar];
 if(BENCHES.length&&nearBench(1.6))return[ICO.seat,'СЕСТЬ',interact];
 if(TAXI&&TAXI.phase==='wait'&&Math.hypot(TAXI.c.g.position.x-P.position.x,TAXI.c.g.position.z-P.position.z)<7)return[ICO.taxi,'СЕСТЬ',interact];
 if(nearest(Z.filter(q=>q.metro),6.5,spZ))return[ICO.metro,'МЕТРО',interact];
 if(kwNearLm)return['📍','ДЕЙСТВИЯ',interact];return typeof bagCtx==='function'?bagCtx():null}
let ctxT=0,ctxK=null;function ctxTick(){if(!TOUCHDEV)return;const n=performance.now();if(n-ctxT<150)return;ctxT=n;let a=null;try{a=ctxAct()}catch(e){}const k=a?a[0]+a[1]:'';if(k===ctxK)return;ctxK=k;const b=$('tbE');b.style.display=a?'block':'none';if(a)b.innerHTML=`<b>${a[0]}</b><small>${a[1]}</small>`}
let tbMode=null;function tbSync(){ctxTick();const m=(inCar?'car':'foot')+(ADM.free?'f':'');if(m===tbMode||!matchMedia('(pointer:coarse)').matches)return;tbMode=m;setApply();$('tbH').style.display=inCar?'block':'none';$('tbHorn').style.display=inCar?'block':'none';$('tbG').style.display=(inCar||ADM.free)?'block':'none';$('tbB').style.display=(inCar||ADM.free)?'block':'none';$('tbG').textContent=ADM.free?'ВВЕРХ':'ГАЗ';$('tbB').textContent=ADM.free?'ВНИЗ':'ТОРМОЗ';if(!inCar){K.PedG=K.PedB=0}$('tbP').style.display=(inCar||ADM.free)?'none':'block';$('tbJ').style.display=$('tbC').style.display=(inCar||ADM.free)?'none':'block';/* у машині — «ВИЙТИ» (замість F), пішки її нема: сісти — кнопкою дії */$('tbF').style.display=inCar?'block':'none';$('tbE').classList.toggle('up',!!inCar);if(!inCar){K.Space=0;$('tbH').classList.remove('on')}}

let subT=0;/* d — скільки секунд тримати підказку (за замовчуванням 4,5 с; телепорт — коротше, 24.12) */function sub(t,d){$('sub').textContent=t;$('sub').style.opacity=1;subT=d||4.5}
let msgT=0;function big(t,c){const m=$('msg');m.textContent=t;m.style.color=c||'#f2b705';m.style.display='block';msgT=2.5}
function addWanted(n){if(!S.wanted&&!copSees()){return false}S.wanted=Math.min(5,S.wanted+n);S.wantT=0;if(S.wanted>0)ensurePolice();return true}
function gain(k,t){if(!S.ach[k]){S.ach[k]=1;big('ДОСТИЖЕНИЕ','#7CFC5A');sub(t)}}
function nearest(list,maxD,get){let best=null,bd=maxD;for(const o of list){const p=get(o);const d=Math.hypot(p.x-P.position.x,p.z-P.position.z);if(d<bd){bd=d;best=o}}return best}
function openMenu(t,p,items){if(document.pointerLockElement)document.exitPointerLock();for(const k in K)K[k]=0;$('box').innerHTML=`<h2>${t}</h2><p>${p}</p>`+items.map((it,i)=>`<button data-i="${i}" ${it[2]?'disabled':''}>${esc(it[0])}${it[3]?`<small>${esc(it[3])}</small>`:''}</button>`).join('');
 $('box').querySelectorAll('button').forEach(b=>b.onclick=()=>{const f=items[+b.dataset.i][1];closeMenu();if(f)f()});$('menu').classList.add('on')}
function closeMenu(){$('menu').classList.remove('on');for(const k in K)K[k]=0}
/* ===== меню паузи (22.12, owl «Наведи порядок в меню»): було 11 однакових кнопок підряд, на телефоні не влазило в екран.
   Тепер: «Продолжить» — головна кнопка згори, поруч «Настройки»; плитки «В городе» (задания, дом, такси, журнал) і «Персонаж» (сумка, внешность);
   рідкісне й службове (источники и авторы, АДМИН) — дрібно внизу; «Начать заново» окремо внизу, з підтвердженням. Нічого не прибрано.
   Кожна кнопка має data-k — за ним її шукає тест tools/test/pause-menu.mjs (і перевірка pause_menu у predeploy) ===== */
function pauseItems(){const it={go:['Продолжить',null],set:['Настройки',settingsMenu],
  quest:['Задания Харькова',kwQuestMenu,typeof sjNote==='function'?sjNote():'репутация, гривны, метки GPS'],
  home:S.home?['Домой: '+S.home.ad,()=>{setWp({n:'Дом',x:S.home.x,z:S.home.z});sub('Метка GPS — ваш дом.')}]:['Указать свой дом',()=>homeMenuIngame()],
  taxi:inCar&&!inCar.taxi?['Работа таксистом',shiftMenu]:['Вызвать такси',callTaxi],
  log:['Журнал событий',kwJournal],
  bag:['Сумка',bagMenu],look:['Внешность персонажа',()=>heroMenu(()=>{save();closeMenu()})],
  cred:['Источники и авторы',creditsMenu],reset:['Начать заново',restartAsk]};if(isAdmin())it.adm=['АДМИН',()=>admMenu()];return it}
function pause(){try{save()}catch(e){}if(document.pointerLockElement)document.exitPointerLock();for(const k in K)K[k]=0;const it=pauseItems();
 const b=(k,c)=>it[k]?`<button data-k="${k}"${c?` class="${c}"`:''}>${esc(it[k][0])}${it[k][2]?`<small>${esc(it[k][2])}</small>`:''}</button>`:'';
 $('box').innerHTML=`<h2>ПАУЗА</h2>${typeof sjGoal==='function'&&sjGoal()?'<p class="pz-sv"><b>Сейчас:</b> '+esc(sjGoal())+'</p>':''}<div class="pz">${b('go','pz-go')}${b('set','pz-set')}
  <section class="pz-g pz-city"><div class="pz-t">${b('quest')}${b('home')}${b('taxi')}${b('log')}</div></section>
  <section class="pz-g pz-hero"><div class="pz-t">${b('bag')}${b('look')}</div></section></div>
  <div class="pz-foot">${b('cred')}${b('adm')}${b('reset','pz-rst')}</div>`;
 $('box').querySelectorAll('button[data-k]').forEach(e=>e.onclick=()=>{const f=it[e.dataset.k][1];closeMenu();if(f)f()});$('menu').classList.add('on');
 if(!matchMedia('(pointer:coarse)').matches){const g=$('box').querySelector('.pz-go');if(g)g.focus({preventScroll:true})}}
/* «Начать заново» стирає збереження — спершу питаємо; «Нет» повертає в паузу, нічого не змінено */
function restartAsk(){openMenu('НАЧАТЬ ЗАНОВО?','Будет новый персонаж и новое место старта. Деньги, дом, сумка и задания этого персонажа удалятся, когда нажмёте «Готово» в выборе внешности.',
 [['Нет, вернуться в меню',pause],['Да, начать заново',()=>heroMenu(()=>{try{localStorage.removeItem(KEY)}catch(e){}startMenu()})]]);const d=$('box').querySelector('button[data-i="1"]');if(d)d.classList.add('pz-danger')}
window.__pm={hero:()=>HERO,KEY,isAdmin:()=>isAdmin(),hpv:()=>HPV,lang:()=>LANG,apt:()=>typeof APT!=='undefined'?APT:null};/* для тесту меню паузи (tools/test/pause-menu.lib.mjs): HERO, KEY, isAdmin живуть усередині блоку гри */
/* ===== дзвінки друзів: час від часу дзвонить друг і кличе на каву в реальне кафе з OSM неподалік (назва й адреса — з карти); прийти треба до вказаного часу ===== */
const FRIENDS=['Оля','Діма','Сашко','Ірина','Макс','Катя'];
function callTick(dt){if(!S||typeof S.t!=='number')return;const now=S.day*1440+S.t;if(!S.call||typeof S.call.next!=='number')S.call={next:now+180+Math.random()*240};
 if(S.fq){const q=S.fq;if(Math.hypot(P.position.x-q.x,P.position.z-q.z)<9&&!inCar){S.fq=null;skip(45);S.money-=70;S.en=Math.min(100,(S.en||0)+20);S.fo=Math.min(100,(S.fo||0)+10);sub('Посидели с '+q.f+' в «'+q.n+'» — кофе за 70 ₴, настроение и энергия +.');gain('friend','Встретились с другом в кафе');if(typeof save==='function')save();return}
  if(now>q.until){S.fq=null;sub(q.f+' не дождался(лась) — в другой раз.');return}return}
 if(S.story&&S.story.i<S.story.L.length){const st=S.story,l=st.L[st.i];if(Math.hypot(P.position.x-l.x,P.position.z-l.z)<16&&!inCar){big((st.i+1)+'/'+st.L.length+' · '+l.n,'#ffd35a');sub(l.d);st.i++;if(st.i<st.L.length){const nx=st.L[st.i];setWp({n:nx.n,x:nx.x,z:nx.z})}else{S.money+=300;gain('walk','Прогулка по центру Харькова с Олей — пройдена (+300 ₴)');S.wp=null}if(typeof save==='function')save()}return}
 if(now<S.call.next||(typeof MET!=='undefined'&&MET.on)||(typeof APT!=='undefined'&&APT.on)||document.querySelector('#menu.on,#menu[style*="block"]'))return;
 S.call.next=now+360+Math.random()*540;const h=Math.floor(S.t/60);if(h<9||h>21)return;
 if(!S.story&&typeof KW!=='undefined'&&KW.LANDMARKS){/* сюжет «Прогулянка центром»: орієнтири й описи — з модуля орієнтирів гри (KW.LANDMARKS), порядок — щоразу до найближчого */let pool=KW.LANDMARKS.filter(l=>l.inMap!==false).map(l=>{const p=kwXZ(l.lat,l.lng);return{n:l.name,d:l.description||'',x:p.x,z:p.z}});if(pool.length>=3){const L=[];let cx=P.position.x,cz=P.position.z;while(pool.length&&L.length<6){pool.sort((a,b)=>Math.hypot(a.x-cx,a.z-cz)-Math.hypot(b.x-cx,b.z-cz));const q=pool.shift();L.push(q);cx=q.x;cz=q.z}
   openMenu('📞 ЗВОНИТ ОЛЯ','<b>Оля:</b> «Привет! Давай покажу тебе центр — '+L.length+' мест, начнём с «'+esc(L[0].n)+'». Пойдёшь?»',[['Пойдём!',()=>{closeMenu();S.story={i:0,L};setWp({n:L[0].n,x:L[0].x,z:L[0].z});sub('Прогулка: первая точка — «'+L[0].n+'».')}],['Потом',()=>{closeMenu();S.story=null}]]);return}}
 const C=Z.filter(z=>z.a==='cafe'&&z.name&&!z.met&&ohOpen(z.oh,gameWeekday(),Math.floor(S.t%1440))!==false).map(z=>[z,Math.hypot(z.x-P.position.x,z.z-P.position.z)]).filter(([z,d])=>d>150&&d<1200);if(!C.length)return;
 const[z,d]=C[Math.floor(Math.random()*C.length)];const f=FRIENDS[Math.floor(Math.random()*FRIENDS.length)];const lim=Math.ceil(d/60)+30,until=now+lim,ut=Math.floor((S.t+lim)%1440),hh=String(Math.floor(ut/60)).padStart(2,'0'),mm=String(ut%60).padStart(2,'0');
 openMenu('📞 ЗВОНИТ '+f.toUpperCase(),'<b>'+esc(f)+':</b> «Привет! Давай на кофе в «'+esc(z.name)+'»'+(z.ad?' ('+esc(z.ad)+')':'')+'? Буду ждать до '+hh+':'+mm+'.»',[['Иду!',()=>{closeMenu();S.fq={f,n:z.name,x:z.x,z:z.z,until};setWp({n:z.name,x:z.x,z:z.z});sub('Метка GPS: «'+z.name+'». Успеть до '+hh+':'+mm+'.')}],['Не могу',()=>{closeMenu();sub('Сказали '+f+', что сегодня не выйдет.')}]])}

function skip(min){S.t+=min;while(S.t>=1440){S.t-=1440;S.day++}}
function toggleCar(){if(!running)return;if(inCar&&inCar.taxi){const c=inCar;inCar=null;P.visible=true;P.position.set(c.g.position.x+Math.cos(c.g.rotation.y)*2.4,0,c.g.position.z-Math.sin(c.g.rotation.y)*2.4);sub('Вышли из такси раньше. Деньги не возвращаются.');endTaxi();return}if(!inCar&&TAXI&&TAXI.phase==='wait'&&nearest([TAXI.c],5,c=>c.g.position)){boardTaxi();return}
 if(inCar){const c=inCar;inCar=null;c.ai=false;c.sp=0;c.vx=null;c.roll=0;c.pitchD=0;P.visible=true;let ex=c.g.position.x+Math.cos(c.g.rotation.y)*2.4,ez=c.g.position.z-Math.sin(c.g.rotation.y)*2.4;if(blocked(ex,ez,.4)){ex=c.g.position.x-Math.cos(c.g.rotation.y)*2.4;ez=c.g.position.z+Math.sin(c.g.rotation.y)*2.4}P.position.set(ex,0,ez);return}
 let c=nearest(CARS,5,c=>c.g.position);if(!c){const q=nearest(PARKED,3.6,q=>({x:q[0],z:q[1]}));if(!q)return;const i=PARKED.indexOf(q);q.o.dead=1;hideParked(q);PARKED[i]=[1e9,1e9];c=car(q[0],q[1],q[2],q[3],q[5],q[4]);sub(`Вскрыли припаркованный ${q[4]}. Сигнализация!`+(addWanted(1)?' Полиция рядом — розыск!':''));c.ai=false;c.vx=null;inCar=c;P.visible=false;p3Enter(c);gain('car','Первая поездка по Харькову');return}if(c.kind==='police'){sub('В полицейскую машину лучше не лезть.');return}if(c.kind==='tram'){sub('Трамвай не угонишь — он на рельсах.');return}
 if(c.ai){const w1=addWanted(1);sub(`Угнали: ${c.name}! Водитель вылетел на асфальт. `+(w1?'Полиция видела — розыск растёт.':'Полиции рядом не было.'));const d=randPerson();d.position.set(c.g.position.x+2.5,0,c.g.position.z);PEDS.push({g:d,free:1,down:3,sp:1.4,t:0})}else sub(`Сели в ${c.name}. F — выйти, Пробел — тормоз, T — работа таксистом.`);
 c.ai=false;c.vx=null;inCar=c;P.visible=false;p3Enter(c);gain('car','Первая поездка по Харькову')}
function punch(){if(inCar||!running)return;const u=P.userData;p3Act(P,'jab',.7);u.arms[1][0].rotation.x=-1.7;setTimeout(()=>u.arms[1][0].rotation.x=0,200);if(SAX&&!SAX.down&&Math.hypot(SAX.x-P.position.x,SAX.z-P.position.z)<2.7){toppleSax();return}const p=nearest(PEDS,2.2,q=>q.g.position);if(p&&!p.down){p.down=4;if(p.cop){S.wanted=Math.min(5,S.wanted+2);S.wantT=0;ensurePolice();sub('Напали на полицейского! Розыск.')}else sub(addWanted(1)?'Драка на глазах у полиции — розыск!':'Драка на улице. Полиции рядом не было.')}}
// ===== сесть на лавочку: E рядом со скамейкой; сидя силы восстанавливаются; любое движение — встать =====
const BENCHES=[];window.BENCHES=BENCHES;
function nearBench(r){let b=null,bd=r||1.6;for(const q of BENCHES){const d=Math.hypot(q[0]-P.position.x,q[1]-P.position.z);if(d<bd){bd=d;b=q}}return b}
function sitDown(q){const u=P.userData;u.sit=q;u.v=0;P.position.x=q[0]-Math.sin(q[2])*.12;P.position.z=q[1]-Math.cos(q[2])*.12;P.rotation.y=q[2];sitPose(true);sub('Сидите на лавочке, силы восстанавливаются. Двигайтесь, чтобы встать.')}
function sitPose(on){const u=P.userData;if(!u.legs)return;if(on){u.legs[0][0].rotation.x=u.legs[1][0].rotation.x=-1.5;u.legs[0][1].rotation.x=u.legs[1][1].rotation.x=1.5;u.arms[0][0].rotation.x=u.arms[1][0].rotation.x=-.35;u.arms[0][1].rotation.x=u.arms[1][1].rotation.x=-.5;u.hips.position.y=.5}else{u.legs.forEach(l=>{l[0].rotation.x=l[1].rotation.x=0});u.hips.position.y=.93}}
function standUp(){const u=P.userData,q=u.sit;u.sit=null;sitPose(false);P.position.x+=Math.sin(q[2])*.7;P.position.z+=Math.cos(q[2])*.7}
function interact(){if(!running)return;if(!inCar&&P.userData.sit){standUp();return}if(!inCar){const bq=nearBench(1.6);if(bq&&!nearest(Z,3.2,q=>q)){sitDown(bq);return}}if(inCar&&inCar.taxi){skipTaxi();return}if(inCar){shiftMenu();return}if(boardTaxi())return;const z=nearest(Z,3.2,spZ)||/* вхід у метро — з будь-якого місця біля порталу або всередині павільйону; у підземних входах — тільки біля дверей унизу (spZ, 08e-spusk.js) */nearest(Z.filter(q=>q.metro),6.5,spZ);if(!z){if(kwNearLm)kwLandmarkMenu(kwNearLm);return}
 if(z.npc){/* персонаж сюжету (08s-syuzhet.js) */z.npc();return}
 if(z.metro&&ALERT.on){openMenu('УКРИТТЯ','Станция метро «'+z.metro+'» работает как укрытие. Переждать тревогу?',[['Спуститься и переждать',()=>{const m=Math.max(1,ALERT.end-absT());skip(m);alertTick();gain('shelter','Переждали тревогу в метро — как настоящий харьковчанин');sub('Отбой. Выходим в город.')}],['Остаться наверху',null]]);return}
 if(z.metro){const others=Z.filter(q=>q.metro&&q.metro!==z.metro);openMenu('МЕТРО «'+z.metro.toUpperCase()+'»','Жетон 8 ₴. Из центра — на соседнюю станцию.',(METIN.includes(z.metro)?[['Спуститься на станцию (8 ₴)',()=>{if(S.money<8){sub('Нет денег на жетон.');return}S.money-=8;closeMenu();metEnter(z.metro)}]]:[]).concat(others.filter((q,i,a)=>a.findIndex(w=>w.metro===q.metro)===i).map(q=>['Станция «'+q.metro+'»',()=>{if(S.money<8){sub('Нет денег на жетон.');return}S.money-=8;skip(6);P.position.set(q.x,0,q.z);sub('Вышли из метро «'+q.metro+'».');gain('metro','Прокатились на метро')}]).concat([['Остаться наверху',null]])));return}
 if(z.door){openMenu('ПОДЪЕЗД','<b>'+esc(z.name)+'</b><br>Металлическая дверь с домофоном и кодовым замком. Без ключа внутрь не попасть.',[['Позвонить в домофон',()=>{sub(INTERCOM[Math.floor(Math.random()*INTERCOM.length)])}],['Уйти',null]]);return}
 /* свій дім, квартира, під'їзд, метро зсередини — не магазин: без «Часы работы неизвестны. Что берём?» (owl 29.12 «Часы работы?» біля дверей квартири). Автотест start.mjs no_shop_text */
  if(z.home||z.apt||z.met){const why=z.home?'Ваш подъезд'+(z.ad?': '+esc(z.ad):'')+'.':(z.desc||(z.apt?'Ваша квартира.':''));openMenu(esc(z.name.toUpperCase()),why,z.acts.map(([n,pr,f])=>[n,()=>{if(f&&f.fn){f.fn();return}closeMenu()}]).concat([[z.home||z.met?'Уйти':'Остаться',null]]));return}
  const cat=SHOPCAT[z.a];const wd=gameWeekday(),op=ohOpen(z.oh,wd,Math.floor(S.t%1440));const closed=op===false;
 const info=(cat?cat[0]+'. ':'')+(z.ad?esc(z.ad)+'. ':'')+(z.oh?'Часы работы: '+esc(OHRU(z.oh))+(op===null?'':closed?' — <b>сейчас закрыто</b>.':' — открыто.'):'Часы работы неизвестны.')+(cat?'<br><small>Цены примерные.</small>':'');
 openMenu(esc(z.name.toUpperCase()),closed?info:(info+'<br>Что берём?'),(closed?[]:z.acts).map(([n,pr,f])=>[n,()=>{if(f.fn){f.fn();return}if(f.mission){startMission(z);return}if(pr<0&&S.money<-pr){sub('Не хватает денег.');return}if(f.t&&S.en<20){sub('Слишком устали.');return}if(f.item)invAdd(f.item);if(f.cash){sub('Сняли 1000₴ наличными — карта и так работает везде.');skip(5);return}
  S.money+=pr;S.fo=Math.min(100,Math.max(0,S.fo+(f.fo||0)));S.en=Math.min(100,Math.max(0,S.en+(f.en||0)));if(f.t)skip(f.t);sub(n+' — '+z.name+(pr?` (${pr>0?'+':''}${pr}₴)`:''));if((f.fo||0)>=30)gain('food','Наелись по-харьковски');if(f.t)gain('work','Первая работа');/* покупка — сюжет слухає (08s-syuzhet.js) */try{dispatchEvent(new CustomEvent('kh:buy',{detail:{a:z.a,n,pr}}))}catch(e){}save()},pr<0&&S.money<-pr,pr?(pr>0?'+':'')+pr+'₴':'']).concat([['Уйти',null]]))}
// ===== магазины и сервисы из OpenStreetMap: ассортимент по типу (цены примерные, Харьков, 2026) =====
const SHOPCAT={
 'shop:clothes':['Одежда',[['Шапка',-450,{item:'Шапка'}],['Шарф',-380,{item:'Шарф'}],['Перчатки',-320,{item:'Перчатки'}],['Зимняя куртка',-3200,{item:'Зимняя куртка'}]]],
 'shop:shoes':['Обувь',[['Зимние ботинки',-2600,{item:'Зимние ботинки'}],['Стельки с подогревом',-450,{item:'Стельки'}]]],
 'shop:electronics':['Электроника',[['Павербанк 20 000 мА·ч',-1100,{item:'Павербанк',en:5}],['Наушники',-800,{item:'Наушники'}],['Фонарик',-250,{item:'Фонарик'}]]],
 'shop:mobile_phone':['Телефоны',[['Пополнить мобильный (100₴)',-100,{item:'Пополнение'}],['Чехол',-300,{item:'Чехол'}],['Павербанк',-950,{item:'Павербанк'}]]],
 'shop:mobile_phone_accessories':['Аксессуары',[['Кабель',-180,{item:'Кабель'}],['Павербанк',-950,{item:'Павербанк'}]]],
 'shop:computer':['Компьютеры',[['Флешка 64 ГБ',-320,{item:'Флешка'}],['Мышь',-450,{item:'Мышь'}]]],
 'shop:books':['Книги',[['Книга о Харькове',-380,{item:'Книга о Харькове'}],['Карта центра',-120,{item:'Карта'}],['Открытки с видами',-90,{item:'Открытки'}]]],
 'shop:stationery':['Канцтовары',[['Блокнот',-90,{item:'Блокнот'}],['Ручки',-40,{item:'Ручки'}]]],
 'shop:florist':['Цветы',[['Букет',-550,{item:'Букет'}],['Роза',-90,{item:'Роза'}]]],
 'shop:jewelry':['Ювелирный',[['Серебряные серьги',-1500,{item:'Серьги'}]]],
 'shop:gift':['Подарки',[['Магнит «Харків»',-80,{item:'Магнит'}],['Кружка с Госпромом',-250,{item:'Кружка'}]]],
 'shop:cosmetics':['Косметика',[['Крем для рук',-160,{item:'Крем'}],['Гигиеническая помада',-90,{item:'Помада'}]]],
 'shop:chemist':['Бытовая химия',[['Мыло',-45,{item:'Мыло'}],['Влажные салфетки',-55,{item:'Салфетки'}]]],
 'shop:perfumery':['Парфюмерия',[['Духи',-1800,{item:'Духи'}]]],
 'shop:beauty':['Салон красоты',[['Маникюр',-500,{t:60,en:5}]]],
 'shop:hairdresser':['Парикмахерская',[['Стрижка',-400,{t:40,en:5}]]],
 'shop:massage':['Массаж',[['Массаж спины',-600,{t:45,en:25}]]],
 'shop:copyshop':['Копицентр',[['Распечатать документы',-30,{t:5}],['Ксерокопия паспорта',-10,{t:3}]]],
 'shop:optician':['Оптика',[['Проверить зрение',-300,{t:20}],['Салфетки для очков',-60,{item:'Салфетки для очков'}]]],
 'shop:travel_agency':['Турагентство',[['Узнать про поездки',0,{t:15}]]],
 'shop:tattoo':['Тату-салон',[['Посмотреть эскизы',0,{t:10}]]],
 'shop:convenience':['Продукты',[['Батон и кефир',-75,{fo:22}],['Шоколадка',-55,{fo:10,en:3}],['Вода 0,5 л',-25,{en:3}],['Набор на ужин',-260,{fo:45}]]],
 'shop:supermarket':['Супермаркет',[['Готовая еда',-180,{fo:40}],['Фрукты',-120,{fo:18}],['Продукты на неделю',-1400,{fo:60,item:'Пакет продуктов'}]]],
 'shop:bakery':['Пекарня',[['Пирожок',-45,{fo:18}],['Круассан',-70,{fo:20}],['Хлеб',-40,{fo:12}]]],
 'shop:pastry':['Кондитерская',[['Пирожное',-95,{fo:15,en:3}],['Торт',-650,{item:'Торт'}]]],
 'shop:confectionery':['Сладости',[['Конфеты на вес',-120,{fo:10}],['Коробка конфет',-350,{item:'Конфеты'}]]],
 'shop:beverages':['Напитки',[['Чай с собой',-40,{en:5}],['Сок',-55,{en:4}]]],
 'shop:tea':['Чай и кофе',[['Пачка чая',-180,{item:'Чай'}],['Кофе в зёрнах',-420,{item:'Кофе в зёрнах'}]]],
 'shop:butcher':['Мясо',[['Колбаса',-220,{fo:30}]]],
 'shop:seafood':['Рыба',[['Копчёная скумбрия',-190,{fo:28}]]],
 'shop:wine':['Вино',[['Бутылка вина',-350,{item:'Вино'}]]],
 'shop:alcohol':['Алкоголь',[['Бутылка вина',-320,{item:'Вино'}]]],
 'shop:pet':['Зоотовары',[['Корм для кота',-160,{item:'Корм для кота'}]]],
 'shop:toys':['Игрушки',[['Мягкая игрушка',-400,{item:'Игрушка'}]]],
 'shop:video_games':['Видеоигры',[['Геймпад',-1300,{item:'Геймпад'}]]],
 'shop:sports':['Спорттовары',[['Термос',-650,{item:'Термос',en:3}]]],
 'shop:bicycle':['Велосипеды',[['Велофонарь',-350,{item:'Велофонарь'}]]],
 'shop:hardware':['Хозтовары',[['Скотч',-60,{item:'Скотч'}],['Батарейки',-120,{item:'Батарейки'}],['Свечи',-90,{item:'Свечи'}]]],
 'shop:medical_supply':['Медтехника',[['Термометр',-180,{item:'Термометр'}]]],
 'shop:second_hand':['Секонд-хенд',[['Свитер',-250,{item:'Свитер'}]]],
 'shop:shoe_repair':['Ремонт обуви',[['Набойки',-200,{t:20}]]],
 'shop:tailor':['Ателье',[['Подшить брюки',-250,{t:30}]]],
 'shop:car_parts':['Автозапчасти',[['Антифриз',-280,{item:'Антифриз'}]]],
 'shop:car_repair':['Автосервис',[['Шиномонтаж',-600,{t:40}]]],
 'shop:fishing':['Рыбалка',[['Мормышки',-80,{item:'Мормышки'}]]],
 'shop:interior_decoration':['Интерьер',[['Свеча в банке',-220,{item:'Свеча'}]]],
 'shop:furniture':['Мебель',[['Посмотреть диваны',0,{t:10}]]],
 'shop:craft':['Хендмейд',[['Вязаные варежки',-350,{item:'Варежки'}]]],
 'shop:hifi':['Аудиотехника',[['Колонка',-1600,{item:'Колонка'}]]],
 'shop:tobacco':['Табак',[['Зажигалка',-35,{item:'Зажигалка'}]]],
 'shop:e-cigarette':['Вейпшоп',[['Посмотреть витрину',0,{t:3}]]],
 'shop:doors':['Двери',[['Посмотреть образцы',0,{t:5}]]],
 bank:['Банк',[['Снять наличные (1000₴)',0,{t:5,cash:1}],['Обменять валюту',0,{t:10}]]],
 pharmacy:['Аптека',[['Витамины',-120,{en:12}],['Таблетки от простуды',-160,{item:'Таблетки'}],['Пластырь',-35,{item:'Пластырь'}]]],
};
// часы работы из OSM (opening_hours): «24/7», «Mo-Fr 09:00-18:00; Sa 10:00-16:00», «08:00-21:00». Неизвестный формат — считаем открытым.
const OHD=['Mo','Tu','We','Th','Fr','Sa','Su'];
function ohOpen(oh,wd,min){if(!oh)return null;oh=oh.trim();if(oh==='24/7')return true;let res=null,anyD=false;
 for(let r of oh.split(';')){r=r.trim();if(!r||/PH|SH/.test(r.split(' ')[0]))continue;let days=null,tm=r;const m=r.match(/^([A-Za-z,\-\s]+?)\s+(.*)$/);if(m&&/^[A-Z][a-z]/.test(m[1])){days=new Set();for(const g of m[1].split(',')){const [a,b]=g.trim().split('-');const i=OHD.indexOf(a),j=b?OHD.indexOf(b):i;if(i<0||j<0)return null;for(let k=i;;k=(k+1)%7){days.add(k);if(k===j)break}}tm=m[2].trim();anyD=true}else if(/^[A-Z][a-z]/.test(r))return null;
  const yd=(wd+6)%7;const prev=days?days.has(yd):true;if(days&&!days.has(wd)&&!prev)continue;
  if(/^off|closed$/i.test(tm)){if(!days||days.has(wd))res=false;continue}if(tm==='24/7'||tm==='00:00-24:00'){if(!days||days.has(wd))res=true;continue}
  let open=false,seen=false;for(const span of tm.split(',')){const q=span.trim().match(/^(\d\d?):(\d\d)-(\d\d?):(\d\d)$/);if(!q)return null;seen=true;const a=+q[1]*60+ +q[2],b=+q[3]*60+ +q[4];
   if(b>a){if((!days||days.has(wd))&&min>=a&&min<b)open=true}else{if((!days||days.has(wd))&&min>=a)open=true;if((!days||prev)&&min<b)open=true}}
  if(seen&&(!days||days.has(wd)||open))res=open}
 return res===null&&anyD?false:res}
function gameWeekday(){return(new Date(new Date().getFullYear(),GMONTH-1,DAYNUM+S.day-1).getDay()+6)%7}
const OHRU=oh=>oh.replace(/Mo/g,'Пн').replace(/Tu/g,'Вт').replace(/We/g,'Ср').replace(/Th/g,'Чт').replace(/Fr/g,'Пт').replace(/Sa/g,'Сб').replace(/Su/g,'Вс').replace(/off/g,'выходной').replace('24/7','круглосуточно');
function invAdd(n){S.inv=S.inv||{};S.inv[n]=(S.inv[n]||0)+1}
function bagMenu(){if(typeof bagMenu2==='function'){bagMenu2();return}const e=Object.entries(S.inv||{});openMenu('СУМКА',e.length?e.map(([n,c])=>esc(n)+(c>1?' ×'+c:'')).join('<br>'):'Пока пусто. Покупки из магазинов попадают сюда.',[['Закрыть',null]])}
// подъезды жилых домов: кодовый замок, внутрь не попасть
const INTERCOM=['Домофон пищит… никто не отвечает.','«Кто там?» — «Доставка!» — «Ничего не заказывали». Щелчок.','Кодовый замок. Код вы не знаете.','Из домофона: «Не открою, ходят тут всякие».','Дверь закрыта на магнитный замок. Нужна таблетка-ключ.'];
// ===== такси: подача по реальным улицам (маршрут по графу дорог OSM с учётом односторонних), поездка до метки GPS или выбранного места =====
// тариф — оценка по эконом-тарифам приложений такси в Харькове: подача ~65 ₴ + ~15 ₴/км
let TAXI=null,NXY=null;window.__taxi=()=>TAXI;
function nodeXY(){if(NXY)return NXY;NXY=new Map();for(const w of ROADG.list)if(w.r)w.r.forEach((id,i)=>NXY.set(id,w.p[i]));return NXY}
function nearNode(x,z){let best=null,bd=1e9;for(const[id,p]of nodeXY()){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<bd){bd=d;best=id}}return best}
function roadRoute(x0,z0,x1,z1){const XY=nodeXY(),A=nearNode(x0,z0),B=nearNode(x1,z1);if(!A||!B)return null;const T=XY.get(B);const g=new Map([[A,0]]),prev=new Map(),open=new Set([A]),f=new Map([[A,0]]);
 let it=0;while(open.size&&it++<40000){let cur=null,cf=1e18;for(const n of open){const v=f.get(n);if(v<cf){cf=v;cur=n}}if(cur===B)break;open.delete(cur);const cp=XY.get(cur);
  for(const[wi,i]of ROADG.node.get(cur)||[]){const w=ROADG.list[wi];for(const st of w.o?[1]:[1,-1]){const j=i+st;if(j<0||j>=w.r.length)continue;const nb=w.r[j],np=w.p[j];const ng=g.get(cur)+Math.hypot(np[0]-cp[0],np[1]-cp[1]);if(ng<(g.has(nb)?g.get(nb):1e18)){g.set(nb,ng);prev.set(nb,cur);f.set(nb,ng+Math.hypot(np[0]-T[0],np[1]-T[1]));open.add(nb)}}}}
 if(!prev.has(B)&&A!==B)return null;const ids=[B];while(ids[0]!==A)ids.unshift(prev.get(ids[0]));const pts=ids.map(id=>XY.get(id));return{pts,len:g.get(B)||0}}
// точка у бордюра ближайшей дороги со стороны цели (такси встаёт к краю, а не посреди проезжей части)
function nearRoadPt(x,z){let best=null,bd=1e9,bw=7;for(const w of ROADG.list)for(let i=1;i<w.p.length;i++){const[d,px,pz]=segD(x,z,w.p[i-1][0],w.p[i-1][1],w.p[i][0],w.p[i][1]);if(d<bd){bd=d;best=[px,pz];bw=w.w||7}}if(!best)return null;const k=Math.min(Math.max(0,bw/2-1.1),bd)/(bd||1);return[best[0]+(x-best[0])*k,best[1]+(z-best[1])*k]}
function taxiFare(m){return Math.round((65+15*m/1000)/5)*5}
function callTaxi(){if(MET.on){sub('Сначала выйдите из метро.');return}if(APT.on){sub('Сначала выйдите из квартиры.');return}if(running&&inCar&&!inCar.taxi){shiftMenu();return}if(!running||inCar)return;if(TAXI){sub(TAXI.phase==='pickup'?'Такси уже едет к вам.':'Вы уже в такси.');return}
 const dests=[];if(S.wp)dests.push({n:S.wp.n||'Метка GPS',x:S.wp.x,z:S.wp.z});for(const[n,x,z]of LM)if(!dests.some(q=>q.n===n||q.n.startsWith(n)||n.startsWith(q.n)))dests.push({n,x,z});
 const tp=P.position;openMenu('ТАКСИ','Куда едем? Цена примерная: подача 65 ₴ + 15 ₴ за км по маршруту.',dests.slice(0,14).map(d=>{const r=roadRoute(tp.x,tp.z,d.x,d.z);const fare=r?taxiFare(r.len):0;return[d.n,()=>orderTaxi(d,r,fare),!r||S.money<fare||Math.hypot(d.x-tp.x,d.z-tp.z)<80,r?(Math.round(r.len/100)/10)+' км · '+fare+' ₴':'нет проезда']}).concat([['Отмена',null]]))}
function orderTaxi(d,route,fare){const tp=P.position;// машина свободного водителя в 250–500 м
 const XY=[...nodeXY().values()].filter(p=>{const q=Math.hypot(p[0]-tp.x,p[1]-tp.z);return q>250&&q<500});const st=XY.length?XY[Math.floor(Math.random()*XY.length)]:[tp.x+300,tp.z];
 const pick=roadRoute(st[0],st[1],tp.x,tp.z);if(!pick){sub('Свободных машин рядом нет.');return}{const e=nearRoadPt(tp.x,tp.z);if(e)pick.pts.push(e)}
 const[cc,nm,kk]=rp(CARCOL.filter(q=>q[2]!=='tavria'));const c=car(pick.pts[0][0],pick.pts[0][1],0,cc,kk,nm+' · такси');c.ai=false;c.taxi=1;
 const sign=mesh(BOX,new THREE.MeshLambertMaterial({color:0xf2c200,emissive:0xf2c200,emissiveIntensity:.35}),0,1.62,-.1,.62,.2,.26,c.g);
 TAXI={c,phase:'pickup',pts:pick.pts,k:1,d,route,fare};c.g.visible=true;const eta=Math.max(1,Math.round(pick.len/9*TIME_SCALE));big('ТАКСИ','#f2c200');sub(`Водитель на ${nm}, приедет минут через ${eta}. Ждите у дороги, машина видна на миникарте.`);jlog('Вызвали такси до «'+d.n+'» ('+fare+' ₴).')}
// ===== робота таксистом: у машині T (або E) — почати/закінчити зміну. Клієнти й адреси — будинки з адресою OSM; тариф той самий, що в грі (подача 65 ₴ + 15 ₴ за км маршруту), чайові й рейтинг — за час і акуратність =====
let TD=null,ADDRS=null;window.__td=()=>TD;
function addrList(){if(ADDRS)return ADDRS;ADDRS=[];for(const b of D.b){if(b.part||!b.ad||!/[А-Яа-яІіЇїЄєҐґ]/.test(b.ad)||!/\d/.test(b.ad))continue;let cx=0,cz=0;for(const q of b.p){cx+=q[0];cz+=q[1]}cx/=b.p.length;cz/=b.p.length;if(cx<BX1+30||cx>BX2-30||cz<BZ1+30||cz>BZ2-30)continue;
 const e=nearRoadPt(cx,cz);if(!e||Math.hypot(e[0]-cx,e[1]-cz)>40)continue;ADDRS.push({n:b.ad,x:cx,z:cz,rx:e[0],rz:e[1]})}return ADDRS}
function shiftMenu(){const c=inCar;if(!c||c.taxi)return;if(TD){openMenu('РАБОТА ТАКСИСТОМ',`Сейчас: ${TD.ph==='ride'?'везёте пассажира':TD.ph==='pick'?'едете к клиенту':'ждёте заказ'}. За смену: ${TD.done} поездок, ${TD.earn} ₴.`,[['Закончить смену',()=>endShift('Смена закончена.')],['Продолжить',null]]);return}
 if(BIGK[c.kind]||c.kind==='police'){sub('На этой машине таксовать нельзя — нужна легковая.');return}
 const r=S.taxi&&S.taxi.n?` Ваш рейтинг: ★${(S.taxi.s/S.taxi.n).toFixed(2)} (${S.taxi.n} поездок).`:'';
 openMenu('РАБОТА ТАКСИСТОМ','Заказы приходят сами: клиент ждёт у дома по адресу (метка GPS). Подъезжайте и остановитесь рядом — он сядет. Везите по адресу, остановитесь у дома — оплата по тарифу: подача 65 ₴ + 15 ₴ за км. Быстро и без ударов — чаевые и 5 звёзд.'+r,[['Начать смену',startShift],['Отмена',null]])}
function startShift(){const c=inCar;if(!c)return;addrList();if(ADDRS.length<10){sub('Адресов на карте мало — смена недоступна.');return}
 const sg=mesh(BOX,new THREE.MeshLambertMaterial({color:0xf2c200,emissive:0xf2c200,emissiveIntensity:.35}),0,1.62,-.1,.62,.2,.26,c.g);
 TD={c,sg,ph:'idle',next:4+rr()*5,done:0,earn:0,ps:null,bump:0};S.taxi=S.taxi||{s:0,n:0};big('СМЕНА','#f2c200');sub('Вы на линии. Ждите заказ — он появится на карте.');jlog('Начали смену таксистом на «'+c.name+'».')}
function tdClear(){const T=TD;if(!T)return;if(T.man){scene.remove(T.man);T.man=null}if(S.wp&&S.wp.td)setWp(null)}
function endShift(msg){const T=TD;if(!T)return;if(T.ph==='ride')tdRate(1);tdClear();if(T.sg&&T.sg.parent)T.sg.parent.remove(T.sg);TD=null;sub(msg+` За смену: ${T.done} поездок, ${T.earn} ₴.`);jlog(`Смена таксиста: ${T.done} поездок, ${T.earn} ₴.`);save()}
function tdRate(st){S.taxi=S.taxi||{s:0,n:0};S.taxi.s+=st;S.taxi.n++}
function tdAvg(){return S.taxi&&S.taxi.n?S.taxi.s/S.taxi.n:5}
function tdOrder(){const T=TD,g=T.c.g.position;const A=addrList().filter(a=>{const d=Math.hypot(a.rx-g.x,a.rz-g.z);return d>120&&d<700});if(!A.length){T.next=5;return}
 for(let k=0;k<6;k++){const o=rp(A);const r=roadRoute(g.x,g.z,o.rx,o.rz);if(!r)continue;
  const L=Math.hypot(o.x-o.rx,o.z-o.rz)||1,ux=(o.x-o.rx)/L,uz=(o.z-o.rz)/L;const mx=o.rx+ux*Math.min(3,L*.5),mz=o.rz+uz*Math.min(3,L*.5);const man=randPerson();man.position.set(mx,TH(mx,mz),mz);man.rotation.y=Math.atan2(-ux,-uz);if(!man.parent)scene.add(man);
  T.o=o;T.man=man;T.ph='pick';T.tl=180;setWp({n:'Клиент: '+o.n,x:o.rx,z:o.rz,td:1});big('ЗАКАЗ','#f2c200');sub(`Новый заказ: ${o.n} — ${Math.round(r.len)} м по дороге. Подъезжайте и остановитесь у клиента.`);return}
 T.next=5}
function tdBoard(){const T=TD,o=T.o;const D2=addrList().filter(a=>a!==o&&Math.hypot(a.rx-o.rx,a.rz-o.rz)>350);for(let k=0;k<8;k++){const d=rp(D2);const r=roadRoute(o.rx,o.rz,d.rx,d.rz);if(!r||r.len<450||r.len>3200)continue;
  if(T.man){scene.remove(T.man);T.man=null}T.d=d;T.fare=taxiFare(r.len);T.len=r.len;T.exp=r.len/8+20;T.rt=0;T.bump=0;T.ph='ride';setWp({n:'Пассажир: '+d.n,x:d.rx,z:d.rz,td:1});big('ПАССАЖИР','#f2c200');sub(`Пассажир сел: «Мне на ${d.n}». ${(r.len/1000).toFixed(1)} км, по тарифу ${T.fare} ₴.`);return}
 sub('Клиент передумал ехать.');tdClear();T.ph='idle';T.next=6}
function tdFinish(){const T=TD;let st=5;if(T.rt>T.exp)st--;if(T.rt>T.exp*1.6)st--;st-=Math.min(2,T.bump);st=Math.max(1,st);const tip=st>=5?Math.round(T.fare*(.1+rr()*.1)/5)*5:st===4?Math.round(T.fare*.05/5)*5:0;
 S.money+=T.fare+tip;T.earn+=T.fare+tip;T.done++;tdRate(st);try{dispatchEvent(new CustomEvent('kh:ride',{detail:{st}}))}catch(e){}
 {const d=T.d,L=Math.hypot(d.x-d.rx,d.z-d.rz)||1;const man=randPerson();man.position.set(d.rx+(d.x-d.rx)/L*2.5,0,d.rz+(d.z-d.rz)/L*2.5);if(!man.parent)scene.add(man);PEDS.push({g:man,free:1,sp:1.3,t:0})}
 if(S.wp&&S.wp.td)setWp(null);big('+'+(T.fare+tip)+' ₴','#7CFC5A');sub(`Приехали: ${T.d.n}. Оплата ${T.fare} ₴${tip?` + чаевые ${tip} ₴`:''}. Оценка ${'★'.repeat(st)}${'☆'.repeat(5-st)} · рейтинг ${tdAvg().toFixed(2)}.`);jlog(`Такси: ${T.d.n}, ${T.fare+tip} ₴, ${st}★.`);
 T.ph='idle';T.next=(6+rr()*10)*(S.taxi.n>=5&&tdAvg()<3.5?2:1);gain('taxidrv','Первый заработок за рулём такси');save()}
function tdTick(dt){const T=TD;if(!T)return;const c=T.c;if(inCar!==c){endShift(T.ph==='ride'?'Вы бросили пассажира — оценка 1★.':'Вы вышли из машины — смена закончена.');return}
 const g=c.g.position,sp=Math.abs(c.sp||0);if(T.ps!=null&&T.ps-sp>7)T.bump++;T.ps=sp;
 if(T.ph==='idle'){T.next-=dt;if(T.next<=0)tdOrder();return}
 if(T.ph==='pick'){T.tl-=dt;if(T.tl<=0){sub('Клиент не дождался и отменил заказ.');tdClear();T.ph='idle';T.next=8;return}if(Math.hypot(g.x-T.o.rx,g.z-T.o.rz)<9&&sp<1.2)tdBoard();return}
 if(T.ph==='ride'){T.rt+=dt;if(S.wanted>0){sub('Пассажир испугался полиции и выскочил из машины. Оценка 1★, без оплаты.');tdRate(1);tdClear();T.ph='idle';T.next=20;return}if(Math.hypot(g.x-T.d.rx,g.z-T.d.rz)<10&&sp<1.2)tdFinish()}}
function tdInfo(){const T=TD;if(!T)return'';return' · Такси ★'+tdAvg().toFixed(1)+(T.ph==='ride'?` · везём: ${T.d.n}, ${T.fare} ₴`:T.ph==='pick'?` · клиент: ${T.o.n} (${Math.ceil(T.tl)} с)`:' · ждём заказ')+` · смена ${T.earn} ₴`}
function taxiTick(dt){const T=TAXI;if(!T)return;const c=T.c,g=c.g;if(T.phase==='wait'){const d=Math.hypot(g.position.x-P.position.x,g.position.z-P.position.z);T.wt=(T.wt||0)+dt;if(T.wt>240){sub('Такси уехало, не дождавшись.');endTaxi()}return}
 if(T.phase==='pickup'){T.pt=(T.pt||0)+dt;if(T.pt>180){sub('Такси застряло в пробке — заказ отменён, деньги не списаны.');endTaxi();return}}
 const tgt=T.pts[Math.min(T.k,T.pts.length-1)];let dx=tgt[0]-g.position.x,dz=tgt[1]-g.position.z,dd=Math.hypot(dx,dz);
 while(dd<4&&T.k<T.pts.length-1){T.k++;const q=T.pts[T.k];dx=q[0]-g.position.x;dz=q[1]-g.position.z;dd=Math.hypot(dx,dz)}
 const left=T.k>=T.pts.length-1?dd:dd+30;// у конца маршрута тормозим
 const want=Math.atan2(dx,dz);let da=want-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));
 let vt=Math.abs(da)>.6?5:12.5;vt=Math.min(vt,Math.sqrt(2*2.5*Math.max(0,left-3)));
 for(const o of CARS){if(o===c||!o.g.visible)continue;const ox=o.g.position.x-g.position.x,oz=o.g.position.z-g.position.z,od=Math.hypot(ox,oz);if(od<9&&(ox*Math.sin(g.rotation.y)+oz*Math.cos(g.rotation.y))>od*.8)vt=0}
 c.sp+=Math.max(-5*dt,Math.min(2.6*dt,vt-c.sp));g.rotation.y+=Math.max(-1.3*dt,Math.min(1.3*dt,da))*Math.min(1,c.sp/3+.2);
 g.position.x+=Math.sin(g.rotation.y)*c.sp*dt;g.position.z+=Math.cos(g.rotation.y)*c.sp*dt;if(inCar===c)P.position.copy(g.position);
 if(T.k>=T.pts.length-1&&dd<3.5&&c.sp<.6){if(T.phase==='pickup'){T.phase='wait';c.sp=0;sub('Такси подъехало. E — сесть.')}else if(T.phase==='ride')arriveTaxi()}}
function boardTaxi(){const T=TAXI;if(!T||T.phase!=='wait')return false;if(Math.hypot(T.c.g.position.x-P.position.x,T.c.g.position.z-P.position.z)>7)return false;
 if(S.money<T.fare){sub('Не хватает денег на поездку.');return true}const r=roadRoute(T.c.g.position.x,T.c.g.position.z,T.d.x,T.d.z);if(!r){sub('Водитель не знает, как туда проехать.');return true}
 {const e=nearRoadPt(T.d.x,T.d.z);if(e)r.pts.push(e)}S.money-=T.fare;T.phase='ride';T.pts=r.pts;T.k=1;T.len=r.len;inCar=T.c;P.visible=false;sub(`Едем до «${T.d.n}», ${Math.round(r.len/100)/10} км, ${T.fare} ₴. E — перемотать поездку, F — выйти.`);gain('taxi','Прокатились на харьковском такси');return true}
function skipTaxi(){const T=TAXI;if(!T||T.phase!=='ride')return;const rest=T.pts.slice(T.k);let L=0;for(let i=1;i<rest.length;i++)L+=Math.hypot(rest[i][0]-rest[i-1][0],rest[i][1]-rest[i-1][1]);skip(Math.max(1,Math.round(L/9*TIME_SCALE)));const e=T.pts[T.pts.length-1];T.c.g.position.set(e[0],0,e[1]);arriveTaxi()}
function arriveTaxi(){const c=TAXI.c,d=TAXI.d;inCar=null;P.visible=true;const rx=Math.cos(c.g.rotation.y),rz=-Math.sin(c.g.rotation.y);const sd=((d.x-c.g.position.x)*rx+(d.z-c.g.position.z)*rz)>=0?1:-1;let ex=c.g.position.x+rx*sd*2.6,ez=c.g.position.z+rz*sd*2.6;if(blocked(ex,ez,.4)){ex=c.g.position.x-rx*sd*2.6;ez=c.g.position.z-rz*sd*2.6}P.position.set(ex,0,ez);big('ПРИЕХАЛИ','#7CFC5A');sub('Приехали: '+TAXI.d.n+'. Хорошего дня!');endTaxi();save()}
function endTaxi(){const c=TAXI.c;TAXI=null;c.taxi=0;c.ai=false;c.g.visible=false;const i=CARS.indexOf(c);if(i>=0)CARS.splice(i,1);scene.remove(c.g)}
// ===== Источники и авторы (меню «Источники и авторы»): все фото и данные, которые использованы в игре =====
const CREDITS={photos:[
  ['Голоси перехожих і водіїв (озвучка фраз)','модель Piper uk_UA «ukrainian_tts» (голоси Lada, Tetiana, Mykyta), rhasspy/piper-voices; датасет OHF-Voice voice-datasets (CC0)','Michael Hansen / Rhasspy, Open Home Foundation','MIT (модель), CC0 (дані)','https://huggingface.co/rhasspy/piper-voices/tree/main/uk/uk_UA/ukrainian_tts'],['Оголошення в транспорті й метро','модель Piper «uk lada x-low», rhasspy/piper; датасет lada, egorsmkv/ukrainian-tts-datasets','Michael Hansen / Rhasspy; Yehor Smoliakov','Apache 2.0 (модель і дані)','https://github.com/rhasspy/piper/releases/tag/v0.0.2'],
 ['Вулиця Григорія Сковороди, будинки 3, 14, 31, 41, 53, 54, 57, 62 (2020–2026)','категорії «N Hryhoriia Skovorody Street, Kharkiv»','автори Wikimedia Commons (див. сторінки файлів)','CC BY / CC BY-SA','https://commons.wikimedia.org/wiki/Category:Hryhoriia_Skovorody_Street,_Kharkiv'],
 ['Ресторан у саду Шевченка, 2022–2023','«Сад Шевченка. Зима. Вхід до ресторану», «Ресторан у саду»','Andreeva Aliona01','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/Category:Cafe_in_Shevchenko_Garden'],
 ['Кафе «Кристал», сад Шевченка, 2021','«Сад Шевченка. Зима 2021. Кафе Кристал»','Andreeva Aliona01','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/Category:Crystal,_Shevchenko_Garden'],
 ['ККЗ «Україна», сад Шевченка, 2021','«Concert Hall Ukraine Kharkiv 2021» (серія)','Serhii Bobok','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/Category:Ukraina_concert_hall,_Kharkiv'],
 ['Знак метро у входов','«Kharkiv Metro logo.svg»','КП «Харківський метрополітен» (векторизация — участник Wikimedia Commons)','Public domain','https://commons.wikimedia.org/wiki/File:Kharkiv_Metro_logo.svg'],
 ['Госпром — фасад','«Василь Білоус Держпром 02.jpg»','Василь Білоус','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Василь_Білоус_Держпром_02.jpg'],
 ['Сталинские фасады, ОДА','«Харківський національний університет 2»','Star61','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Харківський_національний_університет_2.jpg'],
 ['Фасады модерна','«Житловий будинок (вул. Сумська, 88, Харків) 07»','Тітаренко Михайло','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Житловий_будинок_(вул._Сумська,_88,_Харків)_07.jpg'],
 ['Гостиница «Харків»','«Готель «Інтернаціонал».JPG»','Tala tamila','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Готель_«Інтернаціонал».JPG'],
 ['Оперный театр — облицовка','«Kharkiv National Academic Opera and Ballet Theatre 2020 - 03»','Serhii Bobok','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Kharkiv_National_Academic_Opera_and_Ballet_Theatre_2020_-_03.jpg'],
 ['Сумская, 3 (дом Федецкого), 2020','«Будинок Федецького по вул. Сумська, 3.jpg»','Tala tamila','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Будинок_Федецького_по_вул._Сумська,_3.jpg'],
 ['Сумская, 4 (дом купца Лисикова), 2020','«Будинок купця Лисикова, потім приватна нервова клініка проф. Геймановича (вул. Сумська, 4).jpg»','Михайло Тітаренко Олександрович','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Будинок_купця_Лисикова,_потім_приватна_нервова_клініка_проф._Геймановича_(вул._Сумська,_4).jpg'],
 ['Сумская, 5, 2018','«Вул. Сумська, 5 2018.jpg»','Tala tamila','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Вул._Сумська,_5_2018.jpg'],
 ['Сумская, 7/9, 2021','«Будинок по вулиці Сумська 7.jpg»','Tala tamila','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Будинок_по_вулиці_Сумська_7.jpg'],
 ['Сумская, 17 (дом «Саламандры»), 2020','«Будинок по вул. Сумська, 1722.jpg»','Tala tamila','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Будинок_по_вул._Сумська,_1722.jpg'],
 ['Сумская, 19, 2020','«Будинок вул. Сумська, 19.jpg»','Tala tamila','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Будинок_вул._Сумська,_19.jpg'],
 ['Сумская, 23, 2018','«Сумська 23 у 2018.jpg»','Tala tamila','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Сумська_23_у_2018.jpg'],
 ['Сумская, 41 / просп. Незалежності, 17, 2020','«Пр. Незалежності 17.jpg»','Овчинников Владимир Владимирович','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Пр._Незалежності_17.jpg'],
 ['Сумская, 57, 2021','«Sumskaya 57 01.jpg»','Dmitry Glazunov','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Sumskaya_57_01.jpg'],
 ['Сумская, 88, 2021','«Житловий будинок (вул. Сумська, 88, Харків) 03.jpg»','Тітаренко Михайло','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Житловий_будинок_(вул._Сумська,_88,_Харків)_03.jpg'],
 ['Сковороды (Пушкинская), 7 — дом и лечебница д-ра Арье, 2021','«Будинок і приватна лікарня д-ра Ар\'є 03.jpg»','Михайло Тітаренко Олександрович','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Будинок_і_приватна_лікарня_д-ра_Ар%27є_03.jpg'],
 ['Сковороды (Пушкинская), 40, 2021','«63-101-2328 Пушкінська, 40.jpg»','Константинъ','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:63-101-2328_Пушкінська,_40.jpg'],
 ['Исторический музей (новый корпус) — по фото 2020–2023','«Будівля історичного музею у Харкові» и др., категория «M. F. Sumtsov Kharkiv Historical Museum»','авторы Wikimedia Commons','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/Category:M._F._Sumtsov_Kharkiv_Historical_Museum'],
 ['Монумент Независимости, майдан Конституции — по фото 2018–2021','категория «Monument of Independence (Kharkiv)»','авторы Wikimedia Commons','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/Category:Monument_of_Independence_(Kharkiv)'],
 ['Башня горсовета, 2020','«Konstytutsii Square, 7 (Kharkiv) 2020 - 01.jpg»','Serhii Bobok','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Konstytutsii_Square,_7_(Kharkiv)_2020_-_01.jpg'],
 ['ТРЦ «Нікольський» (лише як зразок для 3D-моделі, фото не використані в грі), 2023–2025','фото з Google Maps','hysteria; ТРЦ NIKOLSKY; DemoXD hehe','© автори, використано лише як референс','https://maps.google.com'],
 ['«Стекляшка» у метро «Университет», 2020','«Стекляшка, Харьков.jpg» и др.','Наталья Шамина','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:%D0%A1%D1%82%D0%B5%D0%BA%D0%BB%D1%8F%D1%88%D0%BA%D0%B0,_%D0%A5%D0%B0%D1%80%D1%8C%D0%BA%D0%BE%D0%B2.jpg'],
 ['Горсовет (майдан Конституции, 7), 2021','«Ploshad Konstitucii 07 03.jpg»','Dmitry Glazunov','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Ploshad_Konstitucii_07_03.jpg'],
 ['Сумская, 2, 2019','«Харків, Сумська 2 DSCN4454.jpg»','Качуровська','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Харків,_Сумська_2_DSCN4454.jpg'],
 ['Сумская, 1 (дом с «Градусником»), 2019','«Банк «Північний» (Харків).jpg»','Motik20071','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Банк_«Північний»_(Харків).jpg']],
 data:[
 ['Карта: дома, дороги, магазины, заборы, часы работы','© участники OpenStreetMap','ODbL 1.0','https://www.openstreetmap.org/copyright'],
 ['Рельеф','Copernicus DEM GLO-30, © DLR e.V. 2010–2014 и © Airbus Defence and Space GmbH 2014–2018, предоставлено в рамках программы Copernicus (ЕС/ЕКА)','Copernicus DEM licence','https://spacedata.copernicus.eu/collections/copernicus-digital-elevation-model'],
 ['Факты о местах (описания, даты)','Википедия (статьи о Держпроме, соборах, площадях)','CC BY-SA 4.0','https://uk.wikipedia.org/'],
 ['3D-модели людей (тела, волосы)','Quaternius, «Universal Base Characters»','CC0 1.0','https://quaternius.com/packs/universalbasecharacters.html'],['Детали фасадов типовых домов (карнизы, наличники, порталы входов, рамы витрин)','Quaternius, «Downtown City MegaKit»','CC0 1.0','https://quaternius.com/packs/downtowncitymegakit.html'],
 ['3D-модель машины Tesla Model 3 (кузов, стёкла, фары, колёса, текстуры)','Cyberbotics, Webots (projects/vehicles/protos/tesla)','CC BY 4.0','https://github.com/cyberbotics/webots/tree/master/projects/vehicles/protos/tesla'],
 ['3D-модель машины Tesla Model Y (упрощена, колёса отдельно)', '«2021 Tesla Model Y», tonielpro520', 'CC BY 4.0', 'https://sketchfab.com/3d-models/2021-tesla-model-y-59e2ead369984b1a85c800ff6cf6789d'],
 ['3D-модель машины Chevrolet Cruze (упрощена, колёса отдельно)', '«Chevrolet Cruze 2011», ALEX .STD', 'CC BY 4.0', 'https://sketchfab.com/models/c532af3fb6c74b7bb4a85cec6cd48e33'],
 ['3D-модель машины Toyota Corolla (упрощена, колёса отдельно)', '«2014 Toyota Corolla E180 EU (with interior)», Armored Wave', 'CC BY 4.0', 'https://sketchfab.com/3d-models/2014-toyota-corolla-e180-eu-with-interior-36f95efb0585464cae43a25a3b3392e8'],
 ['3D-модель машины Honda CR-V (упрощена, колёса отдельно)', '«2025 Honda CR-V 1.5 VTEC Turbo CVT», Palma123 JAAT', 'CC BY 4.0', 'https://sketchfab.com/3d-models/2025-honda-cr-v-15-vtec-turbo-cvt-91c6673859444597bf006a0ef8570005'],
 ['3D-модель машины Toyota RAV4 (упрощена, колёса отдельно)', '«2023 Toyota RAV4 GR-S», Nazh Design', 'CC BY 4.0', 'https://sketchfab.com/3d-models/2023-toyota-rav4-gr-s-5d2b87c956a74a1cb9cd53f434e5f1ce'],
 ['3D-модель машины Kia Sportage (упрощена, колёса отдельно)', '«Carro KIA Sportage Xnova360», xnova360', 'CC BY 4.0', 'https://sketchfab.com/3d-models/carro-kia-sportage-xnova360-212016fe1b8b47fda3d0c30e1a22af2f'],
 ['3D-модель машины Audi A5 и колёса фургона Sprinter (упрощены)', 'Project Chrono (data/vehicle/audi)', 'BSD-3-Clause', 'https://github.com/projectchrono/chrono'],
 ['3D-модель фургона Mercedes-Benz Sprinter (упрощена)', 'Cyberbotics, Webots (projects/vehicles/protos/mercedes_benz)', 'Apache 2.0', 'https://github.com/cyberbotics/webots/tree/master/projects/vehicles/protos/mercedes_benz'],
 ['Движения людей (ходьба, бег, сидение, удары и др.)','Quaternius, «Universal Animation Library»','CC0 1.0','https://quaternius.com/packs/universalanimationlibrary.html'],
 ['Лиственные деревья (генератор формы)','Daniel Greenheck, EZ-Tree','MIT','https://github.com/dgreenheck/ez-tree'],['Кора и листва деревьев (Bark001, LeafSet023–025), трава газонов (Grass004)','ambientCG','CC0 1.0','https://ambientcg.com/'],
 ['Цены в магазинах и такси','оценка по средним ценам в Харькове, не официальные данные','—','']]};
function creditsMenu(){const P=CREDITS.photos.map(([w,f,a,l,u])=>`<b>${esc(w)}</b><br><small>${esc(f)} — ${esc(a)}, ${esc(l)}, Wikimedia Commons<br><a href="${u}" target="_blank" rel="noopener">${esc(u.replace('https://',''))}</a></small>`).join('<br>');
 const Dt=CREDITS.data.map(([w,a,l,u])=>`<b>${esc(w)}</b><br><small>${esc(a)}${l&&l!=='—'?', '+esc(l):''}${u?`<br><a href="${u}" target="_blank" rel="noopener">${esc(u.replace('https://',''))}</a>`:''}</small>`).join('<br>');
 openMenu('ИСТОЧНИКИ И АВТОРЫ','<div style="max-height:52vh;overflow:auto;text-align:left">Фото фасадов выпрямлены, обрезаны и перекрашены для игры; изменённые версии распространяются на тех же условиях (CC BY-SA 4.0).<br><br><u>Фото</u><br>'+P+'<br><br><u>Данные</u><br>'+Dt+'</div>',[['Закрыть',null]])}
// миссии доставки — по настоящим адресам
let beam=null;
function startMission(from){if(S.mission){sub('Посылка уже у вас. Везите по жёлтой метке.');return}const pool=LM.map(([n,x,z])=>({n,x,z})).concat(Z.filter(q=>!q.metro&&!q.door&&q.name!==from.name).map(q=>({n:q.name,x:q.x,z:q.z})));
 const d=pool[Math.floor(Math.random()*pool.length)];const dist=Math.hypot(d.x-P.position.x,d.z-P.position.z);if(dist<60)return startMission(from);
 S.mission={n:d.n,x:d.x,z:d.z,pay:Math.round(120+dist*1.3),t:Math.round(60+dist*1.35/3.2)};/* маршрут по улицам ~1,35× прямой; быстрый шаг/лёгкий бег ~3,2 м/с. Раньше создание жёлтого столба стояло в этом же комментарии после «//» — столба не было (найдено 28.12) */missionBeam(S.mission);
 big('ДОСТАВКА');sub(`Посылка из «${from.name}»: ${d.n}. Оплата ${S.mission.pay}₴, время ${S.mission.t} с.`)}
function missionBeam(m){if(beam)scene.remove(beam);beam=mesh(CYL,missionBeam.M||(missionBeam.M=new THREE.MeshBasicMaterial({color:0xf2b705,transparent:true,opacity:.4,depthWrite:false})),m.x,30,m.z,2.5,60,2.5,null,true);window.__mbeam=beam}
function missionTick(dt){const m=S.mission;if(!m)return;m.t-=dt;const tp=inCar?inCar.g.position:P.position;
 if(Math.hypot(m.x-tp.x,m.z-tp.z)<8){S.money+=m.pay;S.delivered++;big('ДОСТАВЛЕНО','#7CFC5A');sub(`+${m.pay}₴. Доставок: ${S.delivered}`);gain('np','Курьер в центре Харькова');end();try{dispatchEvent(new CustomEvent('kh:deliver',{detail:{ok:1}}))}catch(e){}save()}else if(m.t<=0){big('ОПОЗДАЛИ','#ff5050');sub('Посылку вернули на склад.');end();try{dispatchEvent(new CustomEvent('kh:deliver',{detail:{ok:0}}))}catch(e){}}
 function end(){if(beam)scene.remove(beam);beam=null;window.__mbeam=null;S.mission=null}}
// полиция
function ensurePolice(){const n=CARS.filter(c=>c.cop).length;for(let i=n;i<Math.min(4,S.wanted);i++){const tp=inCar?inCar.g.position:P.position;let best=null,bd=1e9;for(const w of ROADG.list)for(const p of w.p){const d=Math.hypot(p[0]-tp.x,p[1]-tp.z);if(d>90&&d<bd){bd=d;best=p}}if(!best)return;const c=car(best[0],best[1],0,0xffffff,'police');c.cop=true}}
function policeTick(dt){const tgt=inCar?inCar.g.position:P.position;let close=false;const blink=Math.floor(performance.now()/180)%2;
 // пеший патруль: при розыске бежит к игроку, если тот в пределах видимости
 for(const p of PEDS){if(!p.cop)continue;if(S.wanted>0&&!(p.down>0)){const dx=tgt.x-p.g.position.x,dz=tgt.z-p.g.position.z,d=Math.hypot(dx,dz)||1;p.chase=d<(p.chase?80:45);if(p.chase){close=true;const v=4.6*dt;let moved=false;for(const a of[0,.7,-.7,1.4,-1.4]){const ang=Math.atan2(dx,dz)+a,nx=p.g.position.x+Math.sin(ang)*v,nz=p.g.position.z+Math.cos(ang)*v;if(!blocked(nx,nz,.3)){p.g.position.x=nx;p.g.position.z=nz;p.g.rotation.y=ang;moved=true;break}}p.g.rotation.x=0;animWalk(p.g,moved?4.6:0,dt);if(d<1.4&&!inCar){busted();return}}}else p.chase=false}
 // патрульная машина, заметившая игрока, включает мигалки и преследует
 let np=0;for(const c of CARS){if(!c.patrol)continue;np++;if(S.wanted>0&&Math.hypot(c.g.position.x-tgt.x,c.g.position.z-tgt.z)<80){c.patrol=false;c.ai=false;c.cop=true}}
 if(!S.wanted&&np<3&&Math.random()<dt*.05)spawnTraffic(1,true);
 if(S.wanted===0){/* погоня скінчилась — поліцейські машини прибираємо (патруль підвезе spawnTraffic), щоб не накопичувались */for(let i=CARS.length-1;i>=0;i--){const c=CARS[i];if(c.cop&&c!==inCar){scene.remove(c.g);CARS.splice(i,1)}}}
 /* «вільні» пішоходи (водій угнаного авто, пасажири таксиста) — через 45 с, коли гравець відійшов, зникають */for(let i=PEDS.length-1;i>=0;i--){const p=PEDS[i];if(!freeGone(p))continue;p.ft=(p.ft||0)+dt;if(p.ft>45&&Math.hypot(p.g.position.x-tgt.x,p.g.position.z-tgt.z)>40){scene.remove(p.g);PEDS.splice(i,1)}}
 for(const c of CARS){if(!c.cop)continue;c.siren[0].visible=!!blink;c.siren[1].visible=!blink;if(S.wanted===0){c.g.visible=false;continue}c.g.visible=true;
  const dx=tgt.x-c.g.position.x,dz=tgt.z-c.g.position.z,d=Math.hypot(dx,dz);let want=Math.atan2(dx,dz);if(c.stuck>0){c.stuck-=dt;want+=c.side*1.2}
  let da=want-c.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));c.g.rotation.y+=Math.max(-2.2*dt,Math.min(2.2*dt,da));c.sp=d>7?Math.min(22,c.sp+16*dt):Math.max(0,c.sp-30*dt);if(!moveCar(c,dt)){c.stuck=1.2;c.side=Math.random()<.5?-1:1;c.sp=-4}
  if(d<60)close=true;if(d<5&&(!inCar||Math.abs(inCar.sp)<3)){busted();return}}
 if(S.wanted>0){S.wantT+=close?0:dt;if(S.wantT>25){S.wanted--;S.wantT=0;if(S.wanted===0)sub('Полиция потеряла след.')}}}
function busted(){big('ЗАДЕРЖАН','#4a8cff');const fine=Math.min(S.money,300*S.wanted);S.money-=fine;sub(`Штраф ${fine}₴.`);S.wanted=0;if(TAXI&&(inCar===TAXI.c||TAXI.phase!=='ride')){try{endTaxi()}catch(e){}}if(inCar){const c=inCar;c.sp=0;c.vx=0;inCar=null;P.visible=true;P.position.set(c.g.position.x+Math.cos(c.g.rotation.y)*2,c.g.position.y,c.g.position.z-Math.sin(c.g.rotation.y)*2)}save()}
// ===== физика машины (по реальным величинам) =====
// разгон легковой ~0–100 км/ч за 12 с, автобус ~25 с; тормоза и повороты ограничены сцеплением (зимой — мокро/слякоть, μ≈0,5);
// поворот — «велосипедная» модель (колёсная база, угол руля до 35°), боковое ускорение не выше μ·g; накат: качение + воздух; уклон дороги из рельефа
const GRIP=WINTER?.58:.85,G9=9.81;
// ===== фізика авто: динамічна «велосипедна» модель з шинами (крива Пейсейки), колом тертя, перерозподілом ваги, двигуном з кривою моменту і 5-ст. коробкою,
// приводом (ВАЗ — задній, Lanos/Таврія/інші — передній), ABS, ручником (блокує задні колеса — занос), аеро- та опором кочення, ухилом; зимою — слизько
const CPAR={vaz:{m:1030,a:1.2,b:1.22,h:.55,Iz:1450,rw:.29,T:116,rpmT:3400,fd:4.1,drv:'r',CdA:.75},lanos:{m:1090,a:1.05,b:1.47,h:.55,Iz:1550,rw:.29,T:130,rpmT:3400,fd:3.94,drv:'f',CdA:.68},
 tavria:{m:790,a:.98,b:1.34,h:.52,Iz:1050,rw:.27,T:94,rpmT:3500,fd:3.87,drv:'f',CdA:.66},sedan:{m:1400,a:1.25,b:1.45,h:.55,Iz:2300,rw:.31,T:190,rpmT:4000,fd:3.7,drv:'f',CdA:.65},
 tesla:{m:1760,a:1.42,b:1.46,h:.5,Iz:2700,rw:.35,T:340,rpmT:3800,fd:3.3,drv:'r',CdA:.53,ev:{T:420,R:9.04,Pw:208000,max:16000,regen:1700}},/* Tesla Model 3 RWD: 1760 кг, база 2,94 м, низький центр ваги; електромотор 208 кВт, 420 Н·м, один редуктор 9,04 — без передач */
 police:{m:1450,a:1.25,b:1.45,h:.55,Iz:2400,rw:.31,T:240,rpmT:4200,fd:3.6,drv:'r',CdA:.68},bus:{m:11000,a:2.6,b:3.2,h:1.1,Iz:60000,rw:.5,T:1050,rpmT:1600,fd:5.2,drv:'r',CdA:6.5,bus:1},bus12:{m:16500,a:3.35,b:2.85,h:1.15,Iz:150000,rw:.5,T:1150,rpmT:1600,fd:5.6,drv:'r',CdA:7.2,bus:1},troll:{m:17000,a:3.35,b:2.85,h:1.15,Iz:155000,rw:.5,T:1500,rpmT:1600,fd:5.6,drv:'r',CdA:7.2,bus:1}};
const GEARS=[3.67,2.1,1.36,1.0,.82],GEARS_BUS=[6.0,3.4,2.0,1.36,1.0];
function engT(P,rpm){const x=rpm/P.rpmT;return P.T*Math.max(.35,1-.45*(x-1)*(x-1))*(rpm>6400?0:1)}
function carPhys(c,fwd,str,dt){const P=CPAR[c.kind]||CPAR.vaz,G=P.bus?GEARS_BUS:GEARS,L=P.a+P.b,g=G9;
 if(c.vx==null){c.vx=c.sp||0;c.vy=0;c.r=0;c.gear=1;c.ax=0;c.ay=0}
 const surf=GRIP*(roadDist(c.g.position.x,c.g.position.z)<0?1:.85);// на тротуарі/снігу зчеплення гірше
 c.steer=c.steer||0;/* плавне кермо: на швидкості менший кут, поворот керма повільніший, повернення до центру — швидше */const dmax=Math.min((P.bus?.6:.62)/(1+c.vx*c.vx/170),/* кут не більший, ніж тримають шини (бічне ≈ μ·g) — повний руль на швидкості не зриває в занос */Math.atan(1.05*surf*g*L/Math.max(1,c.vx*c.vx))),want=-str*dmax;const toC=Math.abs(want)<Math.abs(c.steer)||want*c.steer<0;const sr=(toC?3.4:1.9)/(1+Math.abs(c.vx)/25);c.steer+=Math.max(-sr*dt,Math.min(sr*dt,want-c.steer));
 /* педалі не «цифрові»: газ і гальмо натискаються плавно (~0,4 с) */c.pin=c.pin||0;{const r2=Math.abs(fwd)>Math.abs(c.pin)&&fwd*c.pin>=0?2.6:5;c.pin+=Math.max(-r2*dt,Math.min(r2*dt,fwd-c.pin));fwd=c.pin}
 const n=Math.max(1,Math.ceil(dt/.006)),h=dt/n,hb=!!K.Space;
 for(let it=0;it<n;it++){let vx=c.vx,vy=c.vy,r=c.r;const av=Math.abs(vx),d=c.steer;
  // керування: газ / гальмо / задній хід
  let thr=0,brk=0,rev=false;if(fwd>0){if(vx<-.4)brk=fwd;else thr=fwd}else if(fwd<0){if(vx>.4)brk=-fwd;else{thr=-fwd;rev=true}}
  // двигун і коробка (автомат: вгору ~5200 об/хв, вниз ~1900)
  let Fdrive;if(P.ev){/* електромобіль: передач немає, повний момент з місця, далі — стеля потужності (F=P/v); без газу — рекуперація */const E=P.ev,rpm=av/P.rw*E.R*9.549;c.gear=1;c.rpm=rpm;
   Fdrive=rpm>E.max?0:thr*Math.min(E.T*E.R*.97/P.rw,E.Pw*.95/Math.max(av,.5))*(rev?-1:1);if(rev&&vx<-6)Fdrive=0;if(!thr&&av>1)Fdrive-=Math.sign(vx)*E.regen*Math.min(1,av/5)}
  else{const gr=rev?3.5:G[c.gear-1];let rpm=Math.max(800,av/P.rw*gr*P.fd*9.549);
  if(!rev){if(rpm>(P.bus?2300:5200)&&c.gear<5){c.gear++}else if(rpm<(P.bus?1000:1900)&&c.gear>1){c.gear--}}else c.gear=1;
  rpm=Math.max(800,av/P.rw*(rev?3.5:G[c.gear-1])*P.fd*9.549);c.rpm=rpm;
  Fdrive=thr*engT(P,rpm)*(rev?3.5:G[c.gear-1])*P.fd*.86/P.rw*(rev?-1:1);if(rev&&vx<-6)Fdrive=0;
  if(!thr&&av>1)Fdrive-=Math.sign(vx)*(P.bus?2500:220)*(rpm/3000)}// гальмування двигуном
  // вертикальні навантаження з перерозподілом ваги
  const Fzf=Math.max(.2*P.m*g,P.m*g*P.b/L-P.m*c.ax*P.h/L),Fzr=Math.max(.2*P.m*g,P.m*g*P.a/L+P.m*c.ax*P.h/L);const mu=surf;
  // гальма з ABS (не більше за зчеплення), 65/35
  const Fb=brk*mu*P.m*g*.95,sv=Math.sign(vx)||0;let Fxf=-sv*Fb*.65,Fxr=-sv*Fb*.35;if(P.drv==='f')Fxf+=Fdrive;else Fxr+=Fdrive;
  let rearMu=mu;if(hb&&av>.5){Fxr=-sv*mu*Fzr*.85;rearMu=mu*.42}
  // кути відведення та бічні сили (спрощена формула Пейсейки)
  let Fyf=0,Fyr=0;if(av>.6){const af=Math.atan2(vy+P.a*r,av)-d*sv,ar=Math.atan2(vy-P.b*r,av);const pj=(al,Fz,m2)=>-m2*Fz*Math.sin(1.45*Math.atan(9*al-.95*(9*al-Math.atan(9*al))));Fyf=pj(af,Fzf,mu);Fyr=pj(ar,Fzr,rearMu)}
  // коло тертя на кожній осі
  const cf=Math.hypot(Fxf,Fyf)/(mu*Fzf),cr=Math.hypot(Fxr,Fyr)/(rearMu*Fzr+1e-6);if(cf>1){Fxf/=cf;Fyf/=cf}if(cr>1){Fxr/=cr;Fyr/=cr}
  const cd=Math.cos(d),sd=Math.sin(d);let Fx=Fxr+Fxf*cd-Fyf*sd,Fy=Fyr+Fyf*cd+Fxf*sd;
  Fx-=.5*1.2*P.CdA*vx*av+(av>.05?sv*.015*P.m*g:0);
  {const fx=Math.sin(c.g.rotation.y),fz=Math.cos(c.g.rotation.y),hl=L/2;Fx-=P.m*g*(TH(c.g.position.x+fx*hl,c.g.position.z+fz*hl)-TH(c.g.position.x-fx*hl,c.g.position.z-fz*hl))/L}// ухил
  const ax=Fx/P.m+vy*r,ay=Fy/P.m-vx*r,rd=(P.a*(Fyf*cd+Fxf*sd)-P.b*Fyr)/P.Iz;
  vx+=ax*h;vy+=ay*h;r+=rd*h;
  /* система стабілізації (ESP): без ручника не дає машину крутити сильніше, ніж задає кермо, і гасить бічне ковзання */if(!hb&&av>2){const rk=vx/L*Math.tan(d);const ex=r-rk;r-=ex*Math.min(1,(Math.abs(r)>Math.abs(rk)||r*rk<0?5:2)*h);vy*=1-Math.min(1,3*h)}
  if(av<2.2){const k=Math.max(0,1-av/2.2);const rk=vx/L*Math.tan(d);r=r*(1-k)+rk*k;vy*=1-k*.9}// на малій швидкості — кінематика (без чисельних «тремтінь»)
  if(!thr&&brk&&Math.abs(vx)<.35){vx=0;vy*=.5;r*=.5}if(!thr&&!brk&&Math.abs(vx)<.15&&Math.abs(vy)<.15){vx=0;vy=0;r=0}
  c.vx=vx;c.vy=vy;c.r=r;c.ax=c.ax*.9+(Fx/P.m)*.1;c.ay=c.ay*.9+(Fy/P.m)*.1;c.g.rotation.y+=r*h}
 c.sp=c.vx;c.slip=Math.abs(c.vy)>1.2&&Math.abs(c.vx)>4;
 // крен і «клювок» кузова
 c.roll=(c.roll||0)+(Math.max(-.07,Math.min(.07,c.ay*.011))-(c.roll||0))*Math.min(1,dt*6);c.pitchD=(c.pitchD||0)+(Math.max(-.05,Math.min(.05,-c.ax*.006))-(c.pitchD||0))*Math.min(1,dt*6);
 if(c===inCar){const el=$('spd');if(el){el.style.display='block';el.textContent=Math.round(Math.abs(c.vx)*3.6)+' км/ч · '+(c.vx<-.3?'R':P.ev?'D':c.gear)+(c.slip?' · занос':'')}}}
/* зіткнення без «м'ячика»: швидкість у бік перешкоди гаситься (майже без відскоку), уздовж — машина ковзає з тертям; удар у машину — передаємо їй поштовх */
function obsNormal(o,x,z,fx,fz){if(o&&o.p){let bd=1e9,nx=0,nz=0;for(let i=0,j=o.p.length-1;i<o.p.length;j=i++){const[d,px,pz]=segD(x,z,o.p[j][0],o.p[j][1],o.p[i][0],o.p[i][1]);if(d<bd){bd=d;nx=x-px;nz=z-pz}}const L=Math.hypot(nx,nz);if(L>1e-3){/* центр усередині полігону — нормаль назовні */const inside=pip(x,z,o.p);return inside?[-nx/L,-nz/L]:[nx/L,nz/L]}}const L=Math.hypot(fx,fz)||1;return[-fx/L,-fz/L]}
function carHit(c,n,dt,hard,other){const th=c.g.rotation.y,fx=Math.sin(th),fz=Math.cos(th),rx=Math.cos(th),rz=-Math.sin(th);const vy=c===inCar?(c.vy||0):0;let vx_=fx*c.sp+rx*vy,vz_=fz*c.sp+rz*vy;const vn=vx_*n[0]+vz_*n[1];
 if(vn<0){const e=.08;vx_-=(1+e)*vn*n[0];vz_-=(1+e)*vn*n[1];/* тертя об перешкоду: чим лобовіше, тим сильніше гальмує */const tl=Math.hypot(vx_,vz_),k=Math.max(0,1-(-vn)*.06-(hard?.15:.03));vx_*=k;vz_*=k}
 const imp=Math.max(0,-vn);c.sp=vx_*fx+vz_*fz;if(c===inCar){c.vy=vx_*rx+vz_*rz;c.r=(c.r||0)*.5}if(c.vx!=null)c.vx=c.sp;
 /* легкий виштовх із перешкоди, щоб не залипати */c.g.position.x+=n[0]*.04;c.g.position.z+=n[1]*.04;
 if(c===inCar&&imp>2.5)CAMSH=Math.min(.6,imp*.03);/* звук удару й пошкодження — подія аварії (07d carCrash → 'kh:crash'), без надпису */if(typeof carCrash==='function')carCrash(c,n,imp,hard,other);return imp}
let CAMSH=0;
function moveCar(c,dt){if(c===inCar&&c.drv&&c.drv.visible)c.drv.visible=false;const th=c.g.rotation.y,vy=c===inCar?(c.vy||0):0;const fx=Math.sin(th)*c.sp+Math.cos(th)*vy,fz=Math.cos(th)*c.sp-Math.sin(th)*vy;const nx=c.g.position.x+fx*dt,nz=c.g.position.z+fz*dt;
 const ob=blocked(nx,nz,c.W/2+.3);if(ob){if(c!==inCar&&c.ai){c.sp*=-.3;return false}const n=obsNormal(ob,c.g.position.x,c.g.position.z,fx,fz);carHit(c,n,dt,true);/* ковзаємо вздовж, якщо є куди */const th2=c.g.rotation.y,vy2=c.vy||0;const sx=c.g.position.x+(Math.sin(th2)*c.sp+Math.cos(th2)*vy2)*dt,sz=c.g.position.z+(Math.cos(th2)*c.sp-Math.sin(th2)*vy2)*dt;if(!blocked(sx,sz,c.W/2+.3)){c.g.position.x=sx;c.g.position.z=sz}return false}
 for(const o of CARS){if(o===c||!o.g.visible||Math.abs(o.g.position.x-nx)>14||Math.abs(o.g.position.z-nz)>14)continue;/* перетин прямокутників кузовів (див. pnOBB у 07c), а не круг: поряд із трамваєм чи автобусом у сусідній смузі машина їде далі */const hit=pnOBB(nx,nz,c.g.rotation.y,c.L||4.2,c.W||1.8,o);if(!hit)continue;/* уже зчепилися і рух зменшує перекриття — відпускаємо, щоб не застрягти */{const now=pnOBB(c.g.position.x,c.g.position.z,c.g.rotation.y,c.L||4.2,c.W||1.8,o);if(now&&hit.d<now.d-1e-4)continue}if(c!==inCar&&c.ai){/* машина трафіку врізалась у машину (трафік чи гравця): та сама подія аварії — вм'ятини й звук на обох */const v=Math.abs(c.sp-(o.sp||0)*Math.cos((o.g.rotation.y||0)-th));if(v>4&&typeof carCrash==='function'){carCrash(c,hit.n,v,false,o);carCrash(o,[-hit.n[0],-hit.n[1]],v*.8,false,c)}c.sp*=-.3;return false}
  const n=hit.n;const imp=carHit(c,n,dt,false,o);if(typeof carCrash==='function')carCrash(o,[-n[0],-n[1]],imp*.8,false,c);/* поштовх іншій машині */if(o.ai&&!o.cop&&!o.kv&&imp>1.2){pnCarKick(o,n[0],n[1],imp,c.g.position.x,c.g.position.z)}else if(!o.cop){o.sp=Math.max(0,(o.sp||0)*.4);const bx=-n[0]*Math.min(.6,imp*.05),bz=-n[1]*Math.min(.6,imp*.05);if(!blocked(o.g.position.x+bx,o.g.position.z+bz,(o.W||1.8)/2+.2)){o.g.position.x+=bx;o.g.position.z+=bz}}return false}
 c.g.position.x=nx;c.g.position.z=nz;if(c===inCar)pnDodgeCar(c,nx,nz);if(Math.abs(c.sp)>1.5){/* людина перед капотом або позаду (задній хід): удар за швидкістю */const fx0=Math.sin(c.g.rotation.y),fz0=Math.cos(c.g.rotation.y),sg=c.sp>0?1:-1,hl=(c.L||4.2)/2+.3,hw=(c.W||1.8)/2+.3;for(const p of PEDS){if(p.down>0||p.inb>0||!p.g.visible)continue;const dx=p.g.position.x-nx,dz=p.g.position.z-nz;if(Math.abs(dx)>5||Math.abs(dz)>5)continue;const al=(dx*fx0+dz*fz0)*sg,lt=dx*fz0-dz*fx0;if(al>0&&al<hl&&Math.abs(lt)<hw)pedHit(p,c,Math.abs(c.sp),fx0*sg,fz0*sg)}}return true}

// ================= КАРТА =================
const mini=$('mini').getContext('2d');let BMP=null;
function bakeMap(){const X0=BX1-10,Z0=BZ1-10,WW=BX2-BX1+20,HH=BZ2-BZ1+20;/* iOS Safari: полотно не більше ~16,7 Мпікс — інакше порожнє або виняток */const s=Math.min(2.2,Math.sqrt((MOB?9e6:15e6)/(WW*HH)));const c=document.createElement('canvas');c.width=Math.ceil(WW*s);c.height=Math.ceil(HH*s);const g=c.getContext('2d');g.scale(s,s);g.translate(-X0,-Z0);g.fillStyle='#e4e7ea';g.fillRect(X0,Z0,WW,HH);
 const path=p=>{g.beginPath();p.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z))};const poly=(p,f,h)=>{path(p);g.closePath();for(const q of h||[]){q.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));g.closePath()}g.fillStyle=f;g.fill('evenodd')};
 /* вода — після парків і площ: інакше ставок чи фонтан у сквері зафарбовано зеленим (owl 26.12, тест water_bodies) */for(const a of [...D.areas.filter(a=>a.t!=='water'),...D.areas.filter(a=>a.t==='water')]){const col={park:'#c3dcb6',grass:'#b8d6a8',wood:'#9fc893',plaza:'#d3d6da',square:'#cfd2d6',sett:'#c9ccd1',water:'#8fc4e4',parking:'#c9cdd1',pitch:'#acd0a6',flower:'#d6c6e0',monument:'#a9a9a9'}[a.t];if(col)poly(a.p,col,a.hl)}
 /* русло Лопані: OSM-полігон води обривається на z≈1233, далі вода добудована між набережними (03 rvExtend) — на мапі теж вода до краю (owl 23.12 «Русло почему-то закончилось») */if(typeof RVS!=='undefined')for(const r of RVS)poly(r.p,'#8fc4e4');
 g.lineCap='round';g.lineJoin='round';for(const p of D.paths){g.strokeStyle='#f6f3ea';g.lineWidth=p.t==='pedestrian'?6:2.4;path(p.p);g.stroke()}
 const RW=r=>Math.max(6,r.w*1.15);for(const r of D.roads){g.strokeStyle='#9aa1a8';g.lineWidth=RW(r)+2.5;path(r.p);g.stroke()}
 for(const r of D.roads){g.strokeStyle=r.t==='primary'||r.t==='secondary'?'#fff3c4':'#ffffff';g.lineWidth=RW(r);path(r.p);g.stroke()}
 for(const r of D.rails){g.strokeStyle='rgba(90,90,100,.6)';g.lineWidth=1.2;g.setLineDash([3,3]);path(r);g.stroke();g.setLineDash([])}
 for(const o of POLYS){if(o.tree||o.name==='car'||o.name==='stop'||o.name==='fountain'||o.bowl/* чаші фонтанів — вода, не сіра пляма (тест water_bodies, 29.12) */)continue;poly(o.p,'#bfae94')}g.strokeStyle='#8f7c63';g.lineWidth=.7;for(const o of POLYS){if(o.tree||o.name==='car'||o.name==='stop'||o.name==='fountain'||o.bowl)continue;path(o.p);g.closePath();g.stroke()}
 /* ставки й фонтани — ще раз поверх доріжок і колізій (чаша, каскад, бортики фонтанів давали коричневу пляму замість води; тест water_bodies, 26.12). Річки (rv) — ні: по них мости */
 for(const a of D.areas)if(a.t==='water'&&!a.rv)poly(a.p,'#8fc4e4',a.hl);for(const p of D.mapWater||[])poly(p,'#8fc4e4');
 BMP={c,s,X0,Z0,WW,HH}}
window.__bmp=()=>{if(!BMP)bakeMap();return BMP};/* для автотесту river_map */
/* ---------- міні-карта в метро: схема Харківського метрополітену (owl 29.12: «когда находишься в метро, открываться мини-карта и там карта харьковского метро и указание на какой сейчас станции персонаж»).
   Три лінії з усіма 30 станціями (назви — станом на 2024 р.), пересадки, де герой: на станції — червоне кільце, у поїзді — точка між станціями ---------- */
const MSCH=(()=>{const L=(pts,n)=>{/* n станцій рівномірно по ламаній */const seg=[];let tot=0;for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);tot+=d}
  const out=[];for(let k=0;k<n;k++){let t=tot*k/(n-1),i=0;while(i<seg.length-1&&t>seg[i]){t-=seg[i];i++}const u=Math.min(1,t/seg[i]);out.push([pts[i][0]+(pts[i+1][0]-pts[i][0])*u,pts[i][1]+(pts[i+1][1]-pts[i][1])*u])}return out};
 const R={c:'#d3262e',n:['Холодна гора','Вокзальна','Центральний ринок','Майдан Конституції','Левада','Спортивна','Заводська','Турбоатом','Палац Спорту','Армійська','Імені О. С. Масельського','Тракторний завод','Індустріальна']},
  B={c:'#1565c0',n:['Історичний музей','Університет','Ярослава Мудрого','Київська','Академіка Барабашова','Академіка Павлова','Студентська','Салтівська']},
  G={c:'#2e7d32',n:['Метробудівників','Захисників України','Архітектора Бекетова','Держпром','Наукова','Ботанічний сад','23 Серпня','Олексіївська','Перемога']};
 R.p=L([[50,168],[140,190],[188,232],[318,300]],13);B.p=[[152,176],[164,140],[190,121],[214,108],[238,96],[260,86],[280,78],[298,72]];G.p=[[206,250],[194,212],[178,168],[176,134],[173,108],[169,85],[165,63],[161,43],[157,25]];
 const P={};for(const l of[R,B,G])l.n.forEach((n,i)=>P[n]={x:l.p[i][0],y:l.p[i][1],c:l.c});return{L:[R,B,G],P,X:[['Майдан Конституції','Історичний музей'],['Університет','Держпром'],['Спортивна','Метробудівників']]}})();
function metMiniPos(){if(!MET.on||!MET.st||MET.st==='pod')return null;const a=MSCH.P[MET.st];if(!a)return null;if(MET.ride&&MET.nx&&MSCH.P[MET.nx]){const b=MSCH.P[MET.nx],u=Math.min(1,Math.max(0,(MET.rideT||0)/(typeof MRIDE!=='undefined'?MRIDE:20)));return{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,ride:1,to:MET.nx}}return{x:a.x,y:a.y}}
function metMiniDraw(){const g=mini,c=190;g.save();g.clearRect(0,0,380,380);g.beginPath();g.arc(c,c,c,0,7);g.clip();g.fillStyle='#f6f6f3';g.fillRect(0,0,380,380);
 g.lineCap='round';g.lineJoin='round';for(const[a,b]of MSCH.X){const p=MSCH.P[a],q=MSCH.P[b];g.strokeStyle='#9aa0a6';g.lineWidth=13;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke();g.strokeStyle='#fff';g.lineWidth=7;g.stroke()}
 for(const l of MSCH.L){g.strokeStyle=l.c;g.lineWidth=9;g.beginPath();l.p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()}
 for(const l of MSCH.L)for(const q of l.p){g.fillStyle='#fff';g.strokeStyle=l.c;g.lineWidth=3.5;g.beginPath();g.arc(q[0],q[1],5.5,0,7);g.fill();g.stroke()}
 /* підписи кінцевих і станцій гри дрібно */g.font='600 13px Arial';g.fillStyle='#3a4048';g.textBaseline='middle';const lab=(n,dx,dy,al)=>{const q=MSCH.P[n];g.textAlign=al||'left';g.lineWidth=4;g.strokeStyle='rgba(246,246,243,.95)';g.strokeText(n,q.x+dx,q.y+dy);g.fillText(n,q.x+dx,q.y+dy)};
 lab('Холодна гора',-4,-16,'left');lab('Салтівська',-10,0,'right');lab('Перемога',10,0);lab('Індустріальна',4,-17,'right');
 const m=metMiniPos(),now=performance.now()/1000;if(m){const pulse=8+3*Math.sin(now*4);g.fillStyle='#d3262e';g.strokeStyle='#fff';g.lineWidth=3;if(m.ride){g.beginPath();g.arc(m.x,m.y,9,0,7);g.fill();g.stroke()}else{g.beginPath();g.arc(m.x,m.y,pulse+4,0,7);g.strokeStyle='#d3262e';g.lineWidth=4;g.stroke();g.beginPath();g.arc(m.x,m.y,7,0,7);g.fill()}
  const txt=m.ride?'→ '+m.to:MET.st;g.font='bold 17px Arial';g.textAlign='center';const w=g.measureText(txt).width+20,bx=c,by=c+150;g.fillStyle='rgba(20,24,30,.86)';g.beginPath();if(g.roundRect)g.roundRect(bx-w/2,by-15,w,30,15);else g.rect(bx-w/2,by-15,w,30);g.fill();g.fillStyle='#fff';g.fillText(txt,bx,by+1)}
 /* знак метро */g.fillStyle='#d3262e';g.font='900 28px Arial';g.textAlign='center';g.fillText('М',72,292);g.restore()}
window.__msch={MSCH,metMiniPos,bigMode:()=>BMM,bigCheck:()=>bigMetroCheck()};
function drawMini(tp){if(typeof MET!=='undefined'&&MET.on&&MET.st&&MET.st!=='pod'){metMiniDraw();return}const g=mini,s=1.35,c=190;g.save();g.clearRect(0,0,380,380);g.beginPath();g.arc(c,c,c,0,7);g.clip();g.fillStyle='#e8ecef';g.fillRect(0,0,380,380);
 g.translate(c,c);g.rotate(camYaw+Math.PI);g.scale(s,s);g.translate(-tp.x,-tp.z);if(BMP)g.drawImage(BMP.c,BMP.X0,BMP.Z0,BMP.WW,BMP.HH);
 Z.forEach(q=>{if(q.metro){g.fillStyle='#d3262e';g.fillRect(q.x-4,q.z-4,8,8)}});if(KWst){for(const sh of KW.SHELTERS){if(!sh.inMap)continue;const p=kwXZ(sh.lat,sh.lng);g.fillStyle='#1f6fd1';g.beginPath();g.arc(p.x,p.z,7,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}for(const l of KW.LANDMARKS){if(!l.inMap)continue;const p=kwXZ(l.lat,l.lng);g.save();g.translate(p.x,p.z);g.rotate(Math.PI/4);g.fillStyle='#f29a05';g.fillRect(-5,-5,10,10);g.restore()}}
 navDraw(g,null,9);if(S.mission){g.fillStyle='#f2b705';g.beginPath();g.arc(S.mission.x,S.mission.z,9,0,7);g.fill()}if(S.wp){g.fillStyle='#c13cff';g.beginPath();g.arc(S.wp.x,S.wp.z,9,0,7);g.fill()}if(S.home){g.fillStyle='#38c172';g.fillRect(S.home.x-7,S.home.z-5,14,12);g.beginPath();g.moveTo(S.home.x-10,S.home.z-5);g.lineTo(S.home.x,S.home.z-14);g.lineTo(S.home.x+10,S.home.z-5);g.fill()}
 CARS.forEach(k=>{if(k.cop&&S.wanted){g.fillStyle='#2a6cff';g.fillRect(k.g.position.x-4,k.g.position.z-4,8,8)}});if(TAXI&&!inCar){const q=TAXI.c.g.position;g.fillStyle='#f2c200';g.strokeStyle='#222';g.lineWidth=1.5;g.fillRect(q.x-5,q.z-3.5,10,7);g.strokeRect(q.x-5,q.z-3.5,10,7)}g.restore();
 [[S.mission,'#f2b705'],[S.wp,'#c13cff']].forEach(([t,cl])=>{if(!t)return;const dx=t.x-tp.x,dz=t.z-tp.z;if(Math.hypot(dx,dz)*s<c-14)return;const a=Math.atan2(dz,dx)+camYaw+Math.PI;g.save();g.translate(c+Math.cos(a)*(c-16),c+Math.sin(a)*(c-16));g.rotate(a);g.fillStyle=cl;g.beginPath();g.moveTo(12,0);g.lineTo(-8,-9);g.lineTo(-8,9);g.fill();g.restore()});
 {const ry=inCar?inCar.g.rotation.y:P.rotation.y,th=camYaw+Math.PI,dx=Math.sin(ry),dz=Math.cos(ry),sx=Math.cos(th)*dx-Math.sin(th)*dz,sy=Math.sin(th)*dx+Math.cos(th)*dz;g.save();g.translate(c,c);g.rotate(Math.atan2(sx,-sy));// стрелка — куда смотрит персонаж/машина
 g.fillStyle='#d3262e';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(0,-16);g.lineTo(-10,11);g.lineTo(0,6);g.lineTo(10,11);g.closePath();g.stroke();g.fill();g.restore()}{const a=camYaw+Math.PI;const nx=c+Math.sin(-a)*(c-22)*-1,ny=c-Math.cos(a)*(c-22);g.save();g.translate(c,c);g.rotate(a);g.translate(0,-(c-22));g.rotate(-a);g.fillStyle='#111';g.beginPath();g.arc(0,0,15,0,7);g.fill();g.fillStyle='#fff';g.font='900 18px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('N',0,1);g.restore()}}
const BMc=$('bigmap');let bmT=null;const mapOpen=()=>$('mapov').style.display==='flex';
/* у метро велика карта — схема Харківського метро з усіма станціями й героєм (owl 29.12: «должна появляться карта метро, а не карта города»); кнопка «Карта города» перемикає на карту центру. mode 'city' — завжди карта центру (паперова карта з сумки) */
let BMM=false;const BMS={X0:20,Z0:0,WW:340,HH:320};const metOnSt=()=>typeof MET!=='undefined'&&MET.on&&MET.st&&MET.st!=='pod';
function openMap(mode){if(document.pointerLockElement)document.exitPointerLock();for(const k in K)K[k]=0;$('mapov').style.display='flex';BMM=mode!=='city'&&metOnSt();
 $('mapTtl').textContent=BMM?'СХЕМА МЕТРО':'КАРТА ЦЕНТРА';/* підказка — лише те, чого не видно: як поставити мітку. Тягнути, масштаб і «Закрыть» очевидні (30.12, deslop-ui) */$('mapHint').textContent=BMM?'':TOUCHDEV?'Коснитесь карты, чтобы поставить метку GPS':'Нажмите на карту, чтобы поставить метку GPS';
 $('mapSw').style.display=metOnSt()?'':'none';$('mapSw').textContent=BMM?'Карта города':'Схема метро';$('wpClear').style.display=BMM?'none':'';$('wpClear').style.marginLeft=metOnSt()?'0':'auto';
 if(BMM){BV.z=1;BV.px=0;BV.pz=0}else{const tp=mapTP(inCar?inCar.g.position:P.position);BV.z=2.5;BV.px=tp.x-(BMP.X0+BMP.WW/2);BV.pz=tp.z-(BMP.Z0+BMP.HH/2)}drawBig()}
/* велика схема метро: лінії, пересадки, усі 30 станцій з назвами, герой — червоне кільце на своїй станції (у поїзді — точка між станціями) */
/* автотест metro_minimap: у метро велика карта — схема метро з героєм у точці своєї станції; паперова карта з сумки — карта центру */
function bigMetroCheck(){const why=[];openMap();if(!BMM)why.push('у метро відкрилась карта центру, а не схема метро');else{const m=metMiniPos(),dpr=BMc.width/BMc.getBoundingClientRect().width;if(!m)why.push('нема станції героя на схемі');else{const d=BMc.getContext('2d').getImageData(Math.round((bmT.ox+m.x*bmT.k)*dpr),Math.round((bmT.oz+m.y*bmT.k)*dpr),1,1).data;if(!(d[0]>180&&d[1]<80&&d[2]<80))why.push('на схемі метро в точці станції нема мітки героя')}
  if($('mapTtl').textContent!=='СХЕМА МЕТРО')why.push('заголовок карти не «СХЕМА МЕТРО»')}closeMap();openMap('city');if(BMM)why.push('кнопка «Карта города» не перемикає на карту центру');closeMap();return why.join('; ')}
function drawMetroBig(g,r,P2){g.fillStyle='#f6f6f3';g.fillRect(0,0,r.width,r.height);const k=bmT.k;g.lineCap='round';g.lineJoin='round';
 for(const[a,b]of MSCH.X){const p=MSCH.P[a],q=MSCH.P[b];const[x1,y1]=P2(p.x,p.y),[x2,y2]=P2(q.x,q.y);g.strokeStyle='#9aa0a6';g.lineWidth=5*k;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.strokeStyle='#fff';g.lineWidth=2.6*k;g.stroke()}
 for(const l of MSCH.L){g.strokeStyle=l.c;g.lineWidth=3.6*k;g.beginPath();l.p.forEach((q,i)=>{const[x,y]=P2(q[0],q[1]);i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}
 for(const l of MSCH.L)for(const q of l.p){const[x,y]=P2(q[0],q[1]);g.fillStyle='#fff';g.strokeStyle=l.c;g.lineWidth=1.4*k;g.beginPath();g.arc(x,y,2.3*k,0,7);g.fill();g.stroke()}
 const boxes=[];const free=(x,y,w,h)=>{for(const b of boxes)if(x<b[0]+b[2]&&x+w>b[0]&&y<b[1]+b[3]&&y+h>b[1])return false;boxes.push([x,y,w,h]);return true};
 for(const l of MSCH.L)for(const q of l.p){const[x,y]=P2(q[0],q[1]);boxes.push([x-2.6*k,y-2.6*k,5.2*k,5.2*k])}
 const fs=Math.max(10,Math.min(18,4.3*k));g.font=`600 ${fs}px system-ui,Arial`;g.textBaseline='middle';
 for(const l of MSCH.L)l.n.forEach((n,i)=>{const[x,y]=P2(l.p[i][0],l.p[i][1]),w=g.measureText(n).width,d=3.4*k;const C=[[x+d,y,'left'],[x-d,y,'right'],[x,y-d-fs/2,'center'],[x,y+d+fs/2,'center'],[x+d,y-fs*.8,'left'],[x-d,y+fs*.8,'right'],[x+d,y+fs*.8,'left'],[x-d,y-fs*.8,'right']];
  for(const[tx,ty,al]of C){const bx=al==='left'?tx:al==='right'?tx-w:tx-w/2;if(!free(bx-1,ty-fs/2-1,w+2,fs+2))continue;g.textAlign=al;g.lineWidth=4;g.strokeStyle='rgba(246,246,243,.95)';g.strokeText(n,tx,ty);g.fillStyle=METIN.includes(n)?'#111':'#3a4048';g.fillText(n,tx,ty);break}});
 const m=metMiniPos();if(m){const[x,y]=P2(m.x,m.y);g.fillStyle='#d3262e';g.strokeStyle='#fff';g.lineWidth=3;if(m.ride){g.beginPath();g.arc(x,y,3.6*k,0,7);g.fill();g.stroke()}else{g.beginPath();g.arc(x,y,4.6*k,0,7);g.strokeStyle='#d3262e';g.lineWidth=1.6*k;g.stroke();g.beginPath();g.arc(x,y,2.6*k,0,7);g.fill()}
  const txt=m.ride?'Едем: → '+m.to:'Вы здесь: '+MET.st;g.font='bold 17px system-ui,Arial';g.textAlign='center';const w=g.measureText(txt).width+24,bx=r.width/2,by=r.height-28;g.fillStyle='rgba(20,24,30,.86)';g.beginPath();if(g.roundRect)g.roundRect(bx-w/2,by-16,w,32,16);else g.rect(bx-w/2,by-16,w,32);g.fill();g.fillStyle='#fff';g.fillText(txt,bx,by+1)}
 const lg=[['Холодногорско-заводская','#d3262e'],['Салтовская','#1565c0'],['Алексеевская','#2e7d32']];g.font='600 13px system-ui,Arial';g.textAlign='left';lg.forEach(([n,c],i)=>{g.fillStyle=c;g.fillRect(14,14+i*22,26,7);g.fillStyle='#2b3440';g.fillText(n,46,18+i*22)});
 g.fillStyle='#d3262e';g.font='900 34px Arial';g.textAlign='right';g.fillText('М',r.width-16,36)}
function closeMap(){$('mapov').style.display='none'}
let BV={z:1,px:0,pz:0};
/* велика карта: розмір полотна міняємо лише коли змінився (інакше щоразу перевиділяється буфер), перетягування малюємо раз на кадр */
function bmCalc(){const r=BMc.getBoundingClientRect(),B=BMM?BMS:BMP;const k0=Math.min(r.width/B.WW,r.height/B.HH)*.98;const k=k0*BV.z;const cxw=B.X0+B.WW/2+BV.px,czw=B.Z0+B.HH/2+BV.pz;bmT={k,ox:r.width/2-cxw*k,oz:r.height/2-czw*k};return r}
let bmRaf=0;function reqBig(){if(!bmRaf)bmRaf=requestAnimationFrame(()=>{bmRaf=0;drawBig()})}
function drawBig(){const r=bmCalc(),dpr=Math.min(2,devicePixelRatio||1);const cw=Math.round(r.width*dpr),ch=Math.round(r.height*dpr);if(BMc.width!==cw||BMc.height!==ch){BMc.width=cw;BMc.height=ch};const k=bmT.k;const g=BMc.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
 if(BMM){drawMetroBig(g,r,(x,z)=>[bmT.ox+x*k,bmT.oz+z*k]);return}
 g.fillStyle='#0b121b';g.fillRect(0,0,r.width,r.height);g.save();g.translate(bmT.ox,bmT.oz);g.scale(k,k);g.drawImage(BMP.c,BMP.X0,BMP.Z0,BMP.WW,BMP.HH);g.restore();const P2=(x,z)=>[bmT.ox+x*k,bmT.oz+z*k];
 const boxes=[];const free=(x,y,w,h)=>{if(x<0||y<0||x+w>r.width||y+h>r.height)return false;for(const b of boxes)if(x<b[0]+b[2]&&x+w>b[0]&&y<b[1]+b[3]&&y+h>b[1])return false;boxes.push([x,y,w,h]);return true};
 // ориентиры и метро — главное
 g.textAlign='left';g.textBaseline='middle';const fs=Math.max(11,Math.min(15,11*Math.sqrt(BV.z)));
 LM.forEach(([n,x,z,cl])=>{const[a,b]=P2(x,z);g.font=`700 ${fs}px system-ui`;const w=g.measureText(n).width;g.fillStyle=cl;g.beginPath();g.arc(a,b,6,0,7);g.fill();g.strokeStyle='#111';g.lineWidth=2;g.stroke();if(!free(a+9,b-fs/2-2,w+4,fs+4))return;g.lineWidth=4;g.strokeStyle='rgba(255,255,255,.95)';g.strokeText(n,a+10,b);g.fillStyle='#111';g.fillText(n,a+10,b)});
 Z.forEach(q=>{if(!q.metro)return;const[a,b]=P2(q.x,q.z);g.fillStyle='#fff';g.beginPath();g.arc(a,b,7.5,0,7);g.fill();g.fillStyle='#e30613';g.beginPath();g.moveTo(a-6,b+4);g.quadraticCurveTo(a-4,b-9,a-2,b-6);g.lineTo(a,b-1);g.lineTo(a+2,b-6);g.quadraticCurveTo(a+4,b-9,a+6,b+4);g.lineTo(a+3.5,b+4);g.quadraticCurveTo(a+2.5,b-2,a+1.5,b-1);g.lineTo(a,b+2);g.lineTo(a-1.5,b-1);g.quadraticCurveTo(a-2.5,b-2,a-3.5,b+4);g.closePath();g.fill();g.textAlign='left'});
 if(KWst){g.textBaseline='middle';for(const sh of KW.SHELTERS){if(!sh.inMap)continue;const p=kwXZ(sh.lat,sh.lng);const[a,b]=P2(p.x,p.z);g.fillStyle='#1f6fd1';g.beginPath();g.arc(a,b,10,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke();g.fillStyle='#fff';g.font='900 11px Arial';g.textAlign='center';g.fillText('У',a,b+1);g.textAlign='left';
   const n=sh.name;g.font='700 12px system-ui';const w=g.measureText(n).width;if(free(a+13,b-8,w+4,16)){g.lineWidth=3.5;g.strokeStyle='#fff';g.strokeText(n,a+13,b);g.fillStyle='#1f4f9a';g.fillText(n,a+13,b)}}
  for(const l of KW.LANDMARKS){if(!l.inMap)continue;const p=kwXZ(l.lat,l.lng);const[a,b]=P2(p.x,p.z);g.save();g.translate(a,b);g.rotate(Math.PI/4);g.fillStyle='#f29a05';g.fillRect(-7,-7,14,14);g.strokeStyle='#111';g.lineWidth=2;g.strokeRect(-7,-7,14,14);g.restore()}
  const t=kwTarget();if(t){const p=kwXZ(t.lat,t.lng);const[a,b]=P2(p.x,p.z);g.strokeStyle='#f29a05';g.lineWidth=3;g.beginPath();g.arc(a,b,16,0,7);g.stroke()}}
 // улицы: одна подпись на улицу, горизонтально у самого длинного куска, без наложений
 const best=new Map(),tot=new Map();for(const rd of D.roads){if(!rd.n||rd.t==='service')continue;for(let i=1;i<rd.p.length;i++){const L=Math.hypot(rd.p[i][0]-rd.p[i-1][0],rd.p[i][1]-rd.p[i-1][1]);tot.set(rd.n,(tot.get(rd.n)||0)+L);const cur=best.get(rd.n);if(!cur||L>cur.L)best.set(rd.n,{L,a:rd.p[i-1],b:rd.p[i],t:rd.t})}}
 const ord=[...best.entries()].sort((x,y)=>({primary:0,secondary:1,tertiary:2}[x[1].t]??3)-({primary:0,secondary:1,tertiary:2}[y[1].t]??3)||y[1].L-x[1].L);
 for(const[n,o]of ord){const nm=n.replace('вулиця ','вул. ').replace(' вулиця',' вул.').replace('проспект ','пр. ').replace('провулок ','пров. ').replace(' провулок',' пров.').replace('майдан ','м. ');const[a,b]=P2((o.a[0]+o.b[0])/2,(o.a[1]+o.b[1])/2);if((tot.get(n)||0)*k<60)continue;g.font=`600 ${fs-1}px system-ui`;const w=g.measureText(nm).width;
  let ang=Math.atan2(o.b[1]-o.a[1],o.b[0]-o.a[0]);if(ang>Math.PI/2)ang-=Math.PI;if(ang<-Math.PI/2)ang+=Math.PI;const hw=Math.abs(Math.cos(ang))*w+Math.abs(Math.sin(ang))*fs,hh=Math.abs(Math.sin(ang))*w+Math.abs(Math.cos(ang))*fs;if(!free(a-hw/2,b-hh/2,hw,hh))continue;
  g.save();g.translate(a,b);g.rotate(ang);g.textAlign='center';g.lineWidth=3.5;g.strokeStyle='rgba(255,255,255,.95)';g.strokeText(nm,0,0);g.fillStyle='#2b3440';g.fillText(nm,0,0);g.restore()}
 navDraw(g,P2,4);if(S.mission){const[a,b]=P2(S.mission.x,S.mission.z);g.fillStyle='#f2b705';g.beginPath();g.arc(a,b,9,0,7);g.fill()}if(S.wp){const[a,b]=P2(S.wp.x,S.wp.z);g.fillStyle='#c13cff';g.beginPath();g.arc(a,b,9,0,7);g.fill()}if(S.home){const[a,b]=P2(S.home.x,S.home.z);g.fillStyle='#38c172';g.fillRect(a-7,b-5,14,12);g.beginPath();g.moveTo(a-10,b-5);g.lineTo(a,b-14);g.lineTo(a+10,b-5);g.fill();g.fillStyle='#fff';g.font='bold 12px Arial';g.fillText('Дом',a+11,b+4)}
 /* станції метро в межах карти (кольори ліній — схема Харківського метрополітену): Салтівська (синя) Історичний музей — Університет; Олексіївська (зелена) Архітектора Бекетова — Держпром; Холодногірсько-заводська (червона) — Майдан Конституції; пересадки: Майдан Конституції ↔ Історичний музей, Університет ↔ Держпром */
 {const SP=metStPos();/* прямі смуги ліній між станціями прибрано (owl 29.12: «на миникарте игры убрать нужно эти полоски»); станції лишаються кружечками кольору лінії, схема ліній — на міні-карті в метро */
  const LC={'Історичний музей':'#1f6fd1','Університет':'#1f6fd1','Архітектора Бекетова':'#2f9e44','Держпром':'#2f9e44','Майдан Конституції':'#d3262e'};for(const n in SP){const[a1,b1]=P2(SP[n][0],SP[n][1]);g.fillStyle='#fff';g.strokeStyle=LC[n]||'#333';g.lineWidth=4;g.beginPath();g.arc(a1,b1,8,0,7);g.fill();g.stroke();if(MET.on&&MET.st===n){g.fillStyle='#111';g.font='bold 13px Arial';g.fillText('Вы здесь: '+n,a1+12,b1-10)}}}
 if(typeof bagMapDraw==='function')bagMapDraw(g,P2);/* бумажная карта из сумки — находки (08c-sumka.js) */
 const tp=mapTP(inCar?inCar.g.position:P.position);const[a,b]=P2(tp.x,tp.z);g.save();g.translate(a,b);g.rotate(Math.PI-(inCar?inCar.g.rotation.y:P.rotation.y));g.fillStyle='#d3262e';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(0,-14);g.lineTo(-10,11);g.lineTo(10,11);g.closePath();g.stroke();g.fill();g.restore()}
// перетаскивание и масштаб большой карты (мышь, колесо, пальцы), тап — метка GPS
{let drag=null,pinch=null,moved=false;const W2=(cx,cy)=>{const r=BMc.getBoundingClientRect();return[(cx-r.left-bmT.ox)/bmT.k,(cy-r.top-bmT.oz)/bmT.k]};
 const zoomAt=(f,cx,cy)=>{const[wx,wz]=W2(cx,cy);BV.z=Math.max(1,Math.min(8,BV.z*f));bmCalc();const[wx2,wz2]=W2(cx,cy);BV.px+=wx-wx2;BV.pz+=wz-wz2;reqBig()};
 BMc.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.deltaY<0?1.2:1/1.2,e.clientX,e.clientY)},{passive:false});
 BMc.addEventListener('touchstart',e=>{if(e.touches.length===2){const[a,b]=e.touches;pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};drag=null}else{drag={x:e.touches[0].clientX,y:e.touches[0].clientY};moved=false}},{passive:true});
 BMc.addEventListener('touchmove',e=>{e.preventDefault();if(pinch&&e.touches.length===2){const[a,b]=e.touches;const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);zoomAt(d/pinch.d,(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2);pinch.d=d;moved=true}else if(drag){const t=e.touches[0];const dx=t.clientX-drag.x,dy=t.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)moved=true;BV.px-=dx/bmT.k;BV.pz-=dy/bmT.k;drag={x:t.clientX,y:t.clientY};bmCalc();reqBig()}},{passive:false});
 BMc.addEventListener('touchend',e=>{if(e.touches.length<2)pinch=null;if(!e.touches.length)drag=null});
 BMc.addEventListener('mousedown',e=>{drag={x:e.clientX,y:e.clientY};moved=false});addEventListener('mousemove',e=>{if(!drag||!mapOpen()||e.buttons!==1)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)moved=true;BV.px-=dx/bmT.k;BV.pz-=dy/bmT.k;drag={x:e.clientX,y:e.clientY};bmCalc();reqBig()});addEventListener('mouseup',()=>{drag=null});
 window.__mapMoved=()=>moved}
BMc.addEventListener('click',e=>{if(!bmT||BMM||window.__mapMoved())return;const r=BMc.getBoundingClientRect();const wx=(e.clientX-r.left-bmT.ox)/bmT.k,wz=(e.clientY-r.top-bmT.oz)/bmT.k;let best=null,bd=30;for(const c of LM.map(([n,x,z])=>({n,x,z})).concat(Z.map(q=>({n:q.name,x:q.x,z:q.z}))))if(Math.hypot(c.x-wx,c.z-wz)<bd){bd=Math.hypot(c.x-wx,c.z-wz);best=c}const W={n:streetAt(wx,wz)||'точка на карте',x:wx,z:wz};/* адмін: тап по мапі — вибір «мітка GPS» або «телепорт сюди» (без введення координат) */if(typeof isAdmin==='function'&&isAdmin()){closeMap();openMenu('ТОЧКА НА КАРТЕ',(best?best.n+' · ':'')+W.n,[['Телепорт сюда',()=>{closeMenu();admGo(wx,wz)}],['Метка GPS',()=>{closeMenu();setWp(best||W)}],['Отмена',null]]);return}setWp(best||W);drawBig()});

// ===== навігатор: коли стоїть мітка GPS — маршрут дорогами (з урахуванням одностороннього руху) на мінікарті й великій карті, підказка повороту =====
const NAV={pts:null,wp:null,t:0,k:0,hint:''};window.__nav=NAV;window.__swp=w=>setWp(w);window.__navTick=dt=>navTick(dt);
function navTick(dt){/* маршрут і до мітки GPS, і до точки доставки */const w=S.wp||(S.mission&&S.mission.x!=null?(NAV.mw&&NAV.mw.src===S.mission?NAV.mw:(NAV.mw={src:S.mission,n:S.mission.n,x:S.mission.x,z:S.mission.z,mis:1})):null);if(!w||!running||APT.on||MET.on){NAV.pts=null;NAV.hint='';return}const tp=inCar?inCar.g.position:P.position;NAV.t-=dt;
 /* відхилення рахуємо по незміненому маршруту (NAV.raw): у NAV.pts перша точка завжди «прилипає» до гравця, тож по ньому відхилення було б 0 і маршрут ніколи не перебудовувався */const off=()=>{const R_=NAV.raw;if(!R_)return 1e9;let d=1e9;for(let i=Math.max(1,NAV.k);i<Math.min(R_.length,NAV.k+12);i++)d=Math.min(d,segD(tp.x,tp.z,R_[i-1][0],R_[i-1][1],R_[i][0],R_[i][1])[0]);return d};
 /* маршрут скинуто (квартира, метро, пауза — NAV.pts=null), а мітка та сама: будуємо заново (23.12: після виходу з квартири з увімкненим GPS кожен кадр падав на P_.length — зупинялась уся гра) */if(!NAV.pts||NAV.wp!==w||(NAV.t<=0&&(off()>22||NAV.back))){NAV.t=2;NAV.wp=w;NAV.ml=1e9;NAV.back=0;const r=Math.hypot(w.x-tp.x,w.z-tp.z)>40?roadRoute(tp.x,tp.z,w.x,w.z):null;NAV.pts=navClean(r?[[tp.x,tp.z],...r.pts,[w.x,w.z]]:[[tp.x,tp.z],[w.x,w.z]]);NAV.raw=NAV.pts.map(q=>q.slice());NAV.k=1}
 /* якщо маршрут робить петлю й повертається повз гравця — переходимо на найдальший відрізок поруч (≤8 м), а не малюємо «трикутник» */{const P_=NAV.pts;let best=-1;for(let i=Math.max(1,NAV.k);i<Math.min(P_.length,NAV.k+80);i++){if(segD(tp.x,tp.z,P_[i-1][0],P_[i-1][1],P_[i][0],P_[i][1])[0]<8)best=i}if(best>NAV.k)NAV.k=best}
 const P_=NAV.pts;while(NAV.k<P_.length-1&&Math.hypot(P_[NAV.k][0]-tp.x,P_[NAV.k][1]-tp.z)<14)NAV.k++;P_[NAV.k-1]=[tp.x,tp.z];
 let left=0;for(let i=NAV.k;i<P_.length;i++)left+=Math.hypot(P_[i][0]-P_[i-1][0],P_[i][1]-P_[i-1][1]);
 /* їдемо в інший бік по тій самій вулиці: залишок зріс на 40 м від найменшого — перебудувати */if(left<NAV.ml)NAV.ml=left;else if(left>NAV.ml+40&&NAV.t<=0)NAV.back=1;
 if(left<15){NAV.hint='GPS: вы на месте';if(left<8&&!w.mis&&!w.tt){sub('Вы прибыли: '+w.n);setWp(null)}return}
 /* найближчий поворот > 35° у межах 250 м */let acc=0,turn='';for(let i=NAV.k;i<P_.length-1&&acc<250;i++){acc+=Math.hypot(P_[i][0]-P_[i-1][0],P_[i][1]-P_[i-1][1]);const ax=P_[i][0]-P_[i-1][0],az=P_[i][1]-P_[i-1][1],bx=P_[i+1][0]-P_[i][0],bz=P_[i+1][1]-P_[i][1];const la=Math.hypot(ax,az),lb=Math.hypot(bx,bz);if(la<1||lb<4)continue;const cr=(ax*bz-az*bx)/(la*lb),dt_=(ax*bx+az*bz)/(la*lb);const ang=Math.atan2(cr,dt_);if(Math.abs(ang)>.6){/* екран: x праворуч, z донизу (як на карті) — cross>0 означає поворот праворуч */turn=`через ${Math.max(10,Math.round(acc/10)*10)} м ${ang>0?'направо':'налево'}${Math.abs(ang)>2.3?' (разворот)':''}`;break}}
 NAV.hint='GPS '+(left>=1000?(left/1000).toFixed(1)+' км':Math.round(left/10)*10+' м')+(turn?' · '+turn:' · прямо')}
/* прибрати петлі: маршрут A* починається з найближчого вузла графа, який може бути позаду; якщо точка пізніше знову близько до ранішої (≤10 м) — вирізаємо петлю */
function navClean(p){const o=[];for(const q of p){let cut=-1;for(let j=0;j<o.length-1;j++)if(Math.hypot(o[j][0]-q[0],o[j][1]-q[1])<10){cut=j;break}if(cut>=0)o.length=cut+1;o.push(q)}return o}
function navDraw(g,P2,lw){const P_=NAV.pts;if(!P_||!(S.wp||S.mission))return;g.save();g.lineCap=g.lineJoin='round';for(const[c,w]of[['#ffffff',lw*1.6],['#c13cff',lw]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=NAV.k-1;i<P_.length;i++){const[a,b]=P2?P2(P_[i][0],P_[i][1]):P_[i];i===NAV.k-1?g.moveTo(a,b):g.lineTo(a,b)}g.stroke()}g.restore()}
let wpBeam=null;function setWp(w){if(wpBeam){scene.remove(wpBeam);wpBeam=null}S.wp=w;if(w){wpBeam=mesh(CYL,setWp.M||(setWp.M=new THREE.MeshBasicMaterial({color:0xc13cff,transparent:true,opacity:.35,depthWrite:false})),w.x,40,w.z,2,80,2,null,true);sub('Метка GPS: '+w.n)}}
$('mini').addEventListener('click',()=>{if(running)openMap()});$('mapClose').onclick=closeMap;$('mapSw').onclick=()=>openMap(BMM?'city':'metro');$('wpClear').onclick=()=>{setWp(null);drawBig()};addEventListener('resize',()=>{if(mapOpen())drawBig()});
/* назва місця у верхньому рядку (24.12, owl: місцями замість вулиці писало просто «Харьков»): найближча вулиця чи названа доріжка до 14 м; далі (набережна, середина площі, сквер) — названа площа/парк, у якій стоїмо, або найближча вулиця до 90 м. «Харьков» — лише якщо поруч справді нічого немає */
const STREET_R=14,STREET_FAR=90;
function streetAt(x,z){let best='',bd=STREET_FAR,near='';for(const r of D.roads.concat(D.paths.filter(p=>p.n)))if(r.n)for(let i=1;i<r.p.length;i++){const[d]=segD(x,z,r.p[i-1][0],r.p[i-1][1],r.p[i][0],r.p[i][1]);if(d<bd){bd=d;best=r.n}}if(bd<STREET_R)return best;for(const a of D.areas)if(a.n&&(a.t==='park'||a.t==='pitch')&&a.p&&a.p.length>2&&pip(x,z,a.p)){near=a.n;break}return near||best}

// ================= ЦИКЛ =================
const snowGeo=new THREE.BufferGeometry();const SN=2200,sa=new Float32Array(SN*3);for(let i=0;i<SN;i++){sa[i*3]=Math.random()*160-80;sa[i*3+1]=Math.random()*50;sa[i*3+2]=Math.random()*160-80}
snowGeo.setAttribute('position',new THREE.BufferAttribute(sa,3));const snow=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:0xffffff,size:.22,transparent:true,opacity:.85}));snow.visible=WINTER;snow.frustumCulled=false;scene.add(snow);
let last=performance.now(),saveT=0,cullT=0,thinT=0,streetT=0,phase=0,curStreet='';
const DAY=new THREE.Color(WINTER?0xd3dbe3:SEASON==='summer'?0xbcd4ea:0xc8d2dc),NIGHT=new THREE.Color(0x0c1422),DUSK=new THREE.Color(0x8a7a92),TOPD=new THREE.Color(WINTER?0x5f86b5:0x3f78c0),TOPN=new THREE.Color(0x03070f),tmpC=new THREE.Color();
/* якість графіки: авто (за частотою кадрів), високе, середнє, низьке (= спрощений режим); вибір запам'ятовується */
