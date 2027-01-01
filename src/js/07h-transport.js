/* ===== 07h-transport: справжні харківські трамвай Tatra T3 і тролейбуси «Богдан» Т70117 та ПТС-12 — зовні й усередині (28.12.2026, owl:
   «в ужасном мультяшном виде остались вагоны метро, трамваи и троллейбусы»). Фото owl (kharkiv-visual/transport-2026-12-28) — лише зразок форми й кольорів.
   Розміри: Tatra T3 — кузов 14,0 × 2,5 м (з буферами 15,1), висота 3,05 м, 3 двері праворуч; «Богдан» Т70117 і ПТС-12 — 12,0 × 2,55 м, низька підлога, 3 двері.
   Детальна модель (кузов, салон, двері, пасажири) — лише ближче TRV.R(); далі лишається проста форма з 07 (c.proc). Салон і пасажири — ближче TRV.RI().
   Координати групи машини: x — упоперек (праворуч, з боку дверей, — це −x), y — угору, z — уздовж (перед — +z). ===== */
const TRV={on:!/notrx/.test(location.search),list:[],G:{},R:()=>MOB?75:140,RI:()=>MOB?32:50,t:0,stat:{built:0}};window.__TRV=TRV;TRV.met=()=>typeof MET!=='undefined'?MET:null;TRV.car=()=>inCar/* для автотесту transport: const-змінні гри сторінці тесту не видно */;

/* ---------- набір трикутників: на кожен ключ матеріалу — позиції, нормалі, кольори вершин (лінійні), uv за головною віссю грані ---------- */
function trKit(){const M={},o=k=>M[k]||(M[k]={p:[],n:[],c:[],u:[]}),CC={},C=new THREE.Color();
 const col=h=>{if(Array.isArray(h))return h;if(CC[h])return CC[h];C.set(h);C.convertSRGBToLinear();return CC[h]=[C.r,C.g,C.b]};
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const K={M,col,
  /* чотирикутник a b c d; hint — куди має дивитися лице (порядок вершин перевертаємо самі); ns — гладкі нормалі вершин (необов'язково) */
  quad(k,a,b,c,d,cl,hint,ns){let f=crs(sub(b,a),sub(c,a));if(Math.hypot(...f)<1e-9)f=crs(sub(c,a),sub(d,a));f=nrm(f);let V=[a,b,c,d],N=ns;if(hint&&dot(f,hint)<0){V=[a,d,c,b];if(ns)N=[ns[0],ns[3],ns[2],ns[1]];f=[-f[0],-f[1],-f[2]]}
   const q=o(k),cc=col(cl),ax=Math.abs(f[0]),ay=Math.abs(f[1]),az=Math.abs(f[2]),uv=p=>ax>=ay&&ax>=az?[p[2],p[1]]:ay>=az?[p[0],p[2]]:[p[0],p[1]];
   for(const i of[0,1,2,0,2,3]){const p=V[i];q.p.push(p[0],p[1],p[2]);let n=N?N[i]:f;if(N&&dot(n,f)<0)n=[-n[0],-n[1],-n[2]];q.n.push(n[0],n[1],n[2]);q.c.push(cc[0],cc[1],cc[2]);const u=uv(p);q.u.push(u[0],u[1])}},
  tri(k,a,b,c,cl,hint){K.quad(k,a,b,c,c,cl,hint)},
  /* прямокутна коробка за центром і розмірами; skip — рядок граней, яких не треба ('px nx py ny pz nz') */
  box(k,cx,cy,cz,sx,sy,sz,cl,skip){const x0=cx-sx/2,x1=cx+sx/2,y0=cy-sy/2,y1=cy+sy/2,z0=cz-sz/2,z1=cz+sz/2,s=skip||'';
   if(!s.includes('px'))K.quad(k,[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1],cl,[1,0,0]);if(!s.includes('nx'))K.quad(k,[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1],cl,[-1,0,0]);
   if(!s.includes('py'))K.quad(k,[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],cl,[0,1,0]);if(!s.includes('ny'))K.quad(k,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],cl,[0,-1,0]);
   if(!s.includes('pz'))K.quad(k,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],cl,[0,0,1]);if(!s.includes('nz'))K.quad(k,[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],cl,[0,0,-1])},
  /* труба від a до b радіусом r на n граней (поручні, штанги, стійки) */
  tube(k,a,b,r,n,cl,caps){const d=nrm(sub(b,a)),t=Math.abs(d[1])<.9?[0,1,0]:[1,0,0],u=nrm(crs(d,t)),v=crs(d,u);const R=i=>{const an=i/n*Math.PI*2,cs=Math.cos(an),sn=Math.sin(an);return[u[0]*cs+v[0]*sn,u[1]*cs+v[1]*sn,u[2]*cs+v[2]*sn]};
   for(let i=0;i<n;i++){const e=R(i),f=R(i+1),P=(p,w)=>[p[0]+w[0]*r,p[1]+w[1]*r,p[2]+w[2]*r];K.quad(k,P(a,e),P(b,e),P(b,f),P(a,f),cl,[(e[0]+f[0])/2,(e[1]+f[1])/2,(e[2]+f[2])/2],[e,e,f,f])}
   if(caps)for(const[p,s]of[[a,-1],[b,1]])for(let i=0;i<n;i++){const e=R(i),f=R(i+1);K.tri(k,p,[p[0]+e[0]*r,p[1]+e[1]*r,p[2]+e[2]*r],[p[0]+f[0]*r,p[1]+f[1]*r,p[2]+f[2]*r],cl,[d[0]*s,d[1]*s,d[2]*s])}},
  /* круг (фара) у площині з нормаллю nn */
  disc(k,c,nn,r,n,cl){const d=nrm(nn),t=Math.abs(d[1])<.9?[0,1,0]:[1,0,0],u=nrm(crs(d,t)),v=crs(d,u);for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2;K.tri(k,c,[c[0]+(u[0]*Math.cos(a0)+v[0]*Math.sin(a0))*r,c[1]+(u[1]*Math.cos(a0)+v[1]*Math.sin(a0))*r,c[2]+(u[2]*Math.cos(a0)+v[2]*Math.sin(a0))*r],[c[0]+(u[0]*Math.cos(a1)+v[0]*Math.sin(a1))*r,c[1]+(u[1]*Math.cos(a1)+v[1]*Math.sin(a1))*r,c[2]+(u[2]*Math.cos(a1)+v[2]*Math.sin(a1))*r],cl,d)}}};
 return K}
/* зібрати набір у BufferGeometry з групами (по групі на ключ із keys) */
function trGeo(K,keys){const P=[],N=[],C=[],U=[],gr=[];let at=0;keys.forEach((k,mi)=>{const q=K.M[k];if(!q||!q.p.length)return;const n=q.p.length/3;P.push(...q.p);N.push(...q.n);C.push(...q.c);U.push(...q.u);gr.push([at,n,mi]);at+=n});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
 for(const[s,n,mi]of gr)g.addGroup(s,n,mi);g.computeBoundingSphere();g.userData.tris=at/3;return g}

/* ---------- матеріали (спільні для всіх машин) ---------- */
function trMats(){if(TRV.MT)return TRV.MT;const BM=LITE?THREE.MeshPhongMaterial:THREE.MeshStandardMaterial,L=LITE?THREE.MeshLambertMaterial:THREE.MeshStandardMaterial;
 const tex=(w,h,f,rep)=>{const t=canvasTex(w,h,f);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep,rep);t.anisotropy=MOB?2:4;return t};const r=mulberry(2812);
 /* тканина сидінь: синя з жовтими й блакитними цятками (Tatra T3, фото) і темна з різнокольоровим візерунком («Богдан», фото) — колір вершин множить текстуру */
 const fab=tex(128,128,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const v=r();g.fillStyle=v<.22?'#fff0a8':v<.45?'#c8dcff':v<.8?'#8a96b4':'#ffffff';g.fillRect(r()*w,r()*h,1,1+(r()<.3?1:0))}},5);
 const flo=tex(64,64,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=8){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,y,w,3)}for(let i=0;i<300;i++){const q=200+r()*55|0;g.fillStyle=`rgb(${q},${q},${q})`;g.fillRect(r()*w,r()*h,1,1)}},2);
 const o={vertexColors:true};const MT={
  b:LIN(new BM(Object.assign({},o,LITE?{shininess:70,specular:0x777777}:{metalness:.3,roughness:.34,envMapIntensity:.9}))),
  m:LIN(new L(Object.assign({},o,LITE?{}:{metalness:.1,roughness:.82}))),
  e:new THREE.MeshBasicMaterial(o),
  i:LIN(new L(Object.assign({},o,LITE?{}:{metalness:.05,roughness:.75}))),
  f:LIN(new L(Object.assign({},o,{map:fab},LITE?{}:{roughness:.95}))),
  fl:LIN(new L(Object.assign({},o,{map:flo},LITE?{}:{roughness:.85}))),
  ch:LIN(new BM(Object.assign({},o,LITE?{shininess:90,specular:0xaaaaaa}:{metalness:.85,roughness:.25}))),
  /* скло: зблизька — світле, крізь нього видно салон і людей; далі (салону вже немає) — темне, як у тонованих вікон */
  gN:LIN(new BM(Object.assign({color:0x223038,transparent:true,opacity:.26,depthWrite:false},LITE?{shininess:100,specular:0xffffff}:{metalness:.1,roughness:.06,envMapIntensity:1.2}))),
  gF:LIN(new BM(Object.assign({color:0x1a242c,transparent:true,opacity:.86,depthWrite:false},LITE?{shininess:100,specular:0xffffff}:{metalness:.1,roughness:.06,envMapIntensity:1.2})))};
 /* салон у тіні даху: світла менше, ніж на борту (інакше синій світився, 28.12) */for(const k of['i','f','fl'])MT[k].color.setScalar(.62);
 for(const k of['gN','gF'])MT[k].side=THREE.DoubleSide;MT.i.side=THREE.DoubleSide;
 MT.gT=MT.gN.clone();MT.gT.opacity=.5;MT.gT.color.copy(MT.gF.color);/* тонована смуга вікон «Богдана» й ПТС */MT.ext=[MT.b,MT.m,MT.e,MT.ch,MT.gN];MT.extT=[MT.b,MT.m,MT.e,MT.ch,MT.gT];MT.extF=[MT.b,MT.m,MT.e,MT.ch,MT.gF];MT.int=[MT.i,MT.f,MT.fl,MT.e,MT.ch];return TRV.MT=MT}
