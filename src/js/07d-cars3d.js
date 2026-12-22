// ================= РЕАЛІСТИЧНІ МАШИНИ =================
/* Сучасні легкові з відкритих моделей (CREDITS.md): Tesla Model 3 — Webots (Cyberbotics), CC BY 4.0.
 models/cars/cars.bin вантажиться після старту (tools/cars/convert.py); поки його нема — та сама машина простою формою (MODELS.tesla).
 Після завантаження кузов, деталі, скло, фари й колеса замінюють просту форму і в машинах, що їздять, і в припаркованих (PK). ?nocar3 — вимкнути. */
const C3={on:!/nocar3/.test(location.search),ready:false,K:{tesla:1},m:{}};window.__C3=C3;
function c3Load(){if(!C3.on||C3.ld)return;C3.ld=1;const v=window.__BUILD||'';fetch('models/cars/cars.bin?v='+v).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(b=>{
 c3Parse(b);C3.ready=true;for(const c of CARS)c3Apply(c);c3Parked();if(typeof c3More==='function')c3More()}).catch(e=>console.warn('cars3d:',e))}
/* розбір bin-файлу машин (cars.bin — Тесла; more.bin — решта, 08b): кожен вид у C3.m, C3.K, місця ліхтарів і снігу з заголовка (lt) */
function c3Parse(b){const v=window.__BUILD||'';
 const n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n,A=(T,off,k)=>new T(b,o+off,k);
 const geo=m=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(A(Float32Array,m.pos,m.n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(A(Int8Array,m.nrm,m.n*3),3,true));
  const q=A(Uint16Array,m.uv,m.n*2),uv=new Float32Array(m.n*2);for(let i=0;i<m.n;i++){uv[i*2]=m.uv0[0]+q[i*2]/65535*m.uvs[0];uv[i*2+1]=m.uv0[1]+q[i*2+1]/65535*m.uvs[1]}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.setIndex(new THREE.BufferAttribute(m.i32?A(Uint32Array,m.idx,m.t*3):A(Uint16Array,m.idx,m.t*3),1));g.computeBoundingSphere();return g};
 const L=new THREE.TextureLoader(),tx=f=>{const t=L.load('models/cars/'+f+'?v='+v);t.encoding=THREE.sRGBEncoding;t.anisotropy=MOB?2:4;return t};
 const BMK=LITE?THREE.MeshPhongMaterial:THREE.MeshStandardMaterial,pb=(o,l)=>LITE?Object.assign({shininess:l||30,specular:0x333333},o.map?{map:o.map}:{},o.color!=null?{color:o.color}:{}):o;
 for(const k in H){const h=H[k],T=h.tex,M={};
  M.body=geo(h.coachwork);M.det=geo(h.details);M.glass=geo(h.windows);M.lit=geo(h.frontlights);
  /* колеса: одна геометрія на всі чотири (праві — повернуті на 180°) */const wg=geo(h.wheel),parts=[];for(const[x,y,z]of h.wheels){const g=wg.clone();if(x<0)g.rotateY(Math.PI);g.translate(x,y,z);parts.push(g)}M.wheels=c3Merge(parts);/* і окремі колеса з центром у осі — для машин, що їздять */const wR=wg.clone();wR.rotateY(Math.PI);M.wh1=h.wheels.map(([x,y,z])=>({g:x<0?wR:wg,p:new THREE.Vector3(x,y,z)}));M.wr=(h.wheels[0][1]+h.wheels[2][1])/2;M.wb=h.wheels[0][2]-h.wheels[2][2];
  M.bodyMap=tx(T.body);M.detM=LIN(new BMK(pb({color:0xffffff,map:tx(T.det),metalness:.15,roughness:.6,envMapIntensity:.7})));M.whM=LIN(new BMK(pb({color:0xffffff,map:tx(T.wheel),metalness:.55,roughness:.35,envMapIntensity:.9},50)));
  M.glassM=LITE?new THREE.MeshPhongMaterial({color:0x0b0e12,shininess:110,specular:0xa8bccc}):LIN(new THREE.MeshStandardMaterial({color:0x0c1117,metalness:.2,roughness:.04,envMapIntensity:1.3}));
  M.box=h.box;M.wh=h.wheels;M.id=k;C3.m[k]=M;C3.K[k]=1;if(h.lt&&!C3LT[k])C3LT[k]=h.lt}
 return Object.keys(H)}
