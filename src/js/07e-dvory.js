// ================= ДВОРИ: коти, бабусі біля підʼїздів, вулична торгівля =================
/* Окремий модуль (задача «Оживити двори», 21.12). Підключення — один виклик dvTick(dt) у циклі 09-loop.js; розстановка (dvInit) — на першому кадрі гри.
 ?nodvory — вимкнути все. Нічого в місті не перебудовує: лише додає свої лавки, прилавки, людей і котів після того, як місто збудоване.
 Коти — модель Vuena «Free Low Poly Animals» (CC0, CREDITS.md), models/animals/cat.bin (tools/animals/convert.py): скелет, 8 рухів, 5 окрасів.
 Бабусі — звичайні люди гри (person + 3D-тіла Quaternius UAL, CC0) з age:'o', сидять (кліпи sit/sitTalk).
 Прилавки — прості форми в коді (відкритих моделей ринкових яток мережа не дала): столики, ящики, ятки з тентом, відра з квітами, ялинки в грудні.
 Усе розставляється детерміновано (свій генератор, не rr — щоб не зсунути випадковості міста), перевіряється: не в будинку, не на проїжджій частині,
 не на парковці, не на лінії руху перехожих, не біля входів. Людей і котів показуємо лише поруч із гравцем (ПК більше, телефон менше). Автотест — tools/test/dvory.mjs */
const DV={ims:[],on:!/nodvory/.test(location.search),init:0,B:[],T:[],K:[],cats:[],act:new Set(),t:0,tc:0,cat:null,
 R:MOB?40:70,RC:MOB?32:55,NG:MOB?4:9,NS:MOB?3:7,NC:MOB?6:12,near0:MOB?0:14};window.__dv=DV;
/* свій генератор (mulberry32) — щоб розстановка не залежала від rr міста й не змінювала його */
function dvRng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const dvPick=(r,a)=>a[Math.floor(r()*a.length)];
/* висота поверхні там, де стоїть людина: рельєф + тротуар/міст (як для героя в 09-loop.js) */
function dvY(x,z){if(typeof surfBase==='function')return surfBase(x,z);/* як у героя (09-loop.js, 22.12) */return TH(x,z)+((typeof groundH==='function'&&groundH(x,z))||walkH(x,z))}
/* лінії руху перехожих (PATHG) — сітка 10 м */
function dvPedGrid(){if(DV.PG)return DV.PG;const G=new Map();for(const w of (PATHG&&PATHG.list)||[]){const p=w.p;if(!p)continue;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];
  for(let x=Math.floor(Math.min(a[0],b[0])/10);x<=Math.floor(Math.max(a[0],b[0])/10);x++)for(let z=Math.floor(Math.min(a[1],b[1])/10);z<=Math.floor(Math.max(a[1],b[1])/10);z++){const k=x*100003+z;let c=G.get(k);if(!c)G.set(k,c=[]);c.push(a[0],a[1],b[0],b[1])}}}return DV.PG=G}
function dvPedD(x,z){const G=dvPedGrid();let d=1e9;const i0=Math.floor(x/10),j0=Math.floor(z/10);for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const c=G.get(i*100003+j);if(c)for(let k=0;k<c.length;k+=4){const q=segD(x,z,c[k],c[k+1],c[k+2],c[k+3])[0];if(q<d)d=q}}return d}
/* парковки й майдани з OSM */
function dvAreas(){if(DV.AR)return DV.AR;const pk=[],pl=[],gr=[];for(const a of D.areas){const L=a.t==='parking'?pk:['plaza','square','sett'].includes(a.t)?pl:['grass','flower','wood','park','pitch','water'].includes(a.t)?gr:null;if(!L)continue;let x1=1e9,x2=-1e9,z1=1e9,z2=-1e9;for(const q of a.p){x1=Math.min(x1,q[0]);x2=Math.max(x2,q[0]);z1=Math.min(z1,q[1]);z2=Math.max(z2,q[1])}L.push([x1,x2,z1,z2,a.p])}return DV.AR={pk,pl,gr}}
/* тротуар чи бруківка майдану: піднятий тротуар, майдан/площа з OSM або тверде покриття поруч із пішохідною доріжкою (не газон) */
function dvPaved(x,z){const A=dvAreas();if(walkH(x,z)>0||dvIn(A.pl,x,z))return true;return dvPedD(x,z)<3.5&&!dvIn(A.gr,x,z)}
const dvIn=(L,x,z)=>L.some(q=>x>q[0]&&x<q[1]&&z>q[2]&&z<q[3]&&pip(x,z,q[4]));
/* входи (підʼїзди, метро, магазини) — тримаємо від них відстань, щоб не загородити */
function dvNearZ(x,z,r){for(const q of Z)if(Math.abs(q.x-x)<r&&Math.abs(q.z-z)<r&&Math.hypot(q.x-x,q.z-z)<r)return true;return false}
/* вільне місце: не в будинку чи перешкоді, не на дорозі (з запасом m), не на парковці */
function dvFree(x,z,r,m){if(blocked(x,z,r))return false;if(window.__inBB&&__inBB(x,z))return false;const mm=m==null?1.2:m;if(roadDist(x,z)<mm)return false;/* проїжджа частина-площа (майдан Свободи), смуги й латки перехресть — як автотест objects_on_road */if(typeof carEdge==='function'&&carEdge(x,z)<mm)return false;if(typeof inCWAll==='function'){if(inCWAll(x,z,0))return false;for(const[ox,oz]of[[1,0],[-1,0],[0,1],[0,-1]])if(inCWAll(x+ox*mm,z+oz*mm,0))return false}/* і не ближче mm до краю площі-проїжджої частини */if(typeof inFill==='function'&&inFill(x,z))return false;if(dvIn(dvAreas().pk,x,z))return false;return true}
const dvNearL=(L,x,z,r)=>L.some(q=>Math.abs(q.x-x)<r&&Math.abs(q.z-z)<r&&Math.hypot(q.x-x,q.z-z)<r);

