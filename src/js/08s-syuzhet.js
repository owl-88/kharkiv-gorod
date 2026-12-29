/* ===== Сюжет «Свой человек в Харькове» (owl 29.12.2026: «Да, начинай» по документу «Сюжет и задания»).
 Шаг 1 — каркас: репутация с 0★ и лестница работ («следующая ступенька» в паузе), движок кат-сцен (камера по пути, субтитры, «Пропустить»).
 Шаг 2 — старт истории: приезд на метро «Держпром», звонок хозяйки комнаты Ганны Петрівны (персонаж придуман), 4 поручения вместо табличек обучения,
 комната 1 500 ₴ в неделю «плати, когда сможешь» (ни штрафов, ни выселения), своя квартира — покупкой (40 000 ₴).
 Состояние — S.sj (сохраняется, 08f-sohr.js). Свободная игра (старт у дома или у знакового места) живёт как раньше, только репутация с 0★.
 Проверка — tools/test/syuzhet.mjs (браузер) и tools/test/syuzhet-logic.cjs (без браузера). ===== */
const SJ={npc:null,npcZ:null,said:{},t:0};
const SJ_RENT=1500,SJ_NAME='Ганна Петрівна';
/* ---------- лестница работ по репутации (документ: «Работы и ступеньки»). now — уже есть в игре ---------- */
const SJ_LAD=[[0,'Курьер пешком','посылки с почты по настоящим адресам',1],[0,'Таксист','смена в своей машине',1],[1,'Задания Харькова','поручения между известными местами',1],
 [2,'Курьер на машине','дальние и срочные заказы',0],[3,'Бариста','смена в кофейне',0],[4,'Экскурсовод','ведёте группу по центру',0],[5,'Своя кофейная точка','своё дело',0]];
function sjRepNow(){return typeof KWst!=='undefined'&&KWst&&KWst.reputation!=null?+KWst.reputation:+(S.rep||0)}
function sjStars(r){return(Math.floor(r*10)/10).toLocaleString('ru-RU',{minimumFractionDigits:1,maximumFractionDigits:1})+'★'}
/* репутация: одно место, чтобы и модуль заданий (KWst), и игра (S.rep) видели одно число */
function sjRep(dv,why){if(!dv)return;const r0=sjRepNow(),r=Math.max(0,Math.min(5,+(r0+dv).toFixed(2)));if(typeof KWst!=='undefined'&&KWst){KWst.reputation=r}S.rep=r;try{kwHud()}catch(e){}
 if(why&&typeof jlog==='function')try{jlog(why+' ('+(dv>0?'+':'−')+Math.abs(dv).toLocaleString('ru-RU')+' ★).')}catch(e){}
 for(const[n,t]of SJ_LAD){if(n>0&&r0<n&&r>=n){big('НОВАЯ СТУПЕНЬКА: '+n+'★','#7CFC5A');sub(n===1?'Открылись «Задания Харькова» — в паузе или у известных мест города.':'Репутация '+n+'★: '+t+' — скоро в игре.',6);break}}}
/* следующая ступенька — строка в паузе: что откроется и как к нему прийти */
function sjNext(){const r=sjRepNow();const nx=SJ_LAD.find(l=>l[0]>r);let s='Репутация '+sjStars(r)+'. ';
 if(nx)s+='С '+nx[0]+'★ — '+nx[1].toLowerCase()+(nx[3]?'':' (скоро в игре)')+'. Репутацию дают доставки вовремя, хорошие поездки в такси и помощь людям.';else s+='Все ступеньки пройдены.';
 const h=S.home;if(h&&h.rent){const due=(S.sj&&S.sj.due)||0;s+=' Жильё: комната у хозяйки'+(due?', долг за комнату '+due.toLocaleString('ru-RU')+' ₴':'')+'. Своя квартира — 40 000 ₴.'}
 return s}
