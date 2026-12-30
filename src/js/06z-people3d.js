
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
 const cmat=(t,U0)=>{const m=new THREE.MeshPhongMaterial({map:t,skinning:true,specular:0x5a5a5a,shininess:14}),U=m.userData.u=U0||{uCoat:{value:new THREE.Color()},uPants:{value:new THREE.Color()},uShoe:{value:new THREE.Color()},uGlove:{value:new THREE.Color()},uCol:{value:new THREE.Color()},uSkin:{value:new THREE.Color(1,1,1)},uA:{value:new THREE.Vector4(9,9,-9,0)},uB:{value:new THREE.Vector4()},uC:{value:new THREE.Vector4()},uYoke:{value:new THREE.Color()},uBand:{value:new THREE.Color()},uY:{value:new THREE.Vector4(9,-9,-9,9)},uD:{value:new THREE.Vector4(0,0,0,.2)},uE:{value:new THREE.Vector4(1.6,.45,0,0)}};m.extensions={derivatives:true};m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute vec3 cm;attribute vec3 sd;attribute vec3 cd;attribute vec3 sn;attribute vec3 cf;\nvarying float vCm;varying vec3 vCf;varying vec3 vP;varying float vDs;varying vec3 vN0;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 p3n=normalize(mix(normal,sn,cm.x));vec3 objectNormal=p3n;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCm=cm.x;vCf=cf;vP=position;vN0=p3n;transformed+=sd*cm.x+cd*cm.z+p3n*cm.y;').replace('#include <project_vertex>','#include <project_vertex>\nvDs=-mvPosition.z;');
  s.fragmentShader=(MOB?'#define P3MOB\n':'')+P3HDR+'varying float vCm;varying vec3 vCf;varying vec3 vP;varying float vDs;uniform vec3 uCoat,uPants,uShoe,uGlove,uCol,uSkin,uYoke,uBand;uniform vec4 uA,uB,uC,uY;\n'+s.fragmentShader.replace('#include <map_fragment>',P3CLS+P3FAB).replace('#include <specularmap_fragment>','#include <specularmap_fragment>\nspecularStrength=p3s;').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=p3Bump(-vViewPosition,normal,vec2(dFdx(p3h),dFdy(p3h)),faceDirection);')};m.customProgramCacheKey=()=>'p3body2';return m};
 P3.tex={m:tx('body_m.jpg'),f:tx('body_f.jpg')};P3.cmat=cmat;
 const ht=tx('hair.jpg',1);P3.hairM={};P3.hm=c=>P3.hairM[c]||(P3.hairM[c]=LIN(new THREE.MeshLambertMaterial({color:c,map:ht})));P3.eyeM=new THREE.MeshLambertMaterial({map:tx('eye.jpg')});
 P3.rmC={};P3.rm=c=>P3.rmC[c]||(P3.rmC[c]=LIN(new THREE.MeshLambertMaterial({color:c})));P3.skC={};P3.skM=c=>P3.skC[c]||(P3.skC[c]=LIN(new THREE.MeshLambertMaterial({color:c,skinning:true,side:THREE.DoubleSide})));P3.stoop=new THREE.Quaternion().fromArray(H.stoop);P3.ready=true}).catch(e=>console.warn('people3d:',e))}
