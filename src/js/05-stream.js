
/* стиснення вершин (30.12, owl «перезагрузилась игры, когда телепорт дал на бекетова», «почему все время возвращается»): нормалі й кольори статичних геометрій — байтами замість float
   (позиція+нормаль+колір 36 → 20 Б на вершину, у JS і на відеокарті). Лише для геометрій, чиї масиви й так звільняються після вивантаження (їх уже ніхто не читає), і лише до першого вивантаження
   (у вивантаженої — слухач dispose від рендера, інакше старий буфер лишився б на відеокарті). Чотири компоненти: Metal на iPhone вимагає крок вершини кратний 4 Б, інакше ANGLE робить ще одну копію. Автотест mem_tp */
function geoPack(g){if(!g||g.userData.pk||g._listeners&&g._listeners.dispose&&g._listeners.dispose.length||g.morphAttributes&&Object.keys(g.morphAttributes).length)return 0;g.userData.pk=1;let sv=0;
 const n=g.attributes.normal;if(n&&!n.isInterleavedBufferAttribute&&n.itemSize===3&&n.array instanceof Float32Array&&n.count){const a=n.array,c=n.count,b=new Int8Array(c*4);for(let i=0,j=0,k=0;i<c;i++,j+=3,k+=4){b[k]=Math.round(Math.max(-1,Math.min(1,a[j]))*127);b[k+1]=Math.round(Math.max(-1,Math.min(1,a[j+1]))*127);b[k+2]=Math.round(Math.max(-1,Math.min(1,a[j+2]))*127)}
  g.setAttribute('normal',new THREE.BufferAttribute(b,4,true));sv+=a.byteLength-b.byteLength}
 const cl=g.attributes.color;if(cl&&!cl.isInterleavedBufferAttribute&&cl.itemSize===3&&cl.array instanceof Float32Array&&cl.count){const a=cl.array;let ok=true;for(let i=0;i<a.length;i++){const v=a[i];if(!(v>=-.002&&v<=1.002)){ok=false;break}}/* яскравіші за 1 (підсвічені) — лишаються float */
  if(ok){const c=cl.count,b=new Uint8Array(c*4);for(let i=0,j=0,k=0;i<c;i++,j+=3,k+=4){b[k]=Math.round(Math.max(0,Math.min(1,a[j]))*255);b[k+1]=Math.round(Math.max(0,Math.min(1,a[j+1]))*255);b[k+2]=Math.round(Math.max(0,Math.min(1,a[j+2]))*255);b[k+3]=255}g.setAttribute('color',new THREE.BufferAttribute(b,4,true));sv+=a.byteLength-b.byteLength}}
 return sv}
window.__pack={n:0,mb:0};
/* force — автотест free_late (26.12): звільнити пам'ять і в тестовому прогоні ?nofree */
function freeStatic(force){if(!force&&/[?&]nofree/.test(location.search))return;const dyn=new Set(),dg=new Set(),dt=new Set();const mark=o=>o&&o.traverse(q=>{dyn.add(q);if(q.geometry)dg.add(q.geometry);const ms=Array.isArray(q.material)?q.material:[q.material];for(const m of ms)if(m)for(const k of['map','normalMap','emissiveMap','alphaMap'])if(m[k])dt.add(m[k])});
 for(const c of CARS)mark(c.g);for(const p of PEDS)mark(p.g);mark(P);mark(sky);mark(snow);if(typeof KL!=='undefined'&&KL.flag)mark(KL.flag.fl);/* прапор флагштока хвилюється — вершини потрібні (06k) */for(const c of(window.COPS||[]))mark(c.g);
 scene.traverse(q=>{const ms=Array.isArray(q.material)?q.material:[q.material];if(q.geometry&&(!q.isMesh||ms.some(m=>m&&m.wireframe)))dg.add(q.geometry)});/* каркасні й лінійні об'єкти читають масиви під час рендеру */
 {/* біля входів у метро (до 14 м) масиви вершин лишаються: камера перевіряє по них точним променем (08-ui-hero camMeshHit), коли голова героя всередині коробки навісу чи павільйону */const mp=D.pts.filter(p=>p.t==='metro'),sp=new THREE.Sphere();scene.updateMatrixWorld(true);scene.traverse(q=>{if(!q.isMesh||q.isInstancedMesh||!q.geometry||!q.geometry.attributes.position)return;const g=q.geometry;if(!g.boundingSphere)g.computeBoundingSphere();sp.copy(g.boundingSphere).applyMatrix4(q.matrixWorld);if(sp.radius<=25&&mp.some(p=>Math.hypot(sp.center.x-p.x,sp.center.z-p.z)<sp.radius+14))dg.add(g)})}
 const drop=function(){this.array=null};const seenG=new Set(),seenT=new Set();let nG=0,nT=0;
 scene.traverse(o=>{if(!o.isMesh||dyn.has(o))return;const g=o.geometry;if(g&&!dg.has(g)&&!seenG.has(g)&&!o.isSkinnedMesh){seenG.add(g);if(!/[?&]nopack/.test(location.search)){const v=geoPack(g);if(v){__pack.n++;__pack.mb+=v/1048576}}if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingBox)g.computeBoundingBox();for(const k in g.attributes){const at=g.attributes[k];if(at.isInterleavedBufferAttribute)continue;at.onUpload(drop)}if(g.index)g.index.onUpload(drop);nG++}
  const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(m)for(const k of['map','normalMap','emissiveMap','alphaMap']){const t=m[k];if(!t||dt.has(t)||seenT.has(t)||!t.isCanvasTexture)continue;seenT.add(t);t.onUpdate=function(){const im=this.image;if(im&&im.width)this.image={width:im.width,height:im.height}};nT++}});
 /* один кадр без відсікання — усе статичне вивантажується на GPU, і копії в JS звільняються одразу, а не під час гри */if(MOB||LITE){/* телефон: вивантаження на GPU порціями по 2000 об'єктів за кадр — без пікового стрибка пам'яті */const L2=[];scene.traverse(o=>{if(o.isMesh&&o.frustumCulled&&o.visible)L2.push(o)});window.__UPQ=L2}
 if(!MOB&&!LITE)try{const fc=[];scene.traverse(o=>{if(o.isMesh&&o.frustumCulled&&o.visible){fc.push(o);o.frustumCulled=false}});R.render(scene,cam);for(const o of fc)o.frustumCulled=true}catch(e){console.warn(e)}/* на телефоні без пікового кадру — копії звільняються поступово, коли об'єкти потрапляють у кадр */
 FREEK.on=true;FREEK.dg=dg;FREEK.dt=dt;window.__freed=[nG,nT]}window.__free=()=>freeStatic(true);
