// ===== погода (owl 23.12: «Ставь погоду»): ясно, хмарно, дощ і злива (літо), снігопад і хуртовина (зима), туман (обидва сезони); мокрий асфальт і калюжі, що набираються під дощем і висихають після; усе змінюється плавно, без стрибків. Адмін: «Время и погода» → «Погода» =====
/* стан: ov — хмарність, rain/snow — сила опадів, fog — туман (0..1), wet — мокрий асфальт, pud — калюжі; поточні значення повзуть до цілей виду погоди (tau — секунди реального часу) */
const WX_KINDS=WINTER?{clear:{n:'ясно',ov:.12},cloudy:{n:'облачно',ov:.65},snow:{n:'снегопад',ov:.88,snow:.6},blizzard:{n:'метель',ov:1,snow:1,fog:.4},fog:{n:'туман',ov:.7,fog:1}}
 :{clear:{n:'ясно',ov:.05},cloudy:{n:'облачно',ov:.6},rain:{n:'дождь',ov:.9,rain:.55},shower:{n:'ливень',ov:1,rain:1,fog:.2},fog:{n:'туман',ov:.65,fog:1}};
const WX_W=WINTER?{clear:.22,cloudy:.3,snow:.3,blizzard:.06,fog:.12}:{clear:.36,cloudy:.26,rain:.2,shower:.07,fog:.11};
const WX={k:'clear',force:null,left:600,ov:0,rain:0,snow:0,fog:0,wet:0,pud:0,inited:false,rain3:null,snd:null,saveT:0,
 U:{khWet:{value:0},khPud:{value:0},khRain:{value:0},khT:{value:0},khSkyB:{value:new THREE.Color()},khSkyT:{value:new THREE.Color()},khRef:{value:1}}};
/* автотести бачать звичне місто (ясно, сухо), якщо погоду не задано явно: ?weather=rain|shower|snow|blizzard|fog|cloudy|clear */
const WX_Q=(location.search.match(/[?&]weather=(\w+)/)||[])[1];
function wxPick(){const w=WX_W;let r=Math.random(),k='clear';for(const q in w){r-=w[q];if(r<=0){k=q;break}}return k}
function wxLoad(){if(WX_Q&&WX_KINDS[WX_Q]){WX.k=WX_Q;WX.force=WX_Q;WX.left=1e9;const q=WX_KINDS[WX_Q];WX.ov=q.ov;WX.rain=q.rain||0;WX.snow=q.snow||0;WX.fog=q.fog||0;const wt=/[?&]wet=([\d.]+)/.exec(location.search);WX.wet=wt?+wt[1]:(q.rain?.9:q.snow?.35:0);WX.pud=wt?+wt[1]:(q.rain?.8:q.snow?.15:0);return}
 if(navigator.webdriver)return;/* браузерні тести — без випадкової погоди */
 try{const o=JSON.parse(localStorage.getItem('kh-wx')||'null');if(o&&WX_KINDS[o.k]&&o.s===SEASON){WX.k=o.k;WX.left=Math.max(60,o.left|0);WX.force=o.force&&WX_KINDS[o.force]?o.force:null;for(const f of['ov','rain','snow','fog','wet','pud'])WX[f]=Math.max(0,Math.min(1,+o[f]||0));return}}catch(e){}
 WX.k=wxPick();WX.left=300+Math.random()*600;const q=WX_KINDS[WX.k];WX.ov=q.ov;WX.rain=q.rain||0;WX.snow=q.snow||0;WX.fog=q.fog||0}