/* ---- інстанси: однакові деталі одним InstancedMesh; високо підняті й наземні — окремо (автотест висячих рахує «наземні сімʼї») ---- */
const DVI=new Map();const DVO=new THREE.Object3D();
function dvPut(geo,m,x,y0,z,ry,lx,ly,lz,sx,sy,sz,rx,rz){/* ly — низ деталі над поверхнею в точці (x,z); деталь — у локальних координатах прилавка (lx,lz), повернутого на ry */
 const c=Math.cos(ry),s=Math.sin(ry),wx=x+lx*c+lz*s,wz=z-lx*s+lz*c;const el=ly>.2?'e':'g';const k=geo.uuid+m.uuid+el;let L=DVI.get(k);if(!L)DVI.set(k,L={geo,m,list:[]});
 const bb=geo.boundingBox||(geo.computeBoundingBox(),geo.boundingBox);DVO.position.set(wx,y0+ly-bb.min.y*sy,wz);DVO.rotation.set(rx||0,ry,rz||0,'YXZ');DVO.scale.set(sx,sy,sz);DVO.updateMatrix();L.list.push(DVO.matrix.clone())}
function dvFlush(){/* як chunkInstanced у 04-build.js: клітини 120 м, далекі й поза кадром не малюються (спільний CHUNKS) */const V=new THREE.Vector3(),CS2=120,ch=typeof CHUNKS!=='undefined'?CHUNKS:null,far=typeof LIM_SMALL!=='undefined'?LIM_SMALL:150;
 for(const L of DVI.values()){if(!L.geo.boundingSphere)L.geo.computeBoundingSphere();const gr=L.geo.boundingSphere.radius*2.5,cells=new Map();
  for(const m of L.list){V.setFromMatrixPosition(m);const k=Math.floor(V.x/CS2)+'_'+Math.floor(V.z/CS2);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(m)}
  for(const A of cells.values()){const im=new THREE.InstancedMesh(L.geo,L.m,A.length);let cx=0,cy=0,cz=0;A.forEach((m,i)=>{im.setMatrixAt(i,m);V.setFromMatrixPosition(m);cx+=V.x;cy+=V.y;cz+=V.z});cx/=A.length;cy/=A.length;cz/=A.length;
   let r=0;for(const m of A){V.setFromMatrixPosition(m);r=Math.max(r,Math.hypot(V.x-cx,V.z-cz))}
   im.castShadow=!MOB;im.receiveShadow=true;im.frustumCulled=false;im.userData.dr=1;im.userData.dv=1;im.userData.c=new THREE.Vector3(cx,cy,cz);im.userData.r=r+gr;im.userData.far=far;im.matrixAutoUpdate=false;im.updateMatrix();scene.add(im);DV.ims.push(im);if(ch)ch.push(im)}}DVI.clear()}
const DVM={};function dvTex(k,w,h,f){return DVM[k]||(DVM[k]=LIN(new THREE.MeshLambertMaterial({map:canvasTex(w,h,f)})))}
/* товар зверху ящика: яблука, мандарини, картопля, капуста, огірки в банках, насіння */
function dvGoods(kind){return dvTex('g'+kind,128,128,(g,w,h)=>{const r=dvRng(kind.length*977+kind.charCodeAt(0));const C={apple:['#a3261e','#c2412b','#7d1c18','#d0a23a'],mand:['#e9821f','#f19a2a','#d86f14'],pot:['#9a7a52','#87683f','#b08d63'],cab:['#9fc07a','#b9d494','#86ad62'],jar:['#4d6b3a','#6f8a4a','#c9d2b5'],seed:['#2a2420','#3a332c','#d8c9a8']}[kind]||['#888'];
 g.fillStyle=kind==='jar'?'#cfd8cf':'#3b2a1d';g.fillRect(0,0,w,h);const R=kind==='cab'?22:kind==='seed'?3:kind==='jar'?14:11;for(let i=0;i<(kind==='seed'?900:kind==='cab'?14:kind==='jar'?20:70);i++){g.fillStyle=dvPick(r,C);g.beginPath();g.arc(r()*w,r()*h,R*(.8+r()*.4),0,7);g.fill();if(kind!=='seed'){g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.arc(r()*w,r()*h,R*.25,0,7);g.fill()}}})}