/* квадрати, побудовані на ходу (tileBuild), — так само, як freeStatic для статичного міста (28.12, owl: «почему-то перезагружается игра», телефон біля «Нікольського»):
   до виправлення кожен підвантажений квадрат тримав у JS другу копію всіх вершин (~10 МБ на квадрат, 110 МБ біля «Нікольського») і полотна фасадів, уже вивантажені на відеокарту, —
   iPhone вивантажував вкладку. Копії звільняються, щойно потрапили на відеокарту; лишаються каркасні/лінійні, скіни, деталі біля входів у метро (camMeshHit) і спільні заготовки (BOX, CYL — створені до квадрата, id ≤ g0). Автотест mem_tiles */
const FREEK={on:false,dg:null,dt:null};
function freeTile(objs,g0){if(!FREEK.on||!objs)return 0;const drop=function(){this.array=null},mp=D.pts.filter(p=>p.t==='metro'),sp=new THREE.Sphere();let n=0;
 for(const r of objs)r.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;const g=o.geometry,ms=Array.isArray(o.material)?o.material:[o.material];
  if(g&&g.id>g0&&g.attributes.position&&!FREEK.dg.has(g)&&!g.userData.frk&&!ms.some(m=>m&&m.wireframe)){if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingBox)g.computeBoundingBox();o.updateMatrixWorld(true);sp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
   if(!(sp.radius<=25&&mp.some(p=>Math.hypot(sp.center.x-p.x,sp.center.z-p.z)<sp.radius+14))){g.userData.frk=1;if(!/[?&]nopack/.test(location.search)){const v=geoPack(g);if(v){__pack.n++;__pack.mb+=v/1048576}}for(const k in g.attributes){const at=g.attributes[k];if(!at.isInterleavedBufferAttribute)at.onUpload(drop)}if(g.index)g.index.onUpload(drop);n++}}
  for(const m of ms)if(m)for(const k of['map','normalMap','emissiveMap','alphaMap']){const t=m[k];if(!t||!t.isCanvasTexture||t.onUpdate||FREEK.dt.has(t))continue;t.onUpdate=function(){const im=this.image;if(im&&im.width)this.image={width:im.width,height:im.height}}}});
 return n}
/* об'ємні деталі звичайних класичних будинків (замість пласких коробок): двоступінчастий карниз, міжповерховий поясок над першим поверхом, цоколь; одна спільна геометрія з вершинними кольорами */
/* рельєф фасадів у двох буферах (облегчение «Тормозов», 26.12): ORN — грубе, видно завжди (профіль карниза, поясок, цоколь); ORNF — дрібне (модульйони, підвіконня, лиштви, сандрики, рами вітрин), у квадраті видно лише зблизька (FINE_R) — здалеку воно менше пікселя, а давало ~0,5 млн трикутників біля «Держпрому» */
const ORN={pos:[],col:[]},ORNF={pos:[],col:[]};function ornRing(p,y0,h,low,base,dyA,up,wt){let ar=0;for(let i=0;i<p.length;i++){const q=p[i],n=p[(i+1)%p.length];ar+=q[0]*n[1]-n[0]*q[1]}const sg=ar>0?-1:1;const N=p.length;
 const off=(d)=>p.map((q,i)=>{const a=p[(i-1+N)%N],c=p[(i+1)%N];let n1x=-(q[1]-a[1]),n1z=q[0]-a[0],n2x=-(c[1]-q[1]),n2z=c[0]-q[0];const l1=Math.hypot(n1x,n1z)||1,l2=Math.hypot(n2x,n2z)||1;n1x/=l1;n1z/=l1;n2x/=l2;n2z/=l2;let mx=n1x+n2x,mz=n1z+n2z;const ml=Math.hypot(mx,mz)||1;mx/=ml;mz/=ml;const k=Math.min(2.5,1/Math.max(.4,mx*n1x+mz*n1z));return[q[0]+sg*mx*d*k,q[1]+sg*mz*d*k]});
 const C=new THREE.Color(base),T=C.clone().lerp(new THREE.Color(0xf4f0e6),.55),D2=C.clone().multiplyScalar(.78);
 const ring=(d,ya0,yb0,col,sh)=>{const o=off(d),P=ORN.pos,K=ORN.col;const push=(v,c)=>{P.push(v[0],v[1],v[2]);K.push(c.r,c.g,c.b)};
  for(let i=0;i<N;i++){const j=(i+1)%N,a=p[i],b=p[j],oa=o[i],ob=o[j];const e=sh&&dyA?dyA[i]:0,ya=ya0+e,yb=yb0+e;/* поясок на ребрі з піднятим першим поверхом — вище (edgeGF, 04-build) */
   const tri=(u,v,w)=>{push(u,col);push(v,col);push(w,col)};
   const A=[oa[0],ya,oa[1]],B=[ob[0],ya,ob[1]],A2=[oa[0],yb,oa[1]],B2=[ob[0],yb,ob[1]],I=[a[0],yb,a[1]],J=[b[0],yb,b[1]],Ib=[a[0],ya,a[1]],Jb=[b[0],ya,b[1]];
   tri(A,B,B2);tri(A,B2,A2);tri(I,A2,B2);tri(I,B2,J);tri(Ib,Jb,B);tri(Ib,B,A)}};
 const Y=y0+h;kitCornice(p,N,sg,off,Y,h,T);/* карниз — профіль із модульйонами (Quaternius, CC0) */
 if(low>=3&&low<h-3)ring(.1,y0+low-.08,y0+low+.14,T,1);/* поясок над першим поверхом */
 if(wt!=null&&h-wt>1.4&&wt>low+2)kitCornice(p,N,sg,off,y0+wt,wt*.8,T);/* стіна з вікнами нижча за дах (wallFit: верх не посеред ряду вікон), над нею глуха смуга до 2,9 м — головний карниз на верху вікон, смуга над ним — аттик під дахом, як у старих будинках; раніше смуга без карниза виглядала недоробленою стіною (flat_upper, ЖК «Лайнер» 29.12) */
 if(!up)ring(.07,y0-.3,y0+.55,D2)/* цоколь (у частини, що стоїть на іншій, — нема) */}
