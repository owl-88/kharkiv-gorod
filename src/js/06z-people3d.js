
// ================= 3D-ЛЮДИ =================
/* Тіла: Quaternius «Universal Base Characters» (CC0), рухи: Quaternius «Universal Animation Library» (CC0), див. CREDITS.md.
 models/people/people.bin вантажиться вже після старту; поки його нема (або в LITE) лишаються прості фігурки.
 Найближчі до камери люди і гравець отримують тіло з кістками (ближні — детальне, далі — спрощене), решта — прості фігурки. */
const P3={on:!LITE&&!/nop3/.test(location.search),ready:false,all:[],act:[],free:{m:[[],[]],f:[[],[]]},cap:MOB?8:20,near:MOB?9:14,far:MOB?45:70,t:0,q:new THREE.Quaternion(),q2:new THREE.Quaternion()};
window.__P3=P3;window.__hero=h=>applyHero(h);window.__p3d={row:L=>{const p=P.position,a=P.rotation.y,fx=Math.sin(a),fz=Math.cos(a);L.forEach((ov,i)=>{const o=Object.assign({coat:0x2c4a7a,pants:0x22252a,hair:0x3a2a1e,skin:0xe3b896,k:1},ov);const g=person(o);const s=(i-(L.length-1)/2)*.95;g.position.set(p.x+fx*5+fz*s,p.y,p.z+fz*5-fx*s);g.rotation.y=a+Math.PI});return L.length},sit:()=>{let b=null,d=1e9;for(const q of BENCHES){const e=Math.hypot(q[0]-P.position.x,q[1]-P.position.z);if(e<d){d=e;b=q}}if(b)sitDown(b);return d},stand:()=>standUp(),punch:()=>punch(),tc:()=>toggleCar(),met:n=>{metEnter(n);return MET.on},hero:()=>{heroMenu(()=>{});return new Promise(r=>setTimeout(()=>r(document.getElementById("hcv").toDataURL("image/png")),1500))},car:()=>{const c=CARS.find(c=>c.g.visible);if(!c)return 0;P.position.set(c.g.position.x+2,P.position.y,c.g.position.z);return 1}};
function p3Reg(g,o){g.userData.o=o;if(P3.on)P3.all.push(g)}
function p3Load(){if(!P3.on)return;const v=window.__BUILD||'';fetch('models/people/people.bin?v='+v).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(b=>{
 const n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n,A=(T,off,k)=>new T(b,o+off,k);P3.H=H;
 const geo=(m,sk)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(A(Float32Array,m.pos,m.n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(A(Int8Array,m.nrm,m.n*3),3,true));
  g.setAttribute('uv',new THREE.BufferAttribute(A(Uint16Array,m.uv,m.n*2),2,true));if(sk){g.setAttribute('skinIndex',new THREE.BufferAttribute(A(Uint8Array,m.j,m.n*4),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(A(Uint8Array,m.w,m.n*4),4,true));g.userData.z=A(Uint8Array,m.z,m.n);
  for(const[k,a]of[['sd','sd'],['cd','cd']]){const q=A(Int8Array,m[a],m.n*3),f=new Float32Array(m.n*3);for(let i=0;i<f.length;i++)f[i]=q[i]*.002;g.setAttribute(k,new THREE.BufferAttribute(f,3))}g.setAttribute('sn',new THREE.BufferAttribute(A(Int8Array,m.sn,m.n*3),3,true))}
  g.setIndex(new THREE.BufferAttribute(A(Uint16Array,m.idx,m.t*3),1));g.computeBoundingSphere();g.boundingSphere.radius*=1.6;return g};
 P3.body={m:H.body.m.map(m=>geo(m,1)),f:H.body.f.map(m=>geo(m,1))};P3.part={};for(const k in H.parts)P3.part[k]=geo(H.parts[k]);
 for(const k in H.clips){const c=H.clips[k];c.R=A(Int16Array,c.rot,c.nf*H.anim.length*4);c.Hp=A(Float32Array,c.hip,c.nf*3)}
 P3.AI=H.anim.map(n=>H.bones.findIndex(b=>b.n===n));P3.FI={};H.bones.forEach((b,i)=>P3.FI[b.n]=i);
 const L=new THREE.TextureLoader(),tx=(f,s)=>{const t=L.load('models/people/'+f+'?v='+v);t.flipY=false;t.encoding=THREE.sRGBEncoding;if(s)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
 /* одяг: згладжена форма тіла (без «рельєфу м'язів»), куртка падає від грудей, товщина по нормалі */
 const cmat=t=>{const m=new THREE.MeshLambertMaterial({map:t,skinning:true}),U=m.userData.u={uCoat:{value:new THREE.Color()},uPants:{value:new THREE.Color()},uShoe:{value:new THREE.Color()},uGlove:{value:new THREE.Color()},uCol:{value:new THREE.Color()},uSkin:{value:new THREE.Color(1,1,1)},uA:{value:new THREE.Vector4(9,9,-9,0)},uB:{value:new THREE.Vector4()},uC:{value:new THREE.Vector4()},uYoke:{value:new THREE.Color()},uBand:{value:new THREE.Color()},uY:{value:new THREE.Vector4(9,-9,-9,9)}};m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute vec3 cm;attribute vec3 sd;attribute vec3 cd;attribute vec3 sn;attribute vec3 cf;\nvarying float vCm;varying vec3 vCf;varying vec3 vP;varying float vDs;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 p3n=normalize(mix(normal,sn,cm.x));vec3 objectNormal=p3n;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCm=cm.x;vCf=cf;vP=position;transformed+=sd*cm.x+cd*cm.z+p3n*cm.y;').replace('#include <project_vertex>','#include <project_vertex>\nvDs=-mvPosition.z;');
  s.fragmentShader='varying float vCm;varying vec3 vCf;varying vec3 vP;varying float vDs;uniform vec3 uCoat,uPants,uShoe,uGlove,uCol,uSkin,uYoke,uBand;uniform vec4 uA,uB,uC,uY;\n'+s.fragmentShader.replace('#include <map_fragment>',P3CLS+P3FAB)};m.customProgramCacheKey=()=>'p3body';return m};
 P3.tex={m:tx('body_m.jpg'),f:tx('body_f.jpg')};P3.cmat=cmat;
 const ht=tx('hair.jpg',1);P3.hairM={};P3.hm=c=>P3.hairM[c]||(P3.hairM[c]=LIN(new THREE.MeshLambertMaterial({color:c,map:ht})));P3.eyeM=new THREE.MeshLambertMaterial({map:tx('eye.jpg')});
 P3.rmC={};P3.rm=c=>P3.rmC[c]||(P3.rmC[c]=LIN(new THREE.MeshLambertMaterial({color:c})));P3.skC={};P3.skM=c=>P3.skC[c]||(P3.skC[c]=LIN(new THREE.MeshLambertMaterial({color:c,skinning:true,side:THREE.DoubleSide})));P3.stoop=new THREE.Quaternion().fromArray(H.stoop);P3.ready=true}).catch(e=>console.warn('people3d:',e))}
/* фактура тканин у шейдері (координати тіла в позі спокою, тож візерунок «пришитий» до одягу): cf.x — тканина (1 куртка, 2 пуховик, 3 пальто, 4 штани, 5 взуття, 6 шарф), cf.y — низ куртки (для кишень) або біла підошва; дрібний візерунок згасає з відстанню, щоб не мерехтів */
/* межі одягу рахуються для кожної точки за положенням у позі спокою, а не змішуються між вершинами (раніше — білі манжети і рвані краї) */
const P3CLS=`vec4 texelColor=mapTexelToLinear(texture2D(map,vUv));vec3 cc=uCoat;float fab=uB.x,fy=uB.z,cl=1.,ay=abs(vP.x);
if(ay>uA.x){if(uB.y>.5){cc=uGlove;fab=0.;fy=0.;}else cl=0.;}
else if(ay>uA.y)cl=0.;
else if(vCf.z>.5){if(vP.y>uA.z)cl=0.;else{cc=uCol;fab=uC.x;fy=0.;}}
else if(vP.y<uC.z){cc=uShoe;fab=5.;fy=uB.w;}
else if(vP.y<uA.w){cc=uPants;fab=4.;fy=0.;}
else{float kk=1.;/* кокетка на плечах і верху рукавів, смуга на грудях спортивної куртки */
if((ay<.24&&vP.y>uY.x)||(ay>=.24&&ay<.46&&vP.y>uY.w))cc=uYoke;else if(ay<.24&&vP.y>uY.y&&vP.y<uY.z)cc=uBand;
if(uC.y!=1.){float hb=uC.y==3.?.045:.022;if(vP.y<uA.w+hb)kk=uC.y==3.?.68:.78;else if(ay<.011&&vP.z>.02&&vP.y>.894)kk=uC.y==2.?.8:.45;if(uC.y!=2.&&ay>uC.w-.05)kk*=.8;}cc*=kk;}
diffuseColor.rgb*=mix(texelColor.rgb*uSkin,cc,cl);
`;
const P3FAB=`if(fab>.5&&cl>.5){vec3 q=vP;float ax=abs(q.x),k=1.,fa=clamp(1.-vDs/9.,0.,1.);float nz=fract(sin(dot(floor(q*230.),vec3(12.9898,78.233,37.719)))*43758.5453);
 if(fab<1.5)k=1.+fa*(.06*nz-.03);
 else if(fab<2.5){float b=fract(q.y*8.5+.25);k=.8+.26*sin(3.14159*b)+fa*(.04*nz-.02);}
 else if(fab<3.5)k=1.+fa*(.12*nz-.06);
 else if(fab<4.5){k=1.+fa*(.09*step(.5,fract((q.y+ax)*90.))-.045+.04*nz);}
 else if(fab<5.5){if(fy>.5&&q.y<.028)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.78,.76),.9);else if(q.y<.016)k=.6;}
 else if(fab<6.5)k=1.+fa*.12*(step(.5,fract(q.x*70.))-.5);
 if(fab<3.5&&q.z>.02&&fy>.1){float py=fy+.05;if(ax>.075&&ax<.17&&q.y>py&&q.y<py+.135){k*=.86;if(q.y>py+.112)k*=.72;}}
 diffuseColor.rgb*=k;}`;
/* поза поверх руху: телефон у правій руці, сумка в лівій */
const P3A={phone:{upperarm_r:0,lowerarm_r:1,hand_r:2},bag:{upperarm_l:0,lowerarm_l:1,hand_l:2}};
function p3Rig(sex,lod){const fr=P3.free[sex][lod];if(fr.length)return fr.pop();const H=P3.H,B=sex==='f'?H.bonesF:H.bones;
 const bones=B.map(b=>{const o=new THREE.Bone();o.position.fromArray(b.t);o.quaternion.fromArray(b.q);return o});B.forEach((b,i)=>{if(b.p>=0)bones[b.p].add(bones[i])});
 const base=P3.body[sex][lod],g=new THREE.BufferGeometry();for(const k in base.attributes)g.setAttribute(k,base.attributes[k]);g.setIndex(base.index);g.boundingSphere=base.boundingSphere;const n=base.attributes.position.count;
 g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('cm',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('cf',new THREE.BufferAttribute(new Float32Array(n*3),3));
 const m=new THREE.SkinnedMesh(g,P3.cmat(P3.tex[sex]));m.add(bones[0]);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(bones));m.castShadow=true;
 /* голова й кисті: групи з осями як у світі в позі спокою, щоб зачіски й речі стояли рівно */const grp=(b,q)=>{const o=new THREE.Group();o.quaternion.fromArray(q);bones[P3.FI[b]].add(o);return o};
 const head=grp('Head',H.headQ[sex]),hR=grp('hand_r',H.handQ[sex].r),hL=grp('hand_l',H.handQ[sex].l);
 /* верх спини в координатах тіла в позі спокою: капюшон і кінці шарфа */const chest=new THREE.Group();{const sb=bones[P3.FI.spine_03];sb.updateMatrixWorld(true);new THREE.Matrix4().copy(sb.matrixWorld).invert().decompose(chest.position,chest.quaternion,chest.scale);sb.add(chest)}
 const r={sex,lod,m,bones,head,hR,hL,chest,rest:B,cur:null,c:null,t:0,fade:1,fq:new Float32Array(H.anim.length*4),fh:new THREE.Vector3(),key:''};
 return r}
/* одяг: зони вершин (0 голова/шия, 1 кисті, 2 тулуб і руки, 3 таз, 4 стегна, 5 гомілки, 6 ступні) → колір і «товщина» */
function p3Skirt(sex,hem,th){const k=sex+hem+th;P3.SKG=P3.SKG||{};if(P3.SKG[k])return P3.SKG[k];const S=P3.H.skirt[sex],FI=P3.FI,N=20,ys=S.ys.slice(1).filter(y=>y>hem);ys.push(hem);const y0=ys[0],L=y0-hem;
 const pos=[],nrm=[],si=[],sw=[],idx=[];let rx=0,rf=0,rb=0;
 ys.forEach((y,j)=>{const i=Math.max(0,S.ys.findIndex(v=>v<=y+1e-4)),R=S.R[Math.min(i,S.R.length-1)];rx=Math.max(rx,R[0]);rf=Math.max(rf,R[1]);rb=Math.max(rb,R[2]);const t=(y0-y)/L,m=th+.012+t*.035;
  for(let a=0;a<=N;a++){const q=a/N*Math.PI*2,sx=Math.sin(q),cz=Math.cos(q),x=(rx+m)*sx,z=S.cz+(cz>0?rf+m+.01:rb+m)*cz;pos.push(x,y,z);nrm.push(sx,0,cz);
   const sd=x/(rx+m),wl=t*Math.min(1,Math.max(0,.5+.5*sd)),wr=t*Math.min(1,Math.max(0,.5-.5*sd));si.push(FI.pelvis,FI.thigh_l,FI.thigh_r,0);sw.push(1-t,wl,wr,0)}});
 for(let j=0;j<ys.length-1;j++)for(let a=0;a<N;a++){const p=j*(N+1)+a,q=p+N+1;idx.push(p,q,p+1,p+1,q,q+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));g.setIndex(idx);g.computeBoundingSphere();g.boundingSphere.radius*=1.6;return P3.SKG[k]=g}
function p3Dress(r,o){const k=JSON.stringify(o);if(r.key===k)return;r.key=k;const g=r.m.geometry,z=P3.body[r.sex][r.lod].userData.z,p=g.attributes.position.array,C=g.attributes.color.array,M=g.attributes.cm.array,n=p.length/3;
 const lin=h=>new THREE.Color(h).convertSRGBToLinear(),ref=P3.H.ref[r.sex],sk=lin(o.skin||0xe3b896),skc=[sk.r/ref[0],sk.g/ref[1],sk.b/ref[2]];
 const coatT=o.coatT||(o.f?'coat':'jacket'),cc=lin(o.coat||0x2c4a7a),pc=lin(o.pants||0x22252a),sc=lin(o.shoe||0x17171a),gc=o.gloves?lin(o.gloves):null,fc=o.scarf?lin(o.scarf):null;
 const fem=r.sex==='f',hy=fem?P3.H.headF:P3.H.headM,lg=fem?.5:.56;
 /* види верхнього одягу: товщина, низ, тканина, комір, тип краю (0 манжети на резинці, 1 футболка, 2 пальто, 3 бомбер), поли окремим конусом */
 const TT={jacket:[.032,.905,1,.045,0],puffer:[.05,.8,2,.03,0],coat:[.03,lg,3,.045,2,1],tee:[.006,.92,0,0,1],parka:[.04,fem?.7:.74,1,.055,0,1],longpuffer:[.05,lg,2,.035,0,1],bomber:[.03,fem?.97:1,1,.03,3],track:[.016,.93,0,.04,0]},T=TT[coatT]||TT.jacket;
 const th=T[0],shell=coatT==='tee'?0:1,hem=T[1],skirt=!!T[5];
 const F=g.attributes.cf.array,fab=T[2],col=T[3],xc=P3.body[r.sex][r.lod].userData.xc||(P3.body[r.sex][r.lod].userData.xc=(()=>{let a=0;for(let i=0;i<n;i++)if(z[i]===2)a=Math.max(a,Math.abs(p[i*3]));return a})()),wh=o.sole?1:0,pky=coatT==='coat'||coatT==='longpuffer'?(fem?.77:.8):coatT==='parka'?hem+.05:hem;/* кишені: у пальта — на стегнах, у куртки й пуховика — над низом */
 for(let i=0;i<n;i++){const y=p[i*3+1],x=Math.abs(p[i*3]),zi=z[i];let c=null,t=0,sh=0,fb=0,fy=0;
  if(zi===0){if(fc&&y<hy-.025){c=fc;t=.026;fb=6}else if(col&&y<hy-col){c=cc;t=th+.014;fb=fab}/* комір: стійка над курткою, у пуховика вища */}
  else if(zi===1){if(gc){c=gc;t=.006}}
  else if(zi===2){if(coatT==='tee'&&x>.36)c=null;else{c=cc;t=th;sh=shell;fb=fab;fy=pky}}
  else if(zi===3||zi===4){if(y>hem){c=cc;t=th*(zi===4?1.5:1.1);sh=zi===3?shell:0;fb=fab;fy=pky}else{c=pc;t=.014;fb=4}}
  else if(zi===5){if(y>hem){c=cc;t=th*1.6;fb=fab;fy=pky}else{c=pc;t=.012;fb=4}}
  else{c=sc;t=.012;fb=5;fy=wh}
  if(c){let k=1;if(c===cc&&zi>=3&&coatT!=='tee'&&y<hem+.022)k=.78;/* смуга низу куртки */else if(c===cc&&(zi===2||zi===3)){const zf=p[i*3+2];if(coatT!=='tee'&&x<.011&&zf>.02)k=coatT==='coat'?.8:.45;/* блискавка або застібка */}if(c===cc&&zi===2&&coatT!=='tee'&&coatT!=='coat'&&x>xc-.05)k*=.8;/* трикотажні манжети рукавів */C[i*3]=c.r*k;C[i*3+1]=c.g*k;C[i*3+2]=c.b*k;M[i*3]=1}else{C[i*3]=skc[0];C[i*3+1]=skc[1];C[i*3+2]=skc[2];M[i*3]=0}M[i*3+1]=t;M[i*3+2]=sh;F[i*3]=fb;F[i*3+1]=fy}
 {const U=r.m.material.userData.u,S=(a,c)=>a.value.setRGB(c.r,c.g,c.b);S(U.uCoat,cc);S(U.uPants,pc);S(U.uShoe,sc);if(gc)S(U.uGlove,gc);S(U.uCol,fc||cc);U.uSkin.value.setRGB(skc[0],skc[1],skc[2]);
  U.uA.value.set(xc-.004,coatT==='tee'?.36:xc-.004,fc?hy-.025:col?hy-col:-9,hem);U.uB.value.set(fab,gc?1:0,pky,wh);U.uC.value.set(fc?6:fab,T[4],.09,xc);S(U.uYoke,o.yoke?lin(o.yoke):cc);S(U.uBand,o.band?lin(o.band):cc);U.uY.value.set(o.yoke?hy-.27:9,o.band?hy-.36:-9,o.band?hy-.29:-9,o.yoke?hy-.18:9)}
 for(let i=0;i<n;i++)F[i*3+2]=z[i]===0?1:0;
 g.attributes.color.needsUpdate=g.attributes.cm.needsUpdate=g.attributes.cf.needsUpdate=true;
 /* капюшон на спині (куртка, пуховик) і кінці шарфа на грудях — на кістці верху спини */{const ch=r.chest;while(ch.children.length)ch.remove(ch.children[0]);const ny=hy-(fem?.075:.09);
  if((o.hood&&(coatT==='jacket'||coatT==='puffer'||coatT==='track'))||coatT==='parka'){const hd2=new THREE.Mesh(P3.DOME||(P3.DOME=new THREE.SphereGeometry(1,18,9,0,Math.PI*2,0,Math.PI/2)),P3.rm(o.yoke||o.coat||0x2c4a7a));hd2.scale.set(.13,.15,.075);hd2.rotation.x=Math.PI*.62;hd2.position.set(0,ny-.06,-(fem?.15:.165)-th);hd2.castShadow=r.lod===0;ch.add(hd2);
   if(coatT==='parka'){/* хутряна облямівка капюшона */const fr=new THREE.Mesh(P3.FUR||(P3.FUR=new THREE.TorusGeometry(1,.2,6,20)),P3.rm(o.fur||0x7a6a58));fr.rotation.x=Math.PI/2;hd2.add(fr)}}
  if(fc&&r.lod===0&&coatT!=='tee'){const sm=P3.rm(new THREE.Color(o.scarf).multiplyScalar(.82).getHex());for(const[dx,L,a]of[[.03,.22,.05],[-.022,.17,-.08]]){const e=new THREE.Mesh(P3.SCYL||(P3.SCYL=new THREE.CylinderGeometry(1,.92,1,8)),sm);e.scale.set(.017,L*.85,.006);e.position.set(dx*.8,ny-.04-L*.42,.118+th+.006);e.rotation.z=a*.6;e.rotation.x=-.12;ch.add(e)}}}
 /* поли пальта: окремий конус на тих самих кістках (таз + обидва стегна), щоб пальто не виглядало як комбінезон */
 if(r.sk){r.m.remove(r.sk);r.sk=null}if(skirt){const sg=p3Skirt(r.sex,hem,th),sm=new THREE.SkinnedMesh(sg,P3.skM(o.coat||0x2c4a7a));sm.bind(r.m.skeleton,new THREE.Matrix4());sm.castShadow=true;r.m.add(sm);r.sk=sm}
 /* голова: брови, очі, зачіска, борода, шапка */const hd=r.head;while(hd.children.length)hd.remove(hd.children[0]);const add=(k,m,s)=>{const e=new THREE.Mesh(P3.part[k],m);if(s){const c=P3.H.parts[k].c;e.scale.setScalar(s);e.position.set(c[0]*(1-s),c[1]*(1-s),c[2]*(1-s))}e.castShadow=r.lod===0;hd.add(e);return e};
 let hair=o.hair||0x3a2a1e;if(o.age==='o')hair=new THREE.Color(hair).lerp(new THREE.Color(0xb4b4b0),.72).getHex();
 if(r.lod===0){add(fem?'Eyebrows_Female':'Eyebrows_Regular',P3.hm(hair));add(r.sex+'_eyes',P3.eyeM)}const lo=k=>r.lod&&P3.part[k+'_lo']?k+'_lo':k;
 const hairS=o.hairS||(fem?'long':'short'),ht=o.hat?(o.hatT||'knit'):null;
 const hk={short:fem?'Hair_BuzzedFemale':'Hair_SimpleParted',buzz:fem?'Hair_BuzzedFemale':'Hair_Buzzed',long:'Hair_Long',pony:'Hair_Buns',bald:null}[hairS];
 let hkA=null;if(hk&&!(ht&&(hk==='Hair_Buns'||hk==='Hair_SimpleParted'))){hkA=lo(hk);add(hkA,P3.hm(hair))}else if(hk==='Hair_Buns'||hk==='Hair_SimpleParted'){hkA=fem?'Hair_BuzzedFemale':'Hair_Buzzed';add(hkA,P3.hm(hair))}
 if(ht){/* шапка й кепка двосторонні: купол відкритий знизу, і з камерою знизу/впритул однобічний матеріал показував лише смугу передньої стінки — «синю цеглу» без верху (скрін власника 21.12). Автотест cap_visor */const hm=mat(o.hat,{side:THREE.DoubleSide}),bz=P3.H.parts.Hair_Buzzed,cx=(bz.mn[0]+bz.mx[0])/2,cz=(bz.mn[2]+bz.mx[2])/2,rx=(bz.mx[0]-bz.mn[0])/2,rz=(bz.mx[2]-bz.mn[2])/2,by=P3.H.visor[0]-.016,top=bz.mx[1],hl=hk==='Hair_Long'?1.1:1;
  const dome=new THREE.Mesh(P3.DOME||(P3.DOME=new THREE.SphereGeometry(1,18,9,0,Math.PI*2,0,Math.PI/2)),hm);dome.castShadow=true;dome.name='hatDome';hd.add(dome);
  /* шапка рівно накриває зачіску: найдальша точка волосся над краєм шапки має бути всередині купола */
  const fit=(sx,sy,sz,oy,oz)=>{if(!hkA)return 1;const key=hkA+ht+sx.toFixed(3)+sy.toFixed(3);P3.FIT=P3.FIT||{};if(P3.FIT[key])return P3.FIT[key];const a=P3.part[hkA].attributes.position.array;let m=1;for(let i=0;i<a.length;i+=3){const y=a[i+1]-by-oy;if(y<.004)continue;const q=Math.hypot((a[i]-cx)/sx,y/sy,(a[i+2]-cz-oz)/sz);if(q>m)m=q}return P3.FIT[key]=m*1.015};
  if(ht==='knit'){const pom=o.pom!==0,hh=pom?1.2:1.3,k=fit(rx*1.17*hl,(top-by)*hh*hl,rz*1.15*hl,0,-.008),k2=Math.min(k,1.25);dome.scale.set(rx*1.17*hl*k2,(top-by)*hh*hl*k2,rz*1.15*hl*k2);dome.position.set(cx,by,cz-.008);const cf=new THREE.Mesh(P3.CUFF||(P3.CUFF=new THREE.CylinderGeometry(1,1.03,1,18,1,true)),hm);cf.scale.set(rx*1.2*hl*k2,pom?.05:.058,rz*1.18*hl*k2);cf.position.set(cx,by+(pom?.022:.026),cz-.008);hd.add(cf);if(pom){const b=new THREE.Mesh(SPH,hm);b.scale.setScalar(.028);b.position.set(cx,by+(top-by)*hh*hl*k2+.01,cz-.008);hd.add(b)}}
  else{const k=Math.min(fit(rx*1.13,(top-by)*1.06,rz*1.12,.012,-.004),1.2);dome.scale.set(rx*1.13*k,(top-by)*1.06*k,rz*1.12*k);dome.position.set(cx,by+.012,cz-.004);/* козирок — округлий, як у справжньої кепки (власник 21.12: зблизька й знизу пласка прямокутна пластина читалась як «синя цегла», а козирка не було видно): півдиск, краї трохи загнуті донизу; задній прямий край схований у куполі, вперед виступає на ~6 см, легкий нахил донизу */const RX=rx*1.13*k,RZ=rz*1.12*k,z0=RZ*.55,vl=RZ-z0+.065,v=new THREE.Mesh(P3.VIS||(P3.VIS=(()=>{const g=new THREE.CylinderGeometry(1,1,1,18,1,false,-Math.PI/2,Math.PI),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i);a.setY(i,a.getY(i)-x*x*1.6)}g.computeVertexNormals();return g})()),mat(new THREE.Color(o.hat).multiplyScalar(.72).getHex(),{side:THREE.DoubleSide})/* трохи темніший за купол — козирок читається на тлі шапки й знизу */);v.scale.set(RX*.82,.012,vl);v.position.set(cx,by+.014,cz-.004+z0);v.rotation.x=.12;v.name='visor';v.castShadow=true;hd.add(v)}}
 const bd=o.beard;if(bd&&bd!=='none'&&!fem){const bc=bd==='stub'?new THREE.Color(o.skin||0xe3b896).lerp(new THREE.Color(hair),.5).getHex():hair;if(bd==='must'){const m=new THREE.Mesh(BOX,P3.hm(hair));m.scale.set(.05,.012,.014);const q=P3.H.must;m.position.set(0,q[0],q[1]);hd.add(m)}else add(lo('Hair_Beard'),P3.hm(bc),bd==='stub'?.985:bd==='short'?1:1.04)}
 /* у руках */for(const h of[r.hR,r.hL])while(h.children.length)h.remove(h.children[0]);r.ov=null;
 if(o.prop==='phone'){const ph=new THREE.Mesh(BOX,mat(0x151618));ph.scale.set(.14,.012,.07);ph.position.set(-.1,-.02,0);r.hR.add(ph);r.ov='phone'}
 else if(o.prop==='bag'){const bg=new THREE.Mesh(BOX,mat(o.bagC||0x2a2622));bg.scale.set(.26,.09,.3);bg.position.set(.2,-.02,0);r.hL.add(bg);r.ov='bag'}}
