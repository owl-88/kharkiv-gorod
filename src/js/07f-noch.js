
/* ===== Вечір і ніч (22.12.2026, owl «Ночь»): ліхтарі зі світлом на асфальті й снігу, ореоли ліхтарів, різне світло у вікнах (тепле й холодне,
   пізно вночі гасне частина), підсвічений «Держпром», фари й стоп-сигнали машин, трамваїв і тролейбусів, нічні хмари й заграва міста.
   Час доби — за ігровим годинником і сонцем Харкова (09: applyLighting, LC.on). Важке (живі джерела світла біля камери) — лише ПК. ?nonoch вимикає. */
const NOCH={U0:{y0:{value:0}},PN:MOB?110:170,off:/[?&]nonoch/.test(location.search),pool:.5,init:false,on:0,late:0,lamps:null,heads:null,cars:null,PLx:[],t:0,U:{win:{value:0},late:{value:0},flood:{value:0}}};
/* живі джерела світла біля камери: лише ПК (на телефоні кожне джерело — дорогий шейдер для всієї сцени). Додаються одразу при завантаженні,
   щоб матеріали компілювались один раз уже з ними (а не перекомпільовувались на початку гри) */
const NLT=[];if(!NOCH.off&&!LITE&&!MOB){for(let i=0;i<4;i++){const l=new THREE.PointLight(0xffd6a8,0,24,2);l.position.set(0,-500,0);scene.add(l);NLT.push(l)}}
window.__nochInit=()=>{if(!NOCH.init&&!NOCH.off)nochInit()};window.__noch=()=>({cones:NOCH.cones?[NOCH.cones.count,+NOCH.cm.uniforms.op.value.toFixed(3)]:0,gp:NOCH.gp||0,on:NOCH.on,late:NOCH.late,lamps:LAMPS.length,vl:VLAMPS.length,vlN:NOCH.vl?NOCH.vl.pole.count:0,lights:NLT.map(l=>+l.intensity.toFixed(2)),cars:NOCH.cars?NOCH.cars.n:0,pool:NOCH.pools?NOCH.pools.count:0,pv:NOCH.pools?NOCH.pools.visible:0,win:NOCH.U.win.value,flood:NOCH.U.flood.value,patched:FMATS.filter(m=>m.userData.khWin).length,fm:FMATS.length});
/* ліхтарі вздовж вулиць, де їх немає в даних карти (OSM знає лише ~400 ліхтарів, на проспекті Науки — жодного): опора, консоль і світильник над краєм
   проїжджої частини, через ~34 м, по черзі з двох боків; не на дорозі, не в будинку, не ближче 18 м до іншого ліхтаря. Позиції сталі (з карти),
   а намальовано лише найближчі до камери (ПК 120, телефон 70) — кілька тисяч трикутників */