/* об'ємні вікна звичайних класичних і сталінських будинків: підвіконня (зимою зі снігом), бічні лиштви, над вікнами класики — сандрик; стоять точно над намальованими вікнами фасадної текстури (крок 4 м, поверх 3,3 м) */
function winRing(p,y0,low,top,base,style,all,dyA,wg){if(style==='stalinP')style='stalin';if(!wg||!wg.sill||(style!=='classic'&&style!=='stalin'))return;let ar=0;for(let i=0;i<p.length;i++){const q=p[i],n=p[(i+1)%p.length];ar+=q[0]*n[1]-n[0]*q[1]}const sg=ar>0?-1:1,sgU=ar>0?1:-1;/* ExtrudeGeometry обертає контур, що йде проти годинникової: тоді u текстури йде від кінця ребра */
 const C=new THREE.Color(base),T=C.clone().lerp(new THREE.Color(0xf4f0e6),.55),F=new THREE.Color(style==='stalin'?0xddd6c8:0xe9e3d7),S=WINTER?new THREE.Color(0xf2f5f8):T,U=T.clone().multiplyScalar(.72),P=ORNF.pos,K=ORNF.col;
 const q4=(a,b,c,d,col)=>{for(const v of[a,b,c,a,c,d]){P.push(v[0],v[1],v[2]);K.push(col.r,col.g,col.b)}};
 /* брусок уздовж стіни: s0..s1 по стіні, висота ya..yb, виступ d; лице, верх, низ і торці */
 const bar=(ax,az,ux,uz,nx,nz,s0,s1,ya,yb,d,cf,ct)=>{const X=(s,o)=>ax+ux*s+nx*o,Z=(s,o)=>az+uz*s+nz*o;
  const a0=[X(s0,0),0,Z(s0,0)],a1=[X(s1,0),0,Z(s1,0)],b0=[X(s0,d),0,Z(s0,d)],b1=[X(s1,d),0,Z(s1,d)];const at=(v,y)=>[v[0],y,v[2]];
  q4(at(b0,ya),at(b1,ya),at(b1,yb),at(b0,yb),cf);q4(at(a0,yb),at(b0,yb),at(b1,yb),at(a1,yb),ct);q4(at(a0,ya),at(a1,ya),at(b1,ya),at(b0,ya),U);q4(at(a0,ya),at(b0,ya),at(b0,yb),at(a0,yb),U);q4(at(b1,ya),at(a1,ya),at(a1,yb),at(b1,yb),U)};
 /* трикутний фронтон над вікном: ширина 2,5 м, основа на ya, вершина на yb */
 const ped=(ax,az,ux,uz,nx,nz,sc,ya,yb,d,cf,ct)=>{const X=(s,o)=>ax+ux*s+nx*o,Z=(s,o)=>az+uz*s+nz*o;const pt=(s,o,y)=>[X(s,o),y,Z(s,o)];
  const l0=pt(sc-1.25,d,ya),r0=pt(sc+1.25,d,ya),t0=pt(sc,d,yb),l1=pt(sc-1.25,0,ya),r1=pt(sc+1.25,0,ya),t1=pt(sc,0,yb);
  for(const v of[l0,r0,t0]){P.push(v[0],v[1],v[2]);K.push(cf.r,cf.g,cf.b)}q4(l1,l0,t0,t1,ct);q4(t1,t0,r0,r1,ct);q4(l1,r1,r0,l0,U)};
 const H=top-low,sum=wg===WG.sum,kar=wg===WG.kar;if(H<wg.rows[0][1]&&!(dyA&&dyA.some(d=>d<0)))return;/* ребро, опущене до нижчої вулиці (dyA<0), має на поверх більше вікон, ніж H — перевірка рядів окремо для кожного ребра (Hv нижче; дім на склоні 811,1041: Hw 4,1 м < ряду 4,12 м — підвіконь не було зовсім, flat_upper 29.12) */
 /* s — місце на ребрі, де текстура має u (з урахуванням напряму u) */
 const RW=wgRuns(p,wg);/* вікна — за тим самим розкладом ділянок стіни, що й текстура (wgRuns, 03w-okna.js): s — місце на ребрі i для u текстури (c + ціле число плиток), k — крок */
 const sAt=(c,i,L,cb)=>{const r=RW[i];if(!r||r.none)return;for(let u=c+Math.ceil((r.g0-c)/wg.pu)*wg.pu;u<=r.g0+r.D+1e-6;u+=wg.pu){const t=(u-r.g0)/r.k,s=(sgU>0?t:r.Lr-t)-r.tA;if(s>-wg.pu&&s<L+wg.pu)cb(s,u,r.k)}};
 for(let i=0;i<p.length;i++){const A=p[i],B=p[(i+1)%p.length],L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<2)continue;const ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L;const nx=sg*-uz,nz=sg*ux;
  const mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2;if(!all&&!openFront(mx+nx*4,mz+nz*4))continue;/* на телефоні — лише фасади до вулиці чи площі */
 
  const e=dyA?dyA[i]:0;/* перший поверх ребра піднятий (edgeGF) — текстура й вікна вище на стільки ж */
  const es=edgeSc(wg,H,e),Hv=H-es.n*wg.pv;if(Hv<wg.rows[0][1])continue;/* на ребрі немає повного ряду вікон *//* UV верху ребра (edgeShift): цілі поверхи, sc — розтяг текстури */const fl=[];for(let k=0;k*wg.pv<Hv;k++)for(const[a,b]of(sum?wg.glass:wg.rows))if(k*wg.pv+b<=Hv+.01)fl.push([y0+low+e+(k*wg.pv+a)/es.sc,y0+low+e+(k*wg.pv+b)/es.sc]);if(!fl.length)continue;
  if(sum){/* пара вікон модерну: спільне підвіконня й карниз над лиштвою, як на фото */sAt(.36,i,L,(s0,u,k)=>{const s1=s0+sgU*3.7/k,lo=Math.max(.15,Math.min(s0,s1)),hi=Math.min(L-.15,Math.max(s0,s1));if(hi-lo<1.4)return;/* пара біля кута стіни — частина підвіконня й карниза, скільки видно вікна */
    for(const[ya]of fl){bar(A[0],A[1],ux,uz,nx,nz,lo+.33,hi-.33,ya-.13,ya,.15,T,S);bar(A[0],A[1],ux,uz,nx,nz,lo,hi,ya+3.15/es.sc,ya+3.4/es.sc,.2,T,S)}});continue}
  for(const[c,hw0]of wg.cols)sAt(c,i,L,(s,ut,k)=>{const hw=hw0/k,l=Math.max(.1,s-hw-.12),r=Math.min(L-.1,s+hw+.12);if(r-l<.8)return;const full=s-hw-.25>=0&&s+hw+.25<=L;/* вікно біля кута, обрізане ребром у текстурі, — лише підвіконня видимої частини */for(const[ya,yb]of fl){
   bar(A[0],A[1],ux,uz,nx,nz,l,r,ya-.13,ya-.02,.17,T,S);/* підвіконня */
   if(s-hw-.22>=0)bar(A[0],A[1],ux,uz,nx,nz,s-hw-.22,s-hw-.05,ya+.01,yb,.06,F,F);if(s+hw+.22<=L)bar(A[0],A[1],ux,uz,nx,nz,s+hw+.05,s+hw+.22,ya+.01,yb,.06,F,F);/* лиштви */
   if(!full)continue;if(kar)bar(A[0],A[1],ux,uz,nx,nz,s-hw-.18,s+hw+.18,yb+.02,yb+.16,.09,T,S);/* перемичка сталінки */
   else if(style==='classic'){const bi=Math.floor((((ut%16)+16)%16)/4);/* як у текстурі: через вікно — трикутний фронтон, інакше прямий сандрик */
    if(bi%2)ped(A[0],A[1],ux,uz,nx,nz,s,yb+.05,yb+.47,.13,T,S);else kitPut(KIT.l,A[0]+ux*s,A[1]+uz*s,ux,uz,nx,nz,sg,yb+.04,KLX,1.05,2,T,WINTER?S:null)}}})}}
