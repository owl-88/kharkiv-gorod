
/* ===== Клочківська (owl 22.12): Благовіщенський собор, Гостиний двір 5 поверхів, флагшток 101 м =====
   Собор: owl 22.12 «Благовещенский собор не особо вообще похож» — частини OSM без min_height малювалися циліндрами з вікнами від землі (рожева «вежа»).
   Тепер: ті самі обриси й висоти OSM (бані, барабани, ярусна дзвіниця 80 м, хрести), стіни — червона цегла з білими смугами (неовізантійський стиль, Вікіпедія: «candy-striped», 1888–1901),
   аркові вікна, темні бані за кольором даху OSM (#32323e), золоті хрести. Текстури намальовані кодом, без фото.
   Флагшток: owl 22.12 «самый высокий флагшток в Украине». Висота 101 м, прапор 22,5 × 15 м, 10 оцинкованих секцій (Суспільне, sq.com.ua, 2021), сквер на розі Соборного узвозу і Клочківської. */
const KL={blg:[],flag:null};
function klPrep(){const L=[];if(HG)for(const b of D.b){if(!b.part||b.hid)continue;let cx=0,cz=0;for(const q of b.p){cx+=q[0];cz+=q[1]}cx/=b.p.length;cz/=b.p.length;
  if(cx>-395&&cx<-320&&cz>1405&&cz<1455&&/^#(d67d67|32323e|e6bc27)$/i.test(b.c||'')){b.hid=1;L.push(b)}}KL.blg=L;
 /* Гостиний Двір, 12/3: в OSM без кількості поверхів, гра ставила 1 поверх; owl 22.12: «там минимум 5 этажей а не один» */
 for(const b of D.b)if(!b.part&&b.ad==='Гостиний Двір, 12/3'&&b.h<4){b.h=5*3.3+.8;b.klFix=1}}
/* збирач геометрії: усе однакового матеріалу — один меш (мало викликів малювання) */
function klAcc(){const A={};const get=k=>A[k]||(A[k]={P:[],N:[],U:[]});const V=new THREE.Vector3(),W=new THREE.Vector3(),X=new THREE.Vector3();
 const tri=(k,a,b,c,ua,ub,uc,n)=>{V.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);W.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);X.crossVectors(V,W);if(n&&X.x*n[0]+X.y*n[1]+X.z*n[2]<0){[b,c]=[c,b];[ub,uc]=[uc,ub]}if(!n){X.normalize();n=[X.x,X.y,X.z]}const o=get(k);o.P.push(...a,...b,...c);o.N.push(...n,...n,...n);o.U.push(...ua,...ub,...uc)};
 const geo=(k,g,m)=>{g=g.index?g.toNonIndexed():g.clone();if(m)g.applyMatrix4(m);const o=get(k),p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv?g.attributes.uv.array:null;for(let i=0;i<p.length;i++){o.P.push(p[i]);o.N.push(n[i])}for(let i=0;i<p.length/3;i++){o.U.push(u?u[i*2]:0,u?u[i*2+1]:0)}};
 const done=(mats,name)=>{const out=[];for(const k in A){const o=A[k];if(!o.P.length||!mats[k])continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.U,2));g.computeBoundingSphere();const m=new THREE.Mesh(g,mats[k]);m.castShadow=m.receiveShadow=true;m.userData.dr=1;m.name=name;scene.add(m);out.push(m)}return out};
 return{tri,geo,done}}
