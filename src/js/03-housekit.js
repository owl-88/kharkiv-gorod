/* скло будинків з об'ємними вікнами (вітрини й вікна поверхів) вночі світиться зсередини (28.12, owl «свечение витрин»; раніше ці вікна вночі були всі чорні): тепле світло, частина холодна (LED), частина темна —
   за хешем місця (вітрина ~2,6 м), один спільний перемикач SHOPU.on (ставить 07f-noch). Шейдер, 0 трикутників, ПК і телефон; ?noshop — вимкнути */
const SHOPU={on:{value:0},sb:{value:new THREE.Color(.55,.6,.66)},st:{value:new THREE.Color(.35,.45,.6)}},SHOP_OFF=/[?&]noshop/.test(location.search);
/* вдень скло не однотонне синє «пластикове», а відбиває, як справжнє: зверху небо (колір неба з погоди), нижче — силуети будинків навпроти й темна вулиця; що косіше дивишся, то сильніше (Френель). Вночі відбиття слабне, щоб було видно світло зсередини. ?noref — вимкнути */
const SHOP_REF=/[?&]noref/.test(location.search)?'':`{vec3 V=normalize(vKhSW-cameraPosition),N=normalize(vKhSN);if(dot(N,V)>0.)N=-N;vec3 Rf=reflect(V,N);float F=.1+.9*pow(1.-clamp(dot(-V,N),0.,1.),4.);
 float az=atan(Rf.z,Rf.x)*5.;float hb=fract(sin(floor(az)*91.37)*437.58),hh=.07+.26*hb*hb*step(.18,hb);float el=Rf.y;
 vec3 sky=mix(khSB,khST,clamp(el*1.6,0.,1.)),bld=khSB*vec3(.36,.34,.33)*(.8+.4*hb),gnd=khSB*.2;
 vec3 rc=el<0.?gnd:mix(bld,sky,smoothstep(hh-.01,hh+.01,el));float k=clamp(F,0.,.82)*(1.-.7*khShop/.4);outgoingLight=mix(outgoingLight,rc,clamp(k,0.,.82));}`;
function shopGlassMat(m){if(SHOP_OFF)return m;m.onBeforeCompile=function(sh,r){THREE.Material.prototype.onBeforeCompile.call(this,sh,r);sh.uniforms.khShop=SHOPU.on;const WU=typeof WX!=='undefined'&&WX.U;sh.uniforms.khSB=WU?WU.khSkyB:SHOPU.sb;sh.uniforms.khST=WU?WU.khSkyT:SHOPU.st;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vKhSW,vKhSN;').replace('#include <project_vertex>','#include <project_vertex>\nvKhSW=(modelMatrix*vec4(transformed,1.)).xyz;vKhSN=mat3(modelMatrix)*objectNormal;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vKhSW,vKhSN;uniform float khShop;uniform vec3 khSB,khST;').replace('#include <envmap_fragment>','#include <envmap_fragment>\n'+SHOP_REF).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(khShop>0.){vec3 cl=floor(vKhSW/vec3(2.6,3.2,2.6));float h=fract(sin(dot(cl,vec3(12.9898,78.233,37.719)))*43758.5453);float lit=step(.3,h);vec3 wc=mix(vec3(1.,.66,.36),vec3(.8,.88,1.),step(.84,h));float fy=fract(vKhSW.y/3.2);totalEmissiveRadiance+=wc*khShop*lit*(.4+.6*fract(h*7.31))*(1.2-vColor.g)*(.75+.5*smoothstep(.9,.1,fy));}')};
 m.customProgramCacheKey=()=>'khshop2';return m}

function houseKit(b,K){let kBase=null;if(K.h)b.h=K.h;const p=b.p,H=b.h;let cx=0,cz=0;for(const q of p){cx+=q[0];cz+=q[1]}cx/=p.length;cz/=p.length;const y0=EXB!=null?EXB:(HG?THmin(p):0);
 const gf=K.gf||Math.min(5,Math.max(3.4,H*.2)),att=K.att||.9;const W=hx3(K.wall),T=hx3(K.trim||'#f1ece2'),B=hx3(K.base||K.wall),DK=hx3('#2a2623'),RS=hx3(K.rust||'#000');const Gm={pos:[],nor:[],col:[],idx:[],lin:0},Gg={pos:[],nor:[],col:[],idx:[]};
 /* перший поверх кожного вуличного фасаду — від рівня свого тротуару (04-build edgeGF, власник 22.12): на ребрі з вищою вулицею вікна, пояс і цоколь піднімаються на dy[i] *//* той самий підйом, що порахував gfPrep (по ньому меряє й автотест): (якщо висота не змінилась; інакше — заново з новою висотою) власний перерахунок із запасом gf+2 обнуляв підйом на 7-метрових будинках — вітрини лишалися в землі (власник 23.12) */const kDy=HG&&EXB!=null&&typeof edgeGF==='function'?(b.p._gf&&Math.abs(b.p._gf.G-y0)<.01&&Math.abs((b.p._gf.top||0)-(y0+H))<.01?b.p._gf.dy:edgeGF(p,y0,y0+H,Math.max(4.4,gf+.4))):null;b.p._gf={G:y0,dy:kDy};
 /* стіни — з фактурою штукатурки й рельєфом (stuccoMat, 00-core), а не однотонні «пластикові» (скарга власника 21.12) */const wm=stuccoMat(K.wall);if(!K.noWall)extrude(p,0,H,[roofM,wm]);if(K.base&&K.base!==K.wall)kBase=extrude(p,0,gf,[roofM,stuccoMat(K.base,{polygonOffset:true,polygonOffsetFactor:-.5,polygonOffsetUnits:-1})]);if(kDy&&kBase)edgeShift(kBase,p,kDy,'top');
 const nf=Math.max(1,Math.round((H-gf-att)/(K.fh||3.4))),fh=(H-gf-att)/nf;const GL=hx3('#22313b');const RV=mulberry(Math.round(cx*13+cz*7)|0);
 for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<2.4)continue;const ux=(C[0]-A[0])/L,uz=(C[1]-A[1])/L;let nx=-uz,nz=ux;if(pip((A[0]+C[0])/2+nx*.4,(A[1]+C[1])/2+nz*.4,p)){nx=-nx;nz=-nz}
  const E=kDy?kDy[i]:0;  const at=(u,y,e)=>[A[0]+ux*u+nx*e,y,A[1]+uz*u+nz*e];const box=(u,y,e,w,h,d,c)=>{const q=at(u,y,e);const v=.94+RV()*.07;/* ліпнина не ідеально однакова: ±3–4 % тону — не «пластик» */oBox(Gm,q[0],q[1],q[2],ux,uz,nx,nz,w,h,d,[c[0]*v,c[1]*v,c[2]*v])};const gq=(u,y,w,h)=>{/* скло на 3,5 см від стіни; рами й наличники виступають на 3–4 см перед склом — без z-конфлікту по краях */const q=at(u,y,.035);oQuad(Gg,q[0],q[1],q[2],ux,uz,nx,nz,w,h,GL)};
  const street=roadDist((A[0]+C[0])/2+nx*5,(A[1]+C[1])/2+nz*5)<16;const bayW=K.bay||3.2;const n=Math.max(1,Math.round(L/bayW)),bw=L/n;
  // карниз, парапет, пояс над першим поверхом
  box(L/2,H-att+.22,.25,L+.5,.44,.5,T);box(L/2,H-att+.5,.36,L+.7,.14,.72,T);box(L/2,gf+E,.1,L+.2,.22,.2,T);
  if(K.stripe){for(let y=.6+E;y<(K.stripe==='all'?H-att:gf+E);y+=.5)box(L/2,y,.02,L,.05,.04,RS)}else for(let y=.5+E;y<gf+E-.2;y+=.5)box(L/2,y,.02,L,.04,.04,hx3('#000'));
  if(K.bands)for(let f=1;f<nf;f++)if(!E||gf+E+f*fh<H-att-.3)box(L/2,gf+E+f*fh,.06,L,.14,.12,T);
  if(K.pil&&n>1)for(let k=0;k<=n;k++)box(k*bw,(gf+E+H-att)/2,.07,.38,H-att-gf-E,.14,T);
  if(K.cols&&n>1){const r=K.colR||.32;Gm.c=T;for(let k=0;k<=n;k++){const q=at(k*bw,0,.45);cylSeg(Gm,q[0],gf+E+K.colFrom*fh,q[2],q[0],H-att,q[2],r,r*.9,8);const ln=Gm.pos.length/3;}while(Gm.col.length<Gm.pos.length)Gm.col.push(T[0],T[1],T[2])}
  // перший поверх
  const gAt=u=>{const q=at(u,0,.5);return (HG?TH(q[0],q[2]):0)-y0};// рівень землі біля стіни (на схилі вікна не ховаються під тротуар)
  /* вітрина — лише на справжню вулицю (residential і вище); у дворі й проїзді — звичайне вікно (власник 22.12, Римарська, 6) */const shopSt=street&&K.shop!==false&&RP&&roadRankNear((A[0]+C[0])/2+nx*5,(A[1]+C[1])/2+nz*5,12)>=2;
  const gqS=(u,y,w,h)=>{/* скло вітрини з відблиском неба: зверху світліше, донизу темніше */gq(u,y,w,h);const c=Gg.col,L=c.length;const TOP=[.50,.60,.68],BOT=[.10,.14,.18];for(let v=0;v<4;v++){const q=v>=2?TOP:BOT;c[L-12+v*3]=q[0];c[L-12+v*3+1]=q[1];c[L-12+v*3+2]=q[2]}};
  for(let k=0;k<n;k++){const u=(k+.5)*bw;const q0=at(u,0,0);if(b._ds&&Math.hypot(b._ds.x-q0[0],b._ds.z-q0[2])<Math.min(bw*.7,K.gw||2.4)/2+.9)continue;/* не на дверях */
   const okS=shopSt&&!(typeof shopSpotOK==='function'&&HG&&!shopSpotOK(q0[0],q0[2],nx,nz,p,y0+gf*.46+E-Math.min(gf*.62,2.6)/2));/* де вітрині не місце (проїзд, арка, урвище) — звичайне вікно, а не порожня стіна */
   if(!okS){/* звичайне вікно першого поверху: рама, наличник, підвіконня */const ww=Math.min(bw*.5,K.ww||1.25),wh=Math.min(gf*.5,K.wh||1.85),yc=gf*.5+E;if(yc-wh/2-.2<gAt(u)+.12)continue;gqS(u,yc,ww,wh);box(u,yc,.075,.06,wh,.05,T);box(u-ww/2-.06,yc,.07,.13,wh+.1,.14,T);box(u+ww/2+.06,yc,.07,.13,wh+.1,.14,T);box(u,yc+wh/2+.08,.07,ww+.3,.12,.14,T);box(u,yc-wh/2-.08,.12,ww+.38,.12,.24,T);continue}
   const shop=true;const ww=Math.min(bw*.7,K.gw||2.4),wh=Math.min(gf*.62,2.6),yc=gf*.46+E;if(yc-wh/2<gAt(u)+.12)continue;if(window.__SHOPW){const q=at(u,0,0);window.__SHOPW.push([q[0],q[2],y0+yc-wh/2,y0+yc+wh/2,ww,nx,nz,'houseKit',p])}
   if(K.gwin==='arch'){gqS(u,yc,ww,wh);box(u,yc-wh/2-.12,.12,ww+.4,.12,.26,T);const r2=ww/2;for(let a=0;a<6;a++){const t1=Math.PI*a/6,t2=Math.PI*(a+1)/6;const x1=Math.cos(t1)*r2,y1=Math.sin(t1)*r2,x2=Math.cos(t2)*r2,y2=Math.sin(t2)*r2;const q=at(u,0,.035);const b0=Gg.pos.length/3;Gg.pos.push(q[0],yc+wh/2,q[2],q[0]+ux*x1,yc+wh/2+y1,q[2]+uz*x1,q[0]+ux*x2,yc+wh/2+y2,q[2]+uz*x2);Gg.nor.push(nx,0,nz,nx,0,nz,nx,0,nz);/* верх арки вітрини: обхід проти годинникової, як у oQuad (нормаль назовні), і колір верху скла (gqS). Було b0,b0+2,b0+1 і темне GL — трикутники дивились у стіну, двобічний матеріал світив їх зі зворотного боку, і над вітринами чорніли «провали» (owl 27.12, Сумська, 2; тест face_flip) */Gg.col.push(.50,.60,.68,.50,.60,.68,.50,.60,.68);Gg.idx.push(b0,b0+1,b0+2);box(u+(x1+x2)/2,yc+wh/2+(y1+y2)/2,.06,Math.hypot(x2-x1,y2-y1)+.06,.2,.14,T)}box(u-ww/2-.08,yc,.06,.16,wh,.14,T);box(u+ww/2+.08,yc,.06,.16,wh,.14,T)}
   else{gqS(u,yc,ww,wh);/* рама з усіх боків, імпост, підвіконня з каменю — як вітрини на вулиці */box(u,yc+wh/2+.1,.06,ww+.3,.18,.16,DK);box(u-ww/2,yc,.05,.1,wh,.1,DK);box(u+ww/2,yc,.05,.1,wh,.1,DK);box(u,yc-wh/2-.04,.05,ww+.1,.1,.1,DK);box(u,yc+wh*.22,.05,ww,.06,.08,DK);box(u,yc-wh/2-.16,.12,ww+.4,.12,.26,T)}}
  // поверхи
  for(let f=0;f<nf;f++){const y=gf+E+f*fh,top=f===nf-1;for(let k=0;k<n;k++){const u=(k+.5)*bw;const ww=Math.min(bw*.5,K.ww||1.25),wh=Math.min(fh*.58,K.wh||1.85),yc=y+fh*.48;if(yc-wh/2-.2<gAt(u)+.12||(E>0&&yc+wh/2+.6>H-att))continue;/* верхній поверх не влазить лише коли фасад піднято (E>0); без підйому — як було */
    gq(u,yc,ww,wh);box(u,yc,.075,.06,wh,.05,T);box(u,yc+wh*.18,.075,ww,.05,.05,T);// імпост і фрамуга
    box(u-ww/2-.06,yc,.07,.13,wh+.1,.14,T);box(u+ww/2+.06,yc,.07,.13,wh+.1,.14,T);box(u,yc-wh/2-.08,.12,ww+.38,.12,.24,T);// наличник і підвіконня
    const tp=(K.top&&K.top[f])||K.win||'rect';
    if(tp==='arch'){const r2=ww/2+.06;for(let a=0;a<7;a++){const t1=Math.PI*a/7,t2=Math.PI*(a+1)/7;const x1=Math.cos(t1)*r2,y1=Math.sin(t1)*r2,x2=Math.cos(t2)*r2,y2=Math.sin(t2)*r2;box(u+(x1+x2)/2,yc+wh/2+(y1+y2)/2,.07,Math.hypot(x2-x1,y2-y1)+.05,.14,.14,T);const q=at(u,0,.035);const b0=Gg.pos.length/3;Gg.pos.push(q[0],yc+wh/2,q[2],q[0]+ux*x1*.92,yc+wh/2+y1*.92,q[2]+uz*x1*.92,q[0]+ux*x2*.92,yc+wh/2+y2*.92,q[2]+uz*x2*.92);Gg.nor.push(nx,0,nz,nx,0,nz,nx,0,nz);Gg.col.push(...GL,...GL,...GL);Gg.idx.push(b0,b0+2,b0+1)}}
    else if(tp==='ped'){box(u,yc+wh/2+.12,.12,ww+.5,.12,.24,T);box(u-(ww+.5)/4,yc+wh/2+.36,.12,(ww+.5)/2+.05,.1,.2,T);box(u+(ww+.5)/4,yc+wh/2+.36,.12,(ww+.5)/2+.05,.1,.2,T);box(u,yc+wh/2+.5,.12,.3,.16,.2,T)}
    else if(tp==='hood'){box(u,yc+wh/2+.16,.14,ww+.55,.16,.28,T);box(u,yc+wh/2+.33,.14,ww+.35,.08,.2,T)}
    else box(u,yc+wh/2+.1,.08,ww+.26,.12,.16,T);
    if(K.balc&&K.balc.includes(f)&&(k%(K.balcEvery||2)===1||n<3)){box(u,y+.12,.55,ww+1.1,.14,1.0,T);for(let t=-.5;t<=.5;t+=.125)box(u+t*(ww+1),y+.6,1.0,.035,.9,.035,DK);box(u,y+1.05,1.0,ww+1.1,.05,.05,DK)}}}}
 const gM=geoFrom(Gm);const mm=new THREE.Mesh(gM,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));mm.position.y=y0;mm.userData.dr=1;mm.castShadow=mm.receiveShadow=true;scene.add(mm);
 const gG=geoFrom(Gg);const gm2=new THREE.Mesh(gG,shopGlassMat(new THREE.MeshPhongMaterial({color:0xffffff,vertexColors:true,shininess:90,specular:0x8899aa,side:THREE.DoubleSide})));gm2.position.y=y0;gm2.userData.dr=1;scene.add(gm2)}