/* деталі з набору Quaternius «Downtown City MegaKit» (CC0, дані KIT у 03k-kit.js): трикутники набору (x уздовж стіни, y, виступ) → у спільну геометрію ORN; fx — зміна x (розтяг), зверху сніг узимку */
const KSNOW=new THREE.Color(0xf2f5f8);
function kitPut(a,ax,az,ux,uz,nx,nz,sg,y0,fx,sy,sd,col,top){const P=ORNF.pos,K=ORNF.col,v=new Array(9);for(let i=0;i<a.length;i+=9){for(let k=0;k<9;k+=3){const x=fx(a[i+k]),d=a[i+k+2]*sd;v[k]=ax+ux*x+nx*d;v[k+1]=y0+a[i+k+1]*sy;v[k+2]=az+uz*x+nz*d}
  let c=col;if(top){const e1x=v[3]-v[0],e1y=v[4]-v[1],e1z=v[5]-v[2],e2x=v[6]-v[0],e2y=v[7]-v[1],e2z=v[8]-v[2];const cx=e1y*e2z-e1z*e2y,cy=(e1z*e2x-e1x*e2z)*sg,cz=e1x*e2y-e1y*e2x;if(cy>.6*Math.hypot(cx,cy,cz))c=top}
  for(let k=0;k<9;k+=3){P.push(v[k],v[k+1],v[k+2]);K.push(c.r,c.g,c.b)}}}
/* карниз: профіль набору витягнутий уздовж контуру даху з косими стиками на кутах; під ним модульйони з кроком ~1 м (на телефоні — лише на фасадах до вулиці) */
function kitCornice(p,N,sg,off,Y,h,T){const s=Math.min(.95,Math.max(.55,h/21)),C=KIT.c,yb=Y-s*.9,P=ORN.pos,K=ORN.col,S=WINTER?KSNOW:T,U=T.clone().multiplyScalar(.86);
 const OF=[];for(let k=0;k<C.length;k+=2)OF.push(off(C[k+1]*s));
 for(let k=0;k+2<C.length;k+=2){const ya=yb+C[k]*s,yc=yb+C[k+2]*s,oa=OF[k/2],oc=OF[k/2+1];const dd=C[k+3]-C[k+1],dy=C[k+2]-C[k],ln=Math.hypot(dd,dy)||1;const col=-dd/ln>.55?S:dy/ln<-.3||dd/ln>.55?U:T;/* верх — сніг, низ — у тіні */
  for(let i=0;i<N;i++){const j=(i+1)%N,A=[oa[i][0],ya,oa[i][1]],B=[oa[j][0],ya,oa[j][1]],A2=[oc[i][0],yc,oc[i][1]],B2=[oc[j][0],yc,oc[j][1]];for(const q of[A,B,B2,A,B2,A2]){P.push(q[0],q[1],q[2]);K.push(col.r,col.g,col.b)}}}
 const id=x=>x;for(let i=0;i<N;i++){const A=p[i],B=p[(i+1)%N],L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<s*2.2)continue;const ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,nx=sg*-uz,nz=sg*ux;
  if(MOB&&!openFront((A[0]+B[0])/2+nx*4,(A[1]+B[1])/2+nz*4))continue;
  const n=Math.max(1,Math.round((L-s*1.3)/s)),st=(L-s*1.3)/n;for(let k=0;k<=n;k++){const t=s*.65+k*st;kitPut(KIT.m,A[0]+ux*t,A[1]+uz*t,ux,uz,nx,nz,sg,yb,x=>x*s,s,s,U,null)}}}
const KLX=x=>{const a=Math.abs(x);return a<=.2?x:Math.sign(x)*(.2+(a-.2)*1.98)};
/* вітрини магазинів у першому поверсі: металева рама набору (Quaternius, CC0) над кожним намальованим склом текстури 'shop' (крок 4 м, скло 2,6 × 3,1 м); лише фасади до вулиці */
const KVM=new THREE.Color(0x2c3035),KVX=x=>{const a=Math.abs(x);return a<=.9?x*1.455:Math.sign(x)*(1.31+(a-.9))},KVY=y=>y<=.06?.4-(.06-y):y<=2.7?.4+(y-.06)*1.174:3.5+(y-2.7);
function shopRing(p,yb,dyA,door,shE){let ar=0;for(let i=0;i<p.length;i++){const q=p[i],n=p[(i+1)%p.length];ar+=q[0]*n[1]-n[0]*q[1]}const sg=ar>0?-1:1;const a=KIT.v,b=new Array(a.length);for(let i=0;i<a.length;i+=3){b[i]=a[i];b[i+1]=KVY(a[i+1]);b[i+2]=a[i+2]}
 for(let i=0;i<p.length;i++){const A=p[i],B=p[(i+1)%p.length],L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<4)continue;const ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,nx=sg*-uz,nz=sg*ux;
  /* рами вітрин — лише на справжній вулиці (residential і вище), не у дворі й не в проїзді (Римарська, 6 — власник 22.12) */if(shE?!shE[i]:!(RP&&roadRankNear((A[0]+B[0])/2+nx*4,(A[1]+B[1])/2+nz*4,12)>=2))continue;
  const uA=A[0]*ux+(-A[1])*(-uz),ye=yb+(dyA?dyA[i]:0);let s=((2-uA)%4+4)%4;for(;s<=L-1.5;s+=4){if(s<1.5)continue;const wx=A[0]+ux*s,wz=A[1]+uz*s;/* не на дверях */if(door&&Math.hypot(door.x-wx,door.z-wz)<2.3)continue;if(window.__SHOPW)window.__SHOPW.push([wx,wz,ye+.4,ye+3.5,2.6,nx,nz,'kit',p]);kitPut(b,wx,wz,ux,uz,nx,nz,sg,ye,KVX,1,1,KVM,null)}}}