const TR_EXT=['b','m','e','ch','g'],TR_INT=['i','f','fl','ie','ich'];

/* ---------- кузов: контур у плані (прямокутник із заокругленими кутами rf/rb), витягнутий смугами по висоті; у смугах вікон — скло, в отворах дверей — нічого.
   Зовнішня оболонка й внутрішня (на th усередину), на краях вікон і дверей — укоси між ними ---------- */
function trHull(KE,KI,P){const Lh=P.L/2,Wh=P.W/2,rf=P.rf,rb=P.rb,th=P.th||.06,S=P.tumble||(()=>1),LE=P.lean||(()=>0);
 /* точки контуру: бік +x ззаду наперед, передній край, бік −x спереду назад, задній край */
 const pts=[],arc=(cx,cz,r,a0,a1,side)=>{const n=Math.max(3,Math.ceil(r/.12));for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;pts.push({x:cx+Math.cos(a)*r,z:cz+Math.sin(a)*r,nx:Math.cos(a),nz:Math.sin(a),s:side})}};
 const brk=(lst,z0,z1)=>{const s=new Set([z0,z1]);for(const[a,b]of lst){if(a>z0&&a<z1)s.add(a);if(b>z0&&b<z1)s.add(b)}const A=[...s].sort((a,b)=>a-b),R=[A[0]];for(let i=1;i<A.length;i++){const n=Math.ceil((A[i]-A[i-1])/1.2);for(let j=1;j<=n;j++)R.push(A[i-1]+(A[i]-A[i-1])*j/n)}return R};
 const doorsI=(P.doors||[]).map(([zc,w])=>[zc-w/2,zc+w/2]),winL=P.winL||[],winR=P.winR||[];
 arc(Wh-rb,-Lh+rb,rb,-Math.PI/2,0,'B');for(const z of brk(winL.concat(P.zcut||[]),-Lh+rb,Lh-rf).slice(1,-1))pts.push({x:Wh,z,nx:1,nz:0,s:'L'});arc(Wh-rf,Lh-rf,rf,0,Math.PI/2,'F');
 arc(-(Wh-rf),Lh-rf,rf,Math.PI/2,Math.PI,'F');for(const z of brk(winR.concat(doorsI,P.zcut||[]),-Lh+rb,Lh-rf).slice(1,-1).reverse())pts.push({x:-Wh,z,nx:-1,nz:0,s:'R'});arc(-(Wh-rb),-Lh+rb,rb,Math.PI,Math.PI*1.5,'B');
 pts.push(pts[0]);
 const inI=(z,L)=>L.some(([a,b])=>z>a+1e-4&&z<b-1e-4);
 /* що в цьому місці смуги: 'w' стіна, 'g' скло, 'o' отвір дверей */
 const kind=(p,q,b)=>{const mx=(p.x+q.x)/2,mz=(p.z+q.z)/2;if(b.y1<=P.doorTop+1e-4&&p.s==='R'&&q.s==='R'&&inI(mz,doorsI))return'o';if(!b.win)return'w';
  if(p.s==='L'&&q.s==='L')return inI(mz,winL)?'g':'w';if(p.s==='R'&&q.s==='R')return inI(mz,winR)?'g':'w';
  const F=mz>0,E=F?P.wsF:P.wsB;if(!E||b.y0<E[1]-1e-4||b.y1>E[2]+1e-4)return'w';return Math.abs(mx)<E[0]?'g':'w'};
 const at=(p,y,ins)=>{const s=S(y),e=(p.s==='F'?LE(y,1):p.s==='B'?LE(y,-1):0)+(p.z>Lh-rf-.01?LE(y,1)*0:0);return[(p.x-(ins?p.nx*th:0))*s,y,p.z+(p.s==='F'?e:p.s==='B'?-e:0)-(ins?p.nz*th:0)]};
 for(const b of P.bands){for(let i=0;i+1<pts.length;i++){const p=pts[i],q=pts[i+1];if(Math.hypot(p.x-q.x,p.z-q.z)<1e-4)continue;const k=kind(p,q,b);if(k==='o')continue;
   const a=at(p,b.y0),bb=at(q,b.y0),c=at(q,b.y1),d=at(p,b.y1),ns=[[p.nx,0,p.nz],[q.nx,0,q.nz],[q.nx,0,q.nz],[p.nx,0,p.nz]],hint=[(p.nx+q.nx)/2,0,(p.nz+q.nz)/2];
   if(k==='g'){const gi=(pp,y)=>{const v=at(pp,y);return[v[0]-pp.nx*.025,v[1],v[2]-pp.nz*.025]};KE.quad('g',gi(p,b.y0),gi(q,b.y0),gi(q,b.y1),gi(p,b.y1),0xffffff,hint);
    /* укоси вікна: підвіконня й верх */const ai=at(p,b.y0,1),bi=at(q,b.y0,1),ci=at(q,b.y1,1),di=at(p,b.y1,1);KE.quad('m',a,bb,bi,ai,P.jamb||0x222528,[0,1,0]);KE.quad('m',d,c,ci,di,P.jamb||0x222528,[0,-1,0]);continue}
   KE.quad(b.k||'b',a,bb,c,d,b.c,hint,ns);if(KI&&b.ci!=null){const ai=at(p,b.y0,1),bi=at(q,b.y0,1),ci=at(q,b.y1,1),di=at(p,b.y1,1);KI.quad('i',ai,bi,ci,di,b.ci,[-hint[0],0,-hint[2]])}}
  /* укоси на межах вікон і дверей (стіна ↔ скло/отвір) */
  for(let i=1;i+1<pts.length;i++){const p0=pts[i-1],p=pts[i],q=pts[i+1];const k0=kind(p0,p,b),k1=kind(p,q,b);if((k0==='w')===(k1==='w')&&k0!=='o'&&k1!=='o')continue;if(k0===k1)continue;
   const a=at(p,b.y0),d=at(p,b.y1),ai=at(p,b.y0,1),di=at(p,b.y1,1);KE.quad('m',a,d,di,ai,P.jamb||0x222528,[q.x-p0.x,0,q.z-p0.z].map(v=>v*(k0==='w'?1:-1)))}}
 /* дах: дуга впоперек по всій довжині; край даху = верхній край контуру */
 const yr=P.bands[P.bands.length-1].y1,hwz=z=>{if(z>Lh-rf){const d=z-(Lh-rf);return Wh-rf+Math.sqrt(Math.max(0,rf*rf-d*d))}if(z<-Lh+rb){const d=-Lh+rb-z;return Wh-rb+Math.sqrt(Math.max(0,rb*rb-d*d))}return Wh};
 const zs=[];{const n1=6;for(let i=0;i<=n1;i++)zs.push(-Lh+rb*(1-Math.cos(i/n1*Math.PI/2)));const nm=Math.ceil((P.L-rf-rb)/1.5);for(let i=1;i<nm;i++)zs.push(-Lh+rb+(P.L-rf-rb)*i/nm);for(let i=0;i<=n1;i++)zs.push(Lh-rf+rf*Math.sin(i/n1*Math.PI/2))}
 const nu=8,sR=S(yr),cr=P.crown||.1,rz=z=>z+(z>Lh-rf?LE(yr,1):z<-Lh+rb?-LE(yr,-1):0);
 const R=(u,z,dn)=>{const hw=hwz(z)*sR,x=(u*2-1)*hw,t=x/(Wh*sR);return[x,yr+cr*(1-t*t)-(dn||0),rz(z)]};
 for(let j=0;j+1<zs.length;j++)for(let i=0;i<nu;i++){const a=R(i/nu,zs[j]),b=R((i+1)/nu,zs[j]),c=R((i+1)/nu,zs[j+1]),d=R(i/nu,zs[j+1]);KE.quad(P.roofK||'b',a,b,c,d,P.roof,[0,1,0]);
  if(KI){const ai=R(i/nu,zs[j],.07),bi=R((i+1)/nu,zs[j],.07),ci=R((i+1)/nu,zs[j+1],.07),di=R(i/nu,zs[j+1],.07);KI.quad('i',ai,bi,ci,di,P.ceil,[0,-1,0])}}
 /* дно */const yb=P.bands[0].y0;KE.quad('m',[-Wh+.05,yb,-Lh+.05],[Wh-.05,yb,-Lh+.05],[Wh-.05,yb,Lh-.05],[-Wh+.05,yb,Lh-.05],0x1d1f21,[0,-1,0]);
 return{hwz,yr}}

/* сидіння: каркас + подушка й спинка з тканини; dir — куди дивиться (+1 уперед) */
function trSeat(KI,x,yf,z,dir,sh,fb,w){w=w||.46;const h=yf+.45,d=dir;KI.box('i',x,h-.04,z,w,.06,.44,sh);KI.box('f',x,h+.015,z,w-.02,.06,.42,fb);
 KI.quad('i',[x-w/2,h,z-d*.2],[x+w/2,h,z-d*.2],[x+w/2,h+.6,z-d*.27],[x-w/2,h+.6,z-d*.27],sh,[0,0,-d]);KI.quad('f',[x-w/2+.02,h+.05,z-d*.17],[x+w/2-.02,h+.05,z-d*.17],[x+w/2-.02,h+.58,z-d*.24],[x-w/2+.02,h+.58,z-d*.24],fb,[0,0,d]);
 KI.box('i',x,(yf+h-.07)/2,z,.06,h-.07-yf,.06,0x4a4e52)}