/* фактура тканин у шейдері (координати тіла в позі спокою, тож візерунок «пришитий» до одягу): cf.x — тканина (1 куртка, 2 пуховик, 3 пальто, 4 штани, 5 взуття, 6 шарф), cf.y — низ куртки (для кишень) або біла підошва; дрібний візерунок згасає з відстанню, щоб не мерехтів */
/* межі одягу рахуються для кожної точки за положенням у позі спокою, а не змішуються між вершинами (раніше — білі манжети і рвані краї) */
const P3CLS=`vec4 texelColor=mapTexelToLinear(texture2D(map,vUv));vec3 cc=uCoat;float fab=uB.x,fy=uB.z,cl=1.,ay=abs(vP.x),reg=1.,p3h=0.,p3s=.03;
if(ay>uA.x){if(uB.y>.5){cc=uGlove;fab=0.;fy=0.;reg=4.;}else cl=0.;}
else if(ay>uA.y)cl=0.;
else if(vCf.z>.5){if(vP.y>uA.z)cl=0.;else{cc=uCol;fab=uC.x;fy=0.;reg=5.;}}
else if(vP.y<uC.z){cc=uShoe;fab=5.;fy=uB.w;reg=3.;}
else if(vP.y<uA.w){cc=uPants;fab=4.;fy=0.;reg=2.;}
else{float kk=1.;/* кокетка на плечах і верху рукавів, смуга на грудях спортивної куртки */
if((ay<.24&&vP.y>uY.x)||(ay>=.24&&ay<.46&&vP.y>uY.w))cc=uYoke;else if(ay<.24&&vP.y>uY.y&&vP.y<uY.z)cc=uBand;
if(uC.y!=1.){float hb=uC.y==3.?.045:.022;if(vP.y<uA.w+hb)kk=uC.y==3.?.68:.78;if(uC.y!=2.&&ay>uC.w-.05)kk*=.8;}cc*=kk;}
diffuseColor.rgb*=mix(texelColor.rgb*uSkin,cc,cl);
`;
/* деталі одягу (21–22.12, власник: «одежда выглядит максимально просто»): рельєф і відблиск рахуються по пікселях від координат тіла в позі спокою — шви з строчкою, блискавки з бігунком, кишені з клапанами, складки на ліктях, над манжетами й унизу штанин, стьобка пуховика, ґудзики пальта, вицвітання й строчка джинсів, шнурівка й підошва. Без нових текстур і викликів малювання; дрібне згасає, коли стає меншим за піксель */
const P3HDR=`varying vec3 vN0;uniform vec4 uD,uE;
float p3hs(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float p3n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(p3hs(i),p3hs(i+vec3(1.,0.,0.)),f.x),mix(p3hs(i+vec3(0.,1.,0.)),p3hs(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(p3hs(i+vec3(0.,0.,1.)),p3hs(i+vec3(1.,0.,1.)),f.x),mix(p3hs(i+vec3(0.,1.,1.)),p3hs(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
float p3g(float d,float w){return 1.-smoothstep(0.,w,abs(d));}
float p3bx(vec2 p,vec2 a,vec2 b){vec2 d=max(a-p,p-b);return max(d.x,d.y);}
float p3sg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float t=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*t);}
vec3 p3Bump(vec3 sp,vec3 sn,vec2 dh,float fd){vec3 sx=vec3(dFdx(sp.x),dFdx(sp.y),dFdx(sp.z)),sy=vec3(dFdy(sp.x),dFdy(sp.y),dFdy(sp.z));float lx=length(sx),ly=length(sy);dh=clamp(dh,-vec2(lx,ly)*1.3,vec2(lx,ly)*1.3);vec3 r1=cross(sy,sn),r2=cross(sn,sx);float det=dot(sx,r1)*fd;vec3 gr=sign(det)*(dh.x*r1+dh.y*r2);return normalize(abs(det)*sn-gr);}
`;
const P3FAB=`if(cl>.5){vec3 q=vP;float ax=abs(q.x),px=max(length(fwidth(q)),2e-4),k=1.,h=0.,sp=.04,kd=uD.y,sd=uE.z,hy=uE.x;
float V1=smoothstep(px*1.2,px*3.,.0016),V2=smoothstep(px*1.,px*2.5,.004),fr=step(-.02,q.z);
float nz=p3n(q*30.+sd),nb=p3n(q*8.+sd*1.7);vec3 mt=vec3(.5,.49,.46);
if(reg<1.5){
 bool arm=ax>uD.w&&q.y>1.18;float aa=atan(q.z+.01,q.y-1.42),top=uA.z>0.?uA.z:hy-.03;
 h+=(fab>2.5?.0012:.0026)*(nb-.5);
 if(arm){/* складки біля ліктя й над манжетою, шов пройми, шов зверху рукава */
  float wm=exp(-pow((ax-uE.y)/.07,2.))+smoothstep(uA.x-.17,uA.x-.07,ax)*.9;h+=wm*.0048*sin(ax*165.+nz*6.+aa*1.5)*(.6+.4*abs(cos(aa)));
  float sm=p3g(ax-uD.w-.004,.004);h-=sm*.002;k*=1.-sm*.14;
  if(kd!=1.&&kd!=5.){float t=p3g(q.z+.01,.0035)*step(1.42,q.y);h-=t*.0013;k*=1.-t*.1;}
  if(kd==7.){float st=p3g(q.z+.01,.007)*step(1.42,q.y);diffuseColor.rgb=mix(diffuseColor.rgb,uBand,st*step(.001,length(uBand-uCoat)));}
  if(kd!=2.&&kd!=3.&&ax>uA.x-.05){h+=V2*.0009*sin(aa*70.);float cs=p3g(ax-(uA.x-.05),.003);h-=cs*.0015;}
 }else{/* бічні шви, плечовий шов, драпування від грудей, натяг під пахвами, зібраний пояс над резинкою */
  float ss=p3g(vN0.z*.14,.0032);h-=ss*.0016;k*=1.-ss*.12;
  if(q.y>1.42&&vN0.y>.3){float t=p3g(q.z+.015,.0035);h-=t*.0014;k*=1.-t*.1;}
  h+=smoothstep(1.32,1.0,q.y)*(fab>2.5?.0014:.0026)*sin(q.x*65.+nz*4.)*fr;
  if(fr<.5){/* спина: кокетка зі строчкою (у пальта — шов посередині й шліца), вертикальні складки від лопаток донизу */
   if(kd!=1.&&kd!=5.&&kd!=3.){float yk=p3g(q.y-(hy-.2),.0035);h-=yk*.0018;k*=1.-yk*.16;k*=1.-V1*.3*p3g(abs(q.y-(hy-.2))-.006,.001)*step(.5,fract(q.x*130.));}
   if(kd==2.){float cb=p3g(q.x,.003);h-=cb*.0016;k*=1.-cb*.18;if(q.y<uA.w+.25)h+=.0018*smoothstep(.006,.0,q.x)-.001*p3g(q.x-.008,.003);}
   h+=smoothstep(1.3,1.05,q.y)*(fab>2.5?.0016:.0028)*sin(q.x*55.+nz*5.+sd);}
  float ua=smoothstep(.07,.0,abs(q.y-1.31))*smoothstep(uD.w-.1,uD.w-.01,ax);h+=ua*.003*sin((q.y-(ax-uD.w)*1.3)*170.+nz*3.);
  if(kd!=2.&&kd!=3.){float wb=smoothstep(.14,.03,q.y-uA.w)*step(uA.w+.025,q.y);h+=wb*.0032*sin(q.y*200.+q.x*20.+nz*6.);
   float hs=p3g(q.y-uA.w-(kd==6.?.045:.022),.003);h-=hs*.0016;k*=1.-hs*.15;
   if(kd==6.&&q.y<uA.w+.045)h+=V2*.0009*sin(atan(q.z+.02,q.x)*235.);}
  if(kd==2.){/* пальто: борт із запахом і ґудзики */
   if(fr>.5){h+=.0025*smoothstep(.038,.032,q.x);float e=p3g(q.x-.035,.0028);k*=1.-e*.4;h-=e*.001;
    for(int i=0;i<3;i++){float by=hy-.3-float(i)*.12;float d=length(vec2(q.x-.0,q.y-by));float b=1.-smoothstep(.009,.0125,d);h+=b*.003*(1.-d/.0125);k=mix(k,.35,b);sp=mix(sp,.45,b);}}
  }else if(kd!=3.&&fr>.5&&q.z>.02&&q.y>uA.w&&q.y<top){/* блискавка: стрічка, зубці, бігунок; у парки — вітрозахисна планка з кнопками */
   float v=p3g(q.x,.016);h-=v*.0015;
   if(ax<.011){k*=.5;if(ax<.0045){h+=V2*.0011*abs(sin(q.y*800.));if(kd==0.||kd==4.){diffuseColor.rgb=mix(diffuseColor.rgb,mt*.5,.6);sp=.7;}else sp=.3;}}
   if(q.y>top-.075&&q.y<top-.018&&q.x>-.004&&q.x<.009){h+=.0022;diffuseColor.rgb=mix(diffuseColor.rgb,mt*.7,.85);sp=1.;}
   if(kd==4.&&q.x<0.&&q.x>-.042){h+=.0022;float e=p3g(q.x+.042,.003);h-=e*.002;k*=1.-e*.25;for(int i=0;i<6;i++){float d=length(vec2(q.x+.021,q.y-(top-.06-float(i)*.1)));float b=1.-smoothstep(.006,.009,d);h+=b*.0018;diffuseColor.rgb=mix(diffuseColor.rgb,mt*.55,b*.8);sp=mix(sp,.9,b);}}
  }
  if(kd!=3.&&fr>.5&&q.z>.0){/* кишені */
   float py=fy+.05;vec2 P=vec2(ax,q.y);
   if(kd==1.||kd==5.||kd==7.){float d=p3sg(P,vec2(.155,py),vec2(.125,py+.15));k*=1.-.55*p3g(d,.0045);h-=.0022*p3g(d,.007);}
   else if(kd==6.){float d=p3sg(P,vec2(.095,py+.02),vec2(.135,py+.16));float w=1.-smoothstep(.006,.009,d);h+=w*.0018;k*=1.-.5*p3g(d-.008,.003);}
   else{vec2 a=kd==4.?vec2(.07,py-.03):vec2(.078,py),b=kd==4.?vec2(.185,py+.16):vec2(.17,py+.135);float fb=kd==4.?b.y-.055:b.y-.05;
    float bd=p3bx(P,a,b);if(bd<0.){h+=kd==4.?.0016:.0008;float fl=step(fb,q.y);h+=fl*.0018;k*=1.-.4*p3g(q.y-fb,.004);float s2=p3bx(P,a+.006,b-.006);k*=1.-V1*.35*p3g(s2,.0012)*step(.5,fract((q.x+q.y)*130.));
     if(kd==4.){float d=length(P-vec2((a.x+b.x)*.5,b.y-.028));float bb=1.-smoothstep(.006,.009,d);h+=bb*.0016;diffuseColor.rgb=mix(diffuseColor.rgb,mt*.55,bb*.8);sp=mix(sp,.9,bb);}}
    k*=1.-.3*p3g(bd,.0025);h-=.0012*p3g(bd,.003);}
   if((kd==0.||kd==4.)&&q.x>0.){vec2 a=vec2(.05,hy-.38),b=vec2(.13,hy-.29);float bd=p3bx(P,a,b);if(bd<0.){h+=.0008;float fl=step(b.y-.03,q.y);h+=fl*.0015;k*=1.-.35*p3g(q.y-(b.y-.03),.003);}k*=1.-.28*p3g(bd,.0022);}
  }
 }
 if(fab>.5&&fab<1.5){h+=V1*.00035*(sin(q.y*2200.)+sin((q.x+q.z)*2200.));k*=1.+V1*.06*(p3n(q*300.)-.5);sp=max(sp,.06);}
 else if(fab>1.5&&fab<2.5){float bp=arm?ax/.095:(q.y+.02)/.105,b=fract(bp),bu=sqrt(max(sin(3.14159*b),0.));h+=bu*.009-.0045;float c=min(b,1.-b);k*=(.92+.1*bu)*(1.-.3*(1.-smoothstep(0.,.07,c)));sp=max(sp,.07+.3*bu);}
 else if(fab>2.5){h+=V1*.0005*(p3n(q*420.)-.5);k*=.97+.06*p3n(q*55.+3.);sp=min(sp,.03)+step(.4,sp)*.4;}
 else{h+=V1*.0003*sin(q.y*2600.);sp=max(sp,kd==7.?.18:.05);}
}else if(reg<2.5){/* штани: шви, складки, для джинсів — саржа, вицвітання, строчка, задні кишені */
 float dx=ax-.095,pt=uD.x,sm=p3g(q.z+.03,.0035)*step(0.,dx);h-=sm*.0013;k*=1.-.14*sm;
 h+=.003*(nb-.5)+exp(-pow((q.y-.5)/.06,2.))*.0025*sin(q.y*150.+q.x*40.+nz*5.);
 float an=smoothstep(.27,.11,q.y)*step(uC.z,q.y);
 if(pt<.5){
  k*=.88+.22*mix(.5,p3n(vec3(q.x*520.,q.y*28.,q.z*520.)),V2);
  float tw=sin((q.y+(q.x+q.z)*.6)*1900.);h+=V1*.00045*tw;k*=1.+V1*.05*tw;
  float f=smoothstep(.15,.8,vN0.z)*exp(-pow((q.y-.73)/.12,2.))+exp(-pow((q.y-.5)/.05,2.))*smoothstep(0.,.6,vN0.z)*.7;
  float wh=smoothstep(.9,.76,q.y)*step(.74,q.y)*step(ax,.1)*fr*smoothstep(.75,1.,sin((q.y-ax*.6)*260.+nz*2.));
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.75+vec3(.015,.025,.045),clamp(f*(.5+.35*nz)+wh*.55,0.,.75));
  h+=an*.0034*sin(q.y*175.+nz*6.);
  if(vN0.z<-.2){float kb=exp(-pow((q.y-.52)/.04,2.));h+=kb*.003*sin((q.y+abs(dx)*.8)*240.+nz*4.);}
  float st=step(0.,dx)*p3g(abs(q.z+.03)-.0055,.0012)*step(.45,fract(q.y*230.))*V1;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.34,.14),st*.85);
  float hm=p3g(q.y-.112,.003)*step(q.y,.13);h-=hm*.0015;
  if(q.z<-.07&&q.y>.83&&q.y<.98){float bd=p3bx(vec2(ax,q.y),vec2(.035,.84),vec2(.13,.97));k*=1.-.3*p3g(bd,.0025);h+=bd<0.?.0007:0.;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.34,.14),V1*.8*p3g(bd+.005,.0011)*step(.45,fract((q.x+q.y)*230.)));}
  sp=.02;
 }else if(pt<1.5){/* спортивні штани: трикотаж, манжета внизу, зібрані складки над нею */
  k*=.94+.12*nz;h+=V1*.0003*sin(q.y*2400.);float cf=step(q.y,uC.z+.06);h+=cf*V2*.001*sin(atan(q.z+.03,dx)*78.);float ce=p3g(q.y-uC.z-.06,.003);h-=ce*.002;k*=1.-ce*.2;
  h+=smoothstep(.28,.17,q.y)*step(uC.z+.06,q.y)*.0045*sin(q.y*190.+nz*7.);sp=.04;
 }else{/* штани зі стрілками */
  float cr=p3g(dx,.006)*(1.-sm);h+=cr*.0016*sign(vN0.z+.001);k*=1.+cr*.06*sign(vN0.z);h+=V1*.0004*(p3n(q*420.)-.5);h+=an*.0022*sin(q.y*150.+nz*4.);sp=.05;
 }
}else if(reg<3.5){/* взуття: підошва, рант, носок, задник, шнурівка */
 float fx=abs(ax-.11);sp=.18;
 if(fy>.5){h-=p3g(q.y-.028,.0025)*.0018;if(q.y<.028){h+=V2*.0008*sin(q.y*900.);sp=.05;}}
 else{if(q.y<.022){k*=.5;sp=.06;}float w=p3g(q.y-.023,.002);h-=w*.0016;k*=1.-w*.3;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.55,.45),V1*.7*p3g(q.y-.029,.0009)*step(.5,fract(q.z*200.)));}
 float tc=p3g(q.z-.075,.003)*step(.03,q.y);h-=tc*.0014;k*=1.-tc*.15;float hc=p3g(q.z+.09,.003)*step(.03,q.y);h-=hc*.0012;
 if(q.z>-.015&&q.z<.075&&q.y>.05&&fx<.026){float lb=smoothstep(.2,.7,sin(q.z*330.));h+=lb*.0016;diffuseColor.rgb=mix(diffuseColor.rgb,fy>.5?vec3(.85):diffuseColor.rgb*.55,lb*.7);k*=1.-.3*p3g(fx-.024,.002);}
 if(fy<.5&&q.y>.083){h+=.0015;k*=1.-.2*p3g(q.y-.083,.002);}
}else if(reg<4.5){h+=V1*.0004*(p3n(q*500.)-.5);sp=.12;}
else{h+=V2*.0012*sin(q.x*700.);float e=p3g(q.y-uA.z+.006,.003);h-=e*.0012;sp=.03;}
k*=clamp(1.+h*70.,.5,1.32);/* западини темніші, опуклості світліші — щоб рельєф читався за будь-якого світла */
diffuseColor.rgb*=k;p3h=h*1.05;p3s=sp;}`;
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
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));{const nv=pos.length/3,Z=()=>new THREE.Float32BufferAttribute(new Float32Array(nv*3),3);for(const k of['cm','sd','cd','cf'])g.setAttribute(k,Z());g.setAttribute('sn',new THREE.Float32BufferAttribute(nrm,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(nv*2),2))}g.setIndex(idx);g.computeBoundingSphere();g.boundingSphere.radius*=1.6;return P3.SKG[k]=g}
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
  U.uA.value.set(xc-.004,coatT==='tee'?.36:xc-.004,fc?hy-.025:col?hy-col:-9,hem);U.uB.value.set(fab,gc?1:0,pky,wh);U.uC.value.set(fc?6:fab,T[4],.09,xc);S(U.uYoke,o.yoke?lin(o.yoke):cc);S(U.uBand,o.band?lin(o.band):cc);U.uY.value.set(o.yoke?hy-.27:9,o.band?hy-.36:-9,o.band?hy-.29:-9,o.yoke?hy-.18:9);
  /* для деталей: вид штанів (джинси / спортивні / зі стрілками — за кольором, якщо не задано), вид верхнього одягу, плече, лікоть, «зерно» складок */
  const pt=o.pantsT||(()=>{const c=new THREE.Color(o.pants||0x22252a),hsl=c.getHSL({});return hsl.h>.5&&hsl.h<.72&&hsl.s>.15?'jeans':hsl.l>.3&&hsl.s<.12?'jog':'trou'})(),sh0=fem?.185:.2;
  U.uD.value.set({jeans:0,jog:1,trou:2}[pt]||0,{jacket:0,puffer:1,coat:2,tee:3,parka:4,longpuffer:5,bomber:6,track:7}[coatT]||0,0,sh0);U.uE.value.set(hy,(sh0+xc)/2,Math.random()*50,0)}
 for(let i=0;i<n;i++)F[i*3+2]=z[i]===0?1:0;
 g.attributes.color.needsUpdate=g.attributes.cm.needsUpdate=g.attributes.cf.needsUpdate=true;
 /* капюшон на спині (куртка, пуховик) і кінці шарфа на грудях — на кістці верху спини */{const ch=r.chest;while(ch.children.length)ch.remove(ch.children[0]);const ny=hy-(fem?.075:.09);
  if((o.hood&&(coatT==='jacket'||coatT==='puffer'||coatT==='track'))||coatT==='parka'){const hd2=new THREE.Mesh(P3.DOME||(P3.DOME=new THREE.SphereGeometry(1,18,9,0,Math.PI*2,0,Math.PI/2)),P3.rm(o.yoke||o.coat||0x2c4a7a));hd2.scale.set(.13,.15,.075);hd2.rotation.x=Math.PI*.62;hd2.position.set(0,ny-.06,-(fem?.15:.165)-th);hd2.castShadow=r.lod===0;ch.add(hd2);
   if(coatT==='parka'){/* хутряна облямівка капюшона */const fr=new THREE.Mesh(P3.FUR||(P3.FUR=new THREE.TorusGeometry(1,.2,6,20)),P3.rm(o.fur||0x7a6a58));fr.rotation.x=Math.PI/2;hd2.add(fr)}}
  if(fc&&r.lod===0&&coatT!=='tee'){const sm=P3.rm(new THREE.Color(o.scarf).multiplyScalar(.82).getHex());for(const[dx,L,a]of[[.03,.22,.05],[-.022,.17,-.08]]){const e=new THREE.Mesh(P3.SCYL||(P3.SCYL=new THREE.CylinderGeometry(1,.92,1,8)),sm);e.scale.set(.017,L*.85,.006);e.position.set(dx*.8,ny-.04-L*.42,.118+th+.006);e.rotation.z=a*.6;e.rotation.x=-.12;ch.add(e)}}}
 /* поли пальта: окремий конус на тих самих кістках (таз + обидва стегна), щоб пальто не виглядало як комбінезон */
 if(r.sk){r.m.remove(r.sk);r.sk=null}if(skirt){const sg=p3Skirt(r.sex,hem,th),sm=new THREE.SkinnedMesh(sg,r.skMat||(r.skMat=(()=>{const m=P3.cmat(P3.tex[r.sex],r.m.material.userData.u);m.side=THREE.DoubleSide;return m})()));/* поли — тим самим шейдером, що й тіло (стьобка, кишені, ґудзики продовжуються) */sm.bind(r.m.skeleton,new THREE.Matrix4());sm.castShadow=true;r.m.add(sm);r.sk=sm}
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
/* кадр руху: лінійна інтерполяція між кадрами кліпу, плавний перехід 0,25 с між кліпами.
 Герой (23.12, власник: «плавный переход между анимациями персонажа idle / run / crouch / jump»): у героя (r.sm) перехід м'який (smoothstep), свій час для кожного руху (fd, с);
 між циклами ходьби (walk / jog / run) — живе змішування двох кліпів, а не застиглої пози, і новий кліп починається з тієї ж фази кроку (ліва стопа на землі в той самий момент) — ноги не перескакують */
