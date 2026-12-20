
function extrude(pts,y0,y1,mats){try{const m=extrude0(pts,y0,y1,mats);if(m&&HG){m.position.y+=EXB!=null?EXB:THmin(pts);m.userData.dr=1;
  // дом на склоне: низ стен опускаем до тротуара в каждой точке — витрины идут вниз вместе с улицей, без серой «подставки»
  if(Math.abs(y0)<.01){const P=m.geometry.attributes.position,by=m.position.y;for(let i=0;i<P.count;i++)if(Math.abs(P.getY(i)-y0)<.01){const t=TH(P.getX(i),P.getZ(i))+.18-by;if(t<P.getY(i)-.02&&t>-14)P.setY(i,t)}P.needsUpdate=true;m.geometry.computeBoundingSphere();m.geometry.computeVertexNormals()}}return m}catch(e){return null}}
// ===== рельеф: карта высот (Copernicus DEM, очищена от домов и деревьев), м относительно медианы района =====
let SQ=null;function sqH(x,z){if(!SQ)return null;const fx=x-SQ.x0,fz=z-SQ.z0;if(fx<0||fz<0||fx>SQ.W-1.001||fz>SQ.H-1.001)return null;const i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,G=SQ.G,W=SQ.W;const a=G[j*W+i],b=G[j*W+i+1],c=G[(j+1)*W+i],d=G[(j+1)*W+i+1];if(a!==a||b!==b||c!==c||d!==d){const q=G[Math.round(fz)*W+Math.round(fx)];return q===q?q:null}return(a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v}
let LOWR=null,HG=null,NKP=null,NKY=0,NKB=null;function initH(){const h=D.hgt;HG=h?{x0:h.x0,z0:h.z0,st:h.st,nx:h.nx,nz:h.nz,a:Float32Array.from(h.d,v=>v/10)}:null;
 // горби з DSM (дахи/крони у дворах, парках, посадках): морфологічне «відкриття» вікном ~65 м зрізає вузькі горби, широкі схили й улоговини лишаються;
 // біля осей вулиць (12 м) не чіпаємо — мости й насипи стоять, як були
 if(HG){const n=HG.nx,m=HG.nz,a=HG.a,R=6,off=[];for(let dj=-R;dj<=R;dj++)for(let di=-R;di<=R;di++)if(di*di+dj*dj<=R*R+1)off.push([di,dj]);
  const morph=(src,mn)=>{const o=new Float32Array(n*m);for(let j=0;j<m;j++)for(let i=0;i<n;i++){let v=mn?1e9:-1e9;for(const[di,dj]of off){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=n||jj>=m)continue;const q=src[jj*n+ii];v=mn?Math.min(v,q):Math.max(v,q)}o[j*n+i]=v}return o};
  const op=morph(morph(a,true),false);const near=new Uint8Array(n*m);
  for(const r of D.roads){if(!['30172944','38108623','537304484'].includes(String(r.id)))continue;/* лише мости */for(let q=1;q<r.p.length;q++){const A=r.p[q-1],B=r.p[q],w=12;const i0=Math.max(0,Math.floor((Math.min(A[0],B[0])-w-HG.x0)/HG.st)),i1=Math.min(n-1,Math.ceil((Math.max(A[0],B[0])+w-HG.x0)/HG.st)),j0=Math.max(0,Math.floor((Math.min(A[1],B[1])-w-HG.z0)/HG.st)),j1=Math.min(m-1,Math.ceil((Math.max(A[1],B[1])+w-HG.z0)/HG.st));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(segD(HG.x0+i*HG.st,HG.z0+j*HG.st,A[0],A[1],B[0],B[1])[0]<w)near[j*n+i]=1}}
  let cut=new Float32Array(n*m);for(let k=0;k<n*m;k++)cut[k]=near[k]?0:Math.max(0,a[k]-(op[k]+.3));
  for(let it=0;it<2;it++){const c2=new Float32Array(n*m);for(let j=0;j<m;j++)for(let i=0;i<n;i++){let s2=0,c=0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=n||jj>=m)continue;s2+=cut[jj*n+ii];c++}c2[j*n+i]=s2/c}cut=c2}
  let nb=0;for(let k=0;k<n*m;k++){if(cut[k]>.05)nb++;a[k]-=cut[k]}window.__bumps=nb}
  // рельєф — одна плавна поверхня: після зрізу горбів DSM згладжуємо всю сітку (гаусс ~15 м). Вулиці, площі й тротуари лежать на тій самій поверхні — без сходинок на перехрестях, ям і горбів; мости (3 у межах мапи) — за вихідним рельєфом
  if(HG){const n=HG.nx,m=HG.nz,st=HG.st,N=n*m,a=HG.a;HG.a0=a.slice();const BRG=new Set(['30172944','38108623','537304484']);const keep=new Float32Array(N);
   for(const r of D.roads){if(!BRG.has(String(r.id)))continue;for(let q=1;q<r.p.length;q++){const A=r.p[q-1],B=r.p[q],w=14;const i0=Math.max(0,Math.floor((Math.min(A[0],B[0])-w-HG.x0)/st)),i1=Math.min(n-1,Math.ceil((Math.max(A[0],B[0])+w-HG.x0)/st)),j0=Math.max(0,Math.floor((Math.min(A[1],B[1])-w-HG.z0)/st)),j1=Math.min(m-1,Math.ceil((Math.max(A[1],B[1])+w-HG.z0)/st));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=segD(HG.x0+i*st,HG.z0+j*st,A[0],A[1],B[0],B[1])[0];if(d<w)keep[j*n+i]=Math.max(keep[j*n+i],d<6?1:1-(d-6)/8)}}}
   const sg=3,R2=9,ker=[];let ks=0;for(let i=-R2;i<=R2;i++){const v=Math.exp(-i*i/(2*sg*sg));ker.push(v);ks+=v}for(let i=0;i<ker.length;i++)ker[i]/=ks;
   const tmp=new Float32Array(N),out=new Float32Array(N);for(let j=0;j<m;j++)for(let i=0;i<n;i++){let v=0;for(let t=-R2;t<=R2;t++){const ii=Math.min(n-1,Math.max(0,i+t));v+=a[j*n+ii]*ker[t+R2]}tmp[j*n+i]=v}
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){let v=0;for(let t=-R2;t<=R2;t++){const jj=Math.min(m-1,Math.max(0,j+t));v+=tmp[jj*n+i]*ker[t+R2]}out[j*n+i]=v}
   for(let k=0;k<N;k++)a[k]=out[k]*(1-keep[k])+HG.a0[k]*keep[k]
   /* парки й сквери: DSM (Copernicus — модель поверхні) у густих кронах дає «плато» на 2–4 м вище вулиць, і біля дороги виходив уступ. Грунт парку — не вище за рівень сусідніх вулиць (зважене середнє висот осей доріг у радіусі 70 м) + 0,8 м */
   {const smp0=(x,z)=>{const fx=Math.max(0,Math.min(n-1.001,(x-HG.x0)/st)),fz=Math.max(0,Math.min(m-1.001,(z-HG.z0)/st)),i=fx|0,j=fz|0,u=fx-i,v=fz-j;return a[j*n+i]*(1-u)*(1-v)+a[j*n+i+1]*u*(1-v)+a[(j+1)*n+i]*(1-u)*v+a[(j+1)*n+i+1]*u*v};
    const RS=new Map();for(const r of D.roads){if(BRG.has(String(r.id))||r.t==='service')continue;for(let q=1;q<r.p.length;q++){const A=r.p[q-1],B=r.p[q],L=Math.hypot(B[0]-A[0],B[1]-A[1]),k0=Math.max(1,Math.ceil(L/6));for(let k=0;k<=k0;k++){const x=A[0]+(B[0]-A[0])*k/k0,z=A[1]+(B[1]-A[1])*k/k0;const key=Math.floor(x/35)+','+Math.floor(z/35);(RS.get(key)||RS.set(key,[]).get(key)).push([x,z,smp0(x,z)])}}}
    const PKS=D.areas.filter(ar=>/^(park|wood|grass|garden)$/.test(ar.t||'')).map(ar=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of ar.p){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}return[ar.p,x0,x1,z0,z1]});
    const done=new Uint8Array(N);for(const[p,x0,x1,z0,z1]of PKS){const i0=Math.max(0,Math.floor((x0-HG.x0)/st)),i1=Math.min(n-1,Math.ceil((x1-HG.x0)/st)),j0=Math.max(0,Math.floor((z0-HG.z0)/st)),j1=Math.min(m-1,Math.ceil((z1-HG.z0)/st));
     for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*n+i;if(done[k]||keep[k])continue;const x=HG.x0+i*st,z=HG.z0+j*st;if(!pip(x,z,p))continue;done[k]=1;let sw=0,sv=0;const cx=Math.floor(x/35),cz=Math.floor(z/35);for(let di=-2;di<=2;di++)for(let dj=-2;dj<=2;dj++){const L=RS.get((cx+di)+','+(cz+dj));if(L)for(const[rx,rz,rh]of L){const d=Math.hypot(rx-x,rz-z);if(d>70)continue;const w=1/(d*d+25);sw+=w;sv+=rh*w}}if(!sw)continue;const tgt=sv/sw+.8;if(a[k]>tgt)a[k]=tgt+(a[k]-tgt)*.15}}}
   /* поперечне вирівнювання: під проїжджою частиною й тротуарами висота = висота осі дороги (як у житті — полотно не перекошене), плавний перехід у схил за 4,5 м; потім легке згладжування лише там, щоб на перехрестях не було сходинок */
   {const smp=(x,z)=>{const fx=Math.max(0,Math.min(n-1.001,(x-HG.x0)/st)),fz=Math.max(0,Math.min(m-1.001,(z-HG.z0)/st)),i=fx|0,j=fz|0,u=fx-i,v=fz-j;return a[j*n+i]*(1-u)*(1-v)+a[j*n+i+1]*u*(1-v)+a[(j+1)*n+i]*(1-u)*v+a[(j+1)*n+i+1]*u*v};
    const tg=new Float32Array(N),wt=new Float32Array(N);
    for(const r of D.roads){if(BRG.has(String(r.id)))continue;const hw=(r.w||7)/2;for(let q=1;q<r.p.length;q++){const A=r.p[q-1],B=r.p[q],W=hw+18;const i0=Math.max(0,Math.floor((Math.min(A[0],B[0])-W-HG.x0)/st)),i1=Math.min(n-1,Math.ceil((Math.max(A[0],B[0])+W-HG.x0)/st)),j0=Math.max(0,Math.floor((Math.min(A[1],B[1])-W-HG.z0)/st)),j1=Math.min(m-1,Math.ceil((Math.max(A[1],B[1])+W-HG.z0)/st));
     for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const[d,px,pz]=segD(HG.x0+i*st,HG.z0+j*st,A[0],A[1],B[0],B[1]);if(d>=W)continue;/* перехід від полотна до схилу: не крутіше 1:4 (уступ 3–4 м біля дороги розтягується на 12–16 м) */const ah=smp(px,pz),tl=Math.min(16,Math.max(4.5,Math.abs(a[j*n+i]-ah)*4));if(d>=hw+1.5+tl)continue;const f=d<hw+1.5?1:1-(d-hw-1.5)/tl;const k=j*n+i;const w2=f/(1+d*.15);tg[k]+=ah*w2;wt[k]+=w2;if(f>keep[k]&&0)keep[k]=0;if(!tg.f)tg.f=new Float32Array(N);tg.f[k]=Math.max(tg.f[k],f)}}}
    const F=tg.f;if(F){for(let k=0;k<N;k++)if(wt[k]>0&&!keep[k]){const f=F[k]*.9;a[k]=a[k]*(1-f)+tg[k]/wt[k]*f}
     const b=a.slice();for(let j=1;j<m-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i;if(!F[k]||keep[k])continue;let v=0,c=0;for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const jj=Math.min(m-1,Math.max(0,j+dj)),ii=Math.min(n-1,Math.max(0,i+di));const e=Math.exp(-(di*di+dj*dj)/2.2);v+=b[jj*n+ii]*e;c+=e}a[k]=v/c}}}}
 // сквер «Дзеркальний струмінь»: DSM тут бере крони каштанів за землю (+4 м). За фото (Street View 2015, від користувача):
 // тротуар Сумської на рівні дороги, далі гранітна підпірна стінка ~0,9 м, сквер — на рівні її верху; входи сходами там, де в OSM доріжки
 if(HG){const park=D.areas.find(a=>a.t==='park'&&pip(380,530,a.p));const SL=[];for(const r of D.roads)if(r.n==='Сумська вулиця'&&r.p.some(([x,z])=>x>320&&x<390&&z>420&&z<640))for(let i=1;i<r.p.length;i++)SL.push([r.p[i-1],r.p[i]]);
  if(park&&SL.length){const RS=D.roads.filter(r=>r.t!=='service'&&r.p.some(([x,z])=>x>280&&x<660&&z>400&&z<690));const A0=HG.a0||HG.a,n=HG.nx;
   const H0=(x,z)=>{let fx=(x-HG.x0)/HG.st,fz=(z-HG.z0)/HG.st;fx=Math.max(0,Math.min(n-1.001,fx));fz=Math.max(0,Math.min(HG.nz-1.001,fz));const i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j;return(A0[j*n+i]*(1-u)+A0[j*n+i+1]*u)*(1-v)+(A0[(j+1)*n+i]*(1-u)+A0[(j+1)*n+i+1]*u)*v};
   const off=(x,z)=>{let b=null;for(const[a,c]of SL){const r=segD(x,z,a[0],a[1],c[0],c[1]);if(!b||r[0]<b[0])b=[r[0],r[1],r[2],a,c]}const[d,px,pz,a,c]=b;const sg=((c[0]-a[0])*(z-a[1])-(c[1]-a[1])*(x-a[0]))>0?1:-1;/* + = схід (бік скверу) */return[d*sg,px,pz]};
   const ref=(x,z)=>{let b=1e9,bx=0,bz=0;for(const r of RS)for(let i=1;i<r.p.length;i++){const q=segD(x,z,r.p[i-1][0],r.p[i-1][1],r.p[i][0],r.p[i][1]);if(q[0]<b){b=q[0];bx=q[1];bz=q[2]}}return THo(bx,bz)};
   const WO=11.5,Z0=468,Z1=581,HT=.9;/* стінка: 11,5 м від осі (тротуар OSM 604256028 — 9 м від осі, ширина ~4,6 м), висота 0,9 м */
   let bx0=1e9,bz0=1e9,bx1=-1e9,bz1=-1e9;for(const[x,z]of park.p){bx0=Math.min(bx0,x);bx1=Math.max(bx1,x);bz0=Math.min(bz0,z);bz1=Math.max(bz1,z)}bx0-=8;
   // входи: де доріжки OSM перетинають лінію стінки
   const GAP=[];for(const r of D.paths)for(let i=1;i<r.p.length;i++){const a=r.p[i-1],c=r.p[i];const oa=off(a[0],a[1])[0],oc=off(c[0],c[1])[0];if((oa-WO)*(oc-WO)<0){const t=(WO-oa)/(oc-oa),gx=a[0]+(c[0]-a[0])*t,gz=a[1]+(c[1]-a[1])*t;if(gz>Z0&&gz<Z1&&!GAP.some(g=>Math.hypot(g[0]-gx,g[1]-gz)<4))GAP.push([gx,gz])}}
   const W=Math.ceil(bx1-bx0)+1,H=Math.ceil(bz1-bz0)+1,G=new Float32Array(W*H).fill(NaN),ND=6,SD=.35;
   /* сквер рівний: одна площина (МНК по рівню навколишніх вулиць + 0,9 м), без горбів від крон */
   let PL=null;{let n0=0,sx=0,sz=0,sy=0,sxx=0,szz=0,sxz=0,sxy=0,szy=0;for(let z=bz0;z<=bz1;z+=4)for(let x=bx0;x<=bx1;x+=4){if(!pip(x,z,park.p)||off(x,z)[0]<WO)continue;const y=ref(x,z)+HT,X=x-bx0,Z=z-bz0;n0++;sx+=X;sz+=Z;sy+=y;sxx+=X*X;szz+=Z*Z;sxz+=X*Z;sxy+=X*y;szy+=Z*y}
    if(n0>10){const M=[[sxx,sxz,sx],[sxz,szz,sz],[sx,sz,n0]],V=[sxy,szy,sy];const det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);const D0=det(M);const rep=(c)=>M.map((r,i)=>r.map((v,k)=>k===c?V[i]:v));PL=[det(rep(0))/D0,det(rep(1))/D0,det(rep(2))/D0]}}
   const RSP=[];for(const r of D.roads){if(r.t==='service'||r.t==='footway')continue;for(let q=1;q<r.p.length;q++){const A=r.p[q-1],B=r.p[q],L=Math.hypot(B[0]-A[0],B[1]-A[1]),k0=Math.max(1,Math.ceil(L/5));for(let k=0;k<=k0;k++){const x=A[0]+(B[0]-A[0])*k/k0,z=A[1]+(B[1]-A[1])*k/k0;if(x>bx0-140&&x<bx1+140&&z>bz0-140&&z<bz1+140)RSP.push([x,z,THo(x,z)])}}}
   const idw=(x,z)=>{let sw=0,sv=0;for(const[rx,rz,rh]of RSP){const d2=(rx-x)**2+(rz-z)**2;const w=1/(d2*d2+1e3);sw+=w;sv+=rh*w}return sw?sv/sw:ref(x,z)};
   for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=bx0+i,z=bz0+j;const[o,px,pz]=off(x,z);const inP=pip(x,z,park.p);if(o<6.8||(!inP&&o>WO))continue;if(o<WO&&(z<Z0-6||z>Z1+6))continue;
    const side=THo(px,pz);let h;if(o<WO)h=side;else{let ter=idw(x,z)+HT;/* сквер іде за рівнем навколишніх вулиць (зважено за відстанню), а не однією площиною — на боці Чернишевської, що нижча, без уступу 3–4 м */if(o<WO+20){const k=Math.max(0,o-WO)/20,sm=k*k*(3-2*k);ter=side+HT+(ter-side-HT)*sm}/* біля стінки сквер рівно на 0,9 м вище тротуару */if(!(o<WO+6&&z>Z0-3&&z<Z1+3)){let dE=1e9;for(let k=0,m=park.p.length-1;k<park.p.length;m=k++)dE=Math.min(dE,segD(x,z,park.p[m][0],park.p[m][1],park.p[k][0],park.p[k][1])[0]);if(dE<6){const e=ref(x,z)+.15;ter=e+(ter-e)*(dE/6)*(dE/6)*(3-2*dE/6)}}h=ter;const g=GAP.find(g=>Math.hypot(g[0]-x,g[1]-z)<3.2);if(g&&o<WO+ND*SD)h=side+(ter-side)*Math.max(0,o-WO)/(ND*SD)}G[j*W+i]=h}
   SQ={park:park.p,G,W,H,x0:bx0,z0:bz0,WO,Z0,Z1,GAP,off,ND,SD};window.__sq=()=>GAP.map(g=>g.map(v=>+v.toFixed(1)));
   for(let j=0;j<HG.nz;j++)for(let i=0;i<n;i++){const x=HG.x0+i*HG.st,z=HG.z0+j*HG.st;const v=sqH(x,z);if(v!=null)HG.a[j*n+i]=v}}}
 // ТРЦ «Нікольський» стоїть на схилі: усередині підлоги горизонтальні на рівні входу, рельєф під будівлею не показуємо
 {const b=D.b.find(b=>b.n==='ТРЦ «Нікольський»');if(b&&HG){NKP=b.p;NKY=THo(363.4,1357);NKB=[1e9,1e9,-1e9,-1e9];for(const[x,z]of b.p){NKB[0]=Math.min(NKB[0],x);NKB[1]=Math.min(NKB[1],z);NKB[2]=Math.max(NKB[2],x);NKB[3]=Math.max(NKB[3],z)}}}}