// ярус вежі горсовету: білий камінь, пілястри, високі вікна між ними, пояс із рослинним ліпним фризом (розетки), карниз
function towerKit(b,from,to){const p=b.p;extrude(p,from,to,[mat(0xefece4),stuccoMat('#efece4')]);const y0=(EXB!=null?EXB:0);const G={pos:[],nor:[],col:[],idx:[]},Gg={pos:[],nor:[],col:[],idx:[]};const T=hx3('#f7f5ef'),O=hx3('#e2ded4'),GL=hx3('#2a3640');
 for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<2)continue;const ux=(C[0]-A[0])/L,uz=(C[1]-A[1])/L;let nx=-uz,nz=ux;if(pip((A[0]+C[0])/2+nx*.4,(A[1]+C[1])/2+nz*.4,p)){nx=-nx;nz=-nz}
  const at=(u,y,e)=>[A[0]+ux*u+nx*e,y,A[1]+uz*u+nz*e];const box=(u,y,e,w,h,d,c)=>{const q=at(u,y,e);oBox(G,q[0],q[1],q[2],ux,uz,nx,nz,w,h,d,c)};const n=Math.max(1,Math.round(L/2.6)),bw=L/n,H=to-from;
  for(let k=0;k<=n;k++)box(k*bw,from+H*.4,.1,.42,H*.8,.2,T);for(let k=0;k<n;k++){const u=(k+.5)*bw;const q=at(u,from+H*.36,.03);oQuad(Gg,q[0],q[1],q[2],ux,uz,nx,nz,bw*.42,H*.46,GL);box(u,from+H*.36-H*.24,.12,bw*.6,.12,.24,T)}
  box(L/2,from+H*.74,.08,L,.1,.16,T);box(L/2,from+H*.88,.08,L,.1,.16,T);for(let u=.5;u<L-.3;u+=1.1){box(u,from+H*.81,.12,.5,.5,.12,O);box(u,from+H*.81,.18,.24,.24,.1,T)}
  box(L/2,to-.15,.3,L+.4,.3,.6,T)}
 const m=new THREE.Mesh(geoFrom(G),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));m.position.y=y0;m.userData.dr=1;m.castShadow=true;scene.add(m);const g2=new THREE.Mesh(geoFrom(Gg),new THREE.MeshPhongMaterial({vertexColors:true,shininess:90,side:THREE.DoubleSide}));g2.position.y=y0;g2.userData.dr=1;scene.add(g2)}
// параметри будинків (за фото, що раніше були наклеєні; тепер — лише зразок)

// контури будинків, зібраних конструктором фасадів: частини будівель (building:part) усередині них не малюємо — інакше два фасади накладаються і мерехтять
/* автоперевірка (?check): записуємо базу кожного будинку для tools/test/check.py */const CHK=/[?&]check/.test(location.search)?(window.__CHK=[]):null;
let KITP=null;function kitPre(){KITP=[];for(const b of D.b)if(b.ad==='11/13'&&!b.part&&Math.abs(b.p[0][0]-638)<2&&Math.abs(b.p[0][1]-1033)<2)b.ad='Театральний провулок, 11/13';/* в OSM без вулиці; будинок вказав користувач міткою на карті 17.12 */for(const b of D.b){if(b.ad&&/^Римарська, /.test(b.ad)&&!HOUSEKIT[b.ad]&&!b.part&&b.h>=6.5&&b.h<30){const PAL=['#e4dccd','#d9c39a','#e8d7b4','#cdb9a0','#e2c98e','#d7d3c8','#e9cfc0','#c9cfc4'];const hh=[...b.ad].reduce((s2,c)=>s2*31+c.charCodeAt(0)>>>0,7);
   HOUSEKIT[b.ad]={gf:b.h>12?4.4:3.8,wall:PAL[hh%PAL.length],trim:'#f5f0e6',bay:2.9+(hh>>3)%3*.2,pil:(hh>>5)%2,win:['rect','hood','arch','ped'][(hh>>7)%4],bands:(hh>>9)%2,fh:3.4}}}
 for(const b of D.b)if(!b.part&&b.ad&&(HOUSEKIT[b.ad]||HOUSEPH[b.ad]))KITP.push(b)}
const inKit=(x,z)=>KITP&&KITP.some(k=>pip(x,z,k.p));
const HOUSEKIT={
 // Театральний провулок, 11/13 — за фото (kh.vgorode.ua, від користувача 16.12): піщаний 7-поверховий, перший поверх облицьований сірою цеглою, над ним карниз, вище — вертикальні смуги вузьких вікон між пілястрами
 'Театральний провулок, 11/13':{gf:4.2,wall:'#cdbf9e',base:'#6b6d6b',trim:'#d9cdb0',bay:2.3,pil:1,win:'rect',bands:0,fh:3.1},
 // Григорія Сковороди — за фото Commons 2020–2026 (див. «Джерела»): 3 — модерн, сіра штукатурка з ліпними панно на еркері; 14 (інститут Мечникова) — світлий неокласицизм з колонами;
 // 31 — рожевий двоповерховий з білими лиштвами; 41 і 57 — рустований камінь; 53 — білий модерн; 54 — світло-вохристий сталінський; 62 — білий з арковими вікнами
 'Григорія Сковороди, 3':{gf:4.6,wall:'#c9c6bb',trim:'#f1efe8',bay:3,pil:1,win:'rect',balc:[2,3],balcEvery:3,fh:3.4},
 'Григорія Сковороди, 14':{gf:5,wall:'#d9dad6',trim:'#f4f4f2',gwin:'rect',bay:3.2,cols:1,colFrom:0,win:'rect',bands:1,fh:4},
 'Григорія Сковороди, 31':{gf:3.6,wall:'#d99aa0',trim:'#f8f2ee',bay:2.8,win:'hood',fh:3.4},
 'Григорія Сковороди, 41':{gf:4.4,wall:'#a89c86',trim:'#c9bfae',rust:'#7d725f',stripe:'all',bay:3,win:'rect',fh:3.4},
 'Григорія Сковороди, 53':{gf:4.4,wall:'#e3e2dd',trim:'#fbfbf8',bay:3,pil:1,win:'rect',bands:1,fh:3.4},
 'Григорія Сковороди, 54':{gf:4.8,wall:'#d8cfb6',trim:'#efe9da',bay:3.2,win:'rect',balc:[1,2,3,4],balcEvery:3,fh:3.3},
 'Григорія Сковороди, 57':{gf:4.2,wall:'#a99b84',trim:'#c8bca8',rust:'#7a6e5c',stripe:'all',bay:3,win:'ped',fh:3.5},
 'Григорія Сковороди, 62':{gf:4,wall:'#eef0ef',trim:'#ffffff',gwin:'arch',bay:3.2,pil:1,win:'arch',fh:3.6},
 // Римарська — за фото Commons 2018–2025 (див. «Джерела»): «Саламандра» (22) — вохра з колосальними колонами і арковими вікнами першого поверху; 23 — рожевий модерн з арками;
 // 19 — світлий модерн; 9 — жовтий двоповерховий; 4 — білий одноповерховий на бутовому цоколі; філармонія (21) — кремова з білими пілястрами
 'Римарська, 22':{gf:5.2,wall:'#d8c27c',trim:'#f2ead0',gwin:'arch',gw:2.4,bay:3.2,cols:1,colFrom:1,win:'rect',balc:[1],balcEvery:2,fh:3.7},
 'Римарська, 23':{gf:4.6,wall:'#d8919a',trim:'#f6e2e4',gwin:'arch',bay:3.4,pil:1,win:'arch',top:[0,0,'arch'],fh:4},
 'Римарська, 19':{gf:4.6,wall:'#dcd5cb',trim:'#f4f1ec',bay:3,win:'rect',bands:1,balc:[1,2],balcEvery:3,fh:3.5},
 'Римарська, 9':{h:8.2,gf:4,wall:'#e6cc68',trim:'#f8f4e6',bay:3,win:'rect',fh:3.4},
 'Римарська, 4':{h:5.2,gf:2.4,wall:'#efe9e0',base:'#7d6a5a',trim:'#fbf8f2',bay:2.6,win:'rect',fh:2.1,att:.7},
 'Римарська, 21':{h:12.5,gf:5,wall:'#ecd89c',trim:'#fbf8ee',gwin:'rect',gw:2.2,bay:3.4,pil:1,win:'rect',bands:1,fh:3.6},
 'Бурсацький узвіз, 3':{h:10.7,gf:4,wall:'#e6c27a',trim:'#f4ecd6',bay:2.8,pil:1,win:'rect',bands:1,fh:3.3},
 'Бурсацький узвіз, 5':{gf:3.8,wall:'#ead9b8',trim:'#f5efe2',bay:2.9,win:'hood',fh:3.4},
 'Бурсацький узвіз, 7':{gf:3.2,wall:'#ead9b8',trim:'#f5efe2',bay:2.9,win:'rect',fh:3.2},
 'Бурсацький узвіз, 7/14':{gf:3.8,wall:'#e8d3ae',trim:'#f5efe2',bay:3,win:'arch',fh:3.4},
 'Бурсацький узвіз, 14/7':{gf:3.2,wall:'#e8d3ae',trim:'#f5efe2',bay:3,win:'rect',fh:3.2},
 'Бурсацький узвіз, 6':{gf:4,wall:'#f0eadc',trim:'#fbf8f1',bay:3,win:'arch',pil:1,fh:3.4},
 'Бурсацький узвіз, 8':{gf:3.8,wall:'#e9d6b5',trim:'#f6efe0',bay:3,win:'hood',fh:3.4},
 /* фото користувача 16.12 (news.telegraf): руст первого поверху бежевий камінь з арковими вікнами, 2–3 поверхи бежеві, 4–5 світло-сірі з пілястрами, на даху банер «Харків – місто героїв!» */
 /* фото користувача 16.12 (moniacs.kh.ua): сірий 5-поверховий з темним гранітним першим поверхом, пілястри, на заокругленому розі — півкруглі плити лоджій і барабан над дахом з карнизом */
 'Григорія Сковороди, 42':{h:17.3,gf:3.6,wall:'#cdcecb',base:'#3f4244',trim:'#dfdfdc',bay:3.0,pil:1,win:'rect',fh:3.2,shop:true},
 /* фото від користувача 16.12: майдан Конституції, 24 (zabytki.in.ua) — модерн, кремовий, 3 поверхи, над карнизом — сегментна аркова «аттика» з мозаїчним панно, бічні пілони; синя орнаментальна смуга під вікнами верхнього поверху */
 'майдан Конституції, 24':{h:15,gf:4.6,wall:'#efe5cc',trim:'#f8f2e2',base:'#efe5cc',bay:2.8,pil:1,win:'rect',fh:4.6,gwin:'arch',gw:2.2},
 /* майдан Конституції, 28 (moniacs.kh.ua) — неоренесанс: руст першого поверху з арковими вікнами, високий другий поверх з арковими вікнами між пілястрами, над ним — мезонін, у центрі фігурний фронтон з овальним вікном, червоний цоколь */
 'майдан Конституції, 28':{h:17,gf:5.2,wall:'#efe6d0',trim:'#fbf8ef',base:'#e9dfc6',rust:'#c9bc9e',stripe:1,bay:3.4,pil:1,win:'arch',fh:5.6,gwin:'arch',gw:1.8},
 /* Чернишевська, 4 — Компанійський будинок (фото uk.wikipedia, 2018, від користувача 16.12): 5 поверхів, сіро-коричнева «шуба» без білого декору, рустований перший поверх, балкони з металевими ґратами */
 'Чернишевська, 4':{h:17,gf:3.8,wall:'#8d857a',base:'#7b746a',rust:'#5f594f',stripe:1,trim:'#958d81',bay:3.0,win:'rect',fh:3.2,balc:[1,2,3],balcEvery:3},
 /* фото від користувача 16.12 (uk.wikipedia, telegraf, moniacs, domik, novobudovy, kharkovgo) */
 'майдан Конституції, 11':{h:19,gf:4.2,wall:'#ecdfa8',trim:'#f7f3e4',base:'#e4cd7c',rust:'#ddcd92',stripe:'all',pil:1,bay:2.6,win:'arch',fh:3.6,balc:[1,2],balcEvery:5},
 'майдан Конституції, 16-А':{h:15,gf:4,wall:'#c8c1ae',trim:'#a9a69d',base:'#8f9092',bay:3.0,win:'rect',fh:3.3,balc:[1,2],balcEvery:5},
 'Сумська, 40':{h:24,gf:4.4,wall:'#c9ccd0',trim:'#d9dce0',base:'#9b9ea2',rust:'#7f8287',stripe:1,bay:3.0,win:'rect',fh:3.4,balc:[3,4,5],balcEvery:4},
 'Сумська, 53':{h:18,gf:4,wall:'#e4ce8d',trim:'#f3ede0',base:'#d9c27e',pil:1,bay:2.6,win:'rect',fh:3.4,balc:[1,2,3],balcEvery:4},
 'Сумська, 76':{h:20,gf:4.4,wall:'#b8bab9',trim:'#cacccb',base:'#8f908d',rust:'#6f706d',stripe:1,bay:3.0,win:'rect',fh:3.4,balc:[1,2,3],balcEvery:3},
 'Сумська, 92':{h:9,gf:4,wall:'#e9dbb5',trim:'#f4ecd8',bay:3.0,win:'rect',fh:3.6},
 'Сумська, 100':{h:26,gf:4.6,wall:'#7e766b',trim:'#e9e7e2',base:'#6a6358',rust:'#544e45',stripe:1,bay:3.0,win:'rect',fh:3.4,balc:[2,3,4],balcEvery:4},
 'Чернишевська, 11':{h:24,gf:4.2,wall:'#e8e3d6',trim:'#8b5444',base:'#8d7064',bands:1,bay:3.0,win:'rect',fh:3.4,gwin:'arch',gw:2.4},
 'Чернишевська, 13':{h:27,gf:4.6,wall:'#ebe3cc',trim:'#f7f3e8',bay:3.0,win:'rect',fh:3.4,gwin:'arch',gw:2.6},
 /* фото від користувача 16.12 (2day.kh.ua, moniacs) */
  /* Театр ім. Т. Шевченка («Березіль»), Сумська, 9 — фото moniacs від користувача 16.12: 2 поверхи, перший — теракотово-рожевий руст, другий — біло-рожевий з білими колонами між високими арочними вікнами, білі карнизи */
  'Сумська, 9':{gf:5.2,wall:'#f1dcd7',trim:'#ffffff',base:'#d4877c',rust:'#c47468',stripe:1,gwin:'rect',gw:2,bay:3.6,cols:1,colFrom:1,win:'arch',fh:5.4,att:1.2},
  /* Свободи, 36-А (фото kn.ua від користувача 16.12): кремовий 11-поверховий будинок, на розі — кругла вежа з суцільними балконами-балюстрадами на кожному поверсі, внизу — портик з колонами */
  'Свободи, 36':{wall:'#efe4c8',trim:'#fbf6ea',base:'#e2d4b2',gf:4.6,bay:3,pil:1,win:'rect',fh:3.2,bands:1,gwin:'rect'},
 'Сумська, 60':{h:19,gf:4.4,wall:'#a9b9b9',trim:'#eef0ea',base:'#3a3836',stripe:1,pil:1,bay:2.6,win:'rect',fh:3.5,balc:[1],balcEvery:3},
 'майдан Конституції, 13':{h:17.3,gf:4.4,wall:'#a8c9c0',trim:'#f3f4ef',rust:'#9cbdb4',stripe:'all',bay:2.8,win:'arch',fh:3.6,gwin:'arch',gw:2.2,balc:[1],balcEvery:6},
 'Сумська, 1':{h:22,gf:5.6,wall:'#d8c4a6',base:'#c2ab8b',rust:'#9b8668',stripe:1,trim:'#efe7d8',gwin:'arch',gw:2.6,bay:3.0,pil:1,win:'rect',fh:3.8},
 // Різдвяна, 29 — Управління КП «Харківський метрополітен» (Street View 2015 від користувача): сірі бетонні стрічки, червоні простінки між вікнами, червоний торець
 'Різдвяна, 29':{gf:4.2,wall:'#8f8d87',trim:'#a3342d',base:'#7d2b26',bay:3.0,pil:1,win:'rect',fh:3.3,shop:false},
 'Сумська, 2':{h:17.5,gf:4.6,wall:'#a6bfc0',/* сіро-блакитно-зелена — за фото Commons і фото 2018+ */trim:'#f1f4f4',gwin:'arch',bay:3.0,pil:1,bands:1,top:['ped','hood','arch'],balc:[1],fh:4},
 'Сумська, 3':{h:9,gf:4.2,wall:'#c97c6f',trim:'#f0e3b8',gwin:'rect',bay:2.8,pil:1,win:'arch',fh:4.2},
 'Сумська, 4':{h:14,gf:4.4,wall:'#d8a775',trim:'#f0e6d1',bay:3.1,pil:1,bands:1,win:'ped',fh:3.4},
 'Сумська, 5':{h:20.6,gf:4.6,wall:'#d6a796',trim:'#ecd6cc',bay:2.8,win:'rect',top:[0,0,0,'arch'],balc:[1,2,3],balcEvery:3,fh:3.3},
 'Сумська, 7/9':{h:20.5,gf:5.2,wall:'#a8929c',base:'#7c6b70',trim:'#c9b9c0',gwin:'arch',bay:3.6,bands:1,balc:[2],balcEvery:1,fh:3.6},
 'Сумська, 17':{h:22,gf:5.6,wall:'#8f877f',base:'#7a736c',trim:'#f2f0ec',gwin:'arch',bay:3.6,cols:1,colFrom:1,win:'rect',stripe:'gf',fh:3.8},
 'Сумська, 19':{h:16,gf:4.8,wall:'#d3d1d6',trim:'#f3f2f4',rust:'#8e8c96',stripe:'all',bay:3.2,win:'hood',balc:[0,1],balcEvery:3,fh:3.6},
 'Сумська, 23':{h:10.5,gf:4.4,wall:'#efc39c',trim:'#f6eee2',bay:3.4,pil:1,win:'arch',fh:4.2},
 'Сумська, 41':{h:16,gf:4.6,wall:'#cbb9cb',trim:'#eee8f0',rust:'#a493a6',stripe:'all',bay:3.2,win:'hood',bands:1,fh:3.6},
 'Сумська, 57':{h:12.5,gf:4.6,wall:'#e5c46f',trim:'#f4ecd4',bay:3.4,pil:1,top:['arch'],win:'arch',balc:[0],balcEvery:5,fh:4},
 'Сумська, 88':{h:16,gf:4.4,wall:'#7f9e8a',trim:'#e9ede7',bay:3.2,win:'hood',top:[0,0,'arch'],bands:1,fh:3.6},
 'Григорія Сковороди, 7':{h:21,gf:4.4,wall:'#e3cf9e',base:'#4a4342',trim:'#f3ead2',bay:2.6,pil:1,win:'rect',balc:[1,2,3],balcEvery:4,fh:3.3},
 'Григорія Сковороди, 40':{h:18,gf:4.2,wall:'#a4a7ab',trim:'#c3c6c9',bay:3.0,win:'rect',balc:[0,1,2,3],balcEvery:2,fh:3.0},
 'майдан Конституції, 7':{h:24,gf:6.4,wall:'#e7e6e1',base:'#6b655f',trim:'#f4f3ef',gwin:'rect',bay:2.6,pil:1,win:'rect',fh:3.5,stripe:'gf',rust:'#4e4a46'}};