const P3LOCO={walk:1,jog:1,run:1};
function p3Play(r,c,rate,once,fd){if(r.c!==c){const H=P3.H,pc=r.c,Co=pc&&H.clips[pc],Cn=H.clips[c];
  if(r.sm&&Co&&!r.once&&!once&&r.fade>=1&&P3LOCO[pc]&&P3LOCO[c]){/* живе змішування: старий кліп грає далі, поки новий набирає вагу */r.pc=pc;r.pt=r.t;r.pr=r.rate||1;
   const eo=Co.nf-1,en=Cn.nf-1;let ph=((r.t*H.fps)%eo)/eo;if(Co.phL!=null&&Cn.phL!=null)ph=ph-Co.phL+Cn.phL;r.t=(((ph%1)+1)%1)*en/H.fps}
  else{r.pc=null;for(let i=0;i<P3.AI.length;i++){const q=r.bones[P3.AI[i]].quaternion;r.fq[i*4]=q.x;r.fq[i*4+1]=q.y;r.fq[i*4+2]=q.z;r.fq[i*4+3]=q.w}r.fh.copy(r.bones[P3.FI.pelvis].position);r.t=0}
  r.fade=0;r.fs=fd?1/fd:4;r.c=c;r.once=once;
  const f=H.clips[c].fing;if(f)for(const n in f)r.bones[P3.FI[n]].quaternion.fromArray(f[n])}r.rate=rate}