/* кадр руху: лінійна інтерполяція між кадрами кліпу, плавний перехід 0,25 с між кліпами */
function p3Play(r,c,rate,once){if(r.c!==c){const H=P3.H;for(let i=0;i<P3.AI.length;i++){const q=r.bones[P3.AI[i]].quaternion;r.fq[i*4]=q.x;r.fq[i*4+1]=q.y;r.fq[i*4+2]=q.z;r.fq[i*4+3]=q.w}r.fh.copy(r.bones[P3.FI.pelvis].position);r.fade=0;r.c=c;r.t=0;r.once=once;
  const f=H.clips[c].fing;if(f)for(const n in f)r.bones[P3.FI[n]].quaternion.fromArray(f[n])}r.rate=rate}
function p3Step(r,dt){const H=P3.H,C=H.clips[r.c],nb=H.anim.length;r.t+=dt*(r.rate||1);let ft=r.t*H.fps;const end=C.nf-1;if(r.once){if(ft>=end){ft=end;r.done=1}}else ft=ft%end;
 const i0=Math.floor(ft),i1=Math.min(i0+1,end),a=ft-i0,R=C.R,q=P3.q,q2=P3.q2;r.fade=Math.min(1,r.fade+dt*4);const w=r.fade,s=1/32767;
 for(let b=0;b<nb;b++){const o0=(i0*nb+b)*4,o1=(i1*nb+b)*4;q.set(R[o0]*s,R[o0+1]*s,R[o0+2]*s,R[o0+3]*s);q2.set(R[o1]*s,R[o1+1]*s,R[o1+2]*s,R[o1+3]*s);q.slerp(q2,a);
  const bn=r.bones[P3.AI[b]];if(w<1){q2.set(r.fq[b*4],r.fq[b*4+1],r.fq[b*4+2],r.fq[b*4+3]);q2.slerp(q,w);bn.quaternion.copy(q2)}else bn.quaternion.copy(q)}
 const hp=C.Hp,pv=r.bones[P3.FI.pelvis].position,sx=r.sex==='f'?P3.H.hipF:1;pv.set(hp[i0*3]+(hp[i1*3]-hp[i0*3])*a,hp[i0*3+1]+(hp[i1*3+1]-hp[i0*3+1])*a,hp[i0*3+2]+(hp[i1*3+2]-hp[i0*3+2])*a).multiplyScalar(sx);if(w<1)pv.lerpVectors(r.fh,pv,w);
 if(r.ov&&r.c!=='die'&&r.c!=='sit'&&r.c!=='drive'&&r.c!=='sitIn'){const A=P3.H.ov[r.ov];for(const n in A)r.bones[P3.FI[n]].quaternion.fromArray(A[n])}
 if(r.old){r.bones[P3.FI.spine_02].quaternion.multiply(P3.stoop)}}