function c3Merge(list){const pos=[],nor=[],uv=[],idx=[];let base=0;for(const g of list){const p=g.attributes.position.array,nn=g.attributes.normal,u=g.attributes.uv.array,I=g.index.array;for(let i=0;i<p.length;i++)pos.push(p[i]);for(let i=0;i<nn.count;i++)nor.push(nn.getX(i),nn.getY(i),nn.getZ(i));for(let i=0;i<u.length;i++)uv.push(u[i]);for(let i=0;i<I.length;i++)idx.push(I[i]+base);base+=g.attributes.position.count}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(base>65535?new THREE.Uint32BufferAttribute(idx,1):new THREE.Uint16BufferAttribute(idx,1));g.computeBoundingSphere();return g}
/* фарба кузова: колір машини × карта (біла фарба з чорними вставками, ручками, швами); одна на колір */
const C3BM={};function c3Paint(M,col){const k=(M.id||'')+':'+col;/* ключ — вид і колір: у кожного виду своя карта фарби */if(C3BM[k])return C3BM[k];const BMK=LITE?THREE.MeshPhongMaterial:THREE.MeshStandardMaterial;
 return C3BM[k]=LIN(new BMK(LITE?{color:col,map:M.bodyMap,shininess:70,specular:0x777777}:{color:col,map:M.bodyMap,metalness:.45,roughness:.28,envMapIntensity:1}))}
/* місця ліхтарів на справжній моделі (метри, рамка машини): стоп-сигнали, поворотники, номери */
const C3LT={tesla:{brk:[.62,.9,-2.25,.3,.08],ind:[[.72,.78,2.08],[.7,.92,-2.2]],plate:[[.47,2.355],[.743,-2.315]],
 /* сніг на припаркованих: [ширина, товщина, довжина, y, z, нахил] — дах, капот (похилий), кришка багажника; висоти зняті з моделі */snow:[[1.02,.07,1.25,1.44,-.5,0],[1.2,.06,.7,.89,1.6,.18],[.95,.05,.38,1.16,-2,0]]}};
