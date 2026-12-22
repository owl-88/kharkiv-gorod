
// ===== звук трамвая й снігу (синтез, без файлів; користувач 18.12): гуркіт і гул тягового двигуна трамвая поруч, «та-дам» коліс на стиках рейок (кожні 12,5 м, два візки по дві осі), вереск коліс на кривих; хрумкий сніг під ногами — щільний гранулярний «хрум» із заготовлених буферів =====
function snd2Init(S2){const lp=S2.lp,bp=S2.bp,gn=S2.gn,src=b=>{const s=AC.createBufferSource();s.buffer=b;s.loop=true;s.start();return s};
 // трамвай: низький гуркіт (бурий шум) + брязкіт металу (смуга ~1,8 кГц) + гул двигуна (пилка, що росте зі швидкістю)
 const BR=noiseBuf('brown');const rb=src(BR),rbF=lp(180,1.2),rbG=gn(0);rb.connect(rbF);rbF.connect(rbG);rbG.connect(S2.M);
 const rt=src(S2.WH),rtF=bp(1800,2.5),rtG=gn(0);rt.connect(rtF);rtF.connect(rtG);rtG.connect(S2.M);
 const mo=AC.createOscillator();mo.type='sawtooth';mo.frequency.value=90;mo.start();const moF=bp(300,3),moG=gn(0);mo.connect(moF);moF.connect(moG);moG.connect(S2.M);
 // вереск на кривій: три близькі тони з повільним «плаванням» частоти
 const sqG=gn(0),sqO=[];for(const f of[2950,3720,4410]){const o=AC.createOscillator();o.type='sine';o.frequency.value=f;o.start();const g=gn(f===2950?1:.6);o.connect(g);g.connect(sqG);sqO.push(o)}const sqF=lp(6000);sqG.connect(sqF);sqF.connect(S2.M);
 // електромобіль (Tesla, користувач 21.12: «звук розгону Тесли не має бути схожим на Ланос»): без оборотів і передач — тихе виття електромотора, що росте зі швидкістю, високий тон інвертора, шум шин і вітру, на малій швидкості — легкий сигнал для пішоходів
 const evW=gn(0),evWF=lp(5000,.7);evW.connect(evWF);evWF.connect(S2.M);const evO=[];for(const[ty,m]of[['sine',1],['triangle',.35],['sine',.5]]){const o=AC.createOscillator();o.type=ty;o.frequency.value=100;o.start();const g=gn(m);o.connect(g);g.connect(evW);evO.push(o)}
 const evI=AC.createOscillator();evI.type='sine';evI.frequency.value=2000;evI.start();const evIG=gn(0);evI.connect(evIG);evIG.connect(S2.M);
 const tiS=src(BR),tiF=lp(300,.8),tiG=gn(0);tiS.connect(tiF);tiF.connect(tiG);tiG.connect(S2.M);
 const wnS=src(S2.WH),wnF=bp(600,.6),wnG=gn(0);wnS.connect(wnF);wnF.connect(wnG);wnG.connect(S2.M);
 const avG=gn(0),avF=lp(1400,.7);avF.connect(avG);avG.connect(S2.M);const avO=[];for(const m of[1,1.5,2.01]){const o=AC.createOscillator();o.type='triangle';o.frequency.value=300*m;o.start();const g=gn(m===1?1:.45);o.connect(g);g.connect(avF);avO.push(o)}
 const avL=AC.createOscillator();avL.frequency.value=1.7;avL.start();const avLG=gn(6);avL.connect(avLG);for(const o of avO)avLG.connect(o.frequency);
 Object.assign(S2,{rbG,rbF,rtG,rtF,mo,moG,moF,sqG,sqO,snowB:snowBufs(12),snowJ:snowRunBufs(10,1),snowR:snowRunBufs(10,2),evW,evWF,evO,evI,evIG,tiG,tiF,wnG,wnF,avG,avO})}