window.__TH=(x,z)=>TH(x,z);window.__HGf=()=>HG;
function TH(x,z){if(SQ){const q=sqH(x,z);if(q!=null)return q}if(LK&&x>LK.bb[0]&&x<LK.bb[2]&&z>LK.bb[1]&&z<LK.bb[3])return lakeH(x,z);if(NKP&&x>NKB[0]&&x<NKB[2]&&z>NKB[1]&&z<NKB[3]&&pip(x,z,NKP)){let dm=1e9;for(let i=0,j=NKP.length-1;i<NKP.length;j=i++)dm=Math.min(dm,segD(x,z,NKP[j][0],NKP[j][1],NKP[i][0],NKP[i][1])[0]);if(dm>.8)return NKY}return THo(x,z)}
function THo(x,z){if(!HG)return 0;let fx=(x-HG.x0)/HG.st,fz=(z-HG.z0)/HG.st;fx=Math.max(0,Math.min(HG.nx-1.001,fx));fz=Math.max(0,Math.min(HG.nz-1.001,fz));const i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,a=HG.a,n=HG.nx;
 return(a[j*n+i]*(1-u)+a[j*n+i+1]*u)*(1-v)+(a[(j+1)*n+i]*(1-u)+a[(j+1)*n+i+1]*u)*v}