function houseWithPhoto(b,ph,base){if(ph.h)b.h=ph.h;const p=b.p;let cx=0,cz=0;for(const q of p){cx+=q[0];cz+=q[1]}cx/=p.length;cz/=p.length;
 // стены с внешними нормалями; «уличная» — если в 14 м перед ней проезжая часть
 const E=[];for(let i=0;i<p.length;i++){const A=p[i],B=p[(i+1)%p.length],L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<.3)continue;let nx=-(B[1]-A[1])/L,nz=(B[0]-A[0])/L;const mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2;if((mx+nx-cx)**2+(mz+nz-cz)**2<(mx-cx)**2+(mz-cz)**2){nx=-nx;nz=-nz}E.push({A,B,L,nx,nz,i,road:roadDist(mx+nx*4,mz+nz*4)<14})}
 const H=b.h,used=new Set();const gf=ph.gf||.25,G=Math.max(3.2,Math.min(6,H*gf));
 const Q=(arr,A,B,y0,y1)=>arr.push(A[0],y0,A[1],B[0],y0,B[1],B[0],y1,B[1],A[0],y0,A[1],B[0],y1,B[1],A[0],y1,A[1]);
 // первый этаж без фото: на снимках там летние прохожие, машины и вывески — строим витрины в цвет дома, вывески ставит OSM
 extrude(p,0,G,[roofM,ph.granite?graniteRust():facadeMat('classic',ph.wall||base,'shop',false)]);
 const mk=(arr,uvs,m)=>{if(!arr.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs||new Float32Array(arr.length/3*2),2));g.computeVertexNormals();const m3=new THREE.Mesh(g,m);m3.position.y=EXB||0;m3.castShadow=m3.receiveShadow=true;m3.userData.dr=1;scene.add(m3)};
 // каждый фасад со своим фото: ложится один раз на всю длину стены, обращённой в сторону dir
 const faces=ph.faces||[{dir:ph.dir,src:ph.src,key:ph.key}];
 for(const f of faces){let main=null;if(f.dir){// самая внешняя стена в сторону dir (а не самая длинная: у домов с дворами длинной бывает внутренняя)
   const sp=e=>((e.A[0]+e.B[0])/2)*f.dir[0]+((e.A[1]+e.B[1])/2)*f.dir[1];let smax=-1e9;for(const e of E)if(!used.has(e)&&e.L>=3&&e.nx*f.dir[0]+e.nz*f.dir[1]>.8)smax=Math.max(smax,sp(e));for(const e of E)if(!used.has(e)&&e.nx*f.dir[0]+e.nz*f.dir[1]>.8&&sp(e)>smax-4&&(!main||e.L>main.L))main=e}if(!main)for(const e of E)if(!used.has(e)&&e.road&&(!main||e.L>main.L))main=e;if(!main)continue;
  const front=E.filter(e=>!used.has(e)&&e.nx*main.nx+e.nz*main.nz>.9&&Math.abs((e.A[0]-main.A[0])*main.nx+(e.A[1]-main.A[1])*main.nz)<4);
  const ux=main.nz,uz=-main.nx;let u0=1e9,u1=-1e9;for(const e of front)for(const q of[e.A,e.B]){const u=q[0]*ux+q[1]*uz;u0=Math.min(u0,u);u1=Math.max(u1,u)}
  const span=f.uw?f.uw:(u1-u0),off=f.uw&&f.right?(u1-u0)-f.uw:0;
  const g0=f.gf!=null?f.gf:gf;const pos=[],uv=[];for(const e of front){used.add(e);const ua=(e.A[0]*ux+e.A[1]*uz-u0-off)/span,ub=(e.B[0]*ux+e.B[1]*uz-u0-off)/span;Q(pos,e.A,e.B,G,H);uv.push(ua,g0,ub,g0,ub,1,ua,g0,ub,1,ua,1)}
  const pm=housePhotoMat(f.key||f.src,f.src);pm.side=THREE.DoubleSide;if(f.uw)pm.map.wrapS=THREE.MirroredRepeatWrapping;mk(pos,uv,pm);
  const ck=f.clock||(faces.length===1&&ph.clock);if(ck){// часы под «Градусником» (на фото они попадают в первый этаж, который строится без фото) — идут по игровому времени
   const sN=main.A[0]*main.nx+main.A[1]*main.nz,uu=u0+off+span*ck.u;const g=new THREE.Group();g.position.set(uu*ux+(sN+.2)*main.nx,(EXB||0)+H*ck.y,uu*uz+(sN+.2)*main.nz);g.rotation.y=Math.atan2(main.nx,main.nz);g.userData.dr=1;scene.add(g);
   const face=canvasTex(128,128,(q,w,h)=>{q.fillStyle='#f1ede2';q.beginPath();q.arc(64,64,60,0,7);q.fill();q.lineWidth=5;q.strokeStyle='#4f6a5c';q.stroke();q.fillStyle='#2e2c29';q.font='bold 13px serif';q.textAlign='center';q.textBaseline='middle';const R=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];for(let i=0;i<12;i++){const a=i*Math.PI/6;q.fillText(R[i],64+Math.sin(a)*46,64-Math.cos(a)*46)}},true);
   mesh(CYL,mat(0x5d7a6b),0,0,0,.95,.22,.95,g).rotation.x=Math.PI/2;mesh(PLANE,new THREE.MeshLambertMaterial({map:face,transparent:true,alphaTest:.5}),0,0,.12,1.7,1.7,1,g,true);
   const hand=(len,w)=>{const h=new THREE.Group();h.position.set(0,0,.14);g.add(h);mesh(BOX,mat(0x1e1e1e),0,len/2,0,w,len,.02,h,true);return h};
   GRAD={col:new THREE.Object3D(),bot:0,H:1,hh:hand(.42,.06),hm:hand(.66,.04)};gradTick()}}
 // прочие стены: уличные — повторяющийся фрагмент того же дома (если есть), дворовые — штукатурка цвета дома
 const pos2=[],pos3=[],uv3=[];let acc=0;
 for(const e of E){if(used.has(e))continue;if(ph.tile&&e.road){const a=acc/ph.tile.mw,c=(acc+e.L)/ph.tile.mw;acc+=e.L;Q(pos3,e.A,e.B,G,H);uv3.push(a,gf,c,gf,c,1,a,gf,c,1,a,1)}else Q(pos2,e.A,e.B,G,H)}
 mk(pos2,null,mat(new THREE.Color(ph.wall||base).getHex(),{side:THREE.DoubleSide}));
 if(pos3.length){const tm=housePhotoMat((ph.key||'')+'-t',ph.tile.src);tm.map.wrapS=THREE.RepeatWrapping;tm.side=THREE.DoubleSide;mk(pos3,uv3,tm)}
 extrude(p,H-.05,H,[roofM,roofM])}
// бордюр: вертикальная грань (со стороны дороги) и верх 30 см, из гранита; садится на рельеф
const M_curb=new THREE.MeshLambertMaterial({color:WINTER?0xb7bcc1:0x9a9c9e,side:THREE.DoubleSide});
function curb3D(list){const pos=[];const CQ=window.__curbQ=[];/* верх кожного шматка бордюру (4 кути x,z) — для тесту curb_on_road */const Q=(a,b,c,d)=>{pos.push(...a,...b,...c,...a,...c,...d);if(a[1]>.2&&b[1]>.2)CQ.push(a[0],a[2],b[0],b[2],c[0],c[2],d[0],d[2])};
 for(const[pp,side,w,own]of list){const F=offsetLine(pp,side*(w/2)),B=offsetLine(pp,side*(w/2+.3));for(let i=1;i<F.length;i++){const L2=Math.hypot(F[i][0]-F[i-1][0],F[i][1]-F[i-1][1]),n=Math.max(1,Math.ceil(L2/2)),lp=(A,B,t)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n;const f0=lp(F[i-1],F[i],t0),f1=lp(F[i-1],F[i],t1),b0=lp(B[i-1],B[i],t0),b1=lp(B[i-1],B[i],t1);/* бордюр не перетинає чужу проїжджу частину (перехрестя, примикання) */{const mx=(f0[0]+f1[0]+b0[0]+b1[0])/4,mz=(f0[1]+f1[1]+b0[1]+b1[1])/4;if(carEdge(mx,mz)<-.3||onCX(mx,mz)||inCWA(mx,mz,1.2))continue}
  /* де дорога сходиться з іншою під гострим кутом (з'їзд на Благовіщенському майдані, обхід 24.12 №6), бордюр не заходить на чужий асфальт: кусок 2 м ділимо на 4 і лишаємо ті, що не торкаються чужої проїжджої частини (раніше різали лише за серединою цілого куска — виходила ломана сходинка на асфальті) */
  /* і всередині крутого повороту своєї ж дороги (Ботанічна набережна): там лінія бордюру лягає на свій асфальт */
  if(own){const oe=(q)=>carEdgeO(q[0],q[1],own),ce=(q)=>carEdge(q[0],q[1]),cut=(a,b,c,d)=>Math.min(oe(a),oe(b),oe(c),oe(d))<-.05||Math.min(ce(a),ce(b),ce(c),ce(d))<-.25;if(Math.min(oe(f0),oe(f1),oe(b0),oe(b1))<.3||Math.min(ce(f0),ce(f1),ce(b0),ce(b1))<-.15){for(let s=0;s<4;s++){const u0=s/4,u1=(s+1)/4,g0=lp(f0,f1,u0),g1=lp(f0,f1,u1),h0=lp(b0,b1,u0),h1=lp(b0,b1,u1);if(cut(g0,g1,h0,h1))continue;Q([g0[0],.06,g0[1]],[g1[0],.06,g1[1]],[g1[0],.215,g1[1]],[g0[0],.215,g0[1]]);Q([g0[0],.215,g0[1]],[g1[0],.215,g1[1]],[h1[0],.215,h1[1]],[h0[0],.215,h0[1]])}continue}}
  Q([f0[0],.06,f0[1]],[f1[0],.06,f1[1]],[f1[0],.215,f1[1]],[f0[0],.215,f0[1]]);Q([f0[0],.215,f0[1]],[f1[0],.215,f1[1]],[b1[0],.215,b1[1]],[b0[0],.215,b0[1]])}}}
 if(!pos.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.computeVertexNormals();
 for(const gg of drapeGeo(g,6)){gg.computeVertexNormals();const m=new THREE.Mesh(gg,M_curb);m.receiveShadow=true;m.userData.dr=1;m.userData.curb=1;scene.add(m)}}
/* up: грані лицем угору. Без нього трикутники дивляться вниз і з DoubleSide Lambert світить їх як зворотні — лише розсіяне світло, без сонця й тіней (через це газони були майже чорні, 22.12). Газонам up=1; іншим поверхням поки як було (знахідка в tools/test/findings-trees.md) */
/* плоскі покриття лицем угору (23.12, owl «площади, парковки и вода почти чёрные»): раніше грані дивилися вниз, а нормаль — угору, і DoubleSide Lambert/Phong світив їх як зворотні — лише розсіяне світло від землі, без сонця й тіней. up=-1 — стара (вниз) орієнтація */
/* фігура з полігона [[x,z]…]; p.hl — острівці (дірки), напр. ставки зоопарку */
function shp(p){const s=new THREE.Shape(p.map(([x,z])=>new THREE.Vector2(x,-z)));for(const h of p.hl||[])s.holes.push(new THREE.Path(h.map(([x,z])=>new THREE.Vector2(x,-z))));return s}
function flat(polys,y,m2,uvScale,uvf,up,dl){const geos=[];const pos=[],uv=[],idx=[];let n=0;for(const p of polys){if(p.length<3)continue;const s=shp(p);const g=new THREE.ShapeGeometry(s);const a=g.attributes.position.array;const ix=g.index?g.index.array:null;
  for(let i=0;i<a.length;i+=3){pos.push(a[i],y,-a[i+1]);if(uvf)uv.push(...uvf(a[i],-a[i+1]));else uv.push(a[i]/uvScale,-a[i+1]/uvScale)}if(ix)for(let i=0;i<ix.length;i+=3)if(up!==-1)idx.push(ix[i]+n,ix[i+1]+n,ix[i+2]+n);else idx.push(ix[i]+n,ix[i+2]+n,ix[i+1]+n);n+=a.length/3}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(pos.length).map((v,i)=>i%3===1?1:0),3));g.setIndex(idx);
 m2.side=THREE.DoubleSide;let m0=null;const RB0=scene.children.length;/* покриття землі (майданчики, пам'ятники, спортмайданчики, клумби, 3–12 см) — у сітку висоти під ногами (surfY); вода й прозорі шари — ні (тест ground_sink, 27.12) */const GN=y>=.03&&y<=.12&&!m2.transparent&&!(m2.userData&&(m2.userData.wat||m2.userData.water));for(const gg of drapeGeo(g,dl||7)){const m=new THREE.Mesh(gg,m2);m.receiveShadow=m2!==M_plain;m.userData.dr=1;m.userData.ly=y;if(GN)m.userData.gnd=1;scene.add(m);m0=m0||m}if(GN&&window.__surfAdd)__surfAdd(RB0);return m0}