function dvStripe(a,b){return dvTex('s'+a+b,64,64,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?b:a;g.fillRect(i*w/8,0,w/8,h)}})}
function dvCloth(a){return dvTex('c'+a,64,64,(g,w,h)=>{g.fillStyle='#f2efe6';g.fillRect(0,0,w,h);g.fillStyle=a;for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)g.fillRect(i*8,j*8,8,8)})}

/* ================= розстановка (один раз, коли місто готове) ================= */
function dvInit(){if(!DV.on||DV.init||typeof D==='undefined'||!D||!DOORL||!DOORL.length)return;DV.init=1;const t0=performance.now();
 try{dvPlaceBenches();dvPlaceTrade();dvPlaceCats();dvFlush();dvCatLoad()}catch(e){console.error('dvory',e);DV.err=String(e&&e.message||e)}
 DV.ms=Math.round(performance.now()-t0)}

/* ---- лавки біля підʼїздів: збоку від дверей уздовж стіни, сидять обличчям від будинку ---- */
function dvPlaceBenches(){const r=dvRng(1221);const wood=mat(0x6b4a30),iron=mat(0x1e2124),snow=mat(0xf4f7fa);
 for(const d of DOORL){if(!d||!d.b||!d.o||d.o.shop)continue;const k=d.b.k;if(!(['apartments','residential','house','dormitory'].includes(k)||(k==='yes'&&!d.b.n&&d.b.h<=33)))continue;
  if(d.yb!=null&&HG&&d.yb-TH(d.x,d.z)>.3)continue;/* вхід піднятий над землею (ганок) — лавку не ставимо */if(r()>.55)continue;
  const a=d.a,ux=Math.cos(a),uz=-Math.sin(a);let ok=null;
  for(const s of r()<.5?[1,-1]:[-1,1]){for(const t of[2.5,3.1,3.8]){const x=d.x+d.nx*.85+ux*s*t,z=d.z+d.nz*.85+uz*s*t;
    if(!dvFree(x,z,.35,1.6)||!dvFree(x+ux*.95,z+uz*.95,.15,1.4)||!dvFree(x-ux*.95,z-uz*.95,.15,1.4)||!dvFree(x+d.nx*.7,z+d.nz*.7,.2,1.4))continue;
    if(Math.abs(TH(x+ux*.95,z+uz*.95)-TH(x-ux*.95,z-uz*.95))>.15)continue;if(dvPedD(x+d.nx*.4,z+d.nz*.4)<.9)continue;
    if(dvNearL(DV.B,x,z,6)||BENCHES.some(q=>Math.hypot(q[0]-x,q[1]-z)<3))continue;ok={x,z,a,s,d};break}if(ok)break}
  if(!ok)continue;ok.y=dvY(ok.x,ok.z);ok.seed=Math.floor(r()*1e9);DV.B.push(ok);if(DV.B.length>=240)break}
 /* та сама лавка, що вздовж доріжок (06-landmarks.js benches), але дерево темніше — старіша */
 for(const q of DV.B){const P_=(m,lx,ly,lz,sx,sy,sz,rx)=>dvPut(BOX,m,q.x,q.y,q.z,q.a,lx,ly,lz,sx,sy,sz,rx);
  for(const lz of[-.14,0,.14])P_(wood,0,.44,lz,1.9,.04,.11);for(const ly of[.6,.76])P_(wood,0,ly,-.27,1.9,.1,.03,-.18);
  for(const lx of[-.8,.8]){P_(iron,lx,0,0,.06,.46,.46);P_(iron,lx,.42,-.27,.05,.4,.05,-.18)}if(WINTER)P_(snow,0,.48,.02,1.85,.03,.34)}}

