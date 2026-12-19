
// ===== звук трамвая й снігу (синтез, без файлів; користувач 18.12): гуркіт і гул тягового двигуна трамвая поруч, «та-дам» коліс на стиках рейок (кожні 12,5 м, два візки по дві осі), вереск коліс на кривих; хрумкий сніг під ногами — щільний гранулярний «хрум» із заготовлених буферів =====
function snd2Init(S2){const lp=S2.lp,bp=S2.bp,gn=S2.gn,src=b=>{const s=AC.createBufferSource();s.buffer=b;s.loop=true;s.start();return s};
 // трамвай: низький гуркіт (бурий шум) + брязкіт металу (смуга ~1,8 кГц) + гул двигуна (пилка, що росте зі швидкістю)
 const BR=noiseBuf('brown');const rb=src(BR),rbF=lp(180,1.2),rbG=gn(0);rb.connect(rbF);rbF.connect(rbG);rbG.connect(S2.M);
 const rt=src(S2.WH),rtF=bp(1800,2.5),rtG=gn(0);rt.connect(rtF);rtF.connect(rtG);rtG.connect(S2.M);
 const mo=AC.createOscillator();mo.type='sawtooth';mo.frequency.value=90;mo.start();const moF=bp(300,3),moG=gn(0);mo.connect(moF);moF.connect(moG);moG.connect(S2.M);
 // вереск на кривій: три близькі тони з повільним «плаванням» частоти
 const sqG=gn(0),sqO=[];for(const f of[2950,3720,4410]){const o=AC.createOscillator();o.type='sine';o.frequency.value=f;o.start();const g=gn(f===2950?1:.6);o.connect(g);g.connect(sqG);sqO.push(o)}const sqF=lp(6000);sqG.connect(sqF);sqF.connect(S2.M);
 Object.assign(S2,{rbG,rbF,rtG,rtF,mo,moG,moF,sqG,sqO,snowB:snowBufs(6)})}
/* хрум снігу: сотні дрібних «тріщинок» (1–4 мс шуму), густо на початку кроку (п'ята), рідше в кінці (носок), поверх м'якого стиснення — так звучить утоптаний мерзлий сніг */
function snowBufs(n){const R=AC.sampleRate,out=[];for(let k=0;k<n;k++){const len=Math.floor(R*.26),b=AC.createBuffer(1,len,R),d=b.getChannelData(0);
  const G=110+Math.floor(Math.random()*60);for(let j=0;j<G;j++){const u=Math.random();const tt=Math.pow(u,1.6)*.2+.004;/* густіше на початку */const env=Math.exp(-tt/.09)*(.35+.65*Math.random());const gl=Math.floor(R*(.0008+Math.random()*.0032)),i0=Math.floor(tt*R);let hp=0,prev=0;
   for(let i=0;i<gl&&i0+i<len;i++){const w=Math.random()*2-1;hp=.86*(hp+w-prev);prev=w;d[i0+i]+=hp*env*Math.exp(-i/(gl*.35))}}
  /* м'яке стиснення снігу — низький шум під тріщинками */let l=0;for(let i=0;i<len;i++){const tt=i/R;l=(l+.06*(Math.random()*2-1))/1.06;d[i]+=l*1.6*Math.min(1,tt/.012)*Math.exp(-tt/.07)}
  let mx=0;for(let i=0;i<len;i++)mx=Math.max(mx,Math.abs(d[i]));for(let i=0;i<len;i++)d[i]/=mx||1;out.push(b)}return out}
/* м'якше й коротше (користувач 19.12: «звук ходьби жахливий»): без різкого верху, на бігу коротший і швидший хрум */
function snowCrunch(run){const S2=SND,t=AC.currentTime;const s=AC.createBufferSource();s.buffer=S2.snowB[Math.floor(Math.random()*S2.snowB.length)];s.playbackRate.value=(run?1.15:.9)+Math.random()*.2;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=2600+Math.random()*900;const h=AC.createBiquadFilter();h.type='highpass';h.frequency.value=160;const g=AC.createGain(),d=run?.15:.22,v=(run?.085:.07)*(.8+Math.random()*.4);g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+d*.5);g.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(f);f.connect(h);h.connect(g);g.connect(S2.M);s.start(t);s.stop(t+d+.03)}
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