/* коротко для плитки паузи «Задания Харькова» (меню паузи не прокручується — tools/test/pause-menu.lib.mjs) */
function sjNote(){const r=sjRepNow(),nx=SJ_LAD.find(l=>l[0]>r);return r<1?'откроются с 1★ · у вас '+sjStars(r):'репутация '+sjStars(r)+(nx?' · дальше '+nx[0]+'★':'')}
/* «Задания Харькова» открываются с 1★ (документ); активное задание из старого сохранения не трогаем */
function sjQuestLock(){if(sjRepNow()>=1||(typeof KWst!=='undefined'&&KWst&&KWst.activeQuest))return false;
 openMenu('ЗАДАНИЯ ХАРЬКОВА','Задания откроются с репутации 1★.<br>'+esc(sjNext())+'<br><small>Доставка вовремя +0,1★, поездка в такси на 5★ +0,1★, на 4★ +0,05★.</small>',[['Понятно',null]]);return true}
/* ---------- движок кат-сцен: камера летит по точкам (через window.__fc, 09-loop), внизу субтитры, кнопка «Пропустить» ----------
 shots: [{p0,p1:[x,y,z] позиция камеры, l0,l1: куда смотрит, d: секунды, s: субтитр}] */
const CUT={on:false,sh:null,i:0,t:0,done:null,el:null,prevFoto:false};
function cutCss(){if($('cutcss'))return;const st=document.createElement('style');st.id='cutcss';st.textContent=
 '#cut{position:fixed;inset:0;z-index:40;pointer-events:auto;touch-action:none}#cut .cb{position:absolute;left:0;right:0;height:11vh;background:#000;transition:transform .5s}#cut .ct{top:0}#cut .cbb{bottom:0}'
 +'#cut .cs{position:absolute;left:50%;bottom:calc(11vh + 12px);transform:translateX(-50%);max-width:min(88vw,640px);color:#fff;font:600 17px/1.35 system-ui;text-align:center;text-shadow:0 1px 3px #000,0 0 8px #000;transition:opacity .3s}'
 +'#cut .ck{position:absolute;right:max(12px,env(safe-area-inset-right));top:calc(11vh + 10px);background:#0d1620b0;color:#fff;border:1px solid #fff6;border-radius:8px;padding:7px 12px;font:600 14px system-ui;cursor:pointer}'
 +'body.cut .tb,body.cut .tb2,body.cut #tbPh,body.cut #tut,body.cut #sub,body.cut #msg{visibility:hidden!important}';document.head.appendChild(st)}
const cutEase=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function cutPlay(shots,done){if(CUT.on)cutEnd(true);cutCss();CUT.on=true;CUT.sh=shots;CUT.i=0;CUT.t=0;CUT.done=done||null;CUT.prevFoto=typeof FOTO!=='undefined'&&FOTO.on;
 for(const k in K)K[k]=0;try{joyEnd()}catch(e){}if(document.pointerLockElement)document.exitPointerLock();
 const d=document.createElement('div');d.id='cut';d.innerHTML='<div class="cb ct"></div><div class="cb cbb"></div><div class="cs"></div><button class="ck" type="button">Пропустить ›</button>';
 d.querySelector('.ck').onclick=e=>{e.stopPropagation();cutEnd(true)};d.addEventListener('touchstart',e=>{if(!e.target.closest('.ck'))e.preventDefault()},{passive:false});document.body.appendChild(d);CUT.el=d;
 document.body.classList.add('cut');if(typeof fotoSet==='function')fotoSet(true);cutShot();CUT.last=performance.now();requestAnimationFrame(cutFrame)}
function cutShot(){const s=CUT.sh[CUT.i];const c=CUT.el&&CUT.el.querySelector('.cs');if(c){c.style.opacity=0;setTimeout(()=>{if(CUT.on&&CUT.sh[CUT.i]===s){c.textContent=s.s||'';c.style.opacity=s.s?1:0}},180)}}
function cutFrame(now){if(!CUT.on)return;requestAnimationFrame(cutFrame);const dt=Math.min(.1,(now-CUT.last)/1000);CUT.last=now;
 /* меню поверх (звонок, пауза) — сцена ждёт */if($('menu').classList.contains('on'))return;
 for(const k in K)K[k]=0;CUT.t+=dt;let s=CUT.sh[CUT.i];while(s&&CUT.t>=s.d){CUT.t-=s.d;CUT.i++;s=CUT.sh[CUT.i];if(s)cutShot()}if(!s){cutEnd(false);return}
 const e=cutEase(Math.min(1,CUT.t/s.d)),L=(a,b)=>a.map((v,j)=>v+(b[j]-v)*e);const p=L(s.p0,s.p1||s.p0),l=L(s.l0,s.l1||s.l0);window.__fc=[p[0],p[1],p[2],l[0],l[1],l[2]]}