/* що робить людина: сидить, лежить, йде, біжить, стоїть, говорить, б'є */
function p3Anim(g,r,dt){const u=g.userData,sp=u.sp3||0,H=P3.H,lift=u.lift3||0;r.m.rotation.x=0;u.lift3=0;
 if(u.act3){const a=u.act3;if(r.c!==a.c||a.t===0)p3Play(r,a.c,a.rate||1,1);a.t+=dt;p3Step(r,dt);if(r.done||a.t>a.d){u.act3=null;r.done=0}return}
 if(g.rotation.x<-1){r.m.rotation.x=-g.rotation.x;r.m.position.y=0;p3Play(r,'die',1,1);p3Step(r,dt);p3Lift(g,r,lift);return}
 if(u.sit){p3Play(r,u.sit3||'sit',1);p3Step(r,dt);return}
 if(u.drv){p3Play(r,'drive',1);p3Step(r,dt);return}
 let c='idle',rt=1;if(sp>.15){if(sp<2.4){c='walk';rt=sp/H.clips.walk.v;if(g!==P)rt*=u.cw||(u.cw=.93+Math.random()*.14)/* кожен перехожий — свій темп кроку */}else if(sp<7.5){c='jog';rt=sp/H.clips.jog.v}else{c='run';rt=sp/H.clips.run.v}if(c!=='walk')rt*=u.cad||1}else if(u.talk3)c='talk';
 p3Play(r,c,Math.max(.6,Math.min(1.8,rt)));p3Step(r,dt)}