function wxSave(){if(navigator.webdriver&&!WX_Q)return;try{localStorage.setItem('kh-wx',JSON.stringify({s:SEASON,k:WX.k,left:WX.left|0,force:WX.force,ov:+WX.ov.toFixed(3),rain:+WX.rain.toFixed(3),snow:+WX.snow.toFixed(3),fog:+WX.fog.toFixed(3),wet:+WX.wet.toFixed(3),pud:+WX.pud.toFixed(3)}))}catch(e){}}
/* мокрі покриття: доповнення шейдера асфальту, бруківки й тротуарів — темніші, з відблиском; калюжі (шум у світових координатах, ростуть зі ступенем pud) відбивають небо, під дощем — кола від крапель. Без нових трикутників */
const WX_GLSL=`
${WINTER?'#define KH_WIN\n':''}${/[?&]nomat/.test(location.search)?'#define KH_NOMAT\n':''}uniform float khWet,khPud,khRain,khT,khRef,khPk;uniform vec3 khSkyB,khSkyT;varying vec3 vKwW;
float kwH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float kwN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kwH(i),kwH(i+vec2(1,0)),f.x),mix(kwH(i+vec2(0,1)),kwH(i+vec2(1,1)),f.x),f.y);}
float kwPudM(vec2 p){float n=kwN(p*.16)*.65+kwN(p*.47+7.3)*.35;float th=1.-khPud*khPk*.5;return smoothstep(th,th+.035,n);}
/* «живі матеріали» (owl 28.12, як у реальному Харкові): асфальт — крупне зерно щебеню (3–10 см, у світових координатах, гасне з 25 до 60 м, щоб не мерехтіло вдалині) замість гладкого «пластику»; узимку — білясті розводи солі й реагентів на дорозі, сніг у швах плитки й бруківки, плями втоптаного снігу на тротуарах. ?nomat — вимкнути для порівняння */
void kwMat(inout vec3 c,vec3 w){
#ifndef KH_NOMAT
float kd=length(cameraPosition-w),kf=1.-smoothstep(25.,60.,kd);
if(khPk>.95){c*=1.+((kwH(floor(w.xz*28.))-.5)*.26+(kwH(floor(w.xz*9.+3.))-.5)*.14)*kf;}
#ifdef KH_WIN
float sm=kwN(w.xz*.17+1.7)*.6+kwN(w.xz*.63)*.4,pn=kwN(w.xz*.9+5.)*.7+kwN(w.xz*3.1)*.3;
if(khPk>.95){c=mix(c,vec3(.27,.27,.26)*(.85+.3*kwN(w.xz*2.3)),smoothstep(.5,.8,sm)*.5*(1.-khWet*.7));}
else{float L=dot(c,vec3(.3,.59,.11)),th=khPk>.6?.075:.27,sk=1.-khWet*.5;
 c=mix(c,vec3(.72,.75,.78),smoothstep(th,th*.72,L)*smoothstep(.3,.65,pn)*.8*sk);
 c=mix(c,vec3(.5,.52,.55)*(.9+.2*pn),smoothstep(.6,.69,kwN(w.xz*(khPk>.6?.33:.21)+9.))*(khPk>.6?.24:.5)*sk);}
#endif
#endif
}
float kwRip(vec2 p){vec2 c=floor(p*1.6),f=fract(p*1.6)-.5;float h=kwH(c);float ph=fract(khT*1.3+h*7.);vec2 o=vec2(kwH(c+3.1),kwH(c+5.7))-.5;float d=length(f-o*.4);return smoothstep(.05,0.,abs(d-ph*.45))*(1.-ph);}
`;
function wxPatch(m,pk){if(!m||m.userData.khWx)return;m.userData.khWx=1;const prev=m.onBeforeCompile,pck=m.customProgramCacheKey;const Uk={value:pk};
 m.onBeforeCompile=function(sh,r){(prev||THREE.Material.prototype.onBeforeCompile).call(this,sh,r);Object.assign(sh.uniforms,WX.U);sh.uniforms.khPk=Uk;if(/vKwW/.test(sh.vertexShader))return;/* уже доповнено (матеріал-копія з тим самим onBeforeCompile) */
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vKwW;').replace('#include <project_vertex>','#include <project_vertex>\nvKwW=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+WX_GLSL)
   .replace('#include <map_fragment>','#include <map_fragment>\nkwMat(diffuseColor.rgb,vKwW);float khPd=khPud>.001?kwPudM(vKwW.xz):0.;float khWt=khWet;diffuseColor.rgb*=mix(1.,.58,khWt)*mix(1.,.42,khPd);')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,geometryNormal,khPd*.92));')
   .replace('#include <lights_phong_fragment>','#include <lights_phong_fragment>\nmaterial.specularShininess=mix(material.specularShininess,140.,max(khWt*.6,khPd));material.specularColor=mix(material.specularColor,vec3(.5),max(khWt*.45,khPd*.9));')
   .replace('#include <envmap_fragment>','#include <envmap_fragment>\n{vec3 khV=normalize(cameraPosition-vKwW);float khF=.04+.96*pow(1.-clamp(khV.y,0.,1.),5.);vec3 khS=mix(khSkyB,khSkyT,clamp(khV.y*1.4,0.,1.));float khK=(khPd*(.16+.5*khF)+khWt*.14*khF)*khRef;outgoingLight=mix(outgoingLight,khS*.72,clamp(khK,0.,.62));if(khRain>.01&&khPd>.01)outgoingLight+=khS*kwRip(vKwW.xz)*khRain*khPd*.35;}')};
 m.customProgramCacheKey=function(){return(pck?pck.call(this):'')+'|khWx'};m.needsUpdate=true}