/* текстури стін: червона цегла з білими смугами (період 0,8 м), аркові вікна з білим обрамленням */
function klTex(kind){const W=kind==='d'?128:256,H=512;return canvasTex(W,H,(g,w,h)=>{const pm=h/8;/* пікселів на метр у плитці висотою 8 м */
  g.fillStyle='#9a3a2b';g.fillRect(0,0,w,h);let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let y=0;y<h;y+=pm*.08){const off=(Math.round(y/(pm*.08))%2)*pm*.13;for(let x=-off;x<w;x+=pm*.26){const v=r();g.fillStyle=`rgb(${150+v*30|0},${54+v*16|0},${40+v*12|0})`;g.fillRect(x+1,y+1,pm*.26-2,pm*.08-2)}}
  for(let y=0;y<h;y+=pm*.8){g.fillStyle='#e7dfcd';g.fillRect(0,y+pm*.56,w,pm*.24);g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,y+pm*.56,w,2)}
  const arch=(x0,x1,y0,y1,fill,fr)=>{const cx=(x0+x1)/2,rw=(x1-x0)/2;g.fillStyle='#ece5d5';g.beginPath();g.moveTo(x0-fr,y1+fr);g.lineTo(x0-fr,y0+rw);g.arc(cx,y0+rw,rw+fr,Math.PI,0);g.lineTo(x1+fr,y1+fr);g.closePath();g.fill();
   g.fillStyle=fill;g.beginPath();g.moveTo(x0,y1);g.lineTo(x0,y0+rw);g.arc(cx,y0+rw,rw,Math.PI,0);g.lineTo(x1,y1);g.closePath();g.fill()};
  if(kind==='w'){/* вікно 1,4 × 4,2 м з імпостом */arch(w/2-pm*.7,w/2+pm*.7,pm*1.8,pm*6.2,'#232830',pm*.14);g.fillStyle='#ece5d5';g.fillRect(w/2-2,pm*2.6,4,pm*3.6);g.fillRect(w/2-pm*.7,pm*4.2,pm*1.4,4);g.fillRect(w/2-pm*.85,pm*6.2,pm*1.7,pm*.16)}
  else if(kind==='d'){/* барабан бані: вузьке високе вікно */arch(w*.3,w*.7,pm*1.4,pm*6.4,'#20252c',pm*.12)}
  else if(kind==='b'){/* ярус дзвонів: широкий відкритий проліт */arch(w*.2,w*.8,pm*1.2,pm*7.1,'#14161a',pm*.18);g.fillStyle='#ece5d5';g.fillRect(w*.18,pm*6.9,w*.64,pm*.18)}
  g.fillStyle='#ece5d5';g.fillRect(0,h-pm*.18,w,pm*.18)})}