function c3Apply(c){if(!C3.ready||c.c3||!C3.K[c.kind]||!c.proc)return;const M=C3.m[c.kind],LT=C3LT[c.kind],g=c.g;c.c3=1;const n0=g.children.length;
 for(const m of c.proc)if(m.material!==BLOBM)m.visible=false;/* проста форма лишається в групі прихованою (на неї ніхто не посилається) */
 const add=(geo,mt,sh)=>{const m=new THREE.Mesh(geo,mt);if(sh)m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 c.c3m={body:add(M.body,c3Paint(M,c.col!=null?c.col:0xbfc4c8),1),det:add(M.det,M.detM,1),glass:add(M.glass,M.glassM),lit:add(M.lit,HLM)};/* колеса окремо (кожне крутиться й передні кермують, wheelsTick) */c.wh=[];for(const w of M.wh1){const pv=new THREE.Group();pv.position.copy(w.p);g.add(pv);const sp=new THREE.Group();pv.add(sp);const m=new THREE.Mesh(w.g,M.whM);m.castShadow=true;m.receiveShadow=true;sp.add(m);c.wh.push({pv,sp,f:w.p.z>0})}c.wr=M.wr;c.wb=M.wb;c.wa=c.wa||0;
 for(const[y,z]of LT.plate){const p=add(BOX,plateM);p.scale.set(.52,.12,.01);p.position.set(0,y,z)}
 /* стоп-сигнали: замість копій простих ліхтарів — дві смуги на місці справжніх задніх ліхтарів */
 for(const b of c.bl||[])g.remove(b);c.bl=[];const[bx,by,bz,bw,bh]=LT.brk;for(const s of[-1,1]){const b=new THREE.Mesh(BOX,BRKM);b.scale.set(bw,bh,.02);b.position.set(s*bx,by,bz);b.visible=false;g.add(b);c.bl.push(b)}
 if(c.ind)for(const sd of[-1,1])c.ind[sd].forEach((m,i)=>{const p=LT.ind[i];m.position.set(-sd*p[0],p[1],p[2]);m.scale.set(.12,.06,.04)});for(const ch of g.children.slice(n0))if(!(c.bl||[]).includes(ch))ch.userData.c3=1;c.c3n=true}
/* припарковані: ті самі InstancedMesh-матриці, нові геометрії; старі прості — геть зі сцени */
/* припарковані: справжня модель — лише ближче C3R (ПК 160 м, телефон 90 м); далі — проста форма, як до Тесл, без тіней.
 Тормоза на ПК 21.12: 347 повних Тесл з тінями = 3,5 млн трикутників у кадрі. Тепер кожні 0,3 с (c3Lod) інстанси перекладаються:
 ближні — у набір справжньої моделі (count = кількість ближніх), решта — у простий набір; заховані (hideParked) — ні в якому. */
const C3R=()=>MOB?90:160;window.__PK=()=>typeof PK!=='undefined'?PK:null;
function c3Parked(){if(typeof PK==='undefined'||!PK)return;for(const k in C3.K){const P=PK[k];if(!P||P.c3)continue;const M=C3.m[k],n=P.body.count,LT=C3LT[k];
 const mk=(geo,mt,sh)=>{const im=new THREE.InstancedMesh(geo,mt,n);im.instanceMatrix.copy(P.body.instanceMatrix);im.castShadow=!!sh;im.receiveShadow=true;im.frustumCulled=false;scene.add(im);return im};
 const bm=c3Paint(M,0xffffff).clone();bm.userData.lin=1;const body=mk(M.body,bm,1);if(P.body.instanceColor){body.instanceColor=P.body.instanceColor.clone()}
 const N={body,det:mk(M.det,M.detM,1),glass:mk(M.glass,M.glassM),lit:mk(M.lit,HLM),wheels:mk(M.wheels,M.whM,1)};
 const pg=c3Merge(LT.plate.map(([y,z])=>{const b=new THREE.BoxGeometry(.52,.12,.01);b.translate(0,y,z);return b}));N.plate=mk(pg,plateM);
 if(P.snow&&LT.snow){N.snow=mk(c3Merge(LT.snow.map(([w,t,l,y,z,rx])=>{const g=new THREE.BoxGeometry(w,t,l);g.rotateX(rx);g.translate(0,y,z);return g})),P.snow.material,0)}/* сніг під справжню модель; простий сніг лишається на простій формі */
 const F={};for(const kk of['body','glass','wheels','snow'])if(P[kk]){F[kk]=P[kk];F[kk].castShadow=false;F[kk].frustumCulled=false;delete P[kk]}
 P.m0=Float32Array.from(F.body.instanceMatrix.array);P.c0=F.body.instanceColor?Float32Array.from(F.body.instanceColor.array):null;P.N=N;P.F=F;P.hid=P.hid||new Set();P.st=null;
 Object.assign(P,N);for(const kk in F)P['f_'+kk]=F[kk];P.c3=1;C3.lt=0;c3Lod(true)}}
function c3Lod(force){if(typeof PK==='undefined'||!PK)return;const t=performance.now();if(!force&&t-(C3.lt||0)<300)return;C3.lt=t;const cp=cam.position,R=C3R(),R2=R*R,H2=(R+10)*(R+10);
 for(const k in PK){const P=PK[k];if(!P||!P.c3||!P.m0)continue;const n=P.m0.length/16;if(!P.st)P.st=new Uint8Array(n);let ch=force;
  for(let i=0;i<n;i++){if(P.hid.has(i)){if(P.st[i]!==2){P.st[i]=2;ch=true}continue}const dx=P.m0[i*16+12]-cp.x,dz=P.m0[i*16+14]-cp.z,d2=dx*dx+dz*dz;const near=P.st[i]===1?d2<H2:d2<R2;const v=near?1:0;if(P.st[i]!==v){P.st[i]=v;ch=true}}
  if(!ch)continue;let a=0,b=0;const NB=P.N,FB=P.F,nl=Object.values(NB),fl=Object.values(FB);
  for(let i=0;i<n;i++){const s=P.st[i];if(s===2)continue;const L=s===1?nl:fl,j=s===1?a++:b++;for(const m of L){m.instanceMatrix.array.set(P.m0.subarray(i*16,i*16+16),j*16)}if(P.c0){const cb=s===1?NB.body:FB.body;if(cb.instanceColor)cb.instanceColor.array.set(P.c0.subarray(i*3,i*3+3),j*3)}}
  for(const m of nl){m.count=a;m.instanceMatrix.needsUpdate=true;m.visible=a>0}for(const m of fl){m.count=b;m.instanceMatrix.needsUpdate=true;m.visible=b>0}if(NB.body.instanceColor)NB.body.instanceColor.needsUpdate=true;if(FB.body.instanceColor)FB.body.instanceColor.needsUpdate=true;
  window.__c3near=(window.__c3near||{});window.__c3near[k]=[a,b]}
 /* машини, що їздять: справжня модель лише ближче R; далі — проста форма (c.proc) */
 for(const c of CARS){if(!c.c3||!c.c3m||!c.proc)continue;const p=c.g.position,dx=p.x-cp.x,dz=p.z-cp.z,d2=dx*dx+dz*dz;const near=c.c3n===false?d2<R2:d2<H2;if(c.c3n===near)continue;c.c3n=near;
  for(const ch of c.g.children){if(ch.userData.c3)ch.visible=near}for(const m of c.proc)if(m.material!==BLOBM)m.visible=!near;if(c.bl&&!near)for(const b of c.bl)b.visible=false}}

/* колеса котяться за пройденим шляхом (і в потоці, і у вашій машині), передні повертають на кут керма; далі 90 м від камери — не рахуємо */
/* знак керма гравця відносно кута колеса (перевіряє автотест wheels: колеса дивляться туди, куди повертає машина) */let STS=1;
function wheelsTick(dt){const cp=cam.position;for(const c of CARS){if(!c.wh||!c.wh.length||!c.g.visible)continue;const p=c.g.position,h=c.g.rotation.y;
 if(c.wlx===undefined){c.wlx=p.x;c.wlz=p.z;c.wlh=h;c.wa=c.wa||0;c.wst=0;continue}
 const dx=p.x-c.wlx,dz=p.z-c.wlz;let dh=h-c.wlh;dh=Math.atan2(Math.sin(dh),Math.cos(dh));c.wlx=p.x;c.wlz=p.z;c.wlh=h;
 if(dx*dx+dz*dz>25)continue;/* телепорт (виклик таксі, поява біля гравця) — не крутимо */
 const ds=dx*Math.sin(h)+dz*Math.cos(h);c.wa=(c.wa+ds/(c.wr||.33))%(Math.PI*2);
 let st;if(!c.ai&&typeof c.steer==='number'&&c.vx!=null)st=c.steer*STS;/* машина гравця: кут керма з фізики */else{/* кут коліс з кривизни шляху, по відрізках ≥0,4 м: на малих кроках шум розвороту на місці дає «вивернуті» колеса */c.wds=(c.wds||0)+ds;c.wdh=(c.wdh||0)+dh;c.wdt=(c.wdt||0)+dt;if(Math.abs(c.wds)>.4){c.wtg=Math.atan(c.wdh*(c.wb||2.6)/c.wds);c.wds=c.wdh=c.wdt=0}else if(c.wdt>1.2){c.wtg=0;c.wds=c.wdh=c.wdt=0}st=c.wtg||0}st=Math.max(-.55,Math.min(.55,st||0));c.wst+=(st-c.wst)*Math.min(1,dt*8);
 if(Math.abs(p.x-cp.x)+Math.abs(p.z-cp.z)>90)continue;for(const w of c.wh){w.sp.rotation.x=c.wa;w.pv.rotation.y=w.f?c.wst:0}}if(CARS.some(c=>c.smoke))c3SmokeTick(dt)}
window.__wheelsTick=wheelsTick;window.__carCrash=(...a)=>carCrash(...a);

/* ===== пошкодження при аварії (тільки справжні моделі): вм'ятина в місці удару за силою, тріснуте скло, розбиті фари й ліхтарі, обвислий бампер, дим з-під капота.
 Накопичуються; нова машина — ціла. Геометрію копіюємо лише для пошкодженої машини. carCrash кличе carHit (08) і шле подію 'kh:crash' для звуку (07b). */
const C3D={smk:[]};
function c3Tex(draw,w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h||w;draw(cv.getContext('2d'),w,h||w);const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;return t}
function c3CrackM(){if(C3D.crk)return C3D.crk;let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const map=c3Tex((g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);g.strokeStyle='rgba(60,70,80,.9)';for(let k=0;k<5;k++){const cx=r()*w,cy=r()*w;for(let i=0;i<9;i++){let x=cx,y=cy,a=r()*6.28;g.lineWidth=.6+r()*1.2;g.beginPath();g.moveTo(x,y);for(let j=0;j<7;j++){a+=(r()-.5)*.7;x+=Math.cos(a)*w*.04;y+=Math.sin(a)*w*.04;g.lineTo(x,y)}g.stroke()}for(let q=1;q<4;q++){g.beginPath();g.arc(cx,cy,q*w*.035*(1+r()),0,6.28);g.stroke()}}},256);
 const o={color:0x8b98a3,map};return C3D.crk=LITE?new THREE.MeshPhongMaterial(Object.assign(o,{shininess:90,specular:0x99a6b0})):LIN(new THREE.MeshStandardMaterial(Object.assign(o,{metalness:.1,roughness:.25,envMapIntensity:1.1})))}
