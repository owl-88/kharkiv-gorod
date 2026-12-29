/* ===== Сумська: святкові розтяжки над дорогою (образці owl 29.12: «Сумская — перспектива вдоль улицы», «угловой фасад»).
   На справжній Сумській поперек дороги між будинками натягнуті троси: на них ажурні світлові панно з білих металевих завитків, під частиною —
   прапори України, між панно — підвісні ліхтарі. Троси вище за контактну мережу тролейбуса (5,9–6,7 м), чіпляються до стін будинків
   з обох боків (не до стовпів); де з якогось боку стіни немає (сквер, площа) — розтяжки немає. Абсолютні висоти (userData.dr), на рельєфі.
   Автотест sumska_decor (predeploy.page.js): є розтяжки, кожна між двома стінами, не нижче 7 м над дорогою і не крізь будинок. */
function sumskaDecor(){
 const R=D.roads.filter(r=>r.n==='Сумська вулиця'&&r.p&&r.p.length>1);const out={spans:0,panels:0,flags:0,lamps:0,list:[]};window.__sumDecor=out;if(!R.length)return;
 /* стіни — прямо з контурів будинків (не з сітки зіткнень: та будується квадратами і далеко від героя порожня); лише будинки від 10,5 м — трос нижче даху, а панно вище за контактну мережу */
 const BB=[];{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const r of R)for(const[x,z]of r.p){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  for(const b of D.b){if(b.part||b.hid||b.drop||!(b.h>=10.5)||!b.p||b.p.length<3)continue;let a0=1e9,a1=-1e9,c0=1e9,c1=-1e9;for(const[x,z]of b.p){a0=Math.min(a0,x);a1=Math.max(a1,x);c0=Math.min(c0,z);c1=Math.max(c1,z)}if(a1<x0-40||a0>x1+40||c1<z0-40||c0>z1+40)continue;BB.push([b,a0,a1,c0,c1])}}
 /* промінь від (cx,cz) у напрямку (dx,dz): відстань до першої стіни будинку */
 const ray=(cx,cz,dx,dz,maxD)=>{let best=null;const ex=cx+dx*maxD,ez=cz+dz*maxD,mnx=Math.min(cx,ex),mxx=Math.max(cx,ex),mnz=Math.min(cz,ez),mxz=Math.max(cz,ez);
  for(const[b,a0,a1,c0,c1]of BB){if(a1<mnx||a0>mxx||c1<mnz||c0>mxz)continue;const p=b.p;for(let i=0;i<p.length;i++){const A=p[i],B=p[(i+1)%p.length],qx=B[0]-A[0],qz=B[1]-A[1],den=dx*qz-dz*qx;if(Math.abs(den)<1e-9)continue;
   const t=((A[0]-cx)*qz-(A[1]-cz)*qx)/den,u=((A[0]-cx)*dz-(A[1]-cz)*dx)/den;if(t>0&&t<maxD&&u>=0&&u<=1&&(!best||t<best.d))best={d:t,o:b}}}return best};
 const side=(cx,cz,nx,nz,sg)=>{const h=ray(cx,cz,sg*nx,sg*nz,30);if(!h||h.d<4)return null;const d=h.d-.2;return{x:cx+sg*nx*d,z:cz+sg*nz*d,d:h.d,o:h.o}};
 const SP=36,cab=[],pan=[],flg=[],lmp=[],hang=[];const done=[];let k=0;
 for(const r of R){let acc=0;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux;
  for(let s0=(SP-acc%SP)%SP||SP*.5;s0<L;s0+=SP){let cx=a[0]+ux*s0,cz=a[1]+uz*s0;
   if(done.some(q=>Math.hypot(q[0]-cx,q[1]-cz)<SP*.7))continue;/* зустрічні гілки однієї вулиці — одна розтяжка */
   let A=null,B=null;/* між будинками бувають арки й провулки: зсуваємося вздовж вулиці до 12 м, поки з обох боків не знайдеться стіна */
   for(const off of[0,3,-3,6,-6,9,-9,12,-12]){const x=cx+ux*off,z=cz+uz*off;const a1=side(x,z,nx,nz,-1),b1=side(x,z,nx,nz,1);if(a1&&b1&&a1.d+b1.d<=40){A=a1;B=b1;cx=x;cz=z;break}if(!off){A=a1;B=b1}}if(!A||!B||A.d+B.d>40){(out.miss||(out.miss=[])).push([+cx.toFixed(0),+cz.toFixed(0),A?+A.d.toFixed(1):-1,B?+B.d.toFixed(1):-1]);continue}
   const g0=TH(cx,cz),ha=Math.min(A.o.h,B.o.h);const yc=g0+Math.min(11.5,Math.max(9.8,ha*.6));/* трос — 9,8–11,5 м над дорогою (до 0,6 висоти нижчого будинку): низ панно не нижче 7,4 м, над проводами тролейбуса */
   const ya=Math.max(yc+.35,TH(A.x,A.z)+9.8),yb=Math.max(yc+.35,TH(B.x,B.z)+9.8);
   done.push([cx,cz]);out.spans++;k++;
   /* трос з провисанням: 6 відрізків */const P=[];for(let j=0;j<=6;j++){const t=j/6,x=A.x+(B.x-A.x)*t,z=A.z+(B.z-A.z)*t,y=ya+(yb-ya)*t-.45*Math.sin(Math.PI*t);P.push([x,y,z])}
   for(let j=1;j<P.length;j++)cab.push(...P[j-1],...P[j]);
   const ang=Math.atan2(B.x-A.x,B.z-A.z);/* площина панно — уздовж троса */
   const w=Math.min(11,(A.d+B.d)*.5),yp=yc-.45-.1;/* низ провислого троса посередині */
   out.list.push({x:+cx.toFixed(1),z:+cz.toFixed(1),ax:+A.x.toFixed(1),az:+A.z.toFixed(1),bx:+B.x.toFixed(1),bz:+B.z.toFixed(1),y:+(yp-g0).toFixed(2),w:+w.toFixed(1),ya:+ya.toFixed(2),yb:+yb.toFixed(2),lo:0});const it=out.list[out.list.length-1];
   const at=t=>{const x=A.x+(B.x-A.x)*t,z=A.z+(B.z-A.z)*t;return[x,ya+(yb-ya)*t-.45*Math.sin(Math.PI*t),z]};
   if(k%3===1){/* ажурне панно 1,7 м заввишки на двох підвісах */pan.push([cx,yp-.95,cz,ang,w]);out.panels++;it.lo=+(yp-1.8-g0).toFixed(2);
    for(const o of[-.42,.42]){const x=cx+Math.sin(ang)*w*o,z=cz+Math.cos(ang)*w*o;hang.push(x,yp,z,x,yp-.12,z)}}
   else if(k%3===2){/* прапори на тросі: два, ближче до боків */it.lo=99;for(const t of[.33,.67]){const[x,y,z]=at(t);flg.push([x,y-.7,z,ang]);out.flags++;it.lo=Math.min(it.lo,+(y-1.3-TH(x,z)).toFixed(2))}}
   else{/* підвісні ліхтарі: два на розтяжку */it.lo=99;for(const t of[.3,.7]){const[x,y,z]=at(t);it.lo=Math.min(it.lo,+(y-.66-TH(x,z)).toFixed(2));hang.push(x,y,z,x,y-.5,z);lmp.push([x,y-.5,z]);out.lamps++}}}
  acc+=L}}
 const DR=o=>{o.userData.dr=1;scene.add(o);return o};
 if(cab.length){const ls=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(cab.concat(hang),3)),wireMat(0x26282a));ls.onBeforeRender=wireUpd;ls.userData.sumDecor=1;DR(ls)}
 /* ажур: білі металеві завитки з дрібними лампочками, на прозорому тлі */
 const orn=canvasTex(1024,160,(q,W,H)=>{q.clearRect(0,0,W,H);q.strokeStyle='#f4f1ea';q.lineCap='round';
  q.lineWidth=5;q.strokeRect(6,8,W-12,H-16);q.lineWidth=3;q.beginPath();q.moveTo(6,H/2);q.lineTo(W-6,H/2);q.stroke();
  const cell=W/8;for(let i=0;i<8;i++){const x0=i*cell,cx=x0+cell/2,cy=H/2,sg=i%2?1:-1;q.lineWidth=4;
   /* дві спіралі-завитки, як на фото: S-подібна лінія з закрученими кінцями */q.beginPath();for(let t=0;t<=1.001;t+=.02){const a=t*Math.PI*3.2,rr=8+t*42;q.lineTo(cx-cell*.22+Math.cos(a)*rr*.9,cy+sg*Math.sin(a)*rr*.55)}q.stroke();
   q.beginPath();for(let t=0;t<=1.001;t+=.02){const a=t*Math.PI*3.2,rr=8+t*42;q.lineTo(cx+cell*.22-Math.cos(a)*rr*.9,cy-sg*Math.sin(a)*rr*.55)}q.stroke();
   q.lineWidth=2.5;q.beginPath();q.moveTo(x0+6,12);q.quadraticCurveTo(cx,cy*1.3,x0+cell-6,12);q.stroke();q.beginPath();q.moveTo(x0+6,H-12);q.quadraticCurveTo(cx,cy*.7,x0+cell-6,H-12);q.stroke()}
  q.fillStyle='#fffbe8';for(let x=14;x<W-8;x+=18){q.beginPath();q.arc(x,10,2.6,0,7);q.fill();q.beginPath();q.arc(x,H-10,2.6,0,7);q.fill()}});
 const PM=new THREE.MeshBasicMaterial({map:orn,transparent:true,alphaTest:.35,side:THREE.DoubleSide,color:0xd9d6cf,fog:true});PM.userData.sumOrn=1;
 if(pan.length){const im=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),PM,pan.length);const o=new THREE.Object3D();
  pan.forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.rotation.set(0,q[3]-Math.PI/2,0);o.scale.set(q[4],1.7,1);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.userData.sumDecor=1;DR(im)}
 /* прапор України 1,8×1,2 м, двобічний; трохи похилий від вітру */
 const FT=canvasTex(64,42,(q,W,H)=>{q.fillStyle='#0057b7';q.fillRect(0,0,W,H/2);q.fillStyle='#ffd700';q.fillRect(0,H/2,W,H/2)});
 if(flg.length){const im=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.8,1.2),new THREE.MeshLambertMaterial({map:FT,side:THREE.DoubleSide}),flg.length);const o=new THREE.Object3D();
  flg.forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.rotation.set(0,q[3]-Math.PI/2,.06);o.scale.set(1,1,1);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.userData.sumDecor=1;DR(im)}
 /* підвісний ліхтар: темний ковпак і світла лампа знизу */
 if(lmp.length){const cap=new THREE.InstancedMesh(new THREE.CylinderGeometry(.12,.42,.32,10,1,true),pbrMat(0x2d3034,{metalness:.6,roughness:.45,side:THREE.DoubleSide}),lmp.length),bulb=new THREE.InstancedMesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({color:0xfff1cf}),lmp.length);const o=new THREE.Object3D();
  lmp.forEach((q,i)=>{o.position.set(q[0],q[1]-.16,q[2]);o.updateMatrix();cap.setMatrixAt(i,o.matrix);o.position.set(q[0],q[1]-.3,q[2]);o.updateMatrix();bulb.setMatrixAt(i,o.matrix)});for(const m of[cap,bulb]){m.userData.sumDecor=1;DR(m)}}
}
/* ===== Сумська: маркізи над кафе, ресторанами й барами (образці owl 29.12: «фасад, навіс і кіоск», «історичний фасад, навіс і кіоск «Кисет»»).
   Над вітриною першого поверху — похилий тканинний навіс (червоний, як на фото; у частини кафе бордовий чи темно-зелений) з фестончастим краєм.
   Кріпиться до стіни під вивіскою, виходить над тротуар до 2,2 м, але не над проїжджу частину; низ краю не нижче 2,2 м над тротуаром — люди проходять під ним.
   Лише вздовж Сумської (до 40 м від осі), де вивіска закладу вже висить. Абсолютні висоти (userData.dr). Автотест sumska_decor перевіряє і маркізи. */