function THmin(p){let m=1e9;for(const[x,z]of p)m=Math.min(m,TH(x,z));let cx=0,cz=0;for(const[x,z]of p){cx+=x;cz+=z}return Math.min(m,TH(cx/p.length,cz/p.length))}
// основание дома на склоне: от нижней точки, цоколь не выше 0,9 м; с верхней стороны стена уходит в грунт, как у настоящих домов
function baseH(p){if(p._bh!=null)return p._bh;const a=THmin(p),b=THmax(p);let f=-1e9,best=1e9,bf=-1e9,fs=0,fn=0,fsc=-1e9,fmin=1e9;
 // дом встаёт на уровень тротуара перед уличным фасадом (рельеф берём в 3 м снаружи стены, по верхней точке вдоль фасада):
 // витрины не уходят под тротуар, цоколь появляется только вниз по склону (не выше 2,2 м)
 let cx=0,cz=0;for(const q of p){cx+=q[0];cz+=q[1]}cx/=p.length;cz/=p.length;
 for(let i=0;i<p.length;i++){const A=p[i],B=p[(i+1)%p.length],L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<2)continue;let nx=-(B[1]-A[1])/L,nz=(B[0]-A[0])/L;const mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2;if((mx+nx-cx)**2+(mz+nz-cz)**2<(mx-cx)**2+(mz-cz)**2){nx=-nx;nz=-nz}
  const d=typeof RP!=='undefined'&&RP?roadDist(mx+nx*3,mz+nz*3):99;let h=-1e9,hm=0;for(const t of[.1,.3,.5,.7,.9]){const x=A[0]+(B[0]-A[0])*t+nx*3,z=A[1]+(B[1]-A[1])*t+nz*3;const hh=TH(x,z);h=Math.max(h,hh);hm+=hh/5}
  /* головний фасад — на найважливішу вулицю (при рівності — найдовший): по ньому рівень, цоколь лише з боку спуску */if(d<10){const rk=roadRankNear(mx+nx*3,mz+nz*3,6),sc=rk*1000+L;if(sc>fsc){fsc=sc;fn=L;fs=hm}if(L>=4&&hm<fmin&&rk>=0)fmin=hm}/* нижня «вулиця» для кутового будинку — лише справжня дорога (не доріжка), інакше вікна з боку вулиці йдуть під тротуар */if(d<best){best=d;bf=h}}
 /* кутовий будинок на схилі: стає на нижню з вулиць, верхній бік іде в ґрунт — не висить над тротуаром */if(fn&&fmin<fs-.8&&fs-fmin<6)fs=fmin;f=fn?fs:-1e9;
 /* по середній відмітці тротуару вздовж фасаду: на схилі вітрини йдуть від тротуару, без суцільного цоколя */const fr=(f>-1e9?f:bf>-1e9&&best<25?bf:Math.min(b,a+.9))+(f>-1e9?.05:best<25?.2:0);/* якщо тротуар нижчий за землю під будинком — будинок стає на рівень тротуару (задня стіна йде в ґрунт), без цоколя над вулицею */const lo=f>-1e9?Math.min(a,f+.05):a;return p._bh=Math.max(lo,Math.min(fr,f>-1e9?b+.6:a+2.2,b+.6))/* головний фасад на рівні вулиці навіть на крутому схилі; цоколь — з боку спуску */}