/* ---- вулична торгівля: біля виходів метро, зупинок, кіосків, Критого ринку й квіткових крамниць ---- */
function dvPlaceTrade(){const r=dvRng(2112),A=[];const mk=(x,z,n,R,w)=>A.push({x,z,n,R,w});
 for(const l of D.lm||[])if(/ринок|базар/i.test(l.n||''))mk(l.x,l.z,/Критий/.test(l.n)?9:3,26,'mk');
 for(const p of D.pts){if(p.t==='metro')mk(p.x,p.z,r()<.6?2:1,14,'metro');else if(p.t==='stop'&&r()<.55)mk(p.x,p.z,1,12,'stop');else if(p.t==='kiosk'&&r()<.4)mk(p.x,p.z,1,10,'kiosk');
  else if(p.t==='poi'&&p.a==='shop:florist'&&r()<.5)mk(p.x,p.z,1,9,'flor')}
 const AR=dvAreas(),DEC=MONTH===12;
 for(const an of A){let put=0;for(let tr=0;tr<120&&put<an.n;tr++){const ang=r()*6.283,dd=3+r()*an.R,x=an.x+Math.sin(ang)*dd,z=an.z+Math.cos(ang)*dd;
   if(!dvFree(x,z,.95,1.0)||dvNearZ(x,z,4)||dvNearL(DV.T,x,z,4.2)||BENCHES.some(q=>Math.hypot(q[0]-x,q[1]-z)<2))continue;
   const pd=dvPedD(x,z);if(pd<1.5||pd>6)continue;/* поруч зі стежкою, але не на ній */if(!dvPaved(x,z))continue;
   /* обличчям до найближчої лінії руху перехожих */let fa=0,fb=1e9;for(let i=0;i<16;i++){const a=i/16*6.283,q=dvPedD(x+Math.sin(a)*1.5,z+Math.cos(a)*1.5);if(q<fb){fb=q;fa=a}}
   const bx=x-Math.sin(fa)*1.05,bz=z-Math.cos(fa)*1.05;/* де стоїть/сидить продавець */if(!dvFree(bx,bz,.3,.8)||dvPedD(bx,bz)<1.1)continue;
   let kind;if(an.w==='flor')kind=WINTER?(DEC?'yolki':'table'):'flowers';else if(an.w==='mk')kind=dvPick(r,['stall','stall','table','crates']);else kind=dvPick(r,DEC&&r()<.25?['yolki']:WINTER?['table','crates','stall']:['table','crates','flowers','umbrella']);
   const y=Math.min(dvY(x,z),dvY(x+Math.sin(fa)*.6,z+Math.cos(fa)*.6),dvY(bx,bz));
   DV.T.push({x,z,y,a:fa,kind,bx,bz,seed:Math.floor(r()*1e9),sit:kind!=='flowers'&&kind!=='yolki'&&r()<.6});put++}}
 const iron=mat(0x3a3d40),wood=mat(0x8a6a44),crate=mat(0xa8834f),stool=mat(0x5a3a24),snow=mat(0xf4f7fa),bucket=mat(0x4f6f8a),fir=mat(0x1f4a2c),awnC=[['#c23a2e','#f2efe6'],['#2f5f9a','#f2efe6'],['#2f7a4a','#f2efe6']];
 const goods=['apple','mand','pot','cab','jar','seed'],fl=[0xc8243a,0xf2f0e8,0xf0c43a,0xd04a8a,0x8a4ad0].map(c=>mat(c));
 for(const q of DV.T){const r2=dvRng(q.seed),P_=(g,m,lx,ly,lz,sx,sy,sz,rx,rz)=>dvPut(g,m,q.x,q.y,q.z,q.a,lx,ly,lz,sx,sy,sz,rx,rz);
  const box=(lx,lz,k)=>{P_(BOX,crate,lx,0,lz,.46,.26,.32);P_(BOX,dvGoods(k),lx,.26,lz,.4,.04,.26)};
  if(q.kind==='table'||q.kind==='umbrella'){/* розкладний столик з клейонкою */P_(BOX,dvCloth(dvPick(r2,['#b03a2e','#2f5f9a','#3a7a4a'])),0,.72,0,1.2,.03,.66);for(const lx of[-.55,.55])for(const lz of[-.28,.28])P_(BOX,iron,lx,0,lz,.03,.72,.03);
   for(const lx of[-.35,.05,.4])P_(BOX,dvGoods(dvPick(r2,goods)),lx,.75,.04,.3,.06,.24);
   if(q.kind==='umbrella'){P_(CYL,iron,.45,0,-.1,.03,2.2,.03);P_(CONE,dvStripe(...dvPick(r2,awnC)),.45,2.0,-.1,1.25,.35,1.25)}addPoly(dvBox(q,.66,.37),.8,'Прилавок')}
  else if(q.kind==='crates'){box(-.5,.05,dvPick(r2,goods));box(0,.05,dvPick(r2,goods));box(.5,.05,dvPick(r2,goods));if(r2()<.5)box(-.25,.45,dvPick(r2,goods));addPoly(dvBox(q,.8,.4),.4,'Прилавок')}
  else if(q.kind==='stall'){/* ятка: прилавок, стійки і похилий смугастий тент */P_(BOX,wood,0,0,0,1.7,.78,.7);P_(BOX,crate,0,.78,0,1.76,.04,.76);
   for(const lx of[-.48,0,.48])P_(BOX,dvGoods(dvPick(r2,goods)),lx,.82,.05,.42,.07,.5);for(const lx of[-.85,.85])for(const lz of[-.95,.34])P_(BOX,iron,lx,0,lz,.04,2.15,.04);
   P_(BOX,dvStripe(...dvPick(r2,awnC)),0,2.1,-.3,2.0,.03,1.5,-.22);if(WINTER)P_(BOX,snow,0,2.15,-.3,1.95,.03,1.45,-.22);addPoly(dvBox(q,.9,.4),1.0,'Прилавок')}
  else if(q.kind==='flowers'){for(let i=0;i<5;i++){const lx=-.8+i*.4,lz=(i%2)*.18;P_(CYL,bucket,lx,0,lz,.13,.32,.13);P_(SPH,dvPick(r2,fl),lx,.36,lz,.22,.2,.22);P_(CYL,mat(0x3a6a2a),lx,.3,lz,.1,.1,.1)}addPoly(dvBox(q,1,.35),.5,'Прилавок')}
  else if(q.kind==='yolki'){/* ялинки на продаж, грудень */for(let i=0;i<4;i++){const lx=-.9+i*.6,h=1.3+r2()*.6,lz=(r2()-.5)*.2;P_(BOX,wood,lx,0,lz,.4,.07,.4);P_(CYL,wood,lx,.05,lz,.035,.25,.035);/* ялинка ярусами, трохи різна */for(const[t,w]of[[.18,.36],[.45,.29],[.7,.2]])P_(CONE,fir,lx,.07+h*t-.12,lz,w*(.9+r2()*.2),h*.42,w*(.9+r2()*.2),(r2()-.5)*.08,(r2()-.5)*.08)}addPoly(dvBox(q,1.2,.35),1.5,'Ялинки')}
  if(q.sit)dvPut(BOX,stool,q.bx,dvY(q.bx,q.bz),q.bz,q.a,0,0,0,.34,.44,.3)}}