function cutEnd(skipped){if(!CUT.on)return;CUT.on=false;window.__fc=null;if(CUT.el){CUT.el.remove();CUT.el=null}document.body.classList.remove('cut');if(typeof fotoSet==='function')fotoSet(CUT.prevFoto);
 for(const k in K)K[k]=0;const f=CUT.done;CUT.done=null;if(f)try{f(!!skipped)}catch(e){console.warn('cut',e)}}
/* клавиатура во время сцены: Esc — пропустить, остальное не доходит до героя (слушатели игры висят на window) */
addEventListener('keydown',e=>{if(!CUT.on)return;e.stopPropagation();e.preventDefault();if(e.code==='Escape'&&!e.repeat)cutEnd(true)},true);
addEventListener('keyup',e=>{if(CUT.on){e.stopPropagation()}},true);
/* камера свободна, если до неё от точки взгляда не мешают стены (2D-проверка blocked по отрезку) */
function cutClear(x0,z0,x1,z1){const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.7)+1;for(let i=2;i<=n;i++){const t=i/n;if(blocked(x0+(x1-x0)*t,z0+(z1-z0)*t,.3))return false}return true}
/* выбрать угол, откуда точка (x,z) видна с расстояния r: перебор 16 направлений, предпочтение — a0 */
function cutAngle(x,z,r,a0){for(let k=0;k<16;k++){const a=a0+(k%2?1:-1)*Math.ceil(k/2)*Math.PI/8;const cx=x+Math.sin(a)*r,cz=z+Math.cos(a)*r;if(!blocked(cx,cz,.4)&&cutClear(x,z,cx,cz))return a}return a0}
/* ---------- кат-сцена «Прибытие»: герой у выхода метро «Держпром», камера поднимается над площадью Свободы и возвращается за спину ---------- */
function sjArriveShots(){const h=P.position,y=h.y||TH(h.x,h.z);const G=[-60,-290];/* Госпром (как находка gos) */
 const fa=Math.atan2(G[0]-h.x,G[1]-h.z);const a1=cutAngle(h.x,h.z,4.5,fa+Math.PI*.8),a2=cutAngle(h.x,h.z,4,fa+Math.PI*.35);
 const at=(a,r,dy)=>[h.x+Math.sin(a)*r,y+dy,h.z+Math.cos(a)*r],hd=[h.x,y+1.5,h.z];
 const up=[h.x-Math.sin(fa)*30,y+38,h.z-Math.cos(fa)*30],gl=[G[0],TH(G[0],G[1])+25,G[1]];
 const back=[h.x-Math.sin(fa)*5.5,y+2.6,h.z-Math.cos(fa)*5.5];
 return[{p0:at(a1,4.5,1.4),p1:at(a2,4,1.8),l0:hd,l1:hd,d:5,s:'Харьков. Станция метро «Держпром».'},
  {p0:at(a2,4,2),p1:up,l0:hd,l1:gl,d:7,s:'Площадь Свободы. С собой — одна сумка, 2 000 ₴ и адрес комнаты в телефоне.'},
  {p0:up,p1:back,l0:gl,l1:[h.x+Math.sin(fa)*4,y+1.4,h.z+Math.cos(fa)*4],d:4,s:'Звонит телефон…'}]}