function wxInit(){WX.inited=true;wxLoad();
 /* покриття: ті самі матеріали, що й у пошуку висоти під ногами (04-build, SFM), і все з асфальтом asphT */
 const L=[[typeof M_road!=='undefined'&&M_road,1],[typeof M_roadNM!=='undefined'&&M_roadNM,1],[typeof M_cwA!=='undefined'&&M_cwA,1],[typeof M_settR!=='undefined'&&M_settR,.7],[typeof M_sett!=='undefined'&&M_sett,.7],[typeof M_cwS!=='undefined'&&M_cwS,.7],[typeof M_walk!=='undefined'&&M_walk,.45]];
 if(typeof RDM!=='undefined')for(const m of RDM.values())L.push([m,1]);/* круглі латки асфальту (02-roads, roadDiscMat) */
 for(const[m,k]of L)if(m&&!m.transparent)wxPatch(m,k);
 scene.traverse(o=>{if(o.isMesh&&o.userData.dr&&o.material&&!Array.isArray(o.material)&&o.material.map===asphT&&!o.material.transparent)wxPatch(o.material,1)});
 /* сніжинки — м'які круглі (без текстури точки малюються квадратиками, у метель їх видно) */
 if(typeof snow!=='undefined'&&!snow.material.map){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.45,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);snow.material.map=new THREE.CanvasTexture(c);snow.material.depthWrite=false;snow.material.needsUpdate=true;/* ті самі 2200 сніжинок у квадраті 80×80 м замість 160×160 — учетверо густіше там, де їх видно */const a=snowGeo.attributes.position.array;for(let i=0;i<a.length;i+=3){a[i]*=.5;a[i+2]*=.5}snowGeo.attributes.position.needsUpdate=true}
 /* дощ: відрізки-струмені навколо камери (лінії — не трикутники) */
 const N=MOB?900:1800,a=new Float32Array(N*6);for(let i=0;i<N;i++){const x=Math.random()*70-35,y=Math.random()*30,z=Math.random()*70-35;a.set([x,y,z,x,y+.6,z],i*6)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setDrawRange(0,0);
 const ln=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xb9c6d2,transparent:true,opacity:.38,depthWrite:false}));ln.frustumCulled=false;ln.visible=false;ln.renderOrder=3;scene.add(ln);WX.rain3={ln,g,a,N}}
/* звук дощу: білий шум через смугу ~1,3 кГц і верхній шум крапель; гучність — від сили дощу, під дахом і в метро тихо */
function wxSound(k){if(!window.SND||!SND.M||!SND.WH||typeof AC==='undefined'||!AC)return;if(!WX.snd){try{const s=AC.createBufferSource();s.buffer=SND.WH;s.loop=true;s.start();const f=SND.bp(1300,.5),f2=SND.lp(5200),g=SND.gn(0);s.connect(f);f.connect(f2);f2.connect(g);g.connect(SND.M);WX.snd={g}}catch(e){WX.snd={g:null}}}
 if(WX.snd.g)WX.snd.g.gain.setTargetAtTime(k,AC.currentTime,.6)}