function annunciationCathedral(){const L=KL.blg;if(!L.length||!HG)return;
 const C=o=>{let cx=0,cz=0;for(const q of o.p){cx+=q[0];cz+=q[1]}cx/=o.p.length;cz/=o.p.length;let r=0;for(const q of o.p)r=Math.max(r,Math.hypot(q[0]-cx,q[1]-cz));return[cx,cz,r]};
 const nave=L.find(o=>o.rs==='round'&&o.h>20)||L[0];const Y=baseH(nave.p);
 const A=klAcc();const area=p=>Math.abs(p.reduce((s,q,i)=>{const n=p[(i+1)%p.length];return s+q[0]*n[1]-n[0]*q[1]},0))/2;
 for(const o of L){[o._cx,o._cz,o._r]=C(o);o._a=area(o.p)}
 /* база частини — верх найвищої нижчої частини, що містить її центр (як baseOf у соборів 09) */
 const baseOf=o=>{let b=0;for(const q of L)if(q!==o&&q._a>1&&q.h<o.h-1&&pip(o._cx,o._cz,q.p))b=Math.max(b,q.h);return b};
 for(const o of L)o._b=o.m?o.m:baseOf(o);
 /* стіни багатокутника: u — у плитках по 4 м (ціле число вікон на грань), v — ярусами по ~8 м */
 const walls=(p,y0,y1,k,tw)=>{const tv=Math.max(1,Math.round((y1-y0)/8));for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length];const Ln=Math.hypot(c[0]-a[0],c[1]-a[1]);if(Ln<.05)continue;let nx=(c[1]-a[1])/Ln,nz=-(c[0]-a[0])/Ln;const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2;if(pip(mx+nx*.2,mz+nz*.2,p)){nx=-nx;nz=-nz}
   const nu=Math.max(1,Math.round(Ln/(tw||4)));const n=[nx,0,nz];const P0=[a[0],Y+y0,a[1]],P1=[c[0],Y+y0,c[1]],P2=[c[0],Y+y1,c[1]],P3=[a[0],Y+y1,a[1]];
   A.tri(k,P0,P1,P2,[0,0],[nu,0],[nu,tv],n);A.tri(k,P0,P2,P3,[0,0],[nu,tv],[0,tv],n)}};
 const cap=(p,y,k)=>{const v=p.map(q=>new THREE.Vector2(q[0],q[1]));const t=THREE.ShapeUtils.triangulateShape(v,[]);for(const[i,j,l]of t)A.tri(k,[p[i][0],Y+y,p[i][1]],[p[j][0],Y+y,p[j][1]],[p[l][0],Y+y,p[l][1]],[0,0],[0,0],[0,0],[0,1,0])};
 /* карниз: білий пояс, трохи ширший за стіну */
 const cornice=(p,y,d,hh)=>{const[cx,cz]=C({p});const q=p.map(([x,z])=>{const L=Math.hypot(x-cx,z-cz)||1;return[x+(x-cx)/L*d,z+(z-cz)/L*d]});walls(q,y,y+hh,'wh',99);cap(q,y+hh,'wh')};
 /* прямокутник за найдовшою гранню (для дахів) */
 const obb=p=>{let best=0,ux=1,uz=0;for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L>best){best=L;ux=(c[0]-a[0])/L;uz=(c[1]-a[1])/L}}let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const[x,z]of p){const u=x*ux+z*uz,v=-x*uz+z*ux;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
  if(u1-u0<v1-v0){[ux,uz]=[-uz,ux];const t0=u0,t1=u1;u0=v0;u1=v1;v0=-t1;v1=-t0}const P=(u,v)=>[u*ux-v*uz,u*uz+v*ux];return{P,u0,u1,v0,v1}};
 const hip=(p,y0,rh,k)=>{const{P,u0,u1,v0,v1}=obb(p);const vm=(v0+v1)/2,hw=(v1-v0)/2,ra=Math.min(u0+hw,(u0+u1)/2),rb=Math.max(u1-hw,(u0+u1)/2);const q=(u,v,y)=>{const[x,z]=P(u,v);return[x,Y+y,z]};
  const c00=q(u0,v0,y0),c10=q(u1,v0,y0),c11=q(u1,v1,y0),c01=q(u0,v1,y0),r0=q(ra,vm,y0+rh),r1=q(rb,vm,y0+rh);const up=(a,b,c)=>{V3.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);W3.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);X3.crossVectors(V3,W3).normalize();if(X3.y<0)X3.negate();return[X3.x,X3.y,X3.z]};
  const f=(a,b,c)=>A.tri(k,a,b,c,[0,0],[1,0],[0,1],up(a,b,c));f(c00,c10,r1);f(c00,r1,r0);f(c11,c01,r0);f(c11,r0,r1);f(c10,c11,r1);f(c01,c00,r0)};
 const V3=new THREE.Vector3(),W3=new THREE.Vector3(),X3=new THREE.Vector3();
 const barrel=(p,y0,rh,k)=>{const{P,u0,u1,v0,v1}=obb(p);const vm=(v0+v1)/2,hw=(v1-v0)/2,N=10;const pt=(u,i)=>{const a=Math.PI*i/N;const[x,z]=P(u,vm-Math.cos(a)*hw);return[x,Y+y0+Math.sin(a)*rh,z]};
  for(let i=0;i<N;i++){const a=Math.PI*(i+.5)/N;const nv=-Math.cos(a)*rh/hw,ny=Math.sin(a);const[nx,nz]=P(0,1);const n=[nx*-Math.cos(a),ny,nz*-Math.cos(a)];A.tri(k,pt(u0,i),pt(u1,i),pt(u1,i+1),[0,0],[1,0],[1,1],n);A.tri(k,pt(u0,i),pt(u1,i+1),pt(u0,i+1),[0,0],[1,1],[0,1],n)}
  for(const[u,s]of[[u0,-1],[u1,1]]){const[ex,ez]=P(1,0);const n=[ex*s,0,ez*s];const[mx,mz]=P(u,vm);for(let i=0;i<N;i++)A.tri('st',[mx,Y+y0,mz],pt(u,i),pt(u,i+1),[0,0],[1,0],[1,1],n)}};
 /* барабан з вікнами + баня; профіль бані: велика — півсфера (неовізантійська), малі — шолом з легким перехватом */
 const drum=(cx,cz,r,y0,y1,k)=>{const nW=Math.max(4,Math.round(2*Math.PI*r/(k==='dr'?2.2:4)));const g=new THREE.CylinderGeometry(r,r,y1-y0,Math.min(48,nW*3),1,true);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*nW);A.geo(k,g,new THREE.Matrix4().makeTranslation(cx,Y+(y0+y1)/2,cz))};
 const dome=(cx,cz,r,y0,dh,small)=>{const pr=small?[[r,0],[r*1.06,dh*.25],[r*.98,dh*.5],[r*.7,dh*.78],[r*.34,dh*.93],[r*.12,dh],[0,dh]]:[[r,0],[r*.98,dh*.2],[r*.92,dh*.4],[r*.8,dh*.6],[r*.6,dh*.8],[r*.32,dh*.95],[0,dh]];
  A.geo('dm',new THREE.LatheGeometry(pr.map(([x,y])=>new THREE.Vector2(x,y)),small?16:32),new THREE.Matrix4().makeTranslation(cx,Y+y0,cz))};
 const cross=(cx,cz,y0,y1)=>{const H=y1-y0;if(H<=0)return;const ch=Math.min(3.2,Math.max(1.4,H*.38)),sp=H-ch;const box=(x,y,z,sx,sy,sz)=>A.geo('au',new THREE.BoxGeometry(sx,sy,sz),new THREE.Matrix4().makeTranslation(x,Y+y,z));
  if(sp>.1){A.geo('au',new THREE.CylinderGeometry(.09,.16,sp,6),new THREE.Matrix4().makeTranslation(cx,Y+y0+sp/2,cz));A.geo('au',new THREE.SphereGeometry(.32,10,8),new THREE.Matrix4().makeTranslation(cx,Y+y0+sp*.55,cz))}
  const yb=y0+sp;box(cx,yb+ch/2,cz,.14,ch,.14);box(cx,yb+ch*.72,cz,ch*.55,.12,.14);box(cx,yb+ch*.88,cz,ch*.28,.1,.14);const sl=new THREE.BoxGeometry(ch*.36,.1,.14);sl.rotateZ(.35);A.geo('au',sl,new THREE.Matrix4().makeTranslation(cx,Y+yb+ch*.3,cz))};
 const isCircle=o=>o.p.length>=9&&o._a>.75*Math.PI*o._r*o._r;
 let n=0;
 for(const o of L){const y0=o._b,y1=o.h,H=y1-y0;if(H<=.05)continue;n++;
  if(/e6bc27/i.test(o.c)){cross(o._cx,o._cz,y0,y1);continue}
  if(o.rs==='dome'||o.rs==='cone'||(isCircle(o)&&/32323e/i.test(o.c))){const r=o._r*.97;
   /* барабан під іншою баню (те саме коло, ширша за 70 % радіуса) — лише барабан з карнизом */
   const top=L.find(q=>q!==o&&q._b===o.h&&Math.hypot(q._cx-o._cx,q._cz-o._cz)<1&&q._r>.7*o._r&&!/e6bc27/i.test(q.c));
   const onDrum=L.find(q=>q!==o&&q.h===o._b&&Math.hypot(q._cx-o._cx,q._cz-o._cz)<1&&q._r>.7*o._r&&q._r<1.4*o._r&&q.rs==='dome');
   if(o.rs==='cone'){A.geo('dm',new THREE.ConeGeometry(r,H,12,1,true),new THREE.Matrix4().makeTranslation(o._cx,Y+y0+H/2,o._cz));continue}
   if(top){drum(o._cx,o._cz,r,y0,y1,'dr');cornice(o.p,y1-.5,.35,.5);continue}
   const small=r<4.5;const dh=onDrum?Math.min(r*.95,H*.85):Math.min(r*(small?1.1:.75),H*(small?.55:.45));const dr=H-dh;
   if(dr>.3){drum(o._cx,o._cz,r*(small?.86:.94),y0,y0+dr,dr>2.5?'dr':'st');if(dr>1.5)cornice(Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2;return[o._cx+Math.sin(a)*r*(small?.86:.94),o._cz+Math.cos(a)*r*(small?.86:.94)]}),y0+dr-.35,.22,.35)}
   dome(o._cx,o._cz,small?r*.9:r,y0+dr,dh,small);continue}
  /* шпиль дзвіниці (roof:shape=pyramidal) — восьмигранний темний намет */
  if(o.rs==='pyramidal'){A.geo('rf',new THREE.CylinderGeometry(.12,o._r*.95,H,8,1,true),new THREE.Matrix4().makeTranslation(o._cx,Y+y0+H/2,o._cz).multiply(new THREE.Matrix4().makeRotationY(Math.PI/8)));continue}
  /* темні частини (колір даху OSM): поясок/плита */
  if(/32323e/i.test(o.c)){walls(o.p,y0,y1,'rf',99);cap(o.p,y1,'rf');continue}
  /* дрібні пінаклі (3 м², 10 м): стовпчик з шатерцем */
  if(o._a<6){drum(o._cx,o._cz,.75,y0,y1-1.6,'st');A.geo('dm',new THREE.ConeGeometry(.95,1.6,8),new THREE.Matrix4().makeTranslation(o._cx,Y+y1-.8,o._cz));continue}
  /* корпуси й яруси дзвіниці */
  const isTower=Math.hypot(o._cx+386.4,o._cz-1432.7)<2;const roofH=o.rs==='hipped'||o.rs==='gambrel'||o.rs==='skillion'?Math.min(3,H*.18):o.rs==='round'?Math.min(3.4,H*.2):o.rs==='mansard'?H*.5:0;
  const wt=y1-roofH;const k=isTower&&y0>=32&&y0<=34?'bf':wt-y0<4?'st':'w';
  if(y0<.1)walls(o.p,-1.5,.6,'pl',3);walls(o.p,y0<.1?.6:y0,wt,k,4);cornice(o.p,wt-.45,.3,.45);
  if(o.rs==='round')barrel(o.p,wt,roofH,'rf');else if(roofH&&o.rs!=='mansard')hip(o.p,wt,roofH,'rf');
  else if(o.rs==='mansard'){/* шатро ярусу: восьмигранна темна піраміда з переламом */const{P,u0,u1,v0,v1}=obb(o.p);const[mx,mz]=P((u0+u1)/2,(v0+v1)/2);const hw=Math.min(u1-u0,v1-v0)/2;A.geo('rf',new THREE.CylinderGeometry(hw*.62,hw*1.02,roofH*.35,8,1,true),new THREE.Matrix4().makeTranslation(mx,Y+wt+roofH*.175,mz).multiply(new THREE.Matrix4().makeRotationY(Math.PI/8)));A.geo('rf',new THREE.CylinderGeometry(hw*.38,hw*.62,roofH*.65,8,1,true),new THREE.Matrix4().makeTranslation(mx,Y+wt+roofH*.675,mz).multiply(new THREE.Matrix4().makeRotationY(Math.PI/8)));
   /* між шатром (55,5 м) і карнизом шпиля (60 м) в OSM порожньо — ліхтарик з вікнами, щоб шпиль не висів */const top=L.find(q=>Math.hypot(q._cx-o._cx,q._cz-o._cz)<1&&q.m>y1);if(top)drum(mx,mz,hw*.38,y1,top.m,'dr')}
  else cap(o.p,wt,'rf');
  if(y0<.1&&o._a>5)addPoly(o.p,o.h,'Благовіщенський собор')}
 /* поясок під шпилем дзвіниці (OSM min_height 60) малюється тут, бо цикл вище будує його від бази */
 const tW=klTex('w'),tD=klTex('d'),tB=klTex('b');const tS=klTex('s');
 const M={w:new THREE.MeshLambertMaterial({map:tW}),dr:new THREE.MeshLambertMaterial({map:tD}),bf:new THREE.MeshLambertMaterial({map:tB}),st:new THREE.MeshLambertMaterial({map:tS}),pl:mat(0x8d8780),wh:mat(0xece5d5),rf:mat(0x32323e),
  dm:pbrMat?pbrMat(0x3c3e44,{metalness:.35,roughness:.5}):mat(0x3c3e44),au:pbrMat?pbrMat(0xd9b13a,{roughness:.3,metalness:.9}):mat(0xd9b13a)};
 const ms=A.done(M,'Благовіщенський собор');window.__BLG={parts:n,meshes:ms.length,y:Y,tris:ms.reduce((s,m)=>s+m.geometry.attributes.position.count/3,0)}}