function THmax(p){let m=-1e9;for(const[x,z]of p)m=Math.max(m,TH(x,z));return m}
// накидываем плоскую геометрию на рельеф: дробим треугольники до maxL метров и поднимаем вершины
function drapeGeo(g,maxL){if(!HG)return[g];const P0=g.attributes.position.array,U0=g.attributes.uv?g.attributes.uv.array:null,I0=g.index?g.index.array:null;const nT=I0?I0.length/3:P0.length/9;const M2=maxL*maxL;
 let out=new Float32Array(Math.max(1024,nT*45)),on=0;const push=(x,y,z,u,v)=>{if(on+5>out.length){const o2=new Float32Array(out.length*2);o2.set(out);out=o2}out[on++]=x;out[on++]=y;out[on++]=z;out[on++]=u;out[on++]=v};
 const S=[];// стек треугольников: 15 чисел
 for(let t=0;t<nT;t++){const ks=I0?[I0[t*3],I0[t*3+1],I0[t*3+2]]:[t*3,t*3+1,t*3+2];const T=[];let bad=false;for(const k of ks){const x=P0[k*3],y=P0[k*3+1],z=P0[k*3+2];if(!isFinite(x)||!isFinite(z)){bad=true;break}T.push(x,y,z,U0?U0[k*2]:0,U0?U0[k*2+1]:0)}if(bad)continue;S.push(T);
  let guard=0;while(S.length){const q=S.pop();if(++guard>20000){S.length=0;break}const ab=(q[0]-q[5])**2+(q[2]-q[7])**2,bc=(q[5]-q[10])**2+(q[7]-q[12])**2,ca=(q[10]-q[0])**2+(q[12]-q[2])**2;const mx=Math.max(ab,bc,ca);
   if(mx<=M2){for(let k=0;k<15;k+=5)push(q[k],q[k+1],q[k+2],q[k+3],q[k+4]);continue}
   const A=mx===ab?0:mx===bc?5:10,B=(A+5)%15,C=(A+10)%15;const m=[];for(let k=0;k<5;k++)m.push((q[A+k]+q[B+k])/2);const pa=q.slice(A,A+5),pb=q.slice(B,B+5),pc=q.slice(C,C+5);
   S.push(pa.concat(m,pc),m.concat(pb,pc))}}
 // раскладываем треугольники по клеткам 160 м, чтобы невидимое не рисовалось
 const nt=on/15,CL=160,cells=new Map();for(let t=0;t<nt;t++){const b=t*15;const cx=(out[b]+out[b+5]+out[b+10])/3,cz=(out[b+2]+out[b+7]+out[b+12])/3;const k=Math.floor(cx/CL)+'_'+Math.floor(cz/CL);let c=cells.get(k);if(!c)cells.set(k,c=[]);c.push(t)}
 const res=[];for(const ts of cells.values()){const nv=ts.length*3;const pos=new Float32Array(nv*3),uv=new Float32Array(nv*2);let v=0;for(const t of ts)for(let k=0;k<3;k++,v++){const b=t*15+k*5;const x=out[b],z=out[b+2];pos[v*3]=x;pos[v*3+1]=out[b+1]+TH(x,z);pos[v*3+2]=z;uv[v*2]=out[b+3];uv[v*2+1]=out[b+4]}
  const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.BufferAttribute(pos,3));ng.setAttribute('uv',new THREE.BufferAttribute(uv,2));ng.computeVertexNormals();const nr=ng.attributes.normal.array;for(let i=1;i<nr.length;i+=3)if(nr[i]<0){nr[i-1]*=-1;nr[i]*=-1;nr[i+1]*=-1}ng.computeBoundingSphere();res.push(ng)}
 return res}