/* ---------- Tatra T3 (Харків): червоний низ, кремовий верх, кремова смуга внизу; салон синій, сидіння в синю тканину з жовтими цятками, червоні поручні біля дверей ---------- */
function trBuildT3(){const KE=trKit(),KI=trKit(),L=14,W=2.5,Lh=7,Wh=1.25,RED=0xb8141f,CRM=0xefe6cc,BLU=0x34508c,yf=.88,doorTop=2.6;
 const doors=[[5.25,1.0],[-.15,1.3],[-5.45,1.3]],winL=[[5.45,6.1]],winR=[[5.95,6.1]];for(let z=4.95;z-1.02>-6.15;z-=1.17)winL.push([z-1.02,z]);
 {let z=4.6;while(z-1.0>-6.15){const a=z-1.0,b=z;if(!doors.some(([c,w])=>b>c-w/2-.12&&a<c+w/2+.12))winR.push([a,b]);z-=1.17}}
 const P={L,W,rf:.95,rb:.95,th:.06,doorTop,doors,winL,winR,wsF:[1.02,1.58,2.6],wsB:[.92,1.78,2.6],crown:.22,roof:0xdcd6c4,ceil:0xe9e4d4,jamb:0x2a2c2e,
  tumble:y=>y<1.8?1:1-.035*(y-1.8),lean:(y,e)=>e>0?(y<1.58?.05*(1.58-y)/1.1:-.13*(y-1.58)):(y<1.78?0:-.08*(y-1.78)),
  bands:[{y0:.42,y1:.58,c:CRM,ci:0x3a3d40},{y0:.58,y1:1.0,c:RED,ci:BLU},{y0:1.0,y1:1.58,c:RED,ci:BLU},{y0:1.58,y1:1.78,c:RED,ci:BLU,win:1},{y0:1.78,y1:2.6,c:CRM,ci:BLU,win:1},{y0:2.6,y1:2.76,c:CRM,ci:0xe9e4d4}]};
 const H=trHull(KE,KI,P);
 /* бампери, зчіпка, фари, номер, табло маршруту на даху, склоочисник, дзеркало */
 for(const e of[1,-1]){const z=e*(Lh+.07);KE.box('b',0,.52,z,1.85,.16,.18,CRM);KE.box('m',0,.4,e*(Lh+.3),.25,.14,.5,0x2a2c2e);
  for(const s of[-1,1]){if(e>0){KE.disc('ch',[s*.62,1.12,Lh+.055],[0,0,1],.13,14,0xd8dadc);KE.disc('e',[s*.62,1.12,Lh+.062],[0,0,1],.1,14,0xfff4d6)}else{KE.box('e',s*.72,1.05,-Lh-.05,.14,.22,.03,0xd0201a);KE.box('e',s*.72,1.32,-Lh-.03,.14,.1,.03,0xffb030)}}}
 KE.box('m',.1,1.62,Lh-.02,.04,.62,.03,0x111111);KE.box('m',-(Wh+.12),2.05,Lh-.6,.06,.34,.16,0x1a1a1a);KE.box('m',-(Wh+.06),2.05,Lh-.45,.12,.03,.03,0x1a1a1a);
 /* табло з номером маршруту над лобовим склом (фото: біла «5») — коробка; напис — окрема площина */
 for(const e of[1,-1])KE.box('b',0,2.98,e*(Lh-.38),.95,.36,.34,CRM);
 /* дах: короб резисторів і пантограф (фото: темно-червоний, ромб) */
 KE.box('b',0,2.98,-1.2,1.3,.22,3.4,0x8b9195);KE.box('b',0,2.92,2.2,1.4,.12,1.2,0x8b9195);
 {const PG=0x7a1c1c,y0=3.05,yh=4.82,zc=2.2;for(const s of[-1,1]){KE.tube('m',[s*.55,y0,zc-.55],[s*.55,y0+.55,zc+.35],.025,5,PG);KE.tube('m',[s*.55,y0+.55,zc+.35],[s*.55,yh-.05,zc-.1],.022,5,PG);KE.tube('m',[s*.55,y0,zc+.55],[s*.55,y0+.55,zc+.35],.025,5,PG)}
  KE.tube('m',[-.55,y0+.55,zc+.35],[.55,y0+.55,zc+.35],.02,5,PG);KE.tube('m',[-.7,yh,zc-.1],[.7,yh,zc-.1],.03,6,0x2a2a2a);KE.box('m',0,y0-.02,zc,1.3,.06,1.3,0x3a3a3a);for(const s of[-1,1])KE.box('m',s*.62,y0+.08,zc,.12,.12,.12,0x222222)}
 /* візки: рама й колеса (діаметр 0,7 м), колісна база візка 1,9 м, між візками 7,5 м */
 for(const bz of[3.75,-3.75]){KE.box('m',0,.47,bz,1.7,.26,2.6,0x26292c);for(const ax of[-.95,.95])for(const s of[-1,1]){KE.tube('m',[s*.62,.35,bz+ax],[s*.76,.35,bz+ax],.35,12,0x3a3c3e,1);KE.tube('ch',[s*.77,.35,bz+ax],[s*.8,.35,bz+ax],.12,8,0x9a9ea2,1)}}
 /* бічний номер під вікнами біля кабіни — площина окремо; світлові смуги ліхтарів-покажчиків */
 /* салон */const Wi=Wh-.08,flc=0x5d6266;
 {const zz=[-Lh+.75,Lh-1.55];for(let z=zz[0];z<zz[1]-.01;z+=.5){const z1=Math.min(zz[1],z+.5);const dz=doors.find(([c,w])=>z1>c-w/2-.05&&z<c+w/2+.05);const x0=dz?-Wi+.55:-Wi;KI.quad('fl',[x0,yf,z],[Wi,yf,z],[Wi,yf,z1],[x0,yf,z1],flc,[0,1,0])}
  KI.quad('fl',[-Wi+.3,yf,Lh-1.55],[Wi-.3,yf,Lh-1.55],[Wi-.3,yf,Lh-.75],[-Wi+.3,yf,Lh-.75],flc,[0,1,0]);KI.quad('fl',[-Wi+.3,yf,-Lh+.75],[Wi-.3,yf,-Lh+.75],[Wi-.3,yf,-Lh+.2],[-Wi+.3,yf,-Lh+.2],flc,[0,1,0])}
 /* сходинки в дверях */for(const[c,w]of doors){for(const[y,dx]of[[.62,.18],[.76,.36]])KI.box('fl',-Wi+dx/2+.02,y,c,dx,.04,w-.04,0x6a6f73);KI.box('i',-Wi+.56,(yf+.42)/2,c,.02,yf-.42,w-.04,0x3a3d40);KI.box('i',-Wi+.2,(.62+.42)/2,c,.02,.2,w-.04,0x3a3d40)}
 /* перегородка кабіни з дверцятами, пульт, крісло водія */
 KI.box('i',-.6,1.75,Lh-1.55,1.3,1.75,.04,BLU,'');KI.box('i',.85,1.15,Lh-1.55,.7,.55,.04,BLU);KI.box('i',.85,2.35,Lh-1.55,.7,.5,.04,BLU);KI.box('i',0,1.32,Lh-.55,2.1,.18,.45,0x23272b);KI.box('i',0,1.1,Lh-.5,1.6,.42,.3,0x30353a);
 KI.box('i',.1,1.33,Lh-1.05,.5,.08,.5,0x22262a);KI.box('i',.1,1.7,Lh-1.3,.5,.62,.08,0x22262a);
 /* сидіння 1+1 уперед: ліворуч (+x) — по всій довжині, праворуч — між дверима */const seats=[],SH=0x2a4fa0,FB=0x2d58b8;
 for(let z=4.55;z>-6.4;z-=.82){seats.push([Wi-.36,z]);if(!doors.some(([c,w])=>Math.abs(z-c)<w/2+.55))seats.push([-Wi+.36,z])}
 for(const[x,z]of seats)trSeat(KI,x,yf,z,1,SH,FB,.46);
 /* поручні: червоні стійки біля дверей і через ряд, світлі повздовжні під стелею */
 const RP=0xc41e24,yc=H.yr+.1;for(const[c,w]of doors)for(const e of[-1,1])KI.tube('ich',[-Wi+.6,yf,c+e*(w/2+.06)],[-Wi+.6,2.55,c+e*(w/2+.06)],.022,6,RP,1);
 for(const[x,z]of seats.filter((q,i)=>i%3===0))KI.tube('ich',[x>0?x-.27:x+.27,yf+.45,z+.2],[x>0?x-.27:x+.27,2.55,z+.2],.02,6,RP,1);
 for(const s of[-1,1])KI.tube('ich',[s*.5,2.48,-Lh+1],[s*.5,2.48,Lh-1.7],.018,6,0xc8ccd0,1);
 /* світильники на стелі */for(const s of[-1,1])KI.box('ie',s*.42,yc-.05,-0.4,.16,.02,L-3.2,0xfffbea);
 const stand=[[-.15,1.4],[.2,.6],[-.3,-1.7],[.1,-3.2],[-.2,3.3],[.25,-4.6]].map(([x,z])=>[x,yf,z]);
 return{KE,KI,seats:seats.map(([x,z])=>[x,yf,z,0]),stand,doors,yf,doorTop,fold:1,leaf:{y0:.45,y1:doorTop-.03,c:CRM,lo:RED,gl:[1.2,2.48]},drv:[.1,yf,Lh-1.12],dz:Lh-1.55}}