function wxTick(dt){if(!WX.inited)wxInit();dt=Math.min(dt,.25);
 if(!WX.force){WX.left-=dt;if(WX.left<=0){let k=wxPick();if(k===WX.k)k=wxPick();WX.k=k;WX.left=360+Math.random()*720}}
 const q=WX_KINDS[WX.k]||WX_KINDS.clear,ap=(v,t,tau)=>v+(t-v)*(1-Math.exp(-dt/tau));
 WX.ov=ap(WX.ov,q.ov,70);WX.rain=ap(WX.rain,q.rain||0,(q.rain||0)>WX.rain?45:30);WX.snow=ap(WX.snow,q.snow||0,50);WX.fog=ap(WX.fog,q.fog||0,90);
 /* мокрий асфальт: намокає за ~хвилину дощу, сохне хвилин десять (на сонці швидше); калюжі набираються повільніше й висихають довше. Узимку від снігу — лише сльота */
 const day=LC.day||0,dry=(1/600)*(.35+.65*day*(1-WX.ov*.6));
 if(WINTER){const tw=Math.min(.45,WX.snow*.5);WX.wet=WX.wet<tw?Math.min(tw,WX.wet+dt*WX.snow/90):Math.max(0,WX.wet-dt*dry*.7);WX.pud=Math.max(0,Math.min(.22,WX.pud+(WX.snow>.3?dt/400:-dt*dry*.5)))}
 else{WX.wet=Math.max(0,Math.min(1,WX.wet+(WX.rain>.05?dt*WX.rain/40:-dt*dry)));WX.pud=Math.max(0,Math.min(1,WX.pud+(WX.rain>.05&&WX.wet>.5?dt*WX.rain/140:-dt*dry*.45)))}
 const U=WX.U;U.khWet.value=WX.wet;U.khPud.value=WX.pud;U.khRain.value=WX.rain;U.khT.value=(performance.now()/1000)%1000;
 const inside=(typeof APT!=='undefined'&&APT.on)||(typeof MET!=='undefined'&&MET.on)||(typeof spCamIn==='function'&&spCamIn());
 /* снігопад — наявні сніжинки (08): скільки їх видно і як несе вітром — від сили снігу */
 if(typeof snowGeo!=='undefined'){const n=Math.ceil(SN*Math.min(1,WX.snow*1.15));snowGeo.setDrawRange(0,n);snow.material.opacity=.85*Math.min(1,.35+WX.snow);snow.material.size=.26*(1+Math.max(0,WX.snow-.5)*.9);if(snow.visible&&WX.snow>.5){const a=snowGeo.attributes.position.array,w=dt*(WX.snow-.5)*9;for(let i=0;i<n*3;i+=3){a[i]+=w;a[i+2]+=w*.4;if(a[i]>40)a[i]-=80;if(a[i+2]>40)a[i+2]-=80}}}
 const R3=WX.rain3,rn=inside||ADM.noSnow?0:WX.rain;R3.ln.visible=rn>.02;
 if(R3.ln.visible){const n=Math.ceil(R3.N*Math.min(1,rn*1.1)),a=R3.a,vy=13+rn*5,wx=1.6*rn,wz=.7*rn,L=.045;R3.g.setDrawRange(0,n*2);R3.ln.material.opacity=.22+.22*rn;R3.ln.position.set(cam.position.x,cam.position.y-12,cam.position.z);
  for(let i=0;i<n;i++){const o=i*6;let y=a[o+1]-vy*dt,x=a[o]+wx*dt,z=a[o+2]+wz*dt;if(y<0){y+=30;x=Math.random()*70-35;z=Math.random()*70-35}if(x>35)x-=70;if(z>35)z-=70;a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=x-wx*L;a[o+4]=y+vy*L;a[o+5]=z-wz*L}R3.g.attributes.position.needsUpdate=true}
 wxSound(inside?rn*.0:rn*.11);
 WX.saveT+=dt;if(WX.saveT>10){WX.saveT=0;wxSave()}}