/* звук Тесли: c — машина, в якій сидимо (null — тиша), k — гучність (у таксі на задньому сидінні тихіше) */
function evTick(c,t,k){const S2=SND;if(!S2||!S2.evW)return;const tc=.12;if(!c){for(const g of[S2.evW,S2.evIG,S2.tiG,S2.wnG,S2.avG])g.gain.setTargetAtTime(0,t,.15);return}k=k==null?1:k;
 const v=Math.abs(c.vx!=null?c.vx:c.sp||0),pin=c.pin||0,mv=Math.min(1,v/2.5);/* навантаження: тяга (газ) і рекуперація (гальмо на ходу) — під навантаженням виття голосніше */const ld=Math.max(0,pin)+(v>1?Math.max(0,-pin)*.45:0);
 const f=70+v*31;S2.evO[0].frequency.setTargetAtTime(f,t,tc);S2.evO[1].frequency.setTargetAtTime(f*3.02,t,tc);S2.evO[2].frequency.setTargetAtTime(f*4.6,t,tc);
 S2.evW.gain.setTargetAtTime(k*mv*(.0035+.017*ld),t,tc);S2.evWF.frequency.setTargetAtTime(1800+v*90,t,.2);
 S2.evI.frequency.setTargetAtTime(1650+v*42,t,tc);S2.evIG.gain.setTargetAtTime(k*mv*.0016*(.4+ld),t,tc);
 S2.tiG.gain.setTargetAtTime(k*Math.min(.05,v*.0024),t,.25);S2.tiF.frequency.setTargetAtTime(220+v*16,t,.3);
 S2.wnG.gain.setTargetAtTime(k*Math.min(.05,v*v*.000045),t,.3);S2.wnF.frequency.setTargetAtTime(450+v*22,t,.3);
 /* сигнал для пішоходів (AVAS): до 30 км/год і задній хід, тихо (ми в салоні) */const av=v>.25&&v<8.3?(1-v/8.3):0;S2.avG.gain.setTargetAtTime(k*.009*av*Math.min(1,v/.8),t,.15);for(let i=0;i<3;i++)S2.avO[i].frequency.setTargetAtTime((260+v*18)*[1,1.5,2.01][i],t,.1)}

/* ===== звук аварії (користувач 21.12: «Бах при аварії не особо реалістично») — замість напису синтез: глухий удар кузова, хрускіт металу й тріск пластику, при сильному ударі — дзвін скла, що сиплеться; гучність і тембр — за силою удару й відстанню.
   Подію зіткнення шле задача машин (08, carHit/moveCar): window 'kh:crash', detail={car,x,y,z,imp,hard,player,other,glass?}; одна на кожну машину пари, тому звук — один на пару (охолодження 0,25 с на машину) */
let CRASH_T=-1,KHC=false;window.__crash=[];
function crashEvt(e){const now=performance.now();if(!e.a||now-(e.a._crT||0)<250||(e.b&&now-(e.b._crT||0)<250))return false;e.a._crT=now;if(e.b)e.b._crT=now;
 if(e.glass==null)e.glass=e.imp>=11&&Math.random()<Math.min(1,(e.imp-9)/8);if(window.__crash.length>20)window.__crash.shift();window.__crash.push({imp:+e.imp.toFixed(1),wall:!!e.wall,glass:e.glass,ai:!!e.ai});
 try{crashSnd(e)}catch(_){}return true}
/* для автотесту crash_sound */window.__crashT={init:()=>{try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(!SND)sndInit();try{AC.resume()}catch(_){}}catch(_){}return AC&&SND?AC:null},reset:()=>{CRASH_T=-1}};try{window.addEventListener('kh:crash',ev=>{const d=ev.detail||{};KHC=true;if(!d.car||!(d.imp>0))return;/* трафік між собою — лише відчутні удари, не дотики в заторі */const ai=!d.player&&!(d.other&&d.other===inCar);if(d.imp<(ai?3.5:2.5))return;crashEvt({a:d.car,b:d.other||null,imp:d.imp,x:d.x!=null?d.x:d.car.g.position.x,z:d.z!=null?d.z:d.car.g.position.z,wall:!!d.hard,glass:d.glass,ai})})}catch(_){}
function crashSnd(e){if(!AC||!SND||!SND.M)return;const t0=AC.currentTime;if(t0-CRASH_T<.06)return;CRASH_T=t0;
 const tp=inCar?inCar.g.position:P.position,d=Math.hypot(e.x-tp.x,e.z-tp.z),mine=!!(inCar&&(e.a===inCar||e.b===inCar));
 const indoor=(typeof APT!=='undefined'&&APT.on)||(typeof MET!=='undefined'&&MET.on);let v=(mine?1:1/(1+d/8))*(indoor?.25:1);if(v<.012)return;
 const s=Math.max(0,Math.min(1,(e.imp-2)/16)),sr=AC.sampleRate,x=crashBuf(sr,{s,glass:!!e.glass,wall:!!e.wall,mine}),b=AC.createBuffer(1,x.length,sr);b.getChannelData(0).set(x);
 /* далекий удар — без верхів (повітря й будинки їх гасять), у приміщенні — ще глухіше */const out=AC.createBiquadFilter();out.type='lowpass';out.frequency.value=indoor?700:Math.max(1300,16000/(1+d/12));out.Q.value=.5;const og=AC.createGain();og.gain.value=v*.55;
 const src=AC.createBufferSource();src.buffer=b;src.connect(out);out.connect(og);og.connect(SND.M);src.start(t0);window.__crashLast={t:t0,dur:x.length/sr,s,glass:!!e.glass,mine,v,buf:x};src.onended=()=>{try{og.disconnect()}catch(_){}}}