/* ---------- «Богдан» Т70117 і ПТС-12: зелений низ, чорна смуга тонованих вікон, світлий (Богдан) або зелений (ПТС) обтічник на даху; низька підлога, жовті поручні ---------- */
function trBuildTroll(v){const KE=trKit(),KI=trKit(),L=12,W=2.55,Lh=6,Wh=1.275,pts=v==='p',GR=pts?0x3ea84a:0x5fc23c,BK=0x121518,TOP=pts?0x2f8a3c:0xcfe8c6,yf=.38,doorTop=2.72,WX=[3.35,-2.85];
 const doors=[[4.95,1.15],[.45,1.3],[-4.3,1.25]],winL=[],winR=[];
 {let z=5.72;winL.push([4.5,z]);for(z=4.38;z-1.3>-5.75;z-=1.42)winL.push([z-1.3,z]);if(z>-5.6)winL.push([-5.72,z])}
 {const zz=[[5.72,5.6],[4.3,1.15],[-.25,-3.6],[-4.98,-5.72]];for(const[b,a]of zz){if(b-a<.25)continue;const n=Math.max(1,Math.round((b-a)/1.42));for(let i=0;i<n;i++){const z1=b-(b-a)*i/n,z0=b-(b-a)*(i+1)/n;winR.push([z0+.04,z1-.04])}}}
 /* колісні ніші — смуги стіни низу зі «сходинками» (виглядає як арка) */
 const P={L,W,rf:.24,rb:.22,th:.06,doorTop,doors,winL,winR,wsF:[1.18,1.0,2.72],wsB:[.95,1.85,2.62],crown:.07,roof:pts?0x2f8a3c:0xe8efe6,zcut:WX.flatMap(w=>[[w-.64,w+.64],[w-.58,w+.58],[w-.42,w+.42]])/* межі колісних ніш — стіна ділиться саме по них */,ceil:0xe9ebe6,jamb:0x15181a,
  tumble:y=>y<2.6?1:1-.04*(y-2.6),lean:(y,e)=>e>0?(y<1.0?.04*(1-y):-.06*(y-1.0)):0,
  bands:[{y0:.3,y1:.6,c:GR,ci:0x2a2d30},{y0:.6,y1:.85,c:GR,ci:0x2a2d30},{y0:.85,y1:1.0,c:GR,ci:0xc9cdc8},{y0:1.0,y1:1.85,c:BK,ci:0x2a2e31,win:1},{y0:1.85,y1:2.72,c:BK,ci:0x2a2e31,win:1},{y0:2.72,y1:2.92,c:pts?GR:GR,ci:0xd9dcd8}]};
 /* колісні ніші: вирізаємо стіну низу навпроти коліс (окремий прохід — простіше, ніж у trHull) */
 const KE2=trKit(),H=trHull(KE2,KI,P);
 for(const k in KE2.M){const q=KE2.M[k],o=KE.M[k]||(KE.M[k]={p:[],n:[],c:[],u:[]});for(let t=0;t<q.p.length/9;t++){let cz=0,cy=0,sx=0;for(let j=0;j<3;j++){cz+=q.p[t*9+j*3+2]/3;cy+=q.p[t*9+j*3+1]/3;sx+=Math.abs(q.p[t*9+j*3])/3}
   if(sx>Wh-.1&&WX.some(w=>{const half=cy<.6?.64:cy<.85?.58:cy<1.0?.42:0;return Math.abs(cz-w)<half}))continue;for(let j=0;j<9;j++)o.p.push(q.p[t*9+j]),o.n.push(q.n[t*9+j]),o.c.push(q.c[t*9+j]);for(let j=0;j<6;j++)o.u.push(q.u[t*6+j])}}
 for(const w of WX)for(const s of[-1,1]){/* чорна ніша: стелька й стінки */KE.quad('m',[s*Wh,1.0,w-.42],[s*(Wh-.32),1.0,w-.42],[s*(Wh-.32),1.0,w+.42],[s*Wh,1.0,w+.42],0x141516,[0,-1,0]);
  for(const[y0,y1,h]of[[.3,.6,.64],[.6,.85,.58],[.85,1.0,.42]])for(const e of[-1,1])KE.quad('m',[s*Wh,y0,w+e*h],[s*(Wh-.32),y0,w+e*h],[s*(Wh-.32),y1,w+e*h],[s*Wh,y1,w+e*h],0x141516,[0,0,-e]);KE.quad('m',[s*(Wh-.32),.3,w-.64],[s*(Wh-.32),1.0,w-.64],[s*(Wh-.32),1.0,w+.64],[s*(Wh-.32),.3,w+.64],0x141516,[-s,0,0])}
 /* перед: бампер, фари в чорних «лінзах», номер; ззаду ліхтарі; дзеркала-«роги» */
 KE.box('m',0,.38,Lh+.04,W-.2,.18,.12,0x2a2d30);KE.box('m',0,.38,-Lh-.04,W-.2,.18,.12,0x2a2d30);
 for(const s of[-1,1]){KE.box('m',s*.88,.7,Lh+.035,.5,.2,.04,BK);KE.disc('e',[s*.72,.7,Lh+.058],[0,0,1],.07,10,0xfff4d6);KE.disc('e',[s*.98,.7,Lh+.058],[0,0,1],.06,10,0xfff4d6);KE.box('e',s*1.15,.72,Lh+.03,.1,.05,.03,0xffa020);
  KE.box('e',s*(Wh-.08),1.1,-Lh-.03,.12,.5,.03,0xc8141a);KE.box('e',s*(Wh-.08),.72,-Lh-.03,.12,.12,.03,0xffa020);
  KE.tube('m',[s*(Wh-.05),2.45,Lh-.2],[s*(Wh+.25),2.6,Lh+.3],.025,5,BK);KE.tube('m',[s*(Wh+.25),2.6,Lh+.3],[s*(Wh+.1),2.2,Lh+.45],.025,5,BK);KE.box('m',s*(Wh+.08),2.05,Lh+.45,.16,.4,.06,BK)}
 if(pts){/* ПТС-12: чорна маска на весь перед вище бампера */KE.quad('b',[-Wh+.1,.82,Lh+.02],[Wh-.1,.82,Lh+.02],[Wh-.1,1.0,Lh+.02],[-Wh+.1,1.0,Lh+.02],BK,[0,0,1])}
 /* обтічник на даху: світлий у «Богдана» (з написом), зелений у ПТС; основа штанг ззаду */
 {const y0=2.97,y1=pts?3.28:3.36,z0=-5.4,z1=pts?4.6:5.5,w=W-.22;KE.box('b',0,(y0+y1)/2,(z0+z1)/2,w,y1-y0,z1-z0,TOP,'nz pz');
  KE.quad('b',[-w/2,y0,z1],[w/2,y0,z1],[w/2-.08,y1,z1-.35],[-w/2+.08,y1,z1-.35],TOP,[0,.6,1]);KE.quad('b',[-w/2,y1,z1-.35],[w/2,y1,z1-.35],[w/2-.08,y1,z1-.35],[-w/2+.08,y1,z1-.35],TOP,[0,1,0]);KE.box('b',0,(y0+y1)/2,z0,w,y1-y0,.02,TOP,'pz')}
 {const B=0x1a1a1a;KE.box('m',0,3.42,-1.7,.9,.1,.5,0x2a2a2a);for(const sx of[-.3,.3]){KE.tube('m',[sx,3.44,-1.55],[sx*1.1,5.49,-6.66],.03,6,B,1);KE.box('m',sx*1.1,5.52,-6.75,.08,.08,.26,0x8a8f93);/* «ловець» штанги */KE.tube('m',[sx,3.44,-4.6],[sx,3.7,-4.85],.02,4,B)}}
 /* колеса (окремі, крутяться) — геометрія окремо */
 /* салон: підлога, кожухи коліс, кабіна водія ліворуч спереду, сидіння, жовті поручні */const Wi=Wh-.08,flc=pts?0x7c8488:0x8a9095;
 for(let z=-Lh+.3;z<Lh-.3-.01;z+=.5){const z1=Math.min(Lh-.3,z+.5);KI.quad('fl',[-Wi,yf,z],[Wi,yf,z],[Wi,yf,z1],[-Wi,yf,z1],flc,[0,1,0])}
 for(const w of WX)for(const s of[-1,1])KI.box('i',s*(Wi-.32),.72,w,.66,.68,1.3,0x5a5f63,'');
 for(const[c,w]of doors){KI.box('fl',-Wi+.25,yf+.005,c,.5,.01,w-.06,0xd8b400)}
 KI.box('i',Wi-.6,1.45,Lh-1.55,1.15,1.35,.04,0x2a2e31);KI.box('i',.15,.96,Lh-.45,2.3,.18,.5,0x1f2326);KI.box('i',Wi-.55,.85,Lh-.3,1.0,.9,.35,0x2a2e31);KI.box('i',Wi-.6,.82,Lh-1.05,.5,.08,.5,0x22262a);KI.box('i',Wi-.6,1.2,Lh-1.3,.5,.65,.08,0x22262a);
 const seats=[],SH=0x4a4f55,FB=pts?0x34507a:0x22305a;
 for(let z=3.6;z>1.4;z-=.8){seats.push([Wi-.4,z,1])}
 seats.push([Wi-.4,-.75,1]);for(let z=-1.6;z>-5.5;z-=.8){seats.push([Wi-.36,z,1]);seats.push([Wi-.84,z,1]);if(z>-3.3||z<-4.95)seats.push([-Wi+.36,z,1]);if(z>-3.3||z<-4.95)seats.push([-Wi+.84,z,1])}
 seats.push([-Wi+.4,2.9,-1]);seats.push([-Wi+.4,2.1,1]);
 for(const[x,z,d]of seats){const onW=WX.some(w=>Math.abs(z-w)<.75)&&Math.abs(x)>Wi-.6;trSeat(KI,x,onW?yf+.32:yf,z,d,SH,FB,.44)}
 const YP=0xf2c200;for(const[c,w]of doors)for(const e of[-1,1])KI.tube('ich',[-Wi+.12,yf,c+e*(w/2+.05)],[-Wi+.12,2.62,c+e*(w/2+.05)],.02,6,YP,1);
 for(const z of[3.2,1.6,-.6,-1.9,-3.5,-5.0])for(const s of[-1,1])KI.tube('ich',[s*.48,yf+(z<-1?.35:0),z],[s*.48,2.62,z],.02,6,YP,1);
 for(const s of[-1,1])KI.tube('ich',[s*.5,2.5,-Lh+.5],[s*.5,2.5,Lh-1.7],.018,6,YP,1);
 for(const s of[-1,1])KI.box('ie',s*.9,H.yr+.02,-.2,.2,.02,L-2.4,0xfffbf0);
 const stand=[[-.2,.4],[.25,1.1],[0,-.2],[-.1,2.4],[.15,-2.6],[-.2,4.0]].map(([x,z])=>[x,yf,z]);
 return{KE,KI,seats:seats.map(([x,z,d])=>{const onW=WX.some(w=>Math.abs(z-w)<.75)&&Math.abs(x)>Wi-.6;return[x,onW?yf+.32:yf,z,d>0?0:Math.PI]}),stand,doors,yf,doorTop,fold:0,leaf:{y0:.32,y1:doorTop-.04,c:BK,lo:BK,gl:[.55,2.62]},drv:[Wi-.6,yf,Lh-1.12],dz:Lh-1.55,WX}}