function p3Step(r,dt){const H=P3.H,C=H.clips[r.c],nb=H.anim.length;r.t+=dt*(r.rate||1);let ft=r.t*H.fps;const end=C.nf-1;if(r.once){if(ft>=end){ft=end;r.done=1}}else ft=ft%end;
 const i0=Math.floor(ft),i1=Math.min(i0+1,end),a=ft-i0,R=C.R,q=P3.q,q2=P3.q2;r.fade=Math.min(1,r.fade+dt*(r.fs||4));let w=r.fade;if(r.sm)w=w*w*(3-2*w);const s=1/32767;
 /* живе змішування (лише герой): поза старого кліпу в його поточній фазі */const Co=r.pc&&w<1?H.clips[r.pc]:null;let j0=0,j1=0,ao=0,Ro=null;if(Co){r.pt+=dt*(r.pr||1);const eo=Co.nf-1,fo=(r.pt*H.fps)%eo;j0=Math.floor(fo);j1=Math.min(j0+1,eo);ao=fo-j0;Ro=Co.R}
 const q3=P3.q3||(P3.q3=new THREE.Quaternion());
 for(let b=0;b<nb;b++){const o0=(i0*nb+b)*4,o1=(i1*nb+b)*4;q.set(R[o0]*s,R[o0+1]*s,R[o0+2]*s,R[o0+3]*s);q2.set(R[o1]*s,R[o1+1]*s,R[o1+2]*s,R[o1+3]*s);q.slerp(q2,a);
  const bn=r.bones[P3.AI[b]];if(w<1){if(Ro){const p0=(j0*nb+b)*4,p1=(j1*nb+b)*4;q2.set(Ro[p0]*s,Ro[p0+1]*s,Ro[p0+2]*s,Ro[p0+3]*s);q3.set(Ro[p1]*s,Ro[p1+1]*s,Ro[p1+2]*s,Ro[p1+3]*s);q2.slerp(q3,ao)}else q2.set(r.fq[b*4],r.fq[b*4+1],r.fq[b*4+2],r.fq[b*4+3]);q2.slerp(q,w);bn.quaternion.copy(q2)}else bn.quaternion.copy(q)}
 const hp=C.Hp,pv=r.bones[P3.FI.pelvis].position,sx=r.sex==='f'?P3.H.hipF:1;pv.set(hp[i0*3]+(hp[i1*3]-hp[i0*3])*a,hp[i0*3+1]+(hp[i1*3+1]-hp[i0*3+1])*a,hp[i0*3+2]+(hp[i1*3+2]-hp[i0*3+2])*a).multiplyScalar(sx);
 if(w<1){if(Co){const ho=Co.Hp,v=P3.hv||(P3.hv=new THREE.Vector3());v.set(ho[j0*3]+(ho[j1*3]-ho[j0*3])*ao,ho[j0*3+1]+(ho[j1*3+1]-ho[j0*3+1])*ao,ho[j0*3+2]+(ho[j1*3+2]-ho[j0*3+2])*ao).multiplyScalar(sx);pv.lerpVectors(v,pv,w)}else pv.lerpVectors(r.fh,pv,w)}
 if(r.ov&&r.c!=='die'&&r.c!=='sit'&&r.c!=='drive'&&r.c!=='sitIn'){const A=P3.H.ov[r.ov];for(const n in A)r.bones[P3.FI[n]].quaternion.fromArray(A[n])}
 if(r.old){r.bones[P3.FI.spine_02].quaternion.multiply(P3.stoop)}}
