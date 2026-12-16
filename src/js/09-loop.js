
const QUAL={lv:'auto',cur:'high',t0:0,n:0,done:false};try{QUAL.lv=localStorage.getItem('kh-q')||'auto'}catch(e){}if(LITE)QUAL.cur='low';
function qualApply(c){if(LITE||c===QUAL.cur)return;QUAL.cur=c;QUAL.tc=performance.now();const hi=c==='high',lo=c==='low';window.__noPost=hi?0:1;R.setPixelRatio(Math.min(devicePixelRatio,hi?(MOB?1.25:1.5):lo?.8:1));resize();if(sun.castShadow===lo){sun.castShadow=!lo;if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}const ms=hi&&!MOB?2048:1024;if(sun.shadow.mapSize.x!==ms){sun.shadow.mapSize.set(ms,ms);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}const cf=lo?500:900;if(cam.far!==cf){cam.far=cf;cam.updateProjectionMatrix()}}
function setQual(lv,fromMenu){QUAL.lv=lv;try{localStorage.setItem('kh-q',lv)}catch(e){}
 if(LITE&&lv!=='low'){/* спрощений рушій увімкнувся після збою відеокарти — повна графіка лише після перезапуску, сам не перезапускаємо */try{localStorage.setItem('kh-lite','0')}catch(e){}if(fromMenu){openMenu('ГРАФИКА','Упрощённый режим включился после сбоя видеокарты. Полная графика заработает после перезапуска. Прогресс сохранится.',[['Перезапустить сейчас',()=>{save();location.reload()}],['Позже',()=>pause()]]);return}}
 if(lv==='auto'){QUAL.t0=0;QUAL.w=0;qualApply('high')}else qualApply(lv);if(fromMenu)pause()}
window.__q={get Q(){return QUAL},set:(l)=>setQual(l)};function qualTick(now){if(QUAL.lv!=='auto'||LITE||!running)return;if($('menu').classList.contains('on')||document.hidden){QUAL.t0=0;return}if(!QUAL.w)QUAL.w=now+10000;if(now<QUAL.w)return;/* перші 10 с — завантаження кварталів, не міряємо */if(!QUAL.t0){QUAL.t0=now;QUAL.n=0;return}QUAL.n++;const dt=now-QUAL.t0;if(dt<5000)return;const fps=QUAL.n*1000/dt;QUAL.t0=0;
 /* авто: якість міняється на льоту в обидва боки, без перезапуску сторінки */const O=['low','mid','high'],i=O.indexOf(QUAL.cur),since=now-(QUAL.tc||0);if(since<4000)return;
 if(i>0&&fps<(i===2?28:22)){QUAL.bad=QUAL.bad||{};QUAL.bad[O[i]]=now;qualApply(O[i-1]);sub('Графика: '+({mid:'среднее',low:'низкое'})[O[i-1]]+' качество — для плавности');return}
 if(i<2&&fps>52&&since>15000&&now-((QUAL.bad||{})[O[i+1]]||-1e9)>90000){qualApply(O[i+1]);sub('Графика: '+({mid:'среднее',high:'высокое'})[O[i+1]]+' качество');}}
let UPB=null;function loop(now){requestAnimationFrame(loop);qualTick(now);tbSync();tileTick();if(UPB){for(const o of UPB)o.frustumCulled=true;UPB=null}if(window.__UPQ&&window.__UPQ.length){UPB=window.__UPQ.splice(0,2000);for(const o of UPB)o.frustumCulled=false}const dt=Math.min(.05,(now-last)/1000);last=now;if(running&&!$('menu').classList.contains('on')&&!mapOpen())step(dt,now);if(window.__fc){const f=__fc;cam.position.set(f[0],f[1],f[2]);cam.lookAt(f[3],f[4],f[5]);sky.position.copy(cam.position);sun.position.set(f[3]+SUNDIR.x*300,f[4]+SUNDIR.y*300,f[5]+SUNDIR.z*300);sun.target.position.set(f[3],0,f[5])}if(CHUNKS.length)cullChunks();draw()}
// ===== солнце Харькова: высота и азимут по дате и времени игры (49,99° с. ш., 36,23° в. д., Киевское время с переходом на летнее) =====
const SUNDIR=new THREE.Vector3(.4,.6,.3);const LC={day:1,warm:0,on:0};
function sunPos(){const now=new Date();const Y=now.getFullYear(),dt=new Date(Y,MONTH-1,DAYNUM+S.day-1);const N=Math.round((dt-new Date(Y,0,0))/864e5);
 // летнее время: с последнего воскресенья марта до последнего воскресенья октября
 const lastSun=m=>{const d=new Date(Y,m+1,0);return d.getDate()-d.getDay()};const dst=(dt>=new Date(Y,2,lastSun(2))&&dt<new Date(Y,9,lastSun(9)));const tz=dst?3:2;
 const g=2*Math.PI/365*(N-1+(S.t/60-12)/24);const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
 const dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
 const lat=49.9935*Math.PI/180,lon=36.2304;const tst=S.t+eq+4*lon-60*tz;const ha=(tst/4-180)*Math.PI/180;
 const se=Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(ha);const el=Math.asin(Math.max(-1,Math.min(1,se)));
 const az=Math.atan2(Math.sin(ha),Math.cos(ha)*Math.sin(lat)-Math.tan(dec)*Math.cos(lat))+Math.PI;// от севера по часовой
 return{el:el*180/Math.PI,az}}
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const C_=hex=>new THREE.Color(hex);const SKY={dayT:C_(WINTER?0x6d8fbb:0x3f78c0),dayB:C_(WINTER?0xd3dbe3:0xbcd4ea),goldB:C_(WINTER?0xe3b892:0xf0a868),goldT:C_(0x5a78a6),duskB:C_(0x6c6684),duskT:C_(0x1f2c4a),nightB:C_(0x1c2d42),nightT:C_(0x0b1628)};
const SUNC={hi:C_(0xfff2df),lo:C_(0xffa860),moon:C_(0x9fb4d8)};const tB=new THREE.Color(),tT=new THREE.Color();
function applyLighting(){const{el,az}=sunPos();const day=ss(-6,6,el),gold=el>-4?1-ss(1,16,el):0,dusk=1-ss(-6,0,el);
 // небо: ночь → сумерки → золотой час → день
 tB.copy(SKY.nightB).lerp(SKY.duskB,ss(-12,-5,el)).lerp(SKY.goldB,ss(-5,1,el)).lerp(SKY.dayB,ss(4,16,el));
 tT.copy(SKY.nightT).lerp(SKY.duskT,ss(-12,-5,el)).lerp(SKY.goldT,ss(-4,2,el)).lerp(SKY.dayT,ss(4,18,el));
 if(WINTER){tB.lerp(C_(0xc7cfd8),.25*day)}// зимняя дымка — холодная, не «молоко»
 if(ALERT&&ALERT.on){tB.lerp(C_(0x8a8fa3),.18);tT.lerp(C_(0x2c3247),.15)}
 if(!LITE&&!(ALERT&&ALERT.on)){tT.lerp(C_(0x2a64b8),.5*day);tB.lerp(C_(0xb4cbe4),.35*day)}/* ясне глибоке небо, як на референсах */skyU.bot.value.copy(tB);skyU.top.value.copy(tT);skyU.sunD.value.copy(SUNDIR);skyU.sunC.value.copy(sun.color);skyU.cDay.value=Math.max(.15,day);skyU.cT.value=performance.now()/1000;skyU.cov.value=WINTER?.44:.38;scene.fog.color.copy(tB).convertSRGBToLinear();{/* повітряна перспектива: взимку й у снігопад серпанок ближче, влітку — далі; уночі — ближче */const hz=(WINTER?.82:1);scene.fog.far=(LITE?380:QUAL.cur==='low'?480:820)*(.72+.28*day)*(LITE?1:hz+.06);/* далеко видно: за межею детальних кварталів — дальній план (tileLod) */scene.fog.near=(LITE?110:LITE?110:140)*(.6+.4*day)*hz}
 // солнце (ночью — луна: холодный слабый свет сверху)
 const e=Math.max(el,0)*Math.PI/180;if(el>-1){SUNDIR.set(Math.cos(e)*Math.sin(az),Math.max(.05,Math.sin(e)),-Math.cos(e)*Math.cos(az)).normalize();sun.color.copy(SUNC.lo).lerp(SUNC.hi,ss(3,22,el));sun.intensity=ss(-1,4,el)*(.3+.85*ss(0,22,el))*(WINTER?.92:1)*(LITE?1:MOB?1.3:1.45)}
 else{SUNDIR.set(-Math.sin(az)*.5,.8,Math.cos(az)*.5).normalize();sun.color.copy(SUNC.moon);sun.intensity=.16*ss(-1,-8,el)}
 hemi.intensity=.2+(LITE?.6:MOB?.5:.42)*day;/* ПК: менше розсіяного — чіткіша світлотінь на гранях */hemi.color.copy(C_(0x8fa2c4)).lerp(C_(0xe4ecf5),day);hemi.groundColor.copy(C_(0x2a2f38)).lerp(C_(0x7a838c),day);
 R.toneMappingExposure=1.06+.22*(1-day)+.05*gold;
 // свет в окнах, вывесках, фонарях — плавно с сумерками
 const on=1-ss(-3,5,el);LC.day=day;LC.on=on;LC.warm=gold;
 FMATS.forEach(m=>m.emissiveIntensity=.85*on);SIGNS.forEach(m=>m.emissiveIntensity=.05+.6*on);HLM.emissiveIntensity=.1+1.3*on;TLM.emissiveIntensity=.2+.8*on;if(window.iHead)iHead.material.emissiveIntensity=1.2*on}
// ===== окружение для бликов: маленькая сцена «небо + земля» → PMREM (только полная графика) =====
let ENV=null;function updateEnv(force){if(LITE||!THREE.PMREMGenerator)return;const k=Math.round(LC.day*12)+'_'+Math.round(LC.warm*6)+'_'+(ALERT&&ALERT.on?1:0);if(!force&&ENV&&ENV.k===k)return;
 if(!ENV){const es=new THREE.Scene();const g=new THREE.SphereGeometry(50,32,16);const col=new Float32Array(g.attributes.position.count*3);g.setAttribute('color',new THREE.BufferAttribute(col,3));
  es.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));ENV={es,g,pm:new THREE.PMREMGenerator(R),rt:null}}
 const P_=ENV.g.attributes.position,C=ENV.g.attributes.color,top=skyU.top.value.clone().convertSRGBToLinear(),bot=skyU.bot.value.clone().convertSRGBToLinear(),gr=new THREE.Color(WINTER?0xb9c2cc:0x6e6a60).convertSRGBToLinear().multiplyScalar(.25+.75*LC.day),t=new THREE.Color();
 for(let i=0;i<P_.count;i++){const y=P_.getY(i)/50;if(y>=0)t.copy(bot).lerp(top,Math.min(1,y*1.8));else t.copy(bot).lerp(gr,Math.min(1,-y*4));C.setXYZ(i,t.r,t.g,t.b)}C.needsUpdate=true;
 const rt=ENV.pm.fromScene(ENV.es,0);if(ENV.rt)ENV.rt.dispose();ENV.rt=rt;ENV.k=k;scene.environment=rt.texture}