const C3OFF=new THREE.MeshLambertMaterial({color:0x1c1d1f});
function carCrash(c,n,imp,hard,other){if(!c||!c.g||!(imp>1.5))return;const t=performance.now();if(c.crT&&t-c.crT<250)return;c.crT=t;
 const h=c.g.rotation.y,ch=Math.cos(h),sh=Math.sin(h);/* бік кузова, яким ударились: протилежно до нормалі перешкоди */const wx=-n[0],wz=-n[1];let lx=wx*ch-wz*sh,lz=wx*sh+wz*ch;
 const L=c.L||4.4,W=c.W||1.8,k=Math.min(W/2/Math.max(1e-3,Math.abs(lx)),L/2/Math.max(1e-3,Math.abs(lz)));lx*=k;lz*=k;const ly=.62;
 const p=c.g.position,X=p.x+lx*ch+lz*sh,Z=p.z-lx*sh+lz*ch;
 let glass=false;if(c.c3){const q=Math.hypot(lx,lz)||1;glass=c3Dmg(c,lx,ly,lz,-lx/q,-lz/q,imp)};
 try{window.dispatchEvent(new CustomEvent('kh:crash',{detail:{car:c,x:X,y:p.y+ly,z:Z,imp,hard:!!hard,glass,cracked:!!(c.c3m&&c.c3m.glass.material===C3D.crk),player:typeof inCar!=='undefined'&&c===inCar,other:other||null}}))}catch(e){}}