function ornFlush(){window.__ornT=(ORN.pos.length+ORNF.pos.length)/9;for(const B of[ORN,ORNF]){if(!B.pos.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(B.col,3));g.computeVertexNormals();const m=new THREE.Mesh(g,ROOFMAT);m.castShadow=m.receiveShadow=true;m.userData.dr=1;if(B===ORNF)m.userData.fine=1;scene.add(m);B.pos=[];B.col=[]}}
/* ===== квадрати міста: звичайні будинки будуються лише поблизу гравця (≈200 м квадрати), далекі — прибираються з пам'яті ===== */
const ROOFMAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});const STREAMB=!/[?&]nostream/.test(location.search),TILE=200,TLQ=new Map();let TL_R=MOB||LITE?330:600;/* дрібний рельєф квадрата (ORNF) — лише до FINE_R від центру квадрата (+30 м, щоб не блимало на межі) */const FINE_R=MOB||LITE?190:260;window.__fineR=FINE_R;
function tileAdd(x,z,fn){const k=Math.floor(x/TILE)+','+Math.floor(z/TILE);let t=TLQ.get(k);if(!t){t={k,cx:(Math.floor(x/TILE)+.5)*TILE,cz:(Math.floor(z/TILE)+.5)*TILE,fns:[],objs:null};TLQ.set(k,t)}t.fns.push(fn)}
function tileBuild(t,sync){const _t0=performance.now();if(!t.bs)t.bs={i:0,RX:{pos:[],col:[]},parts:[],ms:0,sl:0,g0:new THREE.BufferGeometry().id};const S=t.bs,RX=S.RX,n0=scene.children.length,sv=EXB,BU=sync?1e9:TL_BUD;
 /* квадрат будується порціями по TL_BUD мс за кадр (раніше — увесь за один кадр: 60–500 мс, ривок на ходу); поки не добудований, його частини сховані, а замість них видно спрощені коробки квадрата (t.lm) — шва немає. Квадрати 26.12 */
 let ov=0,i0=S.i;while(S.i<t.fns.length){/* один замір часу на крок: раніше перевірка «порцію вичерпано» (після будинку) і лічильник ov (перед наступним) читали годинник окремо — на телефоні (бюджет 6 мс = поріг ov) будинок, що закінчився на 5,99 мс, давав ov на 6,01 і квадрат вважався «за один кадр» (27.12) */const el=performance.now()-_t0;if(!sync&&S.i>i0&&el>BU)break;if(!sync&&S.i>i0&&el>6)ov++;/* перший будинок порції — завжди (його не поділиш); якщо до нього вже минуло >6 мс, це пауза браузера (прибирання пам'яті, зайнятий процесор), а не будинок після вичерпаної порції: 29.12 на завантаженій машині «1 будинків за один кадр (13 мс)» */t.fns[S.i](RX);S.i++}EXB=sv;
 const done=S.i>=t.fns.length;
 if(RX.pos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(RX.pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(RX.col,3));g.computeVertexNormals();const mm=new THREE.Mesh(g,ROOFMAT);mm.castShadow=mm.receiveShadow=true;mm.userData.dr=1;mm.userData.roof=1;scene.add(mm);RX.pos=[];RX.col=[]}
 ornFlush();/* дахи й прикраси — своїм мешем за кожну порцію: один великий меш на весь квадрат будувався до 0,4 с за кадр */const nw=scene.children.slice(n0);if(!done)for(const o of nw){o.userData._v=o.visible;o.visible=false}for(const o of nw)S.parts.push(o);
 const dt=performance.now()-_t0;S.ms+=dt;S.sl++;if(ov)TLS.one.push([t.k,Math.round(dt),S.i-i0]);/* будинок почато, коли порція кадру вже вичерпана — квадрат будується суцільним шматком (автотест stream_seams) */TLS.sl.push(dt);if(TLS.sl.length>2000)TLS.sl.shift();if(!done)return false;
 for(const o of S.parts)if(o.userData._v!==undefined){o.visible=o.userData._v;delete o.userData._v}
 t.objs=S.parts;delete t.bs;for(const o of t.objs)o.userData.tile=t.k;t.frk=freeTile(t.objs,S.g0);t.fine=t.objs.filter(o=>o.userData.fine);t.fv=true;if(t.lm)t.lm.visible=false;tileSup(t);TLS.ms.push(S.ms);TLS.n++;if(TLS.ms.length>400)TLS.ms.shift();return true}