const VLAMPS=[];function nochVL(){const RT={primary:34,secondary:34,tertiary:36,residential:40,primary_link:40,secondary_link:40,tertiary_link:40,unclassified:44,living_street:0,service:0};
 const G=new Map(),C=20,key=(x,z)=>Math.floor(x/C)+'_'+Math.floor(z/C),near=(x,z,d)=>{const i0=Math.floor(x/C),j0=Math.floor(z/C);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const c=G.get((i0+i)+'_'+(j0+j));if(c)for(const q of c)if(Math.hypot(q.x-x,q.z-z)<d)return true}return false},add=q=>{const k=key(q.x,q.z);if(!G.has(k))G.set(k,[]);G.get(k).push(q)};
 for(const q of LAMPS)add(q);if(typeof D==='undefined'||!D||!D.roads)return;
 /* опори контактної мережі тролейбуса (06: __trollNet.tp, парами по краях вулиці) — ліхтар на консолі на самій опорі, як у Харкові, а не окремий стовп поруч */
 {const tp=(window.__trollNet&&__trollNet.tp)||[];for(let i=0;i+1<tp.length;i+=2)for(const[a,b]of[[tp[i],tp[i+1]],[tp[i+1],tp[i]]]){const x=a[0],z=a[1];if(near(x,z,9)||carEdge(x,z)<0||(typeof onIsland==='function'&&onIsland(x,z))||(typeof inCWAll==='function'&&inCWAll(x,z)))continue;/* опора на асфальті площі — без ліхтаря */const ra=Math.atan2(b[0]-x,b[1]-z);const q={x,z,ra,h:6.25,k:0,r:12,v:1,tr:1,hx:x+Math.sin(ra)*1.55,hz:z+Math.cos(ra)*1.55};add(q);VLAMPS.push(q)}}
 /* окремий ліхтар не ставимо ближче 5 м до опори розтяжки знака, трамвайної чи тролейбусної — інакше два стовпи поруч (owl 27.12, тест pole_cluster) */const TALL=((window.__polePos||[]).concat(window.__tramPoles||[],(window.__trollNet&&__trollNet.tp)||[]));const nearTall=(x,z)=>TALL.some(e=>Math.abs(e[0]-x)<5&&Math.abs(e[1]-z)<5&&Math.hypot(e[0]-x,e[1]-z)<5);
 for(const r of D.roads){const sp=RT[r.t];if(!sp||r.arch||r.br||r.tun||!r.p||r.p.length<2)continue;const hw=(r.w||7)/2+1.1;let next=sp*.5,side=1;
  for(let i=1;i<r.p.length;i++){const[ax,az]=r.p[i-1],[bx,bz]=r.p[i],L=Math.hypot(bx-ax,bz-az);if(L<.5)continue;const ux=(bx-ax)/L,uz=(bz-az)/L;
   let t=next;for(;t<L;t+=sp*.5){const cx=ax+ux*t,cz=az+uz*t,nx=-uz*side,nz=ux*side,x=cx+nx*hw,z=cz+nz*hw;side=-side;
    if(roadDist(x,z)<.6||carEdge(x,z)<.8||(typeof onIsland==='function'&&onIsland(x,z))||(typeof inCWAll==='function'&&inCWAll(x,z))||(typeof inFill==='function'&&inFill(x,z))||blocked(x,z,.5)||near(x,z,18)||nearTall(x,z))continue;const ra=Math.atan2(-nx,-nz);const q={x,z,ra,h:8.1,k:0,r:13,v:1,hx:x+Math.sin(ra)*1.55,hz:z+Math.cos(ra)*1.55};add(q);VLAMPS.push(q)}
   next=t-L}}
 window.__vlamps=VLAMPS.map(q=>[q.x,q.z]);window.__VLAMPS=VLAMPS;/* pole_cluster: окремі ліхтарі (tr — на опорі тролейбуса) *//* для автотесту objects_on_road */
 /* голова — над дорогою (як у ліхтарів з карти) */for(const q of VLAMPS){q.px=q.x;q.pz=q.z;q.x=q.hx;q.z=q.hz}
 const N=MOB?70:120,mk=(g,m)=>{const im=new THREE.InstancedMesh(g,m,N);im.count=0;im.frustumCulled=false;im.castShadow=false;im.receiveShadow=!MOB;im.userData.dr=1;scene.add(im);return im};
 const pm=new THREE.MeshLambertMaterial({color:0x6f767c}),armG=new THREE.CylinderGeometry(.045,.045,1,6);armG.rotateZ(Math.PI/2);armG.translate(.5,0,0);
 NOCH.hm=new THREE.MeshLambertMaterial({color:0xe8edf0,emissive:0xffd9a0,emissiveIntensity:0});
 NOCH.vl={pole:mk(CYL8,pm),arm:mk(armG,pm),lum:mk(new THREE.BoxGeometry(.9,.14,.34),NOCH.hm),N,t:0}}
function nochVLTick(dt){const V=NOCH.vl;if(!V)return;NOCH.hm.emissiveIntensity=1.2*(LC.on||0);V.t-=dt;if(V.t>0)return;V.t=.6;const cx=cam.position.x,cz=cam.position.z,R=MOB?140:200,L=[];
 for(const q of VLAMPS){const dx=q.px-cx,dz=q.pz-cz;if(Math.abs(dx)<R&&Math.abs(dz)<R)L.push([dx*dx+dz*dz,q])}L.sort((a,b)=>a[0]-b[0]);const n=Math.min(L.length,V.N),O=NOCH.O||(NOCH.O=new THREE.Object3D());
 let np=0;for(let i=0;i<n;i++){const q=L[i][1],y=TH(q.px,q.pz),ha=q.tr?6.45:8.3;O.rotation.set(0,0,0);if(!q.tr){O.position.set(q.px,y+4.25,q.pz);O.scale.set(.1,8.5,.1);O.updateMatrix();V.pole.setMatrixAt(np++,O.matrix)}
  O.position.set(q.px,y+ha,q.pz);O.rotation.set(0,q.ra-Math.PI/2,0);O.scale.set(1.6,1,1);O.updateMatrix();V.arm.setMatrixAt(i,O.matrix);O.position.set(q.x,y+ha-.08,q.z);O.scale.set(1,1,1);O.updateMatrix();V.lum.setMatrixAt(i,O.matrix)}
 V.pole.count=np;V.arm.count=V.lum.count=n;for(const m of[V.pole,V.arm,V.lum])m.instanceMatrix.needsUpdate=true}
