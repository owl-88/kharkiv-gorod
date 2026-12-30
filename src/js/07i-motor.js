
// ===== звук звичайних (бензинових і дизельних) машин (owl 28–29.12: «нужно будет заняться озвучкой обычных машин», «Давай звук машин пересмотрим»).
// Синтез у браузері, без файлів. Як у справжньому потоці: мотор — серія спалахів циліндрів (частота росте з обертами, «тембр» вихлопу стоїть на місці),
// на ходу понад ~40 км/год головне — шум шин; кожна з кількох найближчих машин звучить окремо (своє місце в стерео, згасання з відстанню, Доплер при проїзді),
// дальні — загальний гул вулиці (07-people, без машин, що вже мають свій голос). Гудки — лише по ділу: стоїш перед машиною, підрізав, ДТП поруч, довгий затор.
// Тесла й Model Y (електромобілі) — як були (evTick у 07b): для них тут лише шини в потоці й тихе виття, без бензинового гулу. =====
/*AVZPURE*/
function avzRng(s){let a=(s>>>0)||1;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const AVZ_R0=1000;/* об/хв, на яких «записаний» буфер мотора: швидкість відтворення = оберти / 1000 */
/* буфер мотора: cycles робочих циклів (2 оберти) при AVZ_R0, у кожному cyl спалахів; у кожного циліндра своя сила — нерівність дає живе «бурчання», а не чистий тон.
   Імпульс вихлопу: швидкий фронт, спад кілька мс, відбиття від глушника; дизель — різкіший і з «клацанням» (стукіт форсунок ~2,8 кГц) */
function avzEngBuf(sr,o){o=o||{};const R=avzRng(o.seed||7),cyc=o.cycles||8,cyl=o.cyl||4,dz=!!o.diesel,Lc=Math.round(sr*120/AVZ_R0),N=Lc*cyc,x=new Float32Array(N);
 const bias=[];for(let k=0;k<cyl;k++)bias.push(.82+.36*R());const Lp=Math.floor(Lc/cyl*.95),tr=.0005,td=dz?.0032:.0055,tn=dz?.0016:.0028,ref=Math.round(sr*(dz?.0026:.0034));
 const cw=2*Math.PI*2800/sr,cr=Math.exp(-1/(sr*.0013)),c1=2*cr*Math.cos(cw),c2=-cr*cr;
 for(let c=0;c<cyc;c++)for(let k=0;k<cyl;k++){const p0=c*Lc+Math.round((k+(R()-.5)*.05)*Lc/cyl),A=bias[k]*(.86+.28*R());let y1=0,y2=0;
  for(let i=0;i<Lp;i++){const t=i/sr;let v=A*(Math.exp(-t/td)-Math.exp(-t/tr))+A*.38*(R()*2-1)*Math.exp(-t/tn);
   if(i>=ref){const t2=(i-ref)/sr;v-=A*.42*(Math.exp(-t2/td)-Math.exp(-t2/tr))}
   if(dz){const e=i<sr*.004?(R()*2-1):0;const y=e+c1*y1+c2*y2;y2=y1;y1=y;v+=A*.035*y}
   x[(p0+i+N)%N]+=v}}
 /* смуга: однополюсний низькочастотний фільтр по колу (двічі, щоб не було шва на стику петлі), потім без постійної складової і з однаковою гучністю */
 const fc=dz?5200:3000,a=1-Math.exp(-2*Math.PI*fc/sr);let y=0;for(let pass=0;pass<2;pass++)for(let i=0;i<N;i++){y+=a*(x[i]-y);if(pass)x[i]=y}
 let m=0;for(let i=0;i<N;i++)m+=x[i];m/=N;let s=0;for(let i=0;i<N;i++){x[i]-=m;s+=x[i]*x[i]}const g=.25/Math.sqrt(s/N||1);for(let i=0;i<N;i++)x[i]*=g;return x}
/* бруківка під колесом: удари камінців (~0,13 м між ними) при 10 м/с — 1 с петлі; відтворення = швидкість / 10 */
function avzCobBuf(sr,seed){const R=avzRng(seed||11),N=sr,x=new Float32Array(N);let p=0;while(p<N){const A=.4+.6*R(),L=Math.floor(sr*.016);let lp=0;for(let i=0;i<L;i++){const t=i/sr;lp+=.25*((R()*2-1)-lp);x[(p+i)%N]+=A*(lp*Math.exp(-t/.004)+.6*Math.sin(2*Math.PI*85*t)*Math.exp(-t/.007))}p+=Math.floor(sr/77*(.6+.8*R()))}
 let s=0;for(let i=0;i<N;i++)s+=x[i]*x[i];const g=.25/Math.sqrt(s/N||1);for(let i=0;i<N;i++)x[i]*=g;return x}
/* стартер: електромотор (~280 Гц з гармоніками) і такти стиску при прокручуванні (~7 разів за секунду), 0,75 с */
function avzStartBuf(sr,seed){const R=avzRng(seed||5),N=Math.floor(sr*.75),x=new Float32Array(N);let ph=0,lp=0;for(let i=0;i<N;i++){const t=i/sr,f=250+50*Math.min(1,t/.3);ph+=f/sr;const w=Math.sin(2*Math.PI*ph)+.5*Math.sin(4*Math.PI*ph)+.25*Math.sin(6*Math.PI*ph);lp+=.08*((R()*2-1)-lp);
  const cmp=.5+.5*Math.pow(Math.sin(Math.PI*7*t),2),env=Math.min(1,t/.03)*Math.min(1,(N-i)/(sr*.05));x[i]=env*cmp*(.12*w+.9*lp)}return x}
/* двері: клацання замка й глухий удар (close) або лише клацання ручки (open) */
function avzDoorBuf(sr,close,seed){const R=avzRng(seed||3),N=Math.floor(sr*(close?.32:.12)),x=new Float32Array(N);let lp=0;for(let i=0;i<N;i++){const t=i/sr;let v=0;if(t<.004)v+=(R()*2-1)*.5*(1-t/.004);
  if(close){const t1=t-.01;if(t1>0){lp+=.12*((R()*2-1)-lp);v+=lp*1.4*Math.exp(-t1/.03)+.9*Math.sin(2*Math.PI*(62+40*Math.exp(-t1/.02))*t1)*Math.exp(-t1/.07)}}else{const t1=t-.05;if(t1>0&&t1<.004)v+=(R()*2-1)*.35}x[i]=v}return x}
/* оберти в потоці: ті самі передачі, що й у фізиці (5 ступенів), спокійний водій: вгору ~2300 (на розгоні ~3000), вниз ~1300; на першій до ~3 м/с — зчеплення/гідротрансформатор */
const AVZ_GR=[3.6,2.1,1.4,1.03,.82];
function avzAiRpm(st,v,a,diesel,bus){const idle=bus?650:diesel?760:820,up=bus?(a>.4?1900:1600):diesel?(a>.6?2600:1900):(a>.6?3000:2300),dn=bus?900:diesel?1150:1300,rw=bus?.5:.32,fd=bus?5.2:diesel?3.7:4.1;
 let g=st.g||1;const r=gi=>v/rw*AVZ_GR[gi-1]*fd*9.549;while(g<5&&r(g)>up)g++;while(g>1&&r(g)<dn)g--;st.g=g;
 let rpm=Math.max(idle,r(g));if(g===1&&v<3&&a>.15)rpm=Math.max(rpm,idle+(bus?500:900)*Math.min(1,a/1.5)*(1-v/3)*.6+r(g)*.4);return rpm}
/* навантаження мотора 0..1: розгін — більше, рівний хід — трохи, скидання газу й гальмо — майже нуль (мотор гальмує, тихше й глухіше) */
function avzLoad(a){return a<-.3?.05:Math.max(.12,Math.min(1,.22+a/2))}
/* згасання з відстанню (точкове джерело: −6 дБ на подвоєння понад ~6 м) і «повітря та будинки» гасять верхи */
function avzAtt(d){return 1/(1+Math.max(0,d-1)/6)}
function avzAir(d){return Math.max(650,14000/(1+d/18))}
/* Доплер: vr — швидкість віддалення (м/с, + — віддаляється) */
function avzDop(vr){return Math.max(.9,Math.min(1.1,343/(343+vr)))}
/* рівні голосу машини (до відстані): мотор і шини. Бензин: на холостих тихо, на розгоні голосніше; шини ростуть зі швидкістю й понад ~40 км/год перекривають мотор */
function avzLevels(kind,v,rpm,L){const ev=kind==='ev',dz=kind==='diesel',bus=kind==='bus';const eng=ev?0:(bus?.11:dz?.075:.06)*(.45+.55*L)*(.7+.3*Math.min(2,rpm/3000));
 const tire=Math.min(bus?.09:.06,(bus?.0014:.0009)*Math.pow(Math.max(0,v),1.5));const whine=ev?Math.min(1,v/2.5)*(.004+.01*L):0;return{eng,tire,whine}}
/* сума голосів потоку не більша за cap — щоб юрба машин поруч не зливалась у кашу й не глушила все інше */
function avzMix(lv,cap){let s=0;for(const v of lv)s+=v;return s>cap?cap/s:1}
/* вибір машин, що звучать окремо: N найгучніших (бал = рівень × згасання); ті, що вже звучать, тримаються, доки в першій N+2 (без «перескоків» голосу) */
function avzPick(cands,N,cur){const s=cands.slice().sort((a,b)=>b.s-a.s);const top=s.slice(0,N+2),keep=new Set();for(const c of cur)if(c&&top.some(q=>q.id===c))keep.add(c);
 const out=[...keep];for(const q of s){if(out.length>=N)break;if(!keep.has(q.id)&&q.s>1e-4)out.push(q.id)}return out.slice(0,N)}
/* тони сигналу (Гц): два дискові сигнали; у великих — нижчі */
function avzHornF(kind){return kind==='bus'?[300,370]:kind==='diesel'?[380,465]:[420,510]}
/* чи сигналити (лише по ділу): blockHero — скільки с стоїть, бо попереду машина героя (герой теж стоїть); cut — герой підрізав (зазор < 5 м і зближення > 4 м/с);
   jam — скільки с стоїть за іншою машиною (світлофор до ~40 с — не сигналять); cd — пауза машини після останнього сигналу */
function avzHonkWant(o){if(o.cd>0)return 0;if(o.blockHero>2.5)return o.blockHero>8?2:1;if(o.cut)return 1;if(o.jam>45)return 3;return 0}
/*/AVZPURE*/
const AVZ={vo:[],own:null,made:0,ready:false,t:0,up:0,prev:null,hornCd:0,pkT:12,lis:null,rng:avzRng(29),v3:null,dbg:{own:null,voices:[],honks:0,doors:0,starts:0}};window.__avz=AVZ;
const avzR=()=>AVZ.rng();
function avzKind(c){const k=c.kind;if(k==='tram'||k==='troll')return null;if(typeof EVK==='function'&&EVK(k))return'ev';if(k==='bus'||k==='bus12')return'bus';if(k==='sprinter')return'diesel';return'petrol'}
function avzNode(f){AVZ.made++;return f()}
function avzBuf(x){const b=AC.createBuffer(1,x.length,AC.sampleRate);b.getChannelData(0).set(x);return b}
function avzSrc(buf,off){const s=avzNode(()=>AC.createBufferSource());s.buffer=buf;s.loop=true;/* зсув усередині петлі: Safari не завжди загортає зсув, довший за буфер */s.start(0,(off||0)%Math.max(.01,buf.duration));return s}
function avzF(type,f,q){const x=avzNode(()=>AC.createBiquadFilter());x.type=type;x.frequency.value=f;if(q!=null)x.Q.value=q;return x}
function avzG(v){const g=avzNode(()=>AC.createGain());g.gain.value=v||0;return g}
function avzPan(){try{if(AC.createStereoPanner)return avzNode(()=>AC.createStereoPanner())}catch(e){}return null}
/* один голос машини: два мотори (бензин і дизель, звучить один), шини, бруківка, виття електромобіля; own — ще впуск, вітер, «мокрий» шум, тертя шин при різкому гальмуванні */
function avzVoice(own){const B=AVZ.B,out=avzG(1),pan=own?null:avzPan();if(pan){out.connect(pan);pan.connect(AVZ.bus)}else out.connect(own?SND.M:AVZ.bus);
 const eP=avzSrc(B.petrol,avzR()*.9),eD=avzSrc(B.diesel,avzR()*.9),eB=avzSrc(B.bus,avzR()*.9),gP=avzG(0),gD=avzG(0),gB=avzG(0),hp=avzF('highpass',32,.7),pk=avzF('peaking',115,1),lp=avzF('lowpass',900,.8),air=avzF('lowpass',12000,.5),ge=avzG(0);
 pk.gain.value=5;eP.connect(gP);eD.connect(gD);eB.connect(gB);gP.connect(hp);gD.connect(hp);gB.connect(hp);hp.connect(pk);pk.connect(lp);lp.connect(ge);ge.connect(air);air.connect(out);
 const ro=avzSrc(SND.BR||SND.WH,avzR()*1.8),roF=avzF('lowpass',300,.7),roG=avzG(0);ro.connect(roF);roF.connect(roG);roG.connect(air);
 const cb=avzSrc(B.cob,avzR()*.9),cbF=avzF('lowpass',1600,.7),cbG=avzG(0);cb.connect(cbF);cbF.connect(cbG);cbG.connect(air);
 const v={out,pan,eng:[eP,eD,eB],eg:[gP,gD,gB],lp,air,ge,roF,roG,cb,cbF,cbG,car:null,fade:0,st:{g:1},lx:0,lz:0,lsp:0,acc:0,mir:{}};
 if(!own){const wo=avzNode(()=>AC.createOscillator());wo.type='sine';wo.frequency.value=200;wo.start();const wG=avzG(0);wo.connect(wG);wG.connect(air);v.wo=wo;v.wG=wG}
 else{const W=SND.WH;const it=avzSrc(W,.3),itF=avzF('bandpass',1500,1.2),itG=avzG(0);it.connect(itF);itF.connect(itG);itG.connect(out);
  const wi=avzSrc(W,.7),wiF=avzF('bandpass',600,.6),wiG=avzG(0);wi.connect(wiF);wiF.connect(wiG);wiG.connect(out);
  const hs=avzSrc(W,1.1),hsF=avzF('bandpass',3200,.8),hsG=avzG(0);hs.connect(hsF);hsF.connect(hsG);hsG.connect(out);
  const sc=avzSrc(W,1.5),scF=avzF('bandpass',950,1.1),scG=avzG(0);sc.connect(scF);scF.connect(scG);scG.connect(out);Object.assign(v,{itF,itG,wiF,wiG,hsF,hsG,scG,gear:0,shiftT:-9,lvx:0,brk:0})}
 return v}
/* iPhone (30.12, owl «Нету звука машины»): після згортання чи першого дотику контекст звуку створюється заново (newAC, 06-landmarks), а звуки міста (SND) перебудовуються самі.
   Голоси машин лишались прив'язаними до старого, закритого контексту — мотор, шини й сигнали мовчали до перезавантаження. Тепер голоси пам'ятають свій контекст і шину SND
   і перебудовуються разом із ними (автотест car_sound: «новий контекст») */
function avzReset(){try{if(AVZ.bus)AVZ.bus.disconnect()}catch(e){}for(const v of AVZ.vo.concat(AVZ.own?[AVZ.own]:[])){try{v.out.disconnect()}catch(e){}if(v.car)v.car._mv=0}
 AVZ.vo=[];AVZ.own=null;AVZ.bus=null;AVZ.B=null;AVZ.ready=false;AVZ.ac=null;AVZ.snd=null;AVZ.resets=(AVZ.resets||0)+1}
function avzInit(){if(AVZ.ready||!AC||!SND)return;const sr=AC.sampleRate;AVZ.ac=AC;AVZ.snd=SND;AVZ.B={petrol:avzBuf(avzEngBuf(sr,{cyl:4,seed:7})),diesel:avzBuf(avzEngBuf(sr,{cyl:4,diesel:1,seed:13})),bus:avzBuf(avzEngBuf(sr,{cyl:6,diesel:1,seed:17,cycles:6})),
  cob:avzBuf(avzCobBuf(sr,11)),start:avzBuf(avzStartBuf(sr,5)),dOpen:avzBuf(avzDoorBuf(sr,0,3)),dClose:avzBuf(avzDoorBuf(sr,1,4))};
 /* шина потоку з компресором — гучний сусід не «рве» звук, тихі не губляться */AVZ.bus=avzG(1);let cmp=null;try{cmp=avzNode(()=>AC.createDynamicsCompressor());cmp.threshold.value=-24;cmp.ratio.value=3;cmp.attack.value=.02;cmp.release.value=.25}catch(e){cmp=null}
 if(cmp){AVZ.bus.connect(cmp);cmp.connect(SND.M)}else AVZ.bus.connect(SND.M);
 AVZ.N=(typeof MOB!=='undefined'&&MOB)?2:4;for(let i=0;i<AVZ.N;i++)AVZ.vo.push(avzVoice(false));AVZ.own=avzVoice(true);AVZ.ready=true;AVZ.made0=AVZ.made;
 try{window.addEventListener('kh:crash',ev=>{const d=ev.detail||{};if(!(d.imp>6)||!d.car)return;const x=d.x!=null?d.x:d.car.g.position.x,z=d.z!=null?d.z:d.car.g.position.z;let n=0;
  for(const c of CARS){if(n>=2)break;if(!c.ai||c===d.car||c===d.other||!c.g.visible)continue;const k=avzKind(c);if(!k)continue;if(Math.hypot(c.g.position.x-x,c.g.position.z-z)>40)continue;if((c._hcd||0)>0)continue;c._hcd=12;n++;setTimeout(()=>{try{avzHonk(c,n>1?1:2)}catch(_){}},400+avzR()*900)}})}catch(_){}}
const avzSet=(p,v,t,tc)=>{try{p.setTargetAtTime(v,t,tc)}catch(e){}};
/* слухач: машина героя або герой; напрям камери — для стерео */
function avzListener(tp,dt){const L=AVZ.lis||(AVZ.lis={x:tp.x,z:tp.z,vx:0,vz:0});const k=Math.min(1,dt*6);L.vx+=((tp.x-L.x)/Math.max(dt,1e-3)-L.vx)*k;L.vz+=((tp.z-L.z)/Math.max(dt,1e-3)-L.vz)*k;L.x=tp.x;L.z=tp.z;
 if(!AVZ.v3&&typeof THREE!=='undefined')AVZ.v3=new THREE.Vector3();let fx=0,fz=-1;try{if(AVZ.v3&&typeof cam!=='undefined'){cam.getWorldDirection(AVZ.v3);const n=Math.hypot(AVZ.v3.x,AVZ.v3.z)||1;fx=AVZ.v3.x/n;fz=AVZ.v3.z/n}}catch(e){}L.fx=fx;L.fz=fz;return L}
/* швидкість і прискорення машини потоку (згладжені): з переміщення за кадр, не з c.sp — так працює й на поворотах і після телепорту */
function avzTrack(c,dt){const x=c.g.position.x,z=c.g.position.z;const T=c._mt||(c._mt={x,z,vx:0,vz:0,v:0,a:0,st:{g:1}});let jx=(x-T.x)/Math.max(dt,1e-3),jz=(z-T.z)/Math.max(dt,1e-3);if(jx*jx+jz*jz>40*40){jx=0;jz=0}
 const k=Math.min(1,dt*5);T.vx+=(jx-T.vx)*k;T.vz+=(jz-T.vz)*k;const v=Math.max(Math.abs(c.sp||0),0);const a=(v-T.v)/Math.max(dt,1e-3);T.a+=(Math.max(-8,Math.min(5,a))-T.a)*Math.min(1,dt*3);T.v=v;T.x=x;T.z=z;return T}
function avzTick(dt,tp){if(!AC||!SND)return;if(AVZ.ready&&(AVZ.ac!==AC||AVZ.snd!==SND))avzReset();if(!AVZ.ready)avzInit();if(!AVZ.ready)return;const t=AC.currentTime;AVZ.t+=dt;const inside=(typeof APT!=='undefined'&&APT.on)||(typeof MET!=='undefined'&&MET.on);
 const L=avzListener(tp,dt);if(AVZ.hornCd>0)AVZ.hornCd-=dt;
 /* машина героя: сів — двері й стартер, вийшов — двері, мотор глухне */if(AVZ.prev!==inCar){const pv=AVZ.prev;if(pv&&!pv.taxi){pv._run=0;avzDoor(pv.g.position.x,pv.g.position.z,1,false)}
  if(inCar&&!inCar.taxi){avzDoor(0,0,1,true);const k=avzKind(inCar);if(k&&k!=='ev'&&inCar._run!==1)avzStart(inCar);else AVZ.own.on=t}AVZ.prev=inCar}
 avzOwn(dt,t,inside);
 /* потік: кандидати в 130 м; заодно — сигнали по ділу */AVZ.up-=dt;const N=AVZ.N,upd=AVZ.up<=0;if(upd)AVZ.up=(typeof MOB!=='undefined'&&MOB)?1/15:1/30;
 const cands=[];const ownC=inCar;for(const c of CARS){if(c.ai)c._run=1;if(c===ownC||!c.g.visible)continue;if(!c.ai&&c._run!==1)continue;if(c._hcd>0)c._hcd-=dt;const k=avzKind(c);if(!k)continue;
  const dx=c.g.position.x-L.x,dz=c.g.position.z-L.z;if(Math.abs(dx)>130||Math.abs(dz)>130){c._mv=0;continue}const d=Math.hypot(dx,dz);if(d>130){c._mv=0;continue}const T=avzTrack(c,dt);
  if(c.ai)avzHonkLogic(c,dt,d);if(inside)continue;const rpm=avzAiRpm(T.st,T.v,T.a,k==='diesel',k==='bus'),Ld=avzLoad(T.a),lv=avzLevels(k,T.v,rpm,Ld);T.rpm=rpm;T.L=Ld;T.k=k;
  cands.push({id:c,s:(lv.eng+lv.tire+lv.whine)*avzAtt(d),d})}
 const cur=AVZ.vo.map(v=>v.car),pick=inside?[]:avzPick(cands,N,cur),dbgV=[];
 for(const v of AVZ.vo){if(v.car&&!pick.includes(v.car)){v.car._mv=0;v.car=null;v.fade=.12;for(const g of[v.ge,v.roG,v.cbG,v.wG])avzSet(g.gain,0,t,.03)}}
 for(const c of pick){if(AVZ.vo.some(v=>v.car===c))continue;const v=AVZ.vo.find(q=>!q.car);if(!v)break;v.car=c;c._mv=1;v.fresh=1}
 const lvs=[];for(const v of AVZ.vo){if(!v.car)continue;const c=v.car,T=c._mt,dx=c.g.position.x-L.x,dz=c.g.position.z-L.z,d=Math.max(.5,Math.hypot(dx,dz)),ux=dx/d,uz=dz/d;
  const vr=(T.vx-L.vx)*ux+(T.vz-L.vz)*uz,lv=avzLevels(T.k,T.v,T.rpm,T.L),at=avzAtt(d);v.lv=lv;v.at=at;v.d=d;v.vr=vr;v.ux=ux;v.uz=uz;lvs.push((lv.eng+lv.tire+lv.whine)*at)}
 const mix=avzMix(lvs,.11);AVZ.mix=mix;
 for(const v of AVZ.vo){if(v.fade>0)v.fade-=dt;if(!v.car||v.fade>0||(!upd&&!v.fresh))continue;const c=v.car,T=c._mt,lv=v.lv,at=v.at*mix,dop=avzDop(v.vr);const now=v.fresh;v.fresh=0;
  const rate=T.rpm/AVZ_R0*dop,ki=T.k==='bus'?2:T.k==='diesel'?1:0;for(let i=0;i<3;i++){if(now)v.eng[i].playbackRate.setValueAtTime(rate,t);else avzSet(v.eng[i].playbackRate,rate,t,.06);avzSet(v.eg[i].gain,i===ki&&T.k!=='ev'?1:0,t,now?.005:.05)}
  avzSet(v.ge.gain,lv.eng*at,t,now?.05:.08);avzSet(v.lp.frequency,260+1400*T.L+T.rpm*.15,t,.1);avzSet(v.air.frequency,avzAir(v.d),t,.1);
  const sett=typeof inSett==='function'&&inSett(c.g.position.x,c.g.position.z),wet=avzWet();avzSet(v.roF.frequency,(220+T.v*28)*(1+.5*wet),t,.2);avzSet(v.roG.gain,lv.tire*at*(sett?.55:1)*(1+.25*wet),t,.1);
  avzSet(v.cbG.gain,sett?Math.min(.05,T.v*.0045)*at:0,t,.1);avzSet(v.cb.playbackRate,Math.max(.05,T.v/10),t,.1);
  if(v.wG){avzSet(v.wG.gain,lv.whine*at,t,.1);avzSet(v.wo.frequency,(120+T.v*34)*dop,t,.08)}
  if(v.pan){const p=Math.max(-.8,Math.min(.8,(v.ux*-L.fz+v.uz*L.fx)*.8));avzSet(v.pan.pan,p,t,.05)}
  dbgV.push({kind:T.k,d:+v.d.toFixed(1),rpm:Math.round(T.rpm),rate:+rate.toFixed(3),eng:+(lv.eng*at).toFixed(4),tire:+(lv.tire*at).toFixed(4),dop:+dop.toFixed(3),sett:!!sett})}
 if(upd)AVZ.dbg.voices=dbgV;avzParking(dt,L,inside)}
function avzWet(){let w=0;try{if(typeof WX!=='undefined'&&WX)w=Math.max(w,WX.wet||0)}catch(e){}if(typeof WINTER!=='undefined'&&WINTER)w=Math.max(w,.45);return Math.min(1,w)}
/* мотор своєї машини (у салоні): оберти й газ з фізики (08 carPhys), перемикання передачі — коротке «провалювання», без газу — глухіше */
function avzOwn(dt,t,inside){const v=AVZ.own,c=inCar;const kill=()=>{for(const g of[v.ge,v.roG,v.cbG,v.itG,v.wiG,v.hsG,v.scG])avzSet(g.gain,0,t,.15)};
 if(!c||inside){kill();AVZ.dbg.own=null;return}const k=avzKind(c);if(!k||k==='ev'){kill();AVZ.dbg.own={kind:k||c.kind,ev:true};return}const tx=!!c.taxi,kk=tx?.6:1;
 const vx=Math.abs(c.vx!=null?c.vx:c.sp||0);let rpm,Ld;if(tx){const T=avzTrack(c,dt);rpm=avzAiRpm(T.st,T.v,T.a,k==='diesel',k==='bus');Ld=avzLoad(T.a)}else{rpm=c.rpm||800;const pin=c.pin||0;Ld=pin>0?.12+.88*pin:.04;
  if(c.gear!==v.gear){if(v.gear)v.shiftT=t;v.gear=c.gear}if(t-v.shiftT<.14)Ld=.03}
 /* стартер: перші ~0,8 с мотор не працює, потім «підхоплює» з перегазовкою до ~1400 */const st0=v.on||0,ts=t-st0;let eOn=1;if(v.starting){if(ts<.82)eOn=0;else{rpm=Math.max(rpm,(rpm||800)+650*Math.exp(-(ts-.82)/.35));if(ts>2.2)v.starting=0}}
 rpm*=1+.012*Math.sin(t*5.3)*Math.max(0,1-vx/3);/* холості трохи «пливуть» */
 const ki=k==='bus'?2:k==='diesel'?1:0;for(let i=0;i<3;i++){avzSet(v.eng[i].playbackRate,rpm/AVZ_R0,t,.035);avzSet(v.eg[i].gain,i===ki?1:0,t,.02)}
 const eng=kk*eOn*.075*(.5+.9*Ld)*(.75+.25*Math.min(2.2,rpm/2500));avzSet(v.ge.gain,eng,t,eOn?.06:.02);avzSet(v.lp.frequency,240+1500*Ld+rpm*.11,t,.06);avzSet(v.air.frequency,9000,t,.1);
 avzSet(v.itF.frequency,1100+rpm*.25,t,.05);avzSet(v.itG.gain,kk*eOn*.007*Ld*Math.min(2,rpm/3000),t,.05);
 const x=c.g.position.x,z=c.g.position.z,sett=typeof inSett==='function'&&inSett(x,z),off=typeof roadDist==='function'&&roadDist(x,z)>.6,wet=avzWet();
 avzSet(v.roF.frequency,(180+vx*22)*(1+.4*wet),t,.2);avzSet(v.roG.gain,kk*Math.min(.05,.0021*Math.pow(vx,1.25))*(sett?.6:1),t,.12);
 /* бруківка — дрібне «тр-р-р» по камінцях; по снігу поза дорогою — те саме, але глухо й повільніше (хрускіт) */avzSet(v.cbG.gain,kk*(sett?Math.min(.055,vx*.005):off&&typeof WINTER!=='undefined'&&WINTER?Math.min(.04,vx*.004):0),t,.1);avzSet(v.cb.playbackRate,Math.max(.05,sett?vx/10:vx/16),t,.1);avzSet(v.cbF.frequency,sett?1600:600,t,.2);
 avzSet(v.hsG.gain,kk*wet*Math.min(.022,vx*.0015),t,.2);avzSet(v.hsF.frequency,2600+vx*40,t,.3);avzSet(v.wiG.gain,kk*Math.min(.04,vx*vx*.00004),t,.3);avzSet(v.wiF.frequency,450+vx*22,t,.3);
 /* різке гальмування: шерхіт шин; зупинка після гальмування — легкий «клевок» кузова */const dec=(v.lvx-vx)/Math.max(dt,1e-3);v.lvx=vx;v.brk=dec>2.5?.6:Math.max(0,v.brk-dt);avzSet(v.scG.gain,!tx&&dec>5&&vx>3?Math.min(.02,(dec-5)*.004):0,t,.05);
 if(!tx&&vx<.3&&v.brk>0&&!v.clunk){v.clunk=1;avzOne(AVZ.B.dClose,.018,1,520,.55)}if(vx>1)v.clunk=0;
 AVZ.dbg.own={kind:k,rpm:Math.round(rpm),rate:+(rpm/AVZ_R0).toFixed(3),load:+Ld.toFixed(2),eng:+eng.toFixed(4),on:!!eOn,sett:!!sett,taxi:tx}}
function avzStart(c){const t=AC.currentTime,v=AVZ.own;v.on=t+.25;v.starting=1;AVZ.dbg.starts++;setTimeout(()=>{try{if(inCar===c)avzOne(AVZ.B.start,.05,1,3000)}catch(e){}},250)}
/* разовий звук (стартер, двері, «клевок») у загальну гучність; at — згасання, fc — фільтр */
function avzOne(buf,vol,at,fc,rate){if(!AC||!SND)return;const s=AC.createBufferSource();s.buffer=buf;if(rate)s.playbackRate.value=rate;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=fc||8000;const g=AC.createGain();g.gain.value=vol*(at==null?1:at);s.connect(f);f.connect(g);g.connect(SND.M);s.start();s.onended=()=>{try{g.disconnect()}catch(e){}}}
function avzDoor(x,z,close,inside){AVZ.dbg.doors++;const tp=inCar?inCar.g.position:P.position,d=inside?0:Math.hypot(x-tp.x,z-tp.z);const at=inside?.7:avzAtt(d);if(at<.03)return;avzOne(close?AVZ.B.dClose:AVZ.B.dOpen,.05,at,inside?1800:avzAir(d))}
/* сигнал: два тони-«пилки» з резонансом диска (~2,4 кГц) і легким перевантаженням — як справжній дисковий сигнал, а не квадрати; pat: 1 — коротко, 2 — двічі, 3 — довго */
function avzHornNodes(kind,t){const fr=avzHornF(kind),sh=AC.createWaveShaper(),cv=new Float32Array(256);for(let i=0;i<256;i++){const x=i/127.5-1;cv[i]=Math.tanh(2.6*x)}sh.curve=cv;
 const bp=AC.createBiquadFilter();bp.type='peaking';bp.frequency.value=2400;bp.Q.value=1.4;bp.gain.value=9;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4800;const pre=AC.createGain();pre.gain.value=.5;
 const os=fr.map((f,i)=>{const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f*(1+(avzR()-.5)*.01);o.connect(pre);o.start(t);return o});pre.connect(sh);sh.connect(bp);bp.connect(lp);return{os,out:lp}}
function avzHornAt(x,z,kind,pat){if(!AC||!SND)return;const tp=inCar?inCar.g.position:P.position,d=Math.hypot(x-tp.x,z-tp.z),at=avzAtt(d);if(at<.02)return;AVZ.dbg.honks++;const t=AC.currentTime;
 const segs=pat===3?[[0,1.1]]:pat===2?[[0,.18],[.28,.22]]:[[0,.28]];for(const[s0,len]of segs){const h=avzHornNodes(kind,t+s0),f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=avzAir(d);const g=AC.createGain();g.gain.setValueAtTime(0,t+s0);g.gain.linearRampToValueAtTime(.09*at,t+s0+.015);g.gain.setValueAtTime(.09*at,t+s0+len);g.gain.linearRampToValueAtTime(0,t+s0+len+.03);
  let pn=null;if(AVZ.lis&&AC.createStereoPanner){pn=AC.createStereoPanner();const ux=(x-tp.x)/(d||1),uz=(z-tp.z)/(d||1);pn.pan.value=Math.max(-.8,Math.min(.8,(ux*-AVZ.lis.fz+uz*AVZ.lis.fx)*.8))}
  h.out.connect(f);f.connect(g);if(pn){g.connect(pn);pn.connect(SND.M)}else g.connect(SND.M);for(const o of h.os)o.stop(t+s0+len+.05);h.os[0].onended=()=>{try{g.disconnect();if(pn)pn.disconnect()}catch(e){}}}}
function avzHonk(c,pat){avzHornAt(c.g.position.x,c.g.position.z,avzKind(c)||'petrol',pat)}
/* свій сигнал (H / 📯): звучить, поки тримаєш */function avzHornOwn(on){if(!AC||!SND)return null;const t=AC.currentTime;if(on){const h=avzHornNodes(inCar?avzKind(inCar)||'petrol':'petrol',t),g=AC.createGain();g.gain.value=0;g.gain.setTargetAtTime(.12,t,.01);h.out.connect(g);g.connect(SND.M);AVZ.dbg.honks++;return{g,o:h.os}}return null}
/* сигнали по ділу: стоїть, бо попереду стоїть машина героя; герой підрізав; довгий затор; ДТП поруч — у avzInit */
function avzHonkLogic(c,dt,d){if(d>90)return;const lb=c.lb,sp=Math.abs(c.sp||0);let blockHero=0,cut=false,jam=0;
 if(lb&&lb===inCar&&inCar){const hs=Math.abs(inCar.vx!=null?inCar.vx:inCar.sp||0);if(sp<.5&&hs<.5)c._bh=(c._bh||0)+dt;else c._bh=0;blockHero=c._bh;
  const gap=Math.hypot(inCar.g.position.x-c.g.position.x,inCar.g.position.z-c.g.position.z)-((c.L||4.5)+(inCar.L||4.5))/2;cut=gap<5&&sp-hs>4}else c._bh=0;
 if(lb&&typeof lb==='object'&&lb!==inCar&&sp<.3)c._jam=(c._jam||0)+dt;else if(sp>1)c._jam=0;jam=c._jam||0;
 const w=avzHonkWant({cd:c._hcd||0,blockHero,cut,jam});if(!w)return;if(w===3){if(AVZ.hornCd>0||avzR()>dt*.08)return;AVZ.hornCd=10}c._hcd=w===2?5:w===3?25:8+avzR()*4;avzHonk(c,w===2?3:w===3?(avzR()<.5?1:2):(avzR()<.4?2:1))}
/* парковки: вдень зрідка — двері й «пік-пік» сигналізації десь поруч */
function avzParking(dt,L,inside){AVZ.pkT-=dt;if(AVZ.pkT>0)return;AVZ.pkT=25+avzR()*45;if(inside||typeof PARKED==='undefined')return;const H=typeof S!=='undefined'?S.t/60%24:12;if(H<7||H>22)return;
 const near=[];for(const q of PARKED){if(!q||q[0]>1e8)continue;const d=Math.abs(q[0]-L.x)+Math.abs(q[1]-L.z);if(d>8&&d<55)near.push(q)}if(!near.length)return;const q=near[Math.floor(avzR()*near.length)];
 avzDoor(q[0],q[1],1,false);if(avzR()<.45)setTimeout(()=>{try{avzChirp(q[0],q[1])}catch(e){}},600+avzR()*500)}
function avzChirp(x,z){const tp=inCar?inCar.g.position:P.position,d=Math.hypot(x-tp.x,z-tp.z),at=avzAtt(d);if(at<.03)return;const t=AC.currentTime;for(const s0 of[0,.16]){const h=avzHornNodes('petrol',t+s0),g=AC.createGain();g.gain.setValueAtTime(0,t+s0);g.gain.linearRampToValueAtTime(.035*at,t+s0+.008);g.gain.linearRampToValueAtTime(0,t+s0+.07);h.out.connect(g);g.connect(SND.M);for(const o of h.os)o.stop(t+s0+.09)}}
/* для автотесту car_sound (predeploy): збудувати голоси, «посадити» в машину без фізики, прогнати потік */
window.__avzT={init:()=>{try{if(window.__crashT)__crashT.init();avzInit()}catch(e){}return AVZ.ready},
 /* новий контекст звуку, як на iPhone після згортання: голоси мають перебудуватись на новому контексті й звучати */
 newctx:()=>{const a0=AC;newAC();if(typeof sndInit==='function')sndInit();let ok=0;try{avzTick(1/60,P.position);ok=1}catch(e){return{err:String(e)}}const v=AVZ.vo[0],o=AVZ.own;
  return{newAC:AC!==a0,ready:AVZ.ready,resets:AVZ.resets||0,voCtx:!!(v&&v.out.context===AC),ownCtx:!!(o&&o.out.context===AC),busCtx:!!(AVZ.bus&&AVZ.bus.context===AC),ok}},
 drive:(o)=>{const old=inCar;const c=Object.assign({kind:'cruze',rpm:800,pin:0,vx:0,gear:1,L:4.6,g:{position:{x:P.position.x,z:P.position.z}}},o);inCar=c;if(AVZ.own&&!o.shift)AVZ.own.gear=c.gear;try{avzOwn(1/60,AC.currentTime,false)}finally{inCar=old}return AVZ.dbg.own},
 enter:(o)=>{const old=inCar,op=AVZ.prev;const c=Object.assign({kind:'cruze',rpm:800,pin:0,vx:0,gear:1,L:4.6,g:{position:{x:P.position.x,z:P.position.z}}},o);const s0=AVZ.dbg.starts,d0=AVZ.dbg.doors;AVZ.prev=null;inCar=c;try{avzTick(1/60,c.g.position)}finally{inCar=old;AVZ.prev=op;AVZ.own.starting=0}return{starts:AVZ.dbg.starts-s0,doors:AVZ.dbg.doors-d0}},
 traffic:(n,tp)=>{const m0=AVZ.made;let mx=0,sum=0;for(let k=0;k<n;k++){avzTick(1/30,tp||P.position);const on=AVZ.vo.filter(v=>v.car).length;mx=Math.max(mx,on);const s=AVZ.vo.reduce((a,v)=>a+(v.car&&v.lv?(v.lv.eng+v.lv.tire+v.lv.whine)*v.at:0),0)*(AVZ.mix||1);sum=Math.max(sum,s)}
  const flagged=CARS.filter(c=>c._mv).length,voiced=AVZ.vo.filter(v=>v.car).length;return{made:AVZ.made-m0,max:mx,N:AVZ.N,sum,flagged,voiced,voices:AVZ.dbg.voices}}};
