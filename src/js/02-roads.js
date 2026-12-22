
function ribbon(lines,y,mat2,vScale,discs,maxL){const pos=[],uv=[],idx=[];let n=0;
 for(const[pts0,w,yo,nd]of lines){/* дробимо на відрізки ≤4 м — стрічка лягає на рельєф, без горбів і пробоїн */const pts=[pts0[0]];for(let i=1;i<pts0.length;i++){const p=pts0[i-1],q=pts0[i],L=Math.hypot(q[0]-p[0],q[1]-p[1]),k=Math.ceil(L/4);for(let j=1;j<=k;j++)pts.push([p[0]+(q[0]-p[0])*j/k,p[1]+(q[1]-p[1])*j/k])}const yy=y+(yo||0);let dist=0;const base=n;for(let i=0;i<pts.length;i++){const[x,z]=pts[i];const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const L=Math.hypot(tx,tz)||1;tx/=L;tz/=L;
   let k=1;if(i>0&&i<pts.length-1){const ux=x-a[0],uz=z-a[1],ul=Math.hypot(ux,uz)||1;const c=(ux/ul)*tx+(uz/ul)*tz;k=Math.min(2.2,1/Math.max(.3,Math.sqrt((1+c)/2)))}
   const nx=-tz*w/2*k,nz=tx*w/2*k;if(i>0)dist+=Math.hypot(x-pts[i-1][0],z-pts[i-1][1]);pos.push(x+nx,yy,z+nz,x-nx,yy,z-nz);uv.push(0,dist/vScale,1,dist/vScale);
   if(i>0)idx.push(n-2,n,n-1,n-1,n,n+1);n+=2}
  if(discs&&pts.length>1){/* кругла латка на кінці — з тією ж текстурою, що й стрічка (продовження координат). Раніше вся латка брала один тексель (.25,.25) і на перехрестях лежали гладкі світлі кола (відео користувача 21.12, майдан Конституції). Для асфальту з розміткою — лише чиста смуга текстури між коліями, щоб розмітка не загиналась по колу */const clean=typeof roadT!=='undefined'&&mat2.map===roadT;
   for(const[ei,[x,z]]of[pts[0],pts[pts.length-1]].entries()){if(nd&(1<<ei))continue;/* обрізаний край (впирається в бруківку) — без круглої латки */const p0=ei?pts[pts.length-2]:pts[0],p1=ei?pts[pts.length-1]:pts[1];let tx=p1[0]-p0[0],tz=p1[1]-p0[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;const v0=ei?dist:0;
    const duv=(dx,dz)=>{const acr=-dx*tz+dz*tx,al=dx*tx+dz*tz;uv.push(clean?.25-acr/w*.08:.5-acr/w,(v0+al)/vScale)};const c=n;pos.push(x,yy-.002,z);duv(0,0);n++;for(let s=0;s<=10;s++){const a=s/10*Math.PI*2,dx=Math.cos(a)*w/2,dz=Math.sin(a)*w/2;pos.push(x+dx,yy-.002,z+dz);duv(dx,dz);if(s)idx.push(c,n,n-1);n++}}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(pos.length).map((v,i)=>i%3===1?1:0),3));g.setIndex(idx);
 let m0=null;for(const gg of drapeGeo(g,maxL||6)){const m=new THREE.Mesh(gg,mat2);m.receiveShadow=true;m.userData.dr=1;scene.add(m);m0=m0||m}return m0}
// перекрёстки: пятно асфальта без разметки (разметка обрывается перед перекрёстком) и скруглённые углы бордюра R≈5 м
function junctions(roads,y){const arms=new Map();
 const dirFrom=(pts,i,step)=>{let j=i,acc=0,px=pts[i][0],pz=pts[i][1];while(true){const k=j+step;if(k<0||k>=pts.length)break;acc+=Math.hypot(pts[k][0]-pts[j][0],pts[k][1]-pts[j][1]);j=k;if(acc>=6)break}if(j===i)return null;const dx=pts[j][0]-px,dz=pts[j][1]-pz,L=Math.hypot(dx,dz)||1;return{ux:dx/L,uz:dz/L,len:acc}};
 for(const r of roads){if(!r.r)continue;for(let i=0;i<r.r.length;i++){const id=r.r[i];for(const st of[-1,1]){const d=dirFrom(r.p,i,st);if(!d)continue;if(!arms.has(id))arms.set(id,{x:r.p[i][0],z:r.p[i][1],a:[]});arms.get(id).a.push({...d,w:r.w/2})}}}
 const polys=[];
 for(const J of arms.values()){if(J.a.length<3)continue;const A=J.a.map(o=>({...o,ang:Math.atan2(o.uz,o.ux)})).sort((p,q)=>p.ang-q.ang);const n=A.length,W=Math.max(...A.map(o=>o.w));const pts=[];
  for(let i=0;i<n;i++){const a=A[i],b=A[(i+1)%n];let wedge=b.ang-a.ang;if(wedge<=0)wedge+=Math.PI*2;
   const s1=Math.min(a.len*.45,Math.max(W,a.w)+1.5),s2=Math.min(b.len*.45,Math.max(W,b.w)+1.5);
   const nax=-a.uz,naz=a.ux,nbx=b.uz,nbz=-b.ux;// нормали к краям, смотрящие внутрь угла
   const e1x=J.x+nax*a.w,e1z=J.z+naz*a.w,e2x=J.x+nbx*b.w,e2z=J.z+nbz*b.w;
   if(wedge>Math.PI*.83||wedge<.35){pts.push([e1x+a.ux*s1,e1z+a.uz*s1],[e2x+b.ux*s2,e2z+b.uz*s2]);continue}
   // точка пересечения краёв (угол квартала)
   const den=a.ux*b.uz-a.uz*b.ux;if(Math.abs(den)<1e-4){pts.push([e1x+a.ux*s1,e1z+a.uz*s1],[e2x+b.ux*s2,e2z+b.uz*s2]);continue}
   const t=((e2x-e1x)*b.uz-(e2z-e1z)*b.ux)/den,cx=e1x+a.ux*t,cz=e1z+a.uz*t;
   const R=Math.min(3.5,a.len*.35,b.len*.35);const tA=Math.max(R,s1-t),tB=R;const p1=[cx+a.ux*Math.max(R,0),cz+a.uz*Math.max(R,0)],p2=[cx+b.ux*R,cz+b.uz*R];
   const far1=Math.max(t+R,s1),q1=[e1x+a.ux*far1,e1z+a.uz*far1];pts.push(q1);
   for(let k=0;k<=6;k++){const u=k/6,o=1-u;pts.push([o*o*p1[0]+2*o*u*cx+u*u*p2[0],o*o*p1[1]+2*o*u*cz+u*u*p2[1]])}
   const tb=((cx-e2x)*b.ux+(cz-e2z)*b.uz);const far2=Math.max(tb+R,s2);pts.push([e2x+b.ux*far2,e2z+b.uz*far2])}
  polys.push(pts.reverse())}
 if(polys.length)flat(polys,y,window.__JM||M_plain,9);return polys.length}
let splitAtJ=r=>[[r.p,1]];
// ограждения из OSM: металлические заборы (прутья), стены, подпорные стенки, живые изгороди, отбойники; через них не пройти
// заборы ставим только подтверждённые фото (номер ограды OSM → источник фото); стены, подпорные стенки, изгороди — по OSM
const FENCE_OK={};
// ділянки, де огорожу видно на фото: Бурсацький узвіз (чорна кована огорожа вздовж бульвару, фото 2020, Serhii Bobok)
const FENCE_ZONES=[[-112,1084,40,1121]];const inFZ=f=>FENCE_ZONES.some(([x1,z1,x2,z2])=>f.p.every(q=>q[0]>x1&&q[0]<x2&&q[1]>z1&&q[1]<z2));
function fences(list){if(!list.some(f=>f.sale)){const sl=D.areas.find(a=>a.t==='parking'&&Math.abs(a.p[0][0]+265.9)<.6&&Math.abs(a.p[0][1]-1098.1)<.6);if(sl)list.push({p:[[-265.8,1102.1],[-310.7,1103.4],[-310.8,1099.3],[-279.5,1098.5],[-265.9,1098.1]],k:'f',h:1.5,pit:true,mh:1.5,sale:1})}/* сітка 1,5 м навколо майданчика продажу авто (схід — в'їзд) */if(!list||!list.length)return;const MP=D.pts.filter(q=>q.t==='metro');const inZoo=f=>D.zoo&&f.p.every(q=>pip(q[0],q[1],D.zoo.p));list=list.filter(f=>!f.p.some(q=>MP.some(m=>Math.hypot(m.x-q[0],m.z-q[1])<9))&&!f.p.some(q=>Math.hypot(q[0]-355,q[1]-1362.5)<17));// стінку OSM навколо площі «Нікольського» замінено амфітеатром
 // огорожі OSM (barrier=fence) — реальні положення з карти; ріжемо їх там, де вони перетинали б проїжджу частину, і робимо хвіртки-проходи 3 м там, де через лінію йде тротуар/доріжка/сходи
 {const PS=[],PG=new Map();for(const r of D.paths){if(!/footway|path|steps|pedestrian/.test(r.t))continue;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],c=r.p[i];const k=gk(Math.floor((a[0]+c[0])/40),Math.floor((a[1]+c[1])/40));(PG.get(k)||PG.set(k,[]).get(k)).push([a,c])}}
  const cross=(a,b,c,d)=>{const d1=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),d2=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]),d3=(d[0]-c[0])*(a[1]-c[1])-(d[1]-c[1])*(a[0]-c[0]),d4=(d[0]-c[0])*(b[1]-c[1])-(d[1]-c[1])*(b[0]-c[0]);if(d1*d2>=0||d3*d4>=0)return null;const t=d3/(d3-d4);return t};
  const out=[];window.__fenOut=out;for(const f of list){if(f.k!=='f'||FENCE_OK[f.id]||inZoo(f)||inFZ(f)){out.push(f);continue}/* огорожі — у точних положеннях з OSM (barrier=fence); у проходах і на проїжджій частині — розриви */
   let cur=[];const flush=()=>{if(cur.length>1){let L=0;for(let i=1;i<cur.length;i++)L+=Math.hypot(cur[i][0]-cur[i-1][0],cur[i][1]-cur[i-1][1]);if(L>2.5)out.push({k:'f',h:f.h,id:f.id,p:cur})}cur=[]};
   const dense=[];for(let i=1;i<f.p.length;i++){const a=f.p[i-1],c=f.p[i],L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.ceil(L/1.5));for(let k=0;k<n;k++)dense.push([a[0]+(c[0]-a[0])*k/n,a[1]+(c[1]-a[1])*k/n])}dense.push(f.p[f.p.length-1]);
   /* огорожа OSM уздовж вулиці, що через неточну ширину дороги лягла на асфальт або тротуар, — зсуваємо до краю проїжджої частини (0,5 м від бордюру, за словами користувача — огорожа ближче до дороги), щоб вона йшла вздовж, а не зникала */for(let i=0;i<dense.length;i++){const q=dense[i];let r0=roadDist(q[0],q[1]);if(r0>=.5||r0<-8)continue;const A=dense[Math.max(0,i-1)],B=dense[Math.min(dense.length-1,i+1)];let sx=B[0]-A[0],sz=B[1]-A[1];const sl=Math.hypot(sx,sz)||1;sx/=sl;sz/=sl;for(let it=0;it<20&&r0<.5;it++){const gx=roadDist(q[0]+.4,q[1])-roadDist(q[0]-.4,q[1]),gz=roadDist(q[0],q[1]+.4)-roadDist(q[0],q[1]-.4),gl=Math.hypot(gx,gz);if(gl<1e-3)break;const ux=gx/gl,uz=gz/gl;if(Math.abs(ux*sx+uz*sz)>.45)break;/* лише огорожа, що йде вздовж дороги */q[0]+=ux*.5;q[1]+=uz*.5;r0=roadDist(q[0],q[1])}if(r0<.4)q.cut=1/* не вдалося відсунути (кінець огорожі, поворот) — тут розрив, а не косий шматок через тротуар */}
   const gap=new Array(dense.length).fill(false);for(let i=0;i<dense.length;i++)if(dense[i].cut)gap[i]=true;
   for(let i=1;i<dense.length;i++){const a=dense[i-1],c=dense[i];const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2;if(roadDist(mx,mz)<.4||(typeof inCWAll==='function'&&inCWAll(mx,mz,.3))){gap[i]=gap[i-1]=true;continue}/* і на асфальті площі-проїжджої частини (майдан Свободи, CWALL) */
    const k0=Math.floor(mx/40),k1=Math.floor(mz/40);for(let ii=-1;ii<=1;ii++)for(let jj=-1;jj<=1;jj++){const L=PG.get(gk(k0+ii,k1+jj));if(L)for(const[p1,p2]of L)if(cross(a,c,p1,p2)!=null){gap[i]=gap[i-1]=true;if(i>1)gap[i-2]=true;if(i+1<dense.length)gap[i+1]=true}}}
   {let FL=0;for(let i=1;i<f.p.length;i++)FL+=Math.hypot(f.p[i][0]-f.p[i-1][0],f.p[i][1]-f.p[i-1][1]);if(FL<40){gap.fill(false);for(let i=0;i<dense.length;i++)if(dense[i].cut)gap[i]=true;for(let i=1;i<dense.length;i++){const a=dense[i-1],c=dense[i],mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2;if(roadDist(mx,mz)<.4||(typeof inCWAll==='function'&&inCWAll(mx,mz,.3)))gap[i]=gap[i-1]=true}}}/* коротка огорожа (до 40 м, біля переходів) — суцільна, без «хвірток» */
   for(let i=0;i<dense.length;i++){if(gap[i]){flush();continue}cur.push(dense[i])}flush()}
  /* будь-яка огорожа чи стінка OSM (і невисокі стінки 'w', відбійники 'g'), що лягла на проїжджу частину глибше 0,3 м (смуга дороги або асфальт площі майдану), — розрив у цьому місці (автотест objects_on_road) */
  {const deepR=(x,z)=>roadDist(x,z)<-.3||carEdge(x,z)<-.3||(typeof inCWAll==='function'&&inCWAll(x,z,.3));const res=[];for(const f of out){if(inZoo(f)||FENCE_OK[f.id]){res.push(f);continue}let cur=[];const fl=()=>{if(cur.length>1)res.push(Object.assign({},f,{p:cur}));cur=[]};
   for(let i=0;i<f.p.length;i++){if(i===0){cur.push(f.p[0]);continue}const a=f.p[i-1],c=f.p[i],L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.ceil(L/.5));let bad=false;for(let k=0;k<=n&&!bad;k++){const t=k/n;if(deepR(a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t))bad=true}
    if(!bad){cur.push(c);continue}/* відрізок частково на дорозі — лишаємо шматки до/після, що не на дорозі */let lastOk=null;for(let k=0;k<=n;k++){const t=k/n,x=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t;const ok=!deepR(x,z)&&roadDist(x,z)>-.1&&carEdge(x,z)>-.1&&!(typeof inCWAll==='function'&&inCWAll(x,z,0));if(ok){if(!cur.length&&lastOk==null)cur.push([x,z]);lastOk=[x,z]}else{if(lastOk&&cur.length){cur.push(lastOk)}fl();lastOk=null}}if(lastOk){if(!cur.length)cur.push(lastOk);cur.push(c)}}fl()}out.length=0;out.push(...res)}
  list=out;window.__fenN=list.filter(f=>f.k==='f').length}// стенки подземных переходов из OSM заменены моделью входа в метро
 const barT=canvasTex(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,3,w,4);g.fillRect(0,h-9,w,4);for(let x=6;x<w;x+=16)g.fillRect(x,3,3,h-6);g.fillRect(0,0,7,h)},true);
 const fM=LITE?new THREE.MeshLambertMaterial({color:0x1e2721,map:barT,alphaTest:.5,side:THREE.DoubleSide}):LIN(new THREE.MeshStandardMaterial({color:0x1e2721,map:barT,alphaTest:.5,side:THREE.DoubleSide,metalness:.6,roughness:.5}));
 const solid={c:[.22,mat(0x9c9a95)]/* бетонний паркан */,w:[.35,mat(0xb8ab98)],r:[.45,mat(0x8f8e89)],h:[.9,mat(WINTER?0x34432f:0x2f5a2a)],g:[.12,mat(0x9ea3a8)]};
 const F=[],FM=[],SB={w:[],r:[],h:[],g:[],c:[]};
 /* огорожа вздовж спортмайданчика (pitch з OSM) — сітка ~3 м (Клочківська, за словами користувача) */const PIT=D.areas.filter(a=>a.t==='pitch');const nearPitch=f=>PIT.some(a=>{let c=0;for(const q of f.p){let dm=1e9;for(let i=0;i<a.p.length;i++){const A=a.p[i],B=a.p[(i+1)%a.p.length];dm=Math.min(dm,segD(q[0],q[1],A[0],A[1],B[0],B[1])[0])}if(dm<35)c++}return c>=Math.max(2,f.p.length*.6)});
 for(const f of list){const p=f.p;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)continue;
   const o=addPoly([a,b],f.h,null);o.tree=1;
   if(f.k==='f'){if(f.pit===undefined)f.pit=nearPitch(f);if(f.pit){FM.push([a,b,f.mh||3,L/3]);continue}const u=L/2.4;F.push([a,b,f.h,u])}else SB[f.k].push([a,b,f.k==='g'?.75:f.h])}}
 // заборы: вертикальная плоскость с текстурой прутьев
 if(F.length){const pos=[],uv=[];for(const[a,b,h,u]of F){pos.push(a[0],0,a[1],b[0],0,b[1],b[0],h,b[1],a[0],0,a[1],b[0],h,b[1],a[0],h,a[1]);uv.push(0,0,u,0,u,1,0,0,u,1,0,1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  for(const gg of drapeGeo(g,3)){gg.computeVertexNormals();const m=new THREE.Mesh(gg,fM);m.castShadow=true;m.userData.dr=1;scene.add(m)}}
 if(FM.length){const mt=canvasTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=1.3;for(let k=-w;k<w*2;k+=10){g.beginPath();g.moveTo(k,0);g.lineTo(k+h,h);g.stroke();g.beginPath();g.moveTo(k,h);g.lineTo(k+h,0);g.stroke()}g.lineWidth=4;g.strokeRect(0,0,w,h)},true);
  const mm=new THREE.MeshLambertMaterial({color:0x5d6a63,map:mt,transparent:true,alphaTest:.3,side:THREE.DoubleSide,depthWrite:true});const pos=[],uv=[];for(const[a,b,h,u]of FM){pos.push(a[0],0,a[1],b[0],0,b[1],b[0],h,b[1],a[0],0,a[1],b[0],h,b[1],a[0],h,a[1]);uv.push(0,0,u,0,u,1,0,0,u,1,0,1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));for(const gg of drapeGeo(g,3)){gg.computeVertexNormals();const m=new THREE.Mesh(gg,mm);m.userData.dr=1;scene.add(m)}}
 // стены, изгороди, отбойники — коробки вдоль линии
 for(const k in SB){if(!SB[k].length)continue;const[th,M]=solid[k];const pos=[];const Q=(A,B,C,D)=>pos.push(...A,...B,...C,...A,...C,...D);
  for(const[a,b,h]of SB[k]){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);const nx=-dz/L*th/2,nz=dx/L*th/2;const y0=k==='g'?.45:0;
   const a1=[a[0]+nx,a[1]+nz],a2=[a[0]-nx,a[1]-nz],b1=[b[0]+nx,b[1]+nz],b2=[b[0]-nx,b[1]-nz];
   Q([a1[0],y0,a1[1]],[b1[0],y0,b1[1]],[b1[0],h,b1[1]],[a1[0],h,a1[1]]);Q([b2[0],y0,b2[1]],[a2[0],y0,a2[1]],[a2[0],h,a2[1]],[b2[0],h,b2[1]]);Q([a1[0],h,a1[1]],[b1[0],h,b1[1]],[b2[0],h,b2[1]],[a2[0],h,a2[1]])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));
  for(const gg of drapeGeo(g,4)){gg.computeVertexNormals();const m=new THREE.Mesh(gg,M);m.castShadow=m.receiveShadow=true;m.userData.dr=1;scene.add(m)}}}