/* ---------- кат-сцена «Встреча с хозяйкой»: облёт у подъезда ---------- */
function sjMeetShots(){const g=SJ.npc?SJ.npc.position:P.position,y=TH(g.x,g.z),h=P.position;const mx=(g.x+h.x)/2,mz=(g.z+h.z)/2;const a0=Math.atan2(h.x-g.x,h.z-g.z)+Math.PI/2;
 const a=cutAngle(mx,mz,5,a0),b=cutAngle(mx,mz,4,a+Math.PI/5);const at=(q,r,dy)=>[mx+Math.sin(q)*r,y+dy,mz+Math.cos(q)*r],c=[mx,y+1.45,mz];
 return[{p0:at(a,5.5,2.2),p1:at(b,4,1.7),l0:c,l1:[g.x,y+1.5,g.z],d:5,s:SJ_NAME+': «Ну здравствуй! Вот и ключ. Комната маленькая, но тёплая».'},
  {p0:at(b,4,1.7),p1:at(b+Math.PI/6,3.2,1.6),l0:[g.x,y+1.5,g.z],l1:[g.x,y+1.5,g.z],d:5,s:'«Поднимайся, осмотрись. А потом у меня будет к тебе пару просьб».'}]}
/* ---------- хозяйка у подъезда: обычный 3D-прохожий, который стоит на месте ---------- */
function sjNpcSpawn(){if(SJ.npc||!S.home||!S.sj||S.sj.st<1||S.sj.st>=9)return;const h=S.home;
 const g=person({f:true,age:'o',coat:0x5a3b36,pants:0x2b2b33,hat:0x8a2f3a,hair:0x9a948c,skin:0xe0b89c,scarf:0xb7a27a,k:.95});
 /* стоїть збоку від дверей (не на зоні «Ваш дом»), на 2 м від стіни */let x=h.dx+h.nx*2.2+h.nz*1.8,z=h.dz+h.nz*2.2-h.nx*1.8;if(blocked(x,z,.3)){const q=freeSpot(x,z);x=q[0];z=q[1]}g.position.set(x,TH(x,z),z);g.rotation.y=Math.atan2(h.nx,h.nz);scene.add(g);
 SJ.npc=g;PEDS.push(SJ.pd={g,free:1,sj:1,sp:0,t:0});SJ.npcZ={sjn:1,name:SJ_NAME,x,z,npc:sjTalk};Z.push(SJ.npcZ)}
function sjNpcGone(){if(!SJ.npc)return;scene.remove(SJ.npc);const i=PEDS.indexOf(SJ.pd);if(i>=0)PEDS.splice(i,1);const j=Z.indexOf(SJ.npcZ);if(j>=0)Z.splice(j,1);SJ.npc=SJ.npcZ=SJ.pd=null}
/* ---------- поручения (st): 0 приехал, 1 идёт к дому, 2 войти в комнату, 3 магазин, 4 принести продукты, 5 посылка соседке, 6 вернуться, 7 сюжет старта пройден ---------- */
const SJ_GOAL=['','Дойдите до дома по метке GPS — там ждёт '+SJ_NAME+'.','Зайдите домой: E у подъезда.','Купите батон и кефир в ближайших «Продуктах» или супермаркете.','Отнесите продукты хозяйке к подъезду.','Отнесите посылку соседке по метке GPS.','Вернитесь к хозяйке — она ждёт у подъезда.',''];
function sjGoal(){return S.sj&&S.sj.st>0&&S.sj.st<7?SJ_GOAL[S.sj.st]:''}
function sjSet(st,say){S.sj.st=st;const s=sjGoal();if(say!==false&&s)sub(s,6);sjWp();try{save()}catch(e){}}
function sjWp(){const st=S.sj&&S.sj.st,h=S.home;if(!h)return;if(st===1||st===4||st===6)setWp({n:st===1?'Дом: '+h.ad:SJ_NAME,x:h.x,z:h.z});else if(st===2)setWp({n:'Ваш подъезд',x:h.x,z:h.z});
 else if(st===3){const s=sjShop();if(s)setWp({n:s.name,x:s.x,z:s.z})}else if(st===5&&S.sj.par)setWp({n:'Соседка: '+S.sj.par.n,x:S.sj.par.x,z:S.sj.par.z})}
/* ближайший открытый продуктовый (Продукты, супермаркет, пекарня) */
function sjShop(){const h=S.home||P.position,wd=gameWeekday(),m=Math.floor(S.t%1440);let best=null,bd=1e9;
 for(const q of Z){if(!q.name||!/^shop:(convenience|supermarket|bakery)$/.test(q.a||''))continue;if(ohOpen(q.oh,wd,m)===false)continue;const d=Math.hypot(q.x-h.x,q.z-h.z);if(d<bd){bd=d;best=q}}return best}
