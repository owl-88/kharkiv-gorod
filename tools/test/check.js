/* Автоперевірка даних «Харків. Місто». Запускається в сторінці (?check&nostream) після збірки.
   Повертає список порушень: будинки над тротуаром / вітрини в землі, ями й горби на дорогах,
   обʼєкти на проїжджій частині, острівці між дорогами без тегу OSM. */
(()=>{const D=__game.D,TH=__TH,out={floating:[],buried:[],bumps:[],onroad:[],islands:[]};
 // 1. Будинки: низ стіни над землею зовні (висить) і земля над базою біля вуличного фасаду (вітрини в землі)
 for(const[ad,base,p,part,m0]of(window.__CHK||[])){if(part||m0>0.5)continue;
  for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<3)continue;
   const nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;for(const t of[.25,.5,.75]){const mx=a[0]+(b[0]-a[0])*t,mz=a[1]+(b[1]-a[1])*t;
    /* вітрини: рівень першого поверху САМЕ цього фасаду (04-build edgeGF: p._gf = {G, dy[ребро]}), а не основа всього будинку; будинки без _gf — за основою */
    const gfy=p._gf?p._gf.G+(p._gf.dy?p._gf.dy[i]:0):base;/* тераси (04-build terracePlan): рівень — смуги, у якій точка */
    for(const s of[1,-1]){const x=mx+nx*s*.8,z=mz+nz*s*.8;if(blocked(x,z,.1))continue;const g=TH(x,z),gap=base-g;
     if(gap>14.3)out.floating.push([ad,+gap.toFixed(2),+x.toFixed(1),+z.toFixed(1)]);/* extrude опускає низ до землі до 14 м */
     if(!p._custom&&g-(p._gfAt?p._gfAt(x,z):gfy)>1.2&&roadDist(x,z)<4)/* _custom — стіни не з контуру (книжковий ринок: модулі на своєму ґрунті, 06-landmarks bookMarket2) */out.buried.push([ad,+(g-gfy).toFixed(2),+x.toFixed(1),+z.toFixed(1)])}}}}
 // 2. Дороги: кривизна висоти вздовж (ями/горби) і поперечний перепад
 /* устя дороги на полотні й тротуарі поперечної вулиці: там поперечний ухил — це поздовжній ухил тієї вулиці (проїзд на крутій вулиці Воробйова), а не перекіс */
 const xMouth=(r,x,z,dx,dz)=>D.roads.some(q=>{if(q===r)return false;for(let i=0;i<q.p.length-1;i++){const a=q.p[i],b=q.p[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;if(Math.abs(((b[0]-a[0])*dx+(b[1]-a[1])*dz)/L)>.7)continue;if(segD(x,z,a[0],a[1],b[0],b[1])[0]<(q.w||7)/2+4+(r.w||7)/2)return true}return false});/* рівна смуга вулиці (01-terrain: півширина + 4 м) і півширина самої дороги */
 for(const r of D.roads){const w=r.w||7,P=r.p;const S=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/3));for(let k=0;k<n;k++){const t=k/n;S.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[0]-a[0])/L,(b[1]-a[1])/L])}}
  const H=S.map(q=>TH(q[0],q[1]));for(let i=1;i<S.length-1;i++){const c=H[i-1]-2*H[i]+H[i+1];if(Math.abs(c)>.35)out.bumps.push([r.n||'?',c>0?'яма':'горб',+Math.abs(c).toFixed(2),+S[i][0].toFixed(1),+S[i][1].toFixed(1)]);
   const[x,z,dx,dz]=S[i],l=TH(x-dz*w/2,z+dx*w/2),rr=TH(x+dz*w/2,z-dx*w/2);if(Math.abs(l-rr)>Math.max(.6,w*.08)&&!xMouth(r,x,z,dx,dz))out.bumps.push([r.n||'?','поперечний перепад',+Math.abs(l-rr).toFixed(2),+x.toFixed(1),+z.toFixed(1)])}}
 // 3. Обʼєкти з OSM на проїжджій частині
 const OBJ={bench:'лавка',waste_basket:'урна',street_lamp:'ліхтар',kiosk:'кіоск',bus_stop:'зупинка',vending_machine:'автомат'};
 for(const q of D.pts){const k=OBJ[q.t]||OBJ[String(q.a||'').split(':').pop()];if(!k)continue;const p2=((k==='лавка'||k==='кіоск')&&window.offRoad)?offRoad(q):q;if((k==='кіоск'&&roadDist(p2.x,p2.z)<0)||(k==='лавка'&&roadDist(p2.x,p2.z)<=-.3))continue;/* такий кіоск гра не ставить */if(roadDist(p2.x,p2.z)<-.3)out.onroad.push([k,q.n||'',+p2.x.toFixed(1),+p2.z.toFixed(1),+roadDist(p2.x,p2.z).toFixed(2)])}
 for(const[x,z,k]of(window.__kx||[]))if(roadDist(x,z)<0)out.onroad.push(['кіоск '+k,'',x,z]);
 // 4. Острівці: невеликі ділянки не-дороги, з усіх боків оточені дорогою, без будинків і без тегу OSM (traffic_island/area)
 const C=2,B=D.bounds||null;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const r of D.roads)for(const q of r.p){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}
 const NX=Math.ceil((x1-x0)/C),NZ=Math.ceil((z1-z0)/C),road=new Uint8Array(NX*NZ);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=x0+i*C+1,z=z0+j*C+1;const d=roadDist(x,z);road[j*NX+i]=d<0?1:(d>30||blocked(x,z,.1)?2:0)}
 const seen=new Uint8Array(NX*NZ),isl=(D.areas||[]).filter(a=>/island|traffic/.test(String(a.k||a.t||'')));
 for(let s0=0;s0<NX*NZ;s0++){if(road[s0]||seen[s0])continue;const st=[s0];seen[s0]=1;let n=0,open=false,sx=0,sz=0;const cells=[];
  while(st.length){const c=st.pop();n++;cells.push(c);const i=c%NX,j=(c/NX)|0;sx+=i;sz+=j;if(i==0||j==0||i==NX-1||j==NZ-1){open=true}
   for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=NX||jj>=NZ)continue;const k=jj*NX+ii;if(road[k]===2)open=true;if(road[k]||seen[k])continue;seen[k]=1;st.push(k)}
   if(n>400){open=true}}
  if(!open&&n>=1){const x=x0+sx/n*C,z=z0+sz/n*C;const cs=new Set(cells);const cell=(px,pz)=>{const i=Math.floor((px-x0)/C),j=Math.floor((pz-z0)/C);return cs.has(j*NX+i)};
   /* справжній острівець — якщо в OSM там є щось: газон, сквер, дерево, ліхтар, лавка, пам'ятник */let osm='';for(const a of D.areas){if(a.t==='parking')continue;for(const q of a.p)if(cell(q[0],q[1])){osm=a.t;break}if(osm)break}
   if(!osm)for(const q of D.pts)if(cell(q.x,q.z)){osm=q.t||q.a;break}
   /* острівець безпеки OSM (D.isl): штриховка фарбою на асфальті (fillIslands) */if(!osm)for(const o of D.isl||[]){if(cells.some(c=>pip(x0+(c%NX)*C+C/2,z0+((c/NX)|0)*C+C/2,o.p))){osm='traffic_island';break}}
   out.islands.push([+(n*C*C).toFixed(0),+x.toFixed(1),+z.toFixed(1),osm,osm?null:cells.map(c=>[+(x0+(c%NX)*C+C/2).toFixed(1),+(z0+((c/NX)|0)*C+C/2).toFixed(1)])])}}
 const FS=new Set((D.fill||[]).map(q=>q[0]+','+q[1]));out.islandsOpen=out.islands.filter(i=>!i[3]&&!(i[4]||[]).every(q=>FS.has(q[0]+','+q[1])));
 out.summary={islands_unfilled:out.islandsOpen.length,floating:out.floating.length,buried:out.buried.length,bumps:out.bumps.length,onroad:out.onroad.length,islands:out.islands.length};
 return JSON.stringify(out)})()