// ===== фасады конкретных домов по их собственным фото (Wikimedia Commons, 2018+) =====
// фото выпрямлено целиком и ложится ОДИН раз на всю длину уличного фасада; дворовые стены — штукатурка цвета дома
const HOUSEPH={
 'майдан Конституції, 7':{h:24,gf:.133,granite:1,key:'konst-7',src:'photos/konst-7.jpg',dir:[1,0],tile:{src:'photos/konst-7-tile.jpg',mw:10},wall:'#e9e6de'},
 'Сумська, 1':{clock:{u:.49,y:.205},gf:.29,key:'sumska-1',src:'photos/sumska-1.jpg',dir:[0,1],tile:{src:'photos/sumska-1-tile.jpg',mw:4.3},wall:'#d9c7ad'},
 'Сумська, 3':{gf:.4,faces:[{dir:[1,0],src:'photos/sumska-3.jpg'}],h:7.5,wall:'#d79a86'},
 'Сумська, 4':{gf:.22,at:[258,1098],faces:[{dir:[-1,0],src:'photos/sumska-4.jpg',uw:30,right:1}],h:14,wall:'#d8b77c'},
 'Сумська, 5':{gf:.22,faces:[{dir:[1,0],src:'photos/sumska-5.jpg',uw:17}],h:20.6,wall:'#cbb9a8'},
 'Сумська, 7/9':{gf:.36,faces:[{dir:[1,0],src:'photos/sumska-7.jpg',uw:36}],h:20.5,wall:'#b89a94'},
 'Сумська, 17':{gf:.25,faces:[{dir:[1,0],src:'photos/sumska-17.jpg',uw:20}],wall:'#c9b48e'},
 'Сумська, 19':{gf:.34,faces:[{dir:[1,0],src:'photos/sumska-19.jpg',uw:30}],h:16,wall:'#c8c0c4'},
 'Сумська, 23':{gf:.48,faces:[{dir:[1,0],src:'photos/sumska-23.jpg'}],h:10.5,wall:'#e2b98f'},
 'Сумська, 41':{gf:.3,faces:[{dir:[-.45,.89],src:'photos/sumska-41.jpg'}],h:16,wall:'#d9c4cf'},
 'Сумська, 57':{gf:.45,faces:[{dir:[.79,.61],src:'photos/sumska-57.jpg'}],h:12.5,wall:'#e3c27a'},
 'Сумська, 88':{gf:.34,faces:[{dir:[-.8,-.6],src:'photos/sumska-88.jpg'}],h:16,wall:'#7f9c8c'},
 'Григорія Сковороди, 7':{gf:.22,faces:[{dir:[.98,.19],src:'photos/skovorody-7.jpg'}],h:21,wall:'#e6d19c'},
 'Григорія Сковороди, 40':{gf:.25,faces:[{dir:[-.73,-.69],src:'photos/skovorody-40.jpg',uw:28}],h:18,wall:'#a9acab'},
 'Сумська, 2':{gf:.36,faces:[{dir:[-1,0],src:'photos/sumska-2-w.jpg'},{dir:[0,1],src:'photos/sumska-2-s.jpg'}],h:17.5,wall:'#b8c8c8'},
};// адрес OSM → {src, gf: доля высоты первого этажа в кадре, top: доля неба/крыши сверху, credit}
const HPTEX={};function housePhotoMat(key,src){if(HPTEX[key])return HPTEX[key];const t=new THREE.TextureLoader().load(src);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;const m=new THREE.MeshLambertMaterial({map:t});FMATS.push(m);return HPTEX[key]=m}
// рустованный серый гранит цоколя (горсовет и др. по фото): крупные блоки с глубокими швами, тёмные окна
let GRUST=null;function graniteRust(){if(GRUST)return GRUST;const t=canvasTex(512,128,(g,w,h)=>{const r=mulberry(77);g.fillStyle='#4a4b4c';g.fillRect(0,0,w,h);for(let y=0,row=0;y<h;y+=32,row++)for(let x=-(row%2)*40;x<w;x+=80){const v=96+r()*26;g.fillStyle=`rgb(${v},${v},${v+3})`;g.fillRect(x+3,y+3,74,26);for(let k=0;k<40;k++){g.fillStyle=`rgba(${r()<.5?0:255},${r()<.5?0:255},${r()<.5?0:255},.08)`;g.fillRect(x+3+r()*74,y+3+r()*26,3,3)}}
 for(let x=24;x<w;x+=128){g.fillStyle='#1c2229';g.fillRect(x,30,46,64);g.strokeStyle='#5a5c5e';g.lineWidth=4;g.strokeRect(x,30,46,64)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/8,1/3.3);GRUST=new THREE.MeshLambertMaterial({map:t});return GRUST}
// ===== КОНСТРУКТОР ФАСАДІВ (замість наклеєних фото): об'ємні вікна з рамами, підвіконнями й сандриками, арки, фронтони, пілястри, міжповерхові пояси,
// рустовка й «смугаста» рустовка, колонади, балкони, карниз і парапет. Параметри кожного будинку зчитані з фото 2018–2024 (фото — лише зразок, на стіни не клеїмо) =====
function oBox(G,ox,oy,oz,ux,uz,nx,nz,w,h,d,c){const hw=w/2,hh=h/2,hd=d/2;const P=(a,b2,e)=>[ox+ux*a+nx*e,oy+b2,oz+uz*a+nz*e];
 const F=[[[-hw,-hh,hd],[hw,-hh,hd],[hw,hh,hd],[-hw,hh,hd],[nx,0,nz]],[[hw,-hh,-hd],[-hw,-hh,-hd],[-hw,hh,-hd],[hw,hh,-hd],[-nx,0,-nz]],[[-hw,hh,hd],[hw,hh,hd],[hw,hh,-hd],[-hw,hh,-hd],[0,1,0]],[[-hw,-hh,-hd],[hw,-hh,-hd],[hw,-hh,hd],[-hw,-hh,hd],[0,-1,0]],[[hw,-hh,hd],[hw,-hh,-hd],[hw,hh,-hd],[hw,hh,hd],[ux,0,uz]],[[-hw,-hh,-hd],[-hw,-hh,hd],[-hw,hh,hd],[-hw,hh,-hd],[-ux,0,-uz]]];
 for(const f of F){const b0=G.pos.length/3;for(let k=0;k<4;k++){G.pos.push(...P(f[k][0],f[k][1],f[k][2]));G.nor.push(...f[4]);G.col.push(c[0],c[1],c[2])}G.idx.push(b0,b0+1,b0+2,b0,b0+2,b0+3)}}
function oQuad(G,ox,oy,oz,ux,uz,nx,nz,w,h,c){const b0=G.pos.length/3;for(const[a,b2]of[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]){G.pos.push(ox+ux*a,oy+b2,oz+uz*a);G.nor.push(nx,0,nz);G.col.push(c[0],c[1],c[2])}G.idx.push(b0,b0+1,b0+2,b0,b0+2,b0+3)}
const hx3=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
let PLT=null;function plasterT(){if(PLT)return PLT;PLT=canvasTex(128,128,(g,w,h)=>{const r=mulberry(3);g.fillStyle='#e8e8e8';g.fillRect(0,0,w,h);for(let k=0;k<2200;k++){const v=200+r()*55|0;g.fillStyle=`rgba(${v},${v},${v},.35)`;g.fillRect(r()*w,r()*h,2,2)}for(let k=0;k<14;k++){g.fillStyle=`rgba(120,120,120,${.04+r()*.05})`;g.fillRect(r()*w,r()*h,6+r()*30,40+r()*80)}});PLT.wrapS=PLT.wrapT=THREE.RepeatWrapping;PLT.repeat.set(1/3,1/3);return PLT}