/* соседка: подъезд жилого дома в 80–350 м от своего (зоны подъездов z.door) */
function sjParcel(){const h=S.home;const L=Z.filter(q=>q.door&&q.name).map(q=>[q,Math.hypot(q.x-h.x,q.z-h.z)]).filter(([,d])=>d>80&&d<350).sort((a,b)=>a[1]-b[1]);
 const q=(L[Math.min(L.length-1,3)]||[])[0];return q?{n:q.name,x:q.x,z:q.z}:{n:'дом рядом',x:h.x+60,z:h.z+60}}
function sjTalk(){const sj=S.sj;if(!sj){closeMenu();return}const st=sj.st;
 if(st===1){sjSet(2,false);cutPlay(sjMeetShots(),()=>{gain('sj_meet','Познакомились с хозяйкой комнаты');sub(SJ_GOAL[2],6)});return}
 if(st===4){const nb=sjParcel();sj.par=nb;openMenu('🧓 '+SJ_NAME.toUpperCase(),'<b>'+SJ_NAME+':</b> «Спасибо, золотой! А вот ещё: соседке посылка пришла ко мне, отнеси, будь добр. '+esc(nb.n)+', это рядом».',[['Отнесу',()=>{closeMenu();sjSet(5)}]]);return}
 if(st===6){openMenu('🧓 '+SJ_NAME.toUpperCase(),'<b>'+SJ_NAME+':</b> «Ну вот, ты уже свой. Комната — '+SJ_RENT.toLocaleString('ru-RU')+' ₴ в неделю, плати, когда сможешь. А работу найдёшь: на «Новій пошті» всегда нужны курьеры, и в такси можно. У нас в городе всегда кто-то нужен».',
  [['Спасибо, Ганна Петрівна!',()=>{closeMenu();sj.st=7;sj.rentDay=S.day+7;sj.due=0;setWp(null);sjNpcGone();sjRep(.2,'Обжились в Харькове');gain('sj_start','Свой в Харькове: первый вечер в городе');sub('Работа: посылки — на почте («Нова пошта», «Укрпошта»), такси — сядьте в свою машину и E. Пауза — следующая ступенька.',8);save()}]]);return}
 const due=sj.due||0;openMenu('🧓 '+SJ_NAME.toUpperCase(),'<b>'+SJ_NAME+':</b> '+(st===2?'«Заходи, заходи, не стой на холоде».':st===3?'«Батон и кефир, в «Продуктах» за углом».':st===5?'«Посылку отнёс? Соседка ждёт».':'«Как ты, обжился?»')+(due?'<br>За комнату: '+due.toLocaleString('ru-RU')+' ₴.':''),
  (due?[['Заплатить за комнату ('+due.toLocaleString('ru-RU')+' ₴)',()=>sjPay(),S.money<due]]:[]).concat([['Пока',null]]))}