/*CRASHBUF*/
/* звук ДТП (переробка 22.12, власник: «звучить мультяшно»). Що було не так: «бум» — синус 95→34 Гц, що «просідає» (пружинний тон), дзвін панелей чистими синусами, скрегіт — пилка, скло — сотні синусів 3–8 кГц (писк), осколки — трикутні тони.
   Тепер увесь звук — лише шум, без жодного генератора тону; рахується одразу в буфер (до 1,5 с), тому його перевіряє автотест (tools/test/crash-sound.cjs, predeploy crash_sound):
   1) глухий низький удар — шум крізь низькочастотний фільтр 2-го порядку (~100–200 Гц) з дуже коротким затуханням, плюс «тіло» кузова 250–450 Гц;
   2) хруст сминаного металу — сотні коротких тріщин (шум 1–6 мс, кожна крізь широку смугу 0,6–4 кГц) густо на початку й рідше далі, під ними рваний шум жерсті; при сильному ударі — скрегіт: смуга шуму 1,5–3 кГц, що повзе вниз, з рваною амплітудою;
   3) тріск пластику — кілька сухих клацань верхнього шуму;
   4) скло лише при glass: різкий високий «трісь» і дрібні осколки — короткі (1–4 мс) спалахи шуму 4–9 кГц, густо, потім рідше; осколки на асфальті — тихіше й нижче;
   гучність і довжина — за силою s (0…1); затухання швидке, без луни. o={s,glass,wall,mine}; повертає Float32Array */
