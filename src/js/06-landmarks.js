
function opera(b,cx,cz){/* туф: блоки tuffT + зерно й плями бетону (множенням, видно й на телефоні), на ПК — рельєф (tuffM з 04-build — плаский Lambert, тест facade_flat) */const tuffR=(()=>{const t=canvasTex(256,256,g=>{g.drawImage(tuffT.image,0,0);g.globalCompositeOperation='multiply';g.drawImage(grainCv(256,256,31),0,0)});t.repeat.copy(tuffT.repeat);return RMat({map:t},3,4,0x0b0b0b)})();const p=b.p;const R=Math.sqrt(p.reduce((s,q)=>s+(q[0]-cx)**2+(q[1]-cz)**2,0)/p.length);
 // фасад к Сумской
 let fx=1,fz=0,bd=1e9;for(const r of D.roads){if(r.n!=='Сумська вулиця')continue;for(let i=1;i<r.p.length;i++){const[d,px,pz]=segD(cx,cz,r.p[i-1][0],r.p[i-1][1],r.p[i][0],r.p[i][1]);if(d<bd){bd=d;fx=(px-cx)/d;fz=(pz-cz)/d}}}
 const B0=9,B1=27;
 // под нависающим «сундуком» — глубокая тёмная галерея: стекло входов в 11 м от края, впереди ряд мощных опор (фото 2020)
 extrude(scaleP(p,cx,cz,1-11/R),0,B0,[darkM,opGlassM]);
 {const sh=new THREE.Shape(scaleP(p,cx,cz,1.002).map(([x,z])=>new THREE.Vector2(x,-z)));const sg=new THREE.ShapeGeometry(sh);sg.rotateX(Math.PI/2);const so=new THREE.Mesh(sg,mat(0x2c2925,{side:THREE.DoubleSide}));so.position.y=(EXB||0)+B0-.03;so.userData.dr=1;scene.add(so);
  const fl=new THREE.ShapeGeometry(new THREE.Shape(scaleP(p,cx,cz,1-.5/R).map(([x,z])=>new THREE.Vector2(x,-z))));fl.rotateX(-Math.PI/2);const fo=new THREE.Mesh(fl,mat(0x77736d));fo.position.y=(EXB||0)+.08;fo.userData.dr=1;fo.receiveShadow=true;scene.add(fo)}
 extrude(p,B0,B1,[roofM,tuffR]);extrude(scaleP(p,cx,cz,1+.25/R),B1-2.2,B1,[roofM,tuffR]);
 // массивные опоры под «сундуком»
 const piers=[];for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length];const L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<10)continue;const n=Math.max(1,Math.round(L/9));for(let k=0;k<=n;k++){const t=k/n;const x=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t;const px=cx+(x-cx)*(1-2.4/R),pz=cz+(z-cz)*(1-2.4/R);piers.push([px,pz,Math.atan2(c[0]-a[0],c[1]-a[1])]);addPoly([[px-1.1,pz-1.1],[px+1.1,pz-1.1],[px+1.1,pz+1.1],[px-1.1,pz+1.1]],B0,null)}}
 inst(BOX,tuffR,piers,(q,o)=>{o.position.set(q[0],B0/2,q[1]);o.rotation.y=q[2];o.scale.set(2.2,B0,2.2)});
 // тёмные вертикальные «зубцы» по низу фасада
 const teeth=[];for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length];const L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<6)continue;let nx=-(c[1]-a[1])/L,nz=(c[0]-a[0])/L;if(pip((a[0]+c[0])/2+nx,(a[1]+c[1])/2+nz,p)){nx=-nx;nz=-nz}const n=Math.floor(L/4.2);for(let k=1;k<n;k++){const t=k/n;teeth.push([a[0]+(c[0]-a[0])*t+nx*.18,a[1]+(c[1]-a[1])*t+nz*.18,Math.atan2(c[0]-a[0],c[1]-a[1])])}}
 inst(BOX,darkM,teeth,(q,o)=>{o.position.set(q[0],B0+3.3,q[1]);o.rotation.y=q[2];o.scale.set(.45,6.4,.5)});
 // стеклянный фонарь на крыше и сценическая коробка сзади
 extrude(scaleP(p,cx+fx*R*.12,cz+fz*R*.12,.42),B1,B1+3.5,[skyM,skyM]);
 const bx=cx-fx*R*.38,bz=cz-fz*R*.38;extrude(scaleP(p,bx,bz,.38).map(q=>[q[0]-cx+bx,q[1]-cz+bz]),B1,B1+12,[roofM,tuffR]);
 // площадь с белыми фонтанами-колоннами перед театром
 const ox=cx+fx*(R+9),oz=cz+fz*(R+9);const tx=-fz,tz=fx;const W=mat(0xf4f4f2);for(let i=-3;i<=3;i++){const x=ox+tx*i*7.5,z=oz+tz*i*7.5;if(blocked(x,z,1.5)||roadDist(x,z)<1)continue;
  mesh(CYL,W,x,4.2,z,.42,8.4,.42);for(let k=0;k<8;k++){const a=k/8*Math.PI*2;mesh(BOX,mat(0xe2e2df),x+Math.cos(a)*.42,4.2,z+Math.sin(a)*.42,.06,8.2,.06,null,true)}mesh(BOX,W,x,8.6,z,1.5,.35,1.5);mesh(BOX,W,x,8.95,z,1.15,.35,1.15);mesh(CYL,mat(0x8a8f94),x,.2,z,1.6,.4,1.6);addPoly([[x-.6,z-.6],[x+.6,z-.6],[x+.6,z+.6],[x-.6,z+.6]],9,'fountain')}
 // афиши-баннеры на «сундуке», как на фото
 {const POST=[['ЛУСКУНЧИК','балет · П. Чайковський','#14213d','#ffd35a'],['ХАРКІВСЬКА ОПЕРА','kharkivopera.com.ua','#f3e6ea','#d23c78'],['НАТАЛКА ПОЛТАВКА','опера · М. Лисенко','#7a1a1a','#f6e7c8'],['ЛЕБЕДИНЕ ОЗЕРО','балет · П. Чайковський','#16336b','#ffffff'],['ЗАПОРОЖЕЦЬ ЗА ДУНАЄМ','опера · С. Гулак-Артемовський','#3c2a5a','#ffffff'],['КАРМЕН','опера · Ж. Бізе','#5a1020','#ffd9a0']];let pi=0;
  for(let i=0;i<p.length&&pi<6;i++){const a=p[i],c=p[(i+1)%p.length];const L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<24)continue;let nx=-(c[1]-a[1])/L,nz=(c[0]-a[0])/L;const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2;if(pip(mx+nx*.5,mz+nz*.5,p)){nx=-nx;nz=-nz}
   const[t1,t2,bg,fg]=POST[pi++];const tex=canvasTex(256,384,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.08)';for(let k=0;k<6;k++){g.beginPath();g.arc(w*.7,h*.45,20+k*22,0,7);g.fill()}g.fillStyle=fg;g.textAlign='center';let fs=44;g.font=`bold ${fs}px Arial`;while(g.measureText(t1).width>w-20&&fs>18){fs-=2;g.font=`bold ${fs}px Arial`}g.fillText(t1,w/2,h*.72);g.font='24px Arial';g.fillText(t2,w/2,h*.82);g.fillStyle='#d9a520';g.fillRect(w*.3,h*.88,w*.4,4)});
   const m2=new THREE.MeshLambertMaterial({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:0});SIGNS.push(m2);const pl=new THREE.Mesh(new THREE.PlaneGeometry(7,10.5),m2);const off=L*(pi%2?.22:-.18);pl.position.set(mx+(c[0]-a[0])/L*off+nx*.12,B0+9.6,mz+(c[1]-a[1])/L*off+nz*.12);pl.rotation.y=Math.atan2(nx,nz);scene.add(pl)}}
 // терраса перед входом и широкая гранитная лестница к Сумской (фото 2020): 6 ступеней по 17 см
 {let e=-1e9,u0=1e9,u1=-1e9;const tx2=-fz,tz2=fx;for(const q of p){const v=(q[0]-cx)*fx+(q[1]-cz)*fz;e=Math.max(e,v)}for(const q of p){const v=(q[0]-cx)*fx+(q[1]-cz)*fz;if(v>e-12){const u=(q[0]-cx)*tx2+(q[1]-cz)*tz2;u0=Math.min(u0,u);u1=Math.max(u1,u)}}
  const ang=Math.atan2(fx,fz),ca=Math.cos(ang),sa=Math.sin(ang);const um=(u0+u1)/2,uw=Math.max(10,u1-u0-6);const ox2=cx+fx*e-ca*um*0+(-tx2)*0,oz2=cz+fz*e;const gx=cx+fx*e+tx2*um,gz=cz+fz*e+tz2*um;
  // по склону — секциями до ~14 м, каждая на своём уровне рельефа
  const GS=mat(0x9a9894),GT=mat(0xb3b0aa);const nS=Math.max(1,Math.ceil(uw/14)),sw=uw/nS;
  for(let si=0;si<nS;si++){const uc=-uw/2+sw*(si+.5);const sx0=gx+ca*uc,sz0=gz-sa*uc;const g=new THREE.Group();g.position.set(sx0,HG?TH(sx0,sz0)-.05:0,sz0);g.rotation.y=ang;g.userData.dr=1;scene.add(g);
   mesh(BOX,GS,0,.5,-2.6,sw+.02,1.02,5.2,g);for(let k=0;k<6;k++){const v=.22+k*.45;mesh(BOX,k%2?GS:GT,0,(1.02-(k+1)*.17)/2,v+.225,sw+.02,1.02-(k+1)*.17,.45,g)}
   if(si===0||si===nS-1){const sx=si===0?-1:1;mesh(BOX,mat(0x8b8984),sx*(sw/2+.3),.6,0,.6,1.2,6,g)}
   HZ_.push({x:sx0,z:sz0,ca,sa,f:(u,v)=>{if(Math.abs(u)>sw/2||v<-5.2||v>2.9)return 0;if(v<=.22)return 1.02;return Math.max(0,1.02-Math.ceil((v-.22)/.45)*.17)}})}}
 addPoly(scaleP(p,cx,cz,1-11/R),B1,b.n);LM.push(['Оперный театр (ХНАТОБ)',cx,cz,'#bdb4a7'])}

// ================= ХАРКІВСЬКИЙ ЗООПАРК (після реконструкції) — по OSM: вольєри з табличками, огорожі вольєрів, пісок і скелі, тематичні зони, скульптури, головний вхід =================
// звірі — спрощені фігури за пропорціями й забарвленням виду; взимку надворі лише ті, кого в Харкові й узимку видно у відкритих вольєрах
function animal(kind,col,o){o=o||{};const g=new THREE.Group();const M=typeof col==='number'?mat(col):col,D2=mat(o.dark||0x2a2420);
 const q=(L,H,W,neck,head)=>{const body=new THREE.Mesh(new THREE.SphereGeometry(.5,12,8),M);body.scale.set(W,H*.75,L);body.position.y=H+H*.3;g.add(body);
  for(const[sx,sz]of[[-1,1],[1,1],[-1,-1],[1,-1]])mesh(CYL8,M,sx*W*.28,H/2,sz*L*.32,W*.15,H,W*.15,g);
  const nk=mesh(CYL8,M,0,H+H*.3+neck*.45,L*.45,W*.12,neck+H*.3,W*.12,g);nk.rotation.x=.5;const hd=new THREE.Mesh(new THREE.SphereGeometry(.5,10,8),M);hd.scale.set(head*.8,head*.75,head*1.2);hd.position.set(0,H+H*.3+neck*.9+H*.15,L*.55+neck*.35);g.add(hd);
  const tl=mesh(CYL6,M,0,H+H*.25,-L*.55,.05,L*.4,.05,g);tl.rotation.x=-.9;return hd};
 if(kind==='lion'){const h=q(1.9,.85,.75,.25,.55);const mn=new THREE.Mesh(new THREE.SphereGeometry(.5,10,8),D2);mn.scale.set(.85,.85,.7);mn.position.copy(h.position);mn.position.z-=.12;g.add(mn)}
 else if(kind==='tiger'){q(2.1,.85,.8,.25,.55);const st=mat(0x1a1410);for(let k=-3;k<=3;k++)mesh(BOX,st,0,.85*1.3,k*.26,.82,.5,.06,g)}
 else if(kind==='bear'){q(1.8,.75,1,.2,.6);g.children[0].scale.y*=1.25}
 else if(kind==='wolf'){q(1.2,.7,.45,.3,.38)}
 else if(kind==='lynx')q(1,.55,.45,.18,.35);
 else if(kind==='deer'){const h=q(1.5,1.05,.55,.6,.38);for(const sx of[-1,1]){const a=mesh(CYL6,mat(0x6b5440),h.position.x+sx*.15,h.position.y+.45,h.position.z-.05,.03,.7,.03,g);a.rotation.z=sx*.5}}
 else if(kind==='camel'){q(2.3,1.55,.8,.9,.5);for(const z of[.35,-.35]){const hp=new THREE.Mesh(new THREE.SphereGeometry(.38,8,6),M);hp.position.set(0,2.55,z);g.add(hp)}}
 else if(kind==='sheep'){const h=q(1.3,.7,.6,.25,.4);for(const sx of[-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(.14,.05,6,10),mat(0x8a7a62));r.position.set(h.position.x+sx*.2,h.position.y+.05,h.position.z-.1);r.rotation.y=Math.PI/2;g.add(r)}}
 else if(kind==='pony')q(1.5,.9,.55,.55,.45);
 else if(kind==='small')q(.8,.35,.35,.12,.3);
 else if(kind==='gnu')q(1.9,1.1,.65,.4,.5);
 else if(kind==='macaque'){const b=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),M);b.scale.set(1,1.3,.9);b.position.y=.4;g.add(b);const hd=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),M);hd.position.set(0,.82,.05);g.add(hd);mesh(SPH,mat(0xd99a8a),0,.82,.19,.1,.11,.05,g)}
 else if(kind==='bird'){const h=o.h||1.2;const b=new THREE.Mesh(new THREE.SphereGeometry(.5,10,8),M);b.scale.set(.5*h,.45*h,.75*h);b.position.y=h*.75;g.add(b);for(const sx of[-1,1])mesh(CYL6,mat(o.leg||0x6b5a48),sx*.08*h,h*.35,0,.03,h*.7,.03,g);const nk=mesh(CYL6,M,0,h*1.05,h*.3,.05*h,h*.55,.05*h,g);nk.rotation.x=.35;mesh(SPH,M,0,h*1.32,h*.42,.1*h,.1*h,.12*h,g)}
 else if(kind==='elephant'){q(2.8,1.6,1.6,.2,1.1);mesh(CYL8,M,0,1.6,2.05,.16,1.6,.16,g)}
 else if(kind==='giraffe')q(1.6,1.8,.6,2.2,.45);
 else if(kind==='penguin'){const b=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),M);b.scale.set(1,1.8,.9);b.position.y=.55;g.add(b);mesh(SPH,M,0,1.05,0,.18,.18,.18,g)}
 else if(kind==='hippo')q(2.4,.7,1.3,.1,.9);
 else if(kind==='kangaroo'){const b=new THREE.Mesh(new THREE.SphereGeometry(.4,10,8),M);b.scale.set(.9,1.6,.9);b.position.y=.95;g.add(b);mesh(SPH,M,0,1.75,.1,.2,.26,.3,g);const t=mesh(CYL6,M,0,.35,-.5,.09,1,.09,g);t.rotation.x=-1.1}
 if(o.stripes){g.traverse(c=>{if(c.isMesh&&c.material===M){}})}
 g.scale.setScalar(o.s||1);g.traverse(c=>{if(c.isMesh)c.castShadow=true});return g}
const ZOO_SP=[[/Лев/,'lion',0xc8a060,2,1],[/Тигр/,'tiger',0xd9822b,1,1],[/Ведмідь бурий/,'bear',0x5a3a24,1,1],[/Ведмідь гімалайський/,'bear',0x1d1b1a,1,1],[/Вовки/,'wolf',0x8a8780,3,1],[/Рись/,'lynx',0xb59a78,1,1],[/Гієна/,'wolf',0x9b8660,2,1],[/Олень/,'deer',0x9a6a3c,3,1],[/Верблюди/,'camel',0xc4a274,2,1],[/Баран/,'sheep',0xb08a5a,3,1],[/поні/,'pony',0x7a5236,2,1],[/Собака єнотоподібний/,'small',0x6a5a48,2,1],[/Пекарі/,'small',0x4a4440,3,1],[/Макак/,'macaque',0x9b8f80,4,1],[/Гну/,'gnu',0x5e5a55,3,1],[/Ему/,'bird',0x6e5a48,2,1,{h:1.6}],[/Журавель/,'bird',0x9aa4ad,2,1,{h:1.4}],[/Сип|Орлан|Пугач|Сова/,'bird',0x5a4a3a,1,1,{h:.7}],
 [/фламінго|Фламінго/,'bird',0xf2a0b0,6,0,{h:1.3,leg:0xe08090}],[/Пелікан/,'bird',0xf1efe9,4,0,{h:1.1}],[/Бегемот/,'hippo',0x7d6e6a,1,0],[/Жираф/,'giraffe',0xd8a45a,2,0],[/Слон/,'elephant',0x8d8883,1,0]];
function buildZoo(Z){const r=mulberry(4242);const free=(p,rad)=>{let x1=1e9,x2=-1e9,z1=1e9,z2=-1e9;for(const[x,z]of p){x1=Math.min(x1,x);x2=Math.max(x2,x);z1=Math.min(z1,z);z2=Math.max(z2,z)}for(let k=0;k<40;k++){const x=x1+r()*(x2-x1),z=z1+r()*(z2-z1);if(pip(x,z,p)&&!blocked(x,z,rad))return[x,z]}return null};
 // ґрунт вольєрів: пісок (взимку під снігом — лише біля каменів видно) і скелі-валуни
 const ROCK=new THREE.DodecahedronGeometry(1,0);const rocks=[];for(const a of Z.ground){if(a.k==='s'){flat([a.p],.05,mat(WINTER?0xe4e2dc:0xcdb48a),6);continue}const ar=Math.abs(a.p.reduce((s2,q,i)=>{const n=a.p[(i+1)%a.p.length];return s2+q[0]*n[1]-n[0]*q[1]},0))/2;const n=Math.min(8,1+Math.round(ar/40));for(let k=0;k<n;k++){const f=free(a.p,.5);if(f)rocks.push([f[0],f[1],.6+r()*1.2,r()*3])}}
 inst(ROCK,mat(0x8a8680),rocks,(q,o)=>{o.position.set(q[0],q[2]*.45,q[1]);o.scale.set(q[2]*1.2,q[2]*.8,q[2]);o.rotation.y=q[3]});
 // звірі у вольєрах і таблички з назвою на краю вольєра
 let nA=0;for(const e of Z.encl){const sp=ZOO_SP.find(s2=>s2[0].test(e.n));
  if(!e.b){let best=null,bd=1e9;for(const q of e.p){const d=roadDist(q[0],q[1]);if(d<bd){bd=d;best=q}}if(best&&bd<8){const t=sign(e.n.length>22?e.n.slice(0,21)+'…':e.n,best[0],1.5,best[1],0,'#2d4a2f','#f3f0e6',1.6,false);t.rotation.y=r()*0;mesh(CYL8,mat(0x3a3a3a),best[0],.75,best[1],.04,1.5,.04)}}
  if(!sp||e.b)continue;const[,kind,col,cnt,winterOut,opt]=sp;if(WINTER&&!winterOut)continue;
  for(let k=0;k<cnt;k++){const f=free(e.p,kind==='elephant'||kind==='camel'?1.6:.9);if(!f)break;const a=animal(kind,col,opt);a.position.set(f[0],0,f[1]);a.rotation.y=r()*Math.PI*2;scene.add(a);nA++}}
 // скульптури звірів (бронза; «Золотий пінгвін» — золото)
 const BRZ=new THREE.MeshPhongMaterial({color:0x5d5140,specular:0x777055,shininess:35}),GLD=new THREE.MeshPhongMaterial({color:0xd9a520,specular:0xfff0b0,shininess:80,emissive:0x2a1a00});
 const AK=[[/Орангутан|Мавп/,'macaque',1.6],[/пінгвін/i,'penguin',1.4],[/Кенгуру/,'kangaroo',1.2],[/Слон/,'elephant',.8],[/ведмідь/i,'bear',1],[/жираф/i,'giraffe',1],[/лев/i,'lion',1],[/бегемот/i,'hippo',.9],[/Бегемот/,'hippo',.9]];
 for(const a of Z.art){const k=AK.find(q=>q[0].test(a.n));if(!k)continue;mesh(BOX,mat(0x8d8a84),a.x,.35,a.z,1.8,.7,1.8);const g=animal(k[1],/Золот/.test(a.n)?GLD:/Білий/.test(a.n)?mat(0xf0eee8):BRZ,{s:k[2]});g.position.set(a.x,.7,a.z);g.rotation.y=r()*6;scene.add(g);addPoly([[a.x-.9,a.z-.9],[a.x+.9,a.z-.9],[a.x+.9,a.z+.9],[a.x-.9,a.z+.9]],2.5,a.n.replace(/Скульптура\s*/,''))}
 // тематичні зони — стовпчики-покажчики
 for(const zn of Z.zones){mesh(CYL8,mat(0x4a3a2a),zn.x,1.5,zn.z,.08,3,.08);const s2=sign(zn.n,zn.x,2.9,zn.z,0,'#f2b705','#1b2b1b',2.6,false)}
 // головний вхід: два пілони, балка з назвою, турнікети
 if(Z.gate){let best=null,bd=40;for(const rd of D.roads){if(rd.t==='service')continue;for(let i=1;i<rd.p.length;i++){const[d2,px,pz]=segD(Z.gate[0],Z.gate[1],rd.p[i-1][0],rd.p[i-1][1],rd.p[i][0],rd.p[i][1]);if(d2<bd){bd=d2;best=[px,pz,rd.p[i-1],rd.p[i]]}}}
  const ang=best?Math.atan2(best[3][0]-best[2][0],best[3][1]-best[2][1]):0;const g=new THREE.Group();g.position.set(Z.gate[0],0,Z.gate[1]);g.rotation.y=ang+Math.PI/2;scene.add(g);/* за фото (kharkiv-live, від користувача): 4 пілони з сірого граніту, ковані ворота й хвіртки, ажурна металева арка з літерами «ЗООПАРК», на пілонах — темні фігури пантер */
   const GR=new THREE.MeshLambertMaterial({map:canvasTex(64,128,(c,w,h)=>{c.fillStyle='#8e8c88';c.fillRect(0,0,w,h);for(let k=0;k<900;k++){const v=110+Math.random()*60|0;c.fillStyle=`rgb(${v},${v-2},${v-5})`;c.fillRect(Math.random()*w,Math.random()*h,1.4,1.4)}c.fillStyle='rgba(60,60,60,.35)';for(let y=32;y<h;y+=32)c.fillRect(0,y,w,1)})}),IR=mat(0x1c2124),CAT=mat(0x1a1a1a);
   const PX=[-7.9,-3.4,3.4,7.9],PH=5.4;for(const x of PX){mesh(BOX,GR,x,PH/2,0,1.3,PH,1.3,g);mesh(BOX,GR,x,PH+.08,0,1.45,.16,1.45,g);
    /* пантера, що сидить */const cg=new THREE.Group();cg.position.set(x,PH+.16,0);g.add(cg);mesh(BOX,CAT,0,.45,-.05,.42,.9,.55,cg);mesh(BOX,CAT,0,.95,.12,.3,.32,.32,cg);mesh(BOX,CAT,-.09,1.15,.12,.06,.1,.06,cg);mesh(BOX,CAT,.09,1.15,.12,.06,.1,.06,cg);mesh(BOX,CAT,0,.12,.3,.36,.24,.3,cg)}
   const gateTex=canvasTex(256,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#1c2124';c.fillStyle='#1c2124';c.fillRect(0,0,w,8);c.fillRect(0,h-8,w,8);c.fillRect(0,60,w,5);c.fillRect(0,0,6,h);c.fillRect(w-6,0,6,h);for(let x=14;x<w;x+=14)c.fillRect(x,64,3,h-70);c.lineWidth=3;for(let x=0;x<w;x+=32){c.strokeRect(x+5,14,22,22);c.strokeRect(x+11,20,10,10);c.beginPath();c.moveTo(x+16,36);c.lineTo(x+16,60);c.stroke()}});
   const GM=new THREE.MeshLambertMaterial({map:gateTex,transparent:true,alphaTest:.5,side:THREE.DoubleSide});
   const gate=(x1,x2,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(x2-x1,h),GM);m.position.set((x1+x2)/2,h/2,0);g.add(m)};gate(-2.75,2.75,4.2);gate(-7.25,-4.05,3.3);gate(4.05,7.25,3.3);
   /* арка: дві пологі металеві дуги від крайніх пілонів, між ними — рідкі стійки */
   const arc=(y0,rise,r)=>{const pts=[];for(let k=0;k<=24;k++){const t=k/24,x=-7.9+15.8*t;pts.push(new THREE.Vector3(x,y0+rise*Math.sin(Math.PI*t),0))}const tb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),48,r,6,false),IR);g.add(tb)};arc(PH+.6,2.6,.07);arc(PH+.15,2.0,.05);
   for(let k=1;k<12;k++){const t=k/12,x=-7.9+15.8*t,y1=PH+.15+2.0*Math.sin(Math.PI*t),y2=PH+.6+2.6*Math.sin(Math.PI*t);mesh(BOX,IR,x,(y1+y2)/2,0,.04,y2-y1,.04,g)}
   const L='ЗООПАРК';for(let k=0;k<L.length;k++){const t=.22+k*(.56/(L.length-1)),x=-7.9+15.8*t,y=PH+.6+2.6*Math.sin(Math.PI*t)+.68;const tx=canvasTex(64,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#6e3a22';c.font='bold 58px Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.fillText(L[k],w/2,h/2+3)});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.3),new THREE.MeshLambertMaterial({map:tx,transparent:true,alphaTest:.5,side:THREE.DoubleSide}));m.position.set(x,y,0);m.rotation.z=-Math.cos(Math.PI*t)*.45;g.add(m)}
   {const ca=Math.cos(g.rotation.y),sa=Math.sin(g.rotation.y),W=(lx,lz)=>[g.position.x+lx*ca+lz*sa,g.position.z-lx*sa+lz*ca];for(const x of PX)addPoly([W(x-.65,-.65),W(x+.65,-.65),W(x+.65,.65),W(x-.65,.65)],PH,null)}}
 window.__zoo=[Z.encl.length,nA,Z.art.length]}

// ===== майдан Конституції (фото 2018–2021): ліхтарі-«листки» — високі сталеві щогли з білими й сталевими пластинами-листками =====
function leafLamps(L){const PO=pbrMat(0xa9adb1,{metalness:.8,roughness:.35}),WL=mat(0xf2f2ef,{side:THREE.DoubleSide}),SL=pbrMat(0x8f959b,{metalness:.7,roughness:.4,side:THREE.DoubleSide});const r=mulberry(66);
 for(const p of L){mesh(CYL8,PO,p.x,4.6,p.z,.09,9.2,.09);const n=1+Math.floor(r()*2);for(let k=0;k<n;k++){const lf=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),k?SL:WL);lf.scale.set(.75,1.35,.05);lf.position.set(p.x+(k?.35:0),k?7.6:8.6,p.z);lf.rotation.y=r()*Math.PI;lf.rotation.z=(r()-.5)*.5;lf.castShadow=true;scene.add(lf)}
  const hm=mesh(CYL8,window.iHead?iHead.material:mat(0xffffff),p.x,9.25,p.z,.16,.2,.16)}}
// ===== монумент Незалежності «Україна, що летить» (2012): світлий гранітний постамент, бронзова куля, крилата фігура з вінком і стрічкою — спрощено =====
function independenceMonument(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const GR=mat(0xd9d6cf),GR2=mat(0xc7c3bb),BR=new THREE.MeshPhongMaterial({color:0x2e2b27,specular:0x5a5040,shininess:40});
 mesh(BOX,GR2,0,.25,0,5.4,.5,5.4,g);mesh(BOX,GR,0,.7,0,4.4,.4,4.4,g);mesh(BOX,GR,0,3.6,0,2.6,5.4,2.6,g);mesh(BOX,GR2,0,6.45,0,3,.3,3,g);mesh(BOX,GR,0,6.8,0,2.2,.4,2.2,g);
 const ball=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),BR);ball.position.y=7.95;g.add(ball);
 const f=new THREE.Group();f.position.y=8.8;f.scale.setScalar(1.9);g.add(f);const body=new THREE.Mesh(new THREE.ConeGeometry(.55,2.6,10),BR);body.position.y=1.2;f.add(body);mesh(CYL8,BR,0,2.55,0,.18,.5,.18,f);mesh(SPH,BR,0,2.95,0,.2,.25,.2,f);
 for(const sx of[-1,1]){const w=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),BR);w.scale.set(.12,1.2,.55);w.position.set(sx*.35,2.4,-.35);w.rotation.z=sx*-.35;w.rotation.x=-.3;f.add(w)}
 const arm=mesh(CYL8,BR,.35,3.3,0,.07,1.3,.07,f);arm.rotation.z=-.25;const wr=new THREE.Mesh(new THREE.TorusGeometry(.32,.06,6,16),BR);wr.position.set(.52,4.05,0);wr.rotation.y=Math.PI/2;f.add(wr);
 const rb=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.28),new THREE.MeshLambertMaterial({map:canvasTex(64,16,(q,w,h)=>{q.fillStyle='#0057b7';q.fillRect(0,0,w,h/2);q.fillStyle='#ffd700';q.fillRect(0,h/2,w,h/2)}),side:THREE.DoubleSide}));rb.position.set(-1,2.6,.1);rb.rotation.z=.4;f.add(rb);FLAGS&&FLAGS.push(rb);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});addPoly([[x-2.7,z-2.7],[x+2.7,z-2.7],[x+2.7,z+2.7],[x-2.7,z+2.7]],16,'Монумент Незалежності');LM.push(['Монумент Независимости',x,z,'#2e2b27'])}
// ===== новий корпус Історичного музею: скляний куб у білій рамі, велика біла арка над входом, напис «МУЗЕЙ»; перед ним — кам'яні половецькі баби =====
/* Ave Plaza (Сумська, 10; Drozdov & Partners, 2011) — за фото: вітрини першого поверху, бежевий кам'яний блок з бірюзовими щілинними вікнами, зверху темний скляний обʼєм. Частини будинку — з OSM */
let AVE=null;function avePlaza(b){if(!AVE){const st=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#d3c6aa';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${Math.random()<.5?90:255},${Math.random()<.5?80:250},70,.05)`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}g.strokeStyle='rgba(120,108,90,.55)';g.lineWidth=2;for(let y=0;y<=h;y+=43){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}for(let r=0;r<6;r++)for(let x=(r%2)*64;x<w;x+=128){g.beginPath();g.moveTo(x,r*43);g.lineTo(x,r*43+43);g.stroke()}g.fillStyle='#28444a';for(let r=0;r<6;r++){const x0=((r*53)%5)*48+18;g.fillRect(x0,r*43+6,7,31);g.fillRect((x0+120)%w,r*43+6,7,31)}}),
  se=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#5fe0e0';for(let r=0;r<6;r++){const x0=((r*53)%5)*48+18;g.fillRect(x0,r*43+6,7,31);g.fillRect((x0+120)%w,r*43+6,7,31)}}),
  gl=canvasTex(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#55636b');gr.addColorStop(.6,'#2f3b42');gr.addColorStop(1,'#26323a');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<10;i++){g.fillStyle=`rgba(200,215,225,${.03+Math.random()*.06})`;g.fillRect(Math.random()*w,0,14+Math.random()*40,h)}g.strokeStyle='rgba(20,26,30,.9)';g.lineWidth=3;for(let x=0;x<=w;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<=h;y+=77){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}}),
  sh=canvasTex(256,128,(g,w,h)=>{g.fillStyle='#f0dcae';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.fillStyle=`hsl(${Math.random()*360},30%,${40+Math.random()*30}%)`;g.fillRect(Math.random()*w,40+Math.random()*70,6+Math.random()*16,10+Math.random()*30)}g.fillStyle='#f6f6f2';g.fillRect(0,0,w,18);g.fillStyle='#2b2b2b';for(let x=0;x<=w;x+=64)g.fillRect(x,18,4,h-18)});
  for(const[t,r]of[[st,1/8],[se,1/8],[gl,1/6],[sh,1/8]]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(r,r*(t===sh?2:1))}sh.repeat.set(1/8,1/5.2);
  const rf=mat(0x4f5459);AVE={b:EXB,st:[rf,new THREE.MeshLambertMaterial({map:st,emissive:0xffffff,emissiveMap:se,emissiveIntensity:.05})],gl:[rf,LIN(new THREE.MeshStandardMaterial({map:gl,metalness:.35,roughness:.18,envMapIntensity:1.2}))],sh:[rf,new THREE.MeshLambertMaterial({map:sh,emissive:0xffffff,emissiveMap:sh,emissiveIntensity:.08})]};SIGNS.push(AVE.st[1],AVE.sh[1])}
 EXB=AVE.b;const m0=b.m||0,H=b.h,S=24.9;if(m0<1)extrude(b.p,0,5.2,AVE.sh);const a=Math.max(m0,m0<1?5.2:m0);if(a<Math.min(H,S))extrude(b.p,a,Math.min(H,S),AVE.st);if(H>S+.2)extrude(b.p,Math.max(a,S),H,AVE.gl)}
/* вивіска на найдовшому вуличному фасаді */
/* Автостанція №2 «Харків-2» (OSM: «Автовокзал», Гостиний Двір, 12; фото bus.kharkov.ua від користувача): триповерховий персиковий корпус, аркові вікна 2–3 поверху, об'ємні літери «АВТОСТАНЦІЯ 2» на даху */
function roofLetters(b,text,col,hgt){const p=b.p;let best=null,bl=0;for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);let nx=(C[1]-A[1])/L,nz=-(C[0]-A[0])/L;const mx=(A[0]+C[0])/2,mz=(A[1]+C[1])/2;if(pip(mx+nx*1.5,mz+nz*1.5,p)){nx=-nx;nz=-nz}const sc=L*(roadDist(mx+nx*6,mz+nz*6)<10?2:1);if(sc>bl){bl=sc;best=[mx,mz,nx,nz,L]}}if(!best)return;
 const[mx,mz,nx,nz,L]=best;const W=Math.min(L*.85,hgt*text.length*.66);const t=canvasTex(1024,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle=col;let fs=h*.9;g.font=`bold ${fs}px Arial`;while(g.measureText(text).width>w*.98&&fs>10){fs-=2;g.font=`bold ${fs}px Arial`}g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+h*.04)});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(W,hgt),new THREE.MeshLambertMaterial({map:t,transparent:true,alphaTest:.5,side:THREE.DoubleSide,emissive:new THREE.Color(col),emissiveIntensity:.15}));const y=(EXB!=null?EXB:THmin(p))+b.h+.35+hgt/2;
 m.position.set(mx-nx*.6,y,mz-nz*.6);m.rotation.y=Math.atan2(nx,nz);m.userData.dr=1;scene.add(m);
 const fr=mat(0x3a3c3e);for(const s2 of[-.45,0,.45]){const q=new THREE.Mesh(new THREE.BoxGeometry(.08,hgt+.35,.08),fr);q.position.set(mx-nx*.75+nz*s2*W,y-.17,mz-nz*.75-nx*s2*W);q.userData.dr=1;scene.add(q)}
 const bar=new THREE.Mesh(new THREE.BoxGeometry(W,.08,.08),fr);bar.position.set(mx-nx*.75,y-hgt/2+.05,mz-nz*.75);bar.rotation.y=Math.atan2(nx,nz);bar.userData.dr=1;scene.add(bar)}
function facadeSign(b,text,y,bg,fg,hgt){const p=b.p;let best=null,bl=0;for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);let nx=(C[1]-A[1])/L,nz=-(C[0]-A[0])/L;const mx=(A[0]+C[0])/2,mz=(A[1]+C[1])/2;if(pip(mx+nx*1.5,mz+nz*1.5,p)){nx=-nx;nz=-nz}const sc=L*(roadDist(mx+nx*6,mz+nz*6)<10?2:1);if(sc>bl){bl=sc;best=[mx,mz,nx,nz,L]}}if(!best)return;const[mx,mz,nx,nz,L]=best;const w=Math.min(L*.6,hgt*text.length*.62);signX(text,mx+nx*.35,y,mz+nz*.35,Math.atan2(nx,nz),bg,fg,w,undefined,.35)}
function mcdKiosk(b){const H=4.0;/* на схилі (перепад 2,3 м) стає на верхню відмітку — з тротуару видно всю висоту, як на фото */EXB=THmax(b.p)+.05;const wall=canvasTex(64,64,(g,w,h)=>{g.fillStyle='#d9cdb0';g.fillRect(0,0,w,h);for(let i=0;i<200;i++){g.fillStyle=`rgba(120,105,80,${Math.random()*.12})`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}});wall.wrapS=wall.wrapT=THREE.RepeatWrapping;wall.repeat.set(1/3,1/3);
 extrude(b.p,0,H,[roofM,new THREE.MeshLambertMaterial({map:wall})]);extrude(b.p,H-.2,H+1.2,[mat(0x2a3530),mat(0x2f3b35)]);
 const p=b.p;for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<7)continue;let nx=(C[1]-A[1])/L,nz=-(C[0]-A[0])/L;const mx=(A[0]+C[0])/2,mz=(A[1]+C[1])/2;if(pip(mx+nx*1.5,mz+nz*1.5,p)){nx=-nx;nz=-nz}
  {const sg=sign("McDonald's",mx+nx*.08,H+.5,mz+nz*.08,Math.atan2(nx,nz),'#2f3b35','#ffffff',Math.min(L*.5,4.4));if(sg){sg.position.y=EXB+H+.5;sg.userData.dr=1}}
  /* скляні двері по центру фасаду — лише там, де тротуар на рівні підлоги */if(Math.abs(TH(mx+nx*2,mz+nz*2)-EXB)<.6){const gd=new THREE.Mesh(new THREE.PlaneGeometry(2.2,2.4),new THREE.MeshLambertMaterial({color:0x1e2a30,emissive:0x0a0f12}));gd.position.set(mx+nx*.06,EXB+1.2,mz+nz*.06);gd.rotation.y=Math.atan2(nx,nz);gd.userData.dr=1;scene.add(gd);const fr=new THREE.Mesh(new THREE.BoxGeometry(2.4,.12,.1),mat(0x9aa0a4));fr.position.set(mx+nx*.08,EXB+2.45,mz+nz*.08);fr.rotation.y=Math.atan2(nx,nz);fr.userData.dr=1;scene.add(fr)}}}
let SBX=null;function smallBox(b,vent){if(!SBX){const lv=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#7f8387';g.fillRect(0,0,w,h);for(let i=0;i<700;i++){const v=110+Math.random()*40|0;g.fillStyle=`rgba(${v},${v+3},${v+6},.35)`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}g.strokeStyle='rgba(60,62,66,.8)';g.lineWidth=2;g.strokeRect(1,1,w-2,h-2);g.fillStyle='#3a3d41';g.fillRect(16,40,96,52);g.fillStyle='#8c9094';for(let y=44;y<90;y+=7)g.fillRect(18,y,92,3)});lv.wrapS=lv.wrapT=THREE.RepeatWrapping;lv.repeat.set(1/2.4,1/2.8);
  /* дрібна господарська споруда (трансформаторна, щитова): штукатурка з зерном і потьоками, темний цоколь 0,45 м, вентиляційна решітка, бетонний поясок під дахом — не однотонний бежевий куб (обхід 24.12, №2) */
  const st=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#b8b1a3';g.fillRect(0,0,w,h);g.globalCompositeOperation='multiply';g.drawImage(grainCv(w,h,57,null),0,0);g.globalCompositeOperation='source-over';for(let i=0;i<9;i++){const x=Math.random()*w;const gr=g.createLinearGradient(0,0,0,h*.7);gr.addColorStop(0,'rgba(90,82,70,.22)');gr.addColorStop(1,'rgba(90,82,70,0)');g.fillStyle=gr;g.fillRect(x,0,3+Math.random()*6,h*.7)}
   g.fillStyle='#6f6a62';g.fillRect(0,h-19,w,19);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,h-20,w,2);g.fillStyle='#4a4d50';g.fillRect(84,34,30,20);g.fillStyle='#7c8084';for(let y=36;y<52;y+=4)g.fillRect(86,y,26,2)});st.wrapS=st.wrapT=THREE.RepeatWrapping;st.repeat.set(1/3,1/3);
  SBX={v:[mat(0x6d7175),new THREE.MeshLambertMaterial({map:lv})],s:[roofM,RMat({map:st},2.5,6,0x0b0b0b)],c:[roofM,mat(0x9a968e)]}}
 {const sb=extrude(b.p,0,vent?2.8:2.85,vent?SBX.v:SBX.s);if(sb)sb.userData.smallBox=1}if(!vent)extrude(b.p,2.85,3.05,SBX.c)}
function museumCube(b,cx,cz){const p=b.p,H=b.h||14;const gt=canvasTex(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#7fb3c4');gr.addColorStop(.5,'#3f7f98');gr.addColorStop(1,'#2a5a70');g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='rgba(235,245,248,.85)';g.lineWidth=3;for(let x=0;x<=w;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}g.lineWidth=2;for(let y=0;y<=h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}for(let i=0;i<14;i++){g.fillStyle=`rgba(255,255,255,${.05+Math.random()*.08})`;g.fillRect(Math.random()*w,0,10+Math.random()*30,h)}});gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.repeat.set(1/6,1/6);
 const GM=new THREE.MeshPhongMaterial({map:gt,shininess:90,specular:0xbfd8e0}),WH=mat(0xf4f4f2);extrude(p,0,H-1.1,[WH,GM]);extrude(scaleP(p,cx,cz,1.012),H-1.1,H,[WH,WH]);
 for(const q of p)mesh(BOX,WH,q[0],(EXB||0)+(H)/2,q[1],.35,H,.35);
 let best=null;const tx=136-cx,tz=1226-cz,tl=Math.hypot(tx,tz);for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<8)continue;let nx=-(c[1]-a[1])/L,nz=(c[0]-a[0])/L;if(pip((a[0]+c[0])/2+nx*.5,(a[1]+c[1])/2+nz*.5,p)){nx=-nx;nz=-nz}const sc=(nx*tx+nz*tz)/tl;if(!best||sc>best.sc)best={sc,a,c,L,nx,nz}}
 if(best){const mx=(best.a[0]+best.c[0])/2,mz=(best.a[1]+best.c[1])/2;const g=new THREE.Group();g.position.set(mx+best.nx*.4,EXB||0,mz+best.nz*.4);g.rotation.y=Math.atan2(best.nx,best.nz);g.userData.dr=1;scene.add(g);
  const R2=Math.min(best.L*.32,4.6),leg=H*.42;for(const sx of[-1,1])mesh(BOX,WH,sx*R2,leg/2,0,.7,leg,.7,g);const ar=new THREE.Mesh(new THREE.TorusGeometry(R2,.35,8,28,Math.PI),WH);ar.position.y=leg;g.add(ar);
  const tm=canvasTex(512,96,(q,w,h)=>{q.fillStyle='#f4f4f2';q.fillRect(0,0,w,h);q.fillStyle='#3a3a3a';q.font='bold 64px Arial';q.textAlign='center';q.textBaseline='middle';q.fillText('МУЗЕЙ',w/2,h/2+3)},true);const sb=mesh(PLANE,new THREE.MeshLambertMaterial({map:tm}),0,3.4,.12,R2*1.4,R2*.26,1,g,true);
  mesh(BOX,mat(0x23272b),0,1.3,.05,R2*1.2,2.6,.1,g);
  const r=mulberry(19);const st=mat(0x8b8174);for(let k=0;k<6;k++){const u=-R2-3+k*1.5,v=5+r()*2;const sx=mx+best.nx*v+(-best.nz)*u*(1)*-1,sz=mz+best.nz*v+best.nx*u*-1;const o=mesh(BOX,st,sx,.85,sz,.55,1.7,.38);o.rotation.y=r()*.6;o.rotation.z=(r()-.5)*.12}}
 addPoly(p,H,'Харківський історичний музей');LM.push(['Исторический музей',cx,cz,'#3f7f98'])}

// ===== АЗК ОККО, Клочківська, 44 (OSM way 1530169364): навіс над колонками (контур OSM building=roof), колонки, стела з цінами біля дороги, вивіска на магазині =====
// фірмовий стиль з 2018 р.: білий навіс, чорний напис OKKO, яскраві кольори видів пального; ціни — ігрові оцінки
function okkoStation(b,cx,cz){const p=b.p;let L=0,A=null,B=null;for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l>L){L=l;A=a;B=c}}
 const ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L;let w=0;for(const q of p)w=Math.max(w,Math.abs((q[0]-A[0])*-uz+(q[1]-A[1])*ux));const ang=Math.atan2(ux,uz);
 const g=new THREE.Group();g.position.set(cx,HG?TH(cx,cz):0,cz);g.rotation.y=ang;g.userData.dr=1;scene.add(g);const WH=mat(0xf6f6f4),GR=pbrMat(0xb9bec4,{metalness:.6,roughness:.4}),DK=mat(0x1d1f21);const CL=Math.min(L,28),CW=Math.max(8,Math.min(w,14));
 mesh(BOX,WH,0,5.45,0,CW,.9,CL,g);mesh(BOX,mat(0xdfe2e5),0,4.98,0,CW-.2,.05,CL-.2,g);
 const ft=canvasTex(1024,96,(q,W,H)=>{q.fillStyle='#f6f6f4';q.fillRect(0,0,W,H);q.fillStyle='#111';q.font='900 78px Arial Black,Arial';q.textAlign='center';q.textBaseline='middle';q.fillText('OKKO',W/2,H/2+4);q.fillStyle='#f2b705';q.fillRect(0,H-8,W*.25,8);q.fillStyle='#e94e1b';q.fillRect(W*.25,H-8,W*.25,8);q.fillStyle='#2bb24c';q.fillRect(W*.5,H-8,W*.25,8);q.fillStyle='#1f8fd6';q.fillRect(W*.75,H-8,W*.25,8)},true);
 const fm=new THREE.MeshLambertMaterial({map:ft,emissive:0xffffff,emissiveMap:ft,emissiveIntensity:0});SIGNS.push(fm);for(const sx of[-1,1]){const pl=mesh(PLANE,fm,sx*(CW/2+.02),5.45,0,CL,.9,1,g,true);pl.rotation.y=sx*Math.PI/2}
 const lm2=new THREE.MeshBasicMaterial({color:0xfff6e0});for(let k=-2;k<=2;k++)for(const sx of[-1,1])mesh(BOX,lm2,sx*CW*.22,4.94,k*CL/5.5,1.2,.04,.5,g,true);
 const nI=Math.max(2,Math.min(4,Math.round(CL/7)));const FUEL=[['Pulls 95','#e94e1b'],['A-95','#2bb24c'],['ДП','#111111'],['ГАЗ','#1f8fd6']];
 for(let k=0;k<nI;k++){const z=-CL/2+CL*(k+.5)/nI;mesh(CYL8,GR,0,2.5,z+1.6,.22,5,.22,g);mesh(BOX,mat(0xc9ccd0),0,.1,z,1.4,.2,4.6,g);
  mesh(BOX,WH,0,1.05,z,.6,1.7,1.1,g);mesh(BOX,DK,0,1.95,z,.62,.12,1.12,g);for(const sx of[-1,1]){const lt=canvasTex(128,128,(q,W,H)=>{q.fillStyle='#f6f6f4';q.fillRect(0,0,W,H);FUEL.forEach(([n,c],i)=>{q.fillStyle=c;q.fillRect(6,8+i*30,22,22);q.fillStyle='#222';q.font='bold 18px Arial';q.fillText(n,34,26+i*30)})},true);const pl=mesh(PLANE,new THREE.MeshLambertMaterial({map:lt}),sx*.31,1.2,z,.9,.9,1,g,true);pl.rotation.y=sx*Math.PI/2}
  mesh(BOX,mat(0xd23b2f),.4,.4,z+.9,.25,.8,.25,g)}
 // стела з цінами — біля в'їзду з Клочківської
 let best=null,bd=60;for(const r of D.roads){if(r.n!=='Клочківська вулиця')continue;for(let i=1;i<r.p.length;i++){const[d,px,pz]=segD(cx,cz,r.p[i-1][0],r.p[i-1][1],r.p[i][0],r.p[i][1]);if(d<bd){bd=d;best=[px,pz]}}}
 if(best){const dx=cx-best[0],dz=cz-best[1],dl=Math.hypot(dx,dz)||1;const tx=best[0]+dx/dl*((D.roads.find(r=>r.n==='Клочківська вулиця').w||14)/2+3),tz=best[1]+dz/dl*((D.roads.find(r=>r.n==='Клочківська вулиця').w||14)/2+3);
  const st=new THREE.Group();st.position.set(tx,HG?TH(tx,tz):0,tz);st.rotation.y=Math.atan2(-dx,-dz)+Math.PI/2;st.userData.dr=1;scene.add(st);mesh(BOX,DK,0,3.6,0,1.9,7.2,.35,st);
  const pt=canvasTex(256,768,(q,W,H)=>{q.fillStyle='#f6f6f4';q.fillRect(0,0,W,H);q.fillStyle='#111';q.font='900 64px Arial Black,Arial';q.textAlign='center';q.fillText('OKKO',W/2,90);const P=[['Pulls 95','64.99','#e94e1b'],['A-95','61.49','#2bb24c'],['ДП','58.99','#111'],['ГАЗ','35.49','#1f8fd6']];P.forEach(([n,v,c],i)=>{const y=150+i*140;q.fillStyle=c;q.fillRect(14,y,W-28,110);q.fillStyle='#fff';q.font='bold 34px Arial';q.textAlign='left';q.fillText(n,26,y+44);q.font='bold 46px Arial';q.textAlign='right';q.fillText(v,W-24,y+96)})},true);
  const pm=new THREE.MeshLambertMaterial({map:pt,emissive:0xffffff,emissiveMap:pt,emissiveIntensity:0});SIGNS.push(pm);for(const sz of[-1,1]){const pl=mesh(PLANE,pm,0,3.9,sz*.18,1.75,5.25,1,st,true);if(sz<0)pl.rotation.y=Math.PI}addPoly([[tx-1,tz-1],[tx+1,tz-1],[tx+1,tz+1],[tx-1,tz+1]],7,'стела ОККО')}
 // вивіска на магазині
 const shop=D.b.find(q=>q.ad==='44'&&Math.hypot(q.p.reduce((s2,w2)=>s2+w2[0],0)/q.p.length+86.3,q.p.reduce((s2,w2)=>s2+w2[1],0)/q.p.length-678)<4);
 if(shop){const sx2=shop.p.reduce((s2,w2)=>s2+w2[0],0)/shop.p.length,sz2=shop.p.reduce((s2,w2)=>s2+w2[1],0)/shop.p.length;const dx=cx-sx2,dz=cz-sz2,dl=Math.hypot(dx,dz);const t=sign('OKKO',sx2+dx/dl*6.2,3.9,sz2+dz/dl*6.2,Math.atan2(dx,dz),'#f6f6f4','#111111',5,true)}
 for(let k=0;k<nI;k++){const z=-CL/2+CL*(k+.5)/nI;const wx=cx+uz*0+ux*z,wz=cz+uz*z;addPoly([[wx-.7,wz-.7],[wx+.7,wz-.7],[wx+.7,wz+.7],[wx-.7,wz+.7]],2,'колонка ОККО')}
 Z.push({name:'АЗК ОККО',x:cx,z:cz,a:'fast_food',oh:'24/7',acts:[['Кава',-45,{en:15}],['Хот-дог',-85,{fo:35}],['Кава і хот-дог',-120,{en:15,fo:35}]]});LM.push(['АЗК ОККО',cx,cz,'#2bb24c'])}
function smallCanopy(b,cx,cz){extrude(b.p,4.2,4.6,[mat(0xf6f6f4),mat(0xf6f6f4)]);for(const q of b.p)mesh(CYL8,pbrMat(0xb9bec4,{metalness:.6,roughness:.4}),q[0]*.85+cx*.15,(EXB||0)+2.1,q[1]*.85+cz*.15,.12,4.2,.12)}

// ===== СВІТЛОФОРИ (OSM traffic_signals з напрямком): стовп праворуч від смуги біля стоп-лінії, голова дивиться на потік; на широких — консоль над дорогою =====
// у кожного перехрестя свій цикл 50 с: фаза А зелений 20 · жовтий 3 · усі червоні 2, потім фаза Б так само; машини гальмують перед стоп-лінією на червоний і жовтий
const SGN=[];window.SGN=SGN;let SG_OFF={};
function sigState(s,t){const off=SG_OFF[s.j]||(SG_OFF[s.j]=((s.j*7919)%50));const u=(t+off)%50,v=s.g?((u+25)%50):u;return v<20?'G':v<23?'Y':'R'}
function buildSignals(){const L=(D.sig||[]).filter(s=>s.k==='s');if(!L.length)return;const PM=pbrMat(0x2a2e33,{metalness:.65,roughness:.45}),HB=mat(0x15171a);
 for(const s of L){const dx=Math.sin(s.h),dz=Math.cos(s.h),rx=-dz,rz=dx;let off=s.w/2+.9;/* стовп — на тротуарі: якщо там ще проїжджа частина (асфальт площі, ширша дорога, перехрестя) — відсуваємо назовні до 20 м */for(let k=0;k<40&&onCarriage(s.x+rx*off,s.z+rz*off,.3);k++)off+=.5;if(onCarriage(s.x+rx*off,s.z+rz*off,.3))continue;/* тротуару поруч нема (середина перехрестя) — світлофор не ставимо */const px=s.x+rx*off,pz=s.z+rz*off;s.px=px;s.pz=pz;s.dx=dx;s.dz=dz;s.rx=rx;s.rz=rz;
  const g=new THREE.Group();g.position.set(px,0,pz);g.rotation.y=s.h+Math.PI;g.userData.sig=1;scene.add(g);mesh(CYL8,PM,0,1.9,0,.09,3.8,.09,g);
  const head=(hx,hy)=>{mesh(BOX,HB,hx,hy,0,.34,1.05,.26,g);/* контрастний екран: чорний щит з білою облямівкою лише спереду — ззаду світлофор темний (owl 26.12: білі прямокутники над Сумською — то був білий щит, видний зі спини) */mesh(BOX,HB,hx,hy,-.15,.46,1.2,.03,g).userData.sigBack=1;mesh(BOX,mat(0xf2f2f2),hx,hy,-.132,.46,1.2,.004,g);mesh(BOX,HB,hx,hy,-.128,.4,1.14,.004,g);const ls=[];['r','y','g'].forEach((c,i)=>{const m=new THREE.MeshBasicMaterial({color:0x222222});{const lo=mesh(CYL8,m,hx,hy+.33-i*.33,.135,.12,.03,.12,g,true);lo.rotation.x=Math.PI/2;m.userData.o=lo}/* для ореолу (07g-kadr) */mesh(BOX,HB,hx,hy+.43-i*.33,.2,.26,.03,.12,g);ls.push(m)});return ls};
  s.L=[head(0,3.15)];if(s.w>=10){mesh(BOX,PM,-off/2,5.6,0,off+.3,.12,.12,g);mesh(CYL8,PM,0,4.75,0,.09,1.7,.09,g);s.L.push(head(-off*.6,5.0))}
  addPoly([[px-.2,pz-.2],[px+.2,pz-.2],[px+.2,pz+.2],[px-.2,pz+.2]],3.8,null);SGN.push(s)}}
let SG_T=-1;function sigTick(t){if(Math.floor(t*4)===SG_T)return;SG_T=Math.floor(t*4);const bl=Math.floor(t*2)%2;
 for(const s of SGN){const st=sigState(s,t);if(st===s.st)continue;s.st=st;for(const ls of s.L){ls[0].color.setHex(st==='R'?0xff2a1a:0x2a1010);ls[1].color.setHex(st==='Y'?0xffb000:0x2a2210);ls[2].color.setHex(st==='G'?0x20ff70:0x102a18)}}}
// відстань до стоп-лінії свого світлофора, якщо треба стояти (червоний або жовтий, коли ще далеко); інакше -1
let SGL=null;/* стан світлофора, до якого стоїмо (останній виклик sigStopDist) */
function sigStopDist(x,z,fx,fz,L){let best=-1;SGL=null;for(const s of SGN){const ax=s.x-x,az=s.z-z;if(Math.abs(ax)>30||Math.abs(az)>30)continue;if(s.dx*fx+s.dz*fz<.8)continue;const along=ax*fx+az*fz-L/2,lat=Math.abs(ax*s.rx+az*s.rz);if(along<-.5||along>28||lat>s.w/2+1.5)continue;const st=s.st||sigState(s,performance.now()/1000);if(st==='G'||(st==='Y'&&along<7))continue;if(best<0||along<best){best=along;SGL=st}}return best}
// ===== ДОРОЖНІ ЗНАКИ за ДСТУ 4100 (OSM): 2.1 «Дати дорогу», 2.2 «STOP», 5.35.1 «Пішохідний перехід», 5.5 «Одностороння дорога», 3.21 «В'їзд заборонено» =====
const SIGNT={};function signTex(k){if(SIGNT[k])return SIGNT[k];return SIGNT[k]=canvasTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);
 if(k==='gw'){g.fillStyle='#fff';g.beginPath();g.moveTo(6,10);g.lineTo(122,10);g.lineTo(64,118);g.closePath();g.fill();g.strokeStyle='#d21f1f';g.lineWidth=12;g.lineJoin='round';g.beginPath();g.moveTo(12,14);g.lineTo(116,14);g.lineTo(64,112);g.closePath();g.stroke()}
 else if(k==='st'){g.fillStyle='#fff';g.beginPath();for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;g.lineTo(64+60*Math.cos(a),64+60*Math.sin(a))}g.closePath();g.fill();g.fillStyle='#d21f1f';g.beginPath();for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;g.lineTo(64+55*Math.cos(a),64+55*Math.sin(a))}g.closePath();g.fill();g.fillStyle='#fff';g.font='bold 34px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('STOP',64,66)}
 else if(k==='pc'){g.fillStyle='#fff';g.fillRect(4,4,120,120);g.fillStyle='#1d5fb4';g.fillRect(9,9,110,110);g.fillStyle='#fff';g.beginPath();g.moveTo(64,16);g.lineTo(114,108);g.lineTo(14,108);g.closePath();g.fill();g.fillStyle='#111';for(let i=0;i<4;i++)g.fillRect(30+i*18,96,10,8);g.beginPath();g.arc(66,46,7,0,7);g.fill();g.lineWidth=6;g.strokeStyle='#111';g.lineCap='round';g.beginPath();g.moveTo(64,54);g.lineTo(60,74);g.lineTo(52,90);g.moveTo(60,74);g.lineTo(70,90);g.moveTo(63,60);g.lineTo(52,68);g.moveTo(63,60);g.lineTo(74,66);g.stroke()}
 else if(k==='ow'){g.fillStyle='#fff';g.fillRect(4,4,120,120);g.fillStyle='#1d5fb4';g.fillRect(9,9,110,110);g.fillStyle='#fff';g.beginPath();g.moveTo(64,16);g.lineTo(96,56);g.lineTo(74,56);g.lineTo(74,112);g.lineTo(54,112);g.lineTo(54,56);g.lineTo(32,56);g.closePath();g.fill()}
 else if(k==='ne'){g.fillStyle='#fff';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.fillStyle='#d21f1f';g.beginPath();g.arc(64,64,57,0,7);g.fill();g.fillStyle='#fff';g.fillRect(20,54,88,20)}
 else if(k==='main'){g.save();g.translate(64,64);g.rotate(Math.PI/4);g.fillStyle='#fff';g.fillRect(-42,-42,84,84);g.fillStyle='#f2c200';g.fillRect(-32,-32,64,64);g.restore()}})}
function buildSigns(){const L=(D.sig||[]).filter(s=>s.k!=='s');if(!L.length)return;const PM=mat(0x8a8f95),BK=mat(0x9aa0a6);const by={};const HANG={};
 for(const s of L){const dx=Math.sin(s.h),dz=Math.cos(s.h),rx=-dz,rz=dx;const off=s.w/2+(s.k==='pc'?1:.8);let px=s.x+rx*off,pz=s.z+rz*off;if(s.k==='ow'||s.k==='ne'){px+=dx*3;pz+=dz*3}
  if(blocked(px,pz,.15)){px=s.x+rx*(off-.4);pz=s.z+rz*(off-.4);if(blocked(px,pz,.1))continue}
  {const near=[];for(const r of D.roads){if(r.t==='service')continue;let dm=1e9,qx=0,qz=0;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],c=r.p[i];if(Math.min(a[0],c[0])>px+30||Math.max(a[0],c[0])<px-30||Math.min(a[1],c[1])>pz+30||Math.max(a[1],c[1])<pz-30)continue;const[d,x2,z2]=segD(px,pz,a[0],a[1],c[0],c[1]);if(d-(r.w||7)/2<dm){dm=d-(r.w||7)/2;qx=x2;qz=z2}}if(dm<4.5)near.push([qx-px,qz-pz])}
   let isl=false;for(let a=0;a<near.length&&!isl;a++)for(let b=a+1;b<near.length;b++){const[u1,v1]=near[a],[u2,v2]=near[b];if((u1*u2+v1*v2)/(Math.hypot(u1,v1)*Math.hypot(u2,v2)+1e-6)<-.5){isl=true;break}}const nr=isl?2:0;
   if(nr>=2||(carEdge(px,pz)<.5&&!inCWAll(px,pz))){(HANG[s.k]||(HANG[s.k]=[])).push([s.x,s.z,s.h,s.w]);continue}}// на острівцях між дорогами знак не ставимо — у Харкові такі знаки висять на розтяжках над дорогою
  {const okP=(x,z)=>!onCarriage(x,z,.5)&&!inMedian(x,z)&&railDist(x,z)>=2.2/* і не на коліях (owl 26.12) */;let ok=okP(px,pz);for(let st=0;!ok&&st<40;st++){px+=rx*.5;pz+=rz*.5;ok=okP(px,pz)&&!blocked(px,pz,.15)}if(!ok)continue}// знак — тільки на тротуарі, не на проїжджій частині
  (by[s.k]||(by[s.k]=[])).push([px,pz,s.h])}
 window.__signPos=Object.values(by).flat().map(q=>[q[0],q[1]]);window.__signs=Object.fromEntries(Object.entries(by).map(([k,v])=>[k,v.length]));for(const k in by){const P=by[k];inst(CYL8,PM,P,(q,o)=>{o.position.set(q[0],1.35,q[1]);o.scale.set(.045,2.7,.045)});
  const fm=new THREE.MeshLambertMaterial({map:signTex(k),transparent:true,alphaTest:.4,side:THREE.FrontSide});const pg=new THREE.PlaneGeometry(.7,.7);
  inst(pg,fm,P,(q,o)=>{o.position.set(q[0]-Math.sin(q[2])*.04,2.45,q[1]-Math.cos(q[2])*.04);o.rotation.y=q[2]+Math.PI});inst(pg,BK,P,(q,o)=>{o.position.set(q[0],2.45,q[1]);o.rotation.y=q[2]})}
 // знаки на розтяжках: трос поперек проїжджої частини на висоті ~6 м між двома опорами контактної мережі, знак висить над смугою
 {const W2=mat(0x2a2c2e),PL=mat(0x7d8288);const poles=[],signs={};for(const k in HANG)for(const[x,z,h,w]of HANG[k]){const rx=-Math.cos(h),rz=Math.sin(h);const hw=(w||8)/2+1.2;
   const isl2=(px,pz)=>{/* точка між двома проїжджими частинами (острівець, середина перехрестя) — опору тут не ставимо */const nr=[];for(const r of D.roads){if(r.t==='service')continue;let dm=1e9,qx=0,qz=0;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],c=r.p[i];if(Math.min(a[0],c[0])>px+20||Math.max(a[0],c[0])<px-20||Math.min(a[1],c[1])>pz+20||Math.max(a[1],c[1])<pz-20)continue;const[d,x2,z2]=segD(px,pz,a[0],a[1],c[0],c[1]);if(d-(r.w||7)/2<dm){dm=d-(r.w||7)/2;qx=x2;qz=z2}}if(dm<7)nr.push([qx-px,qz-pz])}for(let a=0;a<nr.length;a++)for(let b=a+1;b<nr.length;b++){const[u1,v1]=nr[a],[u2,v2]=nr[b];if((u1*u2+v1*v2)/(Math.hypot(u1,v1)*Math.hypot(u2,v2)+1e-6)<-.3)return true}return false};
   const out=sg=>{let d=hw;for(;d<22;d+=.5){const px=x+rx*sg*d,pz=z+rz*sg*d;if(!onCarriage(px,pz,.6)&&!inMedian(px,pz)&&!isl2(px,pz)&&!blocked(px,pz,.2))return[px,pz,d]}return null};/* опори — лише на тротуарі, не на проїжджій частині */
   let A=out(1),Bq=out(-1);if(!A||!Bq)continue;
   /* поруч уже стоїть опора (розтяжка іншого знака на цьому ж місці або опора тролейбусної мережі) з того самого боку, до 5 м — трос чіпляємо до неї: раніше кожен знак ставив свою пару опор, і виростали 2–3 стовпи за 0,5 м (owl 27.12, тест pole_cluster) */
   const snap=(Q,sg)=>{let b=null,bd=5;for(const e of poles.concat((window.__trollNet&&__trollNet.tp)||[])){const d=Math.hypot(e[0]-Q[0],e[1]-Q[1]),lat=((e[0]-x)*rx+(e[1]-z)*rz)*sg;if(d<bd&&lat>hw-1.5){bd=d;b=e}}return b?[b[0],b[1],Q[2],1]:Q};A=snap(A,1);Bq=snap(Bq,-1);
   for(const Q of[A,Bq])if(!Q[3])poles.push([Q[0],Q[1]]);const cx2=(A[0]+Bq[0])/2,cz2=(A[1]+Bq[1])/2,LL=Math.hypot(A[0]-Bq[0],A[1]-Bq[1]);
   const cab=mesh(CYL6,W2,cx2,TH(cx2,cz2)+6.2,cz2,.015,LL,.015,null);cab.rotation.order='YXZ';cab.rotation.y=Math.atan2(rx,rz);cab.rotation.x=Math.PI/2;cab.userData.dr=1;
   const sx=x+rx*(w||8)/4,sz=z+rz*(w||8)/4;(signs[k]||(signs[k]=[])).push([sx,sz,h]);mesh(CYL6,W2,sx,TH(sx,sz)+5.95,sz,.01,.5,.01,null).userData.dr=1}
  inst(CYL8,PL,poles,(q,o)=>{o.position.set(q[0],3.3,q[1]);o.scale.set(.09,6.6,.09)});
  for(const k in signs){const P2=signs[k];const fm=new THREE.MeshLambertMaterial({map:signTex(k),transparent:true,alphaTest:.4,side:THREE.FrontSide});const pg=new THREE.PlaneGeometry(.7,.7);
   inst(pg,fm,P2,(q,o)=>{o.position.set(q[0]-Math.sin(q[2])*.04,5.45,q[1]-Math.cos(q[2])*.04);o.rotation.y=q[2]+Math.PI});inst(pg,BK,P2,(q,o)=>{o.position.set(q[0],5.45,q[1]);o.rotation.y=q[2]})}
  window.__polePos=poles.slice();window.__hang=Object.values(HANG).reduce((a,b)=>a+b.length,0)}}

// ===== «Стекляшка» біля метро «Університет» (фото 2020, Наталья Шамина): низький скляний павільйон під білим плоским козирком, на даху — світлодіодний екран =====
/* БЦ Platinum Plaza, Сумська, 72 (фото allbc.info від користувача 16.12): суцільне скло в тонких рамах з окремими теплими (теракотовими) панелями, сірий кам'яний каркас — консоль-«рамка» над фасадом до Сумської, сірий верхній пояс з написом PLATINUM PLAZA, перший поверх — вітрини між світлими пілонами */
/* Палац праці, фасад до майдану Конституції (фото uk.wikipedia «Пл.Конституції 1.jpg», від користувача 16.12): сіро-коричневий тиньк, вікна у світлих обрамленнях з сандриками, велика арка проїзду на два поверхи з написом «ПАЛАЦ ПРАЦІ», над нею вузьке арочне вікно в білій рамі, балкони з балюстрадою і білими статуями, карниз із «перлинами». Межі фасаду — з частин будинку OSM (x 286.6, z 1423.9…1469.6, h 24) */
function palacPratsi(){if(palacPratsi.done)return;palacPratsi.done=1;const L=45.7,H=24.4,X=286.5,Z0=1423.9;const W=1024,Hh=Math.round(1024*H/L);
 const tx=canvasTex(W,Hh,(g,w,h)=>{const sx=w/L,sy=h/H,Y=y=>h-y*sy;g.fillStyle='#766c63';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){g.fillStyle=`rgba(${Math.random()<.5?40:200},${Math.random()<.5?35:190},30,.05)`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}
  const C='#e9e2d2',bands=[[4.6,.35],[8.4,.5],[21.2,.45],[H-.6,.6]];g.fillStyle=C;for(const[y,t]of bands)g.fillRect(0,Y(y+t),w,t*sy);
  /* «перлини» під верхнім карнизом */for(let x=.6;x<L;x+=1.1){g.beginPath();g.arc(x*sx,Y(20.7),.16*sx,0,7);g.fill()}
  const mid=L/2,bay=3.45,nb=Math.floor(mid/bay);const floors=[[5.2,2],[9.2,2.1],[12.6,2.1],[16,2.1],[21.9,1.6]];
  const win=(x,y,ww,hh,ped)=>{g.fillStyle=C;g.fillRect((x-ww/2-.22)*sx,Y(y+hh+.2),(ww+.44)*sx,(hh+.42)*sy);if(ped){g.beginPath();g.moveTo((x-ww/2-.35)*sx,Y(y+hh+.2));g.lineTo(x*sx,Y(y+hh+.75));g.lineTo((x+ww/2+.35)*sx,Y(y+hh+.2));g.fill()}g.fillStyle='#2b3036';g.fillRect((x-ww/2)*sx,Y(y+hh),ww*sx,hh*sy);g.fillStyle='rgba(200,205,210,.35)';g.fillRect((x-.04)*sx,Y(y+hh),.08*sx,hh*sy);g.fillRect((x-ww/2)*sx,Y(y+hh*.7),ww*sx,.07*sy)};
  for(let k=-nb;k<=nb;k++){const x=mid+k*bay;if(Math.abs(k)<1)continue;for(const[y,hh]of floors)win(x,y,1.5,hh,y>21);/* перший поверх — вітрини */g.fillStyle='#24292e';g.fillRect((x-1.25)*sx,Y(4.1),2.5*sx,3.4*sy)}
  /* центральна вісь: арка проїзду на два поверхи, над нею високе арочне вікно в білій рамі до карниза */g.fillStyle=C;g.beginPath();g.moveTo((mid-3.8)*sx,Y(0));g.lineTo((mid-3.8)*sx,Y(5.6));g.arc(mid*sx,Y(5.6),3.8*sx,Math.PI,0);g.lineTo((mid+3.8)*sx,Y(0));g.fill();g.fillStyle='#1b1d20';g.beginPath();g.moveTo((mid-3.3)*sx,Y(0));g.lineTo((mid-3.3)*sx,Y(5.6));g.arc(mid*sx,Y(5.6),3.3*sx,Math.PI,0);g.lineTo((mid+3.3)*sx,Y(0));g.fill();
  g.fillStyle=C;g.font=`bold ${Math.round(.75*sy)}px sans-serif`;g.textAlign='center';g.fillText('ПАЛАЦ',mid*sx,Y(6.6));g.fillText('ПРАЦІ',mid*sx,Y(5.7));
  g.fillStyle=C;g.fillRect((mid-1.7)*sx,Y(19.5),3.4*sx,9.8*sy);g.beginPath();g.arc(mid*sx,Y(19.5),1.7*sx,Math.PI,0);g.fill();g.fillStyle='#776d64';g.fillRect((mid-1.25)*sx,Y(19.3),2.5*sx,9.4*sy);g.beginPath();g.arc(mid*sx,Y(19.3),1.25*sx,Math.PI,0);g.fill();win(mid,16.2,1.3,2.4);win(mid,12.6,1.3,2.1);
  /* балкони з балюстрадою і статуї між вікнами третього поверху */for(const sd of[-1,1])for(let k=1;k<=3;k++){const x=mid+sd*(k*bay+bay/2);g.fillStyle=C;g.fillRect((x-.5)*sx,Y(11.6),1*sx,3*sy);g.beginPath();g.arc(x*sx,Y(11.85),.35*sx,0,7);g.fill()}
  for(const sd of[-1,1]){g.fillStyle=C;g.fillRect((mid+sd*bay*2.5-bay*1.6)*sx,Y(9.3),bay*3.2*sx,.9*sy)}});
 const y0=TH(X,Z0+L/2)-.3;const m=new THREE.Mesh(new THREE.PlaneGeometry(L,H+.3),new THREE.MeshLambertMaterial({map:tx,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));m.rotation.y=-Math.PI/2;m.position.set(X,y0+(H+.3)/2,Z0+L/2);m.userData.dr=1;scene.add(m)}
function platinumPlaza(b){const p=b.p,H=22,G1=4.6;const gt=canvasTex(256,256,(g,w,h)=>{const r=mulberry(72);for(let y=0;y<4;y++)for(let x=0;x<6;x++){const warm=r()<.14;const gr=g.createLinearGradient(0,y*64,0,y*64+64);gr.addColorStop(0,warm?'#b9846a':'#8ea0ad');gr.addColorStop(1,warm?'#8f5c47':'#5d6f7c');g.fillStyle=gr;g.fillRect(x*w/6,y*64,w/6,64)}g.fillStyle='#3d4247';for(let x=0;x<=6;x++)g.fillRect(x*w/6-1.5,0,3,h);for(let y=0;y<=4;y++)g.fillRect(0,y*64-2,w,4)});gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.repeat.set(1/7.2,1/14.4);
 /* скло з рельєфом рам і відблиском на ПК (було пласке Lambert — тест facade_flat) */const GL=RMat({map:gt,emissive:0x0d1418},2,30,0x2a2f33),GR=mat(0x8c9196),GR2=mat(0x6d7277),ST=mat(0xd9dbdc);
 extrude(p,0,G1,[GR,new THREE.MeshLambertMaterial({color:0x2c3a44})]);extrude(scaleP(p,p.reduce((a,q)=>a+q[0],0)/p.length,p.reduce((a,q)=>a+q[1],0)/p.length,1.0),G1,H,[GR,GL]);extrude(scaleP(p,p.reduce((a,q)=>a+q[0],0)/p.length,p.reduce((a,q)=>a+q[1],0)/p.length,1.01),H-1.4,H,[GR,GR]);
 /* фасад до Сумської — ребро з найменшою відстанню до дороги */let f=null;for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<12)continue;let nx=-(C[1]-A[1])/L,nz=(C[0]-A[0])/L;const mx=(A[0]+C[0])/2,mz=(A[1]+C[1])/2;if(pip(mx+nx*.4,mz+nz*.4,p)){nx=-nx;nz=-nz}const rd=roadDist(mx+nx*6,mz+nz*6);if(!f||rd<f.rd)f={rd,cx:mx,cz:mz,nx,nz,L}}if(!f)return;
 const g=facGroup(f,0);const W=f.L;for(let k=0;k<=Math.round(W/6);k++)mesh(BOX,ST,-W/2+k*W/Math.round(W/6),G1/2,.25,.7,G1,.5,g);/* пілони вітрин */
 mesh(BOX,GR,-W*.1,15.2,1.3,W*.75,1.4,2.6,g);mesh(BOX,GR,-W*.47,9.9,1.3,1.4,10.6,2.6,g);mesh(BOX,GR2,W*.27,10.5,.9,.9,9,1.8,g);/* консоль-рамка */
 mesh(BOX,GR,0,G1+.25,.6,W+.4,.5,1.2,g);/* козирок над вітринами */
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(9,.9),new THREE.MeshLambertMaterial({map:canvasTex(512,52,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='#f4f6f8';q.font='600 40px sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('PLATINUM PLAZA',w/2,h/2+2)}),transparent:true,emissive:0x222222}));sg.position.set(W*.22,H-.7,.08);g.add(sg)}
function stekliashka(b,cx,cz){const p=b.p;
 /* Павільйон входу в метро «Університет» (пр. Незалежності, 37) — за фото owl 27.12 (Google Street View, червень 2015): низька світло-сіра коробка з облицювальних плит,
    тонкий плоский дах з великим виносом, на фасаді до переходу два блоки скляних дверей у темних рамах; позаду на темній тумбі — великий екран, за ним ялини.
    Раніше тут була «стекляшка» з білою плиткою і жовто-синіми лайтбоксами — owl: «Знаменитий спуск… не так виглядає» (тест metro_univ) */
 const PN=new THREE.MeshLambertMaterial({map:canvasTex(256,128,(c,w,h)=>{c.fillStyle='#d8d9d5';c.fillRect(0,0,w,h);for(let k=0;k<1400;k++){const v=198+Math.random()*30|0;c.fillStyle=`rgb(${v},${v+1},${v-2})`;c.fillRect(Math.random()*w,Math.random()*h,2,2)}c.fillStyle='rgba(90,92,92,.55)';for(let x=0;x<w;x+=64)c.fillRect(x,0,2,h);c.fillRect(0,h/2,w,2);c.fillRect(0,0,w,2)})});PN.map.wrapS=PN.map.wrapT=THREE.RepeatWrapping;PN.map.repeat.set(1/2.4,1/2.8);
 const RF=mat(0xbfc1bf),UN=mat(0x8d9091);
 extrude(scaleP(p,cx,cz,1),0,3.0,[PN,UN]);/* стіни */extrude(scaleP(p,cx,cz,1.1),3.0,3.35,[RF,RF]);/* плоский дах з виносом */
 /* фасад із дверима — ребро, на якому стоять точки входу OSM (двоє дверей павільйону); без них — довге ребро ближче до дороги */const MD=D.pts.filter(q=>q.t==='metro'&&Math.hypot(q.x-cx,q.z-cz)<25);/* майже прямі сусідні ребра контуру — одна стіна (у OSM стіна з дверима розбита точками входу на 3 ребра) */const E=[];for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],l=Math.hypot(C[0]-A[0],C[1]-A[1]);if(l<.01)continue;const e=E[E.length-1];if(e){const ux=e[1][0]-e[0][0],uz=e[1][1]-e[0][1],ul=Math.hypot(ux,uz);if(((C[0]-A[0])*ux+(C[1]-A[1])*uz)/(l*ul)>.985){e[1]=C;continue}}E.push([A,C])}if(E.length>2){const a=E[0],y=E[E.length-1];const ux=a[1][0]-a[0][0],uz=a[1][1]-a[0][1],vx=y[1][0]-y[0][0],vz=y[1][1]-y[0][1];if((ux*vx+uz*vz)/(Math.hypot(ux,uz)*Math.hypot(vx,vz))>.985){a[0]=y[0];E.pop()}}
 let f=null;for(const[A,C]of E){const L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<5)continue;let nx=-(C[1]-A[1])/L,nz=(C[0]-A[0])/L;const mx=(A[0]+C[0])/2,mz=(A[1]+C[1])/2;if(pip(mx+nx*.4,mz+nz*.4,p)){nx=-nx;nz=-nz}const on=MD.filter(q=>segD(q.x,q.z,A[0],A[1],C[0],C[1])[0]<1.5);const rd=on.length?-1e3-on.length:roadDist(mx+nx*6,mz+nz*6)-L*.6;if(!f||rd<f.rd)f={rd,cx:mx,cz:mz,nx,nz,L,on}}
 if(f){const g=facGroup(f,0);const FR=mat(0x26292c),GLs=new THREE.MeshPhongMaterial({color:0x3c4a54,shininess:80,specular:0x8a9298,emissive:0x0a0e11});const W=f.L;
  /* два блоки по три двері: темна рама, скло, ручки; над дверима — темна фрамуга */let DX=[-W*.2,W*.2];if(f.on.length){/* уздовж фасаду (локальна x = (−nz, nx)·d з урахуванням повороту групи) — центри блоків над точками OSM, не ближче 4,2 м один до одного */const u=q=>(q.x-f.cx)*f.nz-(q.z-f.cz)*f.nx;const us=f.on.map(u).sort((a,b)=>a-b),m=(us[0]+us[us.length-1])/2,h=Math.max(2.1,(us[us.length-1]-us[0])/2);DX=f.on.length>1?[m-h,m+h]:[m];DX=DX.map(x=>Math.max(-W/2+1.7,Math.min(W/2-1.7,x)))}
  const lx=(x,o)=>[f.cx+f.nx*o+f.nz*x,f.cz+f.nz*o-f.nx*x];/* локальна точка фасаду → світ */
  for(const bx of DX){mesh(BOX,FR,bx,1.3,.04,3.3,2.6,.12,g);for(let k=-1;k<=1;k++){mesh(BOX,GLs,bx+k*1.05,1.12,.11,.86,2.06,.04,g);mesh(BOX,mat(0xb8bcc0),bx+k*1.05+.3,1.1,.15,.04,.5,.04,g)}mesh(BOX,GLs,bx,2.38,.11,3.0,.3,.04,g)}
  /* вхід у метро — біля дверей павільйону (як у «Держпрома»: двері вестибюля без відкритого спуску) */if(f.on.length){const dm=(DX[0]+DX[DX.length-1])/2,zp=lx(dm,1.4);Z.push({name:'Метро «Університет»',x:zp[0],z:zp[1],metro:'Університет',acts:[],pav:1});window.__univDoors=DX.map(x=>lx(x,.12))}
  /* ялини позаду павільйону */const FT=mat(0x203a2a),TR=mat(0x3d2f25);const dep=Math.max(...p.map(q=>-((q[0]-f.cx)*f.nx+(q[1]-f.cz)*f.nz)));for(const[u,v,hh]of[[-W*.35,-2.5,8.5],[-W*.05,-4,10],[W*.25,-3,9],[W*.45,-4.5,7.5]]){const[fx,fz]=lx(u,v-dep);if(pip(fx,fz,p)||blocked(fx,fz,.6)||roadDist(fx,fz)<1.5)continue;const t=new THREE.Group();t.position.set(fx,TH(fx,fz),fz);t.userData.dr=1;scene.add(t);mesh(CYL8,TR,0,.8,0,.18,1.6,.18,t);for(let k=0;k<4;k++)mesh(CONE,FT,0,1.4+k*hh*.2,0,(1-k*.2)*hh*.24,hh*.32,(1-k*.2)*hh*.24,t);addPoly([[fx-.3,fz-.3],[fx+.3,fz-.3],[fx+.3,fz+.3],[fx-.3,fz+.3]],hh,'ялина').tree=1}}
 /* екран на темній тумбі над задньою частиною даху (на фото — за павільйоном) */
 let L=0,A=null,B=null;for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l>L){L=l;A=a;B=c}}
 const ang=Math.atan2(B[0]-A[0],B[1]-A[1]);const back=f?[-f.nx*1.2,-f.nz*1.2]:[0,0];const g=new THREE.Group();g.position.set(cx+back[0],(EXB||0)+3.35,cz+back[1]);g.rotation.y=ang+Math.PI/2;g.userData.dr=1;scene.add(g);
 mesh(BOX,mat(0x1b1d20),0,.75,0,2.6,1.5,1.6,g);/* тумба */mesh(BOX,mat(0x15171a),0,3.15,0,5.6,3.3,.45,g);/* рама екрана */
 const sc=canvasTex(256,160,(q,w,h)=>{const gr=q.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#7a2a22');gr.addColorStop(1,'#c4573f');q.fillStyle=gr;q.fillRect(0,0,w,h);q.fillStyle='rgba(255,255,255,.85)';q.font='bold 30px Arial';q.textAlign='center';q.fillText('ХАРКІВ',w/2,70);q.font='20px Arial';q.fillText('метро «Університет»',w/2,104)},true);
 const sm=new THREE.MeshBasicMaterial({map:sc});for(const sz of[-1,1]){const pl=mesh(PLANE,sm,0,3.15,sz*.235,5.3,3.0,1,g,true);if(sz<0)pl.rotation.y=Math.PI}
 addPoly(p,3.35,'павільйон метро «Університет»');LM.push(['метро «Університет»',cx,cz,'#9a9c9a']);window.__univPav={x:cx,z:cz,p,f:!!(f&&f.on.length),doors:window.__univDoors||[]}}

// Римарська: вивіски й башта (фото 2020–2021)
function rymExtra(b,m){if(!/^Римарська/.test(b.ad||''))return;const y0=EXB!=null?EXB:0;
 const face=()=>{let best=null;for(let i=0;i<b.p.length;i++){const A=b.p[i],C=b.p[(i+1)%b.p.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<6)continue;let nx=-(C[1]-A[1])/L,nz=(C[0]-A[0])/L;if(pip((A[0]+C[0])/2+nx*.5,(A[1]+C[1])/2+nz*.5,b.p)){nx=-nx;nz=-nz}const rd=roadDist((A[0]+C[0])/2+nx*4,(A[1]+C[1])/2+nz*4);if(!best||rd<best.rd)best={mx:(A[0]+C[0])/2,mz:(A[1]+C[1])/2,nx,nz,L,rd}}return best};
 if(b.ad==='Римарська, 21'){const f=face();if(f)signX('ХАРКІВСЬКА ФІЛАРМОНІЯ',f.mx+f.nx*.12,y0+b.h-1.4,f.mz+f.nz*.12,Math.atan2(f.nx,f.nz),'#f4ecd0','#5a4320',8,false,.12)}
 if(b.ad==='Римарська, 4'){const f=face();if(f)signX('ЛОМБАРДЪ',f.mx+f.nx*.1,y0+2.9,f.mz+f.nz*.1,Math.atan2(f.nx,f.nz),'#efe9e0','#2b2b2b',3,false,.1)}}
// Римарська, 7: надбудова з баштою під синім куполом із золотою маківкою (фото 2020)
function rymTower(){const bs=D.b.filter(b=>b.ad==='Римарська, 7');if(!bs.length)return;const b=bs.sort((a,c)=>c.h-a.h)[0];let x=0,z=0;for(const q of b.p){x+=q[0];z+=q[1]}x/=b.p.length;z/=b.p.length;
 // кут, найближчий до вулиці
 let best=b.p[0],bd=1e9;for(const q of b.p){const r=roadDist(q[0],q[1]);if(r<bd){bd=r;best=q}}const tx=best[0]+(x-best[0])*.18,tz=best[1]+(z-best[1])*.18;
 const g=new THREE.Group();g.position.set(tx,THmin(b.p)+b.h,tz);g.userData.dr=1;scene.add(g);const WT=mat(0xe9e6df),BL=new THREE.MeshPhongMaterial({color:0x2f6fb5,shininess:60,specular:0x8fb6e0}),GD=new THREE.MeshPhongMaterial({color:0xd6b04a,shininess:90,specular:0xffeeaa});
 mesh(CYL8,WT,0,2.2,0,2.1,4.4,2.1,g);for(let k=0;k<8;k++){const a=k/8*6.28+.39;const w=mesh(BOX,mat(0x22313b),Math.sin(a)*2.0,2.6,Math.cos(a)*2.0,.7,1.6,.05,g);w.rotation.y=a}
 mesh(CYL8,WT,0,4.6,0,2.35,.4,2.35,g);const d=mesh(SPH,BL,0,4.8,0,2.1,2.6,2.1,g);d.scale.y=1.25;mesh(CYL8,GD,0,7.7,0,.18,.9,.18,g);mesh(SPH,GD,0,8.4,0,.32,.4,.32,g);mesh(CONE,GD,0,9.2,0,.08,1.2,.08,g)}
// ===== Книжковий ринок «Райський куточок» («Балка», Клочківська, 30): назва — на фасаді до Клочківської; крамниці — ті, що позначені в OSM усередині ринку (реальні назви)
/* Книжковий ринок — за фото й описом користувача 15.12: уздовж Клочківської одноповерхова лінія торгових модулів (темно-сірий цоколь, вітрини в графітових рамах, бордовий карниз, де-не-де смугасті маркізи),
   посередині — вхід сходами під подвійним П-порталом (бордовий + білий) з червоними літерами «КНИЖКОВИЙ РИНОК»; усередині — 3–4 поздовжні проходи під білими арочними навісами на фермах, між ними — ряди кіосків-ролет (білі, сірі, сині) */
function bookMarket2(B){const p=B.p;/* вісь ринку — довга вісь контуру (уздовж Клочківської); вулиця — з того боку, де ближче дорога */let mx=0,mz=0;for(const q of p){mx+=q[0];mz+=q[1]}mx/=p.length;mz/=p.length;let sxx=0,szz=0,sxz=0;for(const[x,z]of p){sxx+=(x-mx)**2;szz+=(z-mz)**2;sxz+=(x-mx)*(z-mz)}const th=.5*Math.atan2(2*sxz,sxx-szz);let ux=Math.cos(th),uz=Math.sin(th);
 let nx=-uz,nz=ux;let tmin=1e9,tmax=-1e9,vmin=1e9,vmax2=-1e9;for(const[x,z]of p){const t=(x-mx)*ux+(z-mz)*uz,v=(x-mx)*nx+(z-mz)*nz;tmin=Math.min(tmin,t);tmax=Math.max(tmax,t);vmin=Math.min(vmin,v);vmax2=Math.max(vmax2,v)}
 const rdA=roadDist(mx+nx*(vmax2+8),mz+nz*(vmax2+8)),rdB=roadDist(mx-nx*(-vmin+8),mz-nz*(-vmin+8));let vs=vmax2;if(rdB<rdA){nx=-nx;nz=-nz;vs=-vmin}
 /* A — початок вуличної лінії: v вимірюємо всередину від лінії вулиці */const L=tmax-tmin;const A=[mx+ux*tmin+nx*vs,mz+uz*tmin+nz*vs];const ix=-nx,iz=-nz;const W=(t,v)=>[A[0]+ux*t+ix*v,A[1]+uz*t+iz*v];let vmax=0;for(const q of p)vmax=Math.max(vmax,(q[0]-A[0])*ix+(q[1]-A[1])*iz);
 /* лінія модулів іде вздовж реального краю контуру: зсув до першої точки всередині */const edgeV=t=>{for(let v=0;v<vmax;v+=.5)if(pip(...W(t,v+.3),p))return v;return null};
 const ang=Math.atan2(-uz,ux);/* локальна вісь x — уздовж ринку */const G=new THREE.Group();G.userData.dr=1;scene.add(G);const put=(m,x,y,z,ry)=>{m.position.set(x,y,z);m.rotation.y=ry||0;G.add(m);return m};
 const BOR=mat(0x7a1f24),WHI=mat(0xe4e6e8),DG=mat(0x3c3f43),GR=mat(0x2a2d31);
 const shopT=canvasTex(256,128,(g,w,h)=>{g.fillStyle='#2a2d31';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#c9d3da');gr.addColorStop(1,'#7f8a92');for(let x=0;x<w;x+=64){g.fillStyle=gr;g.fillRect(x+5,6,54,h-12);g.fillStyle='rgba(120,80,50,.35)';for(let y=20;y<h-20;y+=16)g.fillRect(x+10,y,44,8)}});shopT.wrapS=THREE.RepeatWrapping;
 const shopM=new THREE.MeshLambertMaterial({map:shopT,emissive:0x15120e,side:THREE.DoubleSide});
 // лінія модулів уздовж вулиці (глибина 4 м), розрив 7 м під вхід посередині
 const tm=L/2,gap=3.5,H=3.4;const segs=[[1,tm-gap],[tm+gap,L-1]];const yS=t=>Math.max(TH(...W(t,.3)),TH(...W(t,3.7)));
 for(const[t0,t1]of segs){if(t1-t0<3)continue;for(let t=t0;t<t1-.01;t+=6){const te=Math.min(t1,t+6),len=te-t,tc=(t+te)/2;const e0=edgeV(tc);if(e0==null||e0>12)continue;const Ws=(t,v)=>W(t,v+e0);const[cx,cz]=Ws(tc,2);let y=-1e9;for(let a=t;a<=te+.01;a+=1.5)for(const v of[.3,2,3.7])y=Math.max(y,TH(...Ws(a,v)));/* верхня відмітка під усім модулем */
   put(new THREE.Mesh(new THREE.BoxGeometry(len,H,4),mat(0x55585c)),cx,y+H/2,cz,ang);{/* цоколь до нижчого ґрунту під модулем (на схилі модуль стоїть на верхній відмітці) */let yl=y;for(let a=t;a<=te+.01;a+=1.5)for(const v of[.3,2,3.7])yl=Math.min(yl,TH(...Ws(a,v)));if(y-yl>.05)put(new THREE.Mesh(new THREE.BoxGeometry(len,y-yl+.3,4),DG),cx,(y+yl-.3)/2,cz,ang)}const fr=put(new THREE.Mesh(new THREE.PlaneGeometry(len,2.4),shopM),...[Ws(tc,-.06)[0],y+.6+1.2,Ws(tc,-.06)[1]],ang+Math.PI);fr.material.map.repeat.set(len/4,1);
   put(new THREE.Mesh(new THREE.BoxGeometry(len,.55,.08),DG),Ws(tc,-.05)[0],y+.28,Ws(tc,-.05)[1],ang);put(new THREE.Mesh(new THREE.BoxGeometry(len+.02,.6,4.3),BOR),Ws(tc,1.9)[0],y+H+.25,Ws(tc,1.9)[1],ang);
   if(Math.floor(t/6)%3===1){const aw=canvasTex(128,32,(g,w,h)=>{for(let x=0;x<w;x+=32){g.fillStyle='#d42a2a';g.fillRect(x,0,16,h);g.fillStyle='#f4f2ee';g.fillRect(x+16,0,16,h)}});const m=put(new THREE.Mesh(new THREE.PlaneGeometry(len-.6,1.3),new THREE.MeshLambertMaterial({map:aw,side:THREE.DoubleSide})),Ws(tc,-.6)[0],y+3.0,Ws(tc,-.6)[1],ang+Math.PI);m.rotateX(-.55)}
   const q=[Ws(t,0),Ws(te,0),Ws(te,4),Ws(t,4)];addPoly(q,H,null)}}
 // вхід: сходи і подвійний П-портал
 {const e0=edgeV(tm)||0;const We=(t,v)=>W(t,v+e0);const[ex,ez]=We(tm,0),yb=TH(...We(tm,-1.5)),yt=TH(...We(tm,6));const n=Math.max(1,Math.round(Math.max(0,yt-yb)/.16));for(let k=0;k<n;k++){const v=-1+k*(6/n);const[x,z]=We(tm,v);put(new THREE.Mesh(new THREE.BoxGeometry(6.6,(k+1)*(yt-yb)/n,6/n+.02),mat(0x9a9c9e)),x,yb+(k+1)*(yt-yb)/n/2,z,ang)}
  {const[x,z]=We(tm,2);for(const o of[-.6,.6]){put(new THREE.Mesh(new THREE.BoxGeometry(.05,.05,6.4),GR),...[x+ux*o,yb+(yt-yb)/2+1,z+uz*o],ang).rotation.x=-Math.atan2(yt-yb,6)}}
  const fr=(w,h,d,m,v)=>{const[x,z]=We(tm,v);for(const s of[-1,1])put(new THREE.Mesh(new THREE.BoxGeometry(d,h,d),m),x+ux*s*(w/2),yb+h/2,z+uz*s*(w/2),ang);put(new THREE.Mesh(new THREE.BoxGeometry(w+d,d,d),m),x,yb+h-d/2,z,ang)};
  fr(12,6.6,.9,WHI,1.2);fr(10.5,6.05,.28,mat(0x5f6368),.72);fr(8.2,8.0,1.0,BOR,.2);/* сіра кайма білої рамки (фото) */
  const sg=canvasTex(512,64,(g,w,h)=>{g.fillStyle='#f4f2ee';g.fillRect(0,0,w,h);g.fillStyle='#c4161c';g.font='bold 44px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('КНИЖКОВИЙ РИНОК',w/2,h/2+2)});
  put(new THREE.Mesh(new THREE.PlaneGeometry(6.4,.8),new THREE.MeshLambertMaterial({map:sg,emissive:0x221111,side:THREE.DoubleSide})),We(tm,-.6)[0],yb+6.6,We(tm,-.6)[1],ang+Math.PI)}
 // внутрішні проходи з арочними навісами і ряди кіосків
 const KC=[0xf1f1ee,0xb9bec3,0x3f6fa8,0xdedfe0,0x8f969c];const kT=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#d9dde0';g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.12)';for(let y=0;y<h*.45;y+=6)g.fillRect(0,y,w,2);const r=mulberry(3);for(let y=h*.5;y<h;y+=14)for(let x=4;x<w-4;x+=9){g.fillStyle=`hsl(${r()*360},45%,${40+r()*25}%)`;g.fillRect(x,y,7,11)}});
 const KM=KC.map(c=>new THREE.MeshLambertMaterial({color:c})),KF=new THREE.MeshLambertMaterial({map:kT,side:THREE.DoubleSide});const CAN=new THREE.MeshLambertMaterial({color:0xf4f6f6,transparent:true,opacity:.72,side:THREE.DoubleSide,emissive:0x2a2a2a}),RIB=mat(0xdfe3e6);
 const inside=(t,v)=>pip(...W(t,v),p);let kk=0;
 for(let v=8.5;v<vmax-5;v+=8.6){const runs=[];let r0=null;for(let t=0;t<=L+60;t+=1){const ok=inside(t,v-4)&&inside(t,v+4)&&inside(t,v);if(ok&&r0==null)r0=t;if(!ok&&r0!=null){runs.push([r0,t-1]);r0=null}}if(r0!=null)runs.push([r0,L+60]);
  for(const[t0,t1]of runs){const len=t1-t0;if(len<8)continue;const tc=(t0+t1)/2;let ym=-1e9;for(let t=t0;t<=t1;t+=2)ym=Math.max(ym,TH(...W(t,v)));const[cx,cz]=W(tc,v);
   const cyl=new THREE.CylinderGeometry(2.3,2.3,len,16,1,true,0,Math.PI);cyl.rotateZ(Math.PI/2);put(new THREE.Mesh(cyl,CAN),cx,ym+3.1,cz,ang);
   for(let t=t0;t<=t1;t+=3){const[x,z]=W(t,v);const rb=put(new THREE.Mesh(new THREE.TorusGeometry(2.32,.05,4,16,Math.PI),RIB),x,ym+3.1,z,ang+Math.PI/2)}
   for(const s of[-1,1]){for(let t=t0+.2;t<t1-2.8;t+=3.1){const tcc=t+1.5,[x,z]=W(tcc,v+s*2.9),y=TH(x,z);const km=KM[(kk++)%KM.length];put(new THREE.Mesh(new THREE.BoxGeometry(3,3,2.6),km),x,y+1.5,z,ang);
     const[fx,fz]=W(tcc,v+s*1.58);put(new THREE.Mesh(new THREE.PlaneGeometry(2.8,2.6),KF),fx,y+1.4,fz,ang+(s<0?0:Math.PI));const q=[W(t,v+s*1.6),W(t+3,v+s*1.6),W(t+3,v+s*4.2),W(t,v+s*4.2)];addPoly(q,3,null)}}}}
}
function bookMarket(){const B=D.b.find(b=>/Книжковий ринок/.test(b.n||''));if(!B)return;try{bookMarket2(B)}catch(e){console.error('bm2',e)}const p=B.p;let cx=0,cz=0;for(const[x,z]of p){cx+=x;cz+=z}cx/=p.length;cz/=p.length;
 const near=(x,z)=>{let bd=1e9,bx=x,bz=z,nx=0,nz=1;for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length];const[d,px,pz]=segD(x,z,A[0],A[1],C[0],C[1]);if(d<bd){bd=d;bx=px;bz=pz;const L=Math.hypot(C[0]-A[0],C[1]-A[1])||1;nx=-(C[1]-A[1])/L;nz=(C[0]-A[0])/L;if(pip(px+nx*.5,pz+nz*.5,p)){nx=-nx;nz=-nz}}}return[bx,bz,nx,nz]};
 {let best=null;for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<12)continue;let nx=-(C[1]-A[1])/L,nz=(C[0]-A[0])/L;if(pip((A[0]+C[0])/2+nx*.5,(A[1]+C[1])/2+nz*.5,p)){nx=-nx;nz=-nz}const rd=roadDist((A[0]+C[0])/2+nx*6,(A[1]+C[1])/2+nz*6);if(!best||rd<best.rd)best={mx:(A[0]+C[0])/2,mz:(A[1]+C[1])/2,nx,nz,rd}}
  if(best){/* назва — на порталі входу (bookMarket2) */
   Z.push({name:'Книжковий ринок «Райський куточок»',x:best.mx+best.nx*2,z:best.mz+best.nz*2,a:'marketplace',oh:'Tu-Su 08:00-15:00',acts:[['Купити вживану книжку',-80,{t:20,en:3}],['Купити нову книжку',-250,{t:20,en:3}]]})}}
 let k=0;for(const q of D.pts){if(q.t!=='poi'||!q.n||!pip(q.x,q.z,p))continue;const[bx,bz,nx,nz]=near(q.x,q.z);const books=/books|stationery|games/.test(q.a||'');
  Z.push({name:q.n+' (книжковий ринок)',x:bx+nx*1.5,z:bz+nz*1.5,a:q.a,acts:books?[['Купити книжку',-200,{t:15,en:2}],['Купити зошити й канцтовари',-90,{t:10}]]:[['Подивитися товар',0,{t:10}]]});k++}
 window.__bm=k}
// ===== Майдан Поезії: трикутний сквер між Сковороди (кол. Пушкінська) і Жон Мироносиць. Погруддя Пушкіна (1904) знято 9.11.2022, постамент розібрано 5.06.2024,
// після чого «Харківзеленбуд» упорядкував територію — у грі на місці постаменту клумба; гранітна бруківка, газони, лави, ліхтарі, липи по краях
function wallNear(x,z,r,mh){let best=null,bd=r||6;const c=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const g=GRID.get(gk(Math.floor(x/CS)+i,Math.floor(z/CS)+j));if(g)c.push(...g)}
 for(const o of new Set(c))if(!mh||o.h>=mh)for(let i=0,j=o.p.length-1;i<o.p.length;j=i++){const[d,px,pz]=segD(x,z,o.p[j][0],o.p[j][1],o.p[i][0],o.p[i][1]);if(d<bd){bd=d;const ex=o.p[i][0]-o.p[j][0],ez=o.p[i][1]-o.p[j][1],L=Math.hypot(ex,ez)||1;let nx=-ez/L,nz=ex/L;if(pip(px+nx*.5,pz+nz*.5,o.p)){nx=-nx;nz=-nz}best={o,px,pz,nx,nz,L}}}return best}
// старі (1910-х) вивіски, розчищені під штукатуркою на Сковороди, 19 — фарба по стіні над вітринами, а не скульптури
function oldSigns(){const TX=['ПРІЕМЪ ЗАКАЗОВЪ','ИЗЪ СВОЕГО МАГАЗИНА','ГАЛАНТЕРЕЯ','ПОРТНОЙ','ШЛЯПЫ','ОБУВЬ'];let k=0;
 for(const p of D.pts){if(p.t!=='art'||!/Вивіска 1910/.test(p.n||''))continue;const w=wallNear(p.x,p.z,8);if(!w)continue;const txt=/Приемъ/.test(p.n)?'ПРІЕМЪ ЗАКАЗОВЪ':TX[(k++)%TX.length];
  const t=canvasTex(512,96,(g,W,H)=>{g.fillStyle='#b9a98c';g.fillRect(0,0,W,H);g.globalAlpha=.85;g.fillStyle='#5b2a1f';g.font='bold 54px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,W/2,H/2+2);g.globalAlpha=1;for(let i=0;i<900;i++){g.fillStyle=`rgba(${185+Math.random()*40|0},${170+Math.random()*30|0},${140+Math.random()*30|0},${Math.random()*.7})`;g.fillRect(Math.random()*W,Math.random()*H,2+Math.random()*7,1+Math.random()*4)}},true);
  const m=new THREE.Mesh(PLANE,new THREE.MeshLambertMaterial({map:t,polygonOffset:true,polygonOffsetFactor:-2}));m.scale.set(3.2,.6,1);m.position.set(w.px+w.nx*.06,TH(w.px,w.pz)+4.4,w.pz+w.nz*.06);m.rotation.y=Math.atan2(w.nx,w.nz);m.userData.dr=1;scene.add(m)}}
function poezPlan(){if(POEZ.K)return POEZ;const R=id=>D.roads.find(r=>r.id===id);const a=R('250670706'),b=R('273430417'),c=R('250670702');if(!a||!b||!c)return null;
 const poly=a.p.concat(b.p.slice(1,b.p.findIndex(q=>q[0]===456.8&&q[1]===958.3)+1),c.p.slice().reverse().slice(1));
 const IN=(x,z)=>pip(x,z,poly)&&roadDist(x,z)>2.4;
 const cx=poly.reduce((s2,q)=>s2+q[0],0)/poly.length,cz=poly.reduce((s2,q)=>s2+q[1],0)/poly.length;
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of poly){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
 // місце колишнього постаменту — у широкій південній частині трикутника
 let MX=467,MZ=964.5,mr=0;for(let z=Math.floor(z0);z<z1;z++)for(let x=Math.floor(x0);x<x1;x++){if(!pip(x+.5,z+.5,poly))continue;const r=roadDist(x+.5,z+.5);if(r>mr){mr=r;MX=x+.5;MZ=z+.5}}const CR=Math.min(2.2,mr-3.2);
 // кінці острівця (для алеї вздовж нього)
 let fa=null,fb=null;for(let z=Math.floor(z0);z<z1;z++)for(let x=Math.floor(x0);x<x1;x++){if(!(pip(x+.5,z+.5,poly)&&roadDist(x+.5,z+.5)>2.4))continue;const d=Math.hypot(x-MX,z-MZ);if(!fa||d>fa[2])fa=[x+.5,z+.5,d]}
 for(let z=Math.floor(z0);z<z1;z++)for(let x=Math.floor(x0);x<x1;x++){if(!(pip(x+.5,z+.5,poly)&&roadDist(x+.5,z+.5)>2.4))continue;const d=Math.hypot(x-fa[0],z-fa[1]);if(!fb||d>fb[2])fb=[x+.5,z+.5,d]}
 const st=.5;
 const kind=(x,z)=>{if(!IN(x,z))return 0;const rd=roadDist(x,z),dm=Math.hypot(x-MX,z-MZ);if(dm<CR)return 3;if(dm<CR+1.5)return 1;if(rd<3.3)return 1;// бруківка по периметру острівця
  // алея вздовж острівця через клумбу
  const ax=fa[0]-fb[0],az=fa[1]-fb[1],al=Math.hypot(ax,az)||1;const off=Math.abs((x-fb[0])*az-(z-fb[1])*ax)/al;if(off<.9)return 1;return 2};
 const K=[];for(let z=Math.floor(z0);z<z1;z+=st)for(let x=Math.floor(x0);x<x1;x+=st){const k=kind(x+st/2,z+st/2);if(k)K.push([x+st/2,z+st/2,k,x,z])}
 const TR=[];for(const[x,z,k]of K)if(k===2&&roadDist(x,z)>3.9&&Math.hypot(x-MX,z-MZ)>CR+3.2&&!TR.some(q=>Math.hypot(q[0]-x,q[1]-z)<6))TR.push([x,z]);
 Object.assign(POEZ,{K,TR,poly,MX,MZ,CR,IN,st});return POEZ}
function poeziiSquare(){const P0=poezPlan();if(!P0)return;const{K,MX,MZ,CR,IN,st}=P0;LM.push(['Майдан Поезії',MX,MZ,'#8a8784']);const mk=()=>({pos:[],uv:[],idx:[]});const PV=mk(),LW=mk(),CB=mk();
 const cell=(G,x,z)=>{const n=G.pos.length/3;for(const[dx,dz]of[[0,0],[st,0],[0,st],[st,st]]){const X=x+dx,Z=z+dz;G.pos.push(X,TH(X,Z)+(G===LW?.09:.06),Z);G.uv.push(X/3,Z/3)}G.idx.push(n,n+2,n+1,n+1,n+2,n+3)};
 for(const[,,k,x,z]of K){if(k===1)cell(PV,x,z);else if(k===2)cell(LW,x,z);else cell(CB,x,z)}
 const mkM=(G,m)=>{if(!G.idx.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G.pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(G.uv,2));g.setIndex(G.idx);g.computeVertexNormals();const me=new THREE.Mesh(g,m);me.receiveShadow=true;me.userData.dr=1;scene.add(me)};
 const pvT=canvasTex(128,128,(g,W,H)=>{g.fillStyle='#8a8784';g.fillRect(0,0,W,H);for(let y=0;y<H;y+=16)for(let x=(y/16%2)*16;x<W;x+=32){const v=120+Math.random()*30|0;g.fillStyle=`rgb(${v},${v-3},${v-6})`;g.fillRect(x+1,y+1,30,14)}});
 mkM(PV,new THREE.MeshLambertMaterial({map:pvT,color:0xe8e6e2}));
 mkM(LW,mat(SEASON==='summer'?0x5f7f3a:0xeef1f4));
 mkM(CB,mat(SEASON==='summer'?0x7a3a4a:0xe9ecef));
 // гранітний бордюр клумби (кільце), лави навколо, класичні ліхтарі по периметру, липи на газонах
 const G0=new THREE.Group();G0.position.set(MX,TH(MX,MZ),MZ);G0.userData.dr=1;scene.add(G0);
 const ring=mesh(new THREE.TorusGeometry(CR,.18,6,40),mat(0x8b8780),0,.12,0,1,1,1,G0);ring.rotation.x=Math.PI/2;ring.scale.z=.6;
 if(SEASON!=='summer'){for(let k=0;k<10;k++){const a=k/10*6.28;mesh(SPH,mat(0x2f4a2a),Math.cos(a)*CR*.6,.3,Math.sin(a)*CR*.6,.45,.35,.45,G0)}mesh(SPH,mat(0x2f4a2a),0,.45,0,.8,.55,.8,G0)}
 const WD=mat(0x6b4a2e),IR=mat(0x1e2226);
 for(let k=0;k<8;k++){const a=k/8*6.28+.2;const x=MX+Math.cos(a)*(CR+1.9),z=MZ+Math.sin(a)*(CR+1.9);if(!IN(x,z)||roadDist(x,z)<3.2)continue;const bg=new THREE.Group();bg.position.set(x,TH(x,z),z);bg.rotation.y=-a+Math.PI/2;bg.userData.dr=1;scene.add(bg);
  for(let i=0;i<3;i++)mesh(BOX,WD,0,.45,-.18+i*.15,1.8,.04,.12,bg);for(let i=0;i<2;i++)mesh(BOX,WD,0,.62+i*.14,-.3,1.8,.1,.03,bg).rotation.x=-.2;for(const sx of[-.8,.8]){mesh(BOX,IR,sx,.24,0,.06,.48,.5,bg);mesh(BOX,IR,sx,.6,-.3,.06,.5,.05,bg)}}
 const LP=[];for(const[x,z,k]of K)if(k===1&&roadDist(x,z)>2.7&&roadDist(x,z)<3.2&&!LP.some(q=>Math.hypot(q[0]-x,q[1]-z)<13))LP.push([x,z]);
 for(const[x,z]of LP){const lg=new THREE.Group();lg.position.set(x,TH(x,z),z);lg.userData.dr=1;scene.add(lg);mesh(CYL8,IR,0,.4,0,.18,.8,.18,lg);mesh(CYL8,IR,0,2.2,0,.07,3.6,.07,lg);mesh(CYL8,IR,0,4.05,0,.12,.12,.12,lg);
  const lt=mesh(CYL6,new THREE.MeshBasicMaterial({color:0xfff0c8}),0,4.4,0,.2,.5,.2,lg);mesh(CYL6,IR,0,4.72,0,.26,.12,.26,lg);addPoly([[x-.2,z-.2],[x+.2,z-.2],[x+.2,z+.2],[x-.2,z+.2]],4,null)}
 POEZ.lamps=LP.length;
}
const POEZ={};
// ===== ресторан у саду Шевченка (контур OSM «Villa Tartufo»; фото «Сад Шевченка. Зима. Вхід до ресторану», 2022, і «Ресторан у саду», 2023, Andreeva Aliona01, CC BY-SA 4.0):
// скляні стіни в темних рамах, білі ліпні пілястри на кутах і біля входу, мідно-руда смуга під карнизом, крутий темний фальцевий дах
function villaTartufo(b){const p=b.p;b.h=4.7;const y0=EXB!=null?EXB:THmin(p);const GLS=new THREE.MeshPhongMaterial({color:0x1f2a32,shininess:80,specular:0x5d6f7c,side:THREE.DoubleSide}),FR=mat(0x1f2326),WH=mat(0xf3f1ea),CU=mat(0x8a3f2a);
 extrude(p,0,.35,[mat(0x8d8a84),mat(0x8d8a84)]);addPoly(p,4.7,null);
 for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<.5)continue;let nx=-(C[1]-A[1])/L,nz=(C[0]-A[0])/L;if(pip((A[0]+C[0])/2+nx*.4,(A[1]+C[1])/2+nz*.4,p)){nx=-nx;nz=-nz}const ry=Math.atan2(nx,nz),mx=(A[0]+C[0])/2,mz=(A[1]+C[1])/2;
  const gl=mesh(PLANE,GLS,mx,y0+2.35,mz,L,4,1,null,true);gl.rotation.y=ry;gl.userData.dr=1;
  const n=Math.max(1,Math.round(L/1.5));for(let k=1;k<n;k++){const t=k/n;const f=mesh(BOX,FR,A[0]+(C[0]-A[0])*t+nx*.04,y0+2.35,A[1]+(C[1]-A[1])*t+nz*.04,.08,4,.08,null);f.rotation.y=ry;f.userData.dr=1}
  const tr=mesh(BOX,FR,mx+nx*.04,y0+2.6,mz+nz*.04,L,.08,.08,null);tr.rotation.y=ry;tr.userData.dr=1;
  const cu=mesh(BOX,CU,mx+nx*.12,y0+4.45,mz+nz*.12,L+.3,.5,.12,null);cu.rotation.y=ry;cu.userData.dr=1}
 for(const[x,z]of p){const g=new THREE.Group();g.position.set(x,y0,z);g.userData.dr=1;scene.add(g);mesh(BOX,WH,0,2.2,0,.75,4.4,.75,g);mesh(BOX,WH,0,4.25,0,.95,.3,.95,g);mesh(BOX,WH,0,.25,0,.95,.5,.95,g);for(let y=.9;y<4;y+=.6)mesh(BOX,WH,0,y,0,.82,.08,.82,g)}
 Z.push({name:'Ресторан у саду Шевченка',x:275,z:91,a:'restaurant',acts:[['Обід',-450,{fo:60,en:5}]]})}
// ===== Кафе «Кристал» у саду Шевченка (фото «Сад Шевченка. Зима 2021. Кафе Кристал», Andreeva Aliona01, CC BY-SA 4.0): круглий одноповерховий павільйон,
// скляна стіна за кільцем білих колон під плоским круглим дахом з білим карнизом; позаду — службовий корпус
function crystalCafe(b){const p=b.p;const cx=129,cz=363,R=14.2;const y0=THmin(p);const g=new THREE.Group();g.position.set(cx,y0,cz);g.userData.dr=1;scene.add(g);
 const WH=mat(0xf4f3ef),GLS=new THREE.MeshPhongMaterial({color:0x6c7f8c,shininess:90,specular:0xbfd0dc,emissive:0xffe0a8,emissiveIntensity:0,side:THREE.DoubleSide});SIGNS.push(GLS);
 // службовий корпус (прямокутна частина контуру)
 const rear=p.filter(([x,z])=>z>=370.5);if(rear.length>2)extrude(rear,0,4.2,[mat(0xe6e4de),mat(0xe6e4de)]);
 const gl=new THREE.Mesh(new THREE.CylinderGeometry(R-1.2,R-1.2,3.8,48,1,true),GLS);gl.position.y=1.9;g.add(gl);
 mesh(CYL,mat(0x8f8b84),0,.15,0,R+.4,.3,R+.4,g);
 const roof=new THREE.Mesh(new THREE.CylinderGeometry(R+.9,R+.9,.7,48),WH);roof.position.y=4.55;g.add(roof);mesh(new THREE.TorusGeometry(R+.9,.18,6,48),WH,0,4.2,0,1,1,1,g).rotation.x=Math.PI/2;
 for(let k=0;k<24;k++){const a=k/24*Math.PI*2;mesh(CYL8,WH,Math.cos(a)*R,2.1,Math.sin(a)*R,.28,4.2,.28,g)}
 for(let k=0;k<24;k++){const a=(k+.5)/24*Math.PI*2;mesh(SPH,new THREE.MeshBasicMaterial({color:0xfff0c8}),Math.cos(a)*(R+.7),4.15,Math.sin(a)*(R+.7),.12,.12,.12,g)}
 addPoly(rear,4.9,null);{const c=[];for(let k=0;k<16;k++){const a=k/16*Math.PI*2;c.push([cx+Math.cos(a)*(R-1.2),cz+Math.sin(a)*(R-1.2)])}addPoly(c,4.9,null)}Z.push({name:'Кафе «Кристал»',x:cx+(R+2.5),z:cz,a:'cafe',acts:[['Кава',-75,{en:15,fo:3}],['Кава і десерт',-160,{en:15,fo:18}]]})}
// ===== ККЗ «Україна» у саду Шевченка (фото 2021, Serhii Bobok, CC BY-SA 4.0): параболічна арка-фасад зі скла з частими вертикальними імпостами і білим ободом,
// склепіння зали за нею, низький білий козирок на всю ширину з написом «УКРАЇНА», мозаїчні панно під козирком, широкі сходи до площі (вхід — на схід, до круглої площі)
function kkzUkraina(b){const p=b.p;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of p){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
 const zc=(284+318)/2,W=17,HA=19,xa=x1-4,xb=-80,y0=THmin(p);const g=new THREE.Group();g.position.set(0,y0,0);g.userData.dr=1;scene.add(g);
 const WH=mat(0xf2f2ee),RF=mat(0xb9bec2,{side:THREE.DoubleSide}),GLS=new THREE.MeshPhongMaterial({color:0x2a3a48,emissive:0x8a6cc8,emissiveIntensity:0,shininess:100,specular:0x9fb4c4,side:THREE.DoubleSide}),MUL=mat(0xdfe3e6);SIGNS.push(GLS);/* увечері арку підсвічують (фото 2021) */
 // нижній об'єм за контуром OSM (фоє), 5 м
 extrude(p,0,5,[mat(0xe9e9e4),mat(0xe9e9e4)]);addPoly(p,HA,null);
 // склепіння: параболічний переріз уздовж осі X
 const N=24,pos=[],idx=[];for(let i=0;i<=1;i++)for(let j=0;j<=N;j++){const t=j/N*2-1;const y=HA*(1-t*t);pos.push(i?xa:xb,y,zc+t*W)}for(let j=0;j<N;j++){idx.push(j,j+N+1,j+1,j+1,j+N+1,j+N+2)}
 const vg=new THREE.BufferGeometry();vg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));vg.setIndex(idx);vg.computeVertexNormals();g.add(new THREE.Mesh(vg,RF));
 // фасад-арка: скло + вертикальні імпости + білий обід; торець ззаду — глуха стіна
 const sh=new THREE.Shape();sh.moveTo(-W,0);for(let j=0;j<=N;j++){const t=j/N*2-1;sh.lineTo(t*W,HA*(1-t*t))}sh.lineTo(W,0);
 const fg=new THREE.ShapeGeometry(sh);const fm=new THREE.Mesh(fg,GLS);fm.rotation.y=Math.PI/2;fm.position.set(xa,0,zc);g.add(fm);
 const bm=new THREE.Mesh(fg,mat(0xd9d9d4,{side:THREE.DoubleSide}));bm.rotation.y=Math.PI/2;bm.position.set(xb,0,zc);g.add(bm);
 for(let zz=-W+.75;zz<W;zz+=1.5){const t=zz/W,h=HA*(1-t*t);mesh(BOX,MUL,xa+.12,h/2,zc+zz,.16,h,.12,g)}
 for(let j=0;j<N;j++){const t1=j/N*2-1,t2=(j+1)/N*2-1;const za=t1*W,zb=t2*W,ya=HA*(1-t1*t1),yb=HA*(1-t2*t2);const L=Math.hypot(zb-za,yb-ya);const r=mesh(BOX,WH,xa+.25,(ya+yb)/2,zc+(za+zb)/2,.7,.7,L+.1,g);r.rotation.x=-Math.atan2(yb-ya,zb-za)}
 // козирок з написом, опори, мозаїки, двері
 /* уточнено за фото користувача 15.12 (moniacs): мідно-теракотовий фриз з літерами, 4 масивні сірі пілони, мозаїчне панно по центру, скляні входи обабіч */mesh(BOX,mat(0xa0613c),xa+3,5.1,zc,7,1.3,2*W+8,g);for(const f of[-.62,-.2,.2,.62])mesh(BOX,mat(0x6f7174),xa+5.6,2.2,zc+f*W,1.1,4.4,1.1,g);
 {const t=canvasTex(1024,128,(q,w,h)=>{q.clearRect(0,0,w,h);q.font='bold 96px Arial';q.textAlign='center';q.textBaseline='middle';q.fillStyle='#f4ead8';q.fillText('У К Р А Ї Н А',w/2,h/2+4)},true);const m=mesh(PLANE,new THREE.MeshBasicMaterial({map:t,transparent:true}),xa+6.52,5.1,zc,16,2,1,g,true);m.rotation.y=Math.PI/2}
 const mz=canvasTex(512,256,(q,w,h)=>{q.fillStyle='#e9e4d6';q.fillRect(0,0,w,h);const cx=w*.5,cy=h*1.05;for(let k=0;k<22;k++){const a1=Math.PI*(1+k/22),a2=Math.PI*(1+(k+1)/22);q.fillStyle=k%2?'#c9a676':'#8a6a4a';q.beginPath();q.moveTo(cx,cy);q.arc(cx,cy,h*1.0,a1,a2);q.closePath();q.fill()}q.fillStyle='#e8c27a';q.beginPath();q.arc(cx,cy,h*.32,Math.PI,0);q.fill()});
 {const m=mesh(PLANE,new THREE.MeshLambertMaterial({map:mz}),xa+5.0,2.2,zc,1,3.8,W*.38,g,true);m.rotation.y=Math.PI/2;m.scale.set(W*.38,3.8,1)}
 for(const sgn of[-1,1])mesh(PLANE,GLS,xa+.15,2.2,zc+sgn*W*.41,W*.4,3.6,1,g,true).rotation.y=Math.PI/2;
 for(let k=0;k<3;k++)mesh(BOX,mat(0x9a9a96),xa+7+k*.9,.15+k*.15-.45,zc,1.2,.3+k*.3,2*W+6-k*2,g);
 Z.push({name:'ККЗ «Україна»',x:xa+8,z:zc,a:'theatre',oh:'Mo-Su 10:00-20:00',acts:[['Квиток на концерт',-350,{t:150,en:10}]]});LM.push(['ККЗ «Україна»',(x0+x1)/2,zc,'#bfc3c6'])}
// ===== ТРЦ «Нікольський» (2021, Григорія Сковороди, 2-А, біля майдану Конституції): за описами — вентильований фасад зі склом і декором в дусі історичного центру,
// гігантський медіафасад, великий скляний купол; усередині — атріум, крамниці («Сільпо», H&M, кінотеатр Multiplex), галерея 2-го поверху, ескалатори; у будівлю можна зайти
const SAXF=[];let SAX=null;const CROWD=[];
function nikolsky(b,cx,cz){const p=b.p,H=b.h||17.3,NF=4,FL=H/NF;const y0=EXB!=null?EXB:(HG?THmin(p):0);
 // за фото 2023–2025 (Google Maps; дод. фото користувача): 4 поверхи + цоколь, під землею 2 рівні паркінгу. Вхід — увігнутий скляний фасад між двома кам'яними пілонами
 // із золотими «N» і вертикальними екранами; над входом — вигнутий карниз із золотими літерами NIKOLSKY і 6 білих колон; дах — біла мембранна «мушля»; перед входом — кругла площа
 // з сухим фонтаном (кільця форсунок у бруківці), амфітеатр-сходи по колу з перилами й квітниками, стовпчики вздовж бордюру
 const CC=[355,1362.5],WA=CC;
 const curvePt=q=>Math.hypot(q[0]-CC[0],q[1]-CC[1])<15&&q[0]>356.9&&q[1]>1351.5;const isDoor=i=>curvePt(p[i])&&curvePt(p[(i+1)%p.length]);
 const stoneT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#dccfb9';g.fillRect(0,0,w,h);const r=mulberry(5);for(let i=0;i<3000;i++){g.fillStyle=`rgba(${150+r()*60|0},${130+r()*50|0},${100+r()*40|0},${r()*.12})`;g.fillRect(r()*w,r()*h,1+r()*5,1+r()*2)}g.strokeStyle='rgba(120,105,85,.35)';g.lineWidth=1.5;for(let y=0;y<=h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}for(let y=0;y<h;y+=64)for(let x=(y/64%2)*64;x<=w;x+=128){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+64);g.stroke()}});
 const ST=new THREE.MeshLambertMaterial({color:0xffffff,map:stoneT}),ST2=mat(0xd2c4ab),GOLD=new THREE.MeshPhongMaterial({color:0xd7b45a,shininess:80,specular:0xffeeb0,emissive:0x3a2a08}),LED=new THREE.MeshBasicMaterial({color:0xffd9a0}),
  GLD=new THREE.MeshPhongMaterial({color:0x3a4a56,emissive:0xffd9a0,emissiveIntensity:0,shininess:100,specular:0xb4c8d6,transparent:true,opacity:.42,side:THREE.DoubleSide}),WH=mat(0xf6f4ef),SLAB=new THREE.MeshLambertMaterial({color:0xf3ede2,emissive:0x5a4a30});SIGNS.push(GLD);
 const FLR=new THREE.MeshPhongMaterial({shininess:70,specular:0x555555,map:canvasTex(256,256,(g,w,h)=>{g.fillStyle='#f4f2ee';g.fillRect(0,0,w,h);const r=mulberry(12);g.strokeStyle='rgba(150,145,140,.25)';g.lineWidth=1;for(let i=0;i<14;i++){g.beginPath();let x=r()*w,y=r()*h;g.moveTo(x,y);for(let k=0;k<6;k++){x+=(r()-.5)*70;y+=(r()-.5)*70;g.lineTo(x,y)}g.stroke()}g.strokeStyle='rgba(170,165,160,.35)';for(let x=0;x<=w;x+=128){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();g.beginPath();g.moveTo(0,x);g.lineTo(w,x);g.stroke()}})});
 // ---- стіни (камінь з розшивкою), вхідна дуга — скло без колізії
 let SEG=[];for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<.3)continue;let nx=-(C[1]-A[1])/L,nz=(C[0]-A[0])/L;if(pip((A[0]+C[0])/2+nx*.4,(A[1]+C[1])/2+nz*.4,p)){nx=-nx;nz=-nz}SEG.push({A,C,L,nx,nz,door:isDoor(i)})}
 const yG=(()=>{const d=SEG.filter(s=>s.door);const m=d[Math.floor(d.length/2)];return TH((m.A[0]+m.C[0])/2,(m.A[1]+m.C[1])/2)})(),DY=yG-y0;
 for(const s of SEG){const{A,C,nx,nz}=s;const q=[A,C,[C[0]-nx*.5,C[1]-nz*.5],[A[0]-nx*.5,A[1]-nz*.5]];if(s.door)continue;extrude(q,0,DY+H+1.2,[roofM,ST]);addPoly(q,DY+H,null)}
 // ---- вхідна дуга
 const DS=SEG.filter(s=>s.door);const E1=DS[0].A,E2=DS[DS.length-1].C;let ux=E2[0]-E1[0],uz=E2[1]-E1[1];const ul=Math.hypot(ux,uz);ux/=ul;uz/=ul;let nx0=-uz,nz0=ux;if((CC[0]-(E1[0]+E2[0])/2)*nx0+(CC[1]-(E1[1]+E2[1])/2)*nz0<0){nx0=-nx0;nz0=-nz0}
 const mid=DS[Math.floor(DS.length/2)];const MP=[(mid.A[0]+mid.C[0])/2,(mid.A[1]+mid.C[1])/2];
 for(const s of DS){const{A,C,L,nx,nz}=s;const mx=(A[0]+C[0])/2,mz=(A[1]+C[1])/2,ry=Math.atan2(nx,nz);
  const gl=mesh(PLANE,GLD,mx,yG+H/2,mz,L+.05,H,1,null,true);gl.rotation.y=ry;gl.userData.dr=1;
  for(let k=1;k<NF;k++){const sl=mesh(BOX,SLAB,mx-nx*1.6,yG+k*FL,mz-nz*1.6,L+.1,.32,3.2,null);sl.rotation.y=ry;sl.userData.dr=1;const rl=mesh(BOX,GLD,mx-nx*.25,yG+k*FL+.6,mz-nz*.25,L+.1,1.0,.04,null);rl.rotation.y=ry;rl.userData.dr=1}
  // світлий інтер'єр за склом (видно галереї поверхів)
  const bk=mesh(PLANE,new THREE.MeshBasicMaterial({color:0xf2e2c4}),mx-nx*5,yG+H/2,mz-nz*5,L+.3,H,1,null,true);bk.rotation.y=ry;bk.userData.dr=1;
  const cq=[A,C,[C[0]+nx*1.8,C[1]+nz*1.8],[A[0]+nx*1.8,A[1]+nz*1.8]];extrude(cq,DY+H-.6,DY+H+2.4,[roofM,ST])}
 // 6 білих колон перед склом
 {const pts=[];let tot=0;for(const s of DS)tot+=s.L;/* за фото головного входу (rau.ua від користувача 16.12) — 4 товсті колони */for(let k=0;k<4;k++){let t=(k+.5)/4*tot;for(const s of DS){if(t<=s.L){pts.push([s.A[0]+(s.C[0]-s.A[0])*t/s.L+s.nx*1.1,s.A[1]+(s.C[1]-s.A[1])*t/s.L+s.nz*1.1]);break}t-=s.L}}
  for(const[x,z]of pts){const c=mesh(CYL,WH,x,yG+(H-.6)/2,z,.62,H-.6,.62,null);c.userData.dr=1;addPoly([[x-.6,z-.6],[x+.6,z-.6],[x+.6,z+.6],[x-.6,z+.6]],H,null)}}
 // золоті літери на карнизі — кожна на своєму місці вздовж дуги
 {let tot=0;for(const s of DS)tot+=s.L;const TXT='NIKOLSKY';for(let k=0;k<TXT.length;k++){let t=tot*(.2+.6*(k+.5)/TXT.length);for(const s of DS){if(t<=s.L){const x=s.A[0]+(s.C[0]-s.A[0])*t/s.L+s.nx*1.86,z=s.A[1]+(s.C[1]-s.A[1])*t/s.L+s.nz*1.86;
   const lt=canvasTex(128,160,(g,w,h)=>{g.clearRect(0,0,w,h);g.font='bold 130px Georgia,"Times New Roman",serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e9c66a';g.shadowColor='rgba(255,210,120,.9)';g.shadowBlur=10;g.fillText(TXT[k],w/2,h/2+8)},true);
   const m=mesh(PLANE,new THREE.MeshBasicMaterial({map:lt,transparent:true}),x,yG+H+.9,z,1.25,1.6,1,null,true);m.rotation.y=Math.atan2(s.nx,s.nz);m.userData.dr=1;break}t-=s.L}}}
 // карусельні двері
 {const x=MP[0]+mid.nx*.2,z=MP[1]+mid.nz*.2;const d=mesh(CYL,GLD,x,yG+1.35,z,1.7,2.7,1.7,null);d.userData.dr=1;const cp=mesh(CYL,mat(0xb9bec4),x,yG+2.8,z,1.8,.25,1.8,null);cp.userData.dr=1}
 NIK.door=[MP[0]+mid.nx*3.5,MP[1]+mid.nz*3.5,Math.atan2(mid.nx,mid.nz)];
 // ---- пілони з золотими «N» і вертикальними екранами
 const nT=canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.font='italic 210px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e2bd5e';g.shadowColor='rgba(255,200,100,.8)';g.shadowBlur=10;g.fillText('Н',w/2,h/2+14)},true);/* монограма на пілонах — рукописна кирилична «Н» (фото rau.ua від користувача 16.12) */const NM=new THREE.MeshBasicMaterial({map:nT,transparent:true});
 const scrT=canvasTex(128,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1b2a3a');gr.addColorStop(1,'#33506a');g.fillStyle=gr;g.fillRect(0,0,w,h)},true);/* що показують екрани — невідомо: просто світлий екран без вигаданого зображення */const SM=new THREE.MeshBasicMaterial({map:scrT});
 const pyl=[[E1,-1],[E2,1]];const PYL=[];for(const[E,sg]of pyl){const px=E[0]+ux*sg*4.6-nx0*2.6,pz=E[1]+uz*sg*4.6-nz0*2.6,ry=Math.atan2(nx0,nz0),yy=TH(px,pz),PH=yG+H+3.6-yy;
  const g=new THREE.Group();g.position.set(px,yy,pz);g.rotation.y=ry;g.userData.dr=1;scene.add(g);const bx=mesh(BOX,ST,0,PH/2,0,9.2,PH,7.2,g);mesh(BOX,ST2,0,PH+.25,0,9.6,.5,7.6,g);
  mesh(BOX,new THREE.MeshLambertMaterial({color:0x14181c}),0,3.2+ (PH-6)/2,3.62,3.4,PH-6.5,.05,g);mesh(PLANE,SM,0,3.2+(PH-6)/2,3.66,3.1,PH-7,1,g,true);
  mesh(PLANE,NM,-sg*2.6,PH-2.2,3.63,2.4,2.4,1,g,true);mesh(PLANE,NM,sg*3.3,PH-2.2,3.63,1.4,1.4,1,g,true);
  {const sx=sg*4.62;const sd=mesh(PLANE,SM,sx,3+(PH-6)/2,0,2.6,PH-7,1,g,true);sd.rotation.y=sg*Math.PI/2}
  const c=Math.cos(ry),s2=Math.sin(ry);const co=[[-4.6,-3.6],[4.6,-3.6],[4.6,3.6],[-4.6,3.6]].map(([a,bb])=>[px+a*c+bb*s2,pz-a*s2+bb*c]);addPoly(co,PH,null);PYL.push([px,pz])}
 // ---- довгі фасади: вертикальні світлові смуги з табличками крамниць (без брендів), цоколь із вітринами, рельєф «1654» на північному фасаді
 let relief=false;for(const s of SEG){if(s.door||s.L<10)continue;const{A,C,L,nx,nz}=s;const ry=Math.atan2(nx,nz);if(roadDist((A[0]+C[0])/2+nx*5,(A[1]+C[1])/2+nz*5)>12)continue;
  const n=Math.floor((L-4)/8);for(let k=0;k<n;k++){const t=(k+.5)*(L/n);const x=A[0]+(C[0]-A[0])*t/L+nx*.08,z=A[1]+(C[1]-A[1])*t/L+nz*.08,yy=TH(x,z);
   if(false&&!relief&&nz>.6&&L>40&&k===2){relief=true;const rt=canvasTex(256,320,(g,w,h)=>{g.fillStyle='#d9c9a8';g.fillRect(0,0,w,h);g.strokeStyle='rgba(90,70,40,.55)';g.lineWidth=3;g.font='bold 44px Georgia';g.fillStyle='rgba(90,70,40,.6)';g.textAlign='center';g.fillText('1654',w/2,52);g.beginPath();g.arc(w/2,150,38,0,7);g.stroke();g.beginPath();g.moveTo(w/2,188);g.lineTo(w/2,270);g.moveTo(w/2-50,215);g.lineTo(w/2+50,215);g.moveTo(w/2,270);g.lineTo(w/2-35,310);g.moveTo(w/2,270);g.lineTo(w/2+35,310);g.stroke()});
    const rp=mesh(PLANE,new THREE.MeshLambertMaterial({map:rt,emissive:0x2a2010}),x,yG+H*.55,z,7,9,1,null,true);rp.rotation.y=ry;rp.userData.dr=1;continue}
   for(const o of[-1.6,1.6]){const sx=x+(C[0]-A[0])/L*o,sz=z+(C[1]-A[1])/L*o;const HH=yG+H-yy;const st=mesh(BOX,LED,sx,yy+4.4+(HH-5.4)/2,sz,.14,HH-5.4,.08,null);st.rotation.y=ry;st.userData.dr=1}
   const pn=mesh(BOX,new THREE.MeshLambertMaterial({color:0x5a5248,emissive:0x2a2015}),x,yG+H*.62,z,2.4,5,.06,null);pn.rotation.y=ry;pn.userData.dr=1;
   const sh=mesh(PLANE,GLD,x+nx*.04,yy+2.1,z+nz*.04,L/n-1.2,3.6,1,null,true);sh.rotation.y=ry;sh.userData.dr=1}}
 // ---- тротуар до самої стіни (на фото — суцільна плитка від бордюру до фасаду, без снігових газонів)
 {const PW=[];for(const s of SEG){if(s.door||s.L<3||s.nx>-.6)continue;/* лише західний фасад уздовж Сковороди */const mx=(s.A[0]+s.C[0])/2,mz=(s.A[1]+s.C[1])/2;const d=carEdge(mx+s.nx*.3,mz+s.nz*.3);if(d>.5&&d<16){const o=d/2+.3;PW.push([[[s.A[0]+s.nx*o,s.A[1]+s.nz*o],[s.C[0]+s.nx*o,s.C[1]+s.nz*o]],d+.6,0])}}if(PW.length)ribbon(PW,.205,M_walk,4,true)}
 // ---- в'їзд до підземного паркінгу (2 рівні) — з боку, найдальшого від площі
 {let best=null;for(const s of SEG){if(s.door||s.L<12)continue;const mx=(s.A[0]+s.C[0])/2,mz=(s.A[1]+s.C[1])/2;const rd=roadDist(mx+s.nx*5,mz+s.nz*5);const far=Math.hypot(mx-CC[0],mz-CC[1]);if(rd<8&&(!best||far>best.far))best={s,mx,mz,far}}
  if(best){const{s,mx,mz}=best,ry=Math.atan2(s.nx,s.nz),yy=TH(mx,mz);const pr=mesh(BOX,mat(0x101214),mx+s.nx*.02,yy+1.5,mz+s.nz*.02,6.5,3,.05,null);pr.rotation.y=ry;pr.userData.dr=1;
   signX('P  ПАРКІНГ  −1 / −2',mx+s.nx*.08,yy+3.6,mz+s.nz*.08,ry,'#1d5fbf','#fff',5.5,true,.08)}}
 // ---- підлога по рельєфу, стеля, дах з отвором під «мушлю»
 const inner=scaleP(p,cx,cz,.995);
 {let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of inner){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}const st=2,nx2=Math.ceil((x1-x0)/st),nz2=Math.ceil((z1-z0)/st);const pos=[],uv=[],idx=[];
  for(let j=0;j<=nz2;j++)for(let i=0;i<=nx2;i++){const x=x0+i*st,z=z0+j*st;pos.push(x,TH(x,z)+.07,z);uv.push(x/4,z/4)}
  for(let j=0;j<nz2;j++)for(let i=0;i<nx2;i++){const a=j*(nx2+1)+i,b2=a+1,c=a+nx2+1,d=c+1;if(pip(x0+(i+.5)*st,z0+(j+.5)*st,inner))idx.push(a,c,b2,b2,c,d)}
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));fg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));fg.setIndex(idx);fg.computeVertexNormals();const fm=new THREE.Mesh(fg,FLR);fm.userData.dr=1;fm.userData.noSnow=1;fm.receiveShadow=true;scene.add(fm)}
 // вісь «мушлі»: від входу вглиб будівлі
 let ax=cx-MP[0],az=cz-MP[1];const al=Math.hypot(ax,az);ax/=al;az/=al;const sx_=-az,sz_=ax;const O=[MP[0]-mid.nx*3,MP[1]-mid.nz*3];
 let LS=Math.min(72,al*1.45),WS=16,HS=8;const prof=t=>t<.22?Math.sqrt(Math.max(0,1-((t-.22)/.22)**2)):Math.pow(Math.max(0,1-((t-.22)/.78)**1.6),.55);
 let holeP=[];for(let tries=0;tries<6;tries++){holeP=[];const N=28;for(let k=0;k<=N;k++){const t=k/N,f=prof(t)*.92;holeP.push([O[0]+ax*t*LS+sx_*WS*f,O[1]+az*t*LS+sz_*WS*f])}for(let k=N;k>=0;k--){const t=k/N,f=prof(t)*.92;holeP.push([O[0]+ax*t*LS-sx_*WS*f,O[1]+az*t*LS-sz_*WS*f])}
  if(holeP.every(q=>pip(q[0],q[1],inner)))break;LS*=.88;WS*=.88}
 const okHole=holeP.every(q=>pip(q[0],q[1],inner));Object.assign(NIK,{O,ax,az,LS,WS,yG,H,FL});window.__NIK=NIK;
 const mkHole=()=>{const h=new THREE.Path();const hp=holeP.slice().reverse();h.moveTo(hp[0][0],-hp[0][1]);for(const q of hp.slice(1))h.lineTo(q[0],-q[1]);return h};
 {const csh=new THREE.Shape(inner.map(([x,z])=>new THREE.Vector2(x,-z)));if(okHole)csh.holes.push(mkHole());const ce=new THREE.ShapeGeometry(csh);ce.rotateX(-Math.PI/2);const cm=new THREE.Mesh(ce,mat(0xf1efea,{side:THREE.DoubleSide}));cm.position.y=yG+H-.4;cm.userData.dr=1;scene.add(cm)}
 {const rsh=new THREE.Shape(p.map(([x,z])=>new THREE.Vector2(x,-z)));if(okHole)rsh.holes.push(mkHole());const roofG=new THREE.ShapeGeometry(rsh);roofG.rotateX(-Math.PI/2);const rm=new THREE.Mesh(roofG,roofM);rm.position.y=yG+H+1.2;rm.userData.dr=1;scene.add(rm)}
 // ---- атріум за фото інтер'єру 2021–2024: білі «текучі» галереї з товстими гладкими краями й скляними перилами, білі ескалатори через порожнечу,
 // прозорий дах на білих дугових ребрах, підвісні кільця з дзеркальними кулями, білі «чаші» з блакитними LED-кільцями й зеленню на краях галерей,
 // круглий отвір у підлозі першого поверху до цоколя, білий глянцевий мармур; у грудні — велика ялинка з золотим «оглядовим колесом»
 const WAVE=(k,u)=>1.4+1.3*Math.sin(u*.22+k*1.9)+.6*Math.sin(u*.53+k);
 const rimOf=k=>holeP.map(([x,z])=>{const t=(x-O[0])*ax+(z-O[1])*az,sd=(x-O[0])*sx_+(z-O[1])*sz_;const w=WAVE(k,t);return[O[0]+ax*t+sx_*(sd+Math.sign(sd||1)*w),O[1]+az*t+sz_*(sd+Math.sign(sd||1)*w)]});
 const WHT=new THREE.MeshLambertMaterial({color:0xfbfaf7,emissive:0x2a2826,side:THREE.DoubleSide}),BRZ=pbrMat(0x8a6a44,{metalness:.6,roughness:.4}),BLU=new THREE.MeshBasicMaterial({color:0x37c6f2}),GRN=mat(0x3d7a35);
 const vband=(pts,yA,yB,m)=>{const pos=[],idx=[];pts.forEach(([x,z])=>pos.push(x,yA,z,x,yB,z));for(let i=0;i<pts.length-1;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const me=new THREE.Mesh(g,m);me.userData.dr=1;scene.add(me);return me};
 const SHOPT=canvasTex(256,128,(g,w,h)=>{g.fillStyle='#2b2f33';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,22,0,h);gr.addColorStop(0,'#f3e6cf');gr.addColorStop(1,'#cbb894');g.fillStyle=gr;g.fillRect(6,24,w-12,h-26);g.fillStyle='rgba(60,50,40,.35)';for(let x=20;x<w-10;x+=34){g.fillRect(x,h-46,18,40)}g.fillStyle='#2b2f33';for(let x=0;x<=w;x+=64)g.fillRect(x,22,5,h);g.fillStyle='#f7f5f0';g.fillRect(0,0,w,20);g.fillStyle='#d9dde0';g.fillRect(w*.3,5,w*.4,10)});SHOPT.wrapS=THREE.RepeatWrapping;
 const SHOPM=new THREE.MeshLambertMaterial({map:SHOPT,emissive:0x2a2218,side:THREE.DoubleSide});
 const shopRing=(rim,k,yy)=>{const pts=[];for(const[x,z]of rim){const t=(x-O[0])*ax+(z-O[1])*az,sd=(x-O[0])*sx_+(z-O[1])*sz_;const q=[x+sx_*Math.sign(sd||1)*7,z+sz_*Math.sign(sd||1)*7];if(pip(q[0],q[1],inner))pts.push(q);else if(pts.length){pts.push(null)}}
  let run=[];const flush=()=>{if(run.length>2){const pos=[],uv=[],idx=[];let u=0;run.forEach(([x,z],i)=>{if(i)u+=Math.hypot(x-run[i-1][0],z-run[i-1][1]);pos.push(x,yy,z,x,yy+FL-.5,z);uv.push(u/8,0,u/8,1)});for(let i=0;i<run.length-1;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const me=new THREE.Mesh(g,SHOPM);me.userData.dr=1;scene.add(me);vband(run,yy+FL-.5,yy+FL,WHT)}run=[]};
  for(const q of pts){if(!q){flush();continue}if(run.length&&Math.hypot(q[0]-run[run.length-1][0],q[1]-run[run.length-1][1])>9)flush();run.push(q)}flush()};
 const RIMS=[];
 if(okHole)for(let k=1;k<NF;k++){const rim=rimOf(k);if(!rim.every(q=>pip(q[0],q[1],inner)))continue;RIMS.push([k,rim]);const yy=yG+k*FL;
  const sh=new THREE.Shape(inner.map(([x,z])=>new THREE.Vector2(x,-z)));const h=new THREE.Path();const rr2=rim.slice().reverse();h.moveTo(rr2[0][0],-rr2[0][1]);for(const q of rr2.slice(1))h.lineTo(q[0],-q[1]);sh.holes.push(h);
  const gg=new THREE.ShapeGeometry(sh);gg.rotateX(-Math.PI/2);const gm=new THREE.Mesh(gg,new THREE.MeshLambertMaterial({color:0xf4f2ee,side:THREE.DoubleSide}));gm.position.y=yy;gm.userData.dr=1;scene.add(gm);
  const loop=rim.concat([rim[0]]);/* за фото користувача 15.12: товсті гладкі білі краї галерей з блакитною LED-лінією знизу */vband(loop,yy-1.75,yy+.08,WHT);vband(loop.map(([x,z])=>[x,z]),yy-1.78,yy-1.68,BLU);vband(loop,yy+.08,yy+1.05,GLD);
  /* вітрини крамниць за галереєю (~7 м від краю), без брендів */shopRing(rim,k,yy);
  const hr=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loop.map(([x,z])=>new THREE.Vector3(x,yy+1.08,z)),true),160,.04,4,true),BRZ);hr.userData.dr=1;scene.add(hr);
  // білі чаші з блакитним LED і зеленню на краю галереї
  let acc=0;for(let i=1;i<rim.length;i++){acc+=Math.hypot(rim[i][0]-rim[i-1][0],rim[i][1]-rim[i-1][1]);if(acc<11)continue;acc=0;const[x,z]=rim[i];const t=(x-O[0])*ax+(z-O[1])*az,sd=(x-O[0])*sx_+(z-O[1])*sz_;const px=x-sx_*Math.sign(sd)*.9,pz=z-sz_*Math.sign(sd)*.9;
   const g=new THREE.Group();g.position.set(px,yy-.55,pz);g.userData.dr=1;scene.add(g);const b=mesh(SPH,WHT,0,0,0,1.05,.5,1.05,g);for(const y of[-.12,.12]){const r=mesh(new THREE.TorusGeometry(1.0,.035,4,24),BLU,0,y,0,1,1,1,g);r.rotation.x=Math.PI/2}mesh(SPH,GRN,0,.38,0,.75,.35,.75,g)}}
 // ескалатори в білому облицюванні через порожнечу атріуму
 if(okHole)for(let k=0;k<NF-1;k++){const t=LS*(.28+.17*k),sgn=k%2?1:-1;const wf=WS*prof(t/LS)*.92;const S=[O[0]+ax*t+sx_*sgn*wf*.75,O[1]+az*t+sz_*sgn*wf*.75],E=[O[0]+ax*(t+FL*1.6)-sx_*sgn*wf*.15,O[1]+az*(t+FL*1.6)-sz_*sgn*wf*.15];
  const y1=k?yG+k*FL:TH(S[0],S[1]),y2=yG+(k+1)*FL;const o=new THREE.Object3D();o.position.set((S[0]+E[0])/2,(y1+y2)/2,(S[1]+E[1])/2);o.lookAt(E[0],y2,E[1]);o.userData.dr=1;scene.add(o);const L=Math.hypot(E[0]-S[0],E[1]-S[1],y2-y1);
  mesh(BOX,WHT,0,-.6,0,2.6,1.5,L,o);mesh(BOX,WHT,0,.55,0,2.6,.5,L,o);mesh(BOX,mat(0x2c2f33),0,.12,0,1.1,.06,L,o);for(const sx of[-.8,.8]){mesh(BOX,GLD,sx,.6,0,.04,.9,L,o);mesh(BOX,mat(0x1d1f22),sx,1.07,0,.09,.06,L,o)}
  /* кінці ескалатора не висять у повітрі: білі містки-площадки до найближчого краю галереї (на фото галереї «витікають» до ескалаторів) */
  const bridge=(P0,y,lv)=>{const R=RIMS.find(r=>r[0]===lv);if(!R)return;let best=null,bd=1e9;for(const q of R[1]){const d=Math.hypot(q[0]-P0[0],q[1]-P0[1]);if(d<bd){bd=d;best=q}}if(!best||bd<.5)return;const L2=bd+1.5,mx=(P0[0]+best[0])/2,mz=(P0[1]+best[1])/2,an=Math.atan2(best[0]-P0[0],best[1]-P0[1]);
   const g=new THREE.Group();g.position.set(mx,y,mz);g.rotation.y=an;g.userData.dr=1;scene.add(g);mesh(BOX,WHT,0,-.85,0,3.4,1.75,L2,g);mesh(BOX,new THREE.MeshLambertMaterial({color:0xf4f2ee}),0,.03,0,3.3,.06,L2,g);mesh(BOX,BLU,0,-1.73,0,3.42,.06,L2,g);for(const sx of[-1.65,1.65]){mesh(BOX,GLD,sx,.55,0,.04,1,L2,g);mesh(BOX,BRZ,sx,1.07,0,.08,.06,L2,g)}};
  {const dx=E[0]-S[0],dz=E[1]-S[1],dl=Math.hypot(dx,dz)||1;bridge([E[0]+dx/dl*1.2,E[1]+dz/dl*1.2],y2,k+1);if(k>0)bridge([S[0]-dx/dl*1.2,S[1]-dz/dl*1.2],y1,k)}}
 // отвір у підлозі до цоколя: кільце з темного каменю і скляні перила
 {const hc=[O[0]+ax*LS*.42,O[1]+az*LS*.42],A1=5.2,A2=3.2,yy=TH(hc[0],hc[1]);const ell=(r1,r2,n)=>{const q=[];for(let k=0;k<n;k++){const a=k/n*Math.PI*2;q.push([hc[0]+ax*Math.cos(a)*r1+sx_*Math.sin(a)*r2,hc[1]+az*Math.cos(a)*r1+sz_*Math.sin(a)*r2])}return q};
  const o2=ell(A1+1.1,A2+1.1,40),i2=ell(A1,A2,40);const sh=new THREE.Shape(o2.map(([x,z])=>new THREE.Vector2(x,-z)));const h=new THREE.Path();const ir=i2.slice().reverse();h.moveTo(ir[0][0],-ir[0][1]);for(const q of ir.slice(1))h.lineTo(q[0],-q[1]);sh.holes.push(h);
  const rg=new THREE.ShapeGeometry(sh);rg.rotateX(-Math.PI/2);const rm2=new THREE.Mesh(rg,mat(0x1e1f22));rm2.position.y=yy+.1;rm2.userData.dr=1;scene.add(rm2);
  const dk=new THREE.Shape(i2.map(([x,z])=>new THREE.Vector2(x,-z)));const dg=new THREE.ShapeGeometry(dk);dg.rotateX(-Math.PI/2);const dm=new THREE.Mesh(dg,new THREE.MeshLambertMaterial({color:0xd9d4c8,emissive:0x2a2418}));dm.position.y=yy-4.3;dm.userData.dr=1;scene.add(dm);
  const lp=i2.concat([i2[0]]);vband(lp,yy-4.3,yy+.11,WHT);vband(lp,yy+.11,yy+1.1,GLD);const hr=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lp.map(([x,z])=>new THREE.Vector3(x,yy+1.12,z)),true),80,.04,4,true),BRZ);hr.userData.dr=1;scene.add(hr);
  addPoly(i2,1.1,'Отвір до цоколя');NIK.hole=hc;
  // ялинка (грудень–січень)
  if(GMONTH===12||GMONTH===1){const tx=O[0]+ax*LS*.2,tz=O[1]+az*LS*.2,ty=TH(tx,tz);const g=new THREE.Group();g.position.set(tx,ty,tz);g.userData.dr=1;scene.add(g);const TG=mat(0x1f3d26);
   for(let i=0;i<7;i++){const r=3.4*(1-i/7.6),hh=2.6;mesh(CONE,TG,0,1.2+i*1.85+hh/2,0,r,hh,r,g)}mesh(CYL8,mat(0x4a3424),0,.6,0,.35,1.2,.35,g);
   const BALL=[pbrMat(0xd4a94a,{metalness:.8,roughness:.25}),pbrMat(0xcfd3d6,{metalness:.9,roughness:.2}),pbrMat(0xd8722a,{metalness:.6,roughness:.3})];const r0=mulberry(77);
   for(let i=0;i<110;i++){const hgt=1.5+r0()*12.5,rad=3.4*(1-(hgt-1.2)/14.1)*.95,a=r0()*6.28;mesh(SPH,BALL[i%3],Math.cos(a)*rad,hgt,Math.sin(a)*rad,.22,.22,.22,g)}
   mesh(SPH,new THREE.MeshBasicMaterial({color:0xffe38a}),0,15.2,0,.45,.45,.45,g);
   const wh=new THREE.Group();wh.position.set(2.6,1.6,1.6);g.add(wh);mesh(new THREE.TorusGeometry(1.4,.06,6,32),BALL[0],0,0,0,1,1,1,wh);for(let k=0;k<8;k++){const s=mesh(BOX,BALL[0],0,0,0,.04,2.8,.04,wh);s.rotation.z=k/8*Math.PI}
   for(const[x,z,c]of[[-2.2,2,0xf4f1ea],[-1.4,2.7,0xd8b25a],[1.2,-2.6,0xf4f1ea]])mesh(BOX,mat(c),x,.45,z,.9,.9,.9,g);addPoly([[tx-3,tz-3],[tx+3,tz-3],[tx+3,tz+3],[tx-3,tz+3]],15,'Ялинка')}}
 // підвісні кільця з дзеркальними кулями та «сніжними» кулями з дроту
 {const hx=O[0]+ax*LS*.32,hz=O[1]+az*LS*.32,hy=yG+H-2.4;const CHR=pbrMat(0xe9edf0,{metalness:1,roughness:.08}),RN=pbrMat(0xc9ced3,{metalness:.9,roughness:.2});
  [[9,.45,0],[7,-.35,1.2]].forEach(([r,tilt,rot])=>{const g=new THREE.Group();g.position.set(hx,hy,hz);g.rotation.set(Math.PI/2+tilt,rot,0);g.userData.dr=1;scene.add(g);mesh(new THREE.TorusGeometry(r,.05,4,64),RN,0,0,0,1,1,1,g);for(let k=0;k<4;k++){const a=k/4*6.28+rot;mesh(SPH,CHR,Math.cos(a)*r,Math.sin(a)*r,0,.55,.55,.55,g)}});
  const WIRE=new THREE.MeshBasicMaterial({color:0xf2f0ea,wireframe:true});for(let k=0;k<3;k++){const m=mesh(new THREE.IcosahedronGeometry(1,1),WIRE,hx+sx_*(k-1)*1.4,hy-1.2-k*1.6,hz+sz_*(k-1)*1.4,1.1,1.1,1.1,null);m.userData.dr=1}}
 // колони з хромованими поясами біля галерей
 for(const[k,rim]of RIMS.slice(0,1))for(let i=6;i<rim.length;i+=Math.floor(rim.length/7)){const[x,z]=rim[i];const sd=(x-O[0])*sx_+(z-O[1])*sz_;const px=x+sx_*Math.sign(sd)*1.4,pz=z+sz_*Math.sign(sd)*1.4;if(!pip(px,pz,inner))continue;const yy=TH(px,pz);const c=mesh(CYL,mat(0xf3efe8),px,yy+(yG+H-yy)/2,pz,.45,yG+H-yy,.45,null);c.userData.dr=1;for(let f=0;f<NF;f++){const b=mesh(CYL,pbrMat(0x8c7a66,{metalness:.7,roughness:.3}),px,yG+f*FL+2.2,pz,.47,.9,.47,null);b.userData.dr=1}addPoly([[px-.4,pz-.4],[px+.4,pz-.4],[px+.4,pz+.4],[px-.4,pz+.4]],H,null)}
 // ---- дах-«мушля»: біла мембрана на ребрах
 {const N=30,M=18,pos=[],idx=[];for(let i=0;i<=N;i++){const t=i/N,f=prof(t);for(let j=0;j<=M;j++){const a=j/M*Math.PI;const w=Math.cos(a)*WS*f,h=Math.sin(a)*HS*f*(1-.35*t);pos.push(O[0]+ax*t*LS+sx_*w,yG+H+1.2+h,O[1]+az*t*LS+sz_*w)}}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b2=a+1,c=a+M+1,d=c+1;idx.push(a,c,b2,b2,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const shM=new THREE.MeshPhongMaterial({color:0xeef4f8,emissive:0xfff1d6,emissiveIntensity:0,shininess:90,specular:0xffffff,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false});SIGNS.push(shM);/* увечері «мушля» світиться (фото з дрона) */const mm=new THREE.Mesh(g,shM);mm.userData.dr=1;scene.add(mm);
  const RB=mat(0xffffff);for(const dd of[-.55,.55])for(let j0=-30;j0<=48;j0+=3){const pts=[];for(let i=0;i<=N;i++){const jf=j0+i*dd;if(jf<0||jf>M)continue;const j=Math.min(M-1,Math.floor(jf)),fr=jf-j,k=i*(M+1)+j,k2=k+1;pts.push(new THREE.Vector3(pos[k*3]*(1-fr)+pos[k2*3]*fr,pos[k*3+1]*(1-fr)+pos[k2*3+1]*fr+.06,pos[k*3+2]*(1-fr)+pos[k2*3+2]*fr))}if(pts.length<4)continue;const tb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.11,4,false),RB);tb.userData.dr=1;scene.add(tb)}
  for(let j=1;j<M;j+=4){const pts=[];for(let i=0;i<=N;i++){const k=i*(M+1)+j;pts.push(new THREE.Vector3(pos[k*3],pos[k*3+1]+.05,pos[k*3+2]))}const tb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.09,4,false),RB);tb.userData.dr=1;scene.add(tb)}
  const lamp=new THREE.PointLight(0xfff1d8,.9,70);lamp.position.set(O[0]+ax*LS*.3,yG+FL*2,O[1]+az*LS*.3);scene.add(lamp)}
 // ---- кругла площа перед входом: сухий фонтан у бруківці, амфітеатр-сходи, перила, квітники, стовпчики
 const yP=TH(CC[0],CC[1]);
 {const t=canvasTex(1024,1024,(g,w,h)=>{const c=w/2,k=c/14;g.fillStyle='#5f6064';g.fillRect(0,0,w,h);g.strokeStyle='#3e3f42';g.lineWidth=7;for(const r of[5.6,8.6,11.6]){g.beginPath();g.arc(c,c,r*k,0,7);g.stroke()}for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.beginPath();g.moveTo(c+Math.cos(a)*5.6*k,c+Math.sin(a)*5.6*k);g.lineTo(c+Math.cos(a)*14*k,c+Math.sin(a)*14*k);g.stroke()}
   g.fillStyle='#ecebe8';g.beginPath();g.arc(c,c,.75*k,0,7);g.fill();g.beginPath();g.arc(c,c,2.9*k,0,7);g.arc(c,c,1.9*k,0,7,true);g.fill();g.fillStyle='#9a9a9a';for(let i=0;i<24;i++){const a=i/24*Math.PI*2;g.beginPath();g.arc(c+Math.cos(a)*2.4*k,c+Math.sin(a)*2.4*k,4,0,7);g.fill()}
   g.fillStyle='#ecebe8';for(let i=0;i<16;i++){const a=i/16*Math.PI*2;g.save();g.translate(c+Math.cos(a)*4.3*k,c+Math.sin(a)*4.3*k);g.rotate(a);g.fillRect(-.35*k,-.12*k,.7*k,.24*k);g.restore()}
   const r=mulberry(8);for(let i=0;i<6000;i++){g.fillStyle=`rgba(255,255,255,${r()*.05})`;g.fillRect(r()*w,r()*h,2,2)}});
  const rg=new THREE.RingGeometry(.01,14,72,14);rg.rotateX(-Math.PI/2);const pa=rg.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i)+CC[0],z=pa.getZ(i)+CC[1];pa.setXYZ(i,x,TH(x,z)+.1,z)}rg.computeVertexNormals();
  const pm=new THREE.Mesh(rg,new THREE.MeshLambertMaterial({map:t,polygonOffset:true,polygonOffsetFactor:-2}));pm.userData.dr=1;pm.userData.noSnow=1;pm.receiveShadow=true;scene.add(pm)}
 {const bdir=Math.atan2(MP[1]-CC[1],MP[0]-CC[0]);const e1=Math.atan2(E1[1]-CC[1],E1[0]-CC[0]),e2=Math.atan2(E2[1]-CC[1],E2[0]-CC[0]);
  // за фото з дрона: лава-амфітеатр лише по дузі від правого пілона (бік Миколаївської) до фасаду навпроти входу; лівий бік (Сковороди) відкритий — площа зливається з тротуаром
  let lo=e2+.45,hi=bdir+Math.PI+.05;while(hi<lo)hi+=Math.PI*2;
  const WD=new THREE.MeshLambertMaterial({color:0xb08e5c}),SS=mat(0x8d877c);
  const TIER=[[10.9,11.6,.3],[11.6,12.3,.6],[12.3,13.5,.9]];
  for(const[r0,r1,hh]of TIER){const pts=[],N=40;for(let k=0;k<=N;k++){const a=lo+(hi-lo)*k/N;pts.push(new THREE.Vector2(CC[0]+Math.cos(a)*r1,-(CC[1]+Math.sin(a)*r1)))}for(let k=N;k>=0;k--){const a=lo+(hi-lo)*k/N;pts.push(new THREE.Vector2(CC[0]+Math.cos(a)*r0,-(CC[1]+Math.sin(a)*r0)))}
   let yMin=yP;for(let k=0;k<=24;k++){const an=lo+(hi-lo)*k/24;for(const rr2 of[r0,r1+.6]){yMin=Math.min(yMin,TH(CC[0]+Math.cos(an)*rr2,CC[1]+Math.sin(an)*rr2))}}/* на схилі лава не повинна висіти — низ опускаємо до найнижчої точки землі */const base=yMin-.15;const eg=new THREE.ExtrudeGeometry(new THREE.Shape(pts),{depth:yP+hh-base,bevelEnabled:false,curveSegments:1});eg.rotateX(-Math.PI/2);const em=new THREE.Mesh(eg,[WD,SS]);em.position.y=base;em.userData.dr=1;em.castShadow=true;em.receiveShadow=true;scene.add(em)}
  // широкі сходи праворуч від правого пілона — вниз до Миколаївської (фото з дрона; перепад ~2 м за рельєфом)
  {const GR=mat(0x9a9893);const s0=e2+.06,s1=lo-.04;for(let k=0;k<6;k++){const r0=9.2+k*.9,r1=15,top=yP-k*.32,N=12,pts=[];for(let q=0;q<=N;q++){const an=s0+(s1-s0)*q/N;pts.push(new THREE.Vector2(CC[0]+Math.cos(an)*r1,-(CC[1]+Math.sin(an)*r1)))}for(let q=N;q>=0;q--){const an=s0+(s1-s0)*q/N;pts.push(new THREE.Vector2(CC[0]+Math.cos(an)*r0,-(CC[1]+Math.sin(an)*r0)))}
   const eg=new THREE.ExtrudeGeometry(new THREE.Shape(pts),{depth:.34,bevelEnabled:false,curveSegments:1});eg.rotateX(-Math.PI/2);const em=new THREE.Mesh(eg,GR);em.position.y=top-.34;em.userData.dr=1;em.receiveShadow=true;scene.add(em)}}
  const RL=pbrMat(0x2a2d30,{metalness:.7,roughness:.4}),FB=mat(0x2f3a2c),FL2=mat(SEASON==='summer'?0xd86a9a:0xe8ecee);
  const nA=Math.round((hi-lo)*13.6/1.2);for(let k=0;k<=nA;k++){const a=lo+(hi-lo)*k/nA;const x=CC[0]+Math.cos(a)*13.42,z=CC[1]+Math.sin(a)*13.42;mesh(BOX,RL,x,yP+.9+.5,z,.05,1,.05,null).userData.dr=1;
   if(k<nA){const a2=lo+(hi-lo)*(k+.5)/nA,L=13.42*(hi-lo)/nA;const tb=mesh(BOX,RL,CC[0]+Math.cos(a2)*13.42,yP+1.9,CC[1]+Math.sin(a2)*13.42,L,.05,.05,null);tb.rotation.y=-a2-Math.PI/2;tb.userData.dr=1;
    const fb=mesh(BOX,FB,CC[0]+Math.cos(a2)*13.0,yP+1.05,CC[1]+Math.sin(a2)*13.0,L*.9,.3,.45,null);fb.rotation.y=-a2-Math.PI/2;fb.userData.dr=1;if(k%2)mesh(SPH,FL2,CC[0]+Math.cos(a2)*13.0,yP+1.25,CC[1]+Math.sin(a2)*13.0,.3,.18,.3,null).userData.dr=1}}
  for(let k=0;k<12;k++){const a0=lo+(hi-lo)*k/12,a1=lo+(hi-lo)*(k+1)/12;const q=[[CC[0]+Math.cos(a0)*10.7,CC[1]+Math.sin(a0)*10.7],[CC[0]+Math.cos(a1)*10.7,CC[1]+Math.sin(a1)*10.7],[CC[0]+Math.cos(a1)*13.5,CC[1]+Math.sin(a1)*13.5],[CC[0]+Math.cos(a0)*13.5,CC[1]+Math.sin(a0)*13.5]];addPoly(q,.9,null)}
  const BL=mat(0x222428),BW=mat(0xe8e2c8);const nb=Math.round((hi-lo)*15.4/2.4);for(let k=0;k<=nb;k++){const a=lo+(hi-lo)*k/nb,x=CC[0]+Math.cos(a)*15.4,z=CC[1]+Math.sin(a)*15.4;if(roadDist(x,z)<.2)continue;const yy=TH(x,z);mesh(CYL8,BL,x,yy+.45,z,.11,.9,.11,null).userData.dr=1;mesh(CYL8,BW,x,yy+.75,z,.115,.08,.115,null).userData.dr=1}}
 // ---- крамниці всередині по периметру: вітрина + табличка (без брендів)
 const SH=[['Супермаркет','#c75b12','shop:supermarket'],['Одяг','#7a1e2a','shop:clothes'],['Кінотеатр','#1c1c1c','cinema'],['Кав\'ярня','#5a3a26','cafe'],['Книгарня','#2e4a6b','shop:books'],['Аптека','#1e8c3a','pharmacy'],['Взуття','#5b4636','shop:shoes'],['Іграшки','#c08a16','shop:toys'],['Техніка','#1f5fbf','shop:electronics'],['Квіти','#9a2f5c','shop:florist']];let si=0;
 for(const s of SEG){if(si>=SH.length)break;if(s.L<9||s.door)continue;const{A,C,L}=s;const nx=-s.nx,nz=-s.nz;
  for(let t=4;t<L-4&&si<SH.length;t+=9){const x=A[0]+(C[0]-A[0])*t/L+nx*.62,z=A[1]+(C[1]-A[1])*t/L+nz*.62;if(PYL.some(q=>Math.hypot(q[0]-x,q[1]-z)<6))continue;const ry=Math.atan2(nx,nz);const[nm,co,cat]=SH[si++];
   const sg=new THREE.Group();sg.position.set(x,TH(x,z),z);sg.rotation.y=ry;sg.userData.dr=1;scene.add(sg);mesh(BOX,GLD,0,2,0,6.4,4,.05,sg);mesh(BOX,mat(0x2b2b2b),0,4.3,0,6.8,.6,.12,sg);}}// назви орендарів не вигадуємо: вітрини без вивісок, поки немає перевірених даних
 for(const z2 of Z)if(z2.acts===undefined&&/Нікольський/.test(z2.name))z2.acts=(SHOPCAT[z2.a]||[])[1]||[['Подивитися',0,{t:10}]];
 Z.push({name:'ТРЦ «Нікольський»',x:NIK.door[0],z:NIK.door[1],a:'mall',oh:'Mo-Su 10:00-21:00',acts:[['Зайти всередину',0,{fn:()=>{const d=NIK.door;P.position.set(d[0]-Math.sin(d[2])*8,0,d[1]-Math.cos(d[2])*8);sub('Ви в атріумі «Нікольського»: 4 поверхи навколо, над головою — мембранний дах. Вихід — через скляні двері.')}}]]});
 LM.push(['ТРЦ «Нікольський»',cx,cz,'#c9bba2']);
 // ---- поверхи: 4 надземні (0–3), цоколь (−1) і два рівні підземного паркінгу (−2, −3); ліфт і ескалатори між ними
 {const LY=[yG-10.9,yG-7.6,yG-4.3,yG,yG+FL,yG+2*FL,yG+3*FL];NIK.LY=LY;NIK.lv=0;NIK.poly=p;NIK.inner=inner;NIK.rims={};for(const[k,rim]of RIMS)NIK.rims[k]=rim;
  const slab=(y,m,hole)=>{const sh=new THREE.Shape(inner.map(([x,z])=>new THREE.Vector2(x,-z)));if(hole){const hp=new THREE.Path();const r=hole.slice().reverse();hp.moveTo(r[0][0],-r[0][1]);for(const q of r.slice(1))hp.lineTo(q[0],-q[1]);sh.holes.push(hp)}const g2=new THREE.ShapeGeometry(sh);g2.rotateX(-Math.PI/2);const me=new THREE.Mesh(g2,m);me.position.y=y;me.userData.dr=1;me.receiveShadow=true;scene.add(me);return me};
  const PK=new THREE.MeshLambertMaterial({map:canvasTex(256,256,(g2,w,h)=>{g2.fillStyle='#8c8f92';g2.fillRect(0,0,w,h);g2.fillStyle='rgba(240,240,235,.9)';for(let x=0;x<w;x+=64)g2.fillRect(x,0,3,h*.42);g2.fillRect(0,h*.42,w,3);for(let x=0;x<w;x+=64)g2.fillRect(x,h*.58,3,h*.42);g2.fillRect(0,h*.58,w,3)}),side:THREE.DoubleSide});PK.map.repeat.set(.1,.1);
  const CEIL=mat(0xe9e7e2,{side:THREE.DoubleSide}),CONC=mat(0xb3b2ae,{side:THREE.DoubleSide});
  // стелі під першим поверхом і під цоколем (знизу підлогу видно як стелю)
  const hc=NIK.hole;let hoP=null;if(hc){hoP=[];for(let k=0;k<40;k++){const a=k/40*Math.PI*2;hoP.push([hc[0]+ax*Math.cos(a)*5.2+sx_*Math.sin(a)*3.2,hc[1]+az*Math.cos(a)*5.2+sz_*Math.sin(a)*3.2])}}
  slab(yG-.35,CEIL,hoP);slab(LY[2],new THREE.MeshPhongMaterial({color:0xf2f0ec,shininess:60,side:THREE.DoubleSide}),null);slab(LY[2]-.35,CONC,null);slab(LY[1],PK,null);slab(LY[1]-.35,CONC,null);slab(LY[0],PK,null);
  // стіни підземних рівнів (до найнижчої підлоги) — щоб схил не «просвічував»
  for(const s of SEG){const{A,C,nx,nz}=s;const q=[A,C,[C[0]-nx*.5,C[1]-nz*.5],[A[0]-nx*.5,A[1]-nz*.5]];extrude(q,LY[0]-.4-y0,Math.min(0,yG-y0),[CONC,CONC])}
  // колони паркінгу і цоколя (сітка 8 м)
  {let bx0=1e9,bx1=-1e9,bz0=1e9,bz1=-1e9;for(const[x,z]of inner){bx0=Math.min(bx0,x);bx1=Math.max(bx1,x);bz0=Math.min(bz0,z);bz1=Math.max(bz1,z)}const CL=[];for(let x=bx0+4;x<bx1;x+=8)for(let z=bz0+4;z<bz1;z+=8)if(pip(x,z,inner)&&!(hoP&&pip(x,z,hoP)))CL.push([x,z]);
   for(const[lo,hi]of[[LY[0],LY[1]-.35],[LY[1],LY[2]-.35]])inst(BOX,CONC,CL,(q,o)=>{o.position.set(q[0],(lo+hi)/2,q[1]);o.scale.set(.6,hi-lo,.6)}).userData.dr=1;
   NIK.cols=CL}
  // вітрини по периметру на цоколі та верхніх поверхах (без вигаданих назв)
  for(const lv of[-1,1,2,3]){const y=lv<0?LY[2]:yG+lv*FL;for(const s of SEG){if(s.door||s.L<9)continue;const{A,C,L}=s;const nx=-s.nx,nz=-s.nz;for(let t=4;t<L-4;t+=9){const x=A[0]+(C[0]-A[0])*t/L+nx*.62,z=A[1]+(C[1]-A[1])*t/L+nz*.62;const ry=Math.atan2(nx,nz);const sg=new THREE.Group();sg.position.set(x,y,z);sg.rotation.y=ry;sg.userData.dr=1;scene.add(sg);mesh(BOX,GLD,0,2,0,6.4,4,.05,sg);mesh(BOX,mat(0x2b2b2b),0,4.15,0,6.8,.3,.12,sg)}}}
  // ліфт (скляна шахта біля атріуму) — E: вибір поверху
  {const lx=O[0]+ax*LS*.55+sx_*(WS*prof(.55)*.92+2.2),lz=O[1]+az*LS*.55+sz_*(WS*prof(.55)*.92+2.2);const sh2=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,yG+H-LY[0],16,1,true),GLD);sh2.position.set(lx,(LY[0]+yG+H)/2,lz);sh2.userData.dr=1;scene.add(sh2);
   NIK.lift=[lx,lz];const NM={'-3':'Паркінг −2','-2':'Паркінг −1','-1':'Цокольний поверх','0':'1-й поверх (вхід)','1':'2-й поверх','2':'3-й поверх','3':'4-й поверх'};
   Z.push({name:'Ліфт ТРЦ «Нікольський»',x:lx,z:lz,a:'lift',acts:[3,2,1,0,-1,-2,-3].map(lv=>[NM[lv],0,{fn:()=>{NIK.lv=lv;const a2=Math.atan2(O[0]-lx,O[1]-lz);P.position.set(lx+Math.sin(a2)*2.2,NIK.LY[lv+3],lz+Math.cos(a2)*2.2);sub(NM[lv]+'. Ліфт — E, щоб змінити поверх.')}}])})}}
 // ---- саксофоніст біля входу (з 2021 р.) — можна повалити; натовп на площі навколо сухого фонтану
 {const d=NIK.door;const sx=MP[0]+mid.nx*6.5+ux*4.2,sz=MP[1]+mid.nz*6.5+uz*4.2;const sg=new THREE.Group();sg.position.set(sx,TH(sx,sz),sz);sg.rotation.y=d[2];sg.userData.dr=1;scene.add(sg);
  // скульптура втричі більша за людину (~5,4 м) на низькому гранітному постаменті; вісь падіння — передній край ступнів
  const K3=3,HP=.6;mesh(BOX,mat(0x5b5a58),0,HP/2,0,1.9,HP,1.9,sg);const pv=new THREE.Group();pv.position.set(0,HP,.45);sg.add(pv);
  statue(pv,0,0,-.45,0,K3,2,false);const BR=mat(0x3a3426);const sax=new THREE.Group();sax.position.set(0,1.05*K3,-.45+.3*K3);sax.scale.setScalar(K3);pv.add(sax);const bd=mesh(CYL8,BR,0,0,0,.06,.75,.06,sax);bd.rotation.x=.25;const bell=mesh(CYL8,mat(0xb08a3a),0,-.38,.12,.12,.2,.12,sax);bell.rotation.x=-1.2;mesh(CYL6,mat(0xb08a3a),0,.4,-.08,.025,.25,.025,sax).rotation.x=.9;
  SAX={g:sg,pv,hp:HP,x:sx,z:sz,down:false,ry:d[2]};addPoly([[sx-.95,sz-.95],[sx+.95,sz-.95],[sx+.95,sz+.95],[sx-.95,sz+.95]],.6,'Скульптура саксофоніста');
  Z.push({name:'Скульптура саксофоніста',x:sx+Math.sin(d[2])*1.9,z:sz+Math.cos(d[2])*1.9,acts:[['Штовхнути статую',0,{fn:toppleSax}]]});
  for(let k=0;k<30;k++){const g2=randPerson();const pp={g:g2,free:true,crowd:1,cx:CC[0],cz:CC[1],R:7.5,tx:0,tz:0,sp:.9+rr()*.6,wait:rr()*3,down:0};const a=rr()*6.28,r=1+rr()*8.5;g2.position.set(CC[0]+Math.cos(a)*r,0,CC[1]+Math.sin(a)*r);pp.tx=g2.position.x;pp.tz=g2.position.z;PEDS.push(pp);CROWD.push(pp)}
  for(let k=0;k<16;k++){const g2=randPerson();const ox=O[0]+ax*LS*.4,oz=O[1]+az*LS*.4;const pp={g:g2,free:true,crowd:1,cx:ox,cz:oz,R:12,tx:ox,tz:oz,sp:.8+rr()*.5,wait:rr()*3,down:0,inside:1};const a=rr()*6.28,r0=10+rr()*18;g2.position.set(ox+Math.cos(a)*r0*1.6,0,oz+Math.sin(a)*r0*.6);for(let t=0;t<20&&(!pip(g2.position.x,g2.position.z,NIK.inner||[])||blocked(g2.position.x,g2.position.z,.4)||(NIK.hole&&Math.hypot(g2.position.x-NIK.hole[0],g2.position.z-NIK.hole[1])<8));t++)g2.position.set(ox+ax*(rr()-.5)*70+sx_*(rr()-.5)*24,0,oz+az*(rr()-.5)*70+sz_*(rr()-.5)*24);pp.tx=g2.position.x;pp.tz=g2.position.z;PEDS.push(pp);CROWD.push(pp)}}}
const NIK={};
function toppleSax(){if(!SAX||SAX.down)return;SAX.down=true;SAX.t=0;
 KWst.reputation=Math.max(0,+(KWst.reputation-.5).toFixed(2));S.rep=KWst.reputation;big('РЕПУТАЦИЯ −0.5','#e04848');sub('Вы повалили скульптуру саксофониста у «Никольского». Охрана ТРЦ вызывает полицию.');addWanted&&addWanted(1);save()}
function crowdTick(dt){if(SAX&&SAX.down&&SAX.t<1){SAX.t=Math.min(1,SAX.t+dt*.8);const e=SAX.t*SAX.t;SAX.pv.rotation.x=Math.PI/2*e;SAX.pv.position.y=SAX.hp+(.02-SAX.hp)*e;if(SAX.t>=1)SAX.lay=1;}for(const p of CROWD){if(p.down>0||!p.g.visible&&false)continue;const g=p.g;const dx=p.tx-g.position.x,dz=p.tz-g.position.z,d=Math.hypot(dx,dz);
  if(d<.4){p.wait-=dt;animWalk(g,0,dt);if(p.wait<=0){if(p.inside&&NIK.inner){/* відвідувачі ходять по всьому залу, а не юрбою біля отвору в центрі */let ok=false;const bb=NIK.bb||(NIK.bb=(()=>{let a=[1e9,1e9,-1e9,-1e9];for(const[x,z]of NIK.inner){a[0]=Math.min(a[0],x);a[1]=Math.min(a[1],z);a[2]=Math.max(a[2],x);a[3]=Math.max(a[3],z)}return a})());for(let t=0;t<12&&!ok;t++){const x=bb[0]+rr()*(bb[2]-bb[0]),z=bb[1]+rr()*(bb[3]-bb[1]);if(pip(x,z,NIK.inner)&&(!NIK.hole||Math.hypot(x-NIK.hole[0],z-NIK.hole[1])>8)&&Math.hypot(x-g.position.x,z-g.position.z)<30&&!blocked(x,z,.4)){p.tx=x;p.tz=z;ok=true}}if(!ok){p.tx=g.position.x;p.tz=g.position.z}}else{const a=rr()*6.28,r=4+rr()*p.R;p.tx=p.cx+Math.cos(a)*r;p.tz=p.cz+Math.sin(a)*r;if(blocked(p.tx,p.tz,.4)){p.tx=g.position.x;p.tz=g.position.z}}p.wait=1+rr()*5}continue}
  const sp=p.sp*Math.min(1,d);g.position.x+=dx/d*sp*dt;g.position.z+=dz/d*sp*dt;const ang=Math.atan2(dx,dz);let da=ang-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*5);animWalk(g,sp,dt)}}
// ===== Бурсацький узвіз (фото 2020): бульвар між проїжджими частинами — пішохідна алея з червоно-сірої плитки, стрижені живоплоти вздовж газонів =====
function bursatskyi(){const IN=(x,z)=>x>-112&&x<40&&z>1084&&z<1121;const brk=canvasTex(128,128,(g,w,h)=>{const r=mulberry(14);for(let y=0;y<h;y+=16)for(let x=-((y/16)%2)*16;x<w;x+=32){const red=r()<.55;const v=r()*20;g.fillStyle=red?`rgb(${150+v|0},${78+v*.5|0},${66+v*.4|0})`:`rgb(${132+v|0},${130+v|0},${128+v|0})`;g.fillRect(x+1,y+1,30,14)}});brk.repeat.set(1/2,1/2);const bm=new THREE.MeshLambertMaterial({map:brk});
 for(const r of D.paths){if(!r.p.every(q=>IN(q[0],q[1])))continue;{const G0=scene.children.length;ribbon([[r.p,(r.w||3)+.2]],.07,bm,1);for(let i=G0;i<scene.children.length;i++)scene.children[i].userData.gnd=1;if(window.__surfAdd)__surfAdd(G0)}}/* алея — покриття під ногами (surfY), 27.12 */
 const hed=[];for(const a of D.areas){if(a.t!=='grass'||!a.p.every(q=>IN(q[0],q[1])))continue;const p=a.p;let cx=0,cz=0;for(const q of p){cx+=q[0];cz+=q[1]}cx/=p.length;cz/=p.length;
  for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<20)continue;const ux=(C[0]-A[0])/L,uz=(C[1]-A[1])/L;let nx=-uz,nz=ux;if(!pip((A[0]+C[0])/2+nx*.6,(A[1]+C[1])/2+nz*.6,p)){nx=-nx;nz=-nz}
   for(let t=1;t<L-1;t+=1.4)hed.push([A[0]+ux*t+nx*.5,A[1]+uz*t+nz*.5,Math.atan2(ux,uz)])}}
 inst(BOX,mat(WINTER?0xe9edf0:0x3f6b3a),hed,(q,o)=>{o.position.set(q[0],.3,q[1]);o.rotation.y=q[2];o.scale.set(.55,.6,1.45)});inst(BOX,mat(0x34502f),hed,(q,o)=>{o.position.set(q[0],.12,q[1]);o.rotation.y=q[2];o.scale.set(.57,.24,1.47)})}
// ===== «Сьомий склад» (Скрипника, 7): старі цегляні склади, у дворі — відкритий фудкорт із сімома закладами, другий поверх-галерея; гірлянди над двором =====
let BRICKM=null;function brickMat(){if(BRICKM)return BRICKM;const t=canvasTex(256,256,(g,w,h)=>{const r=mulberry(12);g.fillStyle='#6d3b2c';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=8)for(let x=-((y/8)%2)*8;x<w;x+=16){const v=r();g.fillStyle=`rgb(${120+v*40|0},${58+v*22|0},${44+v*16|0})`;g.fillRect(x+1,y+1,14,6)}
  for(let x=20;x<w;x+=64){g.fillStyle='#2a2a2a';g.fillRect(x,40,30,56);g.beginPath();g.arc(x+15,40,15,Math.PI,0);g.fill();g.fillStyle='#e9e4da';g.fillRect(x-3,96,36,5);g.fillStyle='#1f2a2e';g.fillRect(x,168,30,56);g.beginPath();g.arc(x+15,168,15,Math.PI,0);g.fill();g.strokeStyle='#555';g.lineWidth=2;g.strokeRect(x,168,30,56);g.beginPath();g.moveTo(x+15,153);g.lineTo(x+15,224);g.stroke()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/8,1/7.4);BRICKM=RMat({map:t},3,6,0x0b0b0b);return BRICKM}/* «Сьомий склад»: цегла з рельєфом (раніше Lambert без нормалей — «пластик», тест facade_flat) */
function seventhSklad(b,cx,cz){extrude(b.p,0,b.h,[mat(0x4a4038),brickMat()]);
 // напис на фасаді до вулиці Скрипника
 let best=null;for(let i=0;i<b.p.length;i++){const a=b.p[i],c=b.p[(i+1)%b.p.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<8)continue;let nx=-(c[1]-a[1])/L,nz=(c[0]-a[0])/L;if(pip((a[0]+c[0])/2+nx*.5,(a[1]+c[1])/2+nz*.5,b.p)){nx=-nx;nz=-nz}const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2;const rd=roadDist(mx+nx*4,mz+nz*4);if(!best||rd<best.rd)best={rd,mx,mz,nx,nz,L}}
 if(best){const t=signX('7Й СКЛАД',best.mx+best.nx*.12,b.h-1.2,best.mz+best.nz*.12,Math.atan2(best.nx,best.nz),'#1b1b1b','#f2b705',Math.min(7,best.L*.6),undefined,.12);}
 // гірлянди вздовж двору (вздовж стін комплексу, з боку внутрішнього проходу)
 const pts=[];for(let i=0;i<b.p.length;i++){const a=b.p[i],c=b.p[(i+1)%b.p.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);for(let t=1;t<L;t+=1.2)pts.push([a[0]+(c[0]-a[0])*t/L,a[1]+(c[1]-a[1])*t/L])}
 const bulb=new THREE.MeshBasicMaterial({color:0xffd98a});inst(SPH,bulb,pts.filter((q,i)=>i%2===0),(q,o)=>{o.position.set(q[0],(EXB||0)+3.4,q[1]);o.scale.setScalar(.07)});
 LM.push(['«Сьомий склад»',cx,cz,'#8a4a35'])}
// ===== McDonald's (Григорія Сковороди, 37, біля метро «Архітектора Бекетова»), за фото користувача 16.12 (kh.vgorode.ua; БудОгляд/Нацполіція 2024): одноповерховий павільйон — стіни з коричневих горизонтальних дерев'яних панелей на світлому цоколі, вітрини й двері в темних рамах, по периметру темно-зелений фриз з білими літерами McDonald's і жовтою «М», над входом — похилий навіс з коричневих ламелей, біла панель DRIVE; за OSM зараз зачинений. Окремий «короб» OSM 9,9 м усередині павільйону на фото не видно — не малюємо =====
function mcdPavilion(b,cx,cz){const bb=[1e9,1e9,-1e9,-1e9];for(const[x,z]of b.p){bb[0]=Math.min(bb[0],x);bb[1]=Math.min(bb[1],z);bb[2]=Math.max(bb[2],x);bb[3]=Math.max(bb[3],z)}
  const y0=0,H=3.4,FR=1.1;
 const wood=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#7a4a2a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){g.fillStyle=y%32?'#8a5633':'#6f4226';g.fillRect(0,y,w,14);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,y+14,w,2)}});wood.wrapS=wood.wrapT=THREE.RepeatWrapping;wood.repeat.set(1/2,1/1.2);
 const plinth=mat(0xd9d5cc),frame=mat(0x2a2c2e),green=mat(0x2f5446),glass=new THREE.MeshPhongMaterial({color:0x3a4a55,shininess:90,emissive:0x0a0f12});
 extrude(b.p,y0,y0+.5,[plinth,plinth]);extrude(b.p,y0+.5,y0+H,[mat(0x3a3530),new THREE.MeshLambertMaterial({map:wood})]);extrude(scaleP(b.p,cx,cz,1.02),y0+H,y0+H+FR,[mat(0x4a4744),green]);
 const faces=[];for(let i=0;i<b.p.length;i++){const a=b.p[i],c=b.p[(i+1)%b.p.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<4)continue;let nx=-(c[1]-a[1])/L,nz=(c[0]-a[0])/L;if(pip((a[0]+c[0])/2+nx*.5,(a[1]+c[1])/2+nz*.5,b.p)){nx=-nx;nz=-nz}const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2;faces.push({a,c,L,nx,nz,mx,mz,rd:roadDist(mx+nx*4,mz+nz*4)})}
 faces.sort((p,q)=>p.rd-q.rd);
 for(const[fi,f]of faces.entries()){const ry=Math.atan2(f.nx,f.nz),ux=(f.c[0]-f.a[0])/f.L,uz=(f.c[1]-f.a[1])/f.L;
  /* вітрини в темних рамах: на фасаді до вулиці — широкі, на інших — по одній біля кутів */const gw=fi===0?Math.min(f.L*.45,9):Math.min(3,f.L*.25);const gx=f.mx+(fi===0?ux*f.L*.15:0),gz=f.mz+(fi===0?uz*f.L*.15:0);
  const gp=mesh(BOX,frame,gx+f.nx*.06,y0+1.85,gz+f.nz*.06,gw+.2,2.9,.1);gp.rotation.y=ry;const gl=mesh(BOX,glass,gx+f.nx*.12,y0+1.85,gz+f.nz*.12,gw,2.7,.04);gl.rotation.y=ry;
  for(let t=-gw/2+1.5;t<gw/2;t+=1.5){const m2=mesh(BOX,frame,gx+ux*t+f.nx*.14,y0+1.85,gz+uz*t+f.nz*.14,.07,2.7,.05);m2.rotation.y=ry}
  if(fi<2&&f.L>8){sign("McDonald's",f.mx-ux*f.L*.12+f.nx*.62,y0+H+FR/2,f.mz-uz*f.L*.12+f.nz*.62,ry,'#2f5446','#ffffff',Math.min(6,f.L*.45),false);sign('M',f.mx-ux*(f.L*.12+Math.min(6,f.L*.45)*.62)+f.nx*.62,y0+H+FR/2,f.mz-uz*(f.L*.12+Math.min(6,f.L*.45)*.62)+f.nz*.62,ry,'#2f5446','#ffc72c',1,false)}}
 const f=faces[0];if(f){const ry=Math.atan2(f.nx,f.nz),ux=(f.c[0]-f.a[0])/f.L,uz=(f.c[1]-f.a[1])/f.L;
  /* похилий навіс з ламелей над входом */const slat=mat(0x8a5633);const cw=Math.min(8,f.L*.4),bx=f.mx+ux*f.L*.15,bz=f.mz+uz*f.L*.15;for(let k=0;k<12;k++){const t=-cw/2+k*cw/11;const s2=mesh(BOX,slat,bx+ux*t+f.nx*.9,y0+H+FR+.55,bz+uz*t+f.nz*.9,.12,.08,2.2);s2.rotation.order='YXZ';s2.rotation.set(-.45,ry,0)}
  /* балка навісу стоїть на верху фасаду (від карниза, а не в повітрі) — ламелі тримаються за неї (автотест float_obj, 22.12) */mesh(BOX,slat,bx+f.nx*.1,y0+H+FR,bz+f.nz*.1,cw+.4,.34,.3).rotation.y=ry;
  sign('DRIVE',f.mx+ux*(f.L*.45-1)+f.nx*.62,y0+H+FR/2,f.mz+uz*(f.L*.45-1)+f.nz*.62,ry,'#f4f4f2','#555',1.6,false);
  sign('Тимчасово зачинено',bx+f.nx*.2,y0+2.1,bz+f.nz*.2,ry,'#f4f4f2','#222',1.8,false)}
 addPoly(b.p,H+FR,"McDonald's");LM.push(["McDonald's",cx,cz,'#ffc72c'])}

// ================= ЛАВОЧКИ вдоль дорожек =================
function benches(BE){const segs=[];for(const r of D.paths.concat(D.roads)){const w=r.w||(r.t==='pedestrian'?7:r.t==='steps'?3:r.t==='path'?1.8:2.6);for(let i=1;i<r.p.length;i++)segs.push([r.p[i-1],r.p[i],w])}
 const SG=new Map();segs.forEach(sg=>{const k=gk(Math.floor((sg[0][0]+sg[1][0])/2/30),Math.floor((sg[0][1]+sg[1][1])/2/30));if(!SG.has(k))SG.set(k,[]);SG.get(k).push(sg)});
 const L=[];for(const p of BE){let best=null,bd=9;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const sg of SG.get(gk(Math.floor(p.x/30)+i,Math.floor(p.z/30)+j))||[]){const[d,px,pz]=segD(p.x,p.z,sg[0][0],sg[0][1],sg[1][0],sg[1][1]);if(d<bd){bd=d;best=[sg,px,pz]}}
  if(!best){continue}const[sg,px,pz]=best;const dx=sg[1][0]-sg[0][0],dz=sg[1][1]-sg[0][1],Ls=Math.hypot(dx,dz)||1;let nx=-dz/Ls,nz=dx/Ls;if((p.x-px)*nx+(p.z-pz)*nz<0){nx=-nx;nz=-nz}
  const off=sg[2]/2+.55;const x=px+nx*off,z=pz+nz*off;if(blocked(x,z,.4))continue;L.push([x,z,Math.atan2(-nx,-nz)])}
 BENCHES.push(...L);
 const part=(m,lx,ly,lz,sx,sy,sz,rx)=>inst(BOX,m,L,(q,o)=>{const c=Math.cos(q[2]),s=Math.sin(q[2]);o.position.set(q[0]+lx*c+lz*s,ly,q[1]-lx*s+lz*c);o.rotation.set(rx||0,q[2],0,'YXZ');o.scale.set(sx,sy,sz)});
 const wood=mat(0x7a5232),iron=mat(0x1e2124);for(const lz of[-.14,0,.14])part(wood,0,.46,lz,1.9,.04,.11);for(const ly of[.66,.82])part(wood,0,ly,-.27,1.9,.1,.03,-.18);
 for(const lx of[-.8,.8]){part(iron,lx,.24,0,.06,.46,.46);part(iron,lx,.62,-.27,.05,.4,.05,-.18);part(iron,lx,.6,.02,.05,.04,.4)}if(WINTER)part(mat(0xf4f7fa),0,.49,0,1.85,.03,.38)}

// ================= ДЕРЕВЬЯ =================
function cylSeg(G,ax,ay,az,bx,by,bz,ra,rb,seg){const dx=bx-ax,dy=by-ay,dz=bz-az,L=Math.hypot(dx,dy,dz)||1;const w=new THREE.Vector3(dx/L,dy/L,dz/L);const t=Math.abs(w.y)<.9?new THREE.Vector3(0,1,0):new THREE.Vector3(1,0,0);const u=new THREE.Vector3().crossVectors(w,t).normalize(),v=new THREE.Vector3().crossVectors(w,u);const base=G.pos.length/3;
 for(let k=0;k<=1;k++){const r=k?rb:ra,cx=k?bx:ax,cy=k?by:ay,cz=k?bz:az;for(let i=0;i<seg;i++){const an=i/seg*Math.PI*2,c=Math.cos(an),s2=Math.sin(an);const nx=u.x*c+v.x*s2,ny=u.y*c+v.y*s2,nz=u.z*c+v.z*s2;G.pos.push(cx+nx*r,cy+ny*r,cz+nz*r);G.nor.push(nx,ny,nz);G.col.push(...G.c)}}
 for(let i=0;i<seg;i++){const j=(i+1)%seg;G.idx.push(base+i,base+seg+i,base+j,base+j,base+seg+i,base+seg+j)}}
function geoFrom(G){if(G.col.length&&!G.lin){G.col=G.col.map(lv);G.lin=1}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(G.nor,3));if(G.col.length)g.setAttribute('color',new THREE.Float32BufferAttribute(G.col,3));/* обхід кожного трикутника — за нормаллю (owl 27.12: темні фасади). Стіни, ліпнина й скло будинку ставляться вздовж контуру; якщо контур іде проти годинникової, усі трикутники дивились у будинок, а двобічний матеріал світив їх зі зворотного боку — фасад темнів. Тест face_flip */{const P=G.pos,N=G.nor,I=G.idx;if(N.length===P.length)for(let t=0;t+2<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];if((uy*vz-uz*vy)*(N[a]+N[b]+N[c])+(uz*vx-ux*vz)*(N[a+1]+N[b+1]+N[c+1])+(ux*vy-uy*vx)*(N[a+2]+N[b+2]+N[c+2])<0){const k=I[t+1];I[t+1]=I[t+2];I[t+2]=k}}}g.setIndex(G.idx);return g}
const LEAF={spring:['#9cc65a','#b5d86a','#7fae45'],summer:['#3f6e2a','#4f8233','#2f5a22','#5e9238'],autumn:['#d9a031','#c8862a','#a8521f','#e0b84a','#8f9a3a']};
const twigT=canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);const r=mulberry(77);const tips=[];const tw=(x,y,a,l,wd,d)=>{if(d>6||l<3){tips.push([x,y]);return}const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;g.strokeStyle=WINTER?`rgba(${56+r()*16},${50+r()*12},${46+r()*10},${.85+r()*.15})`:`rgba(${70+r()*20},${58+r()*15},${48+r()*10},${.75+r()*.25})`;g.lineWidth=WINTER?wd*.6:wd;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();
  const n=2+Math.floor(r()*2);for(let i=0;i<n;i++)tw(x2,y2,a+(r()-.5)*1.3,l*(.62+r()*.2),wd*.7,d+1)};for(let i=0;i<(WINTER?7:9);i++)tw(w/2+(r()-.5)*40,h,-Math.PI/2+(r()-.5)*1.4,40+r()*25,3,0);
  if(WINTER){/* сніг лише на гілочках (біля їхніх кінців), а не в повітрі між ними */for(let i=0;i<140;i++){const t=tips[Math.floor(r()*tips.length)];g.fillStyle='rgba(246,249,252,.85)';g.fillRect(t[0]-1+r()*2,t[1]+r()*2,2,1.2)}}
  else{const pal=LEAF[SEASON];const dens=SEASON==='summer'?9000:SEASON==='spring'?5000:6000;for(let i=0;i<dens;i++){const t=tips[Math.floor(r()*tips.length)];const a=r()*6.28,rd=r()*22;const x=t[0]+Math.cos(a)*rd,y=t[1]+Math.sin(a)*rd;if(x<2||x>w-2||y<2||y>h-2)continue;g.fillStyle=pal[Math.floor(r()*pal.length)];g.beginPath();g.ellipse(x,y,2.2+r()*1.5,1.4+r()*1,r()*3,0,7);g.fill()}}},true);twigT.wrapS=twigT.wrapT=THREE.ClampToEdgeWrapping;
// ялинова гілка (блакитна/звичайна ялина, як у харківських скверах): провисла гілка з бічними гілочками, густа хвоя різних відтінків, сніг шапками зверху
/* старі ялини (картки з хвоєю) і плакучі (голі дуги) замінені на EZ-Tree, 23.12 — див. 06a */
function plantTrees(TP){const wm=new THREE.MeshLambertMaterial({vertexColors:true}),cm=WINTER?new THREE.MeshLambertMaterial({map:twigT,alphaTest:.03,side:THREE.DoubleSide,transparent:true,depthWrite:false,opacity:.92}):new THREE.MeshLambertMaterial({map:twigT,alphaTest:.35,side:THREE.DoubleSide,transparent:false})/* взимку гілочки напівпрозорі: здалеку голі крони — тонка сіро-бура сітка, крізь яку видно небо, а не суцільні бурі «кулі» (alphaTest на дрібних mip-рівнях заливав крону) */,EZ=ezTrees(cm);
 const groups=[[],[],[],[],[],[],[],[]];TP.forEach((tq)=>{const[x,z]=tq;const h=Math.abs(Math.round(x*13+z*7));const isSpr=!!tq.spr;/* ялини — лише там, де вони є на фото (сад Шевченка); дерева OSM без виду — листяні */  const q0=[x,z,rr()*Math.PI*2,tq.big?1.25+rr()*.55:.78+rr()*.16];q0.tq=tq;/* дерева OSM — середні (висота/крона в OSM не вказані) */if(tq.weep){q0[3]=.9+rr()*.25;groups[7].push(q0);return}if(isSpr&&RP&&roadDist(x,z)<3.4){groups[h%4].push(q0);return}groups[isSpr?4+(h%3):h%4].push(q0)});
 /* стовбур як перешкода — з розміру самого дерева (24.12, запис owl: герой і камера проходили крізь стовбур і гілки великого дерева біля Благовіщенського майдану; раніше квадрат 0,24/0,32 м на будь-яке дерево, а стовбур великого клена — до 0,6 м, ялина — лапки до землі на 2–4 м, плакуче — гілки до землі на ~2 м). Радіус на висоті героя (0–1,9 м): листяні — кора, ялини — 0,7 хвої, плакучі — 0,55 гілок; × масштаб інстансу. Автотест tree_solid. */
 {const bandR=(g,y0,y1)=>{const a=g&&g.attributes.position&&g.attributes.position.array;if(!a)return 0;let m=0;for(let i=0;i<a.length;i+=3){const y=a[i+1];if(y>=y0&&y<=y1)m=Math.max(m,Math.hypot(a[i],a[i+2]))}return m};
  groups.forEach((L,gi)=>{if(!L.length)return;const k=EZK[gi],e=EZ[gi]||[];const br=e[0]&&e[0].geo,lv=e.find(q=>q.geo!==br&&q.lod===0);let r0;if(k.ever)r0=.7*bandR(lv&&lv.geo,.3,1.9);else if(k.weep)r0=.55*bandR(br,0,1.9);else r0=bandR(br,0,1.9)+.04;for(const q of L)q.tq.cr=Math.max(.24,r0*q[3])})}
 const TGP=[];groups.forEach((L,gi)=>{if(!L.length)return;const set=(im)=>{im.userData.tg=gi;(TGP[gi]||(TGP[gi]=[])).push(im);L.forEach((q,i)=>{DM.position.set(q[0],0,q[1]);DM.rotation.set(0,q[2],0);DM.scale.setScalar(q[3]);DM.updateMatrix();im.setMatrixAt(i,DM.matrix)});im.castShadow=true;im.receiveShadow=true;scene.add(im)};
  /* усі види — EZ-Tree (06a): 0–3 листяні (узимку — гілки зі снігом і сітка гілочок), 4–6 ялини (хвоя й узимку, зі снігом), 7 плакучі (23.12) */for(const e of EZ[gi]){const im=new THREE.InstancedMesh(e.geo,e.mat,L.length);set(im);im.castShadow=e.shadow;im.userData.lod=e.lod}});treeImpostors(TGP);/* текстури кори й листя вантажаться після старту — знімки далеких дерев переробляємо, коли вони прийшли */if(EZT.ok<EZT.n)EZT.cb.push(()=>treeImpostors(TGP,true))}
/* далекі дерева (22.12, тормоза: дерева давали половину трикутників кадру, ~0,84 млн з 1,96 далі 150 м). На старті кожен вид дерева (4 голі/листяні, 3 ялини, плакуче)
   «фотографується» збоку в текстуру 256×256 — з гілками, снігом і гілочками/листям, без освітлення (лише власний колір). Далі TIMP_D дерево — одна площина з цим знімком,
   повернута до камери навколо вертикалі (не нахиляється); світло й туман на ній — як у сцені, тінь не кидає (карта тіней сонця покриває лише ~95 м навколо героя). */
const TIMP=[];const TIMP_D=MOB?130:150,TIMP_N=MOB?70:85;/* листяні EZ-Tree: клітинка 120 м з центром ближче TIMP_N — повна деталізація, далі до TIMP_D — середня (06a) */
function treeImpostors(TGP,again){const B=new THREE.Box3();const rt0=R.getRenderTarget(),tm=R.toneMapping,cc=R.getClearColor(new THREE.Color()).clone(),ca=R.getClearAlpha();
 const sc=new THREE.Scene();sc.add(new THREE.AmbientLight(0xffffff,1));const N=new THREE.Vector3(-.6,.35*1.25,.8).normalize();/* нормаль: збоку від сонця й трохи вгору — сонця ~0,27, неба ~0,7, як у середньому на гілках крони */
 TGP.forEach((L,gi)=>{if(!L||!L.length)return;L=L.filter(im=>im.userData.lod!==1);B.makeEmpty();for(const im of L){const g=im.geometry;if(!g.boundingBox)g.computeBoundingBox();B.union(g.boundingBox)}if(B.isEmpty())return;
  const y0=Math.min(0,B.min.y),cx=(B.min.x+B.max.x)/2,cz=(B.min.z+B.max.z)/2,S=Math.max(B.max.x-B.min.x,B.max.z-B.min.z,B.max.y-y0)*1.03;
  const oc=new THREE.OrthographicCamera(-S/2,S/2,S/2,-S/2,.1,S*4);oc.position.set(cx,y0+S/2,cz+S*2);oc.lookAt(cx,y0+S/2,cz);
  /* взимку голі крони — два знімки: гілки зі снігом (непрозорі) і сітка гілочок (напівпрозора, як об'ємні: alphaTest на малих mip-рівнях заливав крону суцільною бурою «кулею») */
  const net=L.filter(im=>im.material.transparent),sol=L.filter(im=>!im.material.transparent);
  const bake=(arr,old)=>{const ms=arr.map(im=>{const m=new THREE.Mesh(im.geometry,im.material);sc.add(m);return m});
   const rt=old||new THREE.WebGLRenderTarget(256,256,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat});
   R.toneMapping=THREE.NoToneMapping;R.setClearColor(0x4a4038,0);R.setRenderTarget(rt);R.clear();R.render(sc,oc);
   let px=null;try{px=new Uint8Array(64*64*4);R.readRenderTargetPixels(rt,96,96,64,64,px)}catch(e){px=null}
   for(const m of ms)sc.remove(m);return{rt,px}};
  const T0=again&&TIMP[gi];const A=bake(sol.length?sol:L,T0&&T0.rt),Bn=sol.length&&net.length?bake(net,T0&&T0.rt2):null;
  /* частка непрозорих пікселів (обидва знімки разом) — для автотесту: порожня текстура = дерева зникли б, суцільна = «куля» */let cov=-1;if(A.px){let k=0;for(let i=3;i<A.px.length;i+=4)if(A.px[i]>80||Bn&&Bn.px&&Bn.px[i]>80)k++;cov=k/(64*64)}
  if(T0){T0.cov=cov;return}/* повторний знімок (текстури прийшли): ті самі цілі й матеріали */
  const g=new THREE.PlaneGeometry(S,S);g.translate(cx,y0+S/2,0);const nn=g.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,N.x,N.y,N.z);
  const bill=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>',`vec4 cW=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float bS=length(instanceMatrix[0].xyz);
   vec3 rW=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);rW.y=0.;rW=length(rW)>1e-4?normalize(rW):vec3(1.,0.,0.);
   vec4 mvPosition=viewMatrix*vec4(cW.xyz+rW*transformed.x*bS+vec3(0.,transformed.y*bS,0.),1.);gl_Position=projectionMatrix*mvPosition;
#ifdef KHW
vKhW=cW.xyz;vKhN=vec3(0.,1.,0.);
#endif
`)};
  const mt=new THREE.MeshLambertMaterial({map:A.rt.texture,alphaTest:Bn?.35:WINTER?.18:.42,side:THREE.DoubleSide});mt.userData.lin=1;mt.onBeforeCompile=bill;mt.customProgramCacheKey=()=>'treeImp';
  let mt2=null;if(Bn){const m0=net[0].material;mt2=new THREE.MeshLambertMaterial({map:Bn.rt.texture,alphaTest:.03,transparent:true,depthWrite:false,opacity:m0.opacity,side:THREE.DoubleSide});mt2.userData.lin=1;mt2.onBeforeCompile=bill;mt2.customProgramCacheKey=()=>'treeImpN'}
  TIMP[gi]={geo:g,mat:mt,mat2:mt2,S,cov,rt:A.rt,rt2:Bn&&Bn.rt}});
 R.setRenderTarget(rt0);R.toneMapping=tm;R.setClearColor(cc,ca)}
// ================= ПАМЯТНИК ШЕВЧЕНКО =================
const BRONZE=0x3a3426,GRAN=0x55565a;
function statue(par,x,y,z,ry,k,pose,f){const g=person({coat:BRONZE,pants:BRONZE,skin:0x46443a,hair:BRONZE,f,scarf:BRONZE,gloves:0x46443a,k});g.userData.st=1;scene.remove(g);par.add(g);g.position.set(x,y,z);g.rotation.y=ry;const u=g.userData;
 if(pose===1){u.arms[0][0].rotation.x=-2.6;u.arms[1][0].rotation.x=-.4}else if(pose===2){u.arms[0][0].rotation.x=-1.2;u.arms[1][0].rotation.x=-1.2;u.arms[0][1].rotation.x=-1}else if(pose===3){u.legs[0][0].rotation.x=-1.4;u.legs[0][1].rotation.x=1.5;u.hips.position.y=.62;u.arms[1][0].rotation.x=-.9}else if(pose===4){u.hips.children[2].rotation.x=.35;u.arms[0][0].rotation.x=.3;u.arms[1][0].rotation.x=.3}else if(pose===5){u.arms[1][0].rotation.z=-2.3;u.arms[0][0].rotation.x=-.6}
 g.traverse(o=>{if(o.isMesh){o.castShadow=true}});return g}
const granT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#3b3c3f';g.fillRect(0,0,w,h);const r=mulberry(12);for(let y=0;y<h;y+=42){const off=(y/42)%2*40;for(let x=-off;x<w;x+=80){g.fillStyle=`hsl(220,4%,${21+r()*7}%)`;g.fillRect(x+1,y+1,78,40)}}for(let i=0;i<6000;i++){g.fillStyle=`rgba(255,255,255,${r()*.07})`;g.fillRect(r()*w,r()*h,1,1)}});granT.repeat.set(1/4,1/4);
function shevchenko(x,z){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=Math.PI/2;scene.add(g);const G=new THREE.MeshLambertMaterial({map:granT}),st=mat(0x7d7f83),st2=mat(0x6a6c70);
 // круглая площадка с радиальной плиткой и клумбой
 /* за фото користувача (вікіпедія, 2020-ті): темна дрібна бруківка, світлі гранітні радіальні смуги й кільце */const pz=canvasTex(1024,1024,(c,w,h)=>{c.fillStyle='#64666a';c.fillRect(0,0,w,h);const r=mulberry(9);for(let y=0;y<h;y+=7)for(let x=(y/7%2)*4;x<w;x+=8){const v=84+r()*28|0;c.fillStyle=`rgb(${v},${v+1},${v+4})`;c.fillRect(x,y,7,6)}c.strokeStyle='#8f9194';c.lineWidth=14;for(let i=0;i<8;i++){const a=i/8*Math.PI*2+Math.PI/8;c.beginPath();c.moveTo(w/2+Math.cos(a)*w*.3,h/2+Math.sin(a)*h*.3);c.lineTo(w/2+Math.cos(a)*w,h/2+Math.sin(a)*w);c.stroke()}c.lineWidth=18;c.beginPath();c.arc(w/2,h/2,.43*w,0,7);c.stroke();c.lineWidth=8;c.beginPath();c.arc(w/2,h/2,.3*w,0,7);c.stroke()});pz.wrapS=pz.wrapT=THREE.ClampToEdgeWrapping;
 const disc=new THREE.Mesh(new THREE.CircleGeometry(30,64),new THREE.MeshLambertMaterial({map:pz,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));disc.rotation.x=-Math.PI/2;disc.position.y=.09;disc.receiveShadow=true;g.add(disc);
 const bed=new THREE.Mesh(new THREE.RingGeometry(15.2,17,64),mat(WINTER?0xeef2f5:0x3d2b20));bed.rotation.x=-Math.PI/2;bed.position.y=.08;g.add(bed);
 mesh(CYL,st2,0,.17,0,14,.34,14,g);mesh(CYL,st,0,.48,0,12.8,.3,12.8,g);mesh(CYL,st2,0,.76,0,11.6,.26,11.6,g);
 const blk=(bx,bz,w,d,h,y0)=>{const o=new THREE.Mesh(BOX,G);o.position.set(bx,(y0||.9)+h/2,bz);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;g.add(o);return(y0||.9)+h};
 blk(0,0,10.6,10.6,.9,.9-.9+.89);// основание
 const top=blk(0,-.6,3.8,3.8,12.6,1.8);mesh(BOX,G,0,top+.25,-.6,4.4,.5,4.4,g);
 // ступенчатые террасы: фигуры поднимаются по ним вокруг колонны
 const T=[[3.2,3.6,3.4,2.6,1.2],[0.9,3.9,3.0,2.8,2.4],[-1.8,3.5,2.8,3.0,3.6],[-3.4,1.2,2.6,3.6,4.8],[-3.4,-2.0,2.6,3.0,6.0],[-1.2,-3.8,3.2,2.4,7.2],[3.4,-.8,2.6,3.4,1.0],[3.3,-3.4,2.4,2.4,2.0]];
 const tops=T.map(([tx,tz,w,d,h])=>[tx,tz,blk(tx,tz,w,d,h,1.8)]);
 // группы фигур (бронза): по 2 на террасе
 const poses=[[2,0],[1,5],[0,4],[2,1],[0,3],[5,0],[4,3],[1,0]];tops.forEach(([tx,tz,ty],i)=>{const[p1,p2]=poses[i];const face=Math.atan2(tx,tz)+(i<6?-.6:.4);
  statue(g,tx-.5,ty,tz+.2,face,1.95,p1,i%3===2);statue(g,tx+.55,ty,tz-.3,face+.2,1.9,p2,i%2===1);if(i===0||i===3){const r2=mesh(CYL6,mat(BRONZE),tx-.9,ty+2.2,tz+.5,.05,2.2,.05,g);r2.rotation.z=.4}});
 // бронзовое знамя за группой
 {const fl=new THREE.Group();fl.position.set(-2.6,6.2,1.4);fl.rotation.y=.5;g.add(fl);mesh(CYL6,mat(BRONZE),0,3.2,0,.07,6.4,.07,fl);for(let i=0;i<7;i++){const seg=mesh(BOX,mat(BRONZE),-.35-i*.42,4.6+Math.sin(i*.9)*.25-i*.18,Math.sin(i*1.3)*.35,.45,2.6-i*.12,.1,fl);seg.rotation.y=Math.cos(i)*.35}}
 // Шевченко: накинутое пальто, руки сложены, голова склонена
 const t=statue(g,0,top+.5,-.6,0,3.5,0,false);const u=t.userData;u.arms[0][0].rotation.x=-.45;u.arms[1][0].rotation.x=-.45;u.arms[0][1].rotation.x=-1.3;u.arms[1][1].rotation.x=-1.3;u.arms[0][0].rotation.z=.15;u.arms[1][0].rotation.z=-.15;
 const head=u.hips.children[2].children.find(c=>c.isGroup&&c.position.y>.8);if(head){head.rotation.x=.3;mesh(BOX,mat(BRONZE),0,-.045,.12,.09,.025,.02,head)}
 mesh(CYLT,mat(BRONZE),0,top+.5+1.75,-.6,1.05,2.6,.8,g);mesh(BOX,mat(BRONZE),0,top+.5+3.05,-.6,1.4,.28,.7,g)}
// ================= ОСТАНОВКА =================
/* сітка 32 м для carEdge: відрізок лежить у клітинках, які накриває його рамка ±31 м, тож у клітинці точки є всі відрізки, що проходять перевірку ±30 м; результат той самий, що й перебір усіх доріг, але в десятки разів швидше (найдовше місце будування міста) */let CEG=null;function carEdge(x,z){const S=32;if(!CEG||CEG.r!==D.roads||CEG.n!==D.roads.length){const m=new Map();for(const r of D.roads){if(r.t==='service')continue;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],c=r.p[i];const i0=Math.floor((Math.min(a[0],c[0])-31)/S),i1=Math.floor((Math.max(a[0],c[0])+31)/S),j0=Math.floor((Math.min(a[1],c[1])-31)/S),j1=Math.floor((Math.max(a[1],c[1])+31)/S);for(let gi=i0;gi<=i1;gi++)for(let gj=j0;gj<=j1;gj++){const k=gi*65536+gj;let L=m.get(k);if(!L)m.set(k,L=[]);L.push(r,a,c)}}}CEG={r:D.roads,n:D.roads.length,m}}let bd=1e9;const L=CEG.m.get(Math.floor(x/S)*65536+Math.floor(z/S));if(L)for(let q=0;q<L.length;q+=3){const r=L[q],a=L[q+1],c=L[q+2];if(Math.min(a[0],c[0])>x+30||Math.max(a[0],c[0])<x-30||Math.min(a[1],c[1])>z+30||Math.max(a[1],c[1])<z-30)continue;const[d]=segD(x,z,a[0],a[1],c[0],c[1]);bd=Math.min(bd,d-(r.w||7)/2)}return bd}
/* те саме без однієї дороги (своєї): чи лежить точка на чужій проїжджій частині — для бордюру, що сходиться з іншою дорогою під гострим кутом */function carEdgeO(x,z,skip){carEdge(x,z);let bd=1e9;const L=CEG.m.get(Math.floor(x/32)*65536+Math.floor(z/32));if(L)for(let q=0;q<L.length;q+=3){const r=L[q];if(r===skip)continue;const a=L[q+1],c=L[q+2];if(Math.min(a[0],c[0])>x+30||Math.max(a[0],c[0])<x-30||Math.min(a[1],c[1])>z+30||Math.max(a[1],c[1])<z-30)continue;const[d]=segD(x,z,a[0],a[1],c[0],c[1]);bd=Math.min(bd,d-(r.w||7)/2)}return bd}
// гранітна підпірна стінка скверу «Дзеркальний струмінь» уздовж Сумської, входи сходами між гранітними тумбами (за фото користувача)
function sqWall(){if(!SQ)return;const SL=[];for(const r of D.roads)if(r.n==='Сумська вулиця'&&r.p.some(([x,z])=>x>320&&x<390&&z>420&&z<640))for(let i=1;i<r.p.length;i++)SL.push([r.p[i-1],r.p[i]]);
 const P=[],pos=[],ix=[],pr=[],ir=[],pk=[],ik=[];
 const box=(A,I,c,ar,ai)=>{/* c: 8 кутів [x,y,z]: 0-3 низ, 4-7 верх */const b=ar.length/3;for(const q of c)ar.push(q[0],q[1],q[2]);for(const f of[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])ai.push(b+f[0],b+f[2],b+f[1],b+f[0],b+f[3],b+f[2])};
 const quad=(a,b,c,d,ar,ai)=>{const k=ar.length/3;for(const q of[a,b,c,d])ar.push(q[0],q[1],q[2]);ai.push(k,k+2,k+1,k,k+3,k+2)};
 for(const[a,c]of SL){const L=Math.hypot(c[0]-a[0],c[1]-a[1]),dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L;let nx=-dz,nz=dx;{const t=SQ.off(a[0]+nx*9,a[1]+nz*9)[0];if(t<0){nx=-nx;nz=-nz}}
  for(let t=0;t<=L;t+=1)P.push([a[0]+dx*t,a[1]+dz*t,nx,nz])}
 P.sort((p,q)=>p[1]-q[1]);const W=SQ.WO,at=(p,o)=>[p[0]+p[2]*o,p[1]+p[3]*o];
 /* фонарі вздовж скверу (на фото Street View 2015 від користувача; в OSM тут не відмічені): біля бордюру, один — просто перед сходами, крок як у фонарів OSM на Сумській (~19 м) */
 SQ.lamps=[];{const g0=SQ.GAP[0];for(let k=-3;k<=3;k++){const zt=(g0?g0[1]:527)+k*19;if(zt<SQ.Z0-2||zt>SQ.Z1+2)continue;let p=P[0],bd=1e9;for(const q of P){const d=Math.abs(q[1]+q[3]*7.6-zt);if(d<bd){bd=d;p=q}}SQ.lamps.push({x:p[0]+p[2]*7.6,z:p[1]+p[3]*7.6,t:'lamp',ra:Math.atan2(-p[2],-p[3]),sum:1})}}
 const gapAt=(x,z)=>SQ.GAP.some(g=>Math.hypot(g[0]-x,g[1]-z)<2.3);
 for(let i=1;i<P.length;i++){const p=P[i-1],q=P[i];const[ax,az]=at(p,W),[bx,bz]=at(q,W);if(az<SQ.Z0||bz>SQ.Z1)continue;
  const sa=TH(...at(p,W-1.5)),sb=TH(...at(q,W-1.5)),ta=TH(...at(p,W+1.5)),tb=TH(...at(q,W+1.5));
  // тротуар до стінки (поверх смуги тротуару дороги) і червона смуга з клінкеру біля бордюру та біля стінки
  {const o1=9.6,o2=W;const c=[at(p,o1),at(q,o1),at(q,o2),at(p,o2)];quad([c[0][0],sa+.052,c[0][1]],[c[1][0],sb+.052,c[1][1]],[c[2][0],sb+.052,c[2][1]],[c[3][0],sa+.052,c[3][1]],pk,ik)}
  for(const[o1,o2]of[[7,7.45],[W-.45,W]]){const c=[at(p,o1),at(q,o1),at(q,o2),at(p,o2)];quad([c[0][0],sa+.058,c[0][1]],[c[1][0],sb+.058,c[1][1]],[c[2][0],sb+.058,c[2][1]],[c[3][0],sa+.058,c[3][1]],pr,ir)}
  if(gapAt((ax+bx)/2,(az+bz)/2))continue;
  const ya=Math.max(ta+.12,sa+.9),yb=Math.max(tb+.12,sb+.9);const o1=W,o2=W+.55;const c=[at(p,o1),at(q,o1),at(q,o2),at(p,o2)];
  box(0,0,[[c[0][0],sa-.15,c[0][1]],[c[1][0],sb-.15,c[1][1]],[c[2][0],sb-.15,c[2][1]],[c[3][0],sa-.15,c[3][1]],[c[0][0],ya,c[0][1]],[c[1][0],yb,c[1][1]],[c[2][0],yb,c[2][1]],[c[3][0],ya,c[3][1]]],pos,ix);
  addPoly(c,3,'wall')}
 // входи: тумби обабіч і сходи
 for(const g of SQ.GAP){let p=P[0],bd=1e9;for(const q of P){const d=Math.hypot(q[0]+q[2]*W-g[0],q[1]+q[3]*W-g[1]);if(d<bd){bd=d;p=q}}const dx=p[3],dz=-p[2];/* уздовж стінки */const nx=p[2],nz=p[3];
  const side=TH(g[0]-nx*1.5,g[1]-nz*1.5),ter=TH(g[0]+nx*(SQ.ND*SQ.SD+1),g[1]+nz*(SQ.ND*SQ.SD+1));
  const B=(cx,cz,u0,u1,v0,v1,y0,y1)=>{const k=(u,v)=>[cx+dx*u+nx*v,cz+dz*u+nz*v];const c=[k(u0,v0),k(u1,v0),k(u1,v1),k(u0,v1)];box(0,0,[...c.map(([x,z])=>[x,y0,z]),...c.map(([x,z])=>[x,y1,z])],pos,ix);return c};
  for(const sg of[-1,1]){const c=B(g[0],g[1],sg*2.3-.55,sg*2.3+.55,-.1,1.1,side-.15,Math.max(ter,side+.9)+.35);addPoly(c,3,'wall')}
  for(let k=0;k<SQ.ND;k++)B(g[0],g[1],-1.75,1.75,k*SQ.SD,(k+1)*SQ.SD+.02,side-.15,side+(ter-side)*(k+1)/SQ.ND)}
 const mk=(ps,ii,m)=>{if(!ii.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(ps.filter((v,i)=>i%3!==1).map(v=>v/4),2));g.setIndex(ii);g.computeVertexNormals();const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;o.userData.dr=1;scene.add(o)};
 const GR=new THREE.MeshLambertMaterial({color:0xa3a5a3});if(ix.length){let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g=g.toNonIndexed();g.computeVertexNormals();const o=new THREE.Mesh(g,GR);o.castShadow=o.receiveShadow=true;o.userData.dr=1;scene.add(o)}
 mk(pk,ik,new THREE.MeshLambertMaterial({map:paveT,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}));
 mk(pr,ir,new THREE.MeshLambertMaterial({color:WINTER?0xb9a3a0:0x9a6a62,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}))}
// фонарі Сумської за фото (Street View, від користувача): сіра опора ~10 м, низька квадратна база, нижня частина-колона з рельєфним поясом, угорі два вигнуті кронштейни в протилежні боки з плоскими світильниками
function sumLamps(L,HM){if(!L.length)return;const M=pbrMat(0x8b9196,{metalness:.55,roughness:.5});
 const G={base:new THREE.BoxGeometry(.6,.28,.6),col:new THREE.CylinderGeometry(.15,.18,1.7,12),band:new THREE.CylinderGeometry(.2,.2,.38,12),ring:new THREE.CylinderGeometry(.19,.19,.08,12),pole:new THREE.CylinderGeometry(.075,.11,7.7,10),head:new THREE.BoxGeometry(.62,.13,.26)};
 const arm=(len,rise,drop)=>new THREE.TubeGeometry(new THREE.CubicBezierCurve3(new THREE.Vector3(0,0,0),new THREE.Vector3(0,rise,0),new THREE.Vector3(len*.55,rise+.25,0),new THREE.Vector3(len,rise-drop,0)),16,.045,6,false);
 const A1=arm(2.0,1.3,.35),A2=arm(1.5,.9,.3);
 for(const p of L){const g=new THREE.Group();g.position.set(p.x,0,p.z);g.rotation.y=(p.ra??0)-Math.PI/2;scene.add(g);
  const m=(geo,y,mt)=>{const o=new THREE.Mesh(geo,mt||M);o.position.y=y;o.castShadow=true;g.add(o);return o};
  m(G.base,.14);m(G.col,.28+.85);m(G.band,1.25);m(G.ring,2.02);m(G.pole,2.06+3.85);
  const a1=new THREE.Mesh(A1,M);a1.position.y=9.0;g.add(a1);const h1=m(G.head,9.0+1.3-.35-.06,HM);h1.position.x=2.0;
  const a2=new THREE.Mesh(A2,M);a2.position.y=8.7;a2.rotation.y=Math.PI;g.add(a2);const h2=m(G.head,8.7+.9-.3-.06,HM);h2.position.x=-1.5}}
function busStop(p,at){/* навіс зупинки, намальований в OSM будівлею (04-build, window.__shelB): павільйони стають на його контур уздовж довшої сторони, відкритим боком до точки зупинки (там посадка) — замість «будки вентиляції» поруч (owl 28.12) */if(!at&&window.__shelB){const f=__shelB.find(o=>!o.used&&o.st===p);if(f){f.used=1;const P=f.p;let bi=0,bl=0;for(let i=0;i<P.length;i++){const q=P[(i+1)%P.length],l=Math.hypot(q[0]-P[i][0],q[1]-P[i][1]);if(l>bl){bl=l;bi=i}}const q1=P[bi],q2=P[(bi+1)%P.length];let ux=(q2[0]-q1[0])/bl,uz=(q2[1]-q1[1])/bl,vx=-uz,vz=ux;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const q of P){const u=(q[0]-f.cx)*ux+(q[1]-f.cz)*uz,v=(q[0]-f.cx)*vx+(q[1]-f.cz)*vz;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}const cx=f.cx+ux*(u0+u1)/2+vx*(v0+v1)/2,cz=f.cz+uz*(u0+u1)/2+vz*(v0+v1)/2,Lu=u1-u0;
  /* n — від відкритого боку до задньої скляної стінки: відкритий бік до точки зупинки, а якщо точка посередині — до ближчої проїжджої частини */let pr=(p.x-cx)*vx+(p.z-cz)*vz;if(Math.abs(pr)<.3)pr=carEdge(cx+vx*2,cz+vz*2)<carEdge(cx-vx*2,cz-vz*2)?1:-1;const nx=pr>0?-vx:vx,nz=pr>0?-vz:vz;const k=Math.max(1,Math.round(Lu/4.6));for(let i=0;i<k;i++){const t=(i-(k-1)/2)*Math.min(4.6,Lu/k);busStop(p,[cx+ux*t,cz+uz*t,nx,nz,i>0])}window.__shelUsed=(window.__shelUsed||0)+1;return}}
 let best=null,bd=1e9;for(const r of D.roads){if(r.t==='service')continue;for(let i=1;i<r.p.length;i++){const[d]=segD(p.x,p.z,r.p[i-1][0],r.p[i-1][1],r.p[i][0],r.p[i][1]);if(d>16)continue;const L=Math.hypot(r.p[i][0]-r.p[i-1][0],r.p[i][1]-r.p[i-1][1]);const sc=d-.2*Math.min(L,40);/* павільйон — уздовж головної дороги, а не короткого з'їзду на перехресті */if(sc<bd){bd=sc;best=[r,i]}}}
 let a=0,nx=0,nz=1;if(best){const[r,i]=best;const ax=r.p[i][0]-r.p[i-1][0],az=r.p[i][1]-r.p[i-1][1],L=Math.hypot(ax,az)||1;a=Math.atan2(ax,az);nx=-az/L;nz=ax/L;const[,px,pz]=segD(p.x,p.z,r.p[i-1][0],r.p[i-1][1],r.p[i][0],r.p[i][1]);if((p.x-px)*nx+(p.z-pz)*nz<0){nx=-nx;nz=-nz}}
 // павильон — на тротуаре за бордюром: от оси дороги на полширины проезжей части + 1,7 м (точка OSM часто стоит прямо на оси)
 let x,z;if(at){x=at[0];z=at[1];nx=at[2];nz=at[3]}else{let cx=p.x,cz=p.z,off=0,hw=3;if(best){const[r,i]=best;const[,px,pz]=segD(p.x,p.z,r.p[i-1][0],r.p[i-1][1],r.p[i][0],r.p[i][1]);cx=px;cz=pz;off=(p.x-px)*nx+(p.z-pz)*nz;hw=(r.w||7)/2}
  const sides=Math.abs(off)>.4?[1,-1]:[1,-1];let ok=null;/* павільйон — лише на тротуарі: поза смугою дороги й поза площею-проїжджою частиною (майдан Свободи); якщо край площі далі — відсуваємо до 14 м */const fits=(tx,tz)=>!blocked(tx,tz,1.6)&&carEdge(tx,tz)>1.1&&!inCWAll(tx,tz)&&!inCWAll(tx+nx*1,tz+nz*1)&&!inCWAll(tx-nx*1,tz-nz*1);for(const sd of sides){for(const extra of[1.7,1.3,2.2,3,4,5,6,8,10,12,14]){const tx=cx+nx*sd*(hw+extra),tz=cz+nz*sd*(hw+extra);if(fits(tx,tz)){ok=[tx,tz,sd];break}}if(ok)break}
  if(!ok)return;x=ok[0];z=ok[1];if(ok[2]<0){nx=-nx;nz=-nz}}const g=new THREE.Group();g.position.set(x,0,z);(window.__stopPos=window.__stopPos||[]).push([x,z,p.n||'']);g.rotation.y=Math.atan2(-nx,-nz);scene.add(g);
 /* типовий харківський павільйон (фото dumka.media від користувача 16.12): сірий металевий каркас, скло, з торця — лайтбокс у сірій рамі, лавка з темних дощок */const fr=mat(0x6c757d);if(p.sh==='no'){/* OSM shelter=no — лише стовпчик зі знаком, без павільйону */mesh(CYL8,fr,0,1.6,0,.05,3.2,.05,g);const s0=sign(p.n?p.n:'Зупинка','0','0','0',0,'#1f5fbf','#fff',1.6,false);g.add(s0);s0.position.set(0,3.1,0);return}const gl=new THREE.MeshLambertMaterial({color:0xa9c6d6,transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide});
 for(const sx of[-2,2])for(const sz of[-.8,.8])mesh(BOX,fr,sx,1.25,sz,.09,2.5,.09,g);mesh(BOX,mat(0x5a646d),0,2.6,0,4.5,.14,2,g);mesh(BOX,fr,0,2.5,-.8,4.1,.08,.08,g);
 mesh(BOX,gl,0,1.3,-.8,3.9,2.2,.04,g,true);for(const sx of[-2,2])mesh(BOX,gl,sx,1.3,0,.04,2.2,1.5,g,true);mesh(BOX,fr,0,.25,-.8,4,.08,.08,g);
 mesh(BOX,mat(0x5a3326),0,.5,-.45,3,.08,.42,g);mesh(BOX,fr,0,.9,-.72,3,.06,.06,g);mesh(BOX,fr,-1.2,.25,-.45,.08,.5,.08,g);mesh(BOX,fr,1.2,.25,-.45,.08,.5,.08,g);
 if(WINTER)mesh(BOX,mat(0xeef2f5),0,2.7,0,4.4,.06,1.9,g);/* лайтбокс з торця */mesh(BOX,fr,-2.25,1.15,0,.22,2.1,1.35,g);for(const sx of[-2.37,-2.13])mesh(BOX,new THREE.MeshLambertMaterial({color:0xf4f6f8,emissive:0xdfe6ee,emissiveIntensity:.55}),sx,1.15,0,.02,1.8,1.12,g,true);if(!(at&&at[4])){mesh(CYL8,fr,2.6,1.6,1,.05,3.2,.05,g);const s=sign(p.n?p.n:'Зупинка','0','0','0',0,'#1f5fbf','#fff',1.6,false);g.add(s);s.position.set(2.6,3.1,1)}
 const ca=Math.cos(g.rotation.y),sa=Math.sin(g.rotation.y);const c=[[-2.1,-.9],[2.1,-.9],[2.1,-.6],[-2.1,-.6]].map(([u,v])=>[x+u*ca+v*sa,z-u*sa+v*ca]);addPoly(c,3,'stop');for(const sx of[-2,2]){const c2=[[sx-.1,-.9],[sx+.1,-.9],[sx+.1,.8],[sx-.1,.8]].map(([u,v])=>[x+u*ca+v*sa,z-u*sa+v*ca]);addPoly(c2,3,'stop')}}

// ================= ДЕТАЛИ ГОРОДА =================
let RP=null,DOORL=[];const PARKED=[];window.__PARKED=PARKED;
function buildRoadPts(){const G=new Map();for(const r of D.roads.concat(D.paths)){const w=r.w||2;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const n=Math.max(1,Math.ceil(L/6));for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;const key=gk(Math.floor(x/20),Math.floor(z/20));if(!G.has(key))G.set(key,[]);G.get(key).push([x,z,w,r.rk??(r.rk=({primary:5,primary_link:4,secondary:4,secondary_link:3,tertiary:3,tertiary_link:2,residential:2,unclassified:2,living_street:1,service:1})[r.t]??0)])}}}return G}
/* найважливіша вулиця поруч (ранг): 5 — головна, 0 — доріжка */function roadRankNear(x,z,md){let best=-1;const i0=Math.floor(x/20),j0=Math.floor(z/20);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const c=RP.get(gk(i0+i,j0+j));if(c)for(const q of c)if(q[3]>best&&Math.hypot(q[0]-x,q[1]-z)<md+q[2]/2)best=q[3]}return best}
/* точка з OSM трохи заходить на проїжджу частину (неточна ширина дороги) — зсуваємо на тротуар, 0,4 м від краю */
function offRoad(p){let d=roadDist(p.x,p.z);if(d>=.3)return p;let x=p.x,z=p.z;for(let it=0;it<8&&d<.3;it++){const e=.5,gx=roadDist(x+e,z)-roadDist(x-e,z),gz=roadDist(x,z+e)-roadDist(x,z-e),L=Math.hypot(gx,gz)||1;const s=Math.min(3,.4-d);x+=gx/L*s;z+=gz/L*s;d=roadDist(x,z)}return d>=.2&&!blocked(x,z,.3)?Object.assign({},p,{x,z}):p}
/* висота тротуару: плитка лежить на 21,5 см над рельєфом — люди стоять на ній, а не по щиколотку в ній */
const WALKG=new Map(),WCS=10;function walkIndex(lines){for(const[p,w]of lines)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];const x1=Math.floor((Math.min(a[0],b[0])-w)/WCS),x2=Math.floor((Math.max(a[0],b[0])+w)/WCS),z1=Math.floor((Math.min(a[1],b[1])-w)/WCS),z2=Math.floor((Math.max(a[1],b[1])+w)/WCS);for(let x=x1;x<=x2;x++)for(let z=z1;z<=z2;z++){const k=gk(x,z);let c=WALKG.get(k);if(!c)WALKG.set(k,c=[]);c.push([a[0],a[1],b[0],b[1],w/2])}}}
window.__walkH=(x,z)=>walkH(x,z);function walkH(x,z){const c=WALKG.get(gk(Math.floor(x/WCS),Math.floor(z/WCS)));if(!c)return 0;for(const q of c)if(segD(x,z,q[0],q[1],q[2],q[3])[0]<q[4])return .215;return 0}
function roadDist(x,z){let bd=1e9;const i0=Math.floor(x/20),j0=Math.floor(z/20);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const c=RP.get(gk(i0+i,j0+j));if(c)for(const[px,pz,w]of c){const d=Math.hypot(px-x,pz-z)-w/2;if(d<bd)bd=d}}return bd}
function offsetLine(p,off){return p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)];const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;return[q[0]-dz/L*off,q[1]+dx/L*off]})}
/* дах-«намет»: верхній контур — підрізаний до центру, скати від стін до нього. Для Г/П-подібних будинків центр поза контуром — скати лягали через двір і вулицю
   (owl 26.12, Сумська: темна площина над вулицею). Тепер верхній контур перевіряємо: має лежати всередині будинку; якщо ні — відступ від стін на d, а як і він не влазить — без скатного даху */
function roofInside(p,t){if(t.length!==p.length)return false;const A=q=>q.reduce((s2,a,i)=>{const b=q[(i+1)%q.length];return s2+a[0]*b[1]-b[0]*a[1]},0);if(A(p)*A(t)<=0||Math.abs(A(t))<Math.abs(A(p))*.02)return false;
 for(let i=0;i<p.length;i++){const j=(i+1)%p.length;const pts=[t[i],[(t[i][0]+t[j][0])/2,(t[i][1]+t[j][1])/2],[(p[i][0]*.5+t[i][0]*.5),(p[i][1]*.5+t[i][1]*.5)],[(p[i][0]+p[j][0]+t[i][0]+t[j][0])/4,(p[i][1]+p[j][1]+t[i][1]+t[j][1])/4]];for(const q of pts)if(!pip(q[0],q[1],p))return false}
 for(let i=0;i<t.length;i++){const a=t[i],b=t[(i+1)%t.length];for(let k=i+2;k<t.length;k++){if(i===0&&k===t.length-1)continue;const c=t[k],d=t[(k+1)%t.length];const o=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]);if(o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0)return false}}return true}
function roofInset(p,d){const n=p.length,A=p.reduce((s2,a,i)=>{const b=p[(i+1)%n];return s2+a[0]*b[1]-b[0]*a[1]},0),sg=A>0?1:-1;return p.map((q,i)=>{const a=p[(i-1+n)%n],b=p[(i+1)%n];let ux=q[0]-a[0],uz=q[1]-a[1],L1=Math.hypot(ux,uz)||1,vx=b[0]-q[0],vz=b[1]-q[1],L2=Math.hypot(vx,vz)||1;ux/=L1;uz/=L1;vx/=L2;vz/=L2;
 const n1=[-uz*sg,ux*sg],n2=[-vz*sg,vx*sg];let mx=n1[0]+n2[0],mz=n1[1]+n2[1];const mL=Math.hypot(mx,mz)||1;mx/=mL;mz/=mL;const c=mx*n1[0]+mz*n1[1];const k=d/Math.max(c,.34);return[q[0]+mx*k,q[1]+mz*k]})}
function hipRoof(p,h,rh,cx,cz,R,col){let t=p.map(q=>[cx+(q[0]-cx)*.42,cz+(q[1]-cz)*.42]);window.__ROOFN=(window.__ROOFN||0)+1;
 if(!roofInside(p,t)){let ok=false;for(const d of[rh*.9,rh*.6,rh*.35]){const t2=roofInset(p,d);if(roofInside(p,t2)){t=t2;rh=Math.min(rh,d*.95);ok=true;break}}window.__ROOFFIX=(window.__ROOFFIX||0)+1;if(!ok){window.__ROOFSKIP=(window.__ROOFSKIP||0)+1;return}}
 const P_=(x,y,z)=>{R.pos.push(x,y,z);R.col.push(lv(col.r),lv(col.g),lv(col.b))};
 for(let i=0;i<p.length;i++){const j=(i+1)%p.length;const a=p[i],b=p[j],ta=t[i],tb=t[j];const ox=(a[0]-cx)*.03,oz=(a[1]-cz)*.03,ox2=(b[0]-cx)*.03,oz2=(b[1]-cz)*.03;
  P_(a[0]+ox,h,a[1]+oz);P_(b[0]+ox2,h,b[1]+oz2);P_(tb[0],h+rh,tb[1]);P_(a[0]+ox,h,a[1]+oz);P_(tb[0],h+rh,tb[1]);P_(ta[0],h+rh,ta[1])}
 try{const tri=THREE.ShapeUtils.triangulateShape(t.map(q=>new THREE.Vector2(q[0],q[1])),[]);for(const f of tri)for(const k of f)P_(t[k][0],h+rh,t[k][1])}catch(e){}}
function doorSpot(p,cx,cz){let best=null,bd=1e9;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<4)continue;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;let nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;if(pip(mx+nx*.5,mz+nz*.5,p)){nx=-nx;nz=-nz}const d=roadDist(mx+nx*3,mz+nz*3);if(d<bd){bd=d;best={x:mx+nx*.07,z:mz+nz*.07,a:Math.atan2(nx,nz),nx,nz}}}return bd<40?best:null}
const DM=new THREE.Object3D();
function inst(geo,m,list,fn){const im=new THREE.InstancedMesh(geo,m,Math.max(1,list.length));list.forEach((q,i)=>{DM.rotation.set(0,0,0,'XYZ');DM.position.set(0,0,0);DM.scale.set(1,1,1);fn(q,DM,i);DM.updateMatrix();im.setMatrixAt(i,DM.matrix)});if(!list.length)im.count=0;im.castShadow=im.receiveShadow=true;scene.add(im);return im}
function placeDoors(list){DOORL=list;window.__DOORL=list;inst(BOX,mat(0x4a3426),list,(d,o)=>{o.rotation.y=d.a;o.position.set(d.x,1.2+(d.yb!=null&&HG?d.yb-TH(d.x,d.z):0),d.z);o.scale.set(1.5,2.4,.12)});
 inst(BOX,mat(0x55606a),list.filter(d=>!d.kit),(d,o)=>{o.rotation.y=d.a;o.position.set(d.x+d.nx*.6,2.75,d.z+d.nz*.6);o.scale.set(2.3,.1,1.2)});
 /* звичайні класичні будинки: портал входу з набору Quaternius (CC0) — пілястри, карнизик, бічні вітражі й фрамуга; замість козирка */{const KD=list.filter(d=>d.kit);if(KD.length){const kg=a=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();return g};
  const put=(d,o)=>{const g=d.yb!=null&&HG?d.yb-TH(d.x,d.z):0;o.rotation.y=d.a;o.position.set(d.x-d.nx*.07,Math.min(0,g),d.z-d.nz*.07);if(g>0)o.scale.y=(3+g)/3};/* дім вище землі біля входу — пілястри доходять до тротуару */inst(kg(KIT.d),mat(0xe4ddd0),KD,put);inst(kg(KIT.g),mat(0x2f3a42),KD,put);window.__kitDoors=KD}}inst(BOX,mat(0x8a8f94),list,(d,o)=>{o.rotation.y=d.a;o.position.set(d.x+d.nx*.7,.12,d.z+d.nz*.7);o.scale.set(2.3,.24,1.4)})}
let PK=null;
/* кондиціонери на фасадах житлових будинків (образцы owl: «харківські дрібниці»): білі блоки під вікнами з 2-го поверху, на одній-двох стінах будинку.
   Один інстанс-меш на все місто (1 виклик відмальовки), видно лише в радіусі ~170 м (телефон 110 м) і лише там, де квартал уже збудовано (потокове завантаження) */
function acUnits(){if(LITE)return;const L=[];const fh0=3.2;
 for(const b of D.b){if(b.part||b.n||!b.p||b.p.length<4||b.h<7||b.h>48)continue;const p=b.p;let h0=0;{const c=p[0];h0=Math.imul((c[0]*73|0)^(c[1]*131|0),2654435761)>>>0}if(h0%100>=55)continue;
  const base=THmin(p),nf=Math.max(2,Math.round(b.h/fh0)),fh=b.h/nf;const E=[];
  for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],Lg=Math.hypot(C[0]-A[0],C[1]-A[1]);if(Lg<7)continue;let nx=(C[1]-A[1])/Lg,nz=-(C[0]-A[0])/Lg;const mx=(A[0]+C[0])/2,mz=(A[1]+C[1])/2;if(pip(mx+nx*1.2,mz+nz*1.2,p)){nx=-nx;nz=-nz}E.push([A,C,Lg,nx,nz,i])}
  E.sort((a,c)=>c[2]-a[2]);let r=h0;const R_=()=>{r=Math.imul(r^r>>>15,2246822507)>>>0;r^=r>>>13;return(r>>>0)/4294967296};
  /* поверхи рахуються від першого поверху САМЕ цього фасаду: на ребрі з вищою вулицею він піднятий до тротуару (04-build edgeGF, власник 22.12) */
  const gfL=i=>{const g=p._gf;if(g){const d=g.dy&&g.dy[i]||0;return g.G+d}return base};
  for(const[A,C,Lg,nx,nz,ei]of E.slice(0,2)){const b0=gfL(ei);const n=Math.min(9,1+Math.floor(R_()*Lg/7*Math.min(nf-1,6)/3));for(let k=0;k<n;k++){const f=2+Math.floor(R_()*(nf-2));if(f>=nf)continue;const t=.08+R_()*.84;const x=A[0]+(C[0]-A[0])*t+nx*.26,z=A[1]+(C[1]-A[1])*t+nz*.26;const yy=b0+f*fh+.45;if(yy>(HG?baseH(p):base)+b.h-.8)continue;/* не вище даху (дах — від основи будинку baseH, а не від найнижчої точки ґрунту) */
   if(L.slice(-12).some(q=>Math.abs(q[0]-x)<1&&Math.abs(q[2]-z)<1&&Math.abs(q[1]-yy)<.8))continue;L.push([x,yy,z,Math.atan2(nx,nz),R_()<.25?.85:1])}}}
 if(!L.length)return;
 const tx=canvasTex(64,32,(g,w,h)=>{g.fillStyle='#e9e7e1';g.fillRect(0,0,w,h);/* права половина — лице: решітка вентилятора і жалюзі */g.fillStyle='#d9d6cf';g.fillRect(32,0,32,32);g.fillStyle='#9a9892';g.beginPath();g.arc(43,16,10,0,7);g.fill();g.strokeStyle='#e9e7e1';g.lineWidth=1.2;for(let rr=3;rr<10;rr+=2.4){g.beginPath();g.arc(43,16,rr,0,7);g.stroke()}for(let y=4;y<28;y+=3){g.fillStyle='#bcb9b2';g.fillRect(56,y,6,1.4)}g.fillStyle='rgba(60,50,40,.35)';g.fillRect(32,27,32,5);g.fillRect(0,27,32,5)});
 const geo=new THREE.BoxGeometry(.82,.56,.42);const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++){const face=Math.floor(i/4);if(face===4)uv.setX(i,.5+uv.getX(i)*.5);else uv.setX(i,.05+uv.getX(i)*.4)}
 const ML=new THREE.MeshLambertMaterial({map:tx});const MAX=MOB?500:1400,im=new THREE.InstancedMesh(geo,ML,MAX);im.count=0;im.frustumCulled=false;im.userData.dr=1;im.receiveShadow=true;im.name='кондиціонери';scene.add(im);
 const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),V=new THREE.Vector3(),SC=new THREE.Vector3();const RAD=MOB?110:170;let lx=1e9,lz=1e9,lt=0;
 const MS=L.map(q=>{Q.setFromAxisAngle(Y,q[3]);V.set(q[0],q[1],q[2]);SC.set(q[4],q[4],q[4]);return new THREE.Matrix4().compose(V,Q,SC)});const TK=L.map(q=>Math.floor(q[0]/200)+','+Math.floor(q[2]/200));
 const tick=force=>{const px=window.__fc?__fc[0]:P.position.x,pz=window.__fc?__fc[2]:P.position.z;const now=performance.now();if(!force&&Math.hypot(px-lx,pz-lz)<20&&now-lt<1500)return;lx=px;lz=pz;lt=now;let n=0;
  for(let i=0;i<L.length&&n<MAX;i++){const q=L[i];if(Math.abs(q[0]-px)>RAD||Math.abs(q[2]-pz)>RAD)continue;if(typeof TLQ!=='undefined'&&TLQ.size){const t=TLQ.get(TK[i]);if(t&&!t.objs)continue}im.setMatrixAt(n++,MS[i])}im.count=n;im.instanceMatrix.needsUpdate=true};
 window.__ac={n:L.length,tick,im,L};setInterval(()=>{try{if(P)tick()}catch(e){}},500)}
/* газон між бордюром і окремо намальованим тротуаром (OSM sidewalk=separate): у житті там суцільна плитка — широкий тротуар
   (owl 23.12 про дугу майдану Свободи біля «Держпрому»: «Тут не газон должен быть… Просто широкий тротуар»; 22.12 біля віяла: «тут плитка а не газон»).
   Від бордюру назовні шукаємо першу перешкоду до 15 м: доріжка OSM / тротуар / площа (бруківка, плитка, парковка) — заповнюємо плиткою до неї;
   газон, сквер, ліс, вода, будинок, інша проїжджа частина або нічого — лишаємо як є (там газон намальований в OSM або це не тротуар) */
function vergeFill(Q){if(!Q.length)return[];const C=25,AG=new Map(),PG=new Map(),put=(G,x0,x1,z0,z1,v)=>{for(let i=Math.floor(x0/C);i<=Math.floor(x1/C);i++)for(let j=Math.floor(z0/C);j<=Math.floor(z1/C);j++){const k=gk(i,j);(G.get(k)||G.set(k,[]).get(k)).push(v)}};
 const bb=p=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of p){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}return[x0,x1,z0,z1]};
 const PAV=/^(plaza|sett|square|pedestrian|parking)$/;
 for(const a of D.areas){if(a.p.length<3)continue;const b=bb(a.p);put(AG,b[0],b[1],b[2],b[3],[a.p,a.t==='sett'?3:PAV.test(a.t||'')?1:0,b])}
 if(window.__FWD){const b=bb(__FWD);put(AG,b[0],b[1],b[2],b[3],[__FWD,1,b])}
 for(const o of D.b){if(o.hid)continue;const b=bb(o.p);put(AG,b[0],b[1],b[2],b[3],[o.p,0,b])}
 const PW=t=>t==='pedestrian'?7:t==='steps'?3:t==='path'?1.8:2.6;
 for(const f of D.paths){const h=PW(f.t)/2;for(let i=1;i<f.p.length;i++){const a=f.p[i-1],b=f.p[i];put(PG,Math.min(a[0],b[0])-h,Math.max(a[0],b[0])+h,Math.min(a[1],b[1])-h,Math.max(a[1],b[1])+h,[a,b,h])}}
 const MP=D.pts.filter(p=>p.t==='metro');/* спуски в метро не накривати плиткою */
 const hit=(x,z)=>{const k=gk(Math.floor(x/C),Math.floor(z/C));for(const p of MP)if(Math.abs(p.x-x)<7&&Math.abs(p.z-z)<7)return -1;if(walkH(x,z)>0)return 1;for(const[a,b,h]of PG.get(k)||[])if(segD(x,z,a[0],a[1],b[0],b[1])[0]<h)return 1;
  for(const[p,pv,b]of AG.get(k)||[])if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]&&pip(x,z,p))return pv===3?3:pv?2:-1;return 0};
 const MAXG=15,ST=.25,out=[];let nf=0;
 /* асфальт для заливки — не лише смуга дороги (carEdge), а й острівці безпеки зі штриховкою (D.isl) і суцільний асфальт між дорогами (D.fill): інакше плитка від бордюру лягала на острівці майдану Конституції рваними плямами (owl 28.12, тест verge_on_road) */
 const onRd=(px,pz)=>carEdge(px,pz)<-.2||inIsl(px,pz)||inFill(px,pz);
 const fpOk=(x,z,ux,uz,rx,rz,s0,wq,ds)=>{const h=Math.max(1,ds/2+.25);for(const t of[-h,0,h])for(let f=0;f<=4;f++){const m=s0+.3+(wq-.3)*f/4,px=x+ux*t+rx*m,pz=z+uz*t+rz*m;if(onRd(px,pz))return false}return true};
 for(const[pp,side,w]of Q){const c0=w/2+.3;let run=null;const flush=()=>{if(run&&run.p.length>1){out.push([run.p,run.w]);nf+=run.p.length}run=null};
  for(let i=1;i<pp.length;i++){const a=pp[i-1],b=pp[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.01)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,rx=-uz*side,rz=ux*side;
   const n=Math.max(1,Math.ceil(L/2));for(let s=(i===1?0:1);s<=n;s++){const t=L*s/n,x=a[0]+ux*t,z=a[1]+uz*t;
    
    const H=m=>{const px=x+rx*m,pz=z+rz*m;return onRd(px,pz)?-2:hit(px,pz)};/* бруківка майдану (area:highway, суцільна площа) іде далі за смуги — газон починається за нею */let o=c0+ST,s0=c0;while(o<c0+MAXG&&H(o)===3)o+=ST;if(o>c0+ST){let lo=o-ST,hi=o;for(let k=0;k<5;k++){const m=(lo+hi)/2;H(m)===3?lo=m:hi=m}s0=hi}let g=0;for(;o<s0+MAXG;o+=ST){const hv=H(o);if(hv===0)continue;if(hv===1||hv===2){let lo=o-ST,hi=o;for(let k=0;k<5;k++){const m=(lo+hi)/2;H(m)>0&&H(m)!==3?hi=m:lo=m}g=hi-s0+(hv===1?.08:0)}break}let wq=g>.6?Math.ceil(g*4)/4:0;/* смуга плитки шириною wq лягає й убік від променя (±крок): там, де поруч острівець чи сусідня проїжджа частина, звужуємо, доки весь шматок не зійде з асфальту */while(wq>.6&&!fpOk(x,z,ux,uz,rx,rz,s0,wq,L/n))wq-=.25;if(wq<=.6)wq=0;if(!wq){flush();continue}const o2=s0+wq/2,q=[x+rx*o2,z+rz*o2],key=wq+'|'+Math.round(s0*4);if(run&&run.k===key)run.p.push(q);else{const ext=!!run,ds=L/n;flush();run={w:wq,k:key,p:ext?[[q[0]-ux*ds,q[1]-uz*ds],q]:[q]}}}}
  flush()}
 window.__vfill={n:out.length,pts:nf,lines:out};if(out.length)walkIndex(out);return out}
/* смуги тротуарів (окремі з OSM, згенеровані 3,2 м, широкий тротуар до окремого) рахуються до дерев: дерево не стоїть посеред тротуару (owl 23.12 «Деревья на тротуаре») */
let SWK=null;function streetWalks(){if(SWK)return SWK;
 const deg=new Map();for(const w of D.roads)for(const id of(w.r||[]))deg.set(id,(deg.get(id)||0)+1);const junc=[];for(const w of D.roads)(w.r||[]).forEach((id,i)=>{if(deg.get(id)>1)junc.push(w.p[i])});
 const JG=new Map();for(const q of junc){const k=gk(Math.floor(q[0]/30),Math.floor(q[1]/30));if(!JG.has(k))JG.set(k,[]);JG.get(k).push(q)}const nearJ=(x,z,d)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const c=JG.get(gk(Math.floor(x/30)+i,Math.floor(z/30)+j));if(c&&c.some(q=>Math.abs(q[0]-x)<d&&Math.abs(q[1]-z)<d))return true}return false};
 const CR=D.pts.filter(p=>p.t==='cross'||p.t==='metro'||p.t==='stop'||p.t==='signal');const nearC=(x,z,d)=>CR.some(q=>Math.abs(q.x-x)<d&&Math.abs(q.z-z)<d);
 const curbs=[],walks=[],piles=[],parked=[],VFQ=[];
 // майдан Конституції: між двома половинами дороги немає тротуару і бордюрів — там суцільний асфальт
 const PAIR={'995567795':['995567793'],'995567793':['995567795','995567792'],'995567792':['995567793','1385633851'],'1385633851':['995567792']};
 const innerSide=(r,pp,side)=>{const ps=PAIR[r.id];if(!ps)return false;const m=Math.floor(pp.length/2),a=pp[Math.max(0,m-1)],b=pp[Math.min(pp.length-1,m)];let ux=b[0]-a[0],uz=b[1]-a[1];const L=Math.hypot(ux,uz)||1;ux/=L;uz/=L;const x=(a[0]+b[0])/2-uz*side*(r.w/2+2),z=(a[1]+b[1])/2+ux*side*(r.w/2+2);
  for(const id of ps){const o=D.roads.find(q=>q.id===id);if(!o)continue;for(let i=1;i<o.p.length;i++){const[d]=segD(x,z,o.p[i-1][0],o.p[i-1][1],o.p[i][0],o.p[i][1]);if(d<o.w/2+9)return true}}return false};
 /* тротуари за даними OSM: дорога з тегом sidewalk[:left/right]=no — тротуару з того боку немає; =separate — тротуар намальований окремою лінією footway=sidewalk (малюємо саме її); без тегу — стандартна смуга 3,2 м, але не там, де поруч уже йде окремий тротуар OSM */
 const SWG=new Map();for(const r of D.paths){if(!r.sw)continue;walks.push([r.p,2.8]);for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i];const k=gk(Math.floor((a[0]+b[0])/2/30),Math.floor((a[1]+b[1])/2/30));(SWG.get(k)||SWG.set(k,[]).get(k)).push([a,b])}}
 const SQA=D.areas.filter(a=>/pedestrian|square|plaza|sett/.test(a.t||'')).map(a=>a.p);
 const nearSW=(x,z,R)=>{const i=Math.floor(x/30),j=Math.floor(z/30);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=SWG.get(gk(i+a,j+b));if(L)for(const[p,q]of L)if(segD(x,z,p[0],p[1],q[0],q[1])[0]<R)return true}return false};
 const RTW=new Set();for(const rt of D.routes||[])for(const id of rt.w)RTW.add(String(id));
 for(const r of D.roads){if(r.t==='service')continue;const w=r.w;const pk=['residential','tertiary','secondary','unclassified','living_street'].includes(r.t)&&!(RTW.has(String(r.id))&&w/2-.65<Math.min(w/4,3.3)+1.28+.25);/* по маршруту автобуса/тролейбуса (кузов 2,55 м) паркуємо лише там, де він проходить повз: інакше на Соборному узвозі (6,8 м, машини з обох боків) тролейбус черкав кузов, «глух» і стояв понад 90 с (car_jam у ship.sh 23.12) */
  const PCS=splitAtJ(r).filter(q=>q[1]&&q[0].length>1);for(const side of[-1,1]){const tg=r.sw?r.sw[side<0?0:1]:null;for(const[pp]of PCS){if(innerSide(r,pp,side))continue;curbs.push([pp,side,w,r]);if(tg==='sep')VFQ.push([pp,side,w]);if(tg==='no'||tg==='sep')continue;const ol=offsetLine(pp,side*(w/2+.3+1.6));const m=ol[Math.floor(ol.length/2)],m2=ol[0],m3=ol[ol.length-1];if(nearSW(m[0],m[1],2.6)||(nearSW(m2[0],m2[1],2.6)&&nearSW(m3[0],m3[1],2.6)))continue;/* на площі (OSM pedestrian/square) окремого тротуару немає — одразу бруківка площі */if(SQA.some(a=>pip(m[0],m[1],a)&&pip(m2[0],m2[1],a)))continue;walks.push([ol,3.2])}
}}
 // тротуар на 15 см выше проезжей части + гранитный бордюр с вертикальной гранью (у перекрёстков — разрыв, бордюр не режет дорогу)
 /* тротуар не лежить на проїжджій частині: ділянки смуг тротуару (і з OSM footway=sidewalk, і згенерованих), що заходять на асфальт дороги (перетин перехрестя, з'їзд, «острівці» посеред дороги) — вирізаються; на дорозі пішохід іде «зеброю» */{const out=[];let cut=0;for(const[p,w]of walks){let cur=[];const flush=()=>{if(cur.length>1){let L=0;for(let i=1;i<cur.length;i++)L+=Math.hypot(cur[i][0]-cur[i-1][0],cur[i][1]-cur[i-1][1]);const e0=cur[0],e1=cur[cur.length-1];/* дрібний шматок, затиснутий між проїжджими частинами (острівець посеред перехрестя) — теж прибираємо */if(L>1.5&&!(L<10&&carEdge(e0[0],e0[1])<1.5&&carEdge(e1[0],e1[1])<1.5))out.push([cur,w])}cur=[]};for(let i=0;i<p.length;i++){const q=p[i];if(i>0){const a0=p[i-1],L=Math.hypot(q[0]-a0[0],q[1]-a0[1]),n=Math.max(1,Math.ceil(L/1));for(let k=1;k<n;k++){const t=k/n,x=a0[0]+(q[0]-a0[0])*t,z=a0[1]+(q[1]-a0[1])*t;if(carEdge(x,z)<-.8||onCX(x,z)){if(cur.length){flush();cut++}}else if(!cur.length)cur.push([x,z])}}if(carEdge(q[0],q[1])<-.8||onCX(q[0],q[1])){if(cur.length){flush();cut++}}else cur.push(q)}flush();}walks.length=0;for(const o of out)walks.push(o);window.__wcut=cut}
  walkIndex(walks);const fill=vergeFill(VFQ);return SWK={walks,curbs,fill}}
/* дерева не на тротуарі й не на доріжці (owl 23.12 «Деревья на тротуаре», «Проверь по всей карте»): дерево з OSM чи насаджене, що стоїть стовбуром на смузі тротуару або доріжці, переноситься на найближче вільне місце поруч (газон, край), до 4 м; на широкому тротуарі (вирівняний газон біля дороги) дерево лишається, але в лунці; нема місця — дерева немає */
function treeSpots(){const S=streetWalks(),C=20,FG=new Map(),PG=new Map(),put=(G,a,b,h)=>{for(let i=Math.floor((Math.min(a[0],b[0])-h)/C);i<=Math.floor((Math.max(a[0],b[0])+h)/C);i++)for(let j=Math.floor((Math.min(a[1],b[1])-h)/C);j<=Math.floor((Math.max(a[1],b[1])+h)/C);j++){const k=gk(i,j);(G.get(k)||G.set(k,[]).get(k)).push([a,b,h])}};
 for(const[p,w]of S.fill)for(let i=1;i<p.length;i++)put(FG,p[i-1],p[i],w/2);
 const PW=t=>t==='pedestrian'?3.5:t==='steps'?1.5:t==='path'?.9:1.3;for(const f of D.paths){if(f.sw)continue;const h=PW(f.t);for(let i=1;i<f.p.length;i++)put(PG,f.p[i-1],f.p[i],h)}
 const near=(G,x,z,m)=>{for(const[a,b,h]of G.get(gk(Math.floor(x/C),Math.floor(z/C)))||[])if(segD(x,z,a[0],a[1],b[0],b[1])[0]<h+m)return true;return false};
 const R=.45,RO=[[0,0]];for(const r of[.2,.4,R])RO.push([r,0],[-r,0],[0,r],[0,-r]);/* стовбур із запасом */const onW=(x,z)=>{for(const[dx,dz]of RO)if(walkH(x+dx,z+dz)>0&&!near(FG,x+dx,z+dz,-.02))return true;return near(PG,x,z,R)};
 const inF=(x,z)=>near(FG,x,z,0);
 return{onW,inF,ok:(x,z)=>!onW(x,z)&&carEdge(x,z)>1.2&&!blocked(x,z,.9)}}
function treesOffWalks(TP){const T=treeSpots();let mv=0,pit=0,rm=0;for(let i=TP.length-1;i>=0;i--){const t=TP[i],[x,z]=t;if(!T.onW(x,z)){if(T.inF(x,z)){t.pit=1;pit++}continue}
  let best=null;for(let d=.5;d<=4&&!best;d+=.25)for(let k=0;k<16;k++){const a=k*Math.PI/8,nx=x+Math.cos(a)*d,nz=z+Math.sin(a)*d;if(!T.ok(nx,nz))continue;const f=T.inF(nx,nz);if(!best||(best.f&&!f)){best={x:nx,z:nz,f};if(!f)break}}
  if(best){t[0]=best.x;t[1]=best.z;if(best.f){t.pit=1;pit++}mv++}else{TP.splice(i,1);rm++}}
 window.__treesOff={moved:mv,pit,removed:rm}}
function treePits(){const L=(window.__TP||[]).filter(t=>t.pit);if(!L.length)return;inst(BOX,mat(WINTER?0xd9dfe4:0x4a3b2e),L,(t,o)=>{o.position.set(t[0],.2,t[1]);o.scale.set(1.3,.03,1.3)})}
function streetLife(){
 const deg=new Map();for(const w of D.roads)for(const id of(w.r||[]))deg.set(id,(deg.get(id)||0)+1);const junc=[];for(const w of D.roads)(w.r||[]).forEach((id,i)=>{if(deg.get(id)>1)junc.push(w.p[i])});
 const JG=new Map();for(const q of junc){const k=gk(Math.floor(q[0]/30),Math.floor(q[1]/30));if(!JG.has(k))JG.set(k,[]);JG.get(k).push(q)}const nearJ=(x,z,d)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const c=JG.get(gk(Math.floor(x/30)+i,Math.floor(z/30)+j));if(c&&c.some(q=>Math.abs(q[0]-x)<d&&Math.abs(q[1]-z)<d))return true}return false};
 const CR=D.pts.filter(p=>p.t==='cross'||p.t==='metro'||p.t==='stop'||p.t==='signal');const nearC=(x,z,d)=>CR.some(q=>Math.abs(q.x-x)<d&&Math.abs(q.z-z)<d);
 const piles=[],parked=[];const{walks,curbs,fill}=streetWalks();
 const RTW=new Set();for(const rt of D.routes||[])for(const id of rt.w)RTW.add(String(id));
 for(const r of D.roads){if(r.t==='service')continue;const w=r.w;const pk=['residential','tertiary','secondary','unclassified','living_street'].includes(r.t)&&!(RTW.has(String(r.id))&&w/2-.65<Math.min(w/4,3.3)+1.28+.25);/* по маршруту автобуса/тролейбуса (кузов 2,55 м) паркуємо лише там, де він проходить повз: інакше на Соборному узвозі (6,8 м, машини з обох боків) тролейбус черкав кузов, «глух» і стояв понад 90 с (car_jam у ship.sh 23.12) */
  for(const side of[-1,1]){
   for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<6)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;const rx=-uz*side,rz=ux*side;
    for(let t=3;t<L-3;t+=pk?6.2:4.5){const x=a[0]+ux*t,z=a[1]+uz*t;
     if(pk&&parked.length<280&&rr()<.6&&!nearJ(x,z,13)&&!nearC(x,z,8)){const px=x+rx*(w/2+.3),pz=z+rz*(w/2+.3);if(!blocked(px,pz,1.2)&&!parked.some(q=>Math.abs(q[0]-px)<4.6&&Math.abs(q[1]-pz)<4.6)){parked.push([px,pz,Math.atan2(ux,uz)+(rr()<.5?0:Math.PI)]);continue}}
     if(piles.length<1300&&rr()<.55&&!nearC(x,z,4)&&!nearJ(x,z,7)){const px=x+rx*(w/2+.75),pz=z+rz*(w/2+.75);if(!blocked(px,pz,.5)&&carEdge(px,pz)>.35)piles.push([px,pz,.5+rr()*1.1,rr()*3])}}}}}
  {const i0=scene.children.length;ribbon(walks,.215,M_walk,4,true);curb3D(curbs);if(fill.length)ribbon(fill,.205,M_walk,4,false);/* без круглих латок на кінцях: латка радіусом у пів ширини (до 7 м) виходила за бордюр на асфальт — круглі плями плитки на дорозі (owl 28.12) *//* тротуар-3D — у пошук висоти під ногами (surfY): на опуклому рельєфі стрічка між вершинами вища за TH+21,5 см, і ноги йшли в плитку до 10 см (27.12) */for(let i=i0;i<scene.children.length;i++)if(scene.children[i].isMesh)scene.children[i].userData.gnd=1;if(window.__surfAdd)__surfAdd(i0)}treePits();
 if(false)inst(SPH,mat(0xdfe5ea),piles,(q,o)=>{o.position.set(q[0],0,q[1]);o.rotation.y=q[3];o.scale.set(q[2]*1.5,q[2]*.5,q[2]*.9)});
 /* майданчик продажу вживаних авто — смуга OSM parking уздовж Пискунівської біля Бурсацького мосту (за словами користувача): машини в ряд; решта асфальту на південь від дороги — парковка */
 {const sl=D.areas.find(a=>a.t==='parking'&&Math.abs(a.p[0][0]+265.9)<.6&&Math.abs(a.p[0][1]-1098.1)<.6);if(sl){const A=[-266.5,1100.1],B=[-310.2,1101.35],L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L;for(let t=4;t<L-2;t+=5.4)parked.push([A[0]+ux*t,A[1]+uz*t,Math.atan2(ux,uz)+(rr()<.5?0:Math.PI)])}
  const pk=D.areas.find(a=>a.t==='parking'&&a.p.length===9&&Math.abs(a.p[0][0]+433.7)<.6&&Math.abs(a.p[0][1]-1125.8)<.6);if(pk){const inP=(x,z)=>pip(x,z,pk.p);
   for(let z=1116;z<1158;z+=5.6)for(let x=-431;x<-305;x+=2.7){const ok=[[-1.3,-2.6],[1.3,-2.6],[1.3,2.6],[-1.3,2.6],[0,0]].every(([a,b])=>inP(x+a,z+b)&&roadDist(x+a,z+b)>.8);if(!ok||rr()<.35||blocked(x,z,1.4))continue;parked.push([x,z,rr()<.5?0:Math.PI])}}}
 // припаркованные машины в снегу
 parked.forEach(q=>{const[cc,nm,k]=rp(CARCOL);q.push(cc,nm,k);const M=MODELS[k];const ca=Math.cos(q[2]),sa=Math.sin(q[2]);const c=[[-M.W/2,-M.L/2],[M.W/2,-M.L/2],[M.W/2,M.L/2],[-M.W/2,M.L/2]].map(([a,b])=>[q[0]+a*ca+b*sa,q[1]-a*sa+b*ca]);q.o=addPoly(c,1.5,'car');PARKED.push(q)});
 PK={};const tc=new THREE.Color();for(const k of new Set(parked.map(q=>q[5]))){/* усі види на парковках (08b: Тесли, Model Y, Cruze, Corolla, CR-V, RAV4, Sportage, Audi A5) */const L=parked.filter(q=>q[5]===k);if(!L.length)continue;L.forEach((q,i)=>q.ii=i);const M=MODELS[k],G=carGeo(k);const P={};
  const set=(im,fn)=>{L.forEach((q,i)=>{DM.position.set(q[0],0,q[1]);DM.rotation.set(0,q[2],0);DM.scale.set(1,1,1);fn&&fn(q);DM.updateMatrix();im.setMatrixAt(i,DM.matrix)});im.castShadow=im.receiveShadow=true;scene.add(im);return im};
  P.body=set(new THREE.InstancedMesh(G.body,[new THREE.MeshPhongMaterial({color:0xffffff,shininess:50,specular:0x555555,map:decal(k)}),new THREE.MeshPhongMaterial({color:0xffffff,shininess:50,specular:0x555555})],L.length));L.forEach((q,i)=>{tc.setHex(q[3]).convertSRGBToLinear();P.body.setColorAt(i,tc)});P.body.instanceColor.needsUpdate=true;
  P.glass=set(new THREE.InstancedMesh(G.glass,glassM,L.length));
  const[r0,r1,ry]=G.roof;const sg=new THREE.BoxGeometry(M.W*.82,.1,Math.abs(r1-r0)*.9);sg.translate(0,ry+.07,(r0+r1)/2);const hg=new THREE.BoxGeometry(M.W*.86,.06,1);hg.translate(0,M.body.find(q=>q[0]>1)[1]+.04,M.L/2-.6);if(WINTER)P.snow=set(new THREE.InstancedMesh(mergeG([sg,hg]),mat(0xf4f7fa),L.length));
  const wl=new THREE.CylinderGeometry(M.wr,M.wr,.24,10);wl.rotateZ(Math.PI/2);const wg=mergeG(M.wx.flatMap(wz=>[-1,1].map(s=>{const t=wl.clone();t.translate(s*(M.W/2-.14),M.wr,wz);return t})));P.wheels=set(new THREE.InstancedMesh(wg,blackM,L.length));PK[k]=P}
 // урны
 const BNall=D.pts.filter(p=>p.t==='bin'&&!blocked(p.x,p.z,.3));const BNg=window.inSH?BNall.filter(p=>inSH(p.x,p.z)):[];const BN=BNall.filter(p=>!BNg.includes(p));window.__urnG=BNg;
 // урны сада: мятно-бирюзовые, с крышкой (как на фото аллей)
 if(BNg.length){const mm=mat(0x63c7ae);inst(CYL8,mm,BNg,(p,o)=>{o.position.set(p.x,.42,p.z);o.scale.set(.24,.8,.24)});inst(CYL8,mat(0x2f6f5c),BNg,(p,o)=>{o.position.set(p.x,.86,p.z);o.scale.set(.27,.08,.27)});inst(CYL8,mat(0x2f6f5c),BNg,(p,o)=>{o.position.set(p.x,.05,p.z);o.scale.set(.27,.1,.27)})}{const a=inst(CYL8,mat(0x34383c),BN,(p,o)=>{o.position.set(p.x,.36,p.z);o.scale.set(.2,.72,.2)}),b2=inst(CYL8,mat(0x6d7379),BN,(p,o)=>{o.position.set(p.x,.74,p.z);o.scale.set(.23,.05,.23)}),c2=inst(CYL8,mat(0x1d1f21),BN,(p,o)=>{o.position.set(p.x,.02,p.z);o.scale.set(.16,.04,.16)});BN.forEach((p,i)=>knockReg(p.x,p.z,[a,b2,c2],i,.25))}
 // киоски
 /* мережеві кіоски за фото: «Кисет» — світлий прямокутний з вітринами і чорною вивіскою; «Аттика» — восьмигранний темний зі світлими вітринами і літерами на даху. Точки — з OSM (та фото «Саламандри» на Сумській, 17) */
 const kFace=(x,z)=>{let ba=0,bd=1e9;for(let i=0;i<16;i++){const a=i/16*Math.PI*2,d=roadDist(x+Math.sin(a)*5,z+Math.cos(a)*5);if(d<bd){bd=d;ba=a}}return ba};
 const goods=(warm)=>canvasTex(128,128,(g,w,h)=>{g.fillStyle=warm?'#f4e2b8':'#dfe6ea';g.fillRect(0,0,w,h);for(let r=0;r<5;r++){g.fillStyle='#9aa3a8';g.fillRect(0,r*26+22,w,3);for(let x=2;x<w;x+=6+Math.random()*6){g.fillStyle=`hsl(${Math.random()*360},${15+Math.random()*30}%,${30+Math.random()*40}%)`;g.fillRect(x,r*26+4,4+Math.random()*4,17)}}});
 const signMat=(t,bg,fg)=>{const k='sm|'+t+bg+fg;if(MC[k])return MC[k];const tx=canvasTex(256,56,(g,w,h)=>{g.clearRect(0,0,w,h);if(bg.indexOf('rgba(0,0,0,0)')<0){g.fillStyle=bg;g.fillRect(0,0,w,h)}g.fillStyle=fg;g.font='italic 900 40px Arial Black,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+2)});const m=new THREE.MeshLambertMaterial({map:tx,transparent:true,alphaTest:.3,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.1,side:THREE.DoubleSide});SIGNS.push(m);return MC[k]=m};
 const KG={};function kioskKiset(x,z,ry){/* за фото типового павільйону «Кисет» (chm-s.com, від користувача 16.12): прямокутний ~4,6×2,4 м, суцільна вітрина в алюмінієвих рамах із темною рекламною плівкою, двері зліва; фриз: ліворуч чорна смуга з червоним «НАПИТКИ» і білим «КИСЕТ», праворуч біла композитна панель з червоним «Акційний»; правий торець — чорна стійка */
  if(!KG.k){const film=canvasTex(256,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#2a1512');gr.addColorStop(.5,'#3f1e17');gr.addColorStop(1,'#1e0f0c');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,220,190,.10)';for(let k=0;k<6;k++){g.beginPath();g.ellipse(30+k*42,h*.6,10,h*.38,.25,0,7);g.fill()}});
   const fr=canvasTex(1024,128,(g,w,h)=>{g.fillStyle='#101112';g.fillRect(0,0,w*.47,h);g.fillStyle='#eef0f1';g.fillRect(w*.47,0,w*.53,h);g.fillStyle='#e01e1e';g.font='bold 42px sans-serif';g.textBaseline='middle';g.fillText('НАПИТКИ',18,h/2+4);g.fillStyle='#f4f4f4';g.font='italic 600 66px serif';g.fillText('КИСЕТ',236,h/2+6,226);g.fillStyle='#c4282b';g.font='italic 70px serif';g.fillText('Акційний',w*.53,h/2+6)});
   KG.k={fr:pbrMat(0xc7ccd0,{metalness:.6,roughness:.35}),gl:new THREE.MeshLambertMaterial({map:film,emissive:0x2a1410,emissiveIntensity:.2}),bk:mat(0x131416),sg:new THREE.MeshLambertMaterial({map:fr,emissive:0xffffff,emissiveMap:fr,emissiveIntensity:.05})};SIGNS.push(KG.k.sg)}
  const M=KG.k,g=new THREE.Group(),W=4.6,D=2.4,H=2.9;
  mesh(BOX,M.fr,0,H/2,0,W,H,D,g);mesh(BOX,mat(0x2a2c2e),0,.08,0,W+.06,.16,D+.06,g);
  /* вітрина спереду: 4 секції + двері зліва */const fz=D/2+.02;mesh(BOX,M.gl,.45,1.25,fz,W-1.5,2.0,.02,g);for(const ux of[-1.05,.05,1.15,2.25])mesh(BOX,M.fr,ux,1.25,fz+.02,.06,2.05,.05,g);mesh(BOX,M.fr,.45,1.6,fz+.02,W-1.5,.05,.05,g);
  mesh(BOX,mat(0x8b9094),-1.75,1.05,fz+.01,.85,2.05,.04,g);mesh(BOX,M.fr,-1.75,1.05,fz+.035,.9,.06,.04,g);mesh(BOX,mat(0x222222),-1.45,1.05,fz+.06,.03,.3,.04,g);/* двері */
  for(const sx of[-1,1]){const q=mesh(BOX,M.gl,sx*(W/2+.01),1.25,0,.02,2.0,D-.5,g)}mesh(BOX,M.bk,W/2-.12,H/2,D/2-.1,.26,H,.22,g);
  /* фриз з написами і плоский дах */const fs=new THREE.Mesh(new THREE.PlaneGeometry(W,.55),M.sg);fs.position.set(0,H-.28,fz+.04);g.add(fs);mesh(BOX,mat(0xe9ebec),0,H+.04,0,W+.12,.1,D+.12,g);
  g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);const c=Math.cos(ry),sn=Math.sin(ry),pts=[[-W/2,-D/2],[W/2,-D/2],[W/2,D/2],[-W/2,D/2]].map(([a,b2])=>[x+a*c+b2*sn,z-a*sn+b2*c]);addPoly(pts,3,'Кисет')}
 function kioskAttika(x,z,ry){/* павільйон «Аттика» за фото (attikashop.com.ua, від користувача 16.12): прямокутний ~5,2×2,8 м, корпус із чорних композитних панелей, фасад — тоноване скло в чорних рамах із дверима посередині, зверху білий фриз із чорним «АТТИКА» і «НАПОЇ ТЮТЮН ПРОДУКТИ» */
 if(!KG.a){const fz=canvasTex(1024,96,(g,w,h)=>{g.fillStyle='#f2f3f3';g.fillRect(0,0,w,h);g.fillStyle='#1a1b1d';g.font='600 28px sans-serif';g.textBaseline='middle';g.fillText('НАПОЇ  ТЮТЮН  ПРОДУКТИ',24,h/2);g.font='italic 900 74px sans-serif';g.fillText('АТТИКА',w*.47,h/2+4);g.font='600 22px sans-serif';g.fillText('НАПОЇ ТЮТЮН ПРОДУКТИ',w*.8,h/2+10)});const gl=canvasTex(256,128,(g,w,h)=>{g.fillStyle='#1d2328';g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(0,0,w,h*.45);g.fillStyle='#2b2d30';for(let k=0;k<5;k++)g.fillRect(k*w/4-2,0,4,h);g.fillRect(0,h*.42,w,4);g.fillStyle='rgba(240,200,80,.35)';g.fillRect(w*.12,h*.5,w*.2,h*.45)});
  KG.a={bk:mat(0x1b1c1e),gl:new THREE.MeshLambertMaterial({map:gl,emissive:0x111111}),sg:new THREE.MeshLambertMaterial({map:fz,emissive:0xffffff,emissiveMap:fz,emissiveIntensity:.08})};SIGNS.push(KG.a.sg)}
 const M=KG.a,g=new THREE.Group(),Lx=5.2,Wz=2.8,H=3;mesh(BOX,M.bk,0,H/2,0,Lx,H,Wz,g);const ff=g;/* фасадом до найближчої дороги */{let bd=1e9;for(let k=0;k<16;k++){const a2=k/16*6.283,d2=roadDist(x+Math.sin(a2)*5,z+Math.cos(a2)*5);if(d2<bd){bd=d2;ry=a2}}}mesh(BOX,M.gl,0,1.3,Wz/2+.02,Lx-.3,2.3,.04,ff,true);mesh(BOX,M.sg,0,H-.32,Wz/2+.05,Lx,.5,.06,ff,true);mesh(BOX,M.bk,0,.06,Wz/2+.35,Lx+.3,.12,.7,ff,true);
 g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);const c=Math.cos(ry),sn=Math.sin(ry);addPoly([[-Lx/2,-Wz/2],[Lx/2,-Wz/2],[Lx/2,Wz/2],[-Lx/2,Wz/2]].map(([u,v])=>[x+u*c+v*sn,z-u*sn+v*c]),3,'Аттика')}
 {const X=[];/* усі «Кисет»/«Аттика» з OSM (точки й контури будівель) — за проханням користувача 16.12 ставимо типові павільйони за фото */for(const p of D.pts){if(/^К[иі]сет$/.test(p.n||''))X.push(['k',p.x,p.z]);if(/^Ат+[иі]ка$/.test(p.n||''))X.push(['a',p.x,p.z])}for(const q of(window.__kisB||[]))X.push(['k',q[0],q[1],null,1]);/* майдан Конституції, 18: проїзд OSM 1359372951 веде у двір — там арка з металевими воротами для в'їзду інкасаторів (за словами користувача 16.12) */{const gx=311.5,gz=1394.7,y=TH(gx,gz-1),g=new THREE.Group();g.position.set(gx,y,gz-.5);g.rotation.y=Math.atan2(-.07,-1)+Math.PI;scene.add(g);g.userData.dr=1;mesh(BOX,new THREE.MeshBasicMaterial({color:0x0c0d0e}),0,1.8,-.05,3.6,3.6,.05,g,true);const GM=pbrMat(0x8a9096,{metalness:.6,roughness:.45});for(let k=-8;k<=8;k++)mesh(BOX,GM,k*.21,1.6,.02,.04,3.1,.04,g,true);for(const yy of[.15,1.6,3.1])mesh(BOX,GM,0,yy,.02,3.5,.07,.05,g,true);mesh(BOX,mat(0xd9cfb8),0,3.75,0,4.2,.3,.25,g,true);for(const sx of[-1,1])mesh(BOX,mat(0xd9cfb8),sx*1.95,1.8,0,.3,3.6,.25,g,true)}for(const b of D.b){if(!/^К[иі]сет$|^Ат+[иі]ка$/.test(b.n||''))continue;let cx=0,cz=0;for(const q of b.p){cx+=q[0];cz+=q[1]}cx/=b.p.length;cz/=b.p.length;if(!X.some(q=>Math.hypot(q[1]-cx,q[2]-cz)<8))X.push([/К/.test(b.n)?'k':'a',cx,cz,null,1])}/* Сумська, 17 («Кисет» на фото «Саламандри»; місце — край тротуару перед фасадом до Сумської, за описом від користувача 16.12) */{const B=D.b.find(q=>q.ad==='Сумська, 17');if(B){const p=B.p;let bx=0,bz=0,bl=0,nx=0,nz=0;for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<6)continue;const mx=(A[0]+C[0])/2,mz=(A[1]+C[1])/2;let ux=-(C[1]-A[1])/L,uz=(C[0]-A[0])/L;if(pip(mx+ux*.5,mz+uz*.5,p)){ux=-ux;uz=-uz}const rd=roadDist(mx+ux*6,mz+uz*6);if(rd<bl||!bl){bl=rd;bx=mx;bz=mz;nx=ux;nz=uz}}let d=1.5;while(d<20&&roadDist(bx+nx*d,bz+nz*d)>.6)d+=.2;if(d>=3.6){const kx=bx+nx*(d-1.4),kz=bz+nz*(d-1.4);X.push(['k17',kx,kz,Math.atan2(-nx,-nz)])}}}
  for(let[k,x,z,r0,own]of X){if(x<BX1||x>BX2||z<BZ1||z>BZ2)continue;/* точка магазину часто в будинку або на дорозі — шукаємо найближче вільне місце на тротуарі в радіусі 14 м */if(k!=='k17'&&!own){/* шукаємо лише по цей бік дороги — шлях від точки до нового місця не перетинає проїжджу частину */const x0=x,z0=z,same=(qx,qz)=>{for(const t of[.25,.5,.75]){const ix=x0+(qx-x0)*t,iz=z0+(qz-z0)*t;if(carEdge(ix,iz)<0&&carEdge(x0,z0)>=0)return false}return true};const ok=(qx,qz)=>!blocked(qx,qz,1.6)&&roadDist(qx,qz)>=1.8&&carEdge(qx,qz)>1.2&&same(qx,qz)&&!KXD.some(q=>Math.hypot(q[0]-qx,q[1]-qz)<6);if(!ok(x,z)){let f=null;for(let r=1;r<=14&&!f;r+=1)for(let a=0;a<16;a++){const qx=x+Math.cos(a/16*6.283)*r,qz=z+Math.sin(a/16*6.283)*r;if(ok(qx,qz)){f=[qx,qz];break}}if(!f)continue;[x,z]=f}}/* не на проїжджій частині і не в будинку */const ry=r0!=null?r0:kFace(x,z);(k[0]==='k'?kioskKiset:kioskAttika)(x,z,ry);KXD.push([x,z,k])}window.__kx=KXD}
 for(const p0 of D.pts)if(p0.t==='kiosk'&&!KXD.some(q=>Math.hypot(q[0]-p0.x,q[1]-p0.z)<3)){const p=offRoad(p0);if(roadDist(p.x,p.z)<0||blocked(p.x,p.z,1.6))continue;mesh(BOX,mat(0xe9e4d6),p.x,1.35,p.z,3.2,2.7,2.2);mesh(BOX,mat(0x1f4e8c),p.x,2.85,p.z,3.4,.3,2.4);mesh(BOX,glassM,p.x,1.5,p.z+1.11,2.6,1.2,.04);signX(p.n||'Кіоск',p.x,3.25,p.z+1.22,0,'#1f4e8c','#fff',3,undefined,.12);addPoly([[p.x-1.6,p.z-1.1],[p.x+1.6,p.z-1.1],[p.x+1.6,p.z+1.1],[p.x-1.6,p.z+1.1]],3,p.n)}
 // контактная сеть трамвая
 const wp=[],poles=[];for(const r of D.rails){let acc=0;for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i];wp.push(a[0],TH(a[0],a[1])+6.1,a[1],b[0],TH(b[0],b[1])+6.1,b[1]);const L=Math.hypot(b[0]-a[0],b[1]-a[1]);acc+=L;if(acc>30){acc=0;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;/* опора збоку від колії; на двоколійці 3,6 м праворуч — це вісь сусідньої колії (стовп на рейках, owl 26.12): беремо перший бік і відступ, що не на коліях і не в перешкоді */let px=NaN,pz=NaN;for(const d of[3.6,-3.6,6.2,-6.2,7.8,-7.8]){const qx=b[0]-uz*d,qz=b[1]+ux*d;if(railDist(qx,qz)>=2.4&&!blocked(qx,qz,.3)&&!(typeof carEdge==='function'&&carEdge(qx,qz)<-.3)&&!(typeof onIsland==='function'&&onIsland(qx,qz))){px=qx;pz=qz;break}}if(isFinite(px)){poles.push([px,pz]);wp.push(px,TH(px,pz)+6.4,pz,b[0],TH(b[0],b[1])+6.2,b[1])}}}}
 /* проводи — від рельєфу (раніше висота 6,1 м від нуля: на пагорбах, де земля вище, контактна мережа трамвая була під землею) */
 {const ls=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(wp,3)),wireMat(0x1a1a1a));ls.userData.dr=1;ls.userData.tramNet=1;ls.onBeforeRender=wireUpd;scene.add(ls)}
 window.__tramPoles=poles;inst(CYL8,pbrMat(0x3a4048,{metalness:.65,roughness:.45}),poles,(q,o)=>{o.position.set(q[0],3.3,q[1]);o.scale.set(.12,6.6,.12)});
 /* контактна мережа тролейбуса (образцы owl і його знімки проспекту Науки та Трінклера 22.12): по парі проводів над кожним напрямком (0,6 м між ними), провисають між підвісами.
    Опори кожні ~32 м — тільки на тротуарі біля бордюру, ніколи на проїжджій частині (баг owl 22.12: опори посеред майдану Свободи, бо смуга дороги вужча за асфальт площі).
    Опора разом із ліхтарем: широка тумба внизу, сірий стовп, вигнутий кронштейн з лампою вгорі. Від опори над дорогою — горизонтальна консоль з підкосом, проводи висять під нею
    на коротких підвісах; де дорога широка і консоль не дістає — поперечний трос між опорами з обох боків, проводи підвішені до нього. */
 // опора — не ближче 0,6 м до стіни будинку і не крізь вивіску (знахідка Клода на ПК 22.12: ставили за 0,3 м від стіни, одна — у вивісці)
 let SGG=null;const signGrid=()=>{if(SGG)return SGG;SGG=new Map();for(const q of window.__signX||[]){if(q[5]==null||q[6]>10)continue;const k=Math.floor(q[2]/8)+','+Math.floor(q[3]/8);(SGG.get(k)||SGG.set(k,[]).get(k)).push(q)}return SGG};
 const nearSign=(x,z)=>{const G=signGrid(),i=Math.floor(x/8),j=Math.floor(z/8);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const q of G.get(a+','+b)||[]){const dx=x-q[2],dz=z-q[3],c=Math.cos(q[4]),s=Math.sin(q[4]),u=dx*c-dz*s,v=dx*s+dz*c;if(Math.abs(u)<q[5]/2+.45&&Math.abs(v)<1.1)return true}return false};
 const nearWall=(x,z)=>{const o=blocked(x,z,.6);return!!o&&o!==true&&!o.tree&&o.name!=='car'&&(o.h||0)>=2.5};
 function trollPoleOK(x,z){if(railDist(x,z)<2.4/* не на трамвайних коліях (owl 26.12) */||blocked(x,z,.3)||nearWall(x,z)||nearSign(x,z)||roadDist(x,z)<.5||carEdge(x,z)<.5||onIsland(x,z))return false;/* і не на острівці (owl 23.12) */for(const[ox,oz]of[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]])if(inCWAll(x+ox,z+oz,0)||inFill(x+ox,z+oz))return false;return true}
 {const TR=new Set();for(const r of D.routes||[])if(r.k==='troll')for(const w of r.w)TR.add(String(w));const tw=[],tp=[],tub=[],TPG=new Map();let nPole=0;const SEG=8,SP=32,ARM=7.5;let nArm=0,nSpan=0;
  const tube=(ax,ay,az,bx,by,bz,rr)=>tub.push([ax,ay,az,bx,by,bz,rr]);
  const pole=(x,z,tx,tz)=>{const g=TH(x,z);tube(x,g,z,x,g+1.1,z,.26);tube(x,g+1.1,z,x,g+8.3,z,.12);
   /* ліхтар: кронштейн до дороги (tx,tz — до осі дороги), два відрізки дугою, і плафон */
   tube(x,g+8.0,z,x+tx*.9,g+8.75,z+tz*.9,.05);tube(x+tx*.9,g+8.75,z+tz*.9,x+tx*1.9,g+8.85,z+tz*1.9,.05);tube(x+tx*1.75,g+8.78,z+tz*1.75,x+tx*2.35,g+8.78,z+tz*2.35,.13)};
  for(const r of D.roads){if(!TR.has(String(r.id))||r.p.length<2)continue;const hw=(r.w||10)/2,lo=Math.max(1.6,hw*.5);let acc=SP*.5;
   for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux;const n=Math.max(1,Math.ceil(L/SEG));
    for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,x0=a[0]+(b[0]-a[0])*t0,z0=a[1]+(b[1]-a[1])*t0,x1=a[0]+(b[0]-a[0])*t1,z1=a[1]+(b[1]-a[1])*t1;const d0=acc,d1=acc+L/n;
     const sag=d=>.28*Math.sin(Math.PI*((d%SP)/SP));const y0=TH(x0,z0)+5.95-sag(d0),y1=TH(x1,z1)+5.95-sag(d1);
     for(const o of[-lo-.3,-lo+.3,lo-.3,lo+.3])tw.push(x0+nx*o,y0,z0+nz*o,x1+nx*o,y1,z1+nz*o);
     acc+=L/n;if(Math.floor(d0/SP)!==Math.floor(acc/SP)){const q=(Math.floor(acc/SP)*SP-d0)/(L/n),cx=x0+(x1-x0)*q,cz=z0+(z1-z0)*q;
      /* шукаємо місце опори від бордюру назовні (до 30 м: на майдані Свободи тротуар далеко від осі) */
      const side=sg=>{for(let po=hw+.7;po<=hw+30;po+=.4){const x=cx+sg*nx*po,z=cz+sg*nz*po;if(trollPoleOK(x,z))return{x,z,po}}return null};const S=[side(-1),side(1)];
      if(!S[0]||!S[1])continue;
      /* опора вже стоїть поруч (до 7 м, з того самого боку дороги) — трос і консоль чіпляємо до неї, нову не ставимо: кожна гілка тролейбусної лінії (зустрічні смуги, паралельні вулиці майдану Конституції) ставила свої опори кожні 32 м, і на площі виростав гай з 2–3 стовпів за 2–5 м (owl 27.12, тест pole_cluster) */
      for(const[si,p]of S.entries()){const sg=si?1:-1;let best=null,bd=7;for(const e of (window.__polePos||[]).concat(window.__tramPoles||[]).filter(e=>Math.abs(e[0]-p.x)<7&&Math.abs(e[1]-p.z)<7).map(e=>[e[0],e[1],'h']).concat(...[-1,0,1].flatMap(gi=>[-1,0,1].map(gj=>TPG.get((Math.floor(p.x/8)+gi)+','+(Math.floor(p.z/8)+gj))||[])))){const d=Math.hypot(e[0]-p.x,e[1]-p.z),lat=((e[0]-cx)*nx+(e[1]-cz)*nz)*sg;if(d<bd&&lat>hw+.3){bd=d;best=[e,lat]}}if(best){p.x=best[0][0];p.z=best[0][1];p.po=best[1];/* опора розтяжки знака (тонка) — ставимо на її місці свою, повну; своя вже стоїть — лише чіпляємо */p.re=best[0][2]!=='h'}}
      const yw=TH(cx,cz)+5.95,ya=yw+.5;nSpan++;
      const both=S.every(p=>p.po-(lo-.7)<=ARM);
      S.forEach((p,si)=>{const sg=si?1:-1;tp.push([p.x,p.z]);if(!p.re){pole(p.x,p.z,-sg*nx,-sg*nz);const k=Math.floor(p.x/8)+','+Math.floor(p.z/8);(TPG.get(k)||TPG.set(k,[]).get(k)).push([p.x,p.z]);nPole++}const gp=TH(p.x,p.z);
       if(both){/* консоль з підкосом до пари проводів свого боку */const de=lo-.7,ex=cx+sg*nx*de,ez=cz+sg*nz*de;tube(p.x,gp+6.45,p.z,ex,ya,ez,.035);nArm++;/* консоль 7 см (було 12 см — виглядала балкою) */
        const A=p.po-de,mx=p.x-sg*nx*A*.45,mz=p.z-sg*nz*A*.45;tube(p.x,gp+5.35,p.z,mx,(gp+6.45+ya)/2,mz,.025);
        for(const o of[lo-.3,lo+.3]){const wx=cx+sg*nx*o,wz=cz+sg*nz*o;tw.push(wx,ya,wz,wx,yw,wz)}}});
      if(!both){/* поперечний трос між опорами, проводи висять на підвісах */const A=S[0],B=S[1],ga=TH(A.x,A.z)+6.7,gb=TH(B.x,B.z)+6.7;
       const pts=[[A.x,ga,A.z]];for(const o of[-lo-.3,-lo+.3,lo-.3,lo+.3]){const wx=cx+nx*o,wz=cz+nz*o;pts.push([wx,ya,wz]);tw.push(wx,ya,wz,wx,yw,wz)}pts.push([B.x,gb,B.z]);
       for(let j=1;j<pts.length;j++)tw.push(...pts[j-1],...pts[j])}}}}}
  if(tw.length){const ls=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(tw,3)),wireMat(0x202224));ls.userData.dr=1;ls.onBeforeRender=wireUpd;ls.userData.trollNet=1;scene.add(ls)}
  window.__trollNet={wires:tw.length/6,poles:tp.length,built:nPole,tp,arms:nArm,spans:nSpan};
  /* труби — інстанси CYL8; liftScene додасть TH у середині відрізка (і −0,06), тож віднімаємо їх заздалегідь: абсолютна висота лишається, як порахована */
  const Y=new THREE.Vector3(0,1,0),Dv=new THREE.Vector3();
  inst(CYL8,pbrMat(0x8a8f94,{metalness:.6,roughness:.5}),tub,(q,o)=>{const mx=(q[0]+q[3])/2,my=(q[1]+q[4])/2,mz=(q[2]+q[5])/2;Dv.set(q[3]-q[0],q[4]-q[1],q[5]-q[2]);const len=Dv.length();Dv.normalize();
   o.quaternion.setFromUnitVectors(Y,Dv);o.position.set(mx,my-TH(mx,mz)+(len>.3?.06:0),mz);o.scale.set(q[6],len,q[6])})}
}
function hideParked(q){const z=new THREE.Matrix4().makeScale(0,0,0);const P=PK[q[5]];if(!P)return;if(P.c3){(P.hid||(P.hid=new Set())).add(q.ii);c3Lod(true);return}for(const m of Object.values(P)){if(!m||!m.isInstancedMesh)continue;m.setMatrixAt(q.ii,z);m.instanceMatrix.needsUpdate=true}}
// ================= ХАРЬКОВ СЕГОДНЯ =================
function today(){

 const sh=DOORL.filter(()=>rr()<.16);for(const d of sh){const ax=d.nz,az=-d.nx;/* табличка 1,9 м уздовж стіни: збоку від дверей, де стіна є на всю її ширину (біля кута будинку висіла в повітрі, тест floating_objects 23.12) */const top=d.b&&d.b.p?THmin(d.b.p)+d.b.h:1e9;/* і не вище за дах: на схилі до Лопані стіна біля дверей буває нижча за 3,5 м */const onW=s=>!d.b||!d.b.p||([-1.05,0,1.05].every(t=>pip(d.x+ax*(s+t)-d.nx*.35,d.z+az*(s+t)-d.nz*.35,d.b.p))&&TH(d.x+ax*s,d.z+az*s)+3.6<top);const s=[1.9,-1.9].find(onW);if(s===undefined)continue;sign('УКРИТТЯ →',d.x+ax*s+d.nx*.06,3.2,d.z+az*s+d.nz*.06,d.a,'#1f5fbf','#fff',1.9,false)}
 const bags=[];const bagAt=(x,z,a,len,rows)=>{const ax=Math.cos(a),az=-Math.sin(a);const n=Math.round(len/.62);for(let r=0;r<rows;r++)for(let i=0;i<n-r%2;i++){const o=(i-(n-1)/2+(r%2)*.5)*.62;bags.push([x+ax*o,z+az*o,.13+r*.25,a+(rr()-.5)*.15])}};
 DOORL.filter(()=>rr()<.07).forEach(d=>{const ax=d.nz,az=-d.nx;bagAt(d.x+d.nx*.5+ax*3.4,d.z+d.nz*.5+az*3.4,d.a,2.6,5)});
 Z.filter(q=>q.metro).forEach((z,i)=>{if(i%2===0)bagAt(z.x-3,z.z-2,Math.PI/2,2.4,4)});
 bags.length=0;/* мішки з піском прибрано з усієї мапи (вказівка користувача 15.12) */inst(BOX,mat(0xb9a77f),bags,(q,o)=>{o.rotation.y=q[3];o.position.set(q[0],q[2],q[1]);o.scale.set(.6,.25,.4)});
 const SL=[['ХАРКІВ — МІСТО НЕЗЛАМНИХ','#0057b7','#ffd700'],['ХАРКІВ ТРИМАЄТЬСЯ','#ffd700','#0057b7'],['РАЗОМ ДО ПЕРЕМОГИ','#0057b7','#fff'],['ТРИВОГА? ЙДИ В УКРИТТЯ','#c62828','#fff'],['ДОНАТЬ НА ЗСУ','#2e3b1f','#ffd700'],['ХАРКІВ — ЦЕ УКРАЇНА','#ffd700','#0057b7']];
 let k=0;for(const r of D.roads){if(k>=SL.length)break;if(!['primary','secondary'].includes(r.t)||r.p.length<2)continue;const a=r.p[0],b=r.p[1];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<40)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;const x=a[0]+ux*L/2-uz*(r.w/2+5),z=a[1]+uz*L/2+ux*(r.w/2+5);if(blocked(x,z,3.5))continue;
  const ang=Math.atan2(ux,uz)+Math.PI/2;[-2.2,2.2].forEach(o=>mesh(CYL8,mat(0x3a4048),x+Math.cos(ang)*0+Math.sin(ang+Math.PI/2)*o,2.4,z+Math.cos(ang+Math.PI/2)*o,.14,4.8,.14));mesh(BOX,mat(0x2a2e33),x,5.6,z,.3,2.3,6.4).rotation.y=ang+Math.PI/2;const[t,bg,fg]=SL[k++];for(const sd of[-.18,.18])sign(t,x+Math.sin(ang)*sd,5.6,z+Math.cos(ang)*sd,ang,bg,fg,6.2,true)}
 const fl=canvasTex(64,48,g=>{g.fillStyle='#0057b7';g.fillRect(0,0,64,24);g.fillStyle='#ffd700';g.fillRect(0,24,64,24)});fl.wrapS=fl.wrapT=THREE.ClampToEdgeWrapping;
 DOORL.filter(()=>rr()<.08).forEach(d=>{/* щогла прапора — на стіні нижче за дах: будинок нижче по схилу може мати дах майже на рівні тротуару (автотест float_obj, 22.12) */let fy=5.6;if(HG&&d.b){fy=Math.min(5.6,baseH(d.b.p)+d.b.h-TH(d.x+d.nx*.9,d.z+d.nz*.9)-1.3);if(fy<3.2)return}const p=mesh(CYL6,mat(0x8a8f94),d.x+d.nx*.9,fy,d.z+d.nz*.9,.05,2.4,.05);p.userData.wallFlag=1;/* щогла на стіні (автотест float_obj шукає стіну поруч, навіть коли в будинку немає полігона колізії) */p.rotation.set(0,d.a,0,'YXZ');p.rotation.x=.7;const f=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1),new THREE.MeshLambertMaterial({map:fl,side:THREE.DoubleSide}));f.position.set(d.x+d.nx*1.6,fy+.6,d.z+d.nz*1.6);f.rotation.y=d.a+Math.PI/2;scene.add(f);FLAGS.push(f)})}
const FLAGS=[];
// воздушная тревога
const ALERT={on:false,end:0,next:0};let AC=null,SIREN=null;
/* після згортання на iPhone аудіоконтекст стає «interrupted» і resume() без дотику не спрацьовує; тому: пробуємо відновити при поверненні й на кожен дотик/клік, а якщо за 0,4 с так і не запрацював — створюємо контекст заново (звуки міста перебудуються самі) */
function newAC(){try{if(AC)AC.close()}catch(e){}AC=new(window.AudioContext||window.webkitAudioContext)();SND=null;SIREN=null}
function ensureAudio(){try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch(e){}try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();return}if(AC.state!=='running'&&!document.hidden){const p=AC.resume();const chk=()=>{if(AC.state!=='running'&&!document.hidden)newAC()};if(p&&p.then)p.then(()=>setTimeout(chk,400),()=>newAC());else setTimeout(chk,400)}}catch(e){}}
document.addEventListener('visibilitychange',()=>{try{if(!AC)return;if(document.hidden)AC.suspend();else ensureAudio()}catch(e){}});addEventListener('pageshow',()=>ensureAudio());addEventListener('focus',()=>ensureAudio());
['keydown','mousedown','touchstart','touchend','click','pointerup'].forEach(ev=>addEventListener(ev,ensureAudio,{passive:true}));
function sirenOn(){if(!AC||SIREN)return;const o=AC.createOscillator(),l=AC.createOscillator(),lg=AC.createGain(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=700;l.frequency.value=.09;lg.gain.value=300;l.connect(lg);lg.connect(o.frequency);f.type='lowpass';f.frequency.value=1400;g.gain.value=0;g.gain.linearRampToValueAtTime(.05,AC.currentTime+2);o.connect(f);f.connect(g);g.connect(AC.destination);o.start();l.start();SIREN={o,l,g}}
function sirenOff(){if(!SIREN)return;const s=SIREN;SIREN=null;try{s.g.gain.linearRampToValueAtTime(0,AC.currentTime+1.5);setTimeout(()=>{s.o.stop();s.l.stop()},1700)}catch(e){}}
const absT=()=>S.day*1440+S.t;
function alertTick(){if(!S.alerts){if(ALERT.on){ALERT.on=false;sirenOff();$('alertbar').style.display='none'}return}const t=absT();if(!ALERT.next)ALERT.next=t+90+Math.random()*200;
 if(!ALERT.on&&t>=ALERT.next){ALERT.on=true;ALERT.end=t+50+Math.random()*70;big('ПОВІТРЯНА ТРИВОГА','#ff4040');sub('Повітряна тривога! Пройдіть в укриття — найближча станція метро позначена «М».');$('alertbar').style.display='block';sirenOn()}
 if(ALERT.on&&t>=ALERT.end){ALERT.on=false;ALERT.next=t+240+Math.random()*420;big('ВІДБІЙ ТРИВОГИ','#7CFC5A');$('alertbar').style.display='none';sirenOff()}}

const LM=[];
const SIGNOCC={};function placeVenues(){const AWN=[];/* вивіски кафе, ресторанів і барів — під ними маркізи (06s-sumska.js) */const COL={cafe:['#5a3a26','#fff'],restaurant:['#5a1b14','#f3d9a4'],fast_food:['#c0392b','#fff'],bank:['#0b6e4f','#fff'],pharmacy:['#1e8c3a','#fff'],post_office:['#da291c','#fff'],bar:['#2b2b2b','#f2b705'],pub:['#2b2b2b','#f2b705']};
 const ACT={cafe:[['Кофе',-75,{en:15,fo:3}],['Кофе и десерт',-160,{en:15,fo:18}]],restaurant:[['Обед',-450,{fo:60,en:5}]],fast_food:[['Перекусить',-160,{fo:42}]],bar:[['Посидеть с друзьями',-220,{t:60,fo:10,en:-5}]],pub:[['Пиво с друзьями',-220,{t:60,fo:10,en:-5}]],pharmacy:[['Витамины',-120,{en:12}]],'shop:convenience':[['Продукты и перекус',-140,{fo:30}]],'shop:bakery':[['Пирожок',-45,{fo:18}]],'shop:beverages':[['Чай с собой',-40,{en:5}]],'shop:kiosk':[['Перекус в киоске',-60,{fo:15}]]};
 /* заклад, названий лише будівлею OSM (ресторан «Нікас» на Університетській, 2; KASKAD, AVATR…), без точки poi: вивіска з назви будівлі на стіні до найближчої дороги — інакше місце є, а вигляду нема (owl 28.12 «Тут ресторан Никас должен быть», тест venue_signs) */
 const VPTS=D.pts.slice();window.__venB=[];for(const b of D.b){if(b.part||!b.n||!/^(commercial|retail)$/.test(b.k||'')||/^Пам/.test(b.n))continue;const cx=b.p.reduce((s,q)=>s+q[0],0)/b.p.length,cz=b.p.reduce((s,q)=>s+q[1],0)/b.p.length;if(D.pts.some(p=>p.t==='poi'&&p.n&&(pip(p.x,p.z,b.p)||p.n===b.n&&Math.hypot(p.x-cx,p.z-cz)<40)))continue;
  let bq=null,bc=1e9;for(let i=0,j=b.p.length-1;i<b.p.length;j=i++){const[ax,az]=b.p[j],[bx,bz]=b.p[i],L=Math.hypot(bx-ax,bz-az);if(L<4)continue;let nx=-(bz-az)/L,nz=(bx-ax)/L;const mx=(ax+bx)/2,mz=(az+bz)/2;if(pip(mx+nx*.5,mz+nz*.5,b.p)){nx=-nx;nz=-nz}const ce=carEdge(mx+nx*1.5,mz+nz*1.5);if(ce<bc){bc=ce;bq=[mx+nx*.3,mz+nz*.3]}}
  if(bq){const q={x:bq[0],z:bq[1],t:'poi',nosign:b.n==='Нікас'?1:0/* свою вивіску й літери малює nikas() */,n:b.n,a:/[Рр]естор|Restaurant|^Нікас$/.test(b.n)?'restaurant':/[Гг]отел|Hotel/.test(b.n)?'hotel':undefined,ad:b.ad};VPTS.push(q);window.__venB.push(q)}}
 for(const p of VPTS){if(p.t!=='poi'||!p.n)continue;let best=null,bd=20;const c=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const g=GRID.get(gk(Math.floor(p.x/CS)+i,Math.floor(p.z/CS)+j));if(g)c.push(...g)}
  for(const o of new Set(c))for(let i=0,j=o.p.length-1;i<o.p.length;j=i++){const[d,px,pz]=segD(p.x,p.z,o.p[j][0],o.p[j][1],o.p[i][0],o.p[i][1]);if(d<bd){bd=d;best={o,px,pz,ax:o.p[j][0],az:o.p[j][1],bx:o.p[i][0],bz:o.p[i][1]}}}
  if(!best)continue;let ex=best.bx-best.ax,ez=best.bz-best.az;const L=Math.hypot(ex,ez)||1;let nx=-ez/L,nz=ex/L;if(pip(best.px+nx*.5,best.pz+nz*.5,best.o.p)){nx=-nx;nz=-nz}
  const[bg,fg]=COL[p.a]||['#22303e','#fff'];
  // вивіска як справжня: над вітриною першого поверху, по ширині назви (до 5 м), у межах стіни, без накладання на сусідні вивіски — інакше зсуваємо вздовж стіни, а якщо місця немає, не вішаємо
  /* одноповерхові заклади (OSM levels=1, 3,3 м — 129 вивісок по місту) теж з вивіскою: нижче, під дахом; раніше будинки нижче 5 м пропускались — ні вивіски, ні дії (тест venue_signs) */if(best.o.h<2.7)continue;best.o.shop=1;const w=Math.min(5,Math.max(2,1.3+p.n.length*.27));let sx=best.px+nx*.1,sz=best.pz+nz*.1;
  {const ux=ex/L,uz=ez/L;const key=best.ax+','+best.az+'|'+best.bx+','+best.bz;const occ=SIGNOCC[key]||(SIGNOCC[key]=[]);const t0=(best.px-best.ax)*ux+(best.pz-best.az)*uz;let tt=null;
   for(const dt of[0,.5,-.5,1,-1,1.5,-1.5,2,-2,2.5,-2.5,3,-3,4,-4,5,-5]){const t=t0+dt;if(t-w/2<.4||t+w/2>L-.4)continue;if(occ.some(([a,b2])=>t+w/2+.3>a&&t-w/2-.3<b2))continue;tt=t;break}
    if(tt!=null){sx=best.ax+ux*tt+nx*.1;sz=best.az+uz*tt+nz*.1;/* вивіска не вище за дах: на схилі вулиця може бути майже на рівні даху (будинок нижче по схилу) — тоді знижуємо, а якщо стіни над тротуаром < 2,4 м — не вішаємо (автотест float_obj, 22.12) */let sy=Math.min(3.55,best.o.h-.75);if(HG){const room=baseH(best.o.p)+best.o.h-TH(sx,sz);sy=Math.min(3.55,room-.75);if(sy<1.9)continue}occ.push([tt-w/2,tt+w/2]);if(!p.nosign){signX(p.n,sx,sy,sz,Math.atan2(nx,nz),bg,fg,w,undefined,.1);if(/^(cafe|restaurant|bar|pub|fast_food|ice_cream)$/.test(p.a||''))AWN.push({x:sx,z:sz,nx,nz,ux,uz,y:sy,w,t:tt,L,key,a:p.a,n:p.n})}}}
  const acts=/Буфет/.test(p.n||'')?[['Квадратна піца',-45,{fo:25}],['Піца і томатний сік',-70,{fo:28,en:5}],['Окрошка в склянці',-55,{fo:15}]]:p.a==='post_office'&&/Нова пошта|Укрпошта|Meest/.test(p.n)?[['Взять посылку (миссия)',0,{mission:1}]]:/coworking/i.test(p.n)?[['Фриланс 3 ч (+1100₴)',1100,{t:180,en:-15}],['Кофе',-80,{en:15}]]:(SHOPCAT[p.a]||[])[1]||ACT[p.a]||[['Осмотреться',0,{t:5}]];
  if(acts)Z.push({name:p.n,x:sx+nx*1.6,z:sz+nz*1.6,acts,a:p.a,oh:p.oh,ad:p.ad})}
 try{sumskaAwnings(AWN)}catch(e){console.error(e)}}
// граф дорог
/* пішоходи не виходять на проїжджу частину: ділянки доріжок, що лежать на дорозі без переходу (вузол crossing з OSM ≤6 м), вирізаються — доріжка розпадається на шматки */
/* тротуари вздовж вулиць як маршрути пішоходів (у OSM тротуари здебільшого не окремими лініями): осі тротуарів обабіч доріг, без 7 м біля перехресть */
function sidewalkWays(){const out=[];let k=0;for(const r of D.roads){if(r.t==='service'||!r.w||r.p.length<2||!['primary','secondary','tertiary','residential','unclassified','living_street','trunk'].includes(r.t))continue;
 for(const side of[-1,1]){const ln=offsetLine(r.p,side*(r.w/2+1.9));let L=0;const cum=[0];for(let i=1;i<ln.length;i++){L+=Math.hypot(ln[i][0]-ln[i-1][0],ln[i][1]-ln[i-1][1]);cum.push(L)}if(L<20)continue;
  const pts=[];const at=t=>{let i=1;while(i<cum.length-1&&cum[i]<t)i++;const f=(t-cum[i-1])/((cum[i]-cum[i-1])||1);return[ln[i-1][0]+(ln[i][0]-ln[i-1][0])*f,ln[i-1][1]+(ln[i][1]-ln[i-1][1])*f]};
  /* точка тротуару годиться, лише якщо сама не на проїжджій частині і за 3 м назовні немає іншої проїжджої частини (між половинами дороги — розділювальна смуга, не тротуар) */
  const runs=[];let cur=[];for(let t=7;t<=L-7;t+=6){const q=at(t);let bd=1e9,nx=0,nz=0;for(let i=1;i<r.p.length;i++){const[d,px,pz]=segD(q[0],q[1],r.p[i-1][0],r.p[i-1][1],r.p[i][0],r.p[i][1]);if(d<bd){bd=d;nx=(q[0]-px)/(d||1);nz=(q[1]-pz)/(d||1)}}
   const ok=(x,z)=>roadDist(x,z)>=1&&!inFill(x,z)&&roadDist(x+nx*3,z+nz*3)>=0&&!rvIn(x,z)&&!(MEDIAN.length&&inMedian(x,z));
   /* там, де бруківка проїжджої частини чи парковка ширші за смуги OSM, тротуар — за їхнім краєм (до 10 м далі) */let good=false;for(let e=0;e<=10;e+=1){const x=q[0]+nx*e,z=q[1]+nz*e;if(inSett(x,z)||inPark(x,z))continue;if(ok(x,z)){q[0]=x;q[1]=z;good=true}break}
   /* відрізок між сусідніми точками не зрізає вигин дороги: середину відсуваємо від проїжджої частини */if(good&&cur.length){const a=cur[cur.length-1],m=[(a[0]+q[0])/2,(a[1]+q[1])/2],rd=roadDist(m[0],m[1]);if(rd<1){let mx=0,mz=0,bd=1e9;for(let i=1;i<r.p.length;i++){const[d,px,pz]=segD(m[0],m[1],r.p[i-1][0],r.p[i-1][1],r.p[i][0],r.p[i][1]);if(d<bd){bd=d;mx=(m[0]-px)/(d||1);mz=(m[1]-pz)/(d||1)}}m[0]+=mx*(1.2-rd);m[1]+=mz*(1.2-rd);if(ok(m[0],m[1])&&!inSett(m[0],m[1])&&!inPark(m[0],m[1]))cur.push(m)}}if(good)cur.push(q);else{if(cur.length>=3)runs.push(cur);cur=[]}}if(cur.length>=3)runs.push(cur);
  for(const pts of runs){k++;out.push({p:pts,t:'footway',r:pts.map((q,i)=>'sw'+k+'_'+i)})}}}return out}
/* суцільний асфальт між лініями доріг (D.fill) — це теж проїжджа частина: пішоходи там не ходять */let FILLG=null;function inFill(x,z){if(!FILLG){FILLG=new Map();for(const[fx,fz]of(fillPrune()||[])){const k=Math.floor(fx/2)+','+Math.floor(fz/2);(FILLG.get(k)||FILLG.set(k,[]).get(k)).push([fx,fz])}}const i=Math.floor(x/2),j=Math.floor(z/2);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=FILLG.get((i+a)+','+(j+b));if(L)for(const[fx,fz]of L)if(Math.abs(fx-x)<=1.05&&Math.abs(fz-z)<=1.05)return true}return false}
/* брукована проїжджа частина OSM (area:highway з surface=sett — майдан Свободи тощо) і парковки: це дорога й місця для машин, не тротуар (користувач 20.12: «тут вони йдуть прямо по дорозі, це дорога і парковочні місця») */let SETG=null;function inArT(x,z,t){if(!SETG){SETG={};for(const k of['sett','parking']){const G=new Map();for(const a of D.areas){if(a.t!==k)continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[px,pz]of a.p){x0=Math.min(x0,px);x1=Math.max(x1,px);z0=Math.min(z0,pz);z1=Math.max(z1,pz)}for(let i=Math.floor(x0/20);i<=Math.floor(x1/20);i++)for(let j=Math.floor(z0/20);j<=Math.floor(z1/20);j++){const q=gk(i,j);(G.get(q)||G.set(q,[]).get(q)).push(a)}}SETG[k]=G}}const L=SETG[t].get(gk(Math.floor(x/20),Math.floor(z/20)));if(L)for(const a of L)if(pip(x,z,a.p))return true;return false}
function inSett(x,z){return inArT(x,z,'sett')}function inPark(x,z){return inArT(x,z,'parking')}
/* смуга розміченого переходу OSM (footway=crossing): тротуар під нею не малюємо */let CXS=null;function onCX(x,z){if(!CXS){CXS=[];for(const f of D.paths)if(f.cx===1)for(let i=1;i<f.p.length;i++)CXS.push([f.p[i-1],f.p[i],i===1,i===f.p.length-1])}for(const[a,b,ea,eb]of CXS){if(Math.abs(a[0]-x)>40&&Math.abs(b[0]-x)>40)continue;const[d,px,pz]=segD(x,z,a[0],a[1],b[0],b[1]);if(d<1.6){/* не кінці лінії (там тротуар біля бордюру) */const da=Math.hypot(px-a[0],pz-a[1]),db=Math.hypot(px-b[0],pz-b[1]);if((!ea||da>2)&&(!eb||db>2))return true}}return false}
function safePaths(list){const CR=new Map();for(const q of D.pts)if(q.t==='cross'){const k=Math.floor(q.x/10)+','+Math.floor(q.z/10);(CR.get(k)||CR.set(k,[]).get(k)).push(q)}
 const nearX=(x,z)=>{const i=Math.floor(x/10),j=Math.floor(z/10);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=CR.get((i+a)+','+(j+b));if(L)for(const q of L)if(Math.hypot(q.x-x,q.z-z)<6)return true}return false};
 const out=[];for(const w of list){if(!w.r||w.p.length<2){out.push(w);continue}const sw=String(w.r[0]).startsWith('sw');let cur=null;for(let i=1;i<w.p.length;i++){const a=w.p[i-1],b=w.p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L));let bad=false;
   for(let k=0;k<=n&&!bad;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;if((roadDist(x,z)<-.4||inFill(x,z)||inSett(x,z)||(sw&&inPark(x,z))||(D.isl&&D.isl.some(o=>pip(x,z,o.p))))&&!nearX(x,z))bad=true}
   if(bad){if(cur&&cur.p.length>1)out.push(cur);cur=null;continue}if(!cur)cur={...w,p:[a],r:[w.r[i-1]]};cur.p.push(b);cur.r.push(w.r[i])}if(cur&&cur.p.length>1)out.push(cur)}return out}
function graph(list){const node=new Map();list.forEach((w,wi)=>{if(!w.r)return;w.r.forEach((id,i)=>{if(!node.has(id))node.set(id,[]);node.get(id).push([wi,i])})});return{list,node}}

// ================= ЛЮДИ =================
// человек: пальто-лате, плечи, шея, голова с ушами и носом, кисти, ботинки; суставы для анимации
const PG={};function pgeo(){if(PG.coat)return PG;const L=(pts,n)=>new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),n||14);
 PG.coat=L([[0,-.02],[.2,-.02],[.205,.12],[.19,.32],[.2,.48],[.215,.56],[.2,.62],[.12,.66],[0,.67]]);PG.coatF=L([[0,-.5],[.24,-.5],[.215,-.2],[.19,.1],[.19,.32],[.2,.48],[.215,.56],[.2,.62],[.12,.66],[0,.67]]);PG.skirtM=L([[0,-.22],[.205,-.22],[.205,0],[0,0]]);
 PG.limb=new THREE.CylinderGeometry(1,.86,1,10);PG.ball=new THREE.SphereGeometry(1,12,9);PG.head=new THREE.SphereGeometry(1,16,12);
 PG.shoe=(()=>{const g=new THREE.SphereGeometry(1,10,8,0,Math.PI*2,0,Math.PI/2);g.scale(1,1,1);return g})();PG.collar=new THREE.TorusGeometry(.1,.035,6,14);return PG}

/* ресторан «Нікас» (Університетська, 2) — за фото owl 28.12 (сайт ресторану): одноповерховий павільйон, облицьований полірованим чорним гранітом, ступінчастий карниз
   з білими світловими смугами під кожним уступом, великі вітрини з теплим світлом між гранітними пілонами, великі літери NIKAS біля рогу, сіра маркіза «NIKAS RESTAURANT»
   над входом, уздовж довгого фасаду — тераса на гранітному цоколі зі скляною огорожею і плоским навісом. Раніше тут була сіра коробка з темними вікнами
   (owl 28.12 «Тут ресторан Никас должен быть», тест nikas) */
function nikas(b,cx,cz,o){const p=b.p,E0=EXB||0,H=4.9;
 const GRN=new THREE.MeshPhongMaterial({shininess:90,specular:0x5a5a5e,map:canvasTex(256,256,(c,w,h)=>{c.fillStyle='#1c1d20';c.fillRect(0,0,w,h);for(let k=0;k<3600;k++){const v=Math.random()<.8?48+Math.random()*44|0:160+Math.random()*90|0;c.fillStyle=`rgb(${v},${v},${v+4})`;c.fillRect(Math.random()*w,Math.random()*h,1+(Math.random()<.2),1)}c.fillStyle='rgba(0,0,0,.5)';c.fillRect(0,h-2,w,2);c.fillRect(w-2,0,2,h)})});GRN.map.wrapS=GRN.map.wrapT=THREE.RepeatWrapping;GRN.map.repeat.set(1/1.2,1/1.2);
 const LED=new THREE.MeshBasicMaterial({color:0xf6f3ec}),FR=mat(0x1c1d1f),AW=mat(0x45484b),RF=mat(0x2a2b2d),STL=mat(0x2f3134);
 const WIN=new THREE.MeshPhongMaterial({shininess:110,specular:0x9aa0a6,map:canvasTex(256,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3a2a1c');g.addColorStop(.55,'#5b4128');g.addColorStop(1,'#2a1f17');c.fillStyle=g;c.fillRect(0,0,w,h);
   /* лампи під стелею, столи й стільці силуетом, відблиск скла */for(let k=0;k<7;k++){const x=18+k*36+Math.random()*8,y=30+Math.random()*12;const r=c.createRadialGradient(x,y,1,x,y,22);r.addColorStop(0,'rgba(255,220,150,.95)');r.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=r;c.fillRect(x-22,y-22,44,44)}
   c.fillStyle='rgba(20,14,10,.8)';for(let k=0;k<5;k++){const x=10+k*52+Math.random()*10;c.fillRect(x,170,34,6);c.fillRect(x+14,176,6,40);c.fillRect(x-8,180,8,36);c.fillRect(x+34,180,8,36)}
   c.fillStyle='rgba(255,255,255,.10)';c.beginPath();c.moveTo(w*.15,0);c.lineTo(w*.35,0);c.lineTo(w*.05,h);c.lineTo(0,h);c.fill()},true),emissive:0x2b1e12});
 WIN.emissiveMap=WIN.map;
 extrude(p,THmin(p)-E0-.05,H,[RF,GRN]);if(o)o.h=H+1;
 /* ребра контуру: майже прямі сусідні — одна стіна */const E=[];for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],l=Math.hypot(C[0]-A[0],C[1]-A[1]);if(l<.01)continue;const e=E[E.length-1];if(e){const ux=e[1][0]-e[0][0],uz=e[1][1]-e[0][1],ul=Math.hypot(ux,uz);if(((C[0]-A[0])*ux+(C[1]-A[1])*uz)/(l*ul)>.985){e[1]=C;continue}}E.push([A,C])}
 const F=[];for(const[A,C]of E){const L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<1)continue;let nx=-(C[1]-A[1])/L,nz=(C[0]-A[0])/L;const mx=(A[0]+C[0])/2,mz=(A[1]+C[1])/2;if(pip(mx+nx*.4,mz+nz*.4,p)){nx=-nx;nz=-nz}F.push({A,C,L,cx:mx,cz:mz,nx,nz,rd:roadDist(mx+nx*4,mz+nz*4)})}
 /* фасади до вулиць — схід (Університетська) і північ; вхід — на найближчому до дороги довгому фасаді, тераса — на найдовшому з вуличних */
 const street=F.filter(f=>f.rd<14&&(f.nz<-.7||f.nx>.7));const ent=street.filter(f=>f.L>8).sort((a,b)=>a.rd-b.rd)[0],ter=street.filter(f=>f!==ent).sort((a,b)=>b.L-a.L)[0];
 window.__nikas={walls:F.length,street:street.length,ent:!!ent,ter:!!ter,glass:0,led:0,letters:0,awning:0};
 for(const f of F){const g=facGroup(f,0),W=f.L,lx=(x,z)=>[f.cx+f.nx*z+f.nz*x,f.cz+f.nz*z-f.nx*x];
  /* ступінчастий карниз: три уступи, під кожним — біла світлова смуга */for(const[y0,y1,dz]of[[H-.05,H+.35,.18],[H+.35,H+.7,.36],[H+.7,H+1.0,.54]]){mesh(BOX,GRN,0,(y0+y1)/2,dz/2-.06,W+dz*2,y1-y0,dz+.12,g);mesh(BOX,LED,0,y0-.02,dz-.03,W+dz*2-.04,.035,.05,g,1);window.__nikas.led++}
  if(!street.includes(f))continue;
  /* вітрини між гранітними пілонами; світлова смуга над вітринами */const n=Math.max(1,Math.round(W/3.6)),bw=W/n;
  for(let k=0;k<=n;k++)mesh(BOX,GRN,-W/2+k*bw,(H-.05)/2-.6,.1,.55,H-.05+1.2,.2,g);
  mesh(BOX,LED,0,3.92,.17,W-.2,.04,.05,g,1);
  for(let k=0;k<n;k++){const x=-W/2+(k+.5)*bw,[wx,wz]=lx(x,.3),gl=TH(wx,wz)-E0,y0=Math.max(.35,gl+.35);if(3.8-y0<1.2)continue;
   if(f===ent&&k===Math.floor(n/2)){/* вхід: скляні двері в темній рамі, маркіза з написом */mesh(BOX,FR,x,(Math.max(gl,0)+3.0)/2,.06,bw-.6,3.0-Math.max(gl,0),.1,g);mesh(BOX,WIN,x,(Math.max(gl,0)+2.55)/2+.02,.12,Math.min(1.9,bw-.9),2.5-Math.max(gl,0),.03,g);mesh(BOX,WIN,x,3.42,.12,bw-.7,.7,.03,g);
    const aw=new THREE.Mesh(BOX,AW);aw.position.set(x,3.05,.75);aw.scale.set(Math.min(3,bw-.4),.08,1.4);aw.rotation.x=.32;aw.castShadow=true;g.add(aw);mesh(BOX,AW,x,2.82,1.42,Math.min(3,bw-.4),.32,.04,g);
    const[sx,sz]=lx(x,1.47);sign('NIKAS RESTAURANT',sx,E0+2.82,sz,Math.atan2(f.nx,f.nz),'#45484b','#f2f2f2',Math.min(2.6,bw-.6),false);window.__nikas.awning++;
    const[zx,zz]=lx(x,2.2);window.__nikas.door=[zx,zz];continue}
   mesh(BOX,FR,x,(y0+3.8)/2,.05,bw-.55,3.8-y0,.08,g);mesh(BOX,WIN,x,(y0+3.8)/2,.1,bw-.7,3.8-y0-.12,.03,g);mesh(BOX,FR,x,3.05,.12,bw-.7,.06,.04,g);window.__nikas.glass++}
  /* великі світлі літери NIKAS біля рогу — на фасаді з терасою */if(f===ter){const t=canvasTex(512,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#ffffff';c.font='600 112px "Helvetica Neue",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('NIKAS',w/2,h/2+4)},true);
   const ex=[f.A,f.C].map(q=>street.some(s=>s!==f&&Math.min(...[s.A,s.C].map(r=>Math.hypot(r[0]-q[0],r[1]-q[1])))<4)),u=(f.A[0]-f.cx)*f.nz-(f.A[1]-f.cz)*f.nx;let lxp=W/2-2.8;if(ex[0]&&!ex[1])lxp=Math.sign(u)*(W/2-2.8);else if(ex[1]&&!ex[0])lxp=-Math.sign(u)*(W/2-2.8);
   const lm=new THREE.Mesh(new THREE.PlaneGeometry(4.4,1.1),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));lm.position.set(lxp,H+.5,.6);g.add(lm);window.__nikas.letters++;
   nikasTerrace(E0,GRN,LED,STL)}}
}

/* літня тераса «Нікаса» (owl 28.12: «Там где обвел это летняя терраса никаса» — уся смуга між північним фасадом і тротуаром Бурсацького узвозу, від рогу Університетської до жовтого дому Бурсацький узвіз, 3; за фото ресторану): три уступи по схилу на гранітному цоколі,
   низький гранітний бортик зі скляною огорожею, широкий темний навіс на всю глибину на тонких стійках зі світловою смугою, під ним столики з кріслами й теплі лампи. Межі — з даних карти: від стіни до тротуару (дорога з z<1136), захід — до жовтого дому (x>28,7). Тест venue_signs (__nikas.terrace) */
function nikasTerrace(E0,GRN,LED,STL){const VT=VENUE_TERR[0],X0=VT.x0,X1=VT.x1,Z0=VT.z0,Z1=VT.z1,NS=3,sw=(X1-X0)/NS,D=Z1-Z0;
 const DECK=mat(0x8a7a68),GLS=new THREE.MeshPhongMaterial({color:0xc9d6dc,transparent:true,opacity:.26,shininess:120,specular:0xffffff,depthWrite:false}),CAN=mat(0x252628),CANU=new THREE.MeshLambertMaterial({color:0x3a2c1e,emissive:0x4a3420}),
  TG=new THREE.Group(),TAB=mat(0xe9e4da),CH=mat(0x3b2f27),BUL=new THREE.MeshBasicMaterial({color:0xffd59a}),secs=[];let tables=0,bulbs=0;
 for(let s=0;s<NS;s++){const a=X0+s*sw,b=a+sw,cx=(a+b)/2,cz=(Z0+Z1)/2;let gmin=1e9,gmax=-1e9;for(let i=0;i<=6;i++)for(const z of[Z0,cz,Z1]){const h=TH(a+(b-a)*i/6,z);gmin=Math.min(gmin,h);gmax=Math.max(gmax,h)}const yf=gmax+.3;
  mesh(BOX,GRN,cx,(gmin-.15+yf)/2,cz,sw,yf-gmin+.15,D,TG);mesh(BOX,DECK,cx,yf+.01,cz,sw-.12,.03,D-.12,TG,1);
  /* бортик і скло: спереду, а на крайніх уступах — і збоку; уступи між собою — сходинка цоколю */
  const edges=[[a,Z0,b,Z0]];if(s===0)edges.push([a,Z0,a,Z1]);if(s===NS-1)edges.push([b,Z0,b,Z1]);
  for(const[x0,z0,x1,z1]of edges){const L=Math.hypot(x1-x0,z1-z0),mx=(x0+x1)/2,mz=(z0+z1)/2,sx=Math.abs(x1-x0)>.1?L:.3,sz=Math.abs(z1-z0)>.1?L:.3;mesh(BOX,GRN,mx,yf+.18,mz,sx,.36,sz,TG);mesh(BOX,GLS,mx,yf+.36+.47,mz,sx>1?sx:.02,.94,sz>1?sz:.02,TG,1);mesh(BOX,STL,mx,yf+1.31,mz,sx>1?sx:.05,.04,sz>1?sz:.05,TG,1)}
  /* навіс на всю глибину, трохи на схил до тротуару, з білою смугою по краю; стійки спереду */const yc=yf+3.05;const cn=mesh(BOX,CAN,cx,yc,cz-.15,sw+.1,.16,D+.3,TG);cn.rotation.x=-.03;/* тепло освітлена стеля навісу знизу */const cu=mesh(BOX,CANU,cx,yc-.1,cz-.15,sw,.01,D+.2,TG,1);cu.rotation.x=-.03;mesh(BOX,LED,cx,yc-.1,Z0-.3,sw+.1,.04,.05,TG,1);
  const np=Math.max(2,Math.round(sw/3.3));for(let k=0;k<=np;k++){const x=a+.12+(sw-.24)*k/np;mesh(BOX,STL,x,yf+1.5,Z0+.12,.09,3.0,.09,TG)}
  /* столики (2 ряди) з кріслами й лампи під навісом */for(const zz of[Z0+1.9,Z0+4.6])for(let k=0;k<3;k++){const x=a+sw*(k+.5)/3;mesh(CYL8,TAB,x,yf+.75,zz,.42,.04,.42,TG);mesh(CYL8,STL,x,yf+.37,zz,.05,.74,.05,TG);for(const d of[-.62,.62]){mesh(BOX,CH,x+d,yf+.45,zz,.42,.06,.42,TG);mesh(BOX,CH,x+d*1.3,yf+.75,zz,.06,.6,.42,TG)}tables++;
   mesh(CYL8,BUL,x,yc-.55,zz,.09,.12,.09,TG,1);mesh(CYL8,STL,x,yc-.3,zz,.01,.45,.01,TG,1);bulbs++}
  addPoly([[a,Z0],[b,Z0],[b,Z1],[a,Z1]],yf+1.4-gmin,'Нікас, літня тераса');secs.push({x0:a,x1:b,z0:Z0,z1:Z1,yf,yc})}
 TG.userData.dr=1;scene.add(TG);/* висоти вже світові: dr — liftScene (05) не садить групу на рельєф ще раз */window.__nikas.terrace=secs;window.__nikas.tables=tables;window.__nikas.bulbs=bulbs}