const TIME_SCALE=.1;
function step(dt,now){
 // игровые часы: 1 игровая минута = 10 с реального времени (сутки — 4 ч): задания «N минут» проходятся с реальной скоростью ходьбы и бега
 if(!ADM.freeze)S.t+=dt*TIME_SCALE;if(S.t>=1440){S.t-=1440;S.day++}S.fo=Math.max(0,S.fo-dt*.03);S.en=Math.max(0,S.en-dt*.015);
 applyLighting();updateEnv();
 sigTick(now/1000);
 let fwd=Math.max(-1,Math.min(1,(K.KeyW||K.ArrowUp||K.PedG?1:0)-(K.KeyS||K.ArrowDown||K.PedB?1:0)-(inCar&&(K.PedG||K.PedB||TOUCHDEV)?0:joy.y))),_brk=(inCar?(inCar.brk=!!(K.Space||(inCar.vx>.4&&((K.KeyS||K.ArrowDown||K.PedB)||joy.y>.3)))):0),str=Math.max(-1,Math.min(1,(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+(inCar?Math.sign(joy.x)*Math.max(0,(Math.abs(joy.x)-.08)/.92)**1.6:joy.x)));/* у машині джойстик: мертва зона й м'яка крива — малий відхил = легке підрулювання */
 if(inCar){const c=inCar;if(!c.taxi){carPhys(c,fwd,str,dt);moveCar(c,dt)}P.position.copy(c.g.position);
  let da=(c.g.rotation.y+Math.PI)-camYaw;da=Math.atan2(Math.sin(da),Math.cos(da));if(!drag&&!document.pointerLockElement)camYaw+=da*Math.min(1,dt*2.2)}
 else{{const el=$('spd');if(el&&el.style.display!=='none')el.style.display='none'}const run=K.ShiftLeft||K.ShiftRight||Math.hypot(joy.x,joy.y)>.9;const u=P.userData;u.v=u.v||0;let pv=0;if(u.sit){if(Math.hypot(fwd,str)>.1)standUp();else{fwd=str=0;sitPose(true);S.en=Math.min(100,S.en+dt*.35)}}if(P.userData.knock>0){P.userData.knock-=dt;P.rotation.x=-1.35;fwd=str=0}else P.rotation.x=0;
  const m=Math.hypot(fwd,str);
  // пешком: шаг ~1,55 м/с (5,5 км/ч), бег ~5,6 м/с (20 км/ч); разгон и остановка не мгновенные; в горку медленнее
  const vt=m>.1?(run?5.6:1.55)*Math.min(1,m):0;u.v+=Math.max(-9*dt,Math.min((run?5:3.5)*dt,vt-u.v));
  if(m>.1)u.dir=camYaw+Math.PI+Math.atan2(-str,fwd);
  if(u.v>.02&&u.dir!=null){const a=u.dir;const gr=(TH(P.position.x+Math.sin(a),P.position.z+Math.cos(a))-TH(P.position.x,P.position.z));const v=u.v*Math.max(.55,Math.min(1.12,1-gr*2.2));
   const nx=P.position.x+Math.sin(a)*v*dt,nz=P.position.z+Math.cos(a)*v*dt;const stuck=blocked(P.position.x,P.position.z,.3);/* якщо гравець уже всередині перешкоди — дозволяємо вийти */const nikB=(x,z)=>NIK.lv&&NIK.poly&&(!pip(x,z,NIK.inner)||(NIK.lv>0&&NIK.rims[NIK.lv]&&pip(x,z,NIK.rims[NIK.lv]))||(NIK.lv<-1&&NIK.cols&&NIK.cols.some(q=>Math.abs(q[0]-x)<.6&&Math.abs(q[1]-z)<.6)));/* на поверхах ТРЦ: не виходимо крізь стіни і не падаємо в атріум */if(stuck||(!blocked(nx,P.position.z,.35)&&!nikB(nx,P.position.z)))P.position.x=nx;if(stuck||(!blocked(P.position.x,nz,.35)&&!nikB(P.position.x,nz)))P.position.z=nz;let da=a-P.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));P.rotation.y+=da*Math.min(1,dt*10);pv=v}if(!u.sit)animWalk(P,pv,dt)}
 const tp=inCar?inCar.g.position:P.position;
 if((cullT+=dt)>.4){cullT=0;for(const p of PEDS)p.g.visible=Math.abs(p.g.position.x-tp.x)<150&&Math.abs(p.g.position.z-tp.z)<150;for(const c of CARS)if(!c.cop&&c!==inCar)c.g.visible=Math.abs(c.g.position.x-tp.x)<330&&Math.abs(c.g.position.z-tp.z)<330}
 for(const c of CARS)if(c.ai&&c!==inCar)aiCar(c,dt);for(const c of TRAMS)tramTick(c,dt);
 for(const p of PEDS){if(p.free){if(p.down>0){p.down-=dt;p.g.rotation.x=-1.4}else p.g.rotation.x=0;continue}if(p.g.visible)pedTick(p,dt);else{p.s+=p.sp*dt;if(p.s>=p.L)pedTick(p,dt)}}
 pedSeparate(dt);
 if(!inCar){let gy=TH(P.position.x,P.position.z)+(groundH(P.position.x,P.position.z)||walkH(P.position.x,P.position.z));if(APT.on)gy=APT.y;else if(NIK.poly&&NIK.lv&&pip(P.position.x,P.position.z,NIK.poly))gy=NIK.LY[NIK.lv+3];else if(NIK.lv&&NIK.poly&&!pip(P.position.x,P.position.z,NIK.poly))NIK.lv=0;P.position.y=Math.abs(gy-P.position.y)>3?gy:P.position.y+(gy-P.position.y)*Math.min(1,dt*14)}
 if(HG){for(const c of CARS){const g=c.g;if(!g.visible&&!c.ai)continue;const y=g.rotation.y,fx=Math.sin(y),fz=Math.cos(y),h=(c.L||4)/2;const hf=TH(g.position.x+fx*h,g.position.z+fz*h),hb=TH(g.position.x-fx*h,g.position.z-fz*h);g.position.y=(hf+hb)/2;g.rotation.order='YXZ';g.rotation.x=-Math.atan2(hf-hb,h*2)+(c.pitchD||0);g.rotation.z=c.roll||0}
  for(const p of PEDS)if(p.g.visible)p.g.position.y=TH(p.g.position.x,p.g.position.z)+walkH(p.g.position.x,p.g.position.z);if(!inCar&&P.visible===false){} }
 admHud(dt);alertTick();kwTick(dt);taxiTick(dt);tdTick(dt);lifeTick(dt);try{sndTick(dt)}catch(e){}crowdTick(dt);FLAGS.forEach((f,i)=>f.rotation.z=Math.sin(now/600+i)*.08);
 policeTick(dt);missionTick(dt);if(S.wp&&!S.wp.td&&!S.wp.tt&&Math.hypot(S.wp.x-tp.x,S.wp.z-tp.z)<10){big('НА МЕСТЕ','#c13cff');setWp(null)}
 /* відчуття швидкості: у машині на швидкості камера трохи відходить, кут огляду ширшає (до +12%) */const spd=inCar?Math.abs(inCar.vx!=null?inCar.vx:inCar.sp):0,sk=Math.min(1,spd/28);step.fk=(step.fk||0)+(sk-(step.fk||0))*Math.min(1,dt*2.5);
 const dist=(inCar?(inCar.L>6?18:11)*(1+.18*step.fk):6)*(cam.aspect<1?1.25:1);if(!APT.on&&!ADM.free){const f=BASEFOV*(1+.12*step.fk);if(Math.abs(cam.fov-f)>.05){cam.fov=f;cam.updateProjectionMatrix()}}let cx=tp.x+Math.sin(camYaw)*Math.cos(camPitch)*dist,cz=tp.z+Math.cos(camYaw)*Math.cos(camPitch)*dist,cy=tp.y+1.7+Math.sin(camPitch)*dist;
 for(let k=1;k<=8;k++){const f=k/8;const o=blocked(tp.x+(cx-tp.x)*f,tp.z+(cz-tp.z)*f,.2);if(o&&o!==true&&!o.tree&&(o.base||0)+o.h>cy-1){const ff=Math.max(.45,(k-1)/8+.02);cx=tp.x+(cx-tp.x)*ff;cz=tp.z+(cz-tp.z)*ff;cy=tp.y+1.7+(cy-tp.y-1.7)*ff+(1-ff)*2.6;/* біля стіни камера не впирається в потилицю — трохи піднімається */break}}
 if(admFreeTick(dt)){}else if(APT.on&&!inCar){/* у квартирі — вигляд від першої особи (кімнати тісні для камери з-за спини) */P.visible=false;{/* ширший кут огляду в квартирі: на вертикальному екрані телефону інакше видно лише смужку кімнати */const f=Math.max(70,Math.min(100,2*Math.atan(Math.tan(.8)/cam.aspect)*57.3));if(Math.abs(cam.fov-f)>.1){cam.fov=f;cam.updateProjectionMatrix()}}cx=tp.x+Math.sin(camYaw)*.15;cz=tp.z+Math.cos(camYaw)*.15;cy=tp.y+1.62;cam.position.set(cx,cy,cz);cam.lookAt(tp.x-Math.sin(camYaw)*3,tp.y+1.62-Math.sin(camPitch)*2.2,tp.z-Math.cos(camYaw)*3)}else{
 if(CAMSH>0){/* поштовх камери при ударі */CAMSH=Math.max(0,CAMSH-dt*2.5);cx+=(Math.random()-.5)*CAMSH;cy+=(Math.random()-.5)*CAMSH*.6;cz+=(Math.random()-.5)*CAMSH}cam.position.set(cx,Math.max(TH(cx,cz)+.6,cy),cz);cam.lookAt(tp.x,tp.y+1.6,tp.z)}sky.position.copy(cam.position);sun.position.set(tp.x+SUNDIR.x*300,tp.y+SUNDIR.y*300,tp.z+SUNDIR.z*300);sun.target.position.set(tp.x,0,tp.z);
 snow.position.set(tp.x,tp.y,tp.z);snow.visible=WINTER&&!APT.on&&!ADM.noSnow&&!(NIK.poly&&pip(cam.position.x,cam.position.z,NIK.poly)&&cam.position.y<(NIK.yG||0)+(NIK.H||17)+1);if(snow.visible){const a=snowGeo.attributes.position.array;for(let i=0;i<a.length;i+=3){a[i+1]-=dt*3;if(a[i+1]<0)a[i+1]=50}snowGeo.attributes.position.needsUpdate=true}
 const z=!inCar&&nearest(Z,3.2,q=>q);let zt='';if(z)zt=`<b>${esc(z.name)}</b><br>E — ${z.metro?'спуститься в метро':z.door?'позвонить в домофон':'выбрать'}`;else if(!inCar){const c=nearest(CARS,4,c=>c.g.position);if(c&&c.kind!=='police'&&c.kind!=='tram')zt=`<b>${c.name}</b><br>F — ${c.ai?'угнать':'сесть'}`;else{const q=nearest(PARKED,3.6,q=>({x:q[0],z:q[1]}));if(q)zt=`<b>${q[4]}</b> (припаркован)<br>F — вскрыть и угнать`}}
 if(!zt&&!inCar&&!P.userData.sit&&BENCHES.length&&nearBench(1.6))zt='<b>Лавочка</b><br>E — сесть';if(!zt&&TAXI&&!inCar&&TAXI.phase==='wait'&&Math.hypot(TAXI.c.g.position.x-P.position.x,TAXI.c.g.position.z-P.position.z)<7)zt='<b>Ваше такси</b><br>E — сесть';if(zt!==step.zt){step.zt=zt;$('zone').style.display=zt?'block':'none';if(zt)$('zone').innerHTML=zt}
 if((streetT+=dt)>.5){streetT=0;curStreet=streetAt(tp.x,tp.z)}
 const hh=Math.floor(S.t/60),mm=Math.floor(S.t%60);$('clk').textContent=`${DAYNUM+S.day-1} ${MONTHS[MONTH-1]} · ${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;$('money').textContent='₴'+Math.floor(S.money);if(step.sw!==S.wanted){step.sw=S.wanted;$('stars').innerHTML='<b>'+'★'.repeat(S.wanted)+'</b>'+'★'.repeat(5-S.wanted)}$('bfo').style.width=S.fo+'%';$('ben').style.width=S.en+'%';
 navTick(dt);carLightsTick(dt);skidTick(dt);knockTick(dt);eggTick(dt,now);ttTick(dt);$('where').textContent=(inCar?inCar.name+' · ':'')+(curStreet||'Харьков')+(S.mission?` · Доставка: ${S.mission.n} (${Math.ceil(S.mission.t)} с)`:'')+(S.wp?` · ${S.wp.n}: ${NAV.hint||Math.round(Math.hypot(S.wp.x-tp.x,S.wp.z-tp.z))+' м'}`:S.mission&&NAV.hint?' · '+NAV.hint:'')+tdInfo()+eggHud()+ttHud();
 if(subT>0){subT-=dt;if(subT<=0)$('sub').style.opacity=0}if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').style.display='none'}if((saveT+=dt)>10){saveT=0;save()}drawMini(tp)}

// ================= СТАРТ =================
function freeSpot(x,z){for(let r=0;r<80;r+=2)for(let k=0;k<Math.max(1,r*2);k++){const a=k/Math.max(1,r*2)*Math.PI*2,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(!blocked(px,pz,.6)&&roadDist(px,pz)>1.5)return[px,pz,a]}return[x,z,0]}
/* 11 знакових місць для старту; координати — з OSM (D.lm, D.areas, D.lake, D.zoo, станції метро) */
const SPOTS=[['derzh','Площадь Свободы и Госпром','метро «Держпром», самая большая площадь центра'],['nik','Никольский и майдан Конституции','фонтан у входа в ТРЦ, Палац праці, міськрада'],['opera','ХНАТОБ','Оперный театр, фонтаны, Сумская'],['dzerk','«Дзеркальний струмінь»','фонтан-ротонда на Сумской'],['shev','Памятник Шевченко','вход в сад Шевченко с Сумской'],['cascade','Каскад и озеро в саду Шевченко','лестница-каскад, озеро, мост'],['univ','Метро «Університет»','площадь Свободы, Каразинский университет'],['burs','Бурсацкий спуск','бурса, брусчатка, вид на Подол'],['book','Книжный рынок','«Райський куточок», ряды под навесом'],['zoo','Зоопарк','вход с аркой и белыми медведями'],['ukr','КЗ «Україна»','концертный зал у сада Шевченко']];
window.__spot=k=>spotXZ(k);function spotXZ(k){const lm=re=>(D.lm||[]).find(b=>re.test(b.n)),ar=re=>(D.areas||[]).find(a=>re.test(a.n||'')),cen=p=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length];
 if(k==='dzerk'){const o=lm(/Дзеркальний/);return o&&[o.x,o.z]}if(k==='book'){const o=lm(/Книжковий ринок/);return o&&[o.x,o.z]}if(k==='ukr'){const o=lm(/Україна/);return o&&[o.x,o.z]}
 if(k==='shev'){const a=ar(/Пам.ятник Тарасу Шевченку/);return a&&cen(a.p)}if(k==='cascade'&&D.lake)return cen(D.lake.p);if(k==='zoo'&&D.zoo){const p=D.zoo.p;let b=p[0];for(const q of p)if(q[0]>b[0])b=q;return[b[0],b[1]]}
 if(k==='univ'){const m=Z.filter(q=>q.metro&&/Університет/.test(q.metro)).sort((a,b)=>Math.abs(a.z)-Math.abs(b.z))[0];return m&&[m.x,m.z]}
 if(k==='burs'){const B=D.b.filter(b=>/^Бурсацький узвіз, [345]$/.test(b.ad||''));if(B.length){const c=B.map(b=>cen(b.p));return[c.reduce((s,q)=>s+q[0],0)/c.length+14,c.reduce((s,q)=>s+q[1],0)/c.length+10]}}return null}
// ===== Дім гравця: адреса (вулиця й номер — з адрес OSM), старт біля під'їзду, мітка «Дім»; E біля під'їзду — квартира.
// Квартира — окрема легка сцена далеко за межами міста. Планування — типова однокімнатна (умовно, не з плану реального будинку); висота стелі — від висоти й поверховості будинку з OSM;
// оздоблення — за описом фото користувача (сучасний ремонт однушки) =====
let HOMES=null;window.__hf=q=>homeFind(q);window.__hl=()=>homesList();const APT={on:false,built:false,AX:-2600,AZ:-2600,y:0,H:2.7,SEG:[],blk(x,z,r){/* у квартирі — власна перевірка стін (поза сіткою міста); зовнішній контур — жорстка межа */const lx=x-this.AX,lz=z-this.AZ;if(lx<(this.X0||0)+.06+r||lx>this.OW-.06-r||lz<.06+r||lz>this.OD-.06-r)return{apt:1};for(const s of this.SEG)if(segD(lx,lz,s[0],s[1],s[2],s[3])[0]<r+s[4]/2)return{apt:1};return null}};window.__apt=APT;window.__apt=APT;
function homesList(){if(HOMES)return HOMES;HOMES=[];for(const b of D.b){if(b.part||!b.ad||!/[А-Яа-яІіЇїЄєҐґ]/.test(b.ad)||!/\d/.test(b.ad))continue;const kk=b.k||'yes';if(!['apartments','residential','house','dormitory','detached'].includes(kk)&&!(kk==='yes'&&!b.n))continue;
  let cx=0,cz=0;for(const q of b.p){cx+=q[0];cz+=q[1]}cx/=b.p.length;cz/=b.p.length;if(cx<BX1+15||cx>BX2-15||cz<BZ1+15||cz>BZ2-15)continue;const e=nearRoadPt(cx,cz);if(!e)continue;
  // двері — точка фасаду, найближча до дороги
  let bd=1e9,dx=cx,dz=cz,nx=0,nz=1;for(let i=0;i<b.p.length;i++){const A=b.p[i],C=b.p[(i+1)%b.p.length];const[d,px,pz]=segD(e[0],e[1],A[0],A[1],C[0],C[1]);if(d<bd){bd=d;dx=px;dz=pz;const L=Math.hypot(C[0]-A[0],C[1]-A[1])||1;nx=-(C[1]-A[1])/L;nz=(C[0]-A[0])/L;if(pip(px+nx*.5,pz+nz*.5,b.p)){nx=-nx;nz=-nz}}}
  if(bd>45)continue;HOMES.push({ad:b.ad,h:b.h||9.9,k:b.k||'yes',dx,dz,nx,nz})}
 HOMES.sort((a,b)=>a.ad.localeCompare(b.ad,'uk'));return HOMES}
function homeFind(q){q=(q||'').trim().toLowerCase().replace(/\s+/g,' ').replace(/^(вул\.?|вулиця|улица|ул\.?)\s*/,'');if(!q)return null;const L=homesList();return L.find(h=>h.ad.toLowerCase()===q)||L.find(h=>h.ad.toLowerCase().startsWith(q))||L.find(h=>h.ad.toLowerCase().includes(q))||null}
function homeMenuIngame(){homeMenu(closeMenu);const b=$('hgo');if(b){b.textContent='Это мой дом';b.onclick=()=>{const h=homeFind($('haddr').value);if(!h){$('hmsg').textContent='Такого жилого дома нет на карте центра.';return}setHome(h);homeZ();closeMenu();save();sub('Дом: '+S.home.ad+' ('+S.home.fl+'-й этаж). Метка «Дом» на карте.')}}}
function setHome(h){const lv=Math.max(1,Math.min(25,Math.round(h.h/3.25)));const fl=h.k==='house'?1:1+Math.floor(Math.random()*lv);const H=Math.max(2.5,Math.min(3.4,h.h/lv-.35));
 /* новий дім — квартиру перебудуємо з його висотою стелі */if(APT.G){scene.remove(APT.G);APT.G.traverse(o=>{if(o.geometry)o.geometry.dispose()});APT.G=null}APT.built=false;APT.scaled=0;for(let i=Z.length-1;i>=0;i--)if(Z[i].apt)Z.splice(i,1);
 S.home={ad:h.ad,x:h.dx+h.nx*1.6,z:h.dz+h.nz*1.6,dx:h.dx,dz:h.dz,nx:h.nx,nz:h.nz,fl,lv,H:+H.toFixed(2)}}
function homeMenu(back,pick){const L=homesList();const opts=L.map(h=>`<option value="${esc(h.ad)}">`).join('');
 openMenu('ВАШ ДОМ','Укажите адрес: улица и номер дома (только дома на карте центра). Квартиру и этаж выбирать не нужно — этаж будет случайным.',[['Назад',()=>(back||startMenu)()]]);
 const box=$('box');const d=document.createElement('div');d.innerHTML=`<input id="haddr" list="hlist" placeholder="Например: Сумська, 12" style="width:100%;font-size:16px;padding:8px;margin:6px 0;box-sizing:border-box"><datalist id="hlist">${opts}</datalist><div id="hmsg" style="min-height:1.2em;color:#ffb3a7"></div><button id="hgo">Начать у дома</button>`;box.insertBefore(d,box.querySelector('button')||null);
 const go=()=>{const h=homeFind($('haddr').value);if(!h){$('hmsg').textContent='Такого жилого дома нет на карте центра. Начните вводить улицу — появятся подсказки.';return}setHome(h);if(pick)startMenu();else begin(null,'home')};$('hgo').onclick=go;if(pick){$('hgo').textContent='Далее';if(S.home&&S.home.ad)$('haddr').value=S.home.ad}$('haddr').onkeydown=e=>{if(e.key==='Enter')go()};setTimeout(()=>{try{$('haddr').focus()}catch(e){}},50)}
function homeZ(){if(!S.home)return;for(let i=Z.length-1;i>=0;i--)if(Z[i].home)Z.splice(i,1);Z.push({home:1,name:'Ваш дом',ad:S.home.ad,x:S.home.dx+S.home.nx*.6,z:S.home.dz+S.home.nz*.6,acts:[['Зайти домой',0,{fn:enterApt}],['Купить квартиру побольше',0,{fn:aptBuyMenu}]]})}
/* ігрові ціни (на прохання власника — щоб реально заробити таксі й доставками): повна вартість квартири; обмін — продаємо свою, доплачуємо різницю */
const APT_PRICE={1:40000,2:100000,3:190000},USD_UAH=1;
function aptBuyMenu(){const n=(S.home&&S.home.rooms)||1;const area=r=>Math.round(39+(r-1)*3.6*5.4*(APT.K||1.046)**2);const it=[];for(const r of[2,3]){if(r<=n)continue;const pay=Math.round((APT_PRICE[r]-APT_PRICE[n])*USD_UAH/1000)*1000;it.push([`${r}-комнатная, ≈${area(r)} м² — доплата ₴${pay.toLocaleString('ru-RU')}`,()=>{if(S.money<pay){sub('Не хватает денег на доплату.');pause();return}S.money-=pay;S.home.rooms=r;if(APT.G){scene.remove(APT.G);APT.G.traverse(o=>{if(o.geometry)o.geometry.dispose()});APT.G=null}APT.built=false;APT.scaled=0;for(let i=Z.length-1;i>=0;i--)if(Z[i].apt)Z.splice(i,1);save();sub(`Поздравляем! Теперь у вас ${r}-комнатная квартира (${area(r)} м²).`);closeMenu()},S.money<pay]);}
 openMenu('КВАРТИРА',n>=3?'У вас уже 3-комнатная.':`Сейчас: ${n}-комнатная, ${area(n)} м². Обмен: продаёте свою и доплачиваете разницу. `,it.concat([['Назад',()=>closeMenu()]]))}
// ---- квартира
function aptBuild(){if(APT.built)return;APT.built=true;const AX=APT.AX,AZ=APT.AZ;APT.y=TH(AX,AZ)+300;const Y=APT.y,H=APT.H=(S.home&&S.home.H)||2.7;const G=new THREE.Group();G.position.set(AX,Y,AZ);G.userData.dr=1;G.visible=false;scene.add(G);APT.G=G;APT.SEG=[];
 const tx=(w,h,f)=>{const t=canvasTex(w,h,f);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};const L=(o)=>new THREE.MeshLambertMaterial(o);
 const wallT=tx(128,128,(g,w,h)=>{g.fillStyle='#e6d8bf';g.fillRect(0,0,w,h);g.strokeStyle='rgba(170,150,115,.35)';for(let y=0;y<h;y+=16)for(let x=(y/16%2)*16;x<w;x+=32){g.beginPath();g.ellipse(x+8,y+8,6,7,0,0,7);g.stroke()}});
 const oakT=tx(256,256,(g,w,h)=>{for(let y=0;y<h;y+=32){const off=(y/32%2)*90;for(let x=-off;x<w;x+=180){const v=200+Math.random()*25|0;g.fillStyle=`rgb(${v},${v-28},${v-70})`;g.fillRect(x,y,178,30);g.fillStyle='rgba(120,90,50,.18)';for(let k=0;k<6;k++)g.fillRect(x+Math.random()*170,y+3+Math.random()*24,30+Math.random()*60,1)}}});
 const herT=tx(256,256,(g,w,h)=>{g.fillStyle='#8a6a4a';g.fillRect(0,0,w,h);for(let y=-64;y<h+64;y+=32)for(let x=0;x<w;x+=64){const v=150+Math.random()*40|0;g.fillStyle=`rgb(${v},${v-35},${v-75})`;g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillRect(0,0,44,14);g.restore();g.save();g.translate(x+32,y+16);g.rotate(-Math.PI/4);g.fillRect(0,0,44,14);g.restore()}});
 const stoneT=tx(128,128,(g,w,h)=>{g.fillStyle='#8d8f91';g.fillRect(0,0,w,h);for(let k=0;k<900;k++){const v=120+Math.random()*50|0;g.fillStyle=`rgba(${v},${v},${v+3},.5)`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}g.fillStyle='rgba(60,60,60,.6)';g.fillRect(0,0,w,2);g.fillRect(0,0,2,h);g.fillRect(0,h/2,w,2)});
 const marT=tx(128,128,(g,w,h)=>{g.fillStyle='#f1efec';g.fillRect(0,0,w,h);g.strokeStyle='rgba(140,140,150,.35)';for(let k=0;k<10;k++){g.beginPath();let x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(let s=0;s<5;s++){x+=(Math.random()-.5)*60;y+=(Math.random()-.5)*60;g.lineTo(x,y)}g.stroke()}});
 const tileT=(c0,c1,vein)=>tx(256,256,(g,w,h)=>{g.fillStyle=c0;g.fillRect(0,0,w,h);if(vein){g.strokeStyle=c1;g.lineWidth=2;for(let k=0;k<7;k++){g.beginPath();let x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(let s=0;s<6;s++){x+=(Math.random()-.3)*70;y+=(Math.random()-.5)*40;g.lineTo(x,y)}g.stroke()}}else for(let k=0;k<1500;k++){g.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'0,0,0'},.05)`;g.fillRect(Math.random()*w,Math.random()*h,3,3)}g.fillStyle='rgba(90,90,92,.55)';g.fillRect(0,0,w,2);g.fillRect(0,0,2,h);g.fillRect(0,h/2,w,2)});
 /* санвузол за фото власника: світла плитка «під мармур» 30×60, темно-сіра «під бетон» за умивальником, підлога — великі сірі плити, піддон душу — мозаїка */
 const BT_L=tileT('#cfd0d0','rgba(160,160,162,.5)',1),BT_D=tileT('#7b7c7c'),BT_F=tileT('#8e8f90'),BT_M=tx(128,128,(g,w,h)=>{for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){const v=120+Math.random()*50|0;g.fillStyle=`rgb(${v},${v},${v+2})`;g.fillRect(x,y,7,7)}});
 wallT.repeat.set(6,4);const WALL=L({map:wallT}),WH=L({color:0xf6f6f3}),CEIL=L({color:0xfbfbfa,emissive:0x202020}),OAK=L({map:oakT}),HER=L({map:herT}),STN=L({map:stoneT}),MAR=L({map:marT}),DG=L({color:0x4a4d50}),BR=L({color:0x6b4a32}),GLS=new THREE.MeshPhongMaterial({color:0xbfdcef,transparent:true,opacity:.35,shininess:90,side:THREE.DoubleSide}),CHR=new THREE.MeshPhongMaterial({color:0xdfe3e6,shininess:120,specular:0xffffff});
 const box=(m,x,y,z,sx,sy,sz)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);o.position.set(x,y,z);G.add(o);return o};
 const plane=(m,x,y,z,sx,sy,ry,rx)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(sx,sy),m);o.position.set(x,y,z);o.rotation.y=ry||0;if(rx)o.rotation.x=rx;G.add(o);return o};
 const BEDS=[],zz2=(n,x,z)=>BEDS.push([n,x,z]);const W=(x0,z0,x1,z1,m,th)=>{th=th||.12;const sx=Math.abs(x1-x0)||th,sz=Math.abs(z1-z0)||th;box(m||WALL,(x0+x1)/2,H/2,(z0+z1)/2,sx,H,sz);APT.SEG.push([x0,z0,x1,z1,th])};APT.OW=6.6;APT.OD=5.4;
 // підлоги / стеля
 const fl=(m,x0,z0,x1,z1,rep)=>{const o=plane(m,(x0+x1)/2,.01,(z0+z1)/2,x1-x0,z1-z0,0,-Math.PI/2);if(m.map){const t=m.map;t.repeat.set((x1-x0)/(rep||2),(z1-z0)/(rep||2))}};
 fl(OAK,0,0,3.4,5.4,2.4);fl(HER,3.4,0,6.6,2.8,1.6);fl(HER,3.4,2.8,5.0,5.4,1.6);fl(L({map:BT_F}),5.0,2.8,6.6,5.4,1.2);plane(CEIL,3.3,H,2.7,6.6,5.4,0,Math.PI/2);
 // стіни (зовнішні й перегородки з дверними прорізами)
 W(0,0,.9,0);W(2.5,0,4.3,0);W(5.5,0,6.6,0);W(0,5.4,3.8,5.4);W(4.7,5.4,6.6,5.4);const NR=Math.max(1,Math.min(3,(S.home&&S.home.rooms)||1));APT.X0=-3.6*(NR-1);if(NR>1){W(0,0,0,.5);W(0,1.4,0,5.4);box(WALL,0,H-.25,.95,.12,.5,.9)}else W(0,0,0,5.4);W(6.6,0,6.6,5.4);
 /* куплені кімнати (2- і 3-кімнатна): спальні 3,6×5,4 м ліворуч від вітальні — двері біля вікна, вікно, ліжко, шафа, радіатор, світильник */
 for(let k=1;k<NR;k++){const x0=-3.6*k,x1=x0+3.6;fl(OAK,x0,0,x1,5.4,2.4);plane(CEIL,(x0+x1)/2,H,2.7,3.6,5.4,0,Math.PI/2);W(x0,0,x0+1.0,0);W(x0+2.6,0,x1,0);box(WALL,x0+1.8,H-.25,0,1.6,.5,.12);box(WALL,x0+1.8,.45,0,1.6,.9,.12);W(x0,5.4,x1,5.4);
  if(k===NR-1)W(x0,0,x0,5.4);else{W(x0,0,x0,.5);W(x0,1.4,x0,5.4);box(WALL,x0,H-.25,.95,.12,.5,.9)}
  plane(GLS,x0+1.8,1.55,.0,1.6,1.3);box(WH,x0+1.8,.92,.1,1.7,.05,.28);box(WH,x0+1.8,.5,.12,1.2,.55,.08);/* вікно, підвіконня, радіатор */
  box(L({color:0x7a5a40}),x0+1.8,.22,4.2,1.7,.36,2.1);box(L({color:0xf3f1ec}),x0+1.8,.47,4.25,1.6,.18,1.95);box(L({color:0x6a4a33}),x0+1.8,.7,5.3,1.75,.95,.08);for(const sx of[-.45,.45])box(L({color:0xffffff}),x0+1.8+sx,.6,5.05,.6,.12,.35);box(L({color:k===1?0x5c7a99:0x8a6a8a}),x0+1.8,.57,3.8,1.62,.04,1.3);
  box(L({color:0xe9e4dc}),x0+.35,1.1,2.6,.6,2.2,1.6);box(L({color:0x9a9184}),x0+.66,1.1,2.6,.01,2.0,.02);/* шафа */
  box(L({color:0xfff6e0,emissive:0xfff0d0,emissiveIntensity:.6}),x0+1.8,H-.05,2.7,.5,.06,.5);
  zz2('Кровать',x0+1.8,3.9)}
 W(3.4,0,3.4,3.35);W(3.4,4.25,3.4,5.4);W(3.4,2.8,3.65,2.8);W(4.45,2.8,6.6,2.8);W(5.0,2.8,5.0,3.6);W(5.0,4.35,5.0,5.4);
 // перемички над прорізами
 for(const[x,z,sx,sz]of[[.9+.8,0,1.6,.2],[4.9,0,1.2,.2],[4.25,5.4,.9,.2],[3.4,3.8,.12,.9],[4.05,2.8,.8,.12],[5.0,3.97,.12,.75]])box(WALL,x,H-.25,z,sx,.5,sz);
 // санвузол — плитка зсередини: ліва стіна (з умивальником) — темна до 1.6 м, вище світла; решта — світла
 {const tl=(m,x,y,z,sx,sy,sz,rx,ry)=>{const o=box(L({map:m.map.clone()}),x,y,z,sx,sy,sz);o.material.map.needsUpdate=true;o.material.map.repeat.set(rx,ry);return o};
  tl({map:BT_D},5.45,.8,2.87,.9,1.6,.01,1.5,2.7);tl({map:BT_L},5.45,1.6+(H-1.6)/2,2.87,.9,H-1.6,.01,1.5,(H-1.6)/.6);tl({map:BT_D},6.2,H/2,2.87,.8,H,.01,1.3,H/.6);
  tl({map:BT_L},5.8,H/2,5.33,1.6,H,.01,2.7,H/.6);tl({map:BT_L},6.53,H/2,4.1,.01,H,2.6,4.3,H/.6);tl({map:BT_L},5.07,H/2,3.2,.01,H,.8,1.3,H/.6);tl({map:BT_L},5.07,H/2,4.9,.01,H,1.0,1.7,H/.6)}
 for(const[x,z,sx,sz]of[[5.8,2.86,1.6,.01],[5.8,5.34,1.6,.01],[6.54,4.1,.01,2.6],[5.06,4.1,.01,2.6]])box(STN,x,H/2,z,sx,H,sz);
 // карниз-багет у кімнаті
 for(const[x,z,sx,sz]of[[1.7,.08,3.4,.06],[1.7,5.32,3.4,.06],[.08,2.7,.06,5.4],[3.32,2.7,.06,5.4]])box(WH,x,H-.06,z,sx,.12,sz);
 // ---- кімната: балконний блок (двері+вікно) з тюлем і темно-синіми шторами, радіатор, кондиціонер
 box(WH,1.7,.4,0,1.6,.8,.15);plane(GLS,1.25,1.55,.0,.7,1.5);plane(GLS,2.05,1.3,.0,.85,2.4);box(WH,1.7,2.55,0,1.6,.1,.14);plane(L({color:0xffffff,transparent:true,opacity:.55,side:THREE.DoubleSide}),1.7,1.35,.12,1.6,2.5);
 for(const s of[-1,1])plane(L({color:0x1f2f5a,side:THREE.DoubleSide}),1.7+s*.95,1.35,.14,.45,2.6);box(L({color:0xeeeeee}),1.25,.45,.1,.9,.55,.08);box(WH,1.7,H-.35,.15,.85,.28,.2);
 // диван-ліжко (коричневий), килим, стіл з тумбою, комод + ТБ на стіні, 3-секційна шафа з антресоллю, вішалка-стійка, ростове дзеркало, люстра
 box(BR,.5,.25,3.6,.9,.5,2.0);box(BR,.15,.55,3.6,.25,.6,2.0);for(const s of[-1,1])box(BR,.5,.38,3.6+s*1.05,.9,.3,.15);
 {const kt=canvasTex(128,96,(g,w,h)=>{g.fillStyle='#1f3c6e';g.fillRect(0,0,w,h);g.fillStyle='#e08a2e';g.beginPath();g.arc(40,40,26,0,7);g.fill();g.fillStyle='#f2e6cf';g.fillRect(70,20,40,12);g.fillStyle='#e08a2e';g.fillRect(20,70,70,10)});fl(L({map:kt}),1.0,2.9,2.4,4.3,9)}
 box(WH,2.85,.74,.75,1.0,.04,.55);box(WH,3.1,.37,.75,.4,.72,.5);box(WH,2.85,.4,2.6,.45,.8,1.1);box(L({color:0x111214}),3.32,1.45,2.6,.04,.62,1.05);
 box(WH,1.1,H/2,5.05,1.8,H,.6);for(const x of[.5,1.1,1.7])box(L({color:0xd8d8d6}),x,1.1,4.74,.02,.3,.02);box(L({color:0x2a2a2a}),2.6,.9,5.1,.04,1.8,.04);plane(new THREE.MeshPhongMaterial({color:0xcfdbe3,shininess:120}),3.33,1.0,4.9,.5,1.6,-Math.PI/2);
 {const c=new THREE.Group();c.position.set(1.7,H-.45,2.7);G.add(c);const cm=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.4,6),CHR);c.add(cm);for(let k=0;k<5;k++){const a=k/5*6.28;const s=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),new THREE.MeshBasicMaterial({color:0xfff3dc}));s.position.set(Math.cos(a)*.3,-.2,Math.sin(a)*.3);c.add(s)}}
 // ---- кухня: білі фасади без ручок до стелі, фартух під мармур, варильна поверхня, духовка, мийка; кругла мармурова стільниця на «тюльпані», білі стільці, хромова куля-світильник; вікно з рулонними шторами
 box(WH,6.3,.45,1.4,.6,.9,2.7);box(MAR,6.3,.92,1.4,.62,.04,2.72);box(MAR,6.58,1.25,1.4,.02,.6,2.7);box(WH,6.42,(1.55+H)/2,1.4,.36,H-1.55,2.7);box(L({color:0x151515}),6.3,.945,.7,.5,.01,.55);box(L({color:0x202224}),6.0,.45,.7,.02,.55,.55);box(CHR,6.3,.95,2.1,.4,.01,.45);box(CHR,6.45,1.1,2.1,.03,.3,.03);
 box(WH,6.3,1.0,2.85-.3,.6,2.0,.01);/* холодильник вбудований */
 {const t=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.03,24),MAR);t.position.set(4.5,.74,1.4);G.add(t);const l=new THREE.Mesh(new THREE.CylinderGeometry(.06,.25,.72,12),WH);l.position.set(4.5,.36,1.4);G.add(l);for(const[x,z]of[[4.5,.75],[4.5,2.05]]){box(WH,x,.45,z,.42,.04,.42);box(WH,x,.75,z+(z<1.4?-.19:.19),.42,.55,.04);for(const dx of[-.18,.18])for(const dz of[-.18,.18])box(CHR,x+dx,.22,z+dz,.02,.45,.02)}const lamp=new THREE.Mesh(new THREE.SphereGeometry(.18,16,12),CHR);lamp.position.set(4.5,H-.7,1.4);G.add(lamp);box(CHR,4.5,H-.35,1.4,.01,.7,.01)}
 plane(GLS,4.9,1.5,0,1.2,1.4);box(L({color:0xd9d4c8}),4.9,2.15,.08,1.25,.12,.1);box(L({color:0xeeeeee}),4.9,.45,.1,.8,.5,.08);
 // ---- санвузол суміщений (за фото): ліворуч від входу — темна тумба з білим умивальником і дзеркало з LED-смугою; у дальньому лівому куті — душова кабіна в алюмінієвій рамі з розсувними дверима, піддон-мозаїка; на дальній стіні — вертикальний білий бойлер; праворуч — унітаз і ревізійний люк інсталяції; біля дверей — хромована рушникосушка; стеля глянцева біла з квадратними точковими світильниками
 {const DK=L({color:0x3f4144}),ALU=new THREE.MeshPhongMaterial({color:0xb9bdc1,shininess:70}),SAN=new THREE.MeshPhongMaterial({color:0xf7f7f5,shininess:90});
  box(DK,5.5,.45,3.1,.8,.8,.46);box(DK,5.5,.06,3.1,.76,.1,.42);for(const y of[.25,.62])box(L({color:0x2c2e30}),5.5,y,3.335,.76,.01,.01);box(SAN,5.5,.9,3.12,.82,.1,.5);box(L({color:0xe9e9e7}),5.5,.95,3.15,.5,.02,.3);box(CHR,5.5,1.05,2.95,.04,.18,.04);box(CHR,5.5,1.13,3.02,.03,.03,.14);
  box(new THREE.MeshPhongMaterial({color:0xc9d3d8,shininess:130,specular:0xffffff}),5.5,1.75,2.885,.82,.75,.01);box(new THREE.MeshBasicMaterial({color:0xf4fbff}),5.5,1.98,2.89,.62,.06,.012);box(WH,5.93,1.25,2.89,.08,.16,.012);/* розетки */
  /* душова кабіна 0.85×0.9: рама, скло, розсувні двері, тропічний душ */const sx0=5.75,sz1=3.72;box(L({map:BT_M}),6.17,.08,3.26,.84,.16,.9);box(ALU,sx0,H/2-.05,3.26,.04,H-.25,.9).visible=false;
  for(const[x,z,a,b]of[[sx0,3.26,.03,.9],[6.17,sz1,.84,.03]]){box(GLS,x,1.1,z,a,1.9,b);box(ALU,x,2.07,z,a+.02,.05,b+.02)}for(const[x,z]of[[sx0,2.83],[sx0,sz1],[6.58,sz1],[6.1,sz1],[6.3,sz1]])box(ALU,x,1.1,z,.04,1.95,.04);
  box(CHR,6.5,1.4,3.1,.02,1.3,.02);box(CHR,6.38,2.05,3.1,.24,.015,.015);{const sh=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.02,16),CHR);sh.position.set(6.27,2.03,3.1);G.add(sh)}box(CHR,6.5,1.0,3.1,.08,.06,.12);
  /* бойлер вертикальний */{const b=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,1.25,20),SAN);b.position.set(6.32,1.75,4.05);G.add(b);for(const y of[1.125,2.375]){const c=new THREE.Mesh(new THREE.SphereGeometry(.2,20,8,0,6.29,0,Math.PI/2),SAN);c.position.set(6.32,y,4.05);if(y<2)c.rotation.x=Math.PI;c.scale.y=.25;G.add(c)}box(L({color:0x777a7d}),6.45,.6,4.3,.02,1.0,.02)}
  /* унітаз біля правої стіни, люк інсталяції над ним */box(SAN,6.1,.2,5.08,.36,.4,.45);{const s=new THREE.Mesh(new THREE.CylinderGeometry(.19,.17,.08,20),SAN);s.position.set(6.1,.42,4.95);s.scale.z=1.25;G.add(s);box(SAN,6.1,.7,5.27,.38,.55,.12)}box(SAN,6.1,1.05,5.32,.3,.22,.01);
  /* рушникосушка біля дверей */for(const y of[.9,1.1,1.3])box(CHR,5.35,y,5.3,.5,.025,.025);for(const x of[5.1,5.6])box(CHR,x,1.1,5.3,.025,.45,.025);
  /* стеля глянцева, точкові світильники */for(const[x,z]of[[5.35,3.3],[6.1,4.5]]){box(new THREE.MeshBasicMaterial({color:0xfff8ea}),x,H-.01,z,.11,.01,.11);box(L({color:0xd8d8d8}),x,H-.005,z,.15,.008,.15)}
  APT.SEG.push([sx0,2.8,sx0,sz1,.06],[sx0,sz1,6.6,sz1,.06],[5.1,3.34,5.9,3.34,.04],[5.9,4.85,6.4,4.85,.05])}
 // ---- передпокій: шафа-купе з дзеркальними дверима, вхідні двері сірий дуб
 box(new THREE.MeshPhongMaterial({color:0xcfdbe3,shininess:110}),3.75,H/2,4.85,.6,H,1.0);box(L({color:0x7a756e}),4.25,1.0,5.4,.9,2.05,.08);box(CHR,4.6,1.0,5.33,.12,.03,.05);
 // світло: тепле загальне + точкові
 const am=new THREE.PointLight(0xfff1dc,.9,9);am.position.set(1.7,H-.4,2.7);G.add(am);const am2=new THREE.PointLight(0xffffff,.7,6);am2.position.set(4.8,H-.3,1.4);G.add(am2);const am3=new THREE.PointLight(0xffffff,.5,4);am3.position.set(4.6,H-.3,4.1);G.add(am3);const am4=new THREE.PointLight(0xfff6ea,.7,4);am4.position.set(5.8,H-.3,4.0);G.add(am4);
 // інтерактив: диван — сон; холодильник — їжа; шафа — одяг; двері — вийти
 /* площа за словами власника — 39 м²: план 6,6×5,4 м пропорційно збільшено */APT.K=Math.sqrt(39/(6.6*5.4));const zz=(name,x,z,acts)=>Z.push({apt:1,name,x:AX+x*APT.K,z:AZ+z*APT.K,acts});for(const[n2,x2,z2]of BEDS)zz(n2,x2,z2,[['Поспати до ранку',0,{fn:aptSleep}]]);
 zz('Диван-ліжко',1.2,3.6,[['Поспати до ранку',0,{fn:aptSleep}],['Подрімати 2 години',0,{fn:()=>{skip(120);S.en=Math.min(100,S.en+25);sub('Подремали. Силы +25.');save()}}]]);
 zz('Холодильник',5.6,2.3,[['Поесть дома',0,{fn:()=>{S.fo=Math.min(100,S.fo+45);skip(20);sub('Поели дома. Сытость +45.');save()}}],['Попить чаю',0,{fn:()=>{S.en=Math.min(100,S.en+5);skip(10);sub('Чай с печеньем.');save()}}]]);
 zz('Душ',5.9,4.0,[['Принять душ',0,{fn:()=>{skip(15);S.en=Math.min(100,S.en+10);sub('Приняли душ. Бодрость +10.');save()}}]]);zz('Шкаф',1.1,4.4,[['Переодеться',0,{fn:()=>heroMenu(()=>{closeMenu()})}]]);
 zz('Входная дверь',4.25,4.9,[['Выйти на улицу',0,{fn:exitApt}],['Сохранить игру',0,{fn:()=>{save();sub('Сохранено.')}}]])}