function crashBuf(sr,o){const s=Math.max(0,Math.min(1,o.s||0)),R=Math.random,N=Math.min(Math.floor(sr*1.45),Math.floor(sr*(.18+.42*s+(o.glass?.3+.45*s:0)))),y=new Float32Array(N),T=n=>Math.floor(n*sr);
 const bq=(f,q,type)=>{/* біквад RBJ; .set(f) міняє частоту без скидання стану */let b0,b1,b2,a1,a2,x1=0,x2=0,y1=0,y2=0;const set=f=>{const w=2*Math.PI*Math.min(f,sr*.45)/sr,al=Math.sin(w)/(2*q),c=Math.cos(w);if(type==='lp'){b0=(1-c)/2;b1=1-c;b2=b0}else if(type==='hp'){b0=(1+c)/2;b1=-(1+c);b2=b0}else{b0=al;b1=0;b2=-al}const a0=1+al;a1=-2*c/a0;a2=(1-al)/a0;b0/=a0;b1/=a0;b2/=a0};set(f);
  const F=x=>{const r=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=r;return r};F.set=set;return F};
 const burst=(t,len,f,q,type,amp,tau)=>{/* спалах шуму крізь фільтр, експоненційне затухання */const i0=T(t),n=T(len),F=bq(f,q,type),ta=tau||len/3;for(let i=0;i<n&&i0+i<N;i++){const tt=i/sr,env=Math.min(1,tt/.0006)*Math.exp(-tt/ta);y[i0+i]+=F(R()*2-1)*amp*env}};
 const mine=o.mine?1.3:1;
 // 1) глухий удар: низький шум (2 каскади ФНЧ), без тону; «тіло» кузова — широка смуга 250–450 Гц
 {const n=T(.06+.18*s),A=bq(110+90*s,.6,'lp'),B=bq(110+90*s,.6,'lp'),ta=.022+.05*s,am=(1.6+2.2*s)*mine;for(let i=0;i<n&&i<N;i++){const tt=i/sr;y[i]+=B(A(R()*2-1))*am*Math.min(1,tt/.0015)*Math.exp(-tt/ta)}}
 burst(0,.05+.1*s,280+170*R(),.7,'bp',(.35+.45*s)*mine,.018+.03*s);if(o.wall)burst(0,.06,500,.8,'bp',.3+.3*s,.02);
 // 2) хруст металу: тріщини густо спершу, рідше потім
 const sp=.06+.34*s,nc=25+Math.round(s*150);for(let i=0;i<nc;i++){const q=Math.pow(R(),1.8),t=.002+q*sp;burst(t,.001+.005*R(),600+2600*R(),1+.8*R(),'bp',(.12+.3*s)*(1-.7*q)*(.3+.7*R()))}
 {/* рваний шум жерсті під тріщинами */const n=T(.04+sp),F=bq(1400+600*R(),.7,'bp'),ta=.03+.12*s;let m=0;for(let i=0;i<n&&i<N;i++){const tt=i/sr;if(i%T(.004)===0)m=R()*R();y[i]+=F(R()*2-1)*(.12+.25*s)*m*Math.min(1,tt/.003)*Math.exp(-tt/ta)}}
 if(s>.35){/* скрегіт: смуга шуму повзе вниз, рвана амплітуда */const i0=T(.02),n=T(.12+.3*s),f0=2600+500*R(),f1=1300,F=bq(f0,1.3,'bp'),mk=T(.006);let m=0;for(let i=0;i<n&&i0+i<N;i++){const tt=i/sr;if(i%mk===0)m=.3+.7*R();if(i%128===0)F.set(f0*Math.pow(f1/f0,i/n));y[i0+i]+=F(R()*2-1)*.22*s*m*Math.min(1,tt/.02)*Math.exp(-tt/(.06+.1*s))}}
 // 3) тріск пластику: сухі клацання
 for(let i=0,np=2+Math.round(s*6);i<np;i++)burst(.008+R()*(.04+.15*s),.0008+.0015*R(),2500+1500*R(),.7,'bp',.25+.25*s);
 // 4) скло: лише при glass
 if(o.glass){burst(.008,.04,4500,.7,'hp',1.1+.5*s,.012);const gl=.35+.5*s,ng=60+Math.round(s*120);for(let i=0;i<ng;i++){const q=Math.pow(R(),2),t=.02+q*gl;burst(t,.001+.003*R(),4000+5000*R(),1.2+1.5*R(),'bp',(.18+.32*R())*(1-.6*q))}
  /* осколки на асфальті: пізніше, рідше, тихіше й нижче */for(let i=0,nk=12+Math.round(s*18);i<nk;i++)burst(.15+R()*(.3+.45*s),.001+.003*R(),2500+3500*R(),1.5,'bp',.08+.12*R())}
 // м'яке обмеження й короткий хвіст (без луни)
 const g=.35+.65*s,fo=Math.min(N,T(.02));for(let i=0;i<N;i++){let v=Math.tanh(y[i]*.9)*g;if(i>N-fo)v*=(N-i)/fo;y[i]=v}return y}
/*/CRASHBUF*/
/* крок по снігу (переробка 20.12, користувач: «звук ходьби жахливий»). Що було не так: кожен крок — суцільне шипіння білого шуму, підняте до повної гучності, плюс «бум» синусоїди 70 Гц; лише 6 однакових заготовок; голосніше за вулицю.
   Тепер: утоптаний сніг «рипить» окремими короткими тріщинками з власним тоном (резонатор 600–3000 Гц, а не шипіння), кілька голосних і багато тихих; спершу п'ята, потім перекат на носок; під ними м'яке глухе стиснення снігу; без «буму»; 12 заготовок для ходьби й 8 для бігу, однаковий рівень гучності, тихіше в міксі */