// ---------- материалы земли ----------
const GRC={spring:['#7f9a52','#94b060'],summer:['#3f5f2b','#4c6c33'],autumn:['#8a8a45','#a08a40']};
const snowT=canvasTex(256,256,(g,w,h)=>{if(WINTER){g.fillStyle='#eef2f6';g.fillRect(0,0,w,h);for(let i=0;i<3000;i++){g.fillStyle=`rgba(${120+Math.random()*60},${140+Math.random()*60},${170+Math.random()*60},${Math.random()*.12})`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}}
 else{const[c1,c2]=GRC[SEASON];g.fillStyle=c1;g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){g.fillStyle=Math.random()<.5?c2:`rgba(40,50,20,${Math.random()*.3})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,2+Math.random()*3)}if(SEASON==='autumn')for(let i=0;i<500;i++){g.fillStyle=rp(['#c8862a','#d9a031','#a8521f','#e0b84a']);g.fillRect(Math.random()*w,Math.random()*h,3,2)}}});snowT.repeat.set(1,1);
/* клумба влітку (як на фото початку проспекту Науки): килимовий візерунок з червоних, жовтих і темно-бордових квітів із зеленим обрамленням; узимку клумба під снігом */
function flowerT(){return canvasTex(256,256,(g,w,h)=>{const r=mulberry(77);g.fillStyle='#a92a26';g.fillRect(0,0,w,h);
 const blob=(x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()};
 for(const[cx,cy]of[[64,64],[192,192],[192,64],[64,192]]){const big=(cx+cy)%256===128;g.save();g.translate(cx,cy);
  if(big){g.fillStyle='#e8bf2a';for(let k=0;k<4;k++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(22,-10,46,-34,30,-52);g.bezierCurveTo(16,-58,6,-40,0,0);g.fill()}blob(0,0,20,20,'#e8bf2a');blob(0,0,12,12,'#5e1716');blob(0,0,5,5,'#e8bf2a')}
  else{g.strokeStyle='#e6c12e';g.lineWidth=9;g.beginPath();g.ellipse(0,0,40,22,0,0,7);g.stroke();blob(0,0,26,12,'#62191a');g.strokeStyle='#8fa13a';g.lineWidth=4;g.beginPath();g.ellipse(0,0,40,22,0,0,7);g.stroke();blob(-14,0,6,6,'#e6c12e');blob(14,0,6,6,'#e6c12e')}
  g.restore()}
 g.strokeStyle='#e2b829';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6);
 for(let i=0;i<6000;i++){const x=r()*w,y=r()*h;const v=r();g.fillStyle=v<.5?`rgba(0,0,0,${.08+r()*.18})`:v<.8?`rgba(255,240,180,${.06+r()*.14})`:`rgba(60,110,40,${.15+r()*.2})`;g.fillRect(x,y,1.5+r()*2,1.5+r()*2)}})}
/* острівець на перехресті (фото проспекту Науки): прямокутна плитка двох відтінків сірого вперемішку, світлі шви */
function islPaveT(){return canvasTex(256,256,(g,w,h)=>{const r=mulberry(91);g.fillStyle='#d9dadb';g.fillRect(0,0,w,h);const rw=32,rh=16;
 for(let y=0;y<h;y+=rh){const off=(y/rh%2)*rw/2;for(let x=-rw;x<w;x+=rw){const v=r();g.fillStyle=v<.38?'#8b8e92':v<.62?'#a9acb0':v<.85?'#c6c8ca':'#e6e6e4';g.fillRect(x+off+1,y+1,rw-2,rh-2)}}
 for(let i=0;i<2500;i++){g.fillStyle=`rgba(0,0,0,${r()*.08})`;g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}})}
const grassT=canvasTex(256,256,(g,w,h)=>{if(WINTER){g.fillStyle='#e9eef1';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${70+Math.random()*40},${100+Math.random()*40},${60+Math.random()*30},${Math.random()*.35})`;g.fillRect(Math.random()*w,Math.random()*h,2,3)}}
 else{const[c1,c2]=GRC[SEASON];g.fillStyle=c2;g.fillRect(0,0,w,h);if(SEASON==='summer'){/* літо: трава не «неонова» — плями темнішої й вигорілої трави, як на фото проспекту Науки */for(let i=0;i<60;i++){const x=Math.random()*w,y=Math.random()*h,r=12+Math.random()*40;g.fillStyle=Math.random()<.55?`rgba(40,60,28,${.15+Math.random()*.25})`:`rgba(140,135,80,${.08+Math.random()*.16})`;g.beginPath();g.ellipse(x,y,r,r*.7,Math.random()*3,0,7);g.fill()}}for(let i=0;i<6000;i++){g.fillStyle=Math.random()<.5?c1:SEASON==='summer'?`rgba(120,150,72,${Math.random()*.35})`:`rgba(150,190,90,${Math.random()*.4})`;g.fillRect(Math.random()*w,Math.random()*h,1,2+Math.random()*4)}if(SEASON==='autumn')for(let i=0;i<900;i++){g.fillStyle=rp(['#c8862a','#d9a031','#a8521f','#e0b84a','#8a4a1a']);g.fillRect(Math.random()*w,Math.random()*h,3+Math.random()*2,2)}}});
/* літо (22.12, owl: «Дома и деревья», образець 02): газони, парки й земля — фото трави ambientCG Grass004 (CC0) замість намальованих рисок; полотно 1024 = 4×4 фото + великі м'які плями (повтор не видно), одна клітинка полотна = 10 м на всіх поверхнях. Узимку — сніг як був */
const GPH={c:null,t:[]};function grassPhoto(t,rep){if(SEASON!=='summer')return t;if(rep)t.repeat.set(rep,rep);if(GPH.c){t.image=GPH.c;t.needsUpdate=true}else GPH.t.push(t);
 if(!GPH.im){GPH.im=new Image();GPH.im.onload=lateTex(()=>{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');for(let i=0;i<4;i++)for(let j=0;j<4;j++)g.drawImage(GPH.im,i*256,j*256,256,256);
  const r=mulberry(57);for(let k=0;k<26;k++){const x=r()*1024,y=r()*1024,R=90+r()*220,dk=r()<.6;for(const dx of[-1024,0,1024])for(const dy of[-1024,0,1024]){const gr=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,R);gr.addColorStop(0,dk?'rgba(28,44,18,.30)':'rgba(150,140,80,.16)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x+dx-R,y+dy-R,2*R,2*R)}}
  GPH.c=c;for(const q of GPH.t.splice(0)){q.image=c;q.needsUpdate=true}});GPH.im.src='models/trees/trava.jpg'}return t}
grassPhoto(snowT);grassPhoto(grassT);
// плитка: в Харькове дорожки и тротуары зимой расчищены — чистая, чуть влажная (темнее), без снежных пятен
const paveT=canvasTex(256,256,(g,w,h)=>{g.fillStyle=WINTER?'#9ea3a7':'#a9adb1';g.fillRect(0,0,w,h);for(let i=0;i<800;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.08})`;g.fillRect(Math.random()*w,Math.random()*h,3,3)}g.strokeStyle='rgba(70,75,80,.35)';for(let i=0;i<=16;i++){g.beginPath();g.moveTo(i*16,0);g.lineTo(i*16,h);g.moveTo((i%2)*8,i*16);g.lineTo(w,i*16);g.stroke()}
 if(WINTER)for(let i=0;i<30;i++){g.fillStyle=`rgba(40,45,50,${.05+Math.random()*.08})`;g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,6+Math.random()*20,3+Math.random()*10,Math.random()*3,0,7);g.fill()}else if(SEASON==='autumn')for(let i=0;i<120;i++){g.fillStyle=rp(['#c8862a','#d9a031','#a8521f']);g.fillRect(Math.random()*w,Math.random()*h,4,3)}});
/* асфальт проїжджої частини (ТЗ owl 23.12): дрібне рівне зерно замість великих плям (1 px ≈ 4 см), темніший тон, чітка біла переривчаста розмітка;
   біля бордюру: влітку — тонка смуга бруду й піску й суцільна біла лінія краю, взимку — м'який валок снігу й сірої каші з нерівним краєм (а не різка смуга) */
function asphaltTex(mark){return canvasTex(256,512,(g,w,h)=>{const rq=mulberry(mark?77:78);/* зима: світліший сірий, як на образці (раніше майже чорно-синій після кольорокорекції) */g.fillStyle=WINTER?'#53575b':'#373b3f';g.fillRect(0,0,w,h);
 /* дрібне зерно: кожен піксель ±, без плям */{const im=g.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){const n=(rq()-.5)*(WINTER?13:15)+(rq()<.035?(WINTER?16:20):0);d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(im,0,0)}
 /* ледь помітні великі переходи тону (латки й різний знос), дуже слабкі */for(let i=0;i<7;i++){const x=rq()*w,y=rq()*h,r=30+rq()*70,gr=g.createRadialGradient(x,y,0,x,y,r);const c=rq()<.5?'0,0,0':'255,255,255';gr.addColorStop(0,`rgba(${c},${(.025+rq()*.025).toFixed(3)})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
 /* латки й тонкі тріщини */for(let i=0;i<2;i++){g.fillStyle=`rgba(20,22,25,${(.1+rq()*.08).toFixed(2)})`;g.fillRect(40+rq()*(w-110),rq()*h,24+rq()*44,30+rq()*70)}g.strokeStyle='rgba(16,17,19,.45)';g.lineWidth=1;for(let i=0;i<6;i++){let x=30+rq()*(w-60),y=rq()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){x+=(rq()-.5)*14;y+=6+rq()*12;g.lineTo(x,y)}g.stroke()}
 /* накатані колії: влітку трохи темніші й гладші, взимку — мокрі темні, між ними світліше */for(const u of[.17,.33,.67,.83]){const x=u*w,hw=WINTER?11:9,gr=g.createLinearGradient(x-hw,0,x+hw,0);const a=WINTER?.16:.06;gr.addColorStop(0,'rgba(8,10,12,0)');gr.addColorStop(.5,`rgba(8,10,12,${a})`);gr.addColorStop(1,'rgba(8,10,12,0)');g.fillStyle=gr;g.fillRect(x-hw,0,hw*2,h)}
 const edge=(L)=>{/* L — край біля лівого (true) чи правого бордюру */const X=v=>L?v:w-v,rect=(x0,x1,y,hh)=>g.fillRect(Math.min(X(x0),X(x1)),y,Math.abs(X(x1)-X(x0)),hh);
  if(WINTER){/* валок: сніг біля бордюру (нерівний край, хвилі вздовж дороги), далі сіро-бура каша, яка плавно сходить нанівець */const ph=rq()*7;
   for(let y=0;y<h;y+=2){const wv=Math.sin(y/h*Math.PI*2*3+ph)*.5+Math.sin(y/h*Math.PI*2*7+ph*2)*.3+(rq()-.5)*.35,sn=11+wv*5,sl=sn+14+wv*4;
    let gr=g.createLinearGradient(X(0),0,X(sl),0);gr.addColorStop(0,'rgba(92,86,78,.55)');gr.addColorStop(Math.min(.95,sn/sl),'rgba(96,90,82,.45)');gr.addColorStop(1,'rgba(96,90,82,0)');g.fillStyle=gr;rect(0,sl,y,2);
    gr=g.createLinearGradient(X(0),0,X(sn),0);gr.addColorStop(0,'rgba(236,240,244,.96)');gr.addColorStop(.62,'rgba(226,231,236,.85)');gr.addColorStop(1,'rgba(214,219,224,0)');g.fillStyle=gr;rect(0,sn,y,2)}
   for(let k=0;k<260;k++){g.fillStyle=`rgba(${rq()<.5?'70,64,56':'230,234,238'},${(.15+rq()*.3).toFixed(2)})`;const x=8+rq()*22,y=rq()*h;rect(x,x+1+rq()*3,y,1+rq()*2)}}
  else{/* бруд і пісок біля бордюру, далі суцільна біла лінія краю */const gr=g.createLinearGradient(X(0),0,X(14),0);gr.addColorStop(0,'rgba(62,56,48,.42)');gr.addColorStop(1,'rgba(62,56,48,0)');g.fillStyle=gr;rect(0,14,0,h);
   for(let k=0;k<160;k++){g.fillStyle=`rgba(${rq()<.5?'120,108,90':'20,20,22'},${(.1+rq()*.2).toFixed(2)})`;const x=rq()*12;rect(x,x+1,rq()*h,1+rq()*2)}
   g.fillStyle='rgba(238,238,232,.9)';rect(13,18,0,h)}};
 edge(true);edge(false);
 if(mark){/* осьова переривчаста: чіткий штрих 3 м через 2 м (як раніше за періодом), трохи зношений */for(let y=0;y<h;y+=128){g.fillStyle='rgba(246,246,240,.96)';g.fillRect(w/2-4,y,8,68);for(let k=0;k<26;k++){g.fillStyle=`rgba(40,42,44,${(.12+rq()*.2).toFixed(2)})`;g.fillRect(w/2-4+rq()*7,y+rq()*67,1,1+rq()*2)}}}})}
/* старі текстури асфальту брали ~22 тис. Math.random; у перевірках (?check) він із зерном, і без них зсувалась уся подальша випадковість (рух машин, затор 24.12) — «спалюємо» стільки ж */{const nb=WINTER?22888:22200;for(let i=0;i<nb;i++)Math.random()}
const roadT=asphaltTex(true);roadT.wrapS=THREE.ClampToEdgeWrapping;const roadNM=asphaltTex(false);roadNM.wrapS=THREE.ClampToEdgeWrapping;
// гранитная плитка площади Свободы «шахматкой» (как на фото); зимой — подметено, снег по краям плиток
const plazaT=canvasTex(512,512,(g,w,h)=>{const r=mulberry(5);const n=8,S=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const dark=(i+j)%2;/* світлий сірий граніт, шашка ледь помітна (фото скверу 2020) */const b=dark?(150+r()*10):(184+r()*10);g.fillStyle=`rgb(${b-4},${b},${b+4})`;g.fillRect(i*S,j*S,S,S);
  for(let k=0;k<260;k++){const v=r();g.fillStyle=v<.5?`rgba(0,0,0,${.05+r()*.1})`:`rgba(255,255,255,${.04+r()*.1})`;g.fillRect(i*S+r()*S,j*S+r()*S,1+r()*2,1+r()*2)}}
 g.strokeStyle='rgba(40,42,46,.35)';g.lineWidth=2;for(let i=0;i<=n;i++){g.beginPath();g.moveTo(i*S,0);g.lineTo(i*S,h);g.stroke();g.beginPath();g.moveTo(0,i*S);g.lineTo(w,i*S);g.stroke()}
 if(WINTER){for(let k=0;k<60;k++){g.fillStyle=`rgba(30,34,38,${.05+r()*.08})`;g.beginPath();g.ellipse(r()*w,r()*h,8+r()*30,4+r()*14,r()*3,0,7);g.fill()}}});// площадь подметена, влажные пятна
// брусчатка (площадь Свободы, спуски): серый гранит, ряды со смещением, как на фото
const settT=canvasTex(512,512,(g,w,h)=>{const r=mulberry(9);g.fillStyle='#3e4246';g.fillRect(0,0,w,h);const bh=16;for(let y=0,row=0;y<h;y+=bh,row++){let x=-(row%2)*12-r()*6;while(x<w){const bw=20+r()*10;const v=88+r()*46,tint=r()<.12?14:0;g.fillStyle=`rgb(${v+tint},${v},${v+4-tint})`;g.fillRect(x+1.5,y+1.5,bw-3,bh-3);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(x+2,y+2,bw-5,3);x+=bw}}
 if(WINTER)for(let k=0;k<250;k++){g.fillStyle=`rgba(236,240,245,${.15+r()*.3})`;g.fillRect(r()*w,Math.floor(r()*h/bh)*bh-1+r()*3,3+r()*14,2)}});