/* лежачий (користувач 20.12: «куди NPC провалився?»): поза падіння клала спину, руку й ногу на 15–35 см під бруківку, а на схилі голова йшла ще нижче.
 Піднімаємо тіло так, щоб кожна кістка з товщиною тіла навколо неї була над поверхнею саме під нею (тротуар і рельєф) */
const P3LB=[['pelvis',.14],['spine_01',.13],['spine_02',.13],['spine_03',.13],['neck_01',.07],['Head',.11],['upperarm_l',.06],['upperarm_r',.06],['lowerarm_l',.05],['lowerarm_r',.05],['hand_l',.04],['hand_r',.04],['thigh_l',.09],['thigh_r',.09],['calf_l',.06],['calf_r',.06],['foot_l',.05],['foot_r',.05],['ball_l',.03],['ball_r',.03]];P3.LB=P3LB;
function p3Lift(g,r,cur){if(g.parent!==scene||!HG)return;r.m.updateMatrixWorld(true);const v=P3.lv||(P3.lv=new THREE.Vector3());let need=0;for(const[k,c]of P3LB){const i=P3.FI[k];if(i==null||!r.bones[i])continue;r.bones[i].getWorldPosition(v);const n=TH(v.x,v.z)+walkH(v.x,v.z)+c-(v.y-cur);if(n>need)need=n}g.userData.lift3=Math.min(.6,need)}
function p3Show(g,r){const u=g.userData;if(u.r3===r)return;for(const c of g.children)if(!c.userData.blob)c.visible=false;g.add(r.m);u.r3=r;r.c=null;r.old=g.userData.o&&g.userData.o.age==='o'}
function p3Hide(g){const u=g.userData,r=u.r3;u.lift3=0;if(!r)return;g.remove(r.m);r.m.visible=true;for(const c of g.children)c.visible=true;u.r3=null;P3.free[r.sex][r.lod].push(r)}
/* кому дати 3D-тіло: гравцю завжди, далі найближчим до камери в межах P3.far */
function p3Tick(dt){if(!P3.ready)return;if(P.visible&&P.parent===scene&&!P.userData.r3&&!P3.pf){P3.t=0;P3.pf=1}else if(P.userData.r3)P3.pf=0;/* гравець щойно вийшов з авто — 3D-тіло одразу */P3.t-=dt;if(P3.t<=0){P3.t=.35;const cx=cam.position.x,cz=cam.position.z,L=[];
  P3.all=P3.all.filter(g=>g.parent||g===P);for(const g of P3.all){if(g.userData.st)continue;let vis=g.visible&&g.parent,o=g;while(vis&&o.parent){o=o.parent;if(!o.visible)vis=false}if(!vis||o!==scene){if(g.userData.r3)p3Hide(g);continue}
   const wp=g.parent===scene?g.position:g.getWorldPosition(P3.wv||(P3.wv=new THREE.Vector3()));/* люди в метро — діти групи станції, тож беремо світові координати */const d=g===P?-1:Math.hypot(wp.x-cx,wp.z-cz,(wp.y-cam.position.y)*.5);if(d<P3.far)L.push([d,g]);else if(g.userData.r3)p3Hide(g)}
  L.sort((a,b)=>a[0]-b[0]);const keep=new Set();for(let i=0;i<L.length&&i<P3.cap;i++)keep.add(L[i][1]);
  for(const[d,g]of L){if(!keep.has(g)){if(g.userData.r3)p3Hide(g);continue}const o=g.userData.o||{},sex=(o.sex?o.sex==='f':!!o.f)?'f':'m',lod=d<P3.near?0:1,r=g.userData.r3;
   if(!r||r.lod!==lod||r.sex!==sex){if(r)p3Hide(g);const n=p3Rig(sex,lod);p3Dress(n,o);p3Show(g,n)}}
  P3.act=L.filter(([d,g])=>g.userData.r3).map(x=>x[1])}
 for(const g of P3.act)if(g.userData.r3)p3Anim(g,g.userData.r3,dt);p3Ghosts(dt)}