/* прямокутник колізії прилавка в світових координатах */
function dvBox(q,hw,hd){const c=Math.cos(q.a),s=Math.sin(q.a);return[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([lx,lz])=>[q.x+lx*c+lz*s,q.z-lx*s+lz*c])}

/* ---- де живуть коти: біля підʼїздів (з іншого боку від лавки), продухи підвалів уздовж стін, гаражі, ринок ---- */
function dvPlaceCats(){const r=dvRng(777);const ok=(x,z)=>dvFree(x,z,.25,2)&&!dvNearZ(x,z,1.4)&&dvPedD(x,z)>.6&&!dvNearL(DV.K,x,z,7);
 const add=(x,z,a,w)=>{if(!ok(x,z))return false;DV.K.push({x,z,a,w,seed:Math.floor(r()*1e9),n:r()<.22?2:1});return true};
 for(const q of DV.B)if(r()<.5){const d=q.d,ux=Math.cos(d.a),uz=-Math.sin(d.a);add(d.x+d.nx*.55-ux*q.s*(2.2+r()),d.z+d.nz*.55-uz*q.s*(2.2+r()),d.a,'pod')}
 for(const b of D.b){if(DV.K.length>=300)break;if(b.part||b.hid)continue;const k=b.k,gar=k==='garages'||k==='garage',apt=k==='apartments'||k==='residential';if(!gar&&!apt)continue;if(r()>(gar?.6:.18))continue;
  const p=b.p,i=Math.floor(r()*p.length),A=p[i],B=p[(i+1)%p.length],L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<5)continue;let nx=-(B[1]-A[1])/L,nz=(B[0]-A[0])/L;const t=.2+r()*.6,mx=A[0]+(B[0]-A[0])*t,mz=A[1]+(B[1]-A[1])*t;if(pip(mx+nx*.5,mz+nz*.5,p)){nx=-nx;nz=-nz}
  add(mx+nx*(gar?.8:.45),mz+nz*(gar?.8:.45),Math.atan2(nx,nz),gar?'gar':'pod')}
 for(const q of DV.T)if(q.kind!=='yolki'&&r()<.3){const a=q.a+Math.PI/2*(r()<.5?1:-1);add(q.x+Math.sin(a)*1.6,q.z+Math.cos(a)*1.6,q.a,'mk')}}