/* стулка дверей (ширина 1 м, потім масштаб): рамка, скло; низ — колір кузова (у трамвая) */
function trLeaf(M,lf){const K=trKit(),y0=lf.y0,y1=lf.y1,g0=lf.gl[0],g1=lf.gl[1];K.box('b',0,(y0+g0)/2,.5,.04,g0-y0,1,lf.lo,'');K.box('b',0,(g1+y1)/2,.5,.04,y1-g1,1,lf.c,'');for(const z of[.03,.97])K.box('b',0,(g0+g1)/2,z,.04,g1-g0,.06,lf.c,'');
 K.quad('g',[0,g0,.06],[0,g0,.94],[0,g1,.94],[0,g1,.06],0xffffff,[1,0,0]);K.box('ch',.04,(g0+g1)/2,.5,.03,.03,.8,0xc8ccd0);return trGeo(K,TR_EXT)}

/* модель (геометрія один раз на вид) */
function trModel(key){if(TRV.G[key])return TRV.G[key];const B=key==='tram'?trBuildT3():trBuildTroll(key==='trollP'?'p':'b');
 const M={ext:trGeo(B.KE,TR_EXT),int:trGeo(B.KI,['i','f','fl','ie','ich']),leaf:trLeaf(null,B.leaf),B};
 if(B.WX){const K=trKit();K.tube('m',[-.15,0,0],[.15,0,0],.5,16,0x18191a,1);K.tube('ch',[.15,0,0],[.17,0,0],.3,12,0xb8bcc0,1);K.tube('m',[.17,0,0],[.19,0,0],.1,8,0x333536,1);M.wheel=trGeo(K,TR_EXT)}
 TRV.stat.tris=TRV.stat.tris||{};TRV.stat.tris[key]=[M.ext.userData.tris,M.int.userData.tris];return TRV.G[key]=M}

/* підписи: номер маршруту на табло трамвая, бортовий номер, напис «БОГДАН», світлодіодне табло тролейбуса */
const TRSG={};function trSignM(txt,w,h,bg,fg,font,glow){const k=[txt,w,h,bg,fg,font].join('|');if(TRSG[k])return TRSG[k];const t=canvasTex(w,h,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,W/2,H/2+2,W-8)});
 const m=glow?new THREE.MeshBasicMaterial({map:t,transparent:bg==='rgba(0,0,0,0)'}):LIN(new THREE.MeshLambertMaterial({map:t,transparent:bg==='rgba(0,0,0,0)'}));return TRSG[k]=m}
function trPlane(G,m,w,h,x,y,z,ry){const p=new THREE.Mesh(TRSG.pg||(TRSG.pg=new THREE.PlaneGeometry(1,1)),m);p.scale.set(w,h,1);p.position.set(x,y,z);p.rotation.y=ry||0;G.add(p);return p}

/* ---------- підключення до машини з 07: car() кличе trApply для трамвая й тролейбуса ---------- */
function trApply(c){if(!TRV.on||!c||c.tr||(c.kind!=='tram'&&c.kind!=='troll'))return;const n=TRV.list.length;c.tr={key:c.kind==='tram'?'tram':(n*7+3)%10<6?'trollB':'trollP',n,near:false,intOn:false,door:0,doorT:0,pax:null};TRV.list.push(c)}
function trBuildCar(c){const T=c.tr;if(T.G)return;const mr=Math.random;Math.random=mulberry(777+T.n*31);try{const M=trModel(T.key),MT=trMats(),B=M.B,G=new THREE.Group();G.userData.tr=1;
  const ex=new THREE.Mesh(M.ext,MT.ext);ex.castShadow=true;ex.receiveShadow=true;G.add(ex);const it=new THREE.Mesh(M.int,MT.int);it.receiveShadow=true;G.add(it);T.ex=ex;T.it=it;
  /* стулки: по дві на двері; трамвай — складні (обертаються навколо зовнішнього краю всередину), тролейбус — висувні (відходять назовні й уздовж) */
  T.leaves=[];for(const[zc,w]of B.doors)for(const e of[-1,1]){const lw=w/2,m=new THREE.Mesh(M.leaf,MT.ext);m.scale.set(1,1,lw);const piv=new THREE.Group();const hz=zc+e*w/2;piv.position.set(-c.W/2+.02,0,hz);G.add(piv);piv.add(m);m.position.set(0,0,e>0?-lw:0);T.leaves.push({piv,m,e,lw,zc,w,hz})}
  if(M.wheel){T.wh=[];for(const wz of B.WX)for(const s of[-1,1]){const pv=new THREE.Group();pv.position.set(s*(c.W/2-.2),.5,wz);G.add(pv);const sp=new THREE.Group();pv.add(sp);const m=new THREE.Mesh(M.wheel,MT.ext);m.castShadow=true;if(s<0)m.rotation.y=Math.PI;sp.add(m);T.wh.push({pv,sp,f:wz>0})}c.wh=(c.wh||[]).concat(T.wh)}
  /* підписи */const Lh=c.kind==='tram'?7:6;
  if(c.kind==='tram'){const num=['8023','3101','4072','3117','8019'][T.n%5],ro='5';for(const e of[1,-1]){trPlane(G,trSignM(ro,128,96,'#f4f2ea','#111','bold 80px sans-serif',0),.6,.28,0,2.98,e*(Lh-.38+.172),e>0?0:Math.PI)}
   trPlane(G,trSignM(num,128,48,'rgba(0,0,0,0)','#f2c21b','bold 40px sans-serif',0),.42,.16,.32,1.32,Lh+.06,0);for(const s of[-1,1])trPlane(G,trSignM(num,128,48,'rgba(0,0,0,0)','#f2c21b','bold 40px sans-serif',0),.42,.16,s*(c.W/2+.003),1.38,s>0?4.6:4.0,s*Math.PI/2)}
  else{const RT=c.route,txt=RT?(RT.ref+(RT.to?'  '+RT.to:'')):'',bp=T.key==='trollB',fleet=String(3600+(T.n*37)%90);
   if(txt){trPlane(G,trSignM(txt,512,64,'#0b0c0d','#ffa000','bold 40px sans-serif',1),1.9,.24,0,2.56,Lh-.09,0);trPlane(G,trSignM(RT.ref,128,64,'#0b0c0d','#ffa000','bold 46px sans-serif',1),.5,.24,-(c.W/2-.05),2.5,3.9,-Math.PI/2);trPlane(G,trSignM(RT.ref,128,64,'#0b0c0d','#ffa000','bold 46px sans-serif',1),.5,.24,.4,2.4,-Lh+.04,Math.PI)}
   trPlane(G,trSignM(fleet,128,48,'rgba(0,0,0,0)','#f4f4f0','bold 38px sans-serif',0),.34,.13,-.88,.86,Lh+.05,0);
   if(bp){const lg=trSignM('Ф БОГДАН',512,96,'rgba(0,0,0,0)','#1f6a3a','bold 64px sans-serif',0);for(const s of[-1,1])trPlane(G,lg,1.7,.3,s*(c.W/2-.1),3.17,3.4,s*Math.PI/2);trPlane(G,lg,1.3,.23,0,3.2,5.36,0)}}
  c.g.add(G);T.G=G;LINO(G);TRV.stat.built++;T.drvP=null}finally{Math.random=mr}}

/* ---------- пасажири: свої люди в салоні (сидять або стоять), водій; одяг — свій генератор (не чіпає rr і Math.random гри) ---------- */
function trPerson(r){const mr=Math.random;Math.random=r;try{const rp2=a=>a[Math.floor(r()*a.length)],f=r()<.5;let o;
  if(SEASON==='summer')o={coat:rp2(SUMMER_T),pants:rp2([0x2e3a4f,0x3a5a8a,0xc9b89a,0x22252a]),hat:null,hair:rp2(HAIR),skin:rp2(SKIN),f,scarf:rp2(SUMMER_T),k:.92+r()*.12};
  else o=Object.assign({coat:rp2(COATS),pants:rp2([0x22252a,0x2e3a4f,0x3c4a66,0x4a4d52]),hat:WINTER?rp2(HATS):(r()<.15?rp2(HATS):null),hair:rp2(HAIR),skin:rp2(SKIN),f,scarf:rp2([0x8b1e1e,0x2c4a7a,0xd8d0c0,0x3a6a3a,0x444]),k:.92+r()*.12},p3Wear(f));
  o.f=!!o.f;const g=trPersonLo(o);g.userData.lo=1;Object.assign(g.userData.o,p3Prop());return g}finally{Math.random=mr}}
function trSitPose(g,on){const u=g.userData;u.sit=on?1:0;u.sit3=on?'sit':null;if(u.legs)u.legs.forEach(l=>{l[0].rotation.x=on?-1.5:0;l[1].rotation.x=on?1.5:0});if(u.arms)u.arms.forEach(a=>{a[0].rotation.x=on?-.35:0;if(a[1])a[1].rotation.x=on?-.5:0});if(u.hips)u.hips.position.y=on?.5:(u.hips.userData.y0!=null?u.hips.userData.y0:u.hips.position.y)}
function trPaxInit(c){const T=c.tr;if(T.pax)return;const M=trModel(T.key),B=M.B,r=mulberry(9100+T.n*53);T.r=r;T.pax=[];T.seat=B.seats.map(s=>({s,a:null}));
 const N=MOB?Math.min(8,B.seats.length):Math.min(14,B.seats.length);for(let i=0;i<N;i++){const g=trPerson(r);if(g.userData.hips&&g.userData.hips.userData.y0==null)g.userData.hips.userData.y0=g.userData.hips.position.y;g.visible=false;T.G.add(g);T.pax.push({g,st:'off',seat:null,t:0})}
 /* водій */{const g=trPerson(r);g.userData.drv=1;const[x,y,z]=B.drv;g.position.set(x,y,z);g.rotation.y=0;trSitPose(g,true);g.userData.sit=0;g.userData.drv=1;T.G.add(g);T.drvP=g}
 /* скільки людей уже їде: удень 35–75 % місць */const k=Math.round(B.seats.length*(.35+r()*.4));for(let i=0;i<Math.min(k,T.pax.length);i++)trSitDown(c,T.pax[i]);
 const ns=Math.round(r()*Math.min(3,T.pax.length-k));for(let i=0;i<ns;i++){const a=T.pax.find(a=>a.st==='off');if(a)trStandIn(c,a)}}