const M_sett=RMat({map:settT,side:THREE.DoubleSide},4.5,26,0x2a2a2a);
// бруківка проїжджої частини (Сумська тощо): дрібна шашка ~10–12 см, а не «цеглини» на всю ширину; поверх — розмітка
const settRT=settT.clone();settRT.needsUpdate=true;settRT.wrapS=settRT.wrapT=THREE.RepeatWrapping;settRT.repeat.set(6,3);const M_settR=RMat({map:settRT,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8},4.5,26,0x2a2a2a);
const markT=canvasTex(128,256,(g,w,h)=>{g.clearRect(0,0,w,h);const sl=(x0,x1)=>{/* взимку біля бордюру — брудна каша, ближче до краю — світлий сніг */const d=x1-x0,gm=g.createLinearGradient(x0,0,x0+d*2.2,0);gm.addColorStop(0,'rgba(92,84,74,.55)');gm.addColorStop(1,'rgba(92,84,74,0)');g.fillStyle=gm;g.fillRect(Math.min(x0,x0+d*2.2),0,Math.abs(d*2.2),h);for(let k=0;k<h;k+=3){const a2=Math.random()*.35;g.fillStyle='rgba(70,62,54,'+a2.toFixed(2)+')';g.fillRect(Math.min(x0,x0+d*1.6),k,Math.abs(d*1.6)*Math.random(),2)}const gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,'rgba(235,240,245,.95)');gr.addColorStop(1,'rgba(235,240,245,0)');g.fillStyle=gr;g.fillRect(Math.min(x0,x1),0,Math.abs(x1-x0),h)};if(WINTER){g.globalAlpha=.45;sl(0,5);sl(w,w-5);g.globalAlpha=1}else{g.fillStyle='rgba(240,240,235,.8)';g.fillRect(6,0,3,h);g.fillRect(w-9,0,3,h)}g.fillStyle='rgba(240,240,235,.85)';for(let y=0;y<h;y+=64)g.fillRect(w/2-2,y,4,34)},true);markT.wrapS=THREE.ClampToEdgeWrapping;/* бруківка проїжджої частини-площі (майдан Свободи): той самий камінь, що й у бруківки доріг (~5 м на плитку текстури, як камінь площ), координати — світові */const settCT=settT.clone();settCT.needsUpdate=true;settCT.wrapS=settCT.wrapT=THREE.RepeatWrapping;settCT.anisotropy=8;const M_cwS=RMat({map:settCT,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4},4.5,26,0x2a2a2a);
/* розмітка місць паркування поверх бруківки майдану */const M_stall=new THREE.MeshLambertMaterial({color:WINTER?0xe4e7ea:0xeef0ee,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-16,side:THREE.DoubleSide});
const M_settMark=new THREE.MeshLambertMaterial({map:markT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-16,side:THREE.DoubleSide});
const plainT=canvasTex(128,128,(g,w,h)=>{g.fillStyle=WINTER?'#4a4f54':'#42474c';g.fillRect(0,0,w,h);for(let i=0;i<1300;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.22})`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}for(let i=0;i<700;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.07})`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}if(WINTER)for(let i=0;i<60;i++){g.fillStyle=`rgba(225,230,235,${.12+Math.random()*.2})`;g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,2+Math.random()*6,1+Math.random()*2,Math.random()*3,0,7);g.fill()}});plainT.wrapS=plainT.wrapT=THREE.RepeatWrapping;const M_plain=new THREE.MeshLambertMaterial({map:plainT,side:THREE.DoubleSide});
/* асфальт перехресть (без розмітки) трохи «ближче» за асфальт з розміткою: на перехресті шматки двох вулиць лежать на одній висоті й мерехтіли пилкою (автотест road_overlap, 20.12) */const M_roadNM=RMat({map:roadNM,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-12},1,16,0x1c1c1c);const M_road=RMat({map:roadT,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8},1,16,0x1c1c1c),M_walk=RMat({map:paveT,side:THREE.DoubleSide},3,8,0x141414);
/* проїжджа частина-площа (майдан Свободи): той самий асфальт, що й дороги, суцільний на всю ширину — без каші біля «бордюру» посередині; на смугах — лише розмітка (0 — без розмітки на перехресті, 1 — осьова, 2 — осьова й межі смуг для 4+ смуг) */
const cwAT=canvasTex(256,256,(g,w,h)=>{g.fillStyle=WINTER?'#6a6f74':'#5b6065';g.fillRect(0,0,w,h);const r=mulberry(43);for(let i=0;i<5000;i++){g.fillStyle=`rgba(0,0,0,${(r()*.12).toFixed(3)})`;g.fillRect(r()*w,r()*h,1+r()*1.5,1+r()*1.5)}for(let i=0;i<2500;i++){g.fillStyle=`rgba(255,255,255,${(r()*.08).toFixed(3)})`;g.fillRect(r()*w,r()*h,1+r()*1.5,1+r()*1.5)}});
const M_cwA=new THREE.MeshLambertMaterial({map:cwAT,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4});
/* розмітка поверх асфальтової площі: 1 — осьова, 2 — осьова й межі смуг (4+ смуги) */
const M_cwM=[1,2].map(k=>new THREE.MeshLambertMaterial({map:canvasTex(128,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle=WINTER?'rgba(236,238,234,.85)':'rgba(242,242,236,.92)';for(let y=0;y<h;y+=64)g.fillRect(w/2-3,y,6,36);if(k>=2)for(const x of[w/4,3*w/4])for(let y=16;y<h;y+=64)g.fillRect(x-2.5,y,5,26)},true),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-16,side:THREE.DoubleSide}));

// ================= ЗАГРУЗКА ДАННЫХ =================
let D=null;const PEDS=[],CARS=[],Z=[],LAMPS=[],TL=[];
const POOLM=new THREE.MeshBasicMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,214,150,1)');gr.addColorStop(.35,'rgba(255,205,140,.55)');gr.addColorStop(1,'rgba(255,200,130,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})(),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-20});let ROADG=null,PATHG=null,wheelDummy=null;
/* карта — окремий city.json (build.py; адреса з версією, тож кеш браузера безпечний); рельєф там різницями hgt.dd -> відновлюємо hgt.d */
async function loadCity(){const c=await loadCity0();const h=c&&c.hgt;if(h&&h.dd&&!h.d){const d=new Array(h.dd.length);let v=0;for(let i=0;i<d.length;i++)d[i]=v+=h.dd[i];h.d=d;delete h.dd}return c}
async function loadCity0(){const emb=document.getElementById('cityData');if(emb)return JSON.parse(emb.textContent);
 const url=new URL(window.__CITY||'city.json',location.href).href;let last;for(let k=0;k<3;k++){try{const res=await fetch(url,{cache:window.__CITY?'default':'no-cache'});if(!res.ok)throw new Error('HTTP '+res.status);
  if(res.body&&res.body.getReader){const total=window.__CITYN||+res.headers.get('content-length')||670000;const rd=res.body.getReader();let got=0;const chunks=[];for(;;){const{done,value}=await rd.read();if(done)break;chunks.push(value);got+=value.length;$('ldb').style.width=Math.min(100,got/total*100)+'%';$('ld').textContent=`Загружаем карту центра… ${Math.round(got/1024)} КБ`}
   const all=new Uint8Array(got);let o=0;for(const c of chunks){all.set(c,o);o+=c.length}return JSON.parse(new TextDecoder().decode(all))}
  return await res.json()}catch(e){last=e;console.warn('city.json',e);await new Promise(r=>setTimeout(r,800))}}throw last}
// ===== Каскадное озеро в саду Шевченко (реконструкция 2019–2020): три бассейна с порогами, гранитные ступени-трибуны, мост, вазоны =====
// геометрия — tools/lake.py по OSM; уровни — от рельефа; зимой фонтаны законсервированы (вода слита)
let LK=null;
function initLake(){const L=D.lake;if(!L)return;const p=L.p;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const[x,z]of p){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}const M=L.band+L.landw+13;LK={...L,bb:[x0-M,z0-M,x1+M,z1+M],M}}
function lakeSD(x,z){const p=LK.p;let md=1e9,ins=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])ins=!ins;const[d]=segD(x,z,a[0],a[1],b[0],b[1]);if(d<md)md=d}return ins?-md:md}
function lakePool(x){for(const q of LK.pools)if(x>=q.x[0]&&x<q.x[1])return q;return x<LK.pools[0].x[0]?LK.pools[0]:LK.pools[LK.pools.length-1]}
function lakeH(x,z){const o=THo(x,z),d=lakeSD(x,z);const q=lakePool(x),[sd,sh,ns]=LK.step;
 if(d<0)return q.bot;if(d<LK.rim)return q.rim-.05;const B=LK.band,Lw=LK.landw;
 if(d<B)return q.rim+(d-LK.rim)/(ns*sd)*ns*sh-.08;if(d<B+Lw)return q.land-.03;if(d<B+Lw+6)return q.land+(o-q.land)*(d-B-Lw)/6;return o}
// высота ступени под ногами (над рельефом) — для ходьбы по трибунам
function lakeStep(x,z){if(!LK||x<LK.bb[0]||x>LK.bb[2]||z<LK.bb[1]||z>LK.bb[3])return 0;const d=lakeSD(x,z);if(d<LK.rim||d>LK.band)return 0;const q=lakePool(x),[sd,sh]=LK.step;const k=Math.min(LK.step[2]-1,Math.floor((d-LK.rim)/sd));return Math.max(0,q.rim+(k+1)*sh-TH(x,z))}
function shapeOf(r){const s=new THREE.Shape(r[0].map(([x,z])=>new THREE.Vector2(x,-z)));for(const h of r.slice(1))s.holes.push(new THREE.Path(h.map(([x,z])=>new THREE.Vector2(x,-z))));return s}
function slab(rings,y0,y1,m){for(const r of rings){const g=new THREE.ExtrudeGeometry(shapeOf(r),{depth:Math.max(.02,y1-y0),bevelEnabled:false,UVGenerator:UVG});g.rotateX(-Math.PI/2);g.translate(0,y0,0);const ms=new THREE.Mesh(g,m);ms.castShadow=ms.receiveShadow=true;ms.userData.dr=1;scene.add(ms)}}
function buildLake(){if(!LK)return;const W=WINTER;
 const granT=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#a7a8a4';g.fillRect(0,0,w,h);for(let i=0;i<2400;i++){const c=120+Math.random()*90|0;g.fillStyle=`rgba(${c},${c},${c-6},.35)`;g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)}g.fillStyle='rgba(60,60,60,.35)';g.fillRect(0,0,w,1);g.fillRect(0,0,1,h)});granT.wrapS=granT.wrapT=THREE.RepeatWrapping;
 const gran=LIN(new THREE.MeshLambertMaterial({map:granT})),granD=mat(0x8c8d89);
 const rubT=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#6f6a60';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){const c=110+Math.random()*80|0;g.fillStyle=`rgb(${c},${c-8},${c-20})`;g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,6+Math.random()*9,4+Math.random()*6,Math.random()*3,0,7);g.fill()}});rubT.wrapS=rubT.wrapT=THREE.RepeatWrapping;const rub=LIN(new THREE.MeshLambertMaterial({map:rubT}));
 const botT=canvasTex(128,128,(g,w,h)=>{g.fillStyle=W?'#c9cfd4':'#5b7a6c';g.fillRect(0,0,w,h);if(W)for(let i=0;i<40;i++){g.fillStyle=`rgba(120,130,135,${.15+Math.random()*.2})`;g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,4+Math.random()*12,2+Math.random()*6,Math.random()*3,0,7);g.fill()}});botT.wrapS=botT.wrapT=THREE.RepeatWrapping;const botM=LIN(new THREE.MeshLambertMaterial({map:botT}));
 const[sd,sh,ns]=LK.step;
 for(const q of LK.pools){
  slab(q.floor,q.bot-.3,q.bot,botM);// дно: зимой вода слита, на дне снег
  if(!W){const lw=LIN(new THREE.MeshStandardMaterial({color:0x3f7f63,metalness:.1,roughness:.15,transparent:true,opacity:.85}));lw.userData.water=1;slab(q.floor,q.bot,q.rim-.25,lw)}
  slab(q.rimr,q.bot-.3,q.rim,gran);// гранитный борт
  for(let k=0;k<ns;k++)slab(q.steps[k],q.rim-.4,q.rim+(k+1)*sh,gran);// ступени-трибуны
  slab(q.landr,q.land-.6,q.land,granD)}
 /* набережна каскаду: суцільне мощення по рельєфу від верхньої сходинки до звичайної землі — раніше крізь граніт проступали снігові трикутники й край був «рваний» */
 {const st=.6,[x0,z0,x1,z1]=LK.bb,B0=LK.band-.05,B1=LK.band+LK.landw+7;const pos=[],uv=[];
  /* фонтани в смузі набережної (фонтан «з мавпами-музиками») — не замощувати: мощення лягало поверх води (тест water_not_grass) */
  const lc=LK.p.reduce((s,q)=>s+q[0],0)/LK.p.length,FW=(D.areas||[]).filter(a=>a.t==='water'&&!(a.p.length>20&&Math.abs(a.p.reduce((s,q)=>s+q[0],0)/a.p.length-lc)<3)&&a.p.some(([x,z])=>x>x0&&x<x1&&z>z0&&z<z1)).map(a=>a.p);
  for(let z=z0;z<z1;z+=st)for(let x=x0;x<x1;x+=st){const d=lakeSD(x+st/2,z+st/2);if(d<B0||d>B1)continue;if(FW.length&&FW.some(p=>pip(x+st/2,z+st/2,p)))continue;const P=[[x,z],[x+st,z],[x+st,z+st],[x,z+st]].map(([a,b])=>[a,TH(a,b)+.07,b]);for(const k of[0,3,2,0,2,1]){pos.push(...P[k]);uv.push(P[k][0]/3,P[k][2]/3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();const m=new THREE.Mesh(g,M_walk);m.receiveShadow=true;m.userData.dr=1;m.userData.noSnow=1;scene.add(m)}
 // стенки бассейнов (внутренняя грань борта) и пороги-перепады из бутового камня
 for(const q of LK.pools)for(const r of q.floor){const pos=[];const ring=r[0];for(let i=0;i<ring.length;i++){const A=ring[i],B=ring[(i+1)%ring.length];pos.push(A[0],q.bot,A[1],B[0],q.bot,B[1],B[0],q.rim,B[1],A[0],q.bot,A[1],B[0],q.rim,B[1],A[0],q.rim,A[1])}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.computeVertexNormals();const m=new THREE.Mesh(g,mat(0x95968f,{side:THREE.DoubleSide}));m.userData.dr=1;scene.add(m)}
 LK.weirs.forEach((w,i)=>{const lo=LK.pools[i],hi=LK.pools[i+1];const[a,b]=w;const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const g=new THREE.BoxGeometry(.7,hi.rim-lo.bot+.1,L);const m=new THREE.Mesh(g,rub);m.position.set((a[0]+b[0])/2,(hi.rim+lo.bot)/2,(a[1]+b[1])/2);m.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);m.castShadow=m.receiveShadow=true;m.userData.dr=1;scene.add(m)});
 // бассейн не проходной (борт), ступени — проходные
 for(const q of LK.pools)for(const r of q.floor){const o=addPoly(r[0],1.2,null);o.tree=1}
 // мост: чугунный, зелёный, с узорными решётками (по фото 2020–2021)
 {const[a,b]=LK.bridge,q=lakePool((a[0]+b[0])/2);const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ang=Math.atan2(b[0]-a[0],b[1]-a[1]),cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2,y=q.land+.06;/* настил на 6 см вище берегової плитки: на рівні берега плитка й настил мерехтіли одне крізь одне */
  const G=new THREE.Group();G.position.set(cx,0,cz);G.rotation.y=ang;G.userData.dr=1;scene.add(G);const grn=pbrMat(0x2f4a3b,{metalness:.55,roughness:.5});
  mesh(BOX,granD,0,y-.12,0,3.2,.24,L,G);mesh(BOX,grn,0,y-.42,0,2.9,.36,L-1,G);
  const barT=canvasTex(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(2,4,w-4,h-8);for(let x=0;x<w;x+=32){g.beginPath();g.ellipse(x+16,h/2,12,20,0,0,7);g.stroke();g.beginPath();g.moveTo(x,4);g.lineTo(x,h-4);g.stroke()}},true);
  const rm=LIN(new THREE.MeshStandardMaterial({color:0x2f4a3b,map:barT,alphaTest:.5,side:THREE.DoubleSide,metalness:.5,roughness:.5}));
  for(const sx of[-1.5,1.5]){const pl=new THREE.Mesh(new THREE.PlaneGeometry(L,1.1),rm);pl.position.set(sx,y+.55,0);pl.rotation.y=Math.PI/2;pl.material.map.repeat.set(L/1.6,1);pl.material.map.wrapS=THREE.RepeatWrapping;G.add(pl);mesh(BOX,grn,sx,y+1.12,0,.08,.06,L,G);
   /* ліхтарі на стовпах перил: класичні скляні ліхтарі з ковпаком (фото dumka від користувача) */for(const zz of[-L/2+.3,0,L/2-.3]){mesh(CYL8,grn,sx,y+1.8,zz,.09,3.6,.09,G);mesh(CYL8,grn,sx,y+.6,zz,.16,1.2,.16,G);const lm=LIN(new THREE.MeshLambertMaterial({color:0xfff2d0,emissive:0xffe3a0,emissiveIntensity:.6}));mesh(CYL8,lm,sx,y+3.85,zz,.2,.5,.2,G);mesh(CYL8,grn,sx,y+4.15,zz,.26,.1,.26,G);mesh(CYL8,grn,sx,y+4.27,zz,.05,.22,.05,G)}}
  /* гранітні тумби на в'їздах моста */{const gt=mat(0xa9a7a2);for(const sx of[-1.9,1.9])for(const zz of[-L/2-.4,L/2+.4]){mesh(BOX,gt,sx,y+.4,zz,.9,.8,.9,G);const c=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.9,16,1,false,0,Math.PI),gt);c.rotation.z=Math.PI/2;c.rotation.y=Math.PI/2;c.position.set(sx,y+.8,zz);G.add(c)}}
  /* сходи з настилу до землі: берег біля кінця моста спадає (північний кінець висів на ~0,5 м над схилом, плитка доріжки проходила крізь настил — скриншот користувача 19.12). Сходинка 16 см, проступ 28 см, поки не дійдемо до землі; під тумбами — гранітний цоколь до землі */
  const BST={H:.16,T:.28,a:0,b:0,R:0};{const gt=mat(0xa9a7a2);const wTH=(lx,lz)=>TH(cx+lx*Math.cos(ang)+lz*Math.sin(ang),cz-lx*Math.sin(ang)+lz*Math.cos(ang));
   for(const sg of[-1,1]){let n=0;for(let k=1;k<=14;k++){const lz=sg*(L/2+(k-.5)*BST.T),top=y-k*BST.H;const g=Math.max(wTH(-1.6,lz),wTH(0,lz),wTH(1.6,lz)),gl=Math.min(wTH(-1.6,lz),wTH(0,lz),wTH(1.6,lz));if(y-(k-1)*BST.H-gl<.09)break;/* до найнижчої землі поперек сходів: схил під північним кінцем косий, і по середині лишався уступ 0,36 м */const bot=gl-.3;mesh(BOX,granD,0,(top+bot)/2,lz,3.2,top-bot,BST.T+.01,G).userData.dr=1;n=k}
    if(sg<0)BST.a=n;else BST.b=n;for(const sx of[-1.9,1.9]){const lz=sg*(L/2+.4),g=Math.min(wTH(sx-.45,lz-.45),wTH(sx+.45,lz+.45),wTH(sx,lz));if(y-g>.05)mesh(BOX,gt,sx,(y+g-.2)/2,lz,.9,y-g+.2,.9,G)}}
   BST.R=Math.max(BST.a,BST.b)*BST.T+1;window.__BRG={cx,cz,ang,L,y,a:BST.a,b:BST.b,T:BST.T,H:BST.H}}
  // настил моста — проходной
  /* висота під ногами: настил і сходи. Поворот — той самий, що в групи моста (раніше знак кута був протилежний, і на кінцях моста опора під ногами зміщувалась на кілька метрів убік) */
  HZ_.push({x:cx,z:cz,r:L/2+BST.R,ca:Math.cos(ang),sa:Math.sin(ang),f:(u,v)=>{if(Math.abs(u)>=1.5)return 0;const X=cx+u*Math.cos(ang)+v*Math.sin(ang),Z=cz-u*Math.sin(ang)+v*Math.cos(ang);const av=Math.abs(v);if(av<L/2)return y-TH(X,Z);const n=v<0?BST.a:BST.b,k=Math.ceil((av-L/2)/BST.T);if(k<1||k>n)return 0;return Math.max(0,y-k*BST.H-TH(X,Z))}})}
 // бетонные вазоны с деревьями на ступенях (по фото: по 4 с каждой стороны)
 const pp=LK.p;const onBand=(x,side)=>{let best=null,bd=1e9;for(let i=0;i<pp.length;i++){const A=pp[i],B=pp[(i+1)%pp.length];if(Math.abs(B[0]-A[0])<5)continue;if(!(x>=Math.min(A[0],B[0])&&x<=Math.max(A[0],B[0])))continue;const t=(x-A[0])/(B[0]-A[0]),z=A[1]+(B[1]-A[1])*t;if(side<0?z<bd:z>-bd){bd=side<0?z:-z;best=[x,z]}}return best};
 const bowl=mat(0x9c9a94),bark=mat(0x4a3a2c);/* висоти абсолютні — не піднімати вдруге (вазони висіли в повітрі) */const meshD=(...a)=>{const o=mesh(...a);o.userData.dr=1;return o};
 for(const side of[-1,1])for(const x of[97,140,186,224]){const e=onBand(x,side);if(!e)continue;const q=lakePool(x);const z=e[1]+side*(LK.rim+sd*2.5);const y=q.rim+3*sh;
  meshD(CYL,bowl,x,y+.38,z,1.15,.76,1.15);meshD(CYL,mat(0x5b4636),x,y+.77,z,1.0,.04,1.0);meshD(CYL8,bark,x,y+1.6,z,.09,1.7,.09);for(let k=0;k<4;k++){const br=meshD(CYL8,bark,x+Math.cos(k*1.6)*.35,y+2.5,z+Math.sin(k*1.6)*.35,.04,1.1,.04);br.rotation.z=Math.cos(k*1.6)*.6;br.rotation.x=Math.sin(k*1.6)*.6}}}