function aptSleep(){const m=S.t%1440;const toMorning=((7*60-m)+1440)%1440||1440;skip(Math.min(toMorning,12*60));S.en=100;sub('Выспались. Силы 100%.');save()}
function aptScale(){const K=APT.K||1;if(APT.scaled||!APT.G)return;APT.scaled=1;APT.G.scale.set(K,1,K);APT.SEG=APT.SEG.map(q=>[q[0]*K,q[1]*K,q[2]*K,q[3]*K,q[4]*K]);APT.OW*=K;APT.OD*=K;APT.X0=(APT.X0||0)*K}
function enterApt(){if(!S.home)return;if(inCar){sub('Сначала выйдите из машины.');return}aptBuild();aptScale();APT.G.visible=true;/* світильники квартири рахуються лише поки ми в ній */APT.ret=[P.position.x,P.position.z];APT.on=true;P.position.set(APT.AX+4.2*(APT.K||1),APT.y,APT.AZ+4.7*(APT.K||1));P.rotation.y=Math.PI;camYaw=0;
 sub(`Дома: ${S.home.ad}, ${S.home.fl}-й этаж${S.home.lv>1?' из '+S.home.lv:''}. ${['Одно','Двух','Трёх'][((S.home.rooms||1)-1)]}комнатная, ${Math.round(39+((S.home.rooms||1)-1)*3.6*5.4*(APT.K||1.046)**2)} м². E у дивана — спать, у холодильника — есть, у шкафа — переодеться, у двери — выйти.`)}