function snowBufs(n,run){const R=AC.sampleRate,out=[],g=new Float32Array(Math.floor(R*.012));for(let k=0;k<n;k++){const len=Math.floor(R*(run?.13:.2)),b=AC.createBuffer(1,len,R),d=b.getChannelData(0);
  const G=(run?30:36)+Math.floor(Math.random()*18);for(let j=0;j<G;j++){let tt,env;const heel=run||Math.random()<.6;
   if(heel){tt=Math.pow(Math.random(),1.8)*(run?.09:.055);env=Math.exp(-tt/(run?.05:.035))}else{tt=.06+Math.pow(Math.random(),1.4)*.1;env=.6*Math.exp(-(tt-.06)/.05)}
   const a=Math.pow(Math.random(),2.5)*env,fc=600*Math.pow(5,Math.random()),q=2+Math.random()*3,rr=Math.exp(-Math.PI*fc/q/R),cw=2*rr*Math.cos(2*Math.PI*fc/R),r2=rr*rr,ex=Math.floor(R*(.0005+Math.random()*.0015));
   let y1=0,y2=0,mx=0;for(let i=0;i<g.length;i++){const x=i<ex?Math.random()*2-1:0,y=cw*y1-r2*y2+x;y2=y1;y1=y;g[i]=y;mx=Math.max(mx,Math.abs(y))}
   const i0=Math.floor(tt*R);for(let i=0;i<g.length&&i0+i<len;i++)d[i0+i]+=g[i]/(mx||1)*a}
  /* глухе стиснення снігу під ногою */const al=1-Math.exp(-2*Math.PI*350/R);let l=0;for(let i=0;i<len;i++){const tt=i/R;l+=al*((Math.random()*2-1)-l);d[i]+=l*.55*Math.min(1,tt/.006)*Math.exp(-tt/(run?.03:.045))}
  /* м'який верх, рівна гучність (за середнім рівнем, не за піком), плавне згасання */const ah=1-Math.exp(-2*Math.PI*4500/R);let h=0,e=0;for(let i=0;i<len;i++){h+=ah*(d[i]-h);d[i]=h;e+=h*h}const sc=.1/Math.sqrt(e/len||1),fo=Math.floor(R*.012);for(let i=0;i<len;i++){d[i]=Math.tanh(d[i]*sc*2)/2;if(i>len-fo)d[i]*=(len-i)/fo}out.push(b)}return out}
/* біг по снігу (переробка 21.12, користувач: «бігає голосно й неправдоподібно»). Що було не так: та сама гучність, що й крок, лише коротша й густіша — різкий «тріск-вибух», та ще й частіше; бігун ставить ногу на передню частину стопи, без перекату з п'яти.
   Тепер: lv 1 — підтюпцем, 2 — біг. Короткий м'який «туп» передньої частини стопи, рідший і тихіший хрускіт (700–2800 Гц, без різкого верху), «рип» утоптаного снігу при відштовхуванні носком і тихий шелест відкинутого снігу; тихіше за крок, бо кроків удвічі більше */
function snowRunBufs(n,lv){const R=AC.sampleRate,out=[],g=new Float32Array(Math.floor(R*.012)),run=lv>1,Rn=Math.random;
 const grain=(d,len,tt,a,fc,q)=>{const rr=Math.exp(-Math.PI*fc/q/R),cw=2*rr*Math.cos(2*Math.PI*fc/R),r2=rr*rr,ex=Math.floor(R*(.0004+Rn()*.001));let y1=0,y2=0,mx=0;for(let i=0;i<g.length;i++){const x=i<ex?Rn()*2-1:0,y=cw*y1-r2*y2+x;y2=y1;y1=y;g[i]=y;mx=Math.max(mx,Math.abs(y))}const i0=Math.floor(tt*R);for(let i=0;i<g.length&&i0+i<len;i++)d[i0+i]+=g[i]/(mx||1)*a};
 for(let k=0;k<n;k++){const len=Math.floor(R*(run?.15:.16)),b=AC.createBuffer(1,len,R),d=b.getChannelData(0);
  /* туп передньої частини стопи: низький, дуже короткий */const al=1-Math.exp(-2*Math.PI*190/R);let l=0;const td=run?.014:.018;for(let i=0;i<len;i++){const tt=i/R;l+=al*((Rn()*2-1)-l);d[i]+=l*.7*Math.min(1,tt/.003)*Math.exp(-tt/td)}
  /* хрускіт під стопою: розтягнутий у часі, переважно тихі тріщинки */const G=14+Math.floor(Rn()*12),sp=run?.045:.055;for(let j=0;j<G;j++){const tt=.003+Math.pow(Rn(),1.3)*sp;grain(d,len,tt,Math.pow(Rn(),3)*Math.exp(-tt/.035),700*Math.pow(4,Rn()),2+Rn()*2.5)}
  /* відштовхування носком: кілька «рипів» утоптаного снігу */const t1=(run?.062:.075)+Rn()*.012;for(let j=0;j<3+Math.floor(Rn()*4);j++)grain(d,len,t1+Rn()*.02,.25+.25*Rn(),1100+Rn()*1300,4+Rn()*3);
  /* шелест відкинутого снігу */const ah=1-Math.exp(-2*Math.PI*2600/R);let h=0;const sv=run?.11:.06;for(let i=0;i<len;i++){const tt=i/R-t1+.01;h+=ah*((Rn()*2-1)-h);if(tt>0)d[i]+=h*sv*Math.min(1,tt/.015)*Math.exp(-tt/.04)}
  /* м'який верх, рівна гучність, плавне згасання */const ac=1-Math.exp(-2*Math.PI*3800/R);let c=0,e=0;for(let i=0;i<len;i++){c+=ac*(d[i]-c);d[i]=c;e+=c*c}const sc=.085/Math.sqrt(e/len||1),fo=Math.floor(R*.015);for(let i=0;i<len;i++){d[i]=Math.tanh(d[i]*sc*2)/2;if(i>len-fo)d[i]*=(len-i)/fo}out.push(b)}return out}