// белая ротонда (беседка) — на месте павильонов-навесов у каскада
function rotunda(cx,cz,R,H){const y0=EXB||0,G=new THREE.Group();G.position.set(cx,y0,cz);G.userData.dr=1;scene.add(G);const wh=mat(0xf1efe8),rf=mat(0x6c7a74);
 mesh(CYL,mat(0xc9c7c0),0,.25,0,R+.4,.5,R+.4,G);for(let i=0;i<8;i++){const a=i*Math.PI/4;mesh(CYL8,wh,Math.cos(a)*R,.5+H/2,Math.sin(a)*R,.18,H,.18,G)}
 mesh(CYL,wh,0,.5+H+.25,0,R+.35,.5,R+.35,G);const d=new THREE.Mesh(new THREE.SphereGeometry(R+.3,20,8,0,Math.PI*2,0,Math.PI/2),rf);d.scale.y=.55;d.position.y=.5+H+.5;G.add(d);mesh(SPH,wh,0,.5+H+.5+(R+.3)*.55+.15,0,.25,.4,.25,G)}
function buildTerrain(){if(HG){// рельеф земли — сетка по карте высот (шаг как у данных)
  // під дорогами й тротуарами сітку рельєфу малюємо на 35 см нижче, щоб сніг не «проростав» крізь асфальт і бруківку (висоти для руху — без змін)
  LOWR=new Float32Array(HG.nx*HG.nz);for(const r of D.roads){const w=(r.l?Math.max(6,r.l*3.4):7)/2+5;for(let q=1;q<r.p.length;q++){const a=r.p[q-1],b=r.p[q];const i0=Math.max(0,Math.floor((Math.min(a[0],b[0])-w-HG.x0)/HG.st)),i1=Math.min(HG.nx-1,Math.ceil((Math.max(a[0],b[0])+w-HG.x0)/HG.st)),j0=Math.max(0,Math.floor((Math.min(a[1],b[1])-w-HG.z0)/HG.st)),j1=Math.min(HG.nz-1,Math.ceil((Math.max(a[1],b[1])+w-HG.z0)/HG.st));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=HG.x0+i*HG.st,z=HG.z0+j*HG.st;if(segD(x,z,a[0],a[1],b[0],b[1])[0]<w)LOWR[j*HG.nx+i]=.35}}}
  const nx=HG.nx,nz=HG.nz,st=HG.st;const pos=new Float32Array(nx*nz*3),uv=new Float32Array(nx*nz*2);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i,x=HG.x0+i*st,z=HG.z0+j*st;pos[k*3]=x;pos[k*3+1]=HG.a[k]-.03-(LOWR?LOWR[k]:0);pos[k*3+2]=z;uv[k*2]=x/10;uv[k*2+1]=-z/10}
  const tT=snowT.clone();tT.needsUpdate=true;tT.repeat.set(1,1);grassPhoto(tT);const tm=new THREE.MeshLambertMaterial({map:tT,color:SEASON==='summer'?0xa4b694:0xffffff,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:4});
  /* площа перед входом у метро (metroPlaza, 04-build): землю над нею не малюємо — герой стоїть на площі нижче рельєфу, а камера буває вище за землю (маска тут не допомагає, owl 28.12) */const TQ=(typeof metroHoles==='function'?metroHoles():[]).filter(h=>h.fc&&h.fc.pl).slice(0,2);
  if(NKP||TQ.length){const pts=(NKP||[]).slice(0,64);const U={nkP:{value:pts.map(([x,z])=>new THREE.Vector2(x,z)).concat(Array(64-pts.length).fill(new THREE.Vector2()))},nkN:{value:pts.length},tqA:{value:[0,1].map(i=>{const h=TQ[i];return h?new THREE.Vector4(h.x,h.z,h.c,h.s):new THREE.Vector4()})},tqB:{value:[0,1].map(i=>{const h=TQ[i];if(!h)return new THREE.Vector4(1,0,1,0);const f=h.fc;let u0=f.u0,u1=f.u1;for(const q of f.st){u0=Math.min(u0,q.u0);u1=Math.max(u1,q.u1)}return new THREE.Vector4(u0,u1,f.v0,f.v1)})}};window.__TQ=TQ.length;
   tm.onBeforeCompile=sh=>{/* земля теж отримує спільне затінення (низ стін, запечене біля цоколів) */THREE.Material.prototype.onBeforeCompile.call(tm,sh);Object.assign(sh.uniforms,U);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform vec2 nkP[64];uniform int nkN;uniform vec4 tqA[2];uniform vec4 tqB[2];').replace('void main() {','void main() {\nfor(int i=0;i<2;i++){vec2 d=vWP.xz-tqA[i].xy;float u=d.x*tqA[i].z-d.y*tqA[i].w,v=d.x*tqA[i].w+d.y*tqA[i].z;if(u>tqB[i].x&&u<tqB[i].y&&v>tqB[i].z&&v<tqB[i].w)discard;}\n{/* WebGL1 (GLSL ES 1.0) дозволяє індекс масиву лише лічильником циклу: попередню вершину тримаємо в змінній, а не nkP[j] — інакше шейдер землі не компілюється і землі немає */bool c=false;vec2 b=vec2(0.);for(int i=0;i<64;i++){if(i==nkN-1)b=nkP[i];}for(int i=0;i<64;i++){if(i>=nkN)break;vec2 a=nkP[i];if(((a.y>vWP.z)!=(b.y>vWP.z))&&(vWP.x<(b.x-a.x)*(vWP.z-a.y)/(b.y-a.y)+a.x))c=!c;b=a;}if(c)discard;}')}}/* під «Нікольським» землю не малюємо — там поверхи будівлі */rvPatch(tm);const TS=32;/* сквер біля Сумської (01 SQ): рельєф там з сітки 1 м (стінка 0,9 м, сходи), а земля сіткою 5 м стирчала до 0,5 м над висотою під ногами — герой ішов «у землі». Ці клітинки малюємо окремо, натягнутими на TH (drapeGeo ділить, доки відхил ≤ 4 см; тест ground_sink, 27.12) */const SQB=typeof SQ!=='undefined'&&SQ?[SQ.x0,SQ.z0,SQ.x0+SQ.W-1,SQ.z0+SQ.H-1]:null,SQC=[];
  for(let j0=0;j0<nz-1;j0+=TS)for(let i0=0;i0<nx-1;i0+=TS){const j1=Math.min(nz-1,j0+TS),i1=Math.min(nx-1,i0+TS);const w=i1-i0+1,h=j1-j0+1;const p2=new Float32Array(w*h*3),u2=new Float32Array(w*h*2);
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j0+j)*nx+(i0+i),q=j*w+i;p2.set(pos.subarray(k*3,k*3+3),q*3);u2.set(uv.subarray(k*2,k*2+2),q*2)}
   const idx=[];for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){if(LK){const x=HG.x0+(i0+i)*st,z=HG.z0+(j0+j)*st;if(x>=LK.bb[0]&&x+st<=LK.bb[2]&&z>=LK.bb[1]&&z+st<=LK.bb[3])continue}if(SQB){const x=HG.x0+(i0+i)*st,z=HG.z0+(j0+j)*st;if(x>=SQB[0]&&x+st<=SQB[2]&&z>=SQB[1]&&z+st<=SQB[3]){SQC.push(x,z);continue}}const a=j*w+i,b=a+1,c=a+w,d=c+1;idx.push(a,c,b,b,c,d)}const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(p2,3));tg.setAttribute('uv',new THREE.BufferAttribute(u2,2));tg.setIndex(idx);tg.computeVertexNormals();
   const terr=new THREE.Mesh(tg,tm);terr.receiveShadow=true;terr.userData.dr=1;terr.userData.ly=-1;scene.add(terr)}
  if(SQC.length){const ps=[],us=[];for(let k=0;k<SQC.length;k+=2){const x=SQC[k],z=SQC[k+1];for(const[dx,dz]of[[0,0],[0,st],[st,0],[st,0],[0,st],[st,st]]){ps.push(x+dx,-.03,z+dz);us.push((x+dx)/10,-(z+dz)/10)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(us,2));
   for(const gg of drapeGeo(g,st)){gg.computeVertexNormals();const m=new THREE.Mesh(gg,tm);m.receiveShadow=true;m.userData.dr=1;m.userData.ly=-1;m.userData.sqd=1;scene.add(m)}}
  // зона каскада: та же земля, но мелкой сеткой (0,6 м) — повторяет ступени и чаши
  if(LK){const st=HG.st;const gx0=HG.x0+Math.ceil((LK.bb[0]-HG.x0)/st)*st,gz0=HG.z0+Math.ceil((LK.bb[1]-HG.z0)/st)*st,gx1=HG.x0+Math.floor((LK.bb[2]-HG.x0)/st)*st,gz1=HG.z0+Math.floor((LK.bb[3]-HG.z0)/st)*st;LK.bb=[gx0,gz0,gx1,gz1];
   const f=.625,W=Math.round((gx1-gx0)/f)+1,H=Math.round((gz1-gz0)/f)+1,ps=new Float32Array(W*H*3),us=new Float32Array(W*H*2);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,x=gx0+i*(gx1-gx0)/(W-1),z=gz0+j*(gz1-gz0)/(H-1);ps[k*3]=x;ps[k*3+1]=TH(x,z)-.03;ps[k*3+2]=z;us[k*2]=x/10;us[k*2+1]=-z/10}
   const ix=[];for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){const a=j*W+i,b=a+1,c=a+W,d=c+1;ix.push(a,c,b,b,c,d)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(ps,3));g.setAttribute('uv',new THREE.BufferAttribute(us,2));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,tm);m.receiveShadow=true;m.userData.dr=1;m.userData.ly=-1;scene.add(m)}}}
// ===== річка Лопань: русло з бетонними стінками набережних, лід/вода ~3,5 м нижче берега; Бурсацький міст (OSM 38108623) — настил, гранітна опора посередині, парапети з гранітними стовпчиками й чавунними перилами (форма — за фото Лопанського мосту, uk.wikipedia, від користувача) =====
let RV=null,RVS=[];
/* річки з набережними: Лопань (найбільша) і Харків (tools/water.py, rv=1). Раніше річка була одна (RV) — полігон Харкова не потрапив у дані, русло стояло без води (owl 26.12) */
function initRiver(){if(!HG||!D.areas)return;const PA=a=>Math.abs(a.p.reduce((s,q,i)=>{const n=a.p[(i+1)%a.p.length];return s+q[0]*n[1]-n[0]*q[1]},0))/2;
 const rs=D.areas.filter(a=>a.t==='water'&&!a.cov&&a.p.length>=20&&(a.rv||PA(a)>=20000)).sort((a,b)=>PA(b)-PA(a));
 for(const a of rs){const r=initRiver1(a);if(r)RVS.push(r)}RV=RVS[0]||null;window.__RV=RV;window.__RVS=RVS}