function sjPay(){const sj=S.sj;const due=sj&&sj.due||0;if(!due){closeMenu();return}if(S.money<due){sub('Пока не хватает денег — '+SJ_NAME+' подождёт.');return}S.money-=due;sj.due=0;sjHomeZ();closeMenu();sub('Заплатили за комнату '+due.toLocaleString('ru-RU')+' ₴. '+SJ_NAME+': «Спасибо!»');save()}
/* покупка в магазине (событие из interact, 08-ui-hero) */
/* репутація за роботу (документ «Работы и ступеньки»): доставка вовремя +0,1★, опоздание −0,05★; такси 5★ +0,1, 4★ +0,05, 1–2★ −0,05 */
addEventListener('kh:deliver',e=>{const ok=e.detail&&e.detail.ok;sjRep(ok?.1:-.05,ok?'Доставка вовремя':'Опоздали с доставкой')});
addEventListener('kh:ride',e=>{const st=e.detail&&e.detail.st||0;sjRep(st>=5?.1:st===4?.05:st<=2?-.05:0,'Поездка в такси, оценка '+st+'★')});
addEventListener('kh:buy',e=>{const sj=S.sj,d=e.detail||{};if(!sj||sj.st!==3)return;if(!/^shop:(convenience|supermarket|bakery)$/.test(d.a||''))return;sjInv('Батон и кефир');sjSet(4)});
function sjInv(n){try{invAdd(n)}catch(e){S.inv=S.inv||{};S.inv[n]=(S.inv[n]||0)+1}}
function sjInvDel(n){if(S.inv&&S.inv[n]){if(--S.inv[n]<=0)delete S.inv[n]}}
/* ---------- начало истории: begin(null,'story') ставит героя у метро «Держпром» и зовёт сюда ---------- */
function sjBegin(){S.sj={v:1,st:0,due:0};S.home.rent=true;S.home.rooms=1;S.wp=null;setWp(null);sjHomeZ();
 cutPlay(sjArriveShots(),()=>{if(!S.sj||S.sj.st)return;openMenu('📞 ЗВОНИТ '+SJ_NAME.toUpperCase(),'<b>'+SJ_NAME+':</b> «Алло! Ты уже в Харькове? Я на месте, жду у подъезда: '+esc(S.home.ad)+'. Иди по метке, не заблудишься».',[['Иду!',()=>{closeMenu();sjSet(1,false);sub(SJ_GOAL[1]+' '+(TOUCHDEV?'Иди: веди пальцем слева. Карта — мини-карта.':'Иди: WASD, бег — Shift. Карта — M.'),8)}]])})}
/* ---------- каждый шаг игры (09-loop step) ---------- */
function sjTick(dt){const sj=S.sj;if(!sj||CUT.on)return;SJ.t+=dt;if(SJ.t<.25)return;const k=SJ.t;SJ.t=0;
 if(sj.st>=1&&sj.st<7&&!SJ.npc&&!(typeof MET!=='undefined'&&MET.on)&&!(typeof APT!=='undefined'&&APT.on))sjNpcSpawn();
 if(SJ.npc&&sj.st>=1&&sj.st<7){/* хозяйка смотрит на героя, когда он рядом */const g=SJ.npc.position,d=Math.hypot(P.position.x-g.x,P.position.z-g.z);if(d<12)SJ.npc.rotation.y=Math.atan2(P.position.x-g.x,P.position.z-g.z);
  if(sj.st===1&&d<4.5&&!inCar&&!$('menu').classList.contains('on'))sjTalk()}
 if(sj.st===2&&((typeof APT!=='undefined'&&APT.on)||(typeof MET!=='undefined'&&MET.on&&MET.st==='pod'))){sjSet(3,false);sub(SJ_NAME+' (сообщение): «Устроился? Купи, пожалуйста, батон и кефир — и принеси мне к подъезду».',7)}
 if(sj.st===5&&sj.par&&!inCar&&Math.hypot(P.position.x-sj.par.x,P.position.z-sj.par.z)<7){S.money+=150;big('ПОСЫЛКА ОТДАНА','#7CFC5A');sub('Соседка: «Ой, спасибо! Вот, возьми» (+150 ₴). Вернитесь к хозяйке.',6);sjInvDel('Батон и кефир');sjSet(6,false)}
 /* аренда: раз в 7 игровых дней +1 500 ₴ к долгу, напоминание мягкое; выселения нет */
 if(sj.st>=7&&S.home&&S.home.rent&&sj.rentDay&&S.day>=sj.rentDay){sj.rentDay+=7;sj.due=(sj.due||0)+SJ_RENT;sub(SJ_NAME+': «Напоминаю про комнату — '+sj.due.toLocaleString('ru-RU')+' ₴. Без спешки». Заплатить — у подъезда.',7);sjHomeZ();save()}}
/* после загрузки сохранения: метка GPS и хозяйка на месте */
function sjHomeZ(){if(typeof homeZ==='function')try{homeZ()}catch(e){}}
function sjResume(){if(!S.sj)return;if(S.sj.st>0&&S.sj.st<7){sjWp();sub(sjGoal(),6)}}
/* своя квартира куплена — аренда кончилась */
function sjOwn(){if(!S.sj)return;S.sj.due=0;S.sj.own=1;gain('sj_flat','Своя квартира в Харькове');sub(SJ_NAME+': «Своя квартира! Поздравляю. Заходи на чай».',6)}
/* ---------- «Альбом города» (шаг 3): каждая находка — страница альбома в сумке; каждые 5 находок — короткая сцена.
 Текст страницы — только проверенные факты (документ «Сюжет и задания», раздел «Альбом»: источники проверены 29.12).
 Где факт ещё не проверен — «подпись выцвела», текст не выдумываем (owl: «Ничего не выдумывай»). ---------- */