/* недобудований квадрат, від якого герой відійшов: прибрати зроблене, почати знову, коли повернеться */
function tileAbort(t){const S=t.bs;if(!S)return;for(const o of S.parts){scene.remove(o);o.traverse(q=>{if(q.geometry&&q.geometry!==BOX)q.geometry.dispose()})}ORN.pos=[];ORN.col=[];ORNF.pos=[];ORNF.col=[];delete t.bs}
const TL_BUD=+(new URLSearchParams(location.search).get("tlbud"))||(MOB||LITE?6:5);let TLB=null;
/* статистика потоку квадратів для автотестів (стрибки кадру при побудові, шви): window.__tiles */
const TLS={n:0,ms:[],sl:[],one:[]};window.__tiles={TLQ,TLS,tick:f=>tileTick(f),bud:()=>TL_BUD,R:()=>TL_R,cur:()=>TLB};
/* квадрат видно до TL_R (330/600 м), а дрібне SMALLS ховається вже за 200/280 м: якщо дах, навіс чи ярус квадрата стоїть на дрібних колонах — ці колони більше не ховаються (інакше навіс висить у повітрі). Автотест float_far, потоковий режим */
function tileSup(t){if(typeof SMALLS==='undefined'||!SMALLS.length)return;const x0=t.cx-TILE*.5-20,x1=t.cx+TILE*.5+20,z0=t.cz-TILE*.5-20,z1=t.cz+TILE*.5+20;const L=SMALLS.filter(o=>{const c=o.userData.c;return c&&c.x>x0&&c.x<x1&&c.z>z0&&c.z<z1});if(!L.length)return;const un=supKeep(L,null,t.objs);if(!un.size)return;for(let i=SMALLS.length-1;i>=0;i--)if(un.has(SMALLS[i])){SMALLS[i].visible=true;delete SMALLS[i].userData.c;SMALLS.splice(i,1)}}
/* прибрати з відеокарти текстури фасадів, не потрібні жодному видимому обʼєкту (телефон, після звільнення пам'яті; раз на секунду після прибраного квадрата) — FTEX/lazyTex у 00-core. Автотест mem_tp */
let TSW=null;function texSweepSoon(){if(!(MOB||LITE)||!FREEK.on||TSW)return;TSW=setTimeout(()=>{TSW=null;texSweep()},1000)}
function texSweep(){const used=new Set(),walk=o=>{if(!o.visible)return;const ms=o.material?Array.isArray(o.material)?o.material:[o.material]:null;if(ms)for(const m of ms)if(m){if(m.map)used.add(m.map);if(m.emissiveMap)used.add(m.emissiveMap)}for(const c of o.children)walk(c)};walk(scene);
 let n=0;for(const t of FTEX){if(t.__lazy||used.has(t))continue;const pr=R.properties.get(t);if(!pr||!pr.__webglTexture)continue;const im=t.image;if(!im||im.getContext)continue;/* полотно ще є (не звільнене) — не чіпаємо */t.__lazy=true;t.dispose();n++}
 window.__tsw=(window.__tsw||0)+n;return n}window.__texSweep=texSweep;
function tileDrop(t){if(!t.objs)return;for(const o of t.objs){scene.remove(o);o.traverse(q=>{if(q.geometry&&q.geometry!==BOX)q.geometry.dispose()})}t.objs=null;t.fine=null;if(t.lm)t.lm.visible=true;texSweepSoon()}
/* дальній план: прості обʼєми типових будинків квартала, поки квартал не завантажено детально — далекі будинки видно, памʼяті мало */
const LODMAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
function tileLod(x,z,p,y,m0,h,c){const k=Math.floor(x/TILE)+','+Math.floor(z/TILE);let t=TLQ.get(k);if(!t){t={k,cx:(Math.floor(x/TILE)+.5)*TILE,cz:(Math.floor(z/TILE)+.5)*TILE,fns:[],objs:null};TLQ.set(k,t)}(t.ld||(t.ld=[])).push([p,(y||0)+(m0||0),(y||0)+h,c])}
/* дальній план: на стінах — ряди вікон з тим самим кроком, що й у ближніх фасадах (4 м × поверх 3,3 м), щоб далекі квартали не були суцільними сірими брилами; дахи — окремим матеріалом без текстури */
const LODWT=canvasTex(64,64,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#e8e8e8';g.fillRect(0,h-3,w,3);g.fillStyle='#6c737b';g.fillRect(14,14,36,37);g.fillStyle='#868d95';g.fillRect(14,14,36,9)});LODWT.wrapS=LODWT.wrapT=THREE.RepeatWrapping;
const LODWM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map:LODWT});
function lodMesh(ld){const top=new THREE.Color(WINTER?0xdfe4e8:0x7d8288),wc=new THREE.Color();const P=[],N=[],C=[],UV=[],RP_=[],RN=[],RC=[];
  for(const[p0,y0,y1,c]of ld){let p=p0;let ar=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];ar+=a[0]*b[1]-b[0]*a[1]}if(ar<0)p=p.slice().reverse();wc.set(c||'#c8c0b0');const lo=y0-1.2,fb=y0+4.2;
   for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];let nx=b[1]-a[1],nz=-(b[0]-a[0]);const L=Math.hypot(nx,nz)||1;nx/=L;nz/=L;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,ua=(a[0]*dx-a[1]*dz)/4+.5;
    const v=[[a[0],lo,a[1],0],[b[0],lo,b[1],1],[b[0],y1,b[1],1],[a[0],lo,a[1],0],[b[0],y1,b[1],1],[a[0],y1,a[1],0]];for(const q of v){P.push(q[0],q[1],q[2]);N.push(-nx,0,-nz);const k=q[1]===lo?.62:.92;C.push(wc.r*k,wc.g*k,wc.b*k);UV.push(ua+q[3]*L/4,(q[1]-fb)/3.3)}}
   const tri=THREE.ShapeUtils.triangulateShape(p.map(q=>new THREE.Vector2(q[0],q[1])),[]);/* дах обходимо навпаки: трикутники triangulateShape по (x,z) дивились униз, і двобічний матеріал світив дах знизу (тест face_flip, 27.12) */for(const f of tri)for(const j of [f[0],f[2],f[1]]){RP_.push(p[j][0],y1,p[j][1]);RN.push(0,1,0);RC.push(top.r,top.g,top.b)}}
  const nw=P.length/3;for(let i=0;i<RP_.length/3;i++){P.push(RP_[i*3],RP_[i*3+1],RP_[i*3+2]);N.push(0,1,0);C.push(RC[i*3],RC[i*3+1],RC[i*3+2]);UV.push(0,0)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.addGroup(0,nw,0);g.addGroup(nw,P.length/3-nw,1);
  const m=new THREE.Mesh(g,[LODWM,LODMAT]);m.userData.dr=1;m.userData.lodp=1;m.receiveShadow=!MOB;scene.add(m);return m}