function initRiver1(best){const lop=!RVS.length;
 const XC=(D.bx?D.bx[0]:-500)-30,P=best.p,o=[];
 if(lop){for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],ia=a[0]>=XC,ib=b[0]>=XC;if(ia)o.push([a[0],a[1],0]);if(ia!==ib){const t=(XC-a[0])/(b[0]-a[0]);o.push([XC,a[1]+(b[1]-a[1])*t,1])}}}
 else{/* інші річки tools/water.py уже обрізав по межах карти +30 м: ребро по цій рамці — «зріз» без стінок */const E=[(D.bx?D.bx[0]:-500)-30,(D.bz?D.bz[0]:-500)-30,(D.bx?D.bx[1]:500)+30,(D.bz?D.bz[1]:500)+30],on=(x,z)=>Math.abs(x-E[0])<.1||Math.abs(x-E[2])<.1||Math.abs(z-E[1])<.1||Math.abs(z-E[3])<.1;for(const q of P)o.push([q[0],q[1],on(q[0],q[1])?1:0])}
 if(o.length<3)return null;
 // OSM-полігон Лопані обривається на z≈1233, далі русло йде між гранітними огорожами набережних (fen) до краю карти: добудовуємо воду між ними
 if(lop)rvExtend(o);
 const p=o.map(q=>[q[0],q[1]]),cl=o.map(q=>q[2]);let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const[x,z]of p){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
 // береги вздовж контуру (щільніше, крок ≤4 м) і їх висоти
 const S=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if(cl[i]&&cl[(i+1)%p.length])continue;const L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.ceil(L/4));for(let t=0;t<k;t++){const x=a[0]+(b[0]-a[0])*t/k,z=a[1]+(b[1]-a[1])*t/k;S.push([x,z,THo(x,z)])}}
 // мости: Бурсацький (38108623) і Соборний узвіз (537304484); настил — смуга zl..zr уздовж осі з нахилом k (dz/dx)
 const BRS=[];if(lop)for(const[id,zl,zr]of[['38108623',1096.3,1120.0],['537304484',1440.6,1458.4]]){const br=D.roads.find(r=>String(r.id)===id);if(!br)continue;const[A,B]=br.p;const k=(B[1]-A[1])/(B[0]-A[0]||1),xc=(A[0]+B[0])/2,zc=(A[1]+B[1])/2;BRS.push({id,A,B,zl,zr,k,xc,zc:(zl+zr)/2,dz:zc-(zl+zr)/2})}
 return{a:best,p,cl,S,bb:[x0-1,z0-1,x1+1,z1+1],BR:BRS[0]||null,BRS,dep:3.5,lop}}
function rvIn(x,z){for(const r of RVS)if(x>r.bb[0]&&x<r.bb[2]&&z>r.bb[1]&&z<r.bb[3]&&pip(x,z,r.p))return r;return null}
function rvNear(x,z){let b=RV,bd=1e18;for(const r of RVS){const cx=Math.max(r.bb[0],Math.min(r.bb[2],x)),cz=Math.max(r.bb[1],Math.min(r.bb[3],z)),d=(cx-x)**2+(cz-z)**2;if(d<bd){bd=d;b=r}}return b}
// русло Лопані між огорожами набережних: схід 414791075 → 1347327360, захід 414791077 → 1347115243; вода на 3 м (захід) / 4 м (схід, за мостом) всередині від огорожі; до мосту на сході — край смуги газону
function rvExtend(o){const F=id=>{const f=(D.fen||[]).find(q=>String(q.id)===id);return f?f.p:null};const e1=F('414791075'),e2=F('1347327360'),w1=F('414791077'),w2=F('1347115243');if(!e1||!e2||!w1||!w2)return;
 let k=-1;for(let i=0;i<o.length;i++){const a=o[i],b=o[(i+1)%o.length];if(a[1]>1220&&b[1]>1220&&a[0]>-215&&a[0]<-200&&b[0]<-240&&b[0]>-260){k=i;break}}if(k<0)return;
 const z0=Math.max(o[k][1],o[(k+1)%o.length][1])+2,ZM=(D.bz?D.bz[1]:1526)+6;
 const line=(pts)=>{const r=[];for(const q of pts){if(!r.length||q[1]>r[r.length-1][1]+.5)r.push(q)}return r};
 // відкидаємо кутики огорож біля мосту (z 1429..1440 на сході), південні частини йдуть з півночі на південь
 // східний край води до мосту — край смуги газону на березі (OSM grass, спільна вершина з водою), інакше — огорожа мінус 8 м
 const ka=o[k],gs=D.areas.find(a=>a.t==='grass'&&a.p.some(q=>Math.abs(q[0]-ka[0])<.05&&Math.abs(q[1]-ka[1])<.05));let EC=null;
 if(gs){const g=gs.p,i0=g.findIndex(q=>Math.abs(q[0]-ka[0])<.05&&Math.abs(q[1]-ka[1])<.05);EC=[];for(let i=1;i<g.length;i++){const q=g[(i0+i)%g.length],pr=EC.length?EC[EC.length-1]:ka;if(q[1]<=pr[1]||q[1]>1436)break;EC.push([q[0],q[1]])}if(EC.length<3)EC=null}
 const E=line([...(EC||e1.filter(q=>q[1]>z0&&q[1]<1430).map(q=>[q[0]-8.5,q[1]])),...[...e2].sort((a,b)=>a[1]-b[1]).map(q=>[q[0]-4,q[1]])]),W=line([...w1.filter(q=>q[1]>z0&&q[1]<1440),...[...w2].sort((a,b)=>a[1]-b[1])]);
 const cut=L=>{const r=[];for(let i=0;i<L.length;i++){const q=L[i];if(q[1]<=ZM){r.push(q);continue}const a=L[i-1];if(a){const t=(ZM-a[1])/(q[1]-a[1]);r.push([a[0]+(q[0]-a[0])*t,ZM])}break}return r};
 const dW=()=>3;
 const east=cut(E).map(([x,z])=>[x,z,0]),west=cut(W).map(([x,z])=>[x+dW(z),z,0]).reverse();
 if(east.length<2||west.length<2)return;
 // край карти — «зріз» без стінок
 east[east.length-1][2]=1;west[0][2]=1;
 o.splice(k+1,0,...east,...west)}
function rvLvl(x,z,r){r=r||rvNear(x,z);let s=0,w=0;for(const q of r.S){const d=(q[0]-x)**2+(q[1]-z)**2+1;const k=1/(d*d);s+=q[2]*k;w+=k}return s/w-r.dep}
function rvOnBridge(x,z){for(const R of RVS)for(const b of R.BRS){if(b.ln){/* лише над настилом (кінці не округлі й без запасу 0,3 м за край): раніше коло радіусом w/2+0,3 за кінцем мосту пускало героя в русло, де настилу нема (owl 27.12, тест bridge_gaps) */const dx=b.B[0]-b.A[0],dz=b.B[1]-b.A[1],L=dx*dx+dz*dz||1,t=((x-b.A[0])*dx+(z-b.A[1])*dz)/L;if(t>=0&&t<=1&&Math.hypot(b.A[0]+dx*t-x,b.A[1]+dz*t-z)<b.w/2)return true;continue}const d=b.k*(x-b.xc);if(z>b.zl+d-.3&&z<b.zr+d+.3&&x>Math.min(b.A[0],b.B[0])-1&&x<Math.max(b.A[0],b.B[0])+1)return true}return false}
function rvMask(R){const[x0,z0,x1,z1]=R.bb,ar=(x1-x0)/(z1-z0),W=R===RV?512:Math.min(2048,Math.round(1024*Math.sqrt(ar))),H=R===RV?2048:Math.min(2048,Math.round(1024/Math.sqrt(ar)));const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.beginPath();R.p.forEach(([x,z],i)=>{const u=(x-x0)/(x1-x0)*W,v=(z-z0)/(z1-z0)*H;i?g.lineTo(u,v):g.moveTo(u,v)});g.closePath();g.fill();
 const t=new THREE.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;return t}
function rvPatch(tm){if(!RVS.length)return;const U={};let dec='',body='';RVS.forEach((R,i)=>{U['rvM'+i]={value:rvMask(R)};U['rvO'+i]={value:new THREE.Vector2(R.bb[0],R.bb[1])};U['rvS'+i]={value:new THREE.Vector2(R.bb[2]-R.bb[0],R.bb[3]-R.bb[1])};dec+=`uniform sampler2D rvM${i};uniform vec2 rvO${i},rvS${i};`;body+=`{vec2 r=(vWP.xz-rvO${i})/rvS${i};if(r.x>0.&&r.y>0.&&r.x<1.&&r.y<1.&&texture2D(rvM${i},vec2(r.x,1.-r.y)).r>.5)discard;}`});const prev=tm.onBeforeCompile;
 tm.onBeforeCompile=sh=>{if(prev)prev(sh);Object.assign(sh.uniforms,U);if(!/varying vec3 vWP/.test(sh.vertexShader)){sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;')}
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+dec).replace('void main() {','void main() {\n'+body)};tm.customProgramCacheKey=()=>'rv'+RVS.length}
// вода: улітку — темна гладь з відблиском неба (scene.environment) і дрібною брижею; узимку — лід зі снігом латками
let WTM=null;function waterMat(){if(WTM)return WTM;if(WINTER){const t=canvasTex(256,256,(g,w,h)=>{/* лід темніший за сніг на берегах і з меншими латками снігу — інакше річка взимку виглядала як засніжене поле, «не прогружается» (owl 26.12) */g.fillStyle='#8fa6b2';g.fillRect(0,0,w,h);const R=mulberry(7);for(let i=0;i<30;i++){const x=R()*w,y=R()*h,r=8+R()*26;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(246,248,250,.95)');gr.addColorStop(1,'rgba(246,248,250,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}g.strokeStyle='rgba(120,145,158,.35)';g.lineWidth=1;for(let i=0;i<14;i++){g.beginPath();let x=R()*w,y=R()*h;g.moveTo(x,y);for(let k=0;k<5;k++){x+=(R()-.5)*60;y+=(R()-.5)*60;g.lineTo(x,y)}g.stroke()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;
  WTM=LIN(new THREE.MeshPhongMaterial({color:0xffffff,map:t,shininess:40,specular:0x404448}));WTM.userData.water=1;return WTM}
 const n=canvasTex(256,256,(g,w,h)=>{const H=new Float32Array(w*h),R=mulberry(11),W=[];for(let i=0;i<16;i++){const f=2+Math.floor(R()*12);W.push([f,Math.floor((R()-.5)*f*1.6),R()*6.28,(.3+R()*.7)/f])}for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=0;for(const[a,b,ph,am]of W)v+=am*Math.sin((a*x+b*y)/w*6.2832+ph);H[y*w+x]=v}
  const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=H[y*w+(x+1)%w]-H[y*w+(x+w-1)%w],dy=H[((y+1)%h)*w+x]-H[((y+h-1)%h)*w+x],k=6,L=Math.hypot(dx*k,dy*k,1),i=(y*w+x)*4;im.data[i]=128-dx*k/L*127;im.data[i+1]=128-dy*k/L*127;im.data[i+2]=128+127/L;im.data[i+3]=255}g.putImageData(im,0,0)});n.wrapS=n.wrapT=THREE.RepeatWrapping;
 WTM=LITE?new THREE.MeshPhongMaterial({color:0x34463f,shininess:80,specular:0x7f8c88,normalMap:n,normalScale:new THREE.Vector2(.25,.25)}):new THREE.MeshStandardMaterial({color:0x2c3d38,metalness:0,roughness:.12,normalMap:n,normalScale:new THREE.Vector2(.22,.22),envMapIntensity:.85});WTM.userData.water=1;return WTM=LIN(WTM),WTM.userData.wat=1,WTM}
function buildRiver(){for(const R of RVS)buildRiver1(R)}
/* мости з даних (owl 26.12, річка Харків): дорога чи доріжка OSM, що перетинає русло, — це міст. Раніше настилу, бортів і огорожі не було — асфальт висів над водою, а колізія русла не пускала на міст. Лопань — свої мости вище (BRS). */
function rvAutoBridges(RV){if(RV.lop)return;const p=RV.p,out=[];
 const run=(pl,w,id)=>{for(let i=0;i+1<pl.length;i++){const a=pl[i],b=pl[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)continue;const n=Math.ceil(L);let t0=-1;for(let k=0;k<=n;k++){const t=k/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,inn=pip(x,z,p);if(inn&&t0<0)t0=t;if((!inn||k===n)&&t0>=0){const t1=inn?t:(k-1)/n;if((t1-t0)*L>3){const e=3/L,ta=Math.max(0,t0-e),tb=Math.min(1,t1+e);out.push({ln:1,id,A:[a[0]+(b[0]-a[0])*ta,a[1]+(b[1]-a[1])*ta],B:[a[0]+(b[0]-a[0])*tb,a[1]+(b[1]-a[1])*tb],w,wa:[a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0],wb:[a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1]})}t0=-1}}}};
 const RWD={primary:15,secondary:12,tertiary:10,residential:7.5,unclassified:7,living_street:6,service:4.5};/* як у 04 build (дороги будуються пізніше за річку) */for(const r of D.roads)run(r.p,(r.w||(r.t==='service'?4.5:r.l?Math.max(6,r.l*3.4):RWD[r.t]||7))+(r.t==='service'?1:7)/* тротуари гра малює всім дорогам, крім service, по 3,5 м (04 build: sw.push w+7) — міст на всю ширину, інакше край тротуару висів над водою за огорожею (тест water_not_grass, 26.12) */,String(r.id));for(const q of D.paths)if(q.t!=='steps')run(q.p,q.t==='pedestrian'?6:3.4,String(q.id||''));
 /* тротуар-доріжка OSM уздовж мостової дороги — частина того ж мосту: розширюємо міст дороги, окремого «мосту в мосту» з огорожею посередині немає */
 const rd=out.filter(b=>b.w>6),res=[];for(const b of out){if(b.w>6){res.push(b);continue}const L=Math.hypot(b.B[0]-b.A[0],b.B[1]-b.A[1]),ux=(b.B[0]-b.A[0])/L,uz=(b.B[1]-b.A[1])/L;let host=null,off=0;
  for(const r of rd){const Lr=Math.hypot(r.B[0]-r.A[0],r.B[1]-r.A[1]),rx=(r.B[0]-r.A[0])/Lr,rz=(r.B[1]-r.A[1])/Lr;if(Math.abs(ux*rx+uz*rz)<.95)continue;const o=Math.max(...[b.A,b.B].map(q=>Math.abs(-(q[0]-r.A[0])*rz+(q[1]-r.A[1])*rx)));if(o<r.w/2+4){host=r;off=o;break}}
  if(host)host.w=Math.max(host.w,2*(off+b.w/2));else res.push(b)}
 RV.BRS.push(...res);return res}
function rvLineBridge(b,RV){const{w}=b;let A=b.A,B=b.B,L=Math.hypot(B[0]-A[0],B[1]-A[1]);const ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,nx=-uz,nz=ux;
 /* міст навскіс над річкою: міст шукали лише по осі дороги, а край русла під бічним тротуаром заходив далі за кінець настилу — там герой ішов «у повітрі» над льодом, а огорожа набережної обривалась (owl 27.12, Чорноглазівська; тест bridge_gaps). Подовжуємо настил, поки під будь-якою смугою ширини ще русло */
 {const wet=t=>{for(const o of[-w/2,-w/4,0,w/4,w/2])if(pip(A[0]+ux*t+nx*o,A[1]+uz*t+nz*o,RV.p))return true;return false};let t0=0,t1=L;while(t0>-15&&wet(t0-.5))t0-=.5;while(t1<L+15&&wet(t1+.5))t1+=.5;if(t0<0)t0-=1.5;if(t1>L)t1+=1.5;
  const A0=A;A=[A0[0]+ux*t0,A0[1]+uz*t0];B=[A0[0]+ux*t1,A0[1]+uz*t1];L=t1-t0;b.A=A;b.B=B}
 const n=Math.max(2,Math.ceil(L));
 const deck=[],side=[],cap=[];const q=(arr,a,b2,c,d)=>arr.push(...a,...b2,...c,...a,...c,...d);const P=(t,o)=>[A[0]+ux*t*L+nx*o,A[1]+uz*t*L+nz*o];
 for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n;const e=[];for(const o of[-w/2,w/2])for(const t of[t0,t1]){const[x,z]=P(t,o);e.push([x,TH(x,z),z])}const[l0,l1,r0,r1]=e;
  /* настил: верх трохи нижче дороги (дорога лежить поверх), товщина 1,2 м */q(deck,[l0[0],l0[1]-.04,l0[2]],[l1[0],l1[1]-.04,l1[2]],[r1[0],r1[1]-.04,r1[2]],[r0[0],r0[1]-.04,r0[2]]);q(deck,[l0[0],l0[1]-1.2,l0[2]],[r0[0],r0[1]-1.2,r0[2]],[r1[0],r1[1]-1.2,r1[2]],[l1[0],l1[1]-1.2,l1[2]]);
  for(const[a,c,s2]of[[l0,l1,-1],[r0,r1,1]]){q(side,[a[0],a[1]+.35,a[2]],[c[0],c[1]+.35,c[2]],[c[0],c[1]-1.2,c[2]],[a[0],a[1]-1.2,a[2]]);const ox=nx*s2*.35,oz=nz*s2*.35;
   q(cap,[a[0],a[1]+.35,a[2]],[c[0],c[1]+.35,c[2]],[c[0]-ox,c[1]+.35,c[2]-oz],[a[0]-ox,a[1]+.35,a[2]-oz]);q(cap,[a[0]-ox,a[1]+.35,a[2]-oz],[c[0]-ox,c[1]+.35,c[2]-oz],[c[0]-ox,c[1]-.04,c[2]-oz],[a[0]-ox,a[1]-.04,a[2]-oz])}}
 const mk=(arr,col)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));g.computeVertexNormals();const ms=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:col,side:THREE.DoubleSide}));ms.userData.dr=1;ms.name='Міст';ms.castShadow=ms.receiveShadow=true;scene.add(ms)};
 mk(deck,0x8a8884);mk(side,0x8e8d88);mk(cap,0x9b968e);
 /* парапет над водою — як на Бурсацькому мосту: гранітні стовпчики ~3,6 м, між ними чавунні грати 0,85 м і поручень (owl 27.12: «Забор?» — була тонка чорна смужка над сірим бортиком). Огорожа стоїть там, де під цим краєм мосту русло (+1,5 м), і там же не пускає героя; з набережної на міст заходимо вільно */
 const G=new THREE.Group();G.userData.dr=1;G.name='Міст';scene.add(G);const gran=new THREE.MeshLambertMaterial({color:0x9a958c}),iron=mat(0x1d1f21),RY=Math.atan2(-uz,ux);
 const rail=canvasTex(256,128,(g,W,H)=>{g.clearRect(0,0,W,H);g.fillStyle='#1d1f21';g.fillRect(0,0,W,12);g.fillRect(0,H-14,W,14);for(let x=8;x<W;x+=21){g.fillRect(x,0,6,H)}g.lineWidth=5;g.strokeStyle='#1d1f21';for(let x=-10;x<W;x+=42){g.beginPath();g.ellipse(x+21,H/2,17,30,0,0,Math.PI*2);g.stroke()}});
 const rm=new THREE.MeshLambertMaterial({map:rail,transparent:true,alphaTest:.5,side:THREE.DoubleSide});b.rails=[];
 for(const s2 of[-1,1]){const o=s2*(w/2-.18);let r0=1e9,r1=-1e9;for(let t=0;t<=L;t+=.5){const x=A[0]+ux*t+nx*s2*w/2,z=A[1]+uz*t+nz*s2*w/2;if(pip(x,z,RV.p)){r0=Math.min(r0,t);r1=Math.max(r1,t)}}if(r0>r1)continue;r0=Math.max(0,r0-1.5);r1=Math.min(L,r1+1.5);
  const at=t=>{const x=A[0]+ux*t+nx*o,z=A[1]+uz*t+nz*o;return[x,TH(x,z),z]};const m=Math.max(1,Math.round((r1-r0)/3.6));
  for(let i=0;i<=m;i++){const t=r0+(r1-r0)*i/m,[x,y,z]=at(t);const pb=new THREE.Mesh(new THREE.BoxGeometry(.45,1.3,.45),gran);pb.position.set(x,y+.65,z);pb.rotation.y=RY;pb.castShadow=true;G.add(pb);
   if(i<m){const t2=r0+(r1-r0)*(i+1)/m,[x2,y2,z2]=at(t2),sl=Math.hypot(x2-x,z2-z)-.45,cx=(x+x2)/2,cy=(y+y2)/2,cz=(z+z2)/2;const pl=new THREE.Mesh(new THREE.PlaneGeometry(sl,.82),rm);pl.position.set(cx,cy+.35+.41,cz);pl.rotation.y=RY;G.add(pl);
    const tr=new THREE.Mesh(new THREE.BoxGeometry(sl,.08,.12),iron);tr.position.set(cx,cy+1.2,cz);tr.rotation.y=RY;G.add(tr)}}
  const a=at(r0),c=at(r1),oi=-s2*.25,oo=s2*.12;const cp=[[a[0]+nx*oi,a[2]+nz*oi],[c[0]+nx*oi,c[2]+nz*oi],[c[0]+nx*oo,c[2]+nz*oo],[a[0]+nx*oo,a[2]+nz*oo]];addPoly(cp,1.3,'rail').tree=1;b.rails.push(cp)}}