function extrude0(pts,y0,y1,mats){const s=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z)));const g=new THREE.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false,UVGenerator:UVG});g.rotateX(-Math.PI/2);g.translate(0,y0,0);
 const m=new THREE.Mesh(g,mats);m.castShadow=m.receiveShadow=true;scene.add(m);return m}

// ---------- коллизии ----------
const POLYS=[],GRID=new Map(),CS=40;
const gk=(i,j)=>i*10007+j;
function addPoly(p,h,name){let x1=1e9,z1=1e9,x2=-1e9,z2=-1e9;for(const[x,z]of p){x1=Math.min(x1,x);x2=Math.max(x2,x);z1=Math.min(z1,z);z2=Math.max(z2,z)}const o={p,x1,x2,z1,z2,h,name};POLYS.push(o);
 for(let i=Math.floor(x1/CS);i<=Math.floor(x2/CS);i++)for(let j=Math.floor(z1/CS);j<=Math.floor(z2/CS);j++){const k=gk(i,j);if(!GRID.has(k))GRID.set(k,[]);GRID.get(k).push(o)}return o}
function pip(x,z,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,zi]=p[i],[xj,zj]=p[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c}
function segD(x,z,ax,az,bx,bz){const dx=bx-ax,dz=bz-az;const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));const px=ax+dx*t,pz=az+dz*t;return[Math.hypot(x-px,z-pz),px,pz]}
const ARCHS=[];function inArch(x,z){for(const a of ARCHS){if(x<a.x1||x>a.x2||z<a.z1||z>a.z2)continue;const[d]=segD(x,z,a.a[0],a.a[1],a.b[0],a.b[1]);if(d<a.w/2)return true}return false}
function blocked(x,z,r){if(window.__met&&__met.on&&Math.abs(x-__met.AX)<120&&Math.abs(z-__met.AZ)<100)return __met.blk(x,z,Math.min(r||.3,.3));if(window.__apt&&__apt.on&&Math.abs(x-__apt.AX)<60&&Math.abs(z-__apt.AZ)<60)return __apt.blk(x,z,Math.min(r||.3,.22));if(x<BX1||x>BX2||z<BZ1||z>BZ2)return true;if(ARCHS.length&&inArch(x,z))return false;const c=GRID.get(gk(Math.floor(x/CS),Math.floor(z/CS)));if(!c)return false;
 for(const o of c){if(o.dead||o.pass&&o.pass(x,z))continue;if(x<o.x1-r||x>o.x2+r||z<o.z1-r||z>o.z2+r)continue;if(pip(x,z,o.p))return o;for(let i=0,j=o.p.length-1;i<o.p.length;j=i++)if(segD(x,z,o.p[j][0],o.p[j][1],o.p[i][0],o.p[i][1])[0]<r)return o}return null}