function exitApt(){APT.on=false;if(APT.G)APT.G.visible=false;P.visible=true;resize();const h=S.home;const[x,z]=APT.ret||[h.x,h.z];P.position.set(h?h.x:x,TH(h?h.x:x,h?h.z:z),h?h.z:z);sub('Вы на улице, у своего подъезда.')}
// ===== адмін-меню (вхід — ім'я персонажа «бог»; захист від випадкового входу, не пароль — код сторінки відкритий) =====
const ADM={free:false,freeze:false,dbg:false,lay:null,fp:{x:0,y:0,z:0,yaw:0,pitch:-.3},fc:0,ft:0,fps:0,dens:1};window.__adm=ADM;
const isAdmin=()=>(HERO.name||'').trim().toLowerCase()==='бог';
function admNotes(){try{return JSON.parse(localStorage.getItem('kh-notes')||'[]')}catch(e){return[]}}
function admMenu(){if(!isAdmin())return;const tp=inCar?inCar.g.position:P.position;
 openMenu('АДМИН',`Координаты: x ${tp.x.toFixed(1)}, z ${tp.z.toFixed(1)} · время ${String(Math.floor(S.t/60)).padStart(2,'0')}:${String(Math.floor(S.t%60)).padStart(2,'0')} · день ${S.day}`,[
  ['Телепорт',admTele],['Время и погода',admTime],['Деньги и состояние',admMoney],[(ADM.free?'Выключить':'Включить')+' свободную камеру',()=>{admFree(!ADM.free);closeMenu()},0,'WASD/джойстик — полёт, Пробел — вверх, C — вниз'],
  ['Отладка и слои',admDbg],['Город: люди, машины, тревога',admCity],['Прогресс и сохранение',admProg],['Пометки для разработчика',admNoteMenu],['Закрыть',null]])}