function buildRiver1(RV){const p=RV.p,W=WINTER;rvAutoBridges(RV);
 // дзеркало: лід узимку / вода; трикутники дрібнимо до ≤8 м, висота — від берегів
 {const s=new THREE.Shape(p.map(([x,z])=>new THREE.Vector2(x,-z)));const g0=new THREE.ShapeGeometry(s);const a=g0.attributes.position.array,ix=g0.index?Array.from(g0.index.array):[...Array(a.length/3).keys()];let T=[];for(let i=0;i<ix.length;i+=3)T.push([0,1,2].map(k=>[a[ix[i+k]*3],-a[ix[i+k]*3+1]]));
  for(let it=0;it<7;it++){const N=[];let ch=false;for(const t of T){const e=[0,1,2].map(k=>Math.hypot(t[k][0]-t[(k+1)%3][0],t[k][1]-t[(k+1)%3][1]));const m=Math.max(...e);if(m<=8){N.push(t);continue}ch=true;const k=e.indexOf(m),A=t[k],B=t[(k+1)%3],C=t[(k+2)%3],M=[(A[0]+B[0])/2,(A[1]+B[1])/2];N.push([A,M,C],[M,B,C])}T=N;if(!ch)break}
  const pos=[],uv=[],cache=new Map();const H=(x,z)=>{const k=x.toFixed(2)+','+z.toFixed(2);let v=cache.get(k);if(v==null){v=rvLvl(x,z,RV);cache.set(k,v)}return v};for(const t of T)for(const[x,z]of[t[0],t[2],t[1]]){pos.push(x,H(x,z),z);uv.push(x/12,z/12)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const ms=new THREE.Mesh(g,waterMat());ms.receiveShadow=true;ms.userData.dr=1;ms.userData.water='river';scene.add(ms)}
 // стінки набережних (бетон) + гранітний бортик і металеве огородження по верху; під мостом — лише стінка (устой)
 {const wp=[],cp=[],rp=[],gp=[],gu=[];let gAcc=0;const S=RV.S;const n=S.length;const conc=new THREE.MeshLambertMaterial({color:0x8e8d88,side:THREE.DoubleSide});const gran=mat(0x9b968e),iron=mat(0x24272a);
  const quad=(arr,a,b,c,d)=>arr.push(...a,...b,...c,...a,...c,...d);
  // список відрізків без кліп-ребра
  const segs=[];{let k=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if(RV.cl[i]&&RV.cl[(i+1)%p.length])continue;const L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.ceil(L/4));for(let t=0;t<m;t++){const c=S[k++],d=t+1<m?[a[0]+(b[0]-a[0])*(t+1)/m,a[1]+(b[1]-a[1])*(t+1)/m]:b;segs.push([c[0],c[1],d[0],d[1]])}}}
  const PB=new THREE.BoxGeometry(.09,1,.09);const posts=[];let acc=0;
  for(const[ax,az,bx,bz]of segs){const ta=THo(ax,az),tb=THo(bx,bz),la=rvLvl(ax,az,RV)-.6,lb=rvLvl(bx,bz,RV)-.6;quad(wp,[ax,ta+.02,az],[bx,tb+.02,bz],[bx,lb,bz],[ax,la,az]);
   const mx=(ax+bx)/2,mz=(az+bz)/2;if(rvOnBridge(mx,mz))continue;
   // бортик 0,45×0,3 м назовні від краю
   const L=Math.hypot(bx-ax,bz-az)||1,nx=-(bz-az)/L,nz=(bx-ax)/L;const s=pip(mx+nx*.5,mz+nz*.5,p)?-1:1;const ox=nx*s*.45,oz=nz*s*.45;
   quad(cp,[ax,ta+.3,az],[bx,tb+.3,bz],[bx+ox,tb+.3,bz+oz],[ax+ox,ta+.3,az+oz]);quad(cp,[ax,ta+.3,az],[ax,ta-.1,az],[bx,tb-.1,bz],[bx,tb+.3,bz]);quad(cp,[ax+ox,ta+.3,az+oz],[bx+ox,tb+.3,bz+oz],[bx+ox,tb-.1,bz+oz],[ax+ox,ta-.1,az+oz]);
   const hx=ox/2,hz=oz/2;quad(rp,[ax+hx,ta+1.15,az+hz],[bx+hx,tb+1.15,bz+hz],[bx+hx,tb+1.07,bz+hz],[ax+hx,ta+1.07,az+hz]);/* між поручнем і бортиком — чавунні грати, як на мостах (owl 27.12: «Забор?» — були дві тонкі смужки) */const u0=gAcc/1.2,u1=(gAcc+L)/1.2;gAcc+=L;quad(gp,[ax+hx,ta+1.08,az+hz],[bx+hx,tb+1.08,bz+hz],[bx+hx,tb+.3,bz+hz],[ax+hx,ta+.3,az+hz]);gu.push(u0,1,u1,1,u1,0,u0,1,u1,0,u0,0);
   acc+=L;while(acc>=2.4){acc-=2.4;const t=1-acc/L;posts.push([ax+(bx-ax)*t+hx,(ta+(tb-ta)*t)+.3,az+(bz-az)*t+hz])}}
  const mk=(arr,m)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));g.computeVertexNormals();const ms=new THREE.Mesh(g,m);ms.userData.dr=1;scene.add(ms);return ms};
  mk(wp,conc).receiveShadow=true;mk(cp,new THREE.MeshLambertMaterial({color:0x9b968e,side:THREE.DoubleSide}));mk(rp,new THREE.MeshLambertMaterial({color:0x24272a,side:THREE.DoubleSide}));{const tx=canvasTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#1d1f21';g.fillRect(0,h-10,w,10);for(let x=4;x<w;x+=16)g.fillRect(x,0,5,h);g.lineWidth=4;g.strokeStyle='#1d1f21';g.beginPath();g.ellipse(w/2,h/2,26,40,0,0,Math.PI*2);g.stroke()});tx.wrapS=THREE.RepeatWrapping;const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(gp,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(gu,2));gg.computeVertexNormals();const gm=new THREE.Mesh(gg,new THREE.MeshLambertMaterial({map:tx,transparent:true,alphaTest:.5,side:THREE.DoubleSide}));gm.userData.dr=1;scene.add(gm)}
  const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.07,.85,.07),iron,posts.length);const d=new THREE.Object3D();posts.forEach(([x,y,z],i)=>{d.position.set(x,y+.425,z);d.updateMatrix();im.setMatrixAt(i,d.matrix)});im.userData.dr=1;scene.add(im)}
 // колізія: у русло не зайти, міст прохідний
 {const o=addPoly(p,1.2,'river');o.tree=1;o.pass=rvOnBridge}
 for(const b of RV.BRS||[])try{if(b.ln)rvLineBridge(b,RV);else bursBridge(b,RV)}catch(e){console.error('bridge',e);window.__RVe=String(e)}}
function bursBridge(b,RV){const{A,B,zl,zr}=b,k=b.k||0,xc=b.xc||0,Wz=(x,zz)=>zz+k*(x-xc),RY=-Math.atan(k),SL=Math.hypot(1,k);const p=RV.p;const G=new THREE.Group();G.userData.dr=1;G.name='Міст';scene.add(G);
 // межі русла на осі мосту
 const xs=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];for(const zz of[zl,zr,(zl+zr)/2])if((a[1]>zz)!==(b[1]>zz)){xs.push([zz,a[0]+(b[0]-a[0])*(zz-a[1])/(b[1]-a[1])])}}
 const xm=xs.filter(q=>Math.abs(q[0]-(zl+zr)/2)<.01).map(q=>q[1]).filter(x=>x>Math.min(A[0],B[0])-2&&x<Math.max(A[0],B[0])+2).sort((a,b)=>a-b);if(xm.length<2)return;
 const xa=Math.min(A[0],B[0]),xb=Math.max(A[0],B[0]);const X0=Math.max(xa,xm[0]-4),X1=Math.min(xb,xm[xm.length-1]+4);const PX=(xm[0]+xm[xm.length-1])/2;
 const gran=new THREE.MeshLambertMaterial({color:0x9a958c}),deckM=new THREE.MeshLambertMaterial({color:0x8a8884}),topM=new THREE.MeshLambertMaterial({map:snowT,color:WINTER?0xffffff:0xa6a6a2});
 // настил: верх = поверхня дороги (TH), товщина 1,3 м; сітка 1 м
 const nx=Math.ceil((X1-X0)/1),nz=Math.ceil((zr-zl)/1);const top=[],uv=[],bot=[],side=[];const Y=(x,z)=>TH(x,z);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const xa=X0+(X1-X0)*i/nx,xb=X0+(X1-X0)*(i+1)/nx,za=zl+(zr-zl)*j/nz,zb=zl+(zr-zl)*(j+1)/nz;const q=[[xa,za],[xb,za],[xb,zb],[xa,zb]].map(([x,z])=>[x,Y(x,Wz(x,z))+.01,Wz(x,z)]);top.push(...q[0],...q[3],...q[2],...q[0],...q[2],...q[1]);for(const k of[0,3,2,0,2,1])uv.push(q[k][0]/4,q[k][2]/4);bot.push(...[0,1,2,0,2,3].flatMap(k=>[q[k][0],q[k][1]-1.3,q[k][2]]))}
 for(const zz of[zl,zr])for(let i=0;i<nx;i++){const xa=X0+(X1-X0)*i/nx,xb=X0+(X1-X0)*(i+1)/nx;const za=Wz(xa,zz),zb=Wz(xb,zz),ya=Y(xa,za),yb=Y(xb,zb);side.push(xa,ya+.3,za,xb,yb+.3,zb,xb,yb-1.3,zb,xa,ya+.3,za,xb,yb-1.3,zb,xa,ya-1.3,za)}
 const mk=(arr,m,u)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));if(u)g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();const ms=new THREE.Mesh(g,m);ms.receiveShadow=true;ms.castShadow=true;ms.userData.dr=1;G.add(ms);return ms};
 mk(top,topM,uv);mk(bot,deckM).material.side=THREE.DoubleSide;mk(side,deckM).material.side=THREE.DoubleSide;
 // опора посередині: гранітна стінка вздовж течії з напівкруглими волорізами
 if(b.id==='38108623'){const zc=(zl+zr)/2,L=zr-zl+1,yb=Y(PX,zc)-1.3,yl=rvLvl(PX,zc,RV)-.6,h=yb-yl;const g=new THREE.Mesh(new THREE.BoxGeometry(2.2,h,L),gran);g.position.set(PX,yl+h/2,zc);g.castShadow=true;G.add(g);for(const s of[-1,1]){const c=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,h,16),gran);c.position.set(PX,yl+h/2,zc+s*L/2);G.add(c)}}
 // парапети: гранітний цоколь, гранітні стовпчики ~3,6 м, між ними — чавунні грати
 const rail=canvasTex(256,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#1d1f21';g.fillRect(0,0,w,12);g.fillRect(0,h-14,w,14);for(let x=8;x<w;x+=21){g.fillRect(x,0,6,h)}g.lineWidth=5;g.strokeStyle='#1d1f21';for(let x=-10;x<w;x+=42){g.beginPath();g.ellipse(x+21,h/2,17,30,0,0,Math.PI*2);g.stroke()}});
 const rm=new THREE.MeshLambertMaterial({map:rail,transparent:true,alphaTest:.5,side:THREE.DoubleSide});
 for(const[zz,s]of[[zl,1],[zr,-1]]){const z=zz+s*.25;const n=Math.max(2,Math.round((X1-X0)/3.6));for(let i=0;i<=n;i++){const x=X0+(X1-X0)*i/n,y=Y(x,Wz(x,zz));const pb=new THREE.Mesh(new THREE.BoxGeometry(.5,1.25,.5),gran);pb.position.set(x,y+.3+.62,Wz(x,z));pb.rotation.y=RY;pb.castShadow=true;G.add(pb);
   if(i<n){const x2=X0+(X1-X0)*(i+1)/n,y2=Y(x2,Wz(x2,zz)),L=(x2-x)*SL-.5,cx=(x+x2)/2,cy=(y+y2)/2,cz=Wz(cx,z);const cb=new THREE.Mesh(new THREE.BoxGeometry(L,.3,.45),gran);cb.position.set(cx,cy+.15+.15,cz);cb.rotation.y=RY;G.add(cb);const pl=new THREE.Mesh(new THREE.PlaneGeometry(L,.85),rm);pl.position.set(cx,cy+.45+.42,cz);pl.rotation.y=RY;G.add(pl);
    const tr=new THREE.Mesh(new THREE.BoxGeometry(L,.08,.12),mat(0x1d1f21));tr.position.set(cx,cy+1.3,cz);tr.rotation.y=RY;G.add(tr)}}
  addPoly([[X0,Wz(X0,z)-.3],[X1,Wz(X1,z)-.3],[X1,Wz(X1,z)+.3],[X0,Wz(X0,z)+.3]],1.2,'rail').tree=1}}