function c3Dmg(c,lx,ly,lz,ix,iz,imp){const P=c.c3m;if(!P)return;if(!c.dm){c.dm={hp:0,front:0};for(const k of['body','det','glass','lit']){const m=P[k];m.geometry=m.geometry.clone();const nr=m.geometry.attributes.normal;if(nr&&!(nr.array instanceof Float32Array)){/* нормалі з cars.bin — Int8: computeVertexNormals пише в них дроби → нулі → чорна машина; переводимо у Float32 */const q=nr.array,k=nr.normalized?127:1,f=new Float32Array(q.length);for(let i=0;i<q.length;i++)f[i]=q[i]/k;m.geometry.setAttribute('normal',new THREE.BufferAttribute(f,3))}m.geometry.userData.o=m.geometry.attributes.position.array.slice()}}
 const D=c.dm;D.hp+=imp;const fr=lz>(c.L||4.7)/2-.7,bk=lz<-(c.L||4.7)/2+.7;if(fr)D.front+=imp;
 const R=Math.min(1.45,.45+imp*.075),dep=Math.min(.24,imp*.02),bump=(fr||bk)&&imp>9;
 for(const k of['body','det','glass','lit']){const g=P[k].geometry,a=g.attributes.position,A=a.array,O=g.userData.o;let ch=false;
  for(let i=0;i<a.count;i++){const j=i*3,dx=O[j]-lx,dy=O[j+1]-ly,dz=O[j+2]-lz,d=Math.sqrt(dx*dx+dy*dy*.5+dz*dz);if(d>=R)continue;
   const f=(1-d/R)*(1-d/R),jt=.7+.6*((Math.sin(i*12.9898)*43758.5453)%1+1)%1;let mx=ix*dep*f*jt,my=-dep*.3*f*jt,mz=iz*dep*f*jt;
   if(bump&&O[j+1]<.72&&Math.abs(O[j+2])>(c.L||4.7)/2-.45){my-=.11*f;mz+=Math.sign(O[j+2])*.06*f}/* сильний удар: бампер обвисає й відходить */
   A[j]+=mx;A[j+1]+=my;A[j+2]+=mz;for(let q=0;q<3;q++){const v=A[j+q]-O[j+q];if(Math.abs(v)>.42)A[j+q]=O[j+q]+Math.sign(v)*.42}ch=true}
  if(ch){a.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()}}
 let gb=false;if((imp>7||D.hp>20)&&P.glass.material!==c3CrackM()){P.glass.material=c3CrackM();gb=true}
 if(fr&&imp>5&&P.lit.material!==C3OFF){P.lit.material=C3OFF;c.hlOff=1}/* розбиті фари: не світять */
 if(bk&&imp>5&&c.bl&&c.bl.length){for(const b of c.bl)c.g.remove(b);c.bl=[]}
 if(D.front>22||D.hp>34)c.smoke=1;return gb}