function admTele(){const it=SPOTS.filter(([k])=>k==='derzh'||spotXZ(k)).map(([k,t])=>[t,()=>{let x,z;if(k==='derzh'){const m=Z.find(q=>q.metro&&/Держпром/.test(q.metro));x=m.x;z=m.z+3}else[x,z]=spotXZ(k);admGo(x,z)}]);
 if(S.home)it.unshift(['Дом: '+S.home.ad,()=>admGo(S.home.x,S.home.z)]);if(S.wp)it.unshift(['К метке GPS: '+S.wp.n,()=>admGo(S.wp.x,S.wp.z)]);
 it.push(['По координатам…',()=>{const v=prompt('x, z','0, 0');if(!v)return;const[a,b]=v.split(/[ ,;]+/).map(Number);if(isFinite(a)&&isFinite(b))admGo(a,b)}],['Назад',admMenu]);openMenu('ТЕЛЕПОРТ','Куда?',it)}
function admGo(x,z){if(inCar){inCar.g.position.set(x,TH(x,z),z);inCar.sp=0}else{if(APT.on)exitApt();for(let r=0;r<40;r+=2){let ok=false;for(let a=0;a<12;a++){const qx=x+Math.sin(a/12*6.28)*r,qz=z+Math.cos(a/12*6.28)*r;if(!blocked(qx,qz,.5)){x=qx;z=qz;ok=true;break}}if(ok)break}P.position.set(x,TH(x,z),z)}closeMenu();sub(`Телепорт: ${x.toFixed(0)}, ${z.toFixed(0)}`)}
function admTime(){const h=hh=>[String(hh).padStart(2,'0')+':00',()=>{S.t=hh*60;closeMenu()}];
 openMenu('ВРЕМЯ И ПОГОДА','Сезон в игре — по реальной дате (сейчас '+(WINTER?'зима':'не зима')+').',[h(6),h(9),h(12),h(15),h(18),h(21),h(0),[(ADM.freeze?'Запустить':'Остановить')+' часы',()=>{ADM.freeze=!ADM.freeze;closeMenu();sub(ADM.freeze?'Часы остановлены.':'Часы идут.')}],[(ADM.noSnow?'Включить':'Выключить')+' снегопад',()=>{ADM.noSnow=!ADM.noSnow;closeMenu()}],['Назад',admMenu]])}
function admMoney(){openMenu('ДЕНЬГИ И СОСТОЯНИЕ',`₴${S.money} · сытость ${S.fo|0} · силы ${S.en|0} · репутация ${S.rep} · розыск ${S.wanted}`,[['+10 000 ₴',()=>{S.money+=10000;admMoney()}],['+100 000 ₴',()=>{S.money+=100000;admMoney()}],['Обнулить деньги',()=>{S.money=0;admMoney()}],['Сытость и силы 100%',()=>{S.fo=100;S.en=100;admMoney()}],['Репутация 5',()=>{S.rep=5;if(window.KWst)KWst.reputation=5;admMoney()}],['Снять розыск',()=>{S.wanted=0;admMoney()}],['Назад',admMenu]])}
function admFree(on){ADM.free=on;if(on){ADM.pp=[P.position.x,P.position.z];const tp=inCar?inCar.g.position:P.position;Object.assign(ADM.fp,{x:cam.position.x,y:cam.position.y,z:cam.position.z,yaw:camYaw,pitch:-.35})}sub(on?'Свободная камера: WASD/джойстик — полёт, Пробел — вверх, C — вниз. Выключить — в админ-меню.':'Камера снова за персонажем.')}
function admFreeTick(dt){if(!ADM.free)return false;if(ADM.pp&&!inCar){P.position.x=ADM.pp[0];P.position.z=ADM.pp[1]}if(inCar)inCar.sp=0;const f=ADM.fp;f.yaw=camYaw;f.pitch=Math.max(-1.4,Math.min(1.2,-camPitch*1.2-.2));const fw=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-(joy.y||0),st=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+(joy.x||0),up=(K.Space||K.PedG?1:0)-(K.KeyC||K.PedB?1:0);const sp=(K.ShiftLeft||K.ShiftRight?60:22)*dt;
 const fx=-Math.sin(f.yaw),fz=-Math.cos(f.yaw);f.x+=(fx*fw+(-fz)*st)*sp;f.z+=(fz*fw+fx*st)*sp;f.y=Math.max(TH(f.x,f.z)+1,f.y+up*sp);cam.position.set(f.x,f.y,f.z);cam.lookAt(f.x+fx*10,f.y+Math.tan(f.pitch)*10,f.z+fz*10);return true}
function admDbg(){openMenu('ОТЛАДКА','Слои рисуются поверх города в радиусе 250 м от персонажа (включаются заново при переходе).',[[(ADM.dbg?'Скрыть':'Показать')+' FPS и координаты',()=>{ADM.dbg=!ADM.dbg;$('admhud').style.display=ADM.dbg?'block':'none';closeMenu()}],['Слой: оси дорог OSM',()=>{admLayer('roads');closeMenu()}],['Слой: контуры домов',()=>{admLayer('bld');closeMenu()}],['Слой: маршруты пешеходов',()=>{admLayer('paths');closeMenu()}],['Слой: лавочки',()=>{admLayer('bench');closeMenu()}],['Убрать слои',()=>{admLayer(null);closeMenu()}],['Назад',admMenu]])}
function admLayer(kind){if(ADM.lay){scene.remove(ADM.lay);ADM.lay=null}if(!kind)return;const tp=inCar?inCar.g.position:P.position,R2=250;const near=p=>p.some(q=>Math.abs(q[0]-tp.x)<R2&&Math.abs(q[1]-tp.z)<R2);const pos=[];const seg=(a,b,h)=>{pos.push(a[0],TH(a[0],a[1])+h,a[1],b[0],TH(b[0],b[1])+h,b[1])};
 const col={roads:0xff3b30,bld:0x00e5ff,paths:0xffd60a,bench:0x34c759}[kind];
 if(kind==='roads')for(const r of D.roads){if(!near(r.p))continue;for(let i=1;i<r.p.length;i++)seg(r.p[i-1],r.p[i],.4)}
 if(kind==='bld')for(const b of D.b){if(!near(b.p))continue;for(let i=0;i<b.p.length;i++)seg(b.p[i],b.p[(i+1)%b.p.length],.3)}
 if(kind==='paths')for(const w of PATHG.list){if(!near(w.p))continue;for(let i=1;i<w.p.length;i++)seg(w.p[i-1],w.p[i],.25)}
 if(kind==='bench')for(const q of BENCHES){if(Math.abs(q[0]-tp.x)>R2||Math.abs(q[1]-tp.z)>R2)continue;const y=TH(q[0],q[1]);pos.push(q[0],y,q[1],q[0],y+3,q[1])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const l=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:col,depthTest:false}));l.renderOrder=999;l.userData.dr=1;l.frustumCulled=false;scene.add(l);ADM.lay=l}