/* фаза кроку кліпу, коли ліва стопа найнижче (0…1) — щоб walk / jog / run змінювались без перескоку ніг. Рахується один раз на кліп прямою кінематикою скелета */
function p3PhL(r,c){const H=P3.H,C=H.clips[c];if(!C||C.phL!==undefined)return;const fi=P3.FI.foot_l;if(fi==null){C.phL=null;return}
 const sv=[r.c,r.t,r.rate,r.once,r.fade,r.pc,r.sm],end=C.nf-1,v=new THREE.Vector3();let mn=1e9,mf=0;r.pc=null;r.sm=0;
 for(let f=0;f<end;f++){r.c=c;r.t=f/H.fps;r.rate=1;r.once=0;r.fade=1;p3Step(r,0);r.m.updateMatrixWorld(true);r.bones[fi].getWorldPosition(v);if(v.y<mn){mn=v.y;mf=f}}
 [r.c,r.t,r.rate,r.once,r.fade,r.pc,r.sm]=sv;C.phL=mf/end;if(r.c)p3Step(r,0)}
/* герой: який рух і з яким переходом. Гістерезис між кроком і бігом, щоб на межі швидкостей кліп не мигав туди-сюди */
const P3FD={jumpS:.08,jumpL:.16,jumpE:.1,crouch:.3};function p3HeroFd(pc,c){return P3FD[c]||(pc==='jumpE'?.18:pc==='crouch'?.3:pc==='jumpL'?.12:c==='idle'?.3:pc==='idle'?.22:.32)}
/* що робить людина: сидить, лежить, йде, біжить, стоїть, говорить, б'є */
function p3Anim(g,r,dt){const u=g.userData,sp=u.sp3||0,H=P3.H,lift=u.lift3||0,hero=g===P;r.m.rotation.x=0;u.lift3=0;r.sm=hero?1:0;if(hero&&!P3.phOk){P3.phOk=1;for(const k of['walk','jog','run'])p3PhL(r,k)}
 if(u.act3){const a=u.act3;if(r.c!==a.c||a.t===0)p3Play(r,a.c,a.rate||1,a.loop?0:1,hero?p3HeroFd(r.c,a.c):0);a.t+=dt;p3Step(r,dt);if(r.done||a.t>a.d){u.act3=null;r.done=0}return}
 if(g.rotation.x<-1){r.m.rotation.x=-g.rotation.x;r.m.position.y=0;p3Play(r,'die',1,1);p3Step(r,dt);p3Lift(g,r,lift);return}
 if(u.sit){p3Play(r,u.sit3||'sit',1);p3Step(r,dt);if(!hero)p3SitAlign(g,r);return}
 if(r.sx){r.m.position.x=r.m.position.y=r.m.position.z=0;r.sx=0}
 if(u.drv){p3Play(r,'drive',1);p3Step(r,dt);return}
 let c='idle',rt=1;if(hero){/* гістерезис: рушив >0,15, став <0,08; у біг >2,6, назад у крок <2,2 */const pc=r.c,moving=sp>(pc==='walk'||pc==='jog'||pc==='run'?.08:.15);if(moving){const jogNow=pc==='jog'||pc==='run';c=sp<(jogNow?2.2:2.6)?'walk':sp<(pc==='run'?7:7.5)?'jog':'run'}}
 else if(sp>.15){c=sp<2.4?'walk':sp<7.5?'jog':'run'}else if(u.talk3)c='talk';
 if(c!=='idle'&&c!=='talk'){rt=Math.max(sp,.15)/H.clips[c].v;if(c==='walk'&&g!==P)rt*=u.cw||(u.cw=.93+Math.random()*.14)/* кожен перехожий — свій темп кроку */;if(c!=='walk')rt*=u.cad||1}
 p3Play(r,c,Math.max(.6,Math.min(1.8,rt)),0,hero?p3HeroFd(r.c,c):0);p3Step(r,dt)}