/* ================= коти: модель, скелет, рухи ================= */
function dvCatLoad(){if(DV.cat||DV.ld)return;DV.ld=1;const v=window.__BUILD||'';fetch('models/animals/cat.bin?v='+v).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(b=>{
 const n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),B=b.slice(4+n),A=(T,o,k)=>new T(B,o,k),nb=H.bones.length;
 const geo=m=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(A(Float32Array,m.pos,m.n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(A(Int8Array,m.nrm,m.n*3),3,true));
  g.setAttribute('uv',new THREE.BufferAttribute(A(Uint16Array,m.uv,m.n*2),2,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(A(Uint8Array,m.j,m.n*4),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(A(Uint8Array,m.w,m.n*4),4,true));
  g.setIndex(new THREE.BufferAttribute(A(Uint16Array,m.idx,m.t*3),1));g.computeBoundingBox();g.computeBoundingSphere();g.boundingSphere.radius*=1.3;/* поза сну чи стрибка ширша за позу привʼязки */return g};
 const ibm=[];for(let i=0;i<nb;i++)ibm.push(new THREE.Matrix4().fromArray(A(Float32Array,H.ibm+i*64,16)));
 const L=new THREE.TextureLoader(),mats={};for(const c of['ginger','grey','black','white','calico']){const t=L.load('models/animals/cat_'+c+'.jpg?v='+v);t.encoding=THREE.sRGBEncoding;t.flipY=false;t.anisotropy=MOB?1:4;mats[c]=new THREE.MeshLambertMaterial({map:t,skinning:true});if(c==='black')mats[c].color.setScalar(1.35)/* r128: без skinning кістки не гнуть сітку; чорний — щоб не був силуетом */}
 const clips={};for(const k in H.clips){const C=H.clips[k],o={nf:C.nf,dur:C.dur,b:[]};for(const bi in C.b){const e=C.b[bi];o.b.push([+bi,e.r!=null?A(Int16Array,e.r,C.nf*4):null,e.t!=null?A(Float32Array,e.t,C.nf*3):null,e.s!=null?A(Float32Array,e.s,C.nf*3):null])}clips[k]=o}
 DV.cat={H,geo:{0:geo(H.mesh.lod0),1:geo(H.mesh.lod1)},tris:{0:H.mesh.lod0.t,1:H.mesh.lod1.t},ibm,mats,clips,fps:H.fps,head:H.bones.findIndex(q=>q.n==='Head'),q:new THREE.Quaternion(),q2:new THREE.Quaternion()}}).catch(e=>{console.warn('cat.bin',e);DV.catErr=String(e&&e.message||e)})}
function dvCatMake(){const C=DV.cat,H=C.H;const bones=H.bones.map(q=>{const b=new THREE.Bone();b.name=q.n;b.position.fromArray(q.t);b.quaternion.fromArray(q.r);b.scale.fromArray(q.s);return b});
 H.bones.forEach((q,i)=>{if(q.p>=0)bones[q.p].add(bones[i])});const m=new THREE.SkinnedMesh(C.geo[1],C.mats.ginger);m.add(bones[0]);m.bind(new THREE.Skeleton(bones,C.ibm),new THREE.Matrix4());
 m.castShadow=!MOB;m.receiveShadow=false;const g=new THREE.Group();g.add(m);g.userData.dr=1;g.userData.cat=1;g.name='кіт';return{g,m,bones,fq:new Float32Array(bones.length*4),clip:null,t:0,fade:1}}
/* кадр руху: лінійно між кадрами, перехід між рухами 0,3 с; голову трохи зменшуємо — модель іграшкова, з великою головою */
function dvCatPlay(c,k){if(c.clip===k)return;const H=DV.cat.H;for(let i=0;i<c.bones.length;i++){const q=c.bones[i].quaternion;c.fq[i*4]=q.x;c.fq[i*4+1]=q.y;c.fq[i*4+2]=q.z;c.fq[i*4+3]=q.w;const b=H.bones[i];c.bones[i].position.fromArray(b.t);c.bones[i].scale.fromArray(b.s)}c.clip=k;c.t=DVR()*2;c.fade=0}
function dvCatStep(c,dt,rate){const C=DV.cat,K=C.clips[c.clip],end=K.nf-1;c.t+=dt*(rate||1);const ft=(c.t*C.fps)%end,i0=Math.floor(ft),i1=i0+1,a=ft-i0,q=C.q,q2=C.q2,s=1/32767;c.fade=Math.min(1,c.fade+dt*3.3);
 for(const[bi,R,T,S]of K.b){const bn=c.bones[bi];if(R){q.set(R[i0*4]*s,R[i0*4+1]*s,R[i0*4+2]*s,R[i0*4+3]*s);q2.set(R[i1*4]*s,R[i1*4+1]*s,R[i1*4+2]*s,R[i1*4+3]*s);q.slerp(q2,a);
   if(c.fade<1){q2.set(c.fq[bi*4],c.fq[bi*4+1],c.fq[bi*4+2],c.fq[bi*4+3]);q2.slerp(q,c.fade);bn.quaternion.copy(q2)}else bn.quaternion.copy(q)}
  if(T)bn.position.set(T[i0*3]+(T[i1*3]-T[i0*3])*a,T[i0*3+1]+(T[i1*3+1]-T[i0*3+1])*a,T[i0*3+2]+(T[i1*3+2]-T[i0*3+2])*a);if(S)bn.scale.set(S[i0*3]+(S[i1*3]-S[i0*3])*a,S[i0*3+1]+(S[i1*3+1]-S[i0*3+1])*a,S[i0*3+2]+(S[i1*3+2]-S[i0*3+2])*a)}
 if(C.head>=0)c.bones[C.head].scale.setScalar(.8)}
const DV_COL=['ginger','grey','black','white','calico','ginger','grey','black','calico','ginger'];
/* поведінка: сидить, спить, вмивається-озирається, ходить біля дому, гукає героя; від бігу героя впритул — тікає */
const DVR=dvRng(9091);/* свій генератор: коти не зсувають Math.random трафіку й перехожих */
function dvCatThink(c){const r=DVR,sp=c.sp,night=S.t<6*60||S.t>22*60;c.st=null;
 const x=r();if(night&&x<.6){c.st='sleep';c.d=20+r()*40;return}
 if(x<.3){c.st='sit';c.d=6+r()*12}else if(x<.45){c.st='sleep';c.d=12+r()*25}else if(x<.6){c.st=r()<.5?'idle':'idle_alt';c.d=3+r()*4}else if(x<.68&&sp.w==='mk'){c.st='eat';c.d=4+r()*4}
 else{for(let k=0;k<6;k++){const a=r()*6.283,d=1+r()*3.5,tx=sp.x+Math.sin(a)*d,tz=sp.z+Math.cos(a)*d;if(dvCatPath(c.x,c.z,tx,tz)){c.st='walk';c.tx=tx;c.tz=tz;c.d=20;return}}c.st='sit';c.d=5+r()*6}}
function dvCatPath(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(L/.5));for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;if(!dvFree(x,z,.2,1.6))return false}return true}
function dvCatTick(c,dt){const hx=P.position.x,hz=P.position.z,dh=Math.hypot(c.x-hx,c.z-hz),run=!inCar&&dh<2.2&&(P.userData.v||0)>3;
 if(run&&c.st!=='flee'){const a=Math.atan2(c.x-hx,c.z-hz);for(const da of[0,.6,-.6,1.2,-1.2]){const tx=c.x+Math.sin(a+da)*4,tz=c.z+Math.cos(a+da)*4;if(dvCatPath(c.x,c.z,tx,tz)){c.st='flee';c.tx=tx;c.tz=tz;c.d=5;break}}}
 c.d-=dt;if(c.d<=0||!c.st)dvCatThink(c);
 if(c.st==='walk'||c.st==='flee'){const v=c.st==='flee'?2.6:.5,dx=c.tx-c.x,dz=c.tz-c.z,L=Math.hypot(dx,dz);if(L<.15){c.st='sit';c.d=4+DVR()*8}else{const s=Math.min(L,v*dt);c.x+=dx/L*s;c.z+=dz/L*s;const ta=Math.atan2(dx,dz);let da=ta-c.a;da=Math.atan2(Math.sin(da),Math.cos(da));c.a+=da*Math.min(1,dt*8)}
  dvCatPlay(c,c.st==='flee'?'run':'walk')}
 else if(c.st==='idle'&&dh<3&&!inCar){/* герой поруч — повертається й гукає */const ta=Math.atan2(hx-c.x,hz-c.z);let da=ta-c.a;da=Math.atan2(Math.sin(da),Math.cos(da));c.a+=da*Math.min(1,dt*3);dvCatPlay(c,'call')}
 else dvCatPlay(c,c.st||'sit');
 dvCatStep(c,dt,c.st==='walk'?1:1);c.g.position.set(c.x,dvY(c.x,c.z),c.z);c.g.rotation.y=c.a}