function lodBuildAll(){for(const t of TLQ.values()){if(!t.ld)continue;const m=lodMesh(t.ld);t.lm=m;m.visible=!t.objs;delete t.ld}}
/* квадрати для будинків-пам'яток і будинків з набору (не «звичайні»): раніше вони стояли повністю по всій карті (до 87 тис. трикутників кожен) і не давали відсунути туман далі 420 м (26.12, owl: «на відкритих місцях прогружалось все одно в далі»).
   Тепер повний вигляд — до KIT_R від центру свого квадрата (+30 м, щоб не блимало на межі), далі — простий об'єм за контуром будинку з рядами вікон, як у звичайних далеких будинків.
   Разом з будинком ховається все дрібне, що стоїть на ньому (вивіски, антени на дахах): інакше висіло б над силуетом. Те, що стоїть на ньому велике й лишається (міст на опорах), — навпаки, тримає опори видимими. */
let KMETA=null;const KIT_R=MOB||LITE?330:450;window.__kitR=KIT_R;
function kitCollect(){if(!STREAMB)return;const T0=performance.now();const dyn=new Set();for(const c of CARS)dyn.add(c.g);for(const p of PEDS)dyn.add(p.g);for(const c of(window.COPS||[]))dyn.add(c.g);dyn.add(P);dyn.add(sky);dyn.add(snow);
 const sm=new Set(typeof SMALLS!=='undefined'?SMALLS:[]);if(window.SMALLC)for(const c of SMALLC.G.values())for(const o of c.o)sm.add(o);const B=new THREE.Box3(),S=new THREE.Sphere(),H=[],K=[],hb=[];const gy=(x,z)=>HG?TH(x,z):0;
 for(const o of scene.children){const u=o.userData;if(dyn.has(o)||sm.has(o)||!o.visible||!u.dr||u.tile||u.lodp||u.ly!==undefined||u.dyn||u.water||u.c||o.isInstancedMesh||o.isLight||o.isPoints||o.isSprite||o.isLine||!(o.isMesh||o.isGroup)||CHUNKS.includes(o))continue;
  B.setFromObject(o);if(B.isEmpty())continue;B.getBoundingSphere(S);const cx=S.center.x,cz=S.center.z;if(B.min.y-gy(cx,cz)>60)continue;/* квартира й метро (сцени високо над містом) */
  if(S.radius>120){K.push([o,B.clone()]);continue}H.push(o);hb.push([B.min.x,B.min.y,B.min.z,B.max.x,B.max.y,B.max.z,o])}
 /* що лежить на схованому: дрібне (до 30 м) — ховається разом з ним; велике — не дає сховати опору */const C=10,I=new Map();for(const b of hb)for(let i=Math.floor(b[0]/C);i<=Math.floor(b[3]/C);i++)for(let j=Math.floor(b[2]/C);j<=Math.floor(b[5]/C);j++){const k=i+','+j;(I.get(k)||I.set(k,[]).get(k)).push(b)}
 const on=(b)=>{const r=[];for(let i=Math.floor(b[0]/C);i<=Math.floor(b[3]/C);i++)for(let j=Math.floor(b[2]/C);j<=Math.floor(b[5]/C);j++)for(const q of I.get(i+','+j)||[]){if(q[6]===b[6]||q[0]>b[3]-.1||q[3]<b[0]+.1||q[2]>b[5]-.1||q[5]<b[2]+.1)continue;if(q[4]>b[1]-.6&&q[1]<b[1]-.05)r.push(q)}return r};
 const own=new Map(),keep=new Set();
 const HS=new Set(H);for(const o of scene.children){if(HS.has(o)||dyn.has(o)||o.isInstancedMesh||o.isLight||o.isPoints||o.isSprite||o.isLine||o.userData.ly!==undefined||o.userData.tile||o.userData.lodp||!o.visible)continue;B.setFromObject(o);if(B.isEmpty())continue;const cx=(B.min.x+B.max.x)/2,cz=(B.min.z+B.max.z)/2;if(B.min.y-gy(cx,cz)<2||B.min.y-gy(cx,cz)>60||B.max.x-B.min.x>300||B.max.z-B.min.z>300)continue;
  const b=[B.min.x,B.min.y,B.min.z,B.max.x,B.max.y,B.max.z,o],su=on(b);if(!su.length)continue;if(B.max.x-B.min.x>30||B.max.z-B.min.z>30){/* велике тримає опори (ланцюжком) */let st=su;while(st.length){const nx=[];for(const q of st)if(!keep.has(q[6])){keep.add(q[6]);nx.push(...on(q))}st=nx}}else if(!sm.has(o)&&!(o.userData.c))own.set(o,su[0][6])}
 const L=[];for(const o of H)if(!keep.has(o))L.push(o);for(const[o,s]of own)if(!keep.has(s))L.push(o);
 const tk=o=>{B.setFromObject(o);const x=(B.min.x+B.max.x)/2,z=(B.min.z+B.max.z)/2;const k=Math.floor(x/TILE)+','+Math.floor(z/TILE);let t=TLQ.get(k);if(!t){t={k,cx:(Math.floor(x/TILE)+.5)*TILE,cz:(Math.floor(z/TILE)+.5)*TILE,fns:[],objs:null};TLQ.set(k,t)}return t};
 const ot=new Map();for(const o of L){const t=own.has(o)&&!HS.has(o)?ot.get(own.get(o))||tk(own.get(o)):tk(o);ot.set(o,t);(t.kit||(t.kit=[])).push(o);t.kv=true;if(sm.has(o))sm.delete(o)}
 /* силуети: будинки-не-«звичайні» з META, під якими справді щось сховано (центр контуру всередині схованого) */const hx=[];for(const o of L){B.setFromObject(o);hx.push([B.min.x,B.min.z,B.max.x,B.max.z,ot.get(o)])}
 for(const m of KMETA||[]){if(m._gen||m._ex===undefined)continue;const b=m.b;if(!b.p||b.p.length<3||!(b.h>2))continue;const cx=m.cx,cz=m.cz;let t=null;for(const q of hx)if(cx>q[0]&&cx<q[2]&&cz>q[1]&&cz<q[3]){t=q[4];break}if(!t)continue;m._kt=t;m._sil=1;
  (t.kd||(t.kd=[])).push([b.p,m._ex+(m.m0||0),m._ex+b.h,m.base])}
 let n=0,nk=0;for(const t of TLQ.values()){if(!t.kit)continue;n+=t.kit.length;if(t.kd){t.km=lodMesh(t.kd);t.km.visible=false;nk+=t.kd.length;delete t.kd}}window.__kitN={obj:n,sil:nk,keep:keep.size,big:K.length,ms:Math.round(performance.now()-T0)}}