/* лежачий (користувач 20.12: «куди NPC провалився?»): поза падіння клала спину, руку й ногу на 15–35 см під бруківку, а на схилі голова йшла ще нижче.
 Піднімаємо тіло так, щоб кожна кістка з товщиною тіла навколо неї була над поверхнею саме під нею (тротуар і рельєф) */
const P3LB=[['pelvis',.14],['spine_01',.13],['spine_02',.13],['spine_03',.13],['neck_01',.07],['Head',.11],['upperarm_l',.06],['upperarm_r',.06],['lowerarm_l',.05],['lowerarm_r',.05],['hand_l',.04],['hand_r',.04],['thigh_l',.09],['thigh_r',.09],['calf_l',.06],['calf_r',.06],['foot_l',.05],['foot_r',.05],['ball_l',.03],['ball_r',.03]];P3.LB=P3LB;
/* сидить: таз — над місцем сидіння (owl 29.12: «Сидят максимально криво» — бабусі на лавці біля під'їзду й пасажир у вагоні метро).
   Кліп sit ставить таз на ~0,27 м позаду точки опори людини, тож усі, кого садили в точку сидіння, сідали в спинку чи стінку вагона.
   Тепер точка опори людини = середина сидіння, а 3D-тіло зсуваємо так, щоб таз був на 6 см ближче до спинки від неї (як у героя, pnSitFix) */