function admCity(){openMenu('ГОРОД',`Людей ${PEDS.length}, машин ${CARS.length}. Тревоги: ${S.alerts?'вкл':'выкл'}.`,[['Тревога сейчас',()=>{S.alerts=true;ALERT.next=absT();closeMenu()}],['Отбой тревоги',()=>{if(ALERT.on)ALERT.end=absT();closeMenu()}],[(S.alerts?'Выключить':'Включить')+' тревоги',()=>{S.alerts=!S.alerts;closeMenu()}],['Собрать людей и машины вокруг',()=>{LT=1;for(let k=0;k<30;k++){LT=1;lifeTick(0)}closeMenu();sub('Люди и машины подтянуты ближе.')}],['Вызвать полицию (розыск 2★)',()=>{S.wanted=2;closeMenu()}],['Назад',admMenu]])}
function admProg(){openMenu('ПРОГРЕСС',`Достижений: ${Object.keys(S.ach||{}).length}. Дом: ${S.home?S.home.ad+', '+S.home.fl+'-й этаж':'не указан'}.`,[['Сохранить сейчас',()=>{save();sub('Сохранено.');closeMenu()}],['Сменить дом',()=>homeMenuIngame()],...(S.home?[['Другой этаж (случайно)',()=>{S.home.fl=1+Math.floor(Math.random()*S.home.lv);save();admProg()}]]:[]),['Сбросить сохранение',()=>{if(confirm('Удалить сохранение и начать заново?')){try{localStorage.removeItem(KEY)}catch(e){}location.reload()}}],['Назад',admMenu]])}
function admNoteMenu(){const L=admNotes();openMenu('ПОМЕТКИ',L.length?`Пометок: ${L.length}. «Скопировать» — весь список в буфер, вставьте его в чат.`:'Пометок пока нет. Встаньте на место и добавьте пометку — запишутся координаты и улица.',[['Добавить пометку здесь',()=>{const tp=inCar?inCar.g.position:P.position;const t=prompt('Что здесь не так?','');if(!t)return;L.push({x:+tp.x.toFixed(1),z:+tp.z.toFixed(1),where:($('where')&&$('where').textContent||'').split(' · ')[0],t,at:new Date().toISOString().slice(0,16)});try{localStorage.setItem('kh-notes',JSON.stringify(L))}catch(e){}admNoteMenu()}],
  ['Скопировать список',()=>{const txt=L.map((n,i)=>`${i+1}. (${n.x}, ${n.z}) ${n.where||''} — ${n.t}`).join('\n');try{navigator.clipboard.writeText(txt);sub('Список скопирован.')}catch(e){prompt('Скопируйте:',txt)}}],['Очистить',()=>{try{localStorage.removeItem('kh-notes')}catch(e){}admNoteMenu()}],['Назад',admMenu]])}
function admHud(dt){if(!ADM.dbg)return;ADM.fc++;ADM.ft+=dt;if(ADM.ft>=.5){ADM.fps=Math.round(ADM.fc/ADM.ft);ADM.fc=0;ADM.ft=0}const tp=inCar?inCar.g.position:P.position;$('admhud').textContent=`${ADM.fps} FPS · x ${tp.x.toFixed(1)} z ${tp.z.toFixed(1)} y ${tp.y.toFixed(1)} · ${QUAL.lv}`}
/* новий гравець: персонаж → де живе (адреса) → де почати: удома або біля знакового місця */
function homeStep(){homeMenu(()=>heroMenu(homeStep),true)}
function startMenu(){if(!S.home){homeStep();return}openMenu('ГДЕ НАЧАТЬ?',(HERO.name?esc(HERO.name)+', в':'В')+'ыберите, где начать игру.',[['🏠 Дома',()=>begin(null,'home'),0,S.home.ad]].concat(SPOTS.filter(([k])=>k==='derzh'||k==='nik'||k==='opera'||spotXZ(k)).map(([k,t,d])=>[t,()=>begin(null,k),0,d])).concat([['Сменить адрес дома',()=>homeStep(),1],['Назад к персонажу',()=>heroMenu(homeStep),1]]))}
const k_inLake=(x,z)=>{const p=D.lake.p;let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const STARTS={nik:{t:'Вы на площади перед ТРЦ «Никольский». E у входа — зайти внутрь.'},derzh:{t:'Площадь Свободы, у метро «Держпром». M — карта, F — машина, E — выбрать действие.'},opera:{t:'Оперный театр (ХНАТОБ), сад Шевченко рядом. M — карта, F — машина, E — выбрать действие.'}};

// упрощение контура (Рамер–Дуглас–Пекер), чтобы фото-фасад не дробился на мелких отрезках OSM
function simplifyPoly(p,eps){const rdp=(a,i0,i1,out)=>{let dm=0,k=-1;const A=a[i0],B=a[i1],dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz)||1e-9;for(let i=i0+1;i<i1;i++){const d=Math.abs((a[i][0]-A[0])*dz-(a[i][1]-A[1])*dx)/L;if(d>dm){dm=d;k=i}}if(dm>eps){rdp(a,i0,k,out);rdp(a,k,i1,out)}else out.push(A)};
 let far=0,fd=0;for(let i=1;i<p.length;i++){const d=Math.hypot(p[i][0]-p[0][0],p[i][1]-p[0][1]);if(d>fd){fd=d;far=i}}const a=p.concat([p[0]]),out=[];rdp(a,0,far,out);rdp(a,far,a.length-1,out);return out.length>=3?out:p}
// «Градусник» на Сумской, 1: светодиодный термометр и часы на южном фасаде (по фото Shev.vl.vas, 2015; на месте в 2025 — telegraf.com.ua)
const PLANE=new THREE.PlaneGeometry(1,1);let GRAD=null;window.TEMP_C=window.TEMP_C??-1;
/* верхні два поверхи світло-сірі (фото) + банер на даху «Харків – місто героїв!» над фасадом до майдану Конституції */
/* фасад будинку в бік dir: найдовша безперервна ділянка ребер з зовнішньою нормаллю ≈ dir → центр, напрям, довжина */
function facadeRun(p,dx,dz){const E=[];for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<.5)continue;let nx=-(C[1]-A[1])/L,nz=(C[0]-A[0])/L;if(pip((A[0]+C[0])/2+nx*.3,(A[1]+C[1])/2+nz*.3,p)){nx=-nx;nz=-nz}E.push({A,C,L,nx,nz,ok:nx*dx+nz*dz>.75})}
 let best=null,cur=[];const runs=[];for(const e of E.concat(E)){if(e.ok)cur.push(e);else{if(cur.length)runs.push(cur);cur=[]}}if(cur.length)runs.push(cur);for(const r of runs){const L=r.reduce((s2,e)=>s2+e.L,0);if(!best||L>best.L)best={L,r}}if(!best)return null;
 const r=best.r,A=r[0].A,C=r[r.length-1].C,L=Math.hypot(C[0]-A[0],C[1]-A[1]);let nx=0,nz=0;for(const e of r){nx+=e.nx*e.L;nz+=e.nz*e.L}const nl=Math.hypot(nx,nz);return{cx:(A[0]+C[0])/2,cz:(A[1]+C[1])/2,ux:(C[0]-A[0])/L,uz:(C[1]-A[1])/L,nx:nx/nl,nz:nz/nl,L}}
function facGroup(f,y){const g=new THREE.Group();g.position.set(f.cx,(EXB||0)+y,f.cz);/* локально: x — уздовж фасаду, z — назовні */g.rotation.y=Math.atan2(f.nx,f.nz);if(f.ux*Math.cos(g.rotation.y)-f.uz*Math.sin(g.rotation.y)<0){}g.userData.dr=1;scene.add(g);return g}
const segShape=(w,h0,rise)=>{const sh=new THREE.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(w/2,h0);const R=(w*w/4+rise*rise)/(2*rise);sh.absarc(0,h0+rise-R,R,Math.asin((w/2)/R)*0+Math.PI/2-Math.asin((w/2)/R),Math.PI/2+Math.asin((w/2)/R),false);sh.lineTo(-w/2,0);return sh};
function mk24(b){const f=facadeRun(b.p,-1,0);if(!f)return;const g=facGroup(f,b.h-.2),CR=mat(0xf3ead3),TR=mat(0xfaf5e8);const w=Math.min(f.L*.6,22);
 const ex=(sh,d,m,z)=>{const geo=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:24});const o=new THREE.Mesh(geo,m);o.position.z=z;g.add(o);return o};
 ex(segShape(w+.8,.9,2.6),.5,TR,-.35);ex(segShape(w,.7,2.3),.5,CR,-.2);
 /* мозаїчне панно — абстрактна дрібна смальта теплих тонів (саме зображення не відтворюємо) */const mt=canvasTex(512,128,(q,W2,H2)=>{for(let y=0;y<H2;y+=4)for(let x=0;x<W2;x+=4){const v=180+Math.random()*50|0;q.fillStyle=`rgb(${v},${v-12+Math.random()*10|0},${v-40})`;q.fillRect(x,y,4,4)}q.fillStyle='rgba(90,120,160,.35)';for(let k=0;k<5;k++)q.fillRect(60+k*95,30+Math.random()*30,30,60)});
 const pn=new THREE.Mesh(new THREE.PlaneGeometry(w*.82,1.6),new THREE.MeshLambertMaterial({map:mt}));pn.position.set(0,1.05,.32);g.add(pn);
 for(const sx of[-1,1]){mesh(BOX,CR,sx*(w/2+.9),1.6,0,1.6,3.6,1.2,g);mesh(BOX,TR,sx*(w/2+.9),3.5,0,1.9,.3,1.4,g);const pr=mesh(BOX,TR,sx*(w/2+.9),1.9,.75,.7,1.4,.6,g);pr.rotation.x=.35}/* пілони з «носами кораблів» */
 const bl=mesh(BOX,mat(0x4f86b8),0,-1.55,.12,f.L*.8,.22,.06,g)}
function mk28(b){const f=facadeRun(b.p,-1,0);if(!f)return;const g=facGroup(f,b.h-.2),TR=mat(0xfbf8ef),CR=mat(0xefe6d0);const ex=(sh,d,m,z)=>{const o=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:20}),m);o.position.z=z;g.add(o);return o};
 ex(segShape(9,1.6,1.6),.6,CR,-.3);ex(segShape(9.8,1.4,1.8),.3,TR,-.45);const ov=new THREE.Mesh(new THREE.CircleGeometry(.5,20),mat(0x2a3138));ov.scale.set(1.5,1,1);ov.position.set(0,1.55,.32);g.add(ov);const ring=new THREE.Mesh(new THREE.TorusGeometry(.52,.08,6,20),TR);ring.scale.set(1.5,1,1);ring.position.set(0,1.55,.34);g.add(ring);
 for(const sx of[-1,1])mesh(BOX,TR,sx*4.9,.9,0,.5,1.8,.7,g);/* балюстрада-аттик по краях */mesh(BOX,TR,0,.45,.05,f.L*.9,.9,.4,g);
 /* червоний цоколь ~0,7 м */const rm=new THREE.MeshLambertMaterial({color:0xb4564c,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});extrude(b.p,0,.7,[rm,rm])}
function oda64(b){const f=facadeRun(b.p,-1,0);if(!f)return;const g=facGroup(f,b.h-.1),ST=mat(0xcfc3a7),DK=mat(0xb5a888);
 mesh(BOX,ST,0,.6,0,12,1.2,2.4,g);/* герб — тризуб на щиті (державний символ), камінь */const tt=canvasTex(128,160,(q,W2,H2)=>{q.fillStyle='#cfc3a7';q.fillRect(0,0,W2,H2);q.strokeStyle='#8f8470';q.lineWidth=6;q.strokeRect(8,8,W2-16,H2-30);q.fillStyle='#8f8470';q.fillRect(60,26,8,90);q.fillRect(30,40,8,60);q.fillRect(90,40,8,60);q.fillRect(30,96,68,8);q.beginPath();q.moveTo(30,40);q.lineTo(64,24);q.lineTo(98,40);q.lineWidth=5;q.stroke()});
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(1.8,2.3),new THREE.MeshLambertMaterial({map:tt}));sh.position.set(0,2.4,1.21);g.add(sh);mesh(BOX,ST,0,2.4,.9,2.1,2.6,.6,g);
 for(const sx of[-1,1])for(let k=0;k<4;k++){const fl=mesh(BOX,k%2?ST:DK,sx*(1.6+k*1.2),2.1+(3-k)*.35,.3+k*.1,.9,2.8-k*.4,.25,g);fl.rotation.z=-sx*(.25+k*.18)}/* стяги віялом */
 mesh(CYL8,mat(0x9aa0a6),0,5.2,.9,.07,4.2,.07,g);const flg=new THREE.Group();flg.position.set(.75,6.6,.9);g.add(flg);mesh(BOX,new THREE.MeshLambertMaterial({color:0x0057b7}),0,.3,0,1.4,.5,.03,flg);mesh(BOX,new THREE.MeshLambertMaterial({color:0xffd700}),0,-.2,0,1.4,.5,.03,flg);
 /* три входи з темно-червоними порталами й світлими дверима — у центрі фасаду */const g0=facGroup(f,0);for(const sx of[-6,0,6]){mesh(BOX,mat(0x6e2a22),sx,1.9,.25,2.6,3.8,.5,g0);mesh(BOX,mat(0xc8a25a),sx,1.5,.52,1.6,2.9,.06,g0)}}
function skov42(b){const p=b.p,H=b.h,gf=3.6,att=.9,nf=Math.max(1,Math.round((H-gf-att)/3.2)),fh=(H-gf-att)/nf;
 /* заокруглений ріг з OSM (вершини 14–18): центр — описане коло трьох точок */const P=[p[14],p[16],p[18]];const[ax,az]=P[0],[bx,bz]=P[1],[cx,cz]=P[2];const dd=2*(ax*(bz-cz)+bx*(cz-az)+cx*(az-bz));if(Math.abs(dd)<1e-6)return;
 const ox=((ax*ax+az*az)*(bz-cz)+(bx*bx+bz*bz)*(cz-az)+(cx*cx+cz*cz)*(az-bz))/dd,oz=((ax*ax+az*az)*(cx-bx)+(bx*bx+bz*bz)*(ax-cx)+(cx*cx+cz*cz)*(bx-ax))/dd,r=Math.hypot(ax-ox,az-oz);if(!(r>1&&r<15))return;
 let a0=Math.atan2(ax-ox,az-oz),a1=Math.atan2(cx-ox,cz-oz);let da=a1-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
 const ring=(r0,r1,k)=>{const out=[],inn=[];for(let i=0;i<=k;i++){const a=a0+da*i/k;out.push([ox+Math.sin(a)*r1,oz+Math.cos(a)*r1]);inn.push([ox+Math.sin(a)*r0,oz+Math.cos(a)*r0])}return out.concat(inn.reverse())};
 const SL=mat(0xd6d7d4),y0=EXB||0;const slab=ring(r-.15,r+1.0,14);for(let f=0;f<nf;f++){const y=gf+f*fh-.02;extrude(slab,y,y+.18,[SL,SL])}
 /* барабан над дахом із карнизом-сухариками */const cap=[[ox,oz]].concat(ring(0,r+.25,14).slice(0,15));extrude(cap,H-.1,H+1.5,[SL,mat(0xd0d1ce)]);const cor=ring(r+.1,r+.55,14);extrude(cor,H+1.3,H+1.6,[SL,SL]);
 for(let i=0;i<=24;i++){const a=a0+da*i/24,q=[ox+Math.sin(a)*(r+.32),oz+Math.cos(a)*(r+.32)];mesh(BOX,SL,q[0],y0+H+1.18,q[1],.14,.16,.14,null).rotation.y=a}}