function nochGlowTex(hot){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),im=g.createImageData(64,64);
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){const r=Math.hypot(x-31.5,y-31.5)/32;const a=Math.max(0,Math.min(1,(hot?Math.exp(-r*r*28)*1.2:0)+Math.exp(-r*r*7)*.55+Math.max(0,1-r)**3*.25));const i=(y*64+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=a*255}
 g.putImageData(im,0,0);return new THREE.CanvasTexture(c)}
/* ореоли світильників: дві групи точок (вуличні високі — більші, паркові ліхтарі — менші й тепліші); перебудова, коли довантажились нові квадрати міста */
function nochHeads(){for(const p of NOCH.heads||[]){scene.remove(p);p.geometry.dispose();p.material.dispose()}NOCH.nl=LAMPS.length;const AL=NOCH.AL=LAMPS.concat(VLAMPS);
 const mk=(L,size,col)=>{if(!L.length)return null;const pos=new Float32Array(L.length*3);L.forEach((q,i)=>{pos[i*3]=q.x;pos[i*3+1]=TH(q.x,q.z)+q.h;pos[i*3+2]=q.z});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.computeBoundingSphere();
  const m=new THREE.PointsMaterial({map:NOCH.gt,color:col,size,sizeAttenuation:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=4;p.visible=false;p.userData.dr=1;scene.add(p);return p};
 NOCH.heads=[mk(AL.filter(q=>q.k!==1),MOB?3.2:2.8,0xffe0b8),mk(AL.filter(q=>q.k===1),MOB?2:1.7,0xffc988)].filter(Boolean)}
function nochInit(){NOCH.init=true;try{nochVL()}catch(e){console.warn('noch VL',e)}
 /* пляма під ліхтарем: яскравий центр під світильником і м'який спад (як від справжньої лампи), а не рівний диск. Свої плями (а не POOLM з квадратів міста:
    ті шматки відсікались разом з дрібницями й на знімках їх не було видно) — до 170 найближчих ліхтарів, перебираються раз на пів секунди */
 {const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),im=g.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const r=Math.hypot(x-63.5,y-63.5)/64;const a=Math.max(0,Math.min(1,(1/(1+r*r*12)-.077)*(1-r*r*.5)*1.1));const i=(y*128+x)*4;im.data[i]=255;im.data[i+1]=214;im.data[i+2]=160;im.data[i+3]=a*255}g.putImageData(im,0,0);
  const t=new THREE.CanvasTexture(c);NOCH.pm=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-20});
  const pg=new THREE.PlaneGeometry(1,1);pg.rotateX(-Math.PI/2);NOCH.pools=new THREE.InstancedMesh(pg,NOCH.pm,NOCH.PN);NOCH.pools.count=0;NOCH.pools.frustumCulled=false;NOCH.pools.renderOrder=3;NOCH.pools.visible=false;NOCH.pools.userData.dr=1;scene.add(NOCH.pools)}
 /* світлові конуси під ліхтарями (28.12, owl «обьемный свет»): у вечірньому повітрі видно світло від лампи до землі — ясніше біля світильника, у снігопад, дощ і туман сильніше.
    Прозорий конус, яскравіший там, де погляд іде крізь його середину; поруч із камерою зникає (щоб не «молоко» в обличчя). ПК — 60 найближчих ліхтарів, телефон — 24, тонші. ?novol — вимкнути */
 if(!/[?&]novol/.test(location.search)){NOCH.CN=MOB?24:60;const cg=new THREE.CylinderGeometry(.1,1,1,MOB?10:16,1,true);cg.translate(0,-.5,0);
  NOCH.cm=new THREE.ShaderMaterial({uniforms:{op:{value:0},col:{value:new THREE.Color(0xffcf96)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
   vertexShader:`varying float vY;varying float vF;varying float vD;void main(){vY=-position.y;mat4 mm=modelMatrix*instanceMatrix;vec4 mv=viewMatrix*mm*vec4(position,1.);vec3 n=normalize((viewMatrix*mm*vec4(normal.x,0.,normal.z,0.)).xyz);vF=abs(dot(n,normalize(-mv.xyz)));vD=-mv.z;gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`uniform float op;uniform vec3 col;varying float vY;varying float vF;varying float vD;void main(){float a=op*pow(vF,1.8)*(1.-vY*.8)*smoothstep(1.5,6.,vD)*(1.-smoothstep(70.,150.,vD));gl_FragColor=vec4(col*a,1.);}`});
  NOCH.cones=new THREE.InstancedMesh(cg,NOCH.cm,NOCH.CN);NOCH.cones.count=0;NOCH.cones.frustumCulled=false;NOCH.cones.renderOrder=4;NOCH.cones.visible=false;NOCH.cones.userData.dr=1;scene.add(NOCH.cones)}
 NOCH.gt=nochGlowTex(true);nochHeads();
 /* фари й задні ліхтарі машин, трамваїв, тролейбусів і автобусів: ореоли в точках, що щокадру ставляться біля найближчих машин */
 {const N=MOB?160:320;const mkC=(size,tex)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(N*3),3));g.setDrawRange(0,0);
   const m=new THREE.PointsMaterial({map:tex,size,sizeAttenuation:true,vertexColors:true,transparent:true,opacity:1,depthWrite:false,blending:THREE.AdditiveBlending});const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=4;p.visible=false;scene.add(p);return p};
  const t=nochGlowTex(true);NOCH.cars={hd:mkC(MOB?1.5:1.25,t),tl:mkC(MOB?1.1:.9,t),N,n:0}}
 /* вікна: світиться не однаковий шматок фасаду на кожному поверсі, а різні вікна — частина тепла (лампи розжарювання, торшери), частина холодна (LED, телевізор),
    з різною яскравістю; пізно вночі частина гасне. «Держпром» підсвічений знизу теплими прожекторами. Патч шейдера — лише для світла вікон (emissiveMap) */
 for(const m of FMATS)nochPatch(m)}
function nochPatch(m){if(!m||m.userData.khWin||!m.emissiveMap)return;const im=m.emissiveMap.image,gos=m===FC.__gos,ft=!gos&&im&&im.width===256,sc=gos||ft?1:3;m.userData.khWin=1;if(gos)NOCH.gp=(NOCH.gp||0)+1;
 /* ft — фасад з floorTex (256 px = 16 м, одна плитка на поверх): кожна плитка 16 м × поверх бере один з 4 варіантів того ж малюнка вікон
    (як є, зсув на пів плитки, дзеркало, дзеркало зі зсувом — вікна лишаються на своїх місцях), щоб поверхи не світились однаковими стовпчиками */
 const prev=m.onBeforeCompile;m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);sh.uniforms.khWin=NOCH.U.win;sh.uniforms.khLate=NOCH.U.late;sh.uniforms.khFlood=NOCH.U.flood;
  if(gos){sh.uniforms.khY0=NOCH.U0.y0;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vKhY;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 kw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nkw=instanceMatrix*kw;\n#endif\nvKhY=(modelMatrix*kw).y;}')}
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float khWin;uniform float khLate;uniform float khFlood;'+(gos?'uniform float khY0;varying float vKhY;':'')+'float khNH(vec2 p){p=mod(p,289.);vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}')
   .replace('#include <emissivemap_fragment>',`#ifdef USE_EMISSIVEMAP
 vec2 khC=floor(vUv*${sc}.);float kh=khNH(khC+vec2(17.,3.)),kh2=khNH(khC*1.7+vec2(5.,41.)),kh3=khNH(khC*.9+vec2(71.,13.)),kh4=khNH(khC+vec2(3.,97.));vec2 khU=vUv;
 ${ft?'float khF=fract(vUv.x),khV=floor(kh4*4.);khF=khV<.5?khF:khV<1.5?fract(khF+.5):khV<2.5?1.-khF:fract(1.5-khF);khU.x=mix(vUv.x,khC.x+khF,khWin);':''}
 vec4 emissiveColor=texture2D(emissiveMap,khU);emissiveColor.rgb=emissiveMapTexelToLinear(emissiveColor).rgb;
 float khOn=mix(1.,step(.12+khLate*.5,kh),khWin);/* частина вікон темна; після півночі — більше */
 vec3 khT=kh2<.24?vec3(.5,.72,1.25):kh2<.36?vec3(1.,.97,.9):vec3(1.12,.92,.7)*(.9+.2*kh3);/* холодні LED і телевізори, нейтральні, теплі */
 totalEmissiveRadiance*=emissiveColor.rgb*mix(vec3(1.),khT*(.4+.95*kh3)*khOn,khWin);
#endif
${gos?'/* прожектори знизу: яскравіше біля землі, вгорі слабше */totalEmissiveRadiance+=diffuseColor.rgb*khFlood*vec3(1.,.8,.56)*clamp(1.5-(vKhY-khY0)/34.,.12,1.5);':''}`);if(gos)sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>','{float khK=1.-.78*clamp(khFlood/.36,0.,1.);reflectedLight.indirectDiffuse*=khK;reflectedLight.directDiffuse*=khK;}/* вночі фасад освітлюють прожектори, не небо */\n#include <aomap_fragment>')};
 m.customProgramCacheKey=()=>'khwin'+sc+(ft?'f':'')+(gos?'g':'');m.needsUpdate=true}
function nochTick(dt){if(NOCH.off)return;if(!NOCH.init)nochInit();for(let i=NOCH.pn||0;i<FMATS.length;i++)nochPatch(FMATS[i]);NOCH.pn=FMATS.length;
 nochVLTick(dt);const on=LC.on||0;NOCH.on=on;const h=S.t/60;/* пізно: з 23:30 до 5:00 — частина вікон гасне (найбільше о 2–4) */const late=h>=23.5?Math.min(1,(h-23.5)/2):h<5?(h<3.5?1:1-(h-3.5)/1.5):0;NOCH.late=late;
 NOCH.U.win.value=on>.02?1:0;if(typeof SHOPU!=='undefined')SHOPU.on.value=on>.02?on*(1-.55*late)*(MOB?.42:.36):0;NOCH.U.late.value=late;NOCH.U.flood.value=.36*on;if(!NOCH.U0.set){NOCH.U0.set=1;NOCH.U0.y0.value=TH(-128,-374)}
 /* ніч: світло міста знизу на хмарах, трохи більше розсіяного теплого світла від вулиць (інакше дорога між ліхтарями — суцільна чорнота) */
 if(skyU.cN)skyU.cN.value=on;if(on>0){hemi.intensity+=(MOB?.2:.18)*on;hemi.groundColor.lerp(C_(0x54402c),.5*on);hemi.color.lerp(C_(0x5c6c8c),.35*on)}
 POOLM.visible=false;/* старі плями з квадратів міста замінено своїми (нижче) */
 if(LAMPS.length!==NOCH.nl)nochHeads();
 for(const p of NOCH.heads){p.visible=on>.03;p.material.opacity=Math.min(1,on*1.1)}
 const tp=inCar?inCar.g.position:P.position;NOCH.t-=dt;NOCH.pt=(NOCH.pt||0)-dt;
 {const pl=NOCH.pools;pl.visible=on>.03;NOCH.pm.opacity=(WINTER?.55:.75)*Math.min(1,on*1.1);
  if(pl.visible&&NOCH.pt<=0){NOCH.pt=.5;const cx=cam.position.x,cz=cam.position.z,R=MOB?120:170,L=[];for(const q of NOCH.AL){const dx=q.x-cx,dz=q.z-cz;if(Math.abs(dx)<R&&Math.abs(dz)<R)L.push([dx*dx+dz*dz,q])}
   L.sort((a,b)=>a[0]-b[0]);const n=Math.min(L.length,NOCH.PN),M=NOCH.M4||(NOCH.M4=new THREE.Matrix4());for(let i=0;i<n;i++){const q=L[i][1],r=(q.r||11)*1.5;M.makeScale(r,1,r);M.setPosition(q.x,TH(q.x,q.z)+.27,q.z);pl.setMatrixAt(i,M)}pl.count=n;pl.instanceMatrix.needsUpdate=true;
   const cn=NOCH.cones;if(cn){const m=Math.min(n,NOCH.CN);for(let i=0;i<m;i++){const q=L[i][1],h=Math.max(2,q.h-.2),r=(q.r||11)*(q.k===1?.34:.42);M.makeScale(r,h,r);M.setPosition(q.x,TH(q.x,q.z)+q.h-.2,q.z);cn.setMatrixAt(i,M)}cn.count=m;cn.instanceMatrix.needsUpdate=true}}
  if(NOCH.cones){const W=typeof WX!=='undefined'&&WX.inited?Math.max(WX.fog,WX.snow,WX.rain*.8):0;NOCH.cones.visible=pl.visible;NOCH.cm.uniforms.op.value=(window.__coneK||1)*(MOB?.34:.3)*Math.min(1,on*1.1)*(.7+.8*W)*(WINTER?1.1:1)}}
 /* живі джерела: 4 найближчі до камери ліхтарі (ПК) — освітлюють стіни, людей і машини поряд */
 if(NLT.length&&NOCH.t<=0){NOCH.t=.35;if(on<.03){for(const l of NLT)l.intensity=0}else{const cx=cam.position.x,cz=cam.position.z,_v=cam.getWorldDirection(NOCH.v||(NOCH.v=new THREE.Vector3())),fx=_v.x,fz=_v.z;const best=[];
   for(const q of NOCH.AL){const dx=q.x-cx,dz=q.z-cz;if(Math.abs(dx)>70||Math.abs(dz)>70)continue;const d=dx*dx+dz*dz,ahead=(dx*fx+dz*fz)>-8;const sc=d*(ahead?1:3);if(best.length<4||sc<best[3][0]){best.push([sc,q]);best.sort((a,b)=>a[0]-b[0]);if(best.length>4)best.pop()}}
   NLT.forEach((l,i)=>{const q=best[i]&&best[i][1];if(!q){l.intensity=0;return}l.position.set(q.x,TH(q.x,q.z)+q.h-.4,q.z);l.distance=q.k===1?14:22;l.intensity=(q.k===1?.8:1.1)*on})}}
 /* фари й задні ліхтарі */
 const C=NOCH.cars;C.hd.visible=C.tl.visible=on>.04;if(!C.hd.visible)return;const R2=MOB?90:150,ph=C.hd.geometry.attributes.position.array,chd=C.hd.geometry.attributes.color.array,pt=C.tl.geometry.attributes.position.array,ctl=C.tl.geometry.attributes.color.array;let nh=0,nt=0;
 const put=(A,cA,n,x,y,z,r,g,b)=>{A[n*3]=x;A[n*3+1]=y;A[n*3+2]=z;cA[n*3]=r;cA[n*3+1]=g;cA[n*3+2]=b};
 for(const c of CARS){if(!c.g.visible||c.hlOff||(c.dmg&&c.dmg.hl))continue;const p=c.g.position;if(Math.abs(p.x-tp.x)>R2||Math.abs(p.z-tp.z)>R2)continue;if(!(c.ai||c===inCar||c.cop||c.lit||c.kind==='tram'||c.rail))continue;if(nh+2>C.N||nt+2>C.N)break;
  const big=!!BIGK[c.kind],a=c.g.rotation.y,sa=Math.sin(a),ca=Math.cos(a),L=(c.L||4.4)/2+.05,W=Math.max(.5,(c.W||1.8)/2-(big?.35:.28)),y=p.y+(big?(c.kind==='tram'?1.05:.95):.68),yt=p.y+(big?1.2:.8);
  for(const sd of[-1,1]){const lx=sd*W;put(ph,chd,nh++,p.x+lx*ca+L*sa,y,p.z-lx*sa+L*ca,1,.93,.8);const b=c.brk?1:.45;put(pt,ctl,nt++,p.x+lx*ca-L*sa,yt,p.z-lx*sa-L*ca,b,.06*b,.03*b)}}
 C.hd.geometry.setDrawRange(0,nh);C.tl.geometry.setDrawRange(0,nt);C.n=nh/2;for(const q of[C.hd,C.tl]){q.geometry.attributes.position.needsUpdate=true;q.geometry.attributes.color.needsUpdate=true;q.material.opacity=Math.min(1,on*1.2)}}