function trFreeSeat(T){const fr=T.seat.filter(q=>!q.a);return fr.length?fr[Math.floor(T.r()*fr.length)]:null}
function trSitDown(c,a){const T=c.tr,q=trFreeSeat(T);if(!q)return trStandIn(c,a);if(a.seat)a.seat.a=null;q.a=a;a.seat=q;const[x,y,z,ry]=q.s;a.g.userData.seatY=.495;a.g.position.set(x,y,z);/* середина сидіння; таз підганяє p3SitAlign (06z, 29.12) */a.g.rotation.y=ry;trSitPose(a.g,true);a.g.userData.sp3=0;a.g.visible=true;a.st='seat'}
function trStandIn(c,a){const T=c.tr,B=trModel(T.key).B;const used=new Set(T.pax.filter(p=>p.st==='stand').map(p=>p.si));const L=B.stand.map((s,i)=>i).filter(i=>!used.has(i));if(!L.length){a.g.visible=false;a.st='off';return}
 const i=L[Math.floor(T.r()*L.length)],[x,y,z]=B.stand[i];if(a.seat){a.seat.a=null;a.seat=null}trSitPose(a.g,false);a.g.position.set(x,y,z);a.g.rotation.y=T.r()*Math.PI*2;a.g.userData.sp3=0;a.g.visible=true;a.st='stand';a.si=i}

/* ---------- кадр: LOD (детальна модель ближче R, салон і люди ближче RI), двері, пасажири ---------- */
function trTick(dt){if(!TRV.on||!TRV.list.length)return;const cp=cam.position;TRV.t-=dt;const chk=TRV.t<=0;if(chk)TRV.t=.25;const R=TRV.R(),RI=TRV.RI(),MT=trMats();let nN=0,nI=0;
 for(const c of TRV.list){const T=c.tr,p=c.g.position;if(chk){const d=Math.hypot(p.x-cp.x,p.z-cp.z,(p.y-cp.y)*.5),inside=inCar===c;const near=c.g.visible&&(inside||d<(T.near?R+12:R));
   if(near!==T.near){T.near=near;if(near)trBuildCar(c);if(T.G)T.G.visible=near;for(const m of c.proc)if(m.material!==BLOBM)m.visible=!near}
   const io=near&&(inside||d<(T.intOn?RI+8:RI));if(T.G&&io!==T.intOn){T.intOn=io;T.it.visible=io;const mn=T.key==='tram'?MT.ext:MT.extT;T.ex.material=io?mn:MT.extF;for(const l of T.leaves)l.m.material=io?mn:MT.extF;if(io)trPaxInit(c);if(T.pax)for(const a of T.pax)if(a.st!=='off')a.g.visible=io;if(T.drvP)T.drvP.visible=io}
   if(T.G&&!near&&d>R+260){trFreeCar(c);TRV.stat.freed=(TRV.stat.freed||0)+1}/* далеко — віддаємо пам'ять: салон, стулки, пасажири (геометрія й матеріали спільні — лишаються) */
   if(near)nN++;if(T.intOn)nI++}
  if(!T.G||!T.near)continue;
  /* двері: c.dOpen (0/1) ставить логіка зупинок (07h нижче); плавно 1,2 с */const tg=c.dOpen?1:0;if(T.door!==tg){T.door+=Math.sign(tg-T.door)*Math.min(Math.abs(tg-T.door),dt/1.2);
   for(const l of T.leaves){const u=Math.min(1,T.door*1.15);if(trModel(T.key).B.fold){l.piv.rotation.y=-l.e*u*1.45;l.piv.position.x=-c.W/2+.02}else{const o=Math.min(1,u*3);l.piv.position.x=-c.W/2+.02-.07*o;l.piv.position.z=l.hz+l.e*Math.max(0,u-.2)/.8*(l.lw*.92)}}}
  if(T.intOn&&T.pax)trPaxTick(c,dt)}
 if(chk){TRV.stat.near=nN;TRV.stat.int=nI}}
window.__trTick=trTick;