/* ===== звичайні флагштоки з OSM (D.flags, h<50): щогла 8 м (на даху — 4 м), прапор 1,5 × 1 м. Прапори області й міста — спрощено (поле з гербом-щитом) ===== */
function smallFlagpoles(){const L=(D.flags||[]).filter(f=>!((f.h||0)>=50));if(!L.length)return;const A=klAcc(),out=[];const tx={};
 const tex=f=>{const k=/Ukraine|^UA$/.test(f.c)?'ua':/EU|Europe|European/.test(f.c)?'eu':/oblast/i.test(f.c)?'obl':/Kharkiv/.test(f.c)?'city':'ua';return tx[k]||(tx[k]=canvasTex(96,64,(g,w,h)=>{
  if(k==='ua'){g.fillStyle='#0057b8';g.fillRect(0,0,w,h/2);g.fillStyle='#ffd700';g.fillRect(0,h/2,w,h/2)}else if(k==='eu'){g.fillStyle='#1f3f9a';g.fillRect(0,0,w,h);g.fillStyle='#ffd500';for(let i=0;i<12;i++){const a=i/12*6.283;g.fillRect(w/2+Math.cos(a)*18-2,h/2+Math.sin(a)*18-2,4,4)}}
  else{g.fillStyle=k==='obl'?'#a3264b':'#f4f4f0';g.fillRect(0,0,w,h);g.fillStyle='#2f7d3c';g.beginPath();g.moveTo(w/2-12,h/2-16);g.lineTo(w/2+12,h/2-16);g.lineTo(w/2+12,h/2+4);g.quadraticCurveTo(w/2,h/2+18,w/2-12,h/2+4);g.fill()}}))};
 for(const f of L){let y0=TH(f.x,f.z),H=8;const roof=!!f.roof;if(roof){const b=D.b.find(b=>b.p&&pip(f.x,f.z,b.p));if(b&&b.h){y0=Math.max(y0,THmin(b.p)+b.h);H=4;/* дах буває схилом (rs=many): ставимо на поверхню даху, якщо дім уже в сцені */const rc=new THREE.Raycaster(new THREE.Vector3(f.x,y0+30,f.z),new THREE.Vector3(0,-1,0),0,40);rc.camera=cam;/* без камери промінь падає на хмарці розмови (Sprite) і флагштоки лишались без щогл — прапори висіли (27.12) */const hit=rc.intersectObjects(scene.children,true).find(i=>!/Флагшток|Прапор/.test(i.object.name||''));if(hit&&hit.point.y>y0-2&&hit.point.y<y0+8)y0=hit.point.y}}
  A.geo('m',new THREE.CylinderGeometry(.045,.07,H,8),new THREE.Matrix4().makeTranslation(f.x,y0+H/2,f.z));A.geo('m',new THREE.SphereGeometry(.09,8,6),new THREE.Matrix4().makeTranslation(f.x,y0+H+.05,f.z));
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1),new THREE.MeshLambertMaterial({map:tex(f),side:THREE.DoubleSide}));m.geometry.translate(.8,-.55,0);m.position.set(f.x,y0+H-.1,f.z);m.rotation.y=-.6;m.userData.dr=1;m.userData.pole=[f.x,f.z,y0+H+.05];/* для автотесту «висячі предмети»: прапор тримає щогла (кулька-навершя в цій точці) */m.name='Прапор флагштока';scene.add(m);
  if(!roof)addPoly(Array.from({length:6},(_,i)=>{const a=i/6*Math.PI*2;return[f.x+Math.sin(a)*.25,f.z+Math.cos(a)*.25]}),.7,'Флагшток');out.push({id:f.id,x:f.x,z:f.z,y0,h:H,roof})}
 A.done({m:mat(0xb9bec4)},'Флагшток');window.__FLAGS=out}