/* автотест far_cut (26.12, owl: «на відкритих місцях прогружалось вдалі, а не так що карта обрізатиметься»): з точки (x,z) усе, що в межах туману, має бути видно — повним чи силуетом.
   Будинок без жодного видимого вигляду, ліс, що обривається раніше туману, і камера, що обрізає раніше туману, — знахідки */
window.__farCut=(x,z)=>{const fog=scene.fog?scene.fog.far:cam.far,R=Math.min(fog,cam.far)*.92,out={R:Math.round(R),far:cam.far,fog:Math.round(fog),n:0,holes:[],trees:0,treeFar:null};if(cam.far<fog+15)out.holes.push({why:'камера обрізає раніше, ніж кінчається туман',far:cam.far,fog:Math.round(fog)});
 if(!STREAMB)return out;const key=(a,b)=>Math.floor(a/TILE)+','+Math.floor(b/TILE);
 for(const m of KMETA||[]){const b=m.b;if(!b||b.part||!(b.h>=6)||m._ex===undefined)continue;const d=Math.hypot(m.cx-x,m.cz-z);if(d>R)continue;out.n++;let ok=true,why='';
  if(m._gen){const t=TLQ.get(key(m.cx,m.cz));ok=!!t&&(!!t.objs||!!(t.lm&&t.lm.visible));why='звичайний будинок: квадрат не збудовано і силуету немає'}
  else if(m._kt){const t=m._kt;ok=t.kv||!!(t.km&&t.km.visible);why='будинок-пам\'ятка схований, а силуету немає'}
  if(!ok&&out.holes.length<30)out.holes.push({x:Math.round(m.cx),z:Math.round(m.cz),d:Math.round(d),name:b.ad||b.n||'',why})}
 let tf=1e9;for(const c of CHUNKS){const u=c.userData;if(!u.imp||u.tg===undefined)continue;const dc=Math.hypot(u.c.x-x,u.c.z-z)-u.r;const lim=u.big?R*.9:R*.55;if(dc<0||dc>lim)continue;out.trees++;if(dc>u.far){tf=Math.min(tf,u.far);}}
 if(tf<1e9){out.treeFar=tf;out.holes.push({why:'далекі дерева зникають на '+Math.round(tf)+' м, раніше туману ('+Math.round(R)+' м; великі мають бути видні до 90% туману, дрібні до 55%)'})}return out};
function tileTick(force){if(!STREAMB||!TLQ.size)return;/* у квартирі й під'їзді (окремі сцени за містом) центр — точка входу на вулиці: інакше квадрати біля дому розбирались, і за вікном квартири не було міста (30.12). Автотест kvartira.mjs */const sx=(typeof APT!=='undefined'&&APT.on&&APT.ret)?APT.ret:(typeof MET!=='undefined'&&MET.on&&MET.ret)?MET.ret:null;const px=window.__fc?window.__fc[0]:sx?sx[0]:(P?P.position.x:cam.position.x),pz=window.__fc?window.__fc[2]:sx?sx[1]:(P?P.position.z:cam.position.z);let best=null,bd=1e9,n=0;
 for(const t of TLQ.values()){const d=Math.hypot(t.cx-px,t.cz-pz);if(t.objs&&t.fine&&t.fine.length){const fv=t.fv?d<FINE_R+30:d<FINE_R;if(fv!==t.fv){t.fv=fv;for(const o of t.fine)o.visible=fv}}if(t.kit){const kv=t.kv?d<KIT_R+30:d<KIT_R;if(kv!==t.kv){t.kv=kv;for(const o of t.kit)o.visible=kv;if(t.km)t.km.visible=!kv}}if(t.objs&&d>TL_R+TILE*.9)tileDrop(t);else if(t===TLB&&d>TL_R+TILE*.9){tileAbort(t);TLB=null}else if(!t.objs&&d<TL_R&&d<bd){bd=d;best=t}}
 if(force){if(TLB){tileBuild(TLB,true);TLB=null}if(best){tileBuild(best,true);tileTick(true)}return}
 if(TLB){if(tileBuild(TLB))TLB=null;return}if(best&&!tileBuild(best))TLB=best}
function liftScene(){if(!HG)return;const dyn=new Set();for(const c of CARS)dyn.add(c.g);for(const p of PEDS)dyn.add(p.g);dyn.add(P);dyn.add(sky);dyn.add(snow);const M4=new THREE.Matrix4(),V=new THREE.Vector3();
 // посадка на склон: крупный предмет — по нижней точке пятна опоры (край не висит), мелкий — с заглублением 5 см; плоские (зебры, люки) — ровно по рельефу
 const BX=new THREE.Box3();const liftObj=o=>{BX.setFromObject(o);if(BX.isEmpty()){o.position.y+=TH(o.position.x,o.position.z);return}const sx=BX.max.x-BX.min.x,sz=BX.max.z-BX.min.z,sy=BX.max.y-BX.min.y;
  if(sy<.3){o.position.y+=TH(o.position.x,o.position.z);return}
  if(Math.max(sx,sz)>1.2){const cx=(BX.min.x+BX.max.x)/2,cz=(BX.min.z+BX.max.z)/2;const h=Math.min(TH(BX.min.x,BX.min.z),TH(BX.max.x,BX.min.z),TH(BX.min.x,BX.max.z),TH(BX.max.x,BX.max.z),TH(cx,cz));o.position.y+=h-.03}
  else o.position.y+=TH(o.position.x,o.position.z)-.05};
 for(const o of scene.children.slice()){if(dyn.has(o)||o.isLight||o.userData.dr)continue;
  if(o.isInstancedMesh){const gb=o.geometry.boundingBox||(o.geometry.computeBoundingBox(),o.geometry.boundingBox);const gh=gb.max.y-gb.min.y;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);V.setFromMatrixPosition(M4);const e=M4.elements,syy=Math.hypot(e[4],e[5],e[6]);M4.elements[13]+=TH(V.x,V.z)-(gh*syy>.3?.06:0);o.setMatrixAt(i,M4)}o.instanceMatrix.needsUpdate=true;continue}
  if(o.isGroup&&o.position.x===0&&o.position.z===0){for(const c of o.children)liftObj(c);continue}
  if(o.isMesh||o.isGroup||o.isSprite||o.isPoints)liftObj(o)}
 for(const p of POLYS)p.base=p.base!=null?p.base:baseH(p.p)}
function scaleP(p,cx,cz,k){return p.map(q=>[cx+(q[0]-cx)*k,cz+(q[1]-cz)*k])}