/* дим: кілька сірих клубів з-під капота, лише в найближчих пошкоджених машин (ПК 4, телефон 2) */
function c3SmokeTick(dt){const cp=cam.position,lim=MOB?2:4;const L=CARS.filter(c=>c.smoke&&c.g.visible).sort((a,b)=>a.g.position.distanceToSquared(cp)-b.g.position.distanceToSquared(cp)).slice(0,lim);
 if(!C3D.sm&&L.length)C3D.sm=new THREE.SpriteMaterial({map:c3Tex((g,w)=>{const r=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);r.addColorStop(0,'rgba(50,50,52,.9)');r.addColorStop(.5,'rgba(65,65,68,.5)');r.addColorStop(1,'rgba(110,110,110,0)');g.fillStyle=r;g.fillRect(0,0,w,w)},64),depthWrite:false,transparent:true});
 for(const c of L){if(!c.smP){c.smP=[];for(let i=0;i<6;i++){const s=new THREE.Sprite(C3D.sm.clone());/* свій матеріал — кожен клуб тане окремо */s.userData.t=i/6*2.4;c.g.add(s);c.smP.push(s)}}for(const s of c.smP){s.visible=true;let t=(s.userData.t+=dt);if(t>2.4)t=s.userData.t-=2.4;const z=(c.L||4.7)/2-.9;s.position.set(Math.sin(t*3+z)*.15,.95+t*.6,z-t*.3);const k=.45+t*.6;s.scale.set(k,k,1);s.material.opacity=Math.min(1,t*3)*(1-t/2.4)}}
 for(const c of CARS)if(c.smP&&!L.includes(c))for(const s of c.smP)s.visible=false}