/* ---------- зупинки: трамвай гальмує біля зупинки на колії, тролейбус — біля зупинки праворуч від смуги; стоїть 9–15 с, двері відчинені ---------- */
function trStopsAll(){if(TRV.S)return TRV.S;return TRV.S=D.pts.filter(p=>p.t==='stop').map((p,i)=>({x:p.x,z:p.z,n:String(p.n||'').replace(/["«»]/g,'').replace(/\s+/g,' ').trim(),i}))}
/* зупинки на колії трамвая: довжина дуги s до найближчої точки рейки (до 14 м від неї) */
function trRailStops(R2){if(R2.stops)return R2.stops;const L=[];for(const q of trStopsAll()){let best=1e9,bs=0;for(let i=1;i<R2.r.length;i++){const a=R2.r[i-1],b=R2.r[i],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1;let t=((q.x-a[0])*dx+(q.z-a[1])*dz)/l2;t=Math.max(0,Math.min(1,t));const d=Math.hypot(a[0]+dx*t-q.x,a[1]+dz*t-q.z);if(d<best){best=d;bs=R2.cum[i-1]+t*Math.sqrt(l2)}}
  if(best<14&&bs>12&&bs<R2.L-12&&!L.some(o=>Math.abs(o.s-bs)<30))L.push({s:bs,q})}
 /* у даних міста трамвайних зупинок на колії немає (найближча за 180 м) — ставимо їх самі через ~320 м; назва — найближчої відомої зупинки чи станції метро до 260 м */
 if(!L.length){const S=trStopsAll(),M=D.pts.filter(p=>p.t==='metro'&&p.n);const n=Math.max(1,Math.round((R2.L-60)/320));for(let k=0;k<n;k++){const sv=30+(R2.L-60)*(k+.5)/n;let i=1;while(i<R2.cum.length-1&&R2.cum[i]<sv)i++;const a=R2.r[i-1],b=R2.r[i],t=(sv-R2.cum[i-1])/((R2.cum[i]-R2.cum[i-1])||1),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
   let nm='',bd=260;for(const q of S)if(q.n){const d=Math.hypot(q.x-x,q.z-z);if(d<bd){bd=d;nm=q.n}}for(const q of M){const d=Math.hypot(q.x-x,q.z-z);if(d<bd){bd=d;nm=/метро/i.test(q.n)?q.n:'Станція метро «'+q.n+'»'}}
   L.push({s:sv,q:{x,z,n:nm.replace(/["«»]/g,'').replace(/\s+/g,' ').trim(),i:1000+TRAMS.indexOf(TRAMS.find(c=>c.rail===R2))*50+k,syn:1}})}}
 return R2.stops=L}
function trDwell(c,q){const T=c.tr,r=T.r||(T.r=mulberry(9100+T.n*53));T.ph=1;T.dw=9+r()*6;T.dwS=T.dw;T.si=q.i;T.dwId=(T.dwId||0)+1;T.sq=q;trAnn(c,q,'arr')}
function trDwellTick(c,dt){const T=c.tr;T.dw-=dt;c.dOpen=T.dw>2.6&&T.dw<(T.dwS||0)-1.2?1:0;if(T.dw<=2.6&&!T.ann2){T.ann2=1;trAnn(c,T.sq,'dep')}if(T.dw<=0){T.ph=0;T.last=T.si;T.ann2=0;c.dOpen=0;trPaxEnd(c);return false}return true}
function trTramStop(c,dt){const T=c.tr,R2=c.rail;if(TRV.frz===c){c.sp=0;return}if(T.ph===1){c.sp=0;trDwellTick(c,dt);return}
 let best=null,bd=1e9;for(const o of trRailStops(R2)){const ds=(o.s-R2.s)*R2.d;if(ds<-1||ds>70||o.q.i===T.last)continue;if(ds<bd){bd=ds;best=o}}
 if(!best){if(T.last!=null&&!trRailStops(R2).some(o=>o.q.i===T.last&&Math.abs(o.s-R2.s)<40))T.last=null;return}
 const vm=Math.sqrt(2*1.3*Math.max(0,bd-.3));if(c.sp>vm)c.sp=vm;/* tramTick щокадру додає 3·dt — тому не «мінус потроху», а жорстка межа кривої гальмування 1,3 м/с² (інакше гальмування й розгін гасили одне одне, і трамвай проїжджав зупинку) */if(bd<1&&c.sp<1.5){c.sp=0;trDwell(c,best.q)}}
/* тролейбус: відстань до своєї зупинки попереду або −1; c.trHold — стоїть на зупинці (aiCar тримає швидкість 0) */
function trStopD(c,dt){const T=c.tr;if(TRV.frz===c){c.trHold=true;return 0}/* тести й знімки: стоїть на місці */if(T.ph===1){c.trHold=trDwellTick(c,dt);return 0}c.trHold=false;
 const th=c.g.rotation.y,fx=Math.sin(th),fz=Math.cos(th),x=c.g.position.x,z=c.g.position.z;let best=null,bd=1e9;
 for(const q of trStopsAll()){const dx=q.x-x,dz=q.z-z;if(Math.abs(dx)>50||Math.abs(dz)>50)continue;const ah=dx*fx+dz*fz,lat=dx*-fz+dz*fx;if(ah<-1||ah>45||lat<.8||lat>13||q.i===T.last)continue;if(ah<bd){bd=ah;best=q}}
 if(!best){if(T.last!=null){const q=trStopsAll()[T.last];if(!q||Math.hypot(q.x-x,q.z-z)>40)T.last=null}return-1}
 const d=bd-.45;/* середні двері навпроти павільйону */if(d<.5&&(c.sp||0)<.6){c.sp=0;trDwell(c,best);c.trHold=true;return 0}return Math.max(0,d)}

/* ---------- пасажири: на зупинці 0–3 виходять (до дверей → на тротуар → геть), 0–3 заходять (з тротуару → у двері → на вільне місце) ---------- */
function trWalk(a,tx,tz,dt,sp){const g=a.g,dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz);if(d<.06){g.userData.sp3=0;return true}const s=Math.min(d,sp*dt);g.position.x+=dx/d*s;g.position.z+=dz/d*s;g.rotation.y=Math.atan2(dx,dz);g.userData.sp3=sp;return false}
function trPaxStart(c){const T=c.tr,B=trModel(T.key).B,r=T.r,W=c.W||2.5;const on=T.pax.filter(a=>a.st==='seat'||a.st==='stand');const nOff=Math.min(on.length,Math.floor(r()*4)),nOn=Math.floor(r()*4);
 const dz=a=>{let bi=0,bd=1e9;B.doors.forEach(([zc],i)=>{const d=Math.abs(zc-a.g.position.z);if(d<bd){bd=d;bi=i}});return B.doors[bi][0]};
 for(let i=0;i<nOff;i++){const a=on.splice(Math.floor(r()*on.length),1)[0];if(a.seat){a.seat.a=null;a.seat=null}trSitPose(a.g,false);a.st='out';a.ph=0;a.dz=dz(a);a.wt=r()*2.5}
 for(let i=0;i<nOn;i++){const a=T.pax.find(p=>p.st==='off');if(!a)break;const[zc]=B.doors[Math.floor(r()*B.doors.length)];const v=new THREE.Vector3(-W/2-2.5-r()*3,0,zc+(r()-.5)*4);c.g.localToWorld(v);scene.add(a.g);a.g.position.copy(v);a.g.position.y=c.g.position.y;a.g.rotation.y=0;trSitPose(a.g,false);a.g.visible=T.intOn;a.st='in';a.ph=0;a.dz=zc;a.wt=1.5+r()*3}}
function trPaxTick(c,dt){const T=c.tr;if(!T.pax)return;if(T.ph===1&&T.pxId!==T.dwId){T.pxId=T.dwId;if(T.dw>4)trPaxStart(c)}
 const B=trModel(T.key).B,W=c.W||2.5,yf=B.yf,ex=-W/2+.42,V=T.v3||(T.v3=new THREE.Vector3());
 for(const a of T.pax){const g=a.g;if(a.st==='out'){if(a.wt>0){a.wt-=dt;continue}
   if(a.ph===0){if(trWalk(a,Math.min(g.position.x,-.15),a.dz,dt,1.1))a.ph=1}
   else if(a.ph===1){if(trWalk(a,ex,a.dz,dt,1.1)){a.ph=2;if(!c.dOpen)a.ph=1}}
   else if(a.ph===2){if(!c.dOpen)continue;const done=trWalk(a,-W/2-.9,a.dz,dt,1.1);g.position.y=Math.max(0,yf*(1-(-W/2+.42-g.position.x)/1.32));if(done){scene.attach(g);g.position.y=c.g.position.y;a.ph=3;V.set(-W/2-8,0,a.dz+(T.r()-.5)*10);c.g.localToWorld(V);a.tx=V.x;a.tz=V.z}}
   else if(a.ph===3){if(trWalk(a,a.tx,a.tz,dt,1.25)){g.visible=false;a.st='off'}}}
  else if(a.st==='in'){if(a.wt>0){a.wt-=dt;continue}
   if(a.ph===0){V.set(-W/2-1,0,a.dz);c.g.localToWorld(V);if(trWalk(a,V.x,V.z,dt,1.2)&&c.dOpen){T.G.attach(g);a.ph=1}}
   else if(a.ph===1){const done=trWalk(a,ex,a.dz,dt,1);g.position.y=Math.min(yf,yf*(1-(ex-g.position.x)/1.32));if(done){g.position.y=yf;a.ph=2}}
   else if(a.ph===2){if(trWalk(a,0,a.dz,dt,1)){trSitDown(c,a);g.userData.sp3=0}}}}}
/* стоянка скінчилась — хто не встиг, домовляється миттєво (вийшли — зникли, заходили — сіли) */
function trPaxEnd(c){const T=c.tr;if(!T.pax)return;for(const a of T.pax){if(a.st==='out'){if(a.ph<3){a.g.visible=false;a.st='off'}}else if(a.st==='in'){if(a.g.parent!==T.G)T.G.attach(a.g);trSitDown(c,a);a.g.visible=T.intOn}}}

/* ---------- оголошення українською: записаний голос (Piper uk lada, Apache 2.0; файли voice/ann/<ключ>.mp3, генерує tools/ann.mjs) через звук гри;
   01.01 (owl 30.12 «Нету озвучки станций»): раніше — голос системи, а на iPhone він мовчить у беззвучному режимі й глушить звук гри. Голос системи лишився запасним лише на ПК для фрази без запису;
   немає ні запису, ні голосу — сигнал і напис. Автотест announce: кожна фраза, яку гра може сказати (trPhrases), має запис ---------- */
const ANNK=/*ANN-KEYS*/["04fb368f","08430534","0e62ecf8","130309f9","1b17e654","1c6b1c05","1d1c7394","1deee55e","20a28c37","20f9b0d0","39164978","3b7e4df9","3f7ac600","569f641d","599cb6a2","5ccb35f4","61f4d8b4","63c5eb60","741f5539","7991729f","7ae13807","7c67cd14","8cf39ca3","909e8b83","91b5636d","a69dac63","a7b92a50","b7287723","beef7b67","c21515f5","ceebd7aa","d2c19919","e078379b","ecef95b3","edaf9af0","f448767a"]/*/ANN-KEYS*/;const ANNS=new Set(ANNK),ANNB={};
function annKey(t){let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return('0000000'+h.toString(16)).slice(-8)}
/* усі фрази оголошень: зупинки з даних міста (і «Станція метро X» — так названо зупинки трамвая біля метро), станції метро та наступні станції */
function trPhrases(){const P=new Set(['Обережно, двері зачиняються.']);const nm=x=>String(x||'').replace(/["«»]/g,'').replace(/\s+/g,' ').trim();
 for(const q of trStopsAll())if(q.n)P.add('Зупинка «'+q.n+'».');
 for(const p of D.pts)if(p.t==='metro'&&p.n){const n=nm(/метро/i.test(p.n)?p.n:'Станція метро «'+p.n+'»');P.add('Зупинка «'+n+'».')}
 const st=new Set(typeof METIN!=='undefined'?METIN:[]),nx=new Set();for(const k in MTNX){st.add(k);for(const v of MTNX[k])nx.add(v)}
 if(typeof METX!=='undefined')for(const k in METX){st.add(k);nx.add(METX[k])}
 for(const x of st){P.add('Станція «'+x+'».');nx.add(x)}for(const y of nx)P.add('Обережно, двері зачиняються. Наступна станція «'+y+'».');return[...P]}
function annPlay(key,v){if(!AC||!SND||AC.state!=='running')return false;const b0=ANNB[key];if(b0===0)return false;
 const go=b=>{try{if(!AC||!SND)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(SND.M);s.start(AC.currentTime+.7);TRV.annRec=(TRV.annRec||0)+1}catch(e){}};
 if(b0&&b0.length)go(b0);else if(!b0){ANNB[key]=1;fetch('voice/ann/'+key+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,no)=>AC.decodeAudioData(a,ok,no))).then(b=>{ANNB[key]=b;go(b)}).catch(()=>{ANNB[key]=0})}
 return true}
function trSay(txt,show,vol){if(typeof sndOn==='function'&&!sndOn())return;let ok=false;const v=Math.max(.1,Math.min(1,(typeof SET!=='undefined'&&SET.vol!=null?SET.vol:1)*(vol||1)));
 try{if(AC&&SND&&AC.state==='running')ding()}catch(e){}
 const key=annKey(txt);if(ANNS.has(key))ok=annPlay(key,v);else TRV.annMiss=(TRV.annMiss||[]).concat(txt).slice(-20);
 if(!ok&&VOX.ok&&VOX.uk.length){try{const u=new SpeechSynthesisUtterance(txt);u.lang='uk-UA';const fv=VOX.uk.filter(x=>/female|жіноч|lesya|polina|natalia/i.test(x.name));u.voice=fv[0]||VOX.uk[0];u.rate=1;u.pitch=1;u.volume=v;speechSynthesis.cancel();setTimeout(()=>{try{speechSynthesis.speak(u)}catch(e){}},700);ok=true}catch(e){}}
 TRV.said=TRV.said||[];TRV.said.push(txt);if(TRV.said.length>20)TRV.said.shift();if((!ok||show)&&typeof sub==='function')sub(txt,5)}
window.__ann={phrases:()=>trPhrases(),key:annKey,keys:()=>ANNK.slice(),has:t=>ANNS.has(annKey(t)),play:(t)=>{const k=annKey(t);ANNB[k]=undefined;return ANNS.has(k)&&annPlay(k,.5)},buf:t=>{const b=ANNB[annKey(t)];return b&&b.length?{len:b.length,sr:b.sampleRate,dur:+b.duration.toFixed(2)}:b},
 say:t=>trSay(t,false,.5),ac:()=>AC,newAC:()=>newAC(),recN:()=>TRV.annRec||0,miss:()=>(TRV.annMiss||[]).slice(),vox:()=>!!VOX.ok,
 railNames:()=>{const o=[];try{for(const c of TRAMS)if(c.rail)for(const s of trRailStops(c.rail))if(s.q&&s.q.n)o.push(s.q.n)}catch(e){}return o}};
function trAnn(c,q,ph){const tp=inCar?inCar.g.position:P.position,d=Math.hypot(c.g.position.x-tp.x,c.g.position.z-tp.z),inside=inCar===c||TRV.annAll===c;/* annAll — автотест: «герой у салоні» цієї машини */if(!inside&&d>16)return;
 if(ph==='arr'){if(!inside||!q||!q.n)return;trSay('Зупинка «'+q.n+'».',false)}else trSay('Обережно, двері зачиняються.',false,inside?1:Math.max(.2,1-d/16))}

/* ===== метро: звук прибуття поїзда і оголошення (owl 28.12: «Прибытие поезда на станцию озвучим же?») =====
   За фазою metPhase (цикл 70 с): за 6 с до прибуття — гул і вітер із тунелю, 0…8 с гальмування зі скрипом, 8,6 — видих пневматики,
   9,6 — двері відчиняються, ~10 — «Станція «X».», 26,2 — «Обережно, двері зачиняються. Наступна станція «Y».», 26,8 — двері зачиняються, 30…38 — від'їзд.
   Голос — лише для колії, ближчої до героя (як із динаміків вагона поруч), звук — від обох. Наступна станція — сусідня по справжній лінії. */
const MTNX={'Історичний музей':['Університет','Університет'],'Університет':['Історичний музей','Ярослава Мудрого'],'Держпром':['Архітектора Бекетова','Наукова'],
 'Архітектора Бекетова':['Захисників України','Держпром'],'Майдан Конституції':['Центральний ринок','Левада']};
function mtNext(st,sd){const n=MTNX[st];return n?n[sd>0?0:1]:null}
function mtNoise(kind,dur,f,q,peak,a,r,type){if(!AC||!SND)return null;const t=AC.currentTime,s=AC.createBufferSource();s.buffer=(SND.nb||={})[kind]||(SND.nb[kind]=noiseBuf(kind));s.loop=true;
 const fl=AC.createBiquadFilter();fl.type=type||'lowpass';fl.frequency.value=f;fl.Q.value=q||.7;const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.setValueAtTime(peak,t+Math.max(a,dur-r));g.gain.linearRampToValueAtTime(0,t+dur);
 s.connect(fl);fl.connect(g);g.connect(SND.M);s.start(t);s.stop(t+dur+.05);return{s,fl,g,t}}
function mtSqueal(dur,f0,peak){if(!AC||!SND)return;const t=AC.currentTime;for(const k of[1,1.51]){const o=AC.createOscillator(),g=AC.createGain(),lfo=AC.createOscillator(),lg=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f0*k,t);o.frequency.linearRampToValueAtTime(f0*k*.86,t+dur);
 lfo.frequency.value=5.5;lg.gain.value=f0*.012;lfo.connect(lg);lg.connect(o.frequency);const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f0*k;bp.Q.value=8;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak/k,t+dur*.35);g.gain.linearRampToValueAtTime(peak*.6/k,t+dur*.8);g.gain.linearRampToValueAtTime(0,t+dur);o.connect(bp);bp.connect(g);g.connect(SND.M);o.start(t);lfo.start(t);o.stop(t+dur+.05);lfo.stop(t+dur+.05)}}
function mtThud(f,peak){if(!AC||!SND)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.45,t+.25);g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.0005,t+.3);o.connect(g);g.connect(SND.M);o.start(t);o.stop(t+.35)}
const MTS={last:{},said:[]};
function mtSndEv(sd,ev,near){const v=near?1:.55;TRV.mtev=TRV.mtev||[];TRV.mtev.push(sd+':'+ev);if(TRV.mtev.length>40)TRV.mtev.shift();
 if(!AC||!SND||(typeof sndOn==='function'&&!sndOn()))return;
 if(ev==='appr'){mtNoise('brown',14,180,.8,.34*v,6,6);mtNoise('white',13,700,.6,.05*v,6,7,'bandpass')}/* гул і вітер із тунелю */
 else if(ev==='brake')mtSqueal(4.2,2150,.018*v);else if(ev==='air')mtNoise('white',1.1,3200,.5,.07*v,.05,.9,'highpass');
 else if(ev==='open'){mtNoise('white',.7,2600,.6,.05*v,.03,.55,'highpass');setTimeout(()=>mtThud(95,.12*v),650)}
 else if(ev==='close'){mtNoise('white',.6,2400,.6,.045*v,.03,.5,'highpass');setTimeout(()=>mtThud(80,.16*v),700)}
 else if(ev==='dep'){mtNoise('brown',11,160,.8,.3*v,3,7);mtNoise('white',10,600,.6,.04*v,4,5,'bandpass')}}
/* події за перетином фази; MET.clk іде і в симуляції, тож оголошення пишуться в TRV.said навіть без звуку */
function mtSndTick(){if(typeof MET==='undefined'||!MET.on||!MET.st||MET.st==='pod'||MET.ride||!MET.TR)return;const st=MET.st;
 const lz=P.position.z-MET.AZ,nearSd=lz>=0?1:-1,inSt=Math.abs(P.position.x-MET.AX-50)<70;if(!inSt)return;
 const E=[[64,'appr'],[3.8,'brake'],[8.6,'air'],[9.6,'open'],[10.1,'arr'],[26.2,'ann'],[26.8,'close'],[30.2,'dep']];
 for(const sd of[-1,1]){const t=metPhase(sd),p=MTS.last[sd];MTS.last[sd]=t;if(p==null||p===t)continue;
  for(const[e,ev]of E){const hit=p<t?(e>p&&e<=t):(e>p||e<=t);if(!hit)continue;const near=sd===nearSd;
   if(ev==='arr'){if(near)trSay('Станція «'+st+'».',false,.8)}
   else if(ev==='ann'){if(near){const nx=mtNext(st,sd);trSay('Обережно, двері зачиняються.'+(nx?' Наступна станція «'+nx+'».':''),false,.8)}}
   else mtSndEv(sd,ev,near)}}}
/* поїздка між станціями (metRide): відправлення, гул тунелю, прибуття з назвою станції */
function mtRideAnn(ph,n){try{if(ph==='dep'){trSay('Обережно, двері зачиняються.'+(n?' Наступна станція «'+n+'».':''),false,.8);mtSndEv(0,'close',1);setTimeout(()=>{mtSndEv(0,'dep',1);mtNoise('brown',4.5,200,.8,.32,1,1.5)},1600)}
 else{mtSndEv(0,'brake',1);setTimeout(()=>{mtSndEv(0,'air',1);mtSndEv(0,'open',1);if(n)trSay('Станція «'+n+'».',false,.8)},900)}}catch(e){console.warn('mtRide',e)}}

/* лёгкий пасажир салону (~200 трикутників замість ~4 тис. у person()): та сама будова — hips, legs [стегно, коліно], arms [плече, лікоть],
   тож ходьба, посадка (trSitPose) і 3D-тіло P3 зблизька (p3Reg, до 26 м) працюють як у прохожих. Пальто до середини стегна — без «спідниці», що на сидінні була схожа на кільце. */
const TRLO={};
function trPersonLo(o){const B=TRLO.b||(TRLO.b=new THREE.BoxGeometry(1,1,1)),H=TRLO.h||(TRLO.h=new THREE.SphereGeometry(1,7,5));const g=new THREE.Group();
 const add=(par,geo,c,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=false;par.add(m);return m};
 const hips=new THREE.Group();hips.position.y=.93;hips.userData.y0=.93;g.add(hips);const coat=o.coat||0x333a44,pants=o.pants||0x22252a,skin=o.skin||0xd9b08c;
 add(hips,B,coat,0,.3,0,.38,.6,.24);add(hips,B,coat,0,-.04,0,.36,.14,.23);/* тулуб і поли пальто */if(o.scarf&&!o.f)add(hips,B,o.scarf,0,.56,.02,.24,.07,.2);
 add(hips,B,skin,0,.66,0,.09,.08,.09);add(hips,H,skin,0,.8,0,.105,.125,.11);add(hips,H,o.hat||o.hair||0x2a1f18,0,o.hat?.88:.85,-.01,.112,o.hat?.08:.09,.115);
 const legs=[],arms=[];for(const sx of[-1,1]){const hp=new THREE.Group();hp.position.set(sx*.1,0,0);hips.add(hp);add(hp,B,pants,0,-.22,0,.14,.44,.15);const kn=new THREE.Group();kn.position.y=-.44;hp.add(kn);add(kn,B,pants,0,-.21,0,.12,.42,.13);add(kn,B,0x1b1b1d,0,-.45,.04,.12,.07,.24);legs.push([hp,kn]);
  const sh=new THREE.Group();sh.position.set(sx*.24,.55,0);hips.add(sh);add(sh,B,coat,0,-.15,0,.1,.32,.11);const el=new THREE.Group();el.position.y=-.3;sh.add(el);add(el,B,coat,0,-.13,0,.09,.27,.1);add(el,B,o.gloves||skin,0,-.3,0,.07,.08,.06);arms.push([sh,el])}
 g.userData={legs,arms,hips,ph:Math.random()*6};g.rotation.order='YXZ';if(typeof p3Reg==='function')p3Reg(g,o);else g.userData.o=o;g.scale.setScalar(o.k||1);scene.add(g);return g}

function trFreeCar(c){const T=c.tr;if(!T||!T.G)return;if(T.wh&&c.wh)c.wh=c.wh.filter(w=>!T.wh.includes(w));const gs=new Set();
 for(const a of(T.pax||[])){gs.add(a.g);if(a.g.userData.r3&&typeof p3Hide==='function')p3Hide(a.g);if(a.g.parent)a.g.parent.remove(a.g)}
 if(T.drvP){gs.add(T.drvP);if(T.drvP.userData.r3&&typeof p3Hide==='function')p3Hide(T.drvP)}if(typeof P3!=='undefined'&&P3.all)P3.all=P3.all.filter(g=>!gs.has(g));
 if(T.G.parent)T.G.parent.remove(T.G);T.G=T.ex=T.it=T.drvP=null;T.leaves=[];T.wh=null;T.pax=null;T.seat=null;T.near=false;T.intOn=false;T.door=0;
 if(T.ph===1){T.ph=0;T.last=T.si;c.dOpen=0}for(const m of c.proc)if(m.material!==BLOBM)m.visible=true}