/* run: 0/false — крок, 1 — підтюпцем, 2/true — біг */
function snowCrunch(run,vol){const S2=SND,t=AC.currentTime,lv=run===true?2:(run|0),B=lv===2?(S2.snowR||S2.snowB):lv===1?(S2.snowJ||S2.snowB):S2.snowB;let i=Math.floor(Math.random()*B.length);if(i===S2.snowI)i=(i+1)%B.length;S2.snowI=i;S2.snowLR=!S2.snowLR;const s=AC.createBufferSource();s.buffer=B[i];s.playbackRate.value=(.95+Math.random()*.1)*(lv?(S2.snowLR?1.025:.975):1);const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=lv?2600+Math.random()*900:3200+Math.random()*1200;const g=AC.createGain();g.gain.value=[.045,.034,.032][lv]*(vol==null?1:vol)*(.82+Math.random()*.3);s.connect(f);f.connect(g);g.connect(S2.M);s.start(t);s.stop(t+.25)}
/* кроки перехожих поруч: так само в такт їхнім ногам (моменти дотику з pnFootCt), тихо, лише троє найближчих у 10 м */
function pedSteps(tp,snow){if(typeof pnFootCt!=='function'||!P3.H)return;const L=[];for(const p of PEDS){const g=p.g,r=g.userData.r3;if(!r||!g.visible||!(r.c==='walk'||r.c==='walkF'||r.c==='jog'||r.c==='run')){g.userData._sc=null;continue}const d=Math.hypot(g.position.x-tp.x,g.position.z-tp.z);if(d<10)L.push([d,g,r]);else g.userData._sc=null}
 L.sort((a,b)=>a[0]-b[0]);for(let k=0;k<L.length;k++){const[d,g,r]=L[k],u=g.userData,C=P3.H.clips[r.c],end=C.nf-1,ft=(r.t*P3.H.fps)%end;if(k<3&&u._sc===r.c&&u._sf!=null){const ct=pnFootCt(r,r.c),a=u._sf;for(const x of ct)if((a<=ft&&x>a&&x<=ft)||(a>ft&&(x>a||x<=ft))){stepSnd(snow,r.c==='run'?2:r.c==='jog'?1:0,.55/(1+d/2.5));break}}u._sc=r.c;u._sf=ft}}
/* удар колеса об стик рейки: короткий металевий «тук» (смуга 250–400 Гц) + глухий низ */
function railClick(at,v){const S2=SND;if(v<.002)return;const s=AC.createBufferSource();s.buffer=S2.WH;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=260+Math.random()*140;f.Q.value=3;const g=AC.createGain();g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v*3,at+.004);g.gain.exponentialRampToValueAtTime(.0004,at+.09)/* смуговий фільтр «з'їдає» енергію шуму — компенсуємо */;s.connect(f);f.connect(g);g.connect(S2.M);s.start(at,Math.random()*1.5);s.stop(at+.12);
 const o=AC.createOscillator(),og=AC.createGain();o.type='sine';o.frequency.setValueAtTime(95,at);o.frequency.exponentialRampToValueAtTime(55,at+.06);og.gain.setValueAtTime(0,at);og.gain.linearRampToValueAtTime(v*.8,at+.004);og.gain.exponentialRampToValueAtTime(.0004,at+.08);o.connect(og);og.connect(S2.M);o.start(at);o.stop(at+.1)}