let HX=500,HZ=600,BX1=-500,BX2=500,BZ1=-600,BZ2=600;

// ---------- полилинии (дороги) ----------

// майдан Конституції: дві проїжджі частини OSM ідуть окремими лініями з проміжком ~7 м — у реальності там не острівець, а суцільний асфальт
// (подвійна суцільна посередині), тому проміжок заливаємо асфальтом замість тротуару
const asphT=canvasTex(128,256,(g,w,h)=>{g.fillStyle=WINTER?'#4a4f54':'#3d4247';g.fillRect(0,0,w,h);if(WINTER){/* зима: асфальт світліший від солі/реагентів, ледь помітні розводи; не чорний поруч зі снігом */const rs=mulberry(31);for(let i=0;i<14;i++){g.fillStyle=`rgba(200,203,206,${(.025+rs()*.035).toFixed(3)})`;g.beginPath();g.ellipse(rs()*w,rs()*h,20+rs()*30,30+rs()*50,0,0,7);g.fill()}}for(let i=0;i<2500;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.25})`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}for(let i=0;i<1200;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.06})`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}g.fillStyle='rgba(240,240,235,.85)';g.fillRect(w/2-4,0,2.5,h);g.fillRect(w/2+1.5,0,2.5,h);/* по 2 смуги в кожен бік + смуга паркування біля тротуару з обох боків */for(const u of[.3,.7])for(let y=0;y<h;y+=64)g.fillRect(w*u-1.2,y,2.4,34);for(const u of[.1,.9])g.fillRect(w*u-1,0,2,h);for(const u0 of[0,.9])for(let y=0;y<h;y+=48)g.fillRect(w*u0,y,w*.1,2);const sl=(x0,x1)=>{const gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,'rgba(235,240,245,.9)');gr.addColorStop(1,'rgba(235,240,245,0)');g.fillStyle=gr;g.fillRect(Math.min(x0,x1),0,Math.abs(x1-x0),h)};if(WINTER){sl(0,5);sl(w,w-5)}});asphT.wrapS=THREE.ClampToEdgeWrapping;
const MEDIAN=[];const inMedian=(x,z)=>MEDIAN.some(([pts,w])=>{for(let i=1;i<pts.length;i++){const[d]=segD(x,z,pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1]);if(d<w/2)return true}return false});
function medianFill(){/* заливка між смугами — під проїжджою частиною (на одній висоті з нею мерехтіла) */const M=new THREE.MeshLambertMaterial({map:asphT,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4});const R=id=>D.roads.find(r=>r.id===id);
 for(const[ia,ib]of[['995567795','995567793'],['995567792','995567793'],['995567792','1385633851']]){const a=R(ia),b=R(ib);if(!a||!b)continue;const out=[],gapL=[];let cur=null,cg=null;
  const flush=()=>{if(cur&&cur.p.length>1)out.push([cur.p,cur.w,.008]);if(cg&&cg.p.length>1)gapL.push([cg.p,cg.w,0]);cur=null;cg=null};
  for(let i=1;i<a.p.length;i++){const p1=a.p[i-1],p2=a.p[i],L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),n=Math.max(1,Math.ceil(L/2));for(let k=0;k<n;k++){const x=p1[0]+(p2[0]-p1[0])*k/n,z=p1[1]+(p2[1]-p1[1])*k/n;
   let bd=1e9,bx=0,bz=0;for(let j=1;j<b.p.length;j++){const[d,px,pz]=segD(x,z,b.p[j-1][0],b.p[j-1][1],b.p[j][0],b.p[j][1]);if(d<bd){bd=d;bx=px;bz=pz}}
   const gap=bd-a.w/2-b.w/2;if(gap>.3&&gap<11){const m=[(x+bx)/2,(z+bz)/2];const w=Math.round(bd+(a.w+b.w)/2),wg=Math.round(gap+1);
    if(cur&&cur.w===w)cur.p.push(m);else{const last=cur&&cur.p[cur.p.length-1];if(cur&&cur.p.length>1)out.push([cur.p,cur.w,.008]);cur={w,p:last?[last,m]:[m]}}
    if(cg&&cg.w===wg)cg.p.push(m);else{const last=cg&&cg.p[cg.p.length-1];if(cg&&cg.p.length>1)gapL.push([cg.p,cg.w,0]);cg={w:wg,p:last?[last,m]:[m]}}}else flush()}}
  flush();if(out.length){ribbon(out,.09,M,9,false,4);MEDIAN.push(...gapL)}}}