/* окремий риг для превʼю в редакторі зовнішності */
function p3Preview(g){if(!P3.ready)return false;const o=g.userData.o||{},sex=(o.sex?o.sex==='f':!!o.f)?'f':'m',r=p3Rig(sex,0);p3Dress(r,o);for(const c of g.children)if(!c.userData.blob)c.visible=false;g.add(r.m);g.userData.r3p=r;r.old=o.age==='o';p3Play(r,'idle',1);p3Step(r,.4);r.m.updateMatrixWorld(true);return true}
function p3Act(g,c,d){if(P3.ready)g.userData.act3={c,t:0,d:d||9}}
/* посадка в машину: гравця вже сховано, на мить біля водійських дверей лишається його 3D-тіло, яке сідає в салон */
function p3Enter(c){if(!P3.ready)return;const o=P.userData.o||{},sex=(o.sex?o.sex==='f':!!o.f)?'f':'m',r=p3Rig(sex,0);p3Dress(r,o);const g=new THREE.Group();g.add(r.m);g.scale.copy(P.scale);scene.add(g);r.old=o.age==='o';p3Play(r,'sitIn',1.3,1);(P3.gh||(P3.gh=[])).push({g,r,c,t:0})}
function p3Ghosts(dt){if(!P3.gh)return;for(let i=P3.gh.length-1;i>=0;i--){const q=P3.gh[i],c=q.c.g,a=c.rotation.y,lx=Math.cos(a),lz=-Math.sin(a);q.t+=dt;
  q.g.position.set(c.position.x+lx*(.95-Math.min(.5,q.t*.6))+Math.sin(a)*.25,c.position.y,c.position.z+lz*(.95-Math.min(.5,q.t*.6))+Math.cos(a)*.25);q.g.rotation.y=Math.atan2(lx,lz);p3Step(q.r,dt);
  if(q.t>.85||inCar!==q.c){scene.remove(q.g);q.g.remove(q.r.m);P3.free[q.r.sex][0].push(q.r);P3.gh.splice(i,1)}}}
/* людина впритул до камери не малюється: у метро від першої особи пасажир, що стоїть упритул до героя, опинявся навколо камери — «камера в шапці» (скрін користувача 19.12). Героя це не стосується. Автотест cam_in_person */
function p3NearCam(){const c=cam.position,v=P3.wv2||(P3.wv2=new THREE.Vector3());let n=0;for(const g of P3.all){const r=g.userData.r3;if(!r||g===P)continue;g.getWorldPosition(v);const dy=c.y-v.y,s=g.scale.y*(g.parent&&g.parent.scale?g.parent.scale.y:1),near=Math.hypot(v.x-c.x,v.z-c.z)<.7&&dy>-.3&&dy<2.2*s;if(r.m.visible===near)r.m.visible=!near;if(near)n++}P3.nearN=n}