function bankTop(b){const p=b.p,H=b.h,gf=5.6,att=.9,nf=Math.max(1,Math.round((H-gf-att)/3.8)),fh=(H-gf-att)/nf;let cx=0,cz=0;for(const q of p){cx+=q[0];cz+=q[1]}cx/=p.length;cz/=p.length;
 const gm=new THREE.MeshLambertMaterial({color:0xd3d4d1,map:plasterT(),polygonOffset:true,polygonOffsetFactor:-.5,polygonOffsetUnits:-1});extrude(p,gf+2*fh-.1,H-.06,[gm,gm]);
 let zmax=-1e9;for(const q of p)zmax=Math.max(zmax,q[1]);let best=null,bl=0;for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L>bl&&(A[1]+C[1])/2>zmax-8&&Math.abs(C[0]-A[0])/L>.85){bl=L;best=[A,C]}}if(!best)return;
 const[A,C]=best,L=bl,ux=(C[0]-A[0])/L,uz=(C[1]-A[1])/L;let nx=-uz,nz=ux;if(pip((A[0]+C[0])/2+nx*.5,(A[1]+C[1])/2+nz*.5,p)){nx=-nx;nz=-nz}
 const W=Math.min(L*.72,17),t=canvasTex(1024,170,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#1d63b5');gr.addColorStop(.55,'#2a77c4');gr.addColorStop(.62,'#f5d21a');gr.addColorStop(1,'#f2cc14');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#2f8a3a';g.fillRect(28,30,110,110);g.fillStyle='#f3d34a';g.font='bold 64px sans-serif';g.fillText('🐎',44,112);g.fillStyle='#fff';g.font='600 86px sans-serif';g.textBaseline='middle';g.fillText('Харків – місто героїв!',165,h/2+4)});
 const y0=EXB||0,mx=(A[0]+C[0])/2-nx*2.2,mz=(A[1]+C[1])/2-nz*2.2;const g=new THREE.Group();g.position.set(mx,y0+H,mz);g.rotation.y=Math.atan2(nx,nz);g.userData.dr=1;scene.add(g);
 mesh(PLANE,new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide}),0,1.9,0,W,W*170/1024,1,g,true);mesh(BOX,mat(0x3a3d40),0,1.9,-.08,W+.2,W*170/1024+.2,.1,g);for(const sx of[-.35,0,.35])mesh(BOX,mat(0x4a4d50),sx*W,.6,-.5,.12,1.4,.12,g)}
function gradusnyk(b,G1,TH1){const p=b.p;let zmax=-1e9;for(const q of p)zmax=Math.max(zmax,q[1]);
 // южный фасад (на майдан Конституції): почти горизонтальные стены у самого южного края; градусник — на 58% его длины с запада (по фото)
 const E=[];for(let i=0;i<p.length;i++){const A=p[i],C=p[(i+1)%p.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L>2&&Math.abs(C[0]-A[0])/L>.85&&(A[1]+C[1])/2>zmax-8)E.push(A[0]<C[0]?[A,C]:[C,A])}
 let x0=1e9,x1=-1e9;for(const[A,C]of E){x0=Math.min(x0,A[0]);x1=Math.max(x1,C[0])}const xt=x0+(x1-x0)*.58;let a=E[0][0],c=E[0][1];for(const[A,C]of E)if(xt>=A[0]&&xt<=C[0]){a=A;c=C}
 const L=Math.hypot(c[0]-a[0],c[1]-a[1]);let nx=(c[1]-a[1])/L,nz=-(c[0]-a[0])/L;const t=(xt-a[0])/(c[0]-a[0]);
 const mx=a[0]+(c[0]-a[0])*t,mz=a[1]+(c[1]-a[1])*t;const cx=p.reduce((s,q)=>s+q[0],0)/p.length,cz=p.reduce((s,q)=>s+q[1],0)/p.length;if((mx+nx-cx)**2+(mz+nz-cz)**2<(mx-cx)**2+(mz-cz)**2){nx=-nx;nz=-nz}
 const y0=EXB||0,g=new THREE.Group();g.position.set(mx+nx*.3,y0,mz+nz*.3);g.rotation.y=Math.atan2(nx,nz);g.userData.dr=1;scene.add(g);
 const top=G1+TH1*.82,bot=G1+.1,H=top-bot;
 mesh(BOX,mat(0x55595c),-.35,bot+H/2,-.05,.35,H,.4,g);// тёмное крепление
 mesh(BOX,mat(0xe9e6df),.12,bot+H/2,0,.75,H,.45,g);// белый корпус
 const tick=canvasTex(64,512,(q,w,h)=>{q.fillStyle='#f2efe8';q.fillRect(0,0,w,h);q.fillStyle='#6d6a66';for(let i=0;i<=26;i++){const y=8+i*(h-16)/26;q.fillRect(i%5?40:34,y,w,i%5?2:3)}},true);
 mesh(PLANE,new THREE.MeshLambertMaterial({map:tick}),.12,bot+H/2,.231,.72,H,1,g,true);
 const col=mesh(PLANE,new THREE.MeshBasicMaterial({color:0xff3a32}),.04,bot,.236,.2,1,1,g,true);
 mesh(PLANE,new THREE.MeshBasicMaterial({color:0x5a1a18}),.04,bot+H/2,.233,.2,H,1,g,true);
 // часы под термометром
 const cy=G1-.75;const face=canvasTex(128,128,(q,w,h)=>{q.fillStyle='#f4f1ea';q.beginPath();q.arc(64,64,60,0,7);q.fill();q.lineWidth=4;q.strokeStyle='#4a4743';q.stroke();q.fillStyle='#3a3835';for(let i=0;i<12;i++){const a=i*Math.PI/6;q.fillRect(64+Math.sin(a)*50-2,64-Math.cos(a)*50-(i%3?3:6),4,i%3?6:12)}},true);
 const fm=new THREE.MeshLambertMaterial({map:face,transparent:true,alphaTest:.5});mesh(PLANE,fm,.12,cy,.27,1.25,1.25,1,g,true);
 mesh(CYL||BOX,mat(0x8f8a82),.12,cy,.12,.66,.24,.66,g).rotation.x=Math.PI/2;
 const hand=(len,w)=>{const h=new THREE.Group();h.position.set(.12,cy,.29);g.add(h);mesh(BOX,mat(0x222222),0,len/2,0,w,len,.02,h,true);return h};
 GRAD={col,bot,H,hh:hand(.34,.05),hm:hand(.52,.035)};gradTick()}
function gradTick(){if(!GRAD)return;const T=Math.max(-30,Math.min(40,window.TEMP_C));const f=.05+.9*(T+30)/70;GRAD.col.scale.y=GRAD.H*f;GRAD.col.position.y=GRAD.bot+GRAD.H*f/2;
 const m=S.t%60,hr=(S.t/60)%12;GRAD.hm.rotation.z=-m/60*Math.PI*2;GRAD.hh.rotation.z=-hr/12*Math.PI*2}
// ===== KHARKIV WORLD PACK: укрытия, локации, задания, репутация, журнал =====
const KW=window.KharkivWorld;let KWC=null,KWst=null,kwAcc=0,kwAlertAcc=0,kwNearLm=null;const JLOG=[];
const KWKX=()=>111320*Math.cos(D.lat0*Math.PI/180);
function kwLL(x,z){return{lat:D.lat0-z/110540,lng:D.lon0+x/KWKX()}}
function kwXZ(lat,lng){return{x:(lng-D.lon0)*KWKX(),z:-(lat-D.lat0)*110540}}
function kwInMap(p){const q=kwXZ(p.lat,p.lng);return q.x>BX1&&q.x<BX2&&q.z>BZ1&&q.z<BZ2}
function jlog(t){JLOG.push({t,at:Date.now(),d:'День '+S.day+' '+String(Math.floor(S.t/60)).padStart(2,'0')+':'+String(Math.floor(S.t%60)).padStart(2,'0')});if(JLOG.length>60)JLOG.shift();drawJlog();try{localStorage.setItem(KEY+'-jlog',JSON.stringify(JLOG.slice(-60)))}catch(e){}}
function drawJlog(){const el=$('jlog');if(!el)return;const now=Date.now();el.innerHTML=JLOG.slice(-4).map(j=>`<div style="opacity:${Math.max(0,1-(now-j.at)/14000)}">${esc(j.t)}</div>`).join('')}
function kwSyncIn(){const tp=inCar?inCar.g.position:P.position;const ll=kwLL(tp.x,tp.z);Object.assign(KWst,{lat:ll.lat,lng:ll.lng,money:S.money,day:S.day,minutesOfDay:Math.floor(S.t),isAlert:!!(ALERT&&ALERT.on)})}
function kwSyncOut(){S.money=Math.round(KWst.money);S.rep=KWst.reputation;S.kwq=KWst.activeQuest;if(KWst.day!==S.day||Math.floor(S.t)!==KWst.minutesOfDay){S.day=KWst.day;S.t=KWst.minutesOfDay+(S.t%1)}kwHud();save()}
function kwTarget(){const q=KWst&&KWst.activeQuest;if(!q)return null;const id=q.stage==='pickup'?q.pickupId:q.dropoffId;return KW.LANDMARKS.concat(KW.SHELTERS).find(p=>p.id===id)||null}
function kwGps(){const t=kwTarget();if(!t){if(S.wp&&S.wp.kw)setWp(null);return}const q=kwXZ(t.lat,t.lng);setWp({x:q.x,z:q.z,n:t.name,kw:1})}
function kwHud(){if(!KWst)return;$('rep').textContent='Репутация ★'+(+KWst.reputation).toFixed(2);const q=KWst.activeQuest;if(!q){$('qline').textContent='';return}const t=kwTarget();const left=q.deadlineTotalMinutes-(S.day*1440+Math.floor(S.t));
 let d='';if(t){const p=kwXZ(t.lat,t.lng);const tp=inCar?inCar.g.position:P.position;d=' · '+Math.round(Math.hypot(p.x-tp.x,p.z-tp.z))+' м'}$('qline').textContent=`Задание: ${q.title} → ${t?t.name:''}${d} · осталось ${Math.max(0,left)} мин`}
// расширение от Гемини: дубли с паком объединяем, новые точки и задания добавляем
const KW_ALIAS={shevchenko_garden_ext:'shevchenko_garden',derzhprom_ext:'derzhprom',maidan_konstytutsii:'constitution_sq',dzerkalnyi_strumin:'dzerkalnyi_strumin'};
const KW_SKIPACT={garden_coffee:1};
function kwMergeExt(){const E=window.KharkivWorldExt;if(!E||KW.extMerged)return;KW.extMerged=1;
 const cs=KW.LANDMARKS.find(l=>l.id==='constitution_sq');if(cs){cs.lat=49.99240;cs.lng=36.23090}// центр площади по OSM
 for(const l of E.LANDMARKS){const id=KW_ALIAS[l.id];const ex=id&&KW.LANDMARKS.find(x=>x.id===id);
  if(ex){for(const a of l.actions)if(!KW_SKIPACT[a.id]&&!ex.actions.some(b=>b.id===a.id))ex.actions.push(a);ex.source=ex.source||l.source}
  else if(!KW.LANDMARKS.some(x=>x.id===l.id))KW.LANDMARKS.push(l)}
 for(const q of E.QUEST_TEMPLATES){if(KW.QUEST_TEMPLATES.some(x=>x.id===q.id))continue;KW.QUEST_TEMPLATES.push(Object.assign({},q,{pickupId:KW_ALIAS[q.pickupId]||q.pickupId,dropoffId:KW_ALIAS[q.dropoffId]||q.dropoffId}))}}
function kwInit(){
 kwMergeExt();
 // укрытия ставим на реальные входы в метро из OpenStreetMap (если есть в пределах 500 м), иначе остаются координаты модуля
 const M=Z.filter(q=>q.metro);for(const sh of KW.SHELTERS){const nm=sh.name.replace(/^.*«|».*$/g,'');const p0=kwXZ(sh.lat,sh.lng);let best=null,bd=500;for(const q of M){if(!(q.metro||'').includes(nm.split(' ').pop()))continue;const d=Math.hypot(q.x-p0.x,q.z-p0.z);if(d<bd){bd=d;best=q}}
  if(best){const ll=kwLL(best.x,best.z);sh.lat=ll.lat;sh.lng=ll.lng;sh.osm=true}sh.inMap=kwInMap(sh)}
 for(const lm of KW.LANDMARKS)lm.inMap=kwInMap(lm);
 KWst={reputation:S.rep!=null?S.rep:5,activeQuest:S.kwq||null};kwSyncIn();
 KWC=new KW.KharkivWorldController({state:KWst,onLog:t=>jlog(t),onStateChange:()=>kwSyncOut(),advanceMinutes:d=>{KWst.minutesOfDay+=d;while(KWst.minutesOfDay>=1440){KWst.minutesOfDay-=1440;KWst.day++}}});
 KWC._origAlert=KWC._checkAlertSafety.bind(KWC);KWC._checkAlertSafety=m=>{if(KWst.alertPen)return;const r0=KWst.reputation;KWC._origAlert(m);if(KWst.reputation<r0)KWst.alertPen=1};
 try{const j=JSON.parse(localStorage.getItem(KEY+'-jlog')||'[]');JLOG.length=0;j.forEach(x=>JLOG.push(Object.assign(x,{at:0})))}catch(e){}
 kwHud();kwGps()}