/* суцільний асфальт на місці «острівців» між лініями доріг, де в OSM нічого немає (D.fill — з tools/fill.py) */
function fillIslands(){const F=D.fill||[];if(!(F.length||D.isl&&D.isl.length)||!HG)return;const P=[],U=[],h=1.02;
 /* острівці безпеки OSM (D.isl) — це фарба на асфальті: під штриховкою теж асфальт, а не сніг (автотест 18.12) */
 for(const o of D.isl||[]){const q=o.p.length>3&&o.p[0][0]===o.p[o.p.length-1][0]&&o.p[0][1]===o.p[o.p.length-1][1]?o.p.slice(0,-1):o.p;if(q.length<3)continue;const tri=THREE.ShapeUtils.triangulateShape(q.map(v=>new THREE.Vector2(v[0],v[1])),[]);for(const f of tri)for(const k of f){const[px,pz]=q[k];P.push(px,TH(px,pz)+.086,pz);U.push(.26+((px*.37+pz*.11)%1+1)%1*.08,(px+pz)/9)}}
 const onSett=window.__settEdge||(()=>1);for(const[x,z]of F){if(onSett(x,z)<0)continue;/* на бруківці асфальтом не латаємо */const c=[[x-h,z-h],[x+h,z-h],[x+h,z+h],[x-h,z-h],[x+h,z+h],[x-h,z+h]];for(const[px,pz]of c){P.push(px,TH(px,pz)+.086,pz);U.push(.26+((px*.37+pz*.11)%1+1)%1*.08,(px+pz)/9)/* лише чистий асфальт текстури, без розмітки */}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();const m=new THREE.Mesh(g,M_road);m.receiveShadow=true;m.userData.dr=1;scene.add(m)}