const P3SV=new THREE.Vector3();
/* u.seatY — висота верху сидіння над точкою опори (м): таз ставимо на 13 см вище (як на лавці 48 см, де кліп і так сідає правильно); без неї висоту не чіпаємо */
function p3SitAlign(g,r){const b=r.bones[P3.FI.pelvis];if(!b)return;b.getWorldPosition(P3SV);g.worldToLocal(P3SV);const k=.06/(g.scale.z||1),ex=P3SV.x,ez=P3SV.z+k,sy=g.userData.seatY,ey=sy!=null?P3SV.y-(sy+.13)/(g.scale.y||1):0;if(Math.abs(ex)+Math.abs(ez)+Math.abs(ey)<.002||Math.hypot(ex,ez,ey)>.9)return;r.m.position.x-=ex;r.m.position.z-=ez;r.m.position.y-=ey;r.sx=1}
function p3Lift(g,r,cur){if(g.parent!==scene||!HG)return;r.m.updateMatrixWorld(true);const v=P3.lv||(P3.lv=new THREE.Vector3());let need=0;for(const[k,c]of P3LB){const i=P3.FI[k];if(i==null||!r.bones[i])continue;r.bones[i].getWorldPosition(v);const n=TH(v.x,v.z)+walkH(v.x,v.z)+c-(v.y-cur);if(n>need)need=n}g.userData.lift3=Math.min(.6,need)}
function p3Show(g,r){const u=g.userData;if(u.r3===r)return;if(r.sx){r.m.position.x=r.m.position.y=r.m.position.z=0;r.sx=0}for(const c of g.children)if(!c.userData.blob)c.visible=false;g.add(r.m);u.r3=r;r.c=null;r.old=g.userData.o&&g.userData.o.age==='o'}
function p3Hide(g){const u=g.userData,r=u.r3;u.lift3=0;if(!r)return;g.remove(r.m);r.m.visible=true;for(const c of g.children)c.visible=true;u.r3=null;P3.free[r.sex][r.lod].push(r)}
/* кому дати 3D-тіло: гравцю завжди, далі найближчим до камери в межах P3.far */
function p3Tick(dt){if(!P3.ready)return;if(P.visible&&P.parent===scene&&!P.userData.r3&&!P3.pf){P3.t=0;P3.pf=1}else if(P.userData.r3)P3.pf=0;/* гравець щойно вийшов з авто — 3D-тіло одразу */P3.t-=dt;if(P3.t<=0){P3.t=.35;const cx=cam.position.x,cz=cam.position.z,L=[];
  P3.all=P3.all.filter(g=>g.parent||g===P);for(const g of P3.all){if(g.userData.st)continue;let vis=g.visible&&g.parent,o=g;while(vis&&o.parent){o=o.parent;if(!o.visible)vis=false}if(!vis||o!==scene){if(g.userData.r3)p3Hide(g);continue}
   const wp=g.parent===scene?g.position:g.getWorldPosition(P3.wv||(P3.wv=new THREE.Vector3()));/* люди в метро — діти групи станції, тож беремо світові координати */const d=g===P?-1:Math.hypot(wp.x-cx,wp.z-cz,(wp.y-cam.position.y)*.5);if(d<(g.userData.lo?(MOB?16:26):P3.far))L.push([d,g]);else if(g.userData.r3)p3Hide(g)}/* пасажири салонів далі 26 м (телефон 16) — проста фігурка */
  L.sort((a,b)=>a[0]-b[0]);const keep=new Set();for(let i=0;i<L.length&&i<P3.cap;i++)keep.add(L[i][1]);
  for(const[d,g]of L){if(!keep.has(g)){if(g.userData.r3)p3Hide(g);continue}const o=g.userData.o||{},sex=(o.sex?o.sex==='f':!!o.f)?'f':'m',lod=d<P3.near&&!g.userData.lo?0:1,r=g.userData.r3;/* lo — пасажири в салонах трамваїв і тролейбусів (07h): легкий риг без тіні, «Тормоза» */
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