function kwTick(dt){gradTick();if(!KWC||!running)return;kwAcc+=dt;if(kwAcc<1)return;drawJlog();kwAcc=0;kwSyncIn();
 const was=KWst.activeQuest?KWst.activeQuest.stage+KWst.activeQuest.id:'';KWC._checkQuestProgress();const now=KWst.activeQuest?KWst.activeQuest.stage+KWst.activeQuest.id:'';if(was!==now){kwSyncOut();kwGps();if(!now&&was){const ok=JLOG.length&&/выполнено/.test(JLOG[JLOG.length-1].t);big(ok?'ЗАДАНИЕ ВЫПОЛНЕНО':'ЗАДАНИЕ ПРОВАЛЕНО',ok?'#7CFC5A':'#ff4040')}}
 // тревога игры ↔ тревога модуля
 if(ALERT.on&&!KWst.wasAlert){KWst.wasAlert=true;KWC.state.isAlert=false;KWC.triggerAlert(Math.round(Math.max(5,(ALERT.end||0)-absT())))}
 if(!ALERT.on&&KWst.wasAlert){KWst.wasAlert=false;KWC.clearAlert()}
 // штраф за тревогу вне укрытия — один раз за тревогу, после времени, нужного чтобы добежать до ближайшего метро
 if(ALERT.on){if(!kwAlertAcc){const ns=KW.findNearestShelter(KWst.lat,KWst.lng);KWst.alertGrace=Math.max(60,Math.min(240,ns.distanceMeters/4+20));KWst.alertPen=0}kwAlertAcc+=1;
  if(!KWst.alertPen&&kwAlertAcc>=KWst.alertGrace){KWst.alertPen=1;KWst.alertEndTotalMinutes=null;const ns=KW.findNearestShelter(KWst.lat,KWst.lng);if(ns.isInShelter)jlog('Тревогу переждали у укрытия: '+ns.shelter.name+'.');else{KWC._origAlert(3);kwSyncOut()}}}else{kwAlertAcc=0;KWst.alertPen=0}
 // подсказка у локаций модуля
 const tp=P.position;let lm=null;for(const l of KW.LANDMARKS){if(!l.inMap)continue;const p=kwXZ(l.lat,l.lng);if(Math.hypot(p.x-tp.x,p.z-tp.z)<30){lm=l;break}}
 if(lm!==kwNearLm){kwNearLm=lm;if(lm&&!inCar)sub('E — '+lm.name+': '+lm.actions.map(a=>a.label).join(', '))}kwHud()}
function kwLandmarkMenu(l){const open=KW.isLandmarkOpen(l,Math.floor(S.t));const qs=KWC.getAvailableQuests().filter(q=>q.pickupId===l.id);
 openMenu(l.name.toUpperCase(),esc(l.description)+(open?'':' <b>Сейчас закрыто</b> (часы работы '+l.openHours[0]+':00–'+l.openHours[1]+':00).'),
  l.actions.map(a=>[a.label,()=>{kwSyncIn();KWC.performLandmarkAction(l.id,a.id);kwSyncOut()},!open]).concat(qs.map(q=>['Взять задание: '+q.title,()=>{kwSyncIn();KWC.acceptQuest(q.id);kwSyncOut();kwGps()},!!KWst.activeQuest||!kwQuestOk(q),kwQuestNote(q)])).concat([['Задания Харькова',kwQuestMenu],['Уйти',null]]))}
function kwQuestOk(q){const ps=KW.LANDMARKS.concat(KW.SHELTERS);return[q.pickupId,q.dropoffId].every(id=>{const p=ps.find(x=>x.id===id);return p&&p.inMap})}
function kwQuestNote(q){if(!kwQuestOk(q))return 'точка за пределами нашей карты';return `₴${q.rewardMoney} · +${q.rewardRep}★ · ${q.deadlineMinutes} мин · нужна репутация ${q.minRep}★`}
function kwQuestMenu(){kwSyncIn();const a=KWst.activeQuest;const list=KWC.getAvailableQuests();const all=KW.QUEST_TEMPLATES;
 openMenu('ЗАДАНИЯ ХАРЬКОВА',a?`Сейчас: «${esc(a.title)}» — ${a.stage==='pickup'?'забрать':'доставить'}. ${esc(a.description)}`:'Выбери задание — метка GPS появится на карте.',
  (a?[['Отказаться от задания (−0.4★)',()=>{KWst.reputation=Math.max(0,+(KWst.reputation-.4).toFixed(2));jlog('Отказ от задания «'+a.title+'» (−0.4 ★).');KWst.activeQuest=null;kwSyncOut();kwGps()}]]:[])
  .concat(all.map(q=>[q.title,()=>{kwSyncIn();KWC.acceptQuest(q.id);kwSyncOut();kwGps()},!!a||!list.includes(q)||!kwQuestOk(q),list.includes(q)?kwQuestNote(q):'нужна репутация '+q.minRep+'★'])).concat([['Журнал событий',kwJournal],['Назад',null]]))}
function kwJournal(){openMenu('ЖУРНАЛ',JLOG.length?JLOG.slice(-14).reverse().map(j=>`<small>${esc(j.d)}</small> ${esc(j.t)}`).join('<br>'):'Пока пусто.',[['Закрыть',null]])}
function begin(sv,spot){
 if(sv){Object.assign(S,{alerts:sv.alerts!==false,money:sv.money,fo:sv.fo,en:sv.en,t:sv.t,day:sv.day,ach:sv.ach||{},delivered:sv.delivered||0,wanted:0,rep:sv.rep!=null?sv.rep:5,kwq:sv.kwq||null,inv:sv.inv||{},taxi:sv.taxi||null,home:sv.home||null,eggs:sv.eggs||{},myCar:sv.myCar||null});{let x=sv.x,z=sv.z;if(!(isFinite(x)&&isFinite(z))||(Math.abs(x+2600)<150&&Math.abs(z+2600)<150)){/* старе збереження з квартири — повертаємо на вулицю */const h=sv.home;x=h?h.x:0;z=h?h.z:0}P.position.set(x,0,z)}}
 else{Object.assign(S,{money:2000,fo:70,en:90,t:540,day:1,ach:{},delivered:0,wanted:0,rep:5,kwq:null,inv:{},eggs:{},myCar:null});try{localStorage.removeItem(KEY+'-jlog')}catch(e){}
  /* дім лишається, де б не почали */if(spot==='home'&&S.home){P.position.set(S.home.x,0,S.home.z);camYaw=Math.atan2(S.home.nx,S.home.nz);P.rotation.y=camYaw+Math.PI}else
  if(spot==='nik'&&NIK.door){const d=NIK.door;const[px,pz]=freeSpot(355+Math.sin(d[2])*4,1362.5+Math.cos(d[2])*4);P.position.set(px,0,pz);camYaw=Math.atan2(px-d[0],pz-d[1]);P.rotation.y=camYaw+Math.PI}
  else if(spot==='opera'){const o=(D.lm||[]).find(b=>/ХНАТОБ/.test(b.n))||{x:240,z:468};const[px,pz,a]=freeSpot(o.x+100,o.z+10);P.position.set(px,0,pz);camYaw=Math.atan2(px-o.x,pz-o.z);P.rotation.y=camYaw+Math.PI}
  else if(spot&&spot!=='derzh'&&spotXZ(spot)){const[x,z]=spotXZ(spot);let px,pz;for(let r=0;r<60;r+=3){let ok=false;for(let a=0;a<16&&!ok;a++){const qx=x+Math.sin(a/16*Math.PI*2)*r,qz=z+Math.cos(a/16*Math.PI*2)*r;if(!blocked(qx,qz,.6)&&!(D.lake&&k_inLake(qx,qz))&&roadDist(qx,qz)>.5){px=qx;pz=qz;ok=true}}if(ok)break}if(px==null){px=x;pz=z}P.position.set(px,0,pz);camYaw=Math.atan2(px-x,pz-z)||0;P.rotation.y=camYaw+Math.PI}
  else{const m=Z.find(q=>q.metro&&/Держпром/.test(q.metro))||Z.find(q=>q.metro)||{x:0,z:0};P.position.set(m.x,0,m.z+3);if(blocked(P.position.x,P.position.z,.4))P.position.set(m.x+3,0,m.z)}}
 for(const k in K)K[k]=0;applyHero(sv&&sv.hero);P.visible=true;running=true;tileTick(true);if(QUAL.lv!=='auto')qualApply(QUAL.lv);closeMenu();kwInit();homeZ();eggsInit();ttInit();if(!shopInit.done){shopInit.done=1;shopInit()}if(S.myCar){const tp=P.position;myCarSpawn(tp.x+6,tp.z+4)}for(const e of EGG.list)if(e.m)e.m.visible=!(S.eggs&&S.eggs[e.k]);save();sub((HERO.name?HERO.name+', ':'')+(sv?'с возвращением! M — карта, F — машина, E — выбрать действие.':(spot==='home'&&S.home?`Ваш дом: ${S.home.ad} (${S.home.fl}-й этаж). E у подъезда — зайти. Метка «Дом» на карте.`:STARTS[spot]?STARTS[spot].t:(SPOTS.find(q=>q[0]===spot)||[0,'Площадь Свободы'])[1]+'. M — карта, F — машина, E — выбрать действие.')))}
(async()=>{try{D=await loadCity()}catch(e){$('box').innerHTML='<h2>Ошибка</h2><p>Не удалось загрузить карту города (city.json): '+esc(String(e&&e.message||e))+'. Обнови страницу.</p>';return}
 $('ld').textContent='Строим город…';await new Promise(r=>setTimeout(r,30));
 build();lodBuildAll();for(const p of D.pts)if(p.t==="signal")SIG.push(p);{let eco=LITE||MOB;try{const v=localStorage.getItem('kh-eco');if(v==='1')eco=true;else if(v==='0'&&!LITE)eco=false}catch(e){}spawnTraffic(eco?80:150);spawnTraffic(3,true);spawnTrams();as2Buses();spawnPeds(eco?140:260)}spawnCops(10);console.timeEnd('build');LINO(scene);liftScene();chunkInstanced();collectSmall();bakeMap();freeStatic();
 const sv=loadSave();openMenu('ХАРЬКОВ','Настоящий центр города по карте OpenStreetMap: площадь Свободы, Госпром, Сумская, сад Шевченко. Зима, ₴2000 в кармане.',
  (sv?[['Продолжить ('+(sv.hero&&sv.hero.name?sv.hero.name+', ':'')+Math.floor(sv.money)+'₴, день '+sv.day+')',()=>begin(sv)]]:[]).concat([['Новая игра',()=>{S.home=null;heroMenu(homeStep)},0,'персонаж → где живёт → где начать']]));
 $('box').insertAdjacentHTML('beforeend','<p class="keys">WASD — идти / ехать · Shift — бег · мышь с зажатой кнопкой или двойной клик — камера · F — сесть / угнать · E — выбрать · ЛКМ — удар · Пробел — тормоз · M — карта · Esc — пауза</p>')})();
requestAnimationFrame(loop);
/* перевірка нової версії: раз на 3 хв читаємо version.json; якщо збірка новіша — плашка «Обновить» (прогрес зберігається) */
(function verWatch(){if(!window.__BUILD||location.protocol==='file:')return;let shown=false;const chk=()=>{if(shown||document.hidden)return;fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(!j||!j.v||j.v<=window.__BUILD||shown)return;shown=true;const d=document.createElement('div');d.id='upd';d.style.cssText='position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:99;background:#1b2530;color:#fff;border:2px solid #f2b705;border-radius:10px;padding:8px 12px;font:600 14px system-ui;display:flex;gap:10px;align-items:center;box-shadow:0 4px 14px #0008';d.innerHTML='Вышла новая версия игры <button style="background:#f2b705;border:0;border-radius:7px;padding:6px 10px;font:700 14px system-ui">Обновить</button><span style="cursor:pointer;opacity:.7;padding:0 4px">✕</span>';d.querySelector('button').onclick=()=>{try{if(running)save()}catch(e){}location.replace(location.pathname+'?v='+j.v)};d.querySelector('span').onclick=()=>d.remove();document.body.appendChild(d)}).catch(()=>{})};setTimeout(chk,8000);setInterval(chk,180000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()})})();
window.__topple=()=>{toppleSax();return KWst.reputation};window.__saxEnd=()=>{SAX.t=.999;crowdTick(.1)};window.__poezK=()=>POEZ.K.map(q=>[q[0],q[1],q[2],+roadDist(q[0],q[1]).toFixed(1)]);window.__poezT=()=>POEZ.TR;window.__med=()=>MEDIAN.map(m=>[m[0].length,m[1]]);window.__poez=()=>({n:POEZ.K&&POEZ.K.length,tr:POEZ.TR&&POEZ.TR.length,c:[POEZ.MX,POEZ.MZ]});window.__cp=(c,f,s,dt)=>carPhys(c,f,s,dt);window.__mv=(c,dt)=>moveCar(c,dt);window.__blk=(x,z,r)=>blocked(x,z,r);window.__ai=(c,dt)=>aiCar(c,dt);window.__nik=()=>({lift:NIK.lift,LY:NIK.LY,sax:SAX&&[SAX.x,SAX.z,SAX.down],crowd:CROWD.length,door:NIK.door});window.__game={S,P,CARS,Z,PEDS,ALERT,cam,scene,R,groundH,HZ_,get D(){return D},view(x,z,yaw,pitch){P.position.set(x,0,z);if(yaw!=null)camYaw=yaw;if(pitch!=null)camPitch=pitch}};
}