/* ===== флагшток 101 м з прапором 22,5 × 15 м ===== */
function bigFlagpole(){if(!HG)return;/* місце — з OSM (man_made=flagpole, height 102, tools/flags.py): центр круглої площадки у сквері біля Сергіївського майдану. Раніше стояв за ручною точкою (−140, 1405), за 89 м (owl 26.12 «И флагшток ты не там поставил») */
 const F0=(D.flags||[]).find(f=>(f.h||0)>=50);if(!F0)console.error('flags: нема 101-метрового флагштока в D.flags');const x=F0?F0.x:-140,z=F0?F0.z:1405,Hm=101,y0=TH(x,z);const A=klAcc();try{smallFlagpoles()}catch(e){console.error('flags',e)}
 /* щогла: 10 конічних секцій (оцинкована сталь), на стиках — кільця */
 const R0=.7,R1=.24,S=10;for(let i=0;i<S;i++){const a=i/S,b=(i+1)/S,ra=R0+(R1-R0)*a,rb=R0+(R1-R0)*b;A.geo('m',new THREE.CylinderGeometry(rb,ra,Hm/S,20,1,true),new THREE.Matrix4().makeTranslation(x,y0+Hm*(a+b)/2,z));if(i)A.geo('m',new THREE.CylinderGeometry(ra+.05,ra+.05,.35,20),new THREE.Matrix4().makeTranslation(x,y0+Hm*a,z))}
 A.geo('m',new THREE.SphereGeometry(.42,12,8),new THREE.Matrix4().makeTranslation(x,y0+Hm+.25,z));
 /* фундамент: гранітна тумба, чотири прожектори знизу */
 A.geo('g',new THREE.CylinderGeometry(2.2,2.5,.7,28),new THREE.Matrix4().makeTranslation(x,y0+.25,z));A.geo('g',new THREE.CylinderGeometry(1.15,1.3,1.2,20),new THREE.Matrix4().makeTranslation(x,y0+.9,z));
 for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;A.geo('s',new THREE.BoxGeometry(.5,.35,.5),new THREE.Matrix4().makeTranslation(x+Math.sin(a)*1.75,y0+.75,z+Math.cos(a)*1.75))}
 const ms=A.done({m:pbrMat?pbrMat(0xc5cacf,{metalness:.85,roughness:.32}):mat(0xc5cacf),g:mat(0x77736d),s:mat(0x2c2f33)},'Флагшток');
 addPoly(Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return[x+Math.sin(a)*2.5,z+Math.cos(a)*2.5]}),.7,'Флагшток');
 /* прапор: синя і жовта смуги; хвилі рахуються на процесорі (≈700 вершин), лише коли видно */
 const t=canvasTex(256,170,(g,w,h)=>{g.fillStyle='#0057b8';g.fillRect(0,0,w,h/2);g.fillStyle='#ffd700';g.fillRect(0,h/2,w,h/2)});t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;
 const FW=22.5,FH=15,geo=new THREE.PlaneGeometry(FW,FH,32,16);geo.translate(FW/2+.35,-FH/2,0);const base=geo.attributes.position.array.slice();
 const fm=new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0});const fl=new THREE.Mesh(geo,fm);fl.position.set(x,y0+Hm-.6,z);fl.castShadow=true;fl.userData.dr=1;fl.name='Прапор флагштока';fl.frustumCulled=false;scene.add(fl);
 /* загороджувальний вогонь на верхівці (червоний, блимає вночі) */
 const av=new THREE.Mesh(new THREE.SphereGeometry(.28,8,6),new THREE.MeshBasicMaterial({color:0xff2010}));av.position.set(x,y0+Hm+.75,z);av.userData.dr=1;av.name='Вогонь флагштока';scene.add(av);
 KL.flag={fl,geo,base,fm,av,x,z,y0,t:0,yaw:0};window.__FLAG={h:Hm,w:FW,fh:FH,x,z,y0,meshes:ms.length,osm:F0?F0.id:null}}