/* кожен кадр: шукаємо трамваї в 90 м; найближчий рухомий дає гуркіт, двигун і вереск; стики — для двох найближчих */
function tramSnd(dt,tp,inside){const S2=SND;if(!S2||!S2.rbG)return;const t=AC.currentTime;let best=null,bd=1e9,nb=0;const near=[];
 for(const c of TRAMS){if(!c.g.visible)continue;const d=Math.hypot(c.g.position.x-tp.x,c.g.position.z-tp.z);
  /* кривизна колії: зміна курсу на метр шляху, згладжена */const ry=c.g.rotation.y,sp=Math.abs(c.sp||0);if(c._ry!=null&&sp>.5){let da=ry-c._ry;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>.8)da=0;/* розворот у кінці лінії — не крива */const k=Math.abs(da)/Math.max(sp*dt,1e-3);c._k=(c._k||0)+(Math.min(k,.2)-(c._k||0))*Math.min(1,dt/.5)}else if(sp<=.5)c._k=(c._k||0)*Math.max(0,1-dt);c._ry=ry;
  if(d<90){near.push([d,c]);if(sp>.4&&d<bd){bd=d;best=c}}}
 const q=inside?.25:1;/* у квартирі/метро — ледь чутно */
 if(best){const sp=Math.abs(best.sp),a=q/(1+bd/9),s=Math.min(1,sp/9);
  S2.rbG.gain.setTargetAtTime(a*(.04+.1*s),t,.25);S2.rbF.frequency.setTargetAtTime(110+170*s,t,.3);
  S2.rtG.gain.setTargetAtTime(a*.04*s,t,.25);S2.rtF.frequency.setTargetAtTime(1500+700*s,t,.3);
  /* тяговий двигун: гул росте разом зі швидкістю, на розгоні гучніший */const acc=sp-(best._sp0==null?sp:best._sp0);best._sp0=sp;S2.mo.frequency.setTargetAtTime(70+sp*24,t,.15);S2.moF.frequency.setTargetAtTime(220+sp*40,t,.2);S2.moG.gain.setTargetAtTime(a*(.006+.016*s+(acc>0?.01:0)),t,.2);
  /* вереск: радіус кривої менше ~65 м (на мапі це ~2 % колії: повороти на перехрестях) і швидкість > 2 м/с */const k=best._k||0,sq=k>.015&&sp>2?Math.min(1,(k-.015)/.03)*Math.min(1,(sp-2)/4):0;S2.sqG.gain.setTargetAtTime(a*.03*sq,t,.18);S2.t2=(S2.t2||0)+dt;S2.sqO.forEach((o,i)=>o.frequency.setTargetAtTime([2950,3720,4410][i]*(1+.012*Math.sin(S2.t2*(2.1+i*.7)+i)),t,.05))}
 else{S2.rbG.gain.setTargetAtTime(0,t,.4);S2.rtG.gain.setTargetAtTime(0,t,.4);S2.moG.gain.setTargetAtTime(0,t,.4);S2.sqG.gain.setTargetAtTime(0,t,.15)}
 /* стики рейок кожні 12,5 м: передній візок — дві осі (1,7 м між ними), через ~9 м — задній візок */
 near.sort((x,y)=>x[0]-y[0]);for(const[d,c]of near){if(nb>=2)break;nb++;const sp=Math.abs(c.sp||0);if(sp<1){continue}c._jd=(c._jd==null?Math.random()*12.5:c._jd)+sp*dt;if(c._jd<12.5)continue;c._jd-=12.5;
  const v=q*.16/(1+d/7)*(.6+.4*Math.min(1,sp/9)),hb=c.L*.6,ax=1.7;for(const[dx,m]of[[0,1],[ax,.85],[hb,.9],[hb+ax,.8]])railClick(t+.01+dx/sp,v*m*(.85+Math.random()*.3))}}