function sumskaAwnings(V){const out=window.__sumAwn={n:0,list:[],skip:[]};if(!V||!V.length)return;
 const R=D.roads.filter(r=>r.n==='Сумська вулиця'&&r.p&&r.p.length>1);if(!R.length)return;
 const dS=(x,z)=>{let b=1e9;for(const r of R)for(let i=1;i<r.p.length;i++)b=Math.min(b,segD(x,z,r.p[i-1][0],r.p[i-1][1],r.p[i][0],r.p[i][1])[0]);return b};
 const occ={},cp=[],cc=[],vp=[],vu=[],vc=[],val=[],col=new THREE.Color();
 for(const v of V){if(dS(v.x,v.z)>40)continue;
  const g=TH(v.x,v.z),yb=g+v.y-v.w/8-.12;if(yb-g<2.75){out.skip.push([+v.x.toFixed(0),+v.z.toFixed(0),'низько']);continue}
  /* ширина — трохи ширша за вивіску, у межах стіни; сусідні маркізи на одній стіні не накладаються */
  const hw=Math.min(v.w/2+.6,v.t-.15,v.L-v.t-.15);if(hw<1.2){out.skip.push([+v.x.toFixed(0),+v.z.toFixed(0),'вузько']);continue}
  const o=occ[v.key]||(occ[v.key]=[]);if(o.some(([a,b])=>v.t+hw>a&&v.t-hw<b)){out.skip.push([+v.x.toFixed(0),+v.z.toFixed(0),'сусід']);continue}
  /* виліт над тротуар: від 2,2 м до 1,2 м, поки кінець не відступить від проїжджої частини на 0,4 м */
  let dep=0;for(let d=2.2;d>=1.2;d-=.2){let ok=true;for(const s of[-1,0,1]){const x=v.x+v.nx*d+v.ux*hw*s,z=v.z+v.nz*d+v.uz*hw*s;if(carEdge(x,z)<.4){ok=false;break}}if(ok){dep=d;break}}
  if(!dep){out.skip.push([+v.x.toFixed(0),+v.z.toFixed(0),'дорога']);continue}
  const yf=yb-.26-dep*.04;let gmax=-1e9;for(const s of[-1,1]){const x=v.x+v.nx*dep+v.ux*hw*s,z=v.z+v.nz*dep+v.uz*hw*s;gmax=Math.max(gmax,TH(x,z))}
  const vh=yf-.42-gmax>=2.2?.42:.28;if(yf-vh-gmax<2.2){out.skip.push([+v.x.toFixed(0),+v.z.toFixed(0),'низько']);continue}
  o.push([v.t-hw,v.t+hw]);
  const h=signHash(v.n||'a');col.set(v.a==='cafe'&&h%3===1?0x5e1a1f:v.a==='cafe'&&h%3===2?0x284032:0x8e1c17);
  const P=(s,d,y)=>[v.x-v.nx*.08+v.nx*d+v.ux*hw*s,y,v.z-v.nz*.08+v.nz*d+v.uz*hw*s];
  const b0=P(-1,0,yb),b1=P(1,0,yb),f0=P(-1,dep,yf),f1=P(1,dep,yf);
  /* полотно: два трикутники; темніше знизу (тінь) — вершинні кольори */
  for(const q of[b0,f0,f1,b0,f1,b1])cp.push(...q);for(let i=0;i<6;i++){const k=i===1||i===2||i===4?1:.82;cc.push(col.r*k,col.g*k,col.b*k)}
  /* фестончастий край 0,28–0,42 м з назвою закладу (як на Сумській) — окремо для кожної маркізи; бокові клини між стіною й краєм — спільні */
  const e0=[f0[0],f0[1]-vh,f0[2]],e1=[f1[0],f1[1]-vh,f1[2]];val.push({q:[f0,e0,e1,f1],c:col.getHexString(),n:v.n||'',w:hw*2,h:vh});
  for(const[b,f,e]of[[b0,f0,e0],[b1,f1,e1]]){const bl=[b[0],b[1]-.24,b[2]];for(const q of[b,bl,e,b,e,f])vp.push(...q);vu.push(0,.995,0,.9,1,.9,0,.995,1,.9,1,.995)}
  while(vc.length<vp.length)vc.push(col.r*.9,col.g*.9,col.b*.9);
  out.n++;out.list.push({x:+v.x.toFixed(1),z:+v.z.toFixed(1),n:v.n,dep:+dep.toFixed(1),w:+(hw*2).toFixed(1),yb:+(yb-g).toFixed(2),yf:+(yf-vh-gmax).toFixed(2),f:[f0,f1].map(q=>[+q[0].toFixed(2),+q[2].toFixed(2)])})}
 if(!out.n)return;
 const DR=o=>{o.userData.dr=1;o.userData.sumDecor=1;scene.add(o);return o};
 const g1=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(cp,3)).setAttribute('color',new THREE.Float32BufferAttribute(cc,3));g1.computeVertexNormals();
 DR(new THREE.Mesh(g1,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
 /* фестони: білі зверху смуга й округлі зубці знизу, прозорість між зубцями */
 const FT=canvasTex(64,64,(q,W,H)=>{q.clearRect(0,0,W,H);q.fillStyle='#fff';q.fillRect(0,0,W,H*.62);q.beginPath();q.arc(W/2,H*.62,W*.5,0,Math.PI);q.fill();q.fillStyle='rgba(255,255,255,.55)';q.fillRect(0,H*.1,W,H*.06)});
 FT.wrapS=THREE.RepeatWrapping;
 const g2=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(vp,3)).setAttribute('uv',new THREE.Float32BufferAttribute(vu,2)).setAttribute('color',new THREE.Float32BufferAttribute(vc,3));g2.computeVertexNormals();
 DR(new THREE.Mesh(g2,new THREE.MeshLambertMaterial({map:FT,vertexColors:true,side:THREE.DoubleSide,alphaTest:.4})));
 for(const e of val){/* полотно краю: тло кольору маркізи, біла смужка, назва світлими літерами, зубці знизу */const W=512,H=Math.round(512*e.h/e.w)||40;
  const tx=canvasTex(W,Math.max(24,Math.min(128,H)),(q,W,H)=>{q.clearRect(0,0,W,H);const c='#'+e.c;const zh=H*.22,n=Math.max(4,Math.round(e.w/.45));q.fillStyle=c;q.fillRect(0,0,W,H-zh);
   for(let i=0;i<n;i++){q.beginPath();q.arc((i+.5)*W/n,H-zh,W/n/2,0,Math.PI);q.fill()}q.fillStyle='rgba(255,255,255,.85)';q.fillRect(0,H*.08,W,Math.max(1,H*.04));
   if(e.h>.3&&e.n){q.fillStyle='#f6efe2';let fs=H*.46;q.font='600 '+fs+'px Georgia,serif';while(q.measureText(e.n).width>W*.8&&fs>8){fs-=1;q.font='600 '+fs+'px Georgia,serif'}q.textAlign='center';q.textBaseline='middle';q.fillText(e.n,W/2,(H-zh)*.58)}});
  const[a,b,c,d]=e.q,g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3)).setAttribute('uv',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,1,0,1,1],2));g.computeVertexNormals();
  DR(new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:tx,side:THREE.DoubleSide,alphaTest:.4})))}}