/* ================= бабусі на лавках і продавці ================= */
const DV_COAT=[0x3a2f2a,0x5a1f24,0x2f3d2a,0x444a52,0x6b4a2f,0x1f2a36,0x7a6a55,0x4a3a5a,0x2a2a2a],DV_SCARF=[0x8b1e1e,0xb06a20,0x3a6a3a,0x2c4a7a,0xd8d0c0,0x6a2a5a,0x8a7a3a],DV_HAT=[0x5a1f24,0x3a3a3a,0x6a5a4a,0x2c3a5a,0x8b1e1e,0xb8b0a0];
function dvGranny(r,f){const sum=SEASON==='summer';const o={coat:dvPick(r,sum?[0x8a6a8a,0x5a7aa8,0xa87a5a,0x7a8a5a,0xc8b8a8]:DV_COAT),pants:dvPick(r,[0x22252a,0x2f2a26,0x3a3a3f]),skin:dvPick(r,[0xe3b896,0xd9a882,0xedc4a4]),
 hair:0x6a6a6a,f:f!==false,sex:f===false?'m':'f',age:'o',scarf:dvPick(r,DV_SCARF),coatT:'coat',k:.9+r()*.08,shoe:dvPick(r,[0x17171a,0x3a2a20])};
 if(WINTER||(!sum&&r()<.6)){o.hat=dvPick(r,DV_HAT);o.hatT='knit';o.pom=0}if(r()<.35&&f!==false){o.prop='bag';o.bagC=dvPick(r,[0x2a2622,0x4a3020,0x6a1a1a])}if(f===false&&!o.hat){o.hat=dvPick(r,[0x2a2a2a,0x3a3a3a]);o.hatT='cap'}
 /* person() бере Math.random — підміняємо своїм генератором, щоб двори не зсували випадковість трафіку й прохожих (car_overlap на гілці) */
 const mr=Math.random;Math.random=r;let g;try{g=person(o)}finally{Math.random=mr}g.userData.dv=1;return g}
/* поза сидячи для простої фігури (як sitPose героя, 08-ui-hero.js) */
function dvSitPose(g){const u=g.userData;if(!u.legs)return;u.legs.forEach(l=>{l[0].rotation.x=-1.5;l[1].rotation.x=1.5});if(u.arms)u.arms.forEach(a=>{a[0].rotation.x=-.35;if(a[1])a[1].rotation.x=-.5});if(u.hips)u.hips.position.y=.5}
function dvBenchGroup(q){if(q.G)return q.G;const r=dvRng(q.seed),n=r()<.25?1:r()<.6?2:3,G=[],ux=Math.cos(q.a),uz=-Math.sin(q.a),X=n===1?[(r()-.5)*.6]:n===2?[-.42,.42]:[-.62,0,.62];
 X.forEach((lx,i)=>{const g=dvGranny(r,!(n===3&&i===2&&r()<.2));/* точка опори — середина сидіння, обличчям від спинки; таз 3D-тіла підганяє p3SitAlign (06z). Раніше −12 см до спинки й поворот крайніх на 20° — «сидят максимально криво» (owl 29.12) */const x=q.x+ux*lx,z=q.z+uz*lx;g.position.set(x,dvY(x,z),z);
  g.rotation.y=q.a;g.userData.seatY=WINTER?.51:.48;/* дошки 44–48 см, узимку сніг до 51 */g.userData.sit=1;g.userData.sit3=n>1&&i===0&&r()<.7?'sitTalk':'sit';/* говорить одна, інші слухають */dvSitPose(g);G.push(g)});return q.G=G}