const SJ_ALB={gos:'Госпром — Дом государственной промышленности. Построен в 1925–1928 годах, архитекторы Сергей Серафимов, Самуил Кравец и Марк Фельгер. В 1919–1934 годах Харьков был столицей Советской Украины.',
 shev:'Памятник Тарасу Шевченко у входа в сад Шевченко открыт в 1935 году. Скульптор — Матвей Манизер, архитектор — Иосиф Лангбард.',
 univ:'Харьковский университет открыт в 1805 году; его основатель — Василий Каразин. Сегодня университет носит его имя.',
 pokr:'Покровский собор построен в 1689 году. Это самое старое из сохранившихся каменных зданий Харькова.',
 osn:'Памятник основателям Харькова. Город основан в 1654 году.'};
function sjAlbum(){const L=(typeof EGG!=='undefined'&&EGG.list)||[];return L.filter(e=>S.eggs&&S.eggs[e.k]).map(e=>({k:e.k,n:e.n,t:SJ_ALB[e.k]||''}))}
function sjAlbumMenu(){const A=sjAlbum(),N=(typeof EGG!=='undefined'&&EGG.list.length)||15;
 openMenu('АЛЬБОМ ГОРОДА',A.length+' из '+N+' страниц. Новые страницы — у золотых жетонов возле известных мест.',A.map(p=>[p.n,()=>openMenu(esc(p.n.toUpperCase()),p.t?esc(p.t):'<i>Подпись на этой странице выцвела — текст ещё уточняется.</i>',[['К альбому',sjAlbumMenu],['Закрыть',null]]),false,p.t?'':'подпись выцвела']).concat([['Закрыть',null]]))}
/* сцена «Альбом»: камера медленно обходит героя по кругу */
function sjAlbumShots(c,of){const h=P.position,y=TH(h.x,h.z),hd=[h.x,y+1.4,h.z];const a0=cutAngle(h.x,h.z,6,camYaw+Math.PI),at=(a,r,dy)=>[h.x+Math.sin(a)*r,y+dy,h.z+Math.cos(a)*r];
 return[{p0:at(a0,7,3),p1:at(a0+.9,6,2.4),l0:hd,d:4,s:'Альбом города: '+c+' из '+of+' страниц.'},{p0:at(a0+.9,6,2.4),p1:at(a0+1.7,5,2),l0:hd,d:3.5,s:c>=of?'Альбом собран целиком.':'Город понемногу становится своим.'}]}
addEventListener('kh:egg',e=>{const d=e.detail||{};const t=SJ_ALB[d.k];setTimeout(()=>sub('Новая страница «Альбома города»: '+d.n+'. Альбом — в сумке.',6),1800);
 if(d.c&&d.c%5===0&&!inCar&&!CUT.on&&!(typeof APT!=='undefined'&&APT.on)&&!(typeof MET!=='undefined'&&MET.on))setTimeout(()=>{if(!CUT.on&&!$('menu').classList.contains('on'))cutPlay(sjAlbumShots(d.c,d.of||15),()=>{gain('alb'+d.c,'Альбом города: '+d.c+' страниц')})},2600)});
window.__sj={SJ,CUT,SJ_ALB,play:(s,d)=>cutPlay(s,d),end:()=>cutEnd(true),rep:(v,w)=>sjRep(v,w),next:()=>sjNext(),begin:()=>sjBegin(),talk:()=>sjTalk(),shop:()=>sjShop(),parcel:()=>sjParcel(),lock:()=>sjQuestLock(),note:()=>sjNote(),album:()=>sjAlbum(),albumMenu:()=>sjAlbumMenu(),tick:dt=>{SJ.t=1;sjTick(dt||.3)},S:()=>S};