function klTick(dt){const F=KL.flag;if(!F)return;F.t+=dt;const on=(typeof LC!=='undefined'&&LC.on)||0;F.fm.emissiveIntensity=.42*on;
 /* вогонь: удень — тьмяний, уночі — блимає раз на 1,5 с */F.av.visible=on>.2?(F.t%1.5)<.75:true;F.av.material.color.setHex(on>.2?0xff2010:0x8a2a22);
 const cp=cam.position,d=Math.hypot(cp.x-F.x,cp.z-F.z);if(d>900)return;if(d>350&&((F.n=(F.n||0)+1)%3))return;
 /* вітер: напрямок повільно гуляє, прапор розвертається за ним */const wy=-.6+Math.sin(F.t*.021)*.5+Math.sin(F.t*.0063)*.3;F.yaw+=(wy-F.yaw)*Math.min(1,dt*.5);F.fl.rotation.y=F.yaw;
 const p=F.geo.attributes.position.array,b=F.base,t=F.t;for(let i=0;i<p.length;i+=3){const x=b[i],y=b[i+1],u=Math.min(1,x/22.5);const a=u*(1.1+.5*Math.sin(t*.7));
  p[i+2]=Math.sin(x*.42-t*3.1+y*.07)*a+Math.sin(x*.9-t*5.3)*a*.22;p[i]=x-u*u*.9*(1+.3*Math.sin(t*1.3));p[i+1]=y-u*u*.9*(.6+.4*Math.sin(t*.9+x*.2))}
 F.geo.attributes.position.needsUpdate=true;F.geo.computeVertexNormals()}