function dvSeller(q){if(q.G)return q.G;const r=dvRng(q.seed),g=dvGranny(r,r()<.78);g.position.set(q.bx,dvY(q.bx,q.bz),q.bz);g.rotation.y=q.a;if(q.sit){g.userData.seatY=.44;/* табуретка */g.userData.sit=1;g.userData.sit3='sit';dvSitPose(g)}else g.userData.talk3=r()<.4;return q.G=[g]}
function dvShow(G,on){for(const g of G){if(on&&!g.parent){scene.add(g);if(typeof p3Reg==='function'){const mr=Math.random;Math.random=DVR;try{p3Reg(g,g.userData.o)}finally{Math.random=mr}}}else if(!on&&g.parent){if(g.userData.r3&&typeof p3Hide==='function')p3Hide(g);scene.remove(g)}}}

/* ================= кожен кадр ================= */
function dvTick(dt){if(!DV.on||!running)return;if(!DV.init)dvInit();if(!DV.init)return;const inside=(typeof MET!=='undefined'&&MET.on)||(typeof APT!=='undefined'&&APT.on);
 DV.t-=dt;if(DV.t<=0){DV.t=.5;const cx=(inCar?inCar.g:P).position.x,cz=(inCar?inCar.g:P).position.z,h=S.t/60,day=!inside&&h>(WINTER?10:9)&&h<(WINTER?17:19.5),trade=!inside&&h>(WINTER?8:7.5)&&h<(WINTER?17:18.5);
  const pick=(L,R,N,ok)=>{const c=[];if(ok)for(const q of L){const d=Math.hypot(q.x-cx,q.z-cz);if(d<R)c.push([d,q])}c.sort((a,b)=>a[0]-b[0]);return new Set(c.slice(0,N).map(x=>x[1]))};
  const gb=pick(DV.B.filter(q=>dvRng(q.seed+(S.day||1))()<(WINTER?.5:.7)),DV.R,DV.NG,day),gs=pick(DV.T,DV.R,DV.NS,trade);
  for(const q of DV.B){const on=gb.has(q);if(on||q.G)dvShow(dvBenchGroup(q),on)}for(const q of DV.T){const on=gs.has(q);if(on||q.G)dvShow(dvSeller(q),on)}
  /* коти */if(DV.cat){const want=[];if(!inside)for(const sp of DV.K){const d=Math.hypot(sp.x-cx,sp.z-cz);if(d<DV.RC)want.push([d,sp])}want.sort((a,b)=>a[0]-b[0]);const W=new Set();let n=0;for(const[,sp]of want){if(n>=DV.NC)break;W.add(sp);n+=sp.n}
   for(const c of DV.cats)if(c.sp&&!W.has(c.sp)){scene.remove(c.g);c.sp=null}
   for(const sp of W){const have=DV.cats.filter(c=>c.sp===sp).length;for(let k=have;k<sp.n;k++){let c=DV.cats.find(c=>!c.sp);if(!c){c=dvCatMake();DV.cats.push(c)}const r=dvRng(sp.seed+k*31);c.sp=sp;c.col=DV_COL[Math.floor(r()*DV_COL.length)];c.m.material=DV.cat.mats[c.col];
     c.x=sp.x;c.z=sp.z;if(k)for(const[ox,oz]of[[.5,.3],[-.5,.3],[.3,-.5],[-.3,-.5]])if(dvFree(sp.x+ox,sp.z+oz,.2,1.6)){c.x+=ox;c.z+=oz;break}/* другий кіт поруч, але теж не в стіні й не на дорозі */c.a=sp.a+(r()-.5)*1.5;c.st=null;c.d=0;c.g.scale.setScalar(.56+r()*.08);scene.add(c.g)}}
   for(const c of DV.cats)if(c.sp){const d=Math.hypot(c.x-cx,c.z-cz),lod=d<DV.near0?0:1;if(c.lod!==lod){c.lod=lod;c.m.geometry=DV.cat.geo[lod]}}}}
 for(const c of DV.cats)if(c.sp)dvCatTick(c,dt)}
/* для автотесту: усе, що розставлено, і скільки трикутників зараз показують коти */
DV.stat=()=>({benches:DV.B.length,stalls:DV.T.length,catSpots:DV.K.length,cats:DV.cats.filter(c=>c.sp).length,grannies:DV.B.reduce((s,q)=>s+(q.G?q.G.filter(g=>g.parent).length:0),0),sellers:DV.T.filter(q=>q.G&&q.G[0].parent).length,
 catTris:DV.cat?DV.cats.filter(c=>c.sp).reduce((s,c)=>s+DV.cat.tris[c.lod||0],0):0,ms:DV.ms,err:DV.err||DV.catErr||null,kinds:DV.T.reduce((o,q)=>(o[q.kind]=(o[q.kind]||0)+1,o),{})});
DV.f={tick:dt=>dvTick(dt),dvPaved,dvFree,dvPedD,dvY,dvNearZ,dvIn,dvAreas,walkH:(x,z)=>walkH(x,z),roadDist:(x,z)=>roadDist(x,z),blocked:(x,z,r)=>!!blocked(x,z,r),TH:(x,z)=>TH(x,z),S:()=>S,P:()=>P,inCar:()=>inCar};