/* світло й небо під погоду: викликається наприкінці applyLighting (09) — після звичайного розрахунку, тому множники не накопичуються */
const WX_GR=new THREE.Color(),WX_C=new THREE.Color();
function wxLight(day){if(!WX.inited)return;const ov=WX.ov,fg=WX.fog,pr=Math.max(WX.rain,WX.snow),inside=(typeof APT!=='undefined'&&APT.on)||(typeof MET!=='undefined'&&MET.on);
 /* небо сіріє з хмарністю, сонце слабне, тіні м'якшають (менше прямого, більше розсіяного) */
 WX_GR.set(WINTER?0x9ba3ad:0x8e979f);skyU.top.value.lerp(WX_GR,ov*.72*day+ov*.3*(1-day)*.5);WX_C.set(WINTER?0xbcc3ca:0xa9b0b6).multiplyScalar(.3+.7*day);skyU.bot.value.lerp(WX_C,ov*.6+fg*.3);
 skyU.cov.value=skyU.cov.value+(.92-skyU.cov.value)*ov;sun.intensity*=1-.8*ov;hemi.intensity*=1+.45*ov*day;
 if(!inside){const f=scene.fog;f.color.copy(skyU.bot.value).convertSRGBToLinear();const k=1-.5*pr-.15*ov*pr;f.far=Math.max(70,f.far*(k*(1-fg)+fg*.18));f.near=f.near*(1-.85*Math.max(fg,pr*.5))}
 WX.U.khSkyB.value.copy(skyU.bot.value).convertSRGBToLinear().multiplyScalar(.85);WX.U.khSkyT.value.copy(skyU.top.value).convertSRGBToLinear().multiplyScalar(.9)}
/* для автотестів і адмінки */
window.__wx={dbg:()=>({WX,R,scene,cam,snow,snowGeo,sun,M:[M_road,M_walk,M_sett]}),state:()=>({k:WX.k,force:WX.force,ov:WX.ov,rain:WX.rain,snow:WX.snow,fog:WX.fog,wet:WX.wet,pud:WX.pud}),set:k=>{if(k==='auto'){WX.force=null;WX.left=Math.min(WX.left,120);return}if(WX_KINDS[k]){WX.force=k;WX.k=k}},now:()=>{const q=WX_KINDS[WX.k];WX.ov=q.ov;WX.rain=q.rain||0;WX.snow=q.snow||0;WX.fog=q.fog||0},wet:(w,p)=>{WX.wet=w;WX.pud=p==null?w:p},kinds:WX_KINDS};
function admWeather(){const cur=WX_KINDS[WX.k].n;const it=Object.keys(WX_KINDS).map(k=>[(WX.force===k?'● ':'')+WX_KINDS[k].n[0].toUpperCase()+WX_KINDS[k].n.slice(1),()=>{__wx.set(k);admWeather()}]);
 it.unshift([(WX.force?'':'● ')+'Сама меняется (как в жизни)',()=>{__wx.set('auto');admWeather()}]);
 it.push(['Сразу, без перехода',()=>{__wx.now();admWeather()}],[WINTER?'Мокрая слякоть':'Мокрый асфальт и лужи',()=>{__wx.wet(WINTER?.45:1,WINTER?.22:1);admWeather()}],['Сухой асфальт',()=>{__wx.wet(0,0);admWeather()}],['Назад',admTime]);
 openMenu('ПОГОДА',`Сейчас: ${cur}${WX.force?' (выбрана)':''}. Асфальт: ${WX.wet<.1?'сухой':WX.wet<.6?'влажный':'мокрый'}${WX.pud>.15?', лужи':''}. Переход плавный, ~1–2 минуты.`,it)}
