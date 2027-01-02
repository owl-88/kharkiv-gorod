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
function sjNote(){const r=sjRepNow(),nx=SJ_LAD.find(l=>l[0]>r);/* своя репутація вже є на екрані — тут лише поріг, щоб підпис влазив (30.12, deslop-ui) */return r<1?'откроются с 1★':'репутация '+sjStars(r)+(nx?', дальше '+nx[0]+'★':'')}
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
 document.body.classList.add('cut');if(typeof fotoSet==='function')fotoSet(true);cutShot();CUT.last=CUT.t0=performance.now();CUT.real=0;CUT.lost=0;CUT.held=0;CUT.heldT='';requestAnimationFrame(cutFrame)}
function cutShot(){const s=CUT.sh[CUT.i];const c=CUT.el&&CUT.el.querySelector('.cs');if(c){c.style.opacity=0;setTimeout(()=>{if(CUT.on&&CUT.sh[CUT.i]===s){c.textContent=s.s||'';c.style.opacity=s.s?1:0}},180)}}
/* час сцени — справжній (01.01, owl 30.12 «Баг с зависшей камерой после первой катсцены остался»): раніше сцена йшла за кадрами гри, не більше 0,1 с за кадр.
   Одразу після старту телефон догружає квартали біля «Держпрома», кадр триває 0,5–2 с — і 16-секундна сцена розтягувалась у рази: камера висіла над майданом.
   Тепер сцена йде за годинником (довгий кадр — не більше 2,5 с за раз: після прихованої вкладки сцена не проскакує), а під звонком після неї камера вже за героєм (cutEnd → camHome). Автотест start.mjs cut_time, cut_cam */
function cutFrame(now){if(!CUT.on)return;requestAnimationFrame(cutFrame);const rd=Math.max(0,(now-CUT.last)/1000),dt=Math.min(2.5,rd);CUT.lost+=rd-dt;CUT.last=now;
 /* меню поверх (звонок, пауза, «Графика сбросилась») — сцена ждёт; CUT.held — сколько ждала (для теста cut_time) */if($('menu').classList.contains('on')){CUT.held+=dt;const bx=$('box'),h=bx&&bx.querySelector('h2');if(h)CUT.heldT=h.textContent;return}
 for(const k in K)K[k]=0;CUT.t+=dt;let s=CUT.sh[CUT.i];while(s&&CUT.t>=s.d){CUT.t-=s.d;CUT.i++;s=CUT.sh[CUT.i];if(s)cutShot()}if(!s){cutEnd(false);return}
 const e=cutEase(Math.min(1,CUT.t/s.d)),L=(a,b)=>a.map((v,j)=>v+(b[j]-v)*e);const p=L(s.p0,s.p1||s.p0),l=L(s.l0,s.l1||s.l0);window.__fc=[p[0],p[1],p[2],l[0],l[1],l[2]]}
function cutEnd(skipped){if(!CUT.on)return;CUT.on=false;CUT.real=(performance.now()-CUT.t0)/1000;window.__fc=null;if(typeof camHome==='function')try{camHome()}catch(e){console.warn('camHome',e)}if(CUT.el){CUT.el.remove();CUT.el=null}document.body.classList.remove('cut');if(typeof fotoSet==='function')fotoSet(CUT.prevFoto);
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
const TAR_GOAL=['Найдите Тараса у фонтана «Дзеркальний струмінь».','Заберите гитару Тараса у мастера по метке GPS.','Отнесите гитару Тарасу к фонтану.','Наклейте 3 афиши у ХНАТОБа.','Привезите колонку Тараса на машине к фонтану.','Концерт Тараса в 19:00 у «Дзеркального струменя».'];
/* після 4 доручень (st 7) — Тарас пише через 12 ігрових хвилин (~2 справжні; було 90 — 15 хвилин без цілі, owl 29.12 «Поручения сделал, что дальше?»).
 Поки чекаємо — ціль і мітка на найближчу пошту (підробіток). Автотест start.cjs (next_goal) */
const SJ_TAR_WAIT=12,SJ_WAIT='Пока ждёте весточку от хозяйки — подработка: посылки на почте по метке или такси (сядьте в машину, E).';
function sjPost(){const t=inCar?inCar.g.position:P.position;let b=null,bd=1e9;for(const q of Z){if(!q.name||q.a!=='post_office'||!/Нова пошта|Укрпошта|Meest/.test(q.name))continue;const d=Math.hypot(q.x-t.x,q.z-t.z);if(d<bd){bd=d;b=q}}return b}
function sjWaitWp(){const q=sjPost();if(q)setWp({n:'Подработка: '+q.name,x:q.x,z:q.z,sj:1})}
function sjGoal(){const sj=S.sj;if(!sj)return'';if(sj.st===3){const q=sjShop();if(q)return'Купите батон и кефир в «'+q.name+'»'+(q.ad?', '+q.ad:'')+' — вход под вывеской, метка у двери.'}if(sj.st>0&&sj.st<7)return SJ_GOAL[sj.st];if(sj.st>=7&&sj.tr===0&&!sj.trMsg)return SJ_WAIT;if(sj.tr!=null&&sj.tr<6&&(sj.tr>0||sj.trMsg))return TAR_GOAL[Math.floor(sj.tr)]||'';return''}
function sjSet(st,say){S.sj.st=st;const s=sjGoal();if(say!==false&&s)sub(s,6);sjWp();try{save()}catch(e){}}
function sjWp(){const st=S.sj&&S.sj.st,h=S.home;if(!h)return;if(st===1||st===4||st===6)setWp({n:st===1?'Дом: '+h.ad:SJ_NAME,x:h.x,z:h.z});else if(st===2)setWp({n:'Ваш подъезд',x:h.x,z:h.z});
 else if(st===3){const s=sjShop();if(s){setWp({n:s.name,x:s.x,z:s.z});/* двері — лише окраса: збій не має ламати доручення */try{shopDoorMesh(s)}catch(e){console.warn('shopDoor',e)}}}else if(st===5&&S.sj.par)setWp({n:'Соседка: '+S.sj.par.n,x:S.sj.par.x,z:S.sj.par.z,r:TAR_R.parcel-1})}
/* ближайший открытый продуктовый (Продукты, супермаркет, пекарня) */
/* двері магазину доручення під вивіскою: скляні в алюмінієвій рамі, ручка-труба; стоять, поки доручення не виконано */
let SHOPDOOR=null;function shopDoorMesh(q){if(SHOPDOOR){scene.remove(SHOPDOOR);SHOPDOOR.traverse(o=>{if(o.geometry)o.geometry.dispose()});SHOPDOOR=null}if(!q||q.wx==null)return;
 const G=new THREE.Group();const M=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));const B=(w,hh,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),m);o.position.set(x,y,z);G.add(o);return o};
 const al=M(0x9aa0a6),gl=M(0x6f8fa3,{transparent:true,opacity:.55}),dk=M(0x2a2d30);
 B(1.36,.1,.1,0,2.25,.05,al);B(.1,2.3,.1,-.63,1.15,.05,al);B(.1,2.3,.1,.63,1.15,.05,al);B(1.36,.08,.1,0,.04,.05,al);/* рама */
 B(1.16,2.1,.03,0,1.14,.07,gl);B(1.16,.12,.05,0,.18,.08,al);B(1.16,.06,.05,0,1.1,.08,al);/* скло, поперечка */
 B(.04,.7,.04,.4,1.1,.14,dk);B(.04,.04,.1,.4,1.42,.11,dk);B(.04,.04,.1,.4,.78,.11,dk);/* ручка-труба */
 B(1.5,.1,.6,0,.05,.32,M(0x9c968c));/* поріг-сходинка */
 const sh=q.sy?Math.max(2.4,q.sy-.55):2.4;B(1.9,.08,.7,0,sh,.35,M(0x5d6166));/* козирок під вивіскою */
 G.position.set(q.wx+q.nx*.04,TH(q.wx,q.wz),q.wz+q.nz*.04);G.rotation.y=Math.atan2(q.nx,q.nz);G.userData.shopDoor=1;scene.add(G);SHOPDOOR=G}
window.__shopDoor=()=>SHOPDOOR;
function sjShop(){const h=S.home||P.position,wd=gameWeekday(),m=Math.floor(S.t%1440);let best=null,bd=1e9;
 for(const q of Z){if(!q.name||!/^shop:(convenience|supermarket|bakery)$/.test(q.a||''))continue;/* лише магазин із вивіскою на стіні, до якого можна підійти (owl 29.12: «Оптимаркет? А как догадаться?») */if(!q.sg||blocked(q.x,q.z,.3))continue;if(ohOpen(q.oh,wd,m)===false)continue;const d=Math.hypot(q.x-h.x,q.z-h.z);if(d<bd){bd=d;best=q}}return best}
/* соседка: подъезд жилого дома в 80–350 м от своего (зоны подъездов z.door) */
function sjParcel(){const h=S.home;const L=Z.filter(q=>q.door&&q.name).map(q=>[q,Math.hypot(q.x-h.x,q.z-h.z)]).filter(([,d])=>d>80&&d<350).sort((a,b)=>a[1]-b[1]);
 const q=(L[Math.min(L.length-1,3)]||[])[0];return q?{n:q.name,x:q.x,z:q.z}:{n:'дом рядом',x:h.x+60,z:h.z+60}}
function sjTalk(){const sj=S.sj;if(!sj){closeMenu();return}const st=sj.st;
 if(st===1){sjSet(2,false);cutPlay(sjMeetShots(),()=>{gain('sj_meet','Познакомились с хозяйкой комнаты');sub(SJ_GOAL[2],6)});return}
 if(st===4){const nb=sjParcel();sj.par=nb;openMenu('🧓 '+SJ_NAME.toUpperCase(),'<b>'+SJ_NAME+':</b> «Спасибо, золотой! А вот ещё: соседке посылка пришла ко мне, отнеси, будь добр. '+esc(nb.n)+', это рядом».',[['Отнесу',()=>{closeMenu();sjSet(5)}]]);return}
 if(st===6){openMenu('🧓 '+SJ_NAME.toUpperCase(),'<b>'+SJ_NAME+':</b> «Ну вот, ты уже свой. Комната — '+SJ_RENT.toLocaleString('ru-RU')+' ₴ в неделю, плати, когда сможешь. А работу найдёшь: на «Новій пошті» всегда нужны курьеры, и в такси можно. У нас в городе всегда кто-то нужен».',
  [['Спасибо, Ганна Петрівна!',()=>{closeMenu();sj.st=7;sj.rentDay=S.day+7;sj.due=0;setWp(null);sjNpcGone();sjRep(.2,'Обжились в Харькове');gain('sj_start','Свой в Харькове: первый вечер в городе');sub('Работа: посылки — на почте («Нова пошта», «Укрпошта»), такси — сядьте в свою машину и E. Пауза — следующая ступенька.',8);sj.tr=0;sj.trT=S.t+SJ_TAR_WAIT;sjWaitWp();save()}]]);return}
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
/* кімната хазяйки — завжди її дім (проспект Незалежності, 7), а не дім, вибраний колись у вільній грі: owl 30.12 «адрес же вроде другой должен быть, а не на Рымарской» —
   у старому збереженні на телефоні лишився S.home з Римарської, і історія брала його. Автотест start.mjs story_home */
function sjBegin(){const hd=homeDefault();if(hd&&(!S.home||S.home.ad!==hd.ad))setHome(hd);S.sj={v:1,st:0,due:0};S.home.rent=true;S.home.rooms=1;S.wp=null;setWp(null);sjHomeZ();
 cutPlay(sjArriveShots(),()=>{if(!S.sj||S.sj.st)return;openMenu('📞 ЗВОНИТ '+SJ_NAME.toUpperCase(),'<b>'+SJ_NAME+':</b> «Алло! Ты уже в Харькове? Я на месте, жду у подъезда: '+esc(S.home.ad)+'. Иди по метке, не заблудишься».',[['Иду!',()=>{closeMenu();sjSet(1,false);sub(SJ_GOAL[1]+' '+(TOUCHDEV?'Иди: веди пальцем слева. Карта — мини-карта.':'Иди: WASD, бег — Shift. Карта — M.'),8)}]])})}
/* ---------- каждый шаг игры (09-loop step) ---------- */
function sjTick(dt){const sj=S.sj;if(!sj||CUT.on)return;SJ.t+=dt;if(SJ.t<.25)return;const k=SJ.t;SJ.t=0;/* людину історії хтось прибрав зі сцени — зону теж прибираємо, далі вона з'явиться знову (а не «ГОВОРИТЬ» з порожнім місцем) */if(SJ.npc&&!SJ.npc.parent)sjNpcGone();if(SJ.tar&&!SJ.tar.parent)tarGone();
 if(sj.st>=1&&sj.st<7&&!SJ.npc&&!(typeof MET!=='undefined'&&MET.on)&&!(typeof APT!=='undefined'&&APT.on))sjNpcSpawn();
 if(SJ.npc&&sj.st>=1&&sj.st<7){/* хозяйка смотрит на героя, когда он рядом */const g=SJ.npc.position,d=Math.hypot(P.position.x-g.x,P.position.z-g.z);if(d<12)SJ.npc.rotation.y=Math.atan2(P.position.x-g.x,P.position.z-g.z);
  if(sj.st===1&&d<4.5&&!inCar&&!$('menu').classList.contains('on'))sjTalk()}
 if(sj.st===2&&((typeof APT!=='undefined'&&APT.on)||(typeof MET!=='undefined'&&MET.on&&MET.st==='pod'))){sjSet(3,false);sub(SJ_NAME+' (сообщение): «Устроился? Купи, пожалуйста, батон и кефир — и принеси мне к подъезду».',7)}
 if(sj.st===5&&sj.par&&!inCar&&Math.hypot(P.position.x-sj.par.x,P.position.z-sj.par.z)<TAR_R.parcel){S.money+=150;big('ПОСЫЛКА ОТДАНА','#7CFC5A');sub('Соседка: «Ой, спасибо! Вот, возьми» (+150 ₴). Вернитесь к хозяйке.',6);sjInvDel('Батон и кефир');sjSet(6,false)}
 sjTarTick();
 /* аренда: раз в 7 игровых дней +1 500 ₴ к долгу, напоминание мягкое; выселения нет */
 if(sj.st>=7&&S.home&&S.home.rent&&sj.rentDay&&S.day>=sj.rentDay){sj.rentDay+=7;sj.due=(sj.due||0)+SJ_RENT;sub(SJ_NAME+': «Напоминаю про комнату — '+sj.due.toLocaleString('ru-RU')+' ₴. Без спешки». Заплатить — у подъезда.',7);sjHomeZ();save()}}
/* ---------- первая история: Тарас, уличный музыкант (персонаж придуман) ----------
 tr: 0 ещё не знакомы (через полтора игровых часа после старта — сообщение от хозяйки), 1 забрать гитару у мастера-друга, 2 отнести гитару,
 3 расклеить 3 афиши у ХНАТОБа, 4 привезти колонку на машине, 5 вечером (19:00–23:00) прийти к «Дзеркальному струменю» — концерт, 6 история пройдена */
const TAR_N='Тарас';
function tarSpot(){if(SJ.tarXZ)return SJ.tarXZ;const o=(D.lm||[]).find(b=>/Дзеркальний струмінь/.test(b.n||''))||{x:390,z:533};
 for(const r of[10,12,14,9,16])for(let k=0;k<16;k++){const a=k/16*Math.PI*2,x=o.x+Math.sin(a)*r,z=o.z+Math.cos(a)*r;if(!blocked(x,z,.5)&&!(typeof roadDist==='function'&&roadDist(x,z)<1.5))return SJ.tarXZ={x,z,fx:o.x,fz:o.z}}
 return SJ.tarXZ={x:o.x+10,z:o.z,fx:o.x,fz:o.z}}
function tarSpawn(){if(SJ.tar)return;const q=tarSpot();const g=person({f:false,coat:0x3a4a3a,pants:0x22252a,hat:0x2b2b2b,hair:0x3a2a20,skin:0xe3bd9f,scarf:0x8b1e1e,k:1});
 g.position.set(q.x,TH(q.x,q.z),q.z);g.rotation.y=Math.atan2(q.fx-q.x,q.fz-q.z)+Math.PI;scene.add(g);SJ.tar=g;PEDS.push(SJ.tarP={g,free:1,sj:1,sp:0,t:0});SJ.tarZ={sjn:1,name:TAR_N,x:q.x,z:q.z,npc:tarTalk};Z.push(SJ.tarZ)}
function tarGone(){if(!SJ.tar)return;scene.remove(SJ.tar);const i=PEDS.indexOf(SJ.tarP);if(i>=0)PEDS.splice(i,1);const j=Z.indexOf(SJ.tarZ);if(j>=0)Z.splice(j,1);SJ.tar=SJ.tarZ=SJ.tarP=null}
/* подъезд жилого дома на расстоянии lo..hi от точки (мастер и дом Тараса — придуманы, адрес — обычный жилой дом с карты) */
function tarDoor(x,z,lo,hi,skip){const L=Z.filter(q=>q.door&&q.name&&q.name!==skip).map(q=>[q,Math.hypot(q.x-x,q.z-z)]).filter(([,d])=>d>lo&&d<hi).sort((a,b)=>a[1]-b[1]);const q=(L[Math.min(L.length-1,2)]||[])[0];return q?{n:q.name,x:q.x,z:q.z}:{n:'дом рядом',x:x+lo,z:z}}
/* радіуси, де крок історії зараховується; мітка GPS цих кроків знімається на 1 м ближче (09-loop), щоб «НА МЕСТЕ» не з'являлось раніше, ніж афіша клеїться.
   Афіша — 4,5 м (була 3 м: owl 30.12 «Афиши в заданиях не клеится сами. Нужно что-то ждать еще» — мітка зникала за 10 м, і гравець чекав) */
const TAR_R={poster:4.5,guitar:7,kolonka:9,parcel:7};
/* афиши: 3 места на тротуаре вокруг театра */
function tarPosters(){const o=(D.lm||[]).find(b=>/ХНАТОБ/.test(b.n||''))||{x:240,z:468};const P3=[];
 for(let k=0;k<24&&P3.length<3;k++){const a=k/24*Math.PI*2*3,r=38+(k%3)*6,x=o.x+Math.sin(a)*r,z=o.z+Math.cos(a)*r;if(blocked(x,z,.6)||(typeof roadDist==='function'&&roadDist(x,z)<1))continue;if(P3.some(p=>Math.hypot(p.x-x,p.z-z)<25))continue;P3.push({x:+x.toFixed(1),z:+z.toFixed(1),d:0})}
 while(P3.length<3)P3.push({x:o.x+40*P3.length,z:o.z+30,d:0});return P3}
/* наклеенная афиша — тумба со столбиком (видна, пока идёт история) */
function tarPosterMesh(p){const G=new THREE.Group();const y=TH(p.x,p.z);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2,6),new THREE.MeshLambertMaterial({color:0x3a3a3a}));pole.position.y=1;G.add(pole);
 const tex=canvasTex(64,96,(g,w,h)=>{g.fillStyle='#f1e4c4';g.fillRect(0,0,w,h);g.fillStyle='#8b1e1e';g.fillRect(0,0,w,22);g.fillStyle='#fff';g.font='bold 13px sans-serif';g.textAlign='center';g.fillText('КОНЦЕРТ',w/2,16);g.fillStyle='#222';g.font='bold 11px sans-serif';g.fillText('ТАРАС',w/2,44);g.font='10px sans-serif';g.fillText('гитара',w/2,60);g.fillText('19:00',w/2,78)});
 const pl=new THREE.Mesh(new THREE.PlaneGeometry(.6,.9),new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide}));pl.position.y=1.55;pl.position.z=.06;G.add(pl);G.position.set(p.x,y,p.z);G.rotation.y=Math.atan2(P.position.x-p.x,P.position.z-p.z);G.userData.dr=1;scene.add(G);return G}
function tarSet(tr,msg){S.sj.tr=tr;if(msg)sub(msg,7);tarWp();try{save()}catch(e){}}
function tarWp(){const sj=S.sj,tr=sj&&sj.tr;if(tr==null)return;const q=tarSpot();/* tr 4: спершу мітка на колонку, до фонтану — коли колонка в машині (раніше мітка одразу вела до фонтану, а гілка колонки не спрацьовувала ніколи) */if(tr===0&&sj.trMsg||tr===2||tr===4&&sj.trKk||tr===5)setWp({n:TAR_N+' у «Дзеркального струменя»',x:q.x,z:q.z,sj:1});else if(tr===1&&sj.trG)setWp({n:'Мастер: '+sj.trG.n,x:sj.trG.x,z:sj.trG.z,sj:1,r:TAR_R.guitar-1});
 else if(tr===3&&sj.trA){const p=sj.trA.find(p=>!p.d);if(p)setWp({n:'Афиша у ХНАТОБа',x:p.x,z:p.z,sj:1,r:TAR_R.poster-1})}else if(tr===4&&sj.trK&&!sj.trKk)setWp({n:'Колонка: '+sj.trK.n,x:sj.trK.x,z:sj.trK.z,sj:1,r:TAR_R.kolonka-1})}
function tarTalk(){const sj=S.sj;if(!sj)return;const tr=sj.tr,T=TAR_N.toUpperCase();const M=(h,it)=>openMenu('🎸 '+T,'<b>'+TAR_N+':</b> '+h,it);
 if(tr===0){const q=tarSpot();const g=tarDoor(q.x,q.z,150,450);sj.trG=g;M('«Привет! Ты от Ганны Петровны? Выручай: моя гитара у друга-мастера, он чинил гриф. Сам не успеваю — надо готовить концерт. Заберёшь? Это '+esc(g.n)+'».',[['Заберу',()=>{closeMenu();tarSet(1,'Заберите гитару у мастера по метке GPS.')}],['Потом',null]]);return}
 if(tr===2){/* гітару могли викласти з сумки — історія від цього не застрягає */sjInvDel('Гитара Тараса');sj.trA=tarPosters();M('«Вот она! Спасибо. Теперь афиши: наклей три штуки у оперного театра, там всегда людно».',[['Наклею',()=>{closeMenu();sjInv('Афиши');tarSet(3,'Наклейте 3 афиши у ХНАТОБа — подойдите к каждой метке.')}]]);return}
 if(tr===4){M(sj.trKk?'«Колонка в машине? Ставь сюда. Всё, вечером играем!»':'«Колонка у меня дома, тяжёлая — нужна машина. Привезёшь сюда, к фонтану?»',[[sj.trKk?'Отлично':'Привезу',null]]);return}
 if(tr===5){M('«Концерт в 19:00 здесь, у фонтана. Приходи!»',[['Приду',null]]);return}
 M('«Спасибо тебе за концерт. Ещё сыграем!»',[['Пока',null]])}
function sjTarTick(){const sj=S.sj;if(!sj||sj.st<7||sj.tr==null||sj.tr>=6)return;const tp=inCar?inCar.g.position:P.position,near=(x,z,r)=>Math.hypot(tp.x-x,tp.z-z)<r;
 if(!SJ.tar&&!(typeof MET!=='undefined'&&MET.on)&&!(typeof APT!=='undefined'&&APT.on))tarSpawn();
 if(sj.tr===0&&!sj.trMsg&&S.t>=(sj.trT||0)&&S.t<sj.trT+600){sj.trMsg=1;sub(SJ_NAME+' (сообщение): «Тарас, музыкант с нашей улицы, просил помощи. Он играет у фонтана «Дзеркальний струмінь» на Сумской».',8);tarWp();save()}
 else if(sj.tr===0&&!sj.trMsg&&(S.day>1||S.t>=sj.trT+600)){sj.trT=S.t}
 if(sj.tr===1&&sj.trG&&!inCar&&near(sj.trG.x,sj.trG.z,TAR_R.guitar)){sjInv('Гитара Тараса');big('ГИТАРА','#7CFC5A');tarSet(2,'Мастер: «Гриф как новый!» Отнесите гитару Тарасу.')}
 if(sj.tr===3&&sj.trA){SJ.trM=SJ.trM||[];sj.trA.forEach((p,i)=>{if(p.d&&!SJ.trM[i])SJ.trM[i]=tarPosterMesh(p)});const p=sj.trA.find(p=>!p.d);
  if(p&&!inCar&&near(p.x,p.z,TAR_R.poster)){p.d=1;SJ.trM[sj.trA.indexOf(p)]=tarPosterMesh(p);const n=sj.trA.filter(q=>q.d).length;big('АФИША '+n+'/3','#f2c230');
   if(n>=3){sjInvDel('Афиши');const q=tarSpot();sj.trK=tarDoor(q.x,q.z,250,600,sj.trG&&sj.trG.n);tarSet(4,'Все афиши на месте. Тарас просит привезти колонку из его дома — на машине.')}else tarSet(3)}}
 if(sj.tr===4&&sj.trK&&!sj.trKk&&near(sj.trK.x,sj.trK.z,TAR_R.kolonka)){if(inCar){sj.trKk=1;big('КОЛОНКА В БАГАЖНИКЕ','#7CFC5A');tarSet(4,'Колонка в машине. Везите к Тарасу, к фонтану.')}else if(!SJ.trWarn){SJ.trWarn=1;sub('Колонка тяжёлая — пешком не донести. Нужна машина: F — сесть.',6)}}
 if(sj.tr===4&&sj.trKk){const q=tarSpot();if(near(q.x,q.z,16)){tarSet(5,'Колонка на месте. Концерт сегодня в 19:00 у фонтана.')}}
 if(sj.tr===5){const q=tarSpot(),m=S.t%1440;if(m>=19*60&&m<23*60&&!inCar&&near(q.x,q.z,14)&&!$('menu').classList.contains('on')){if(typeof ALERT!=='undefined'&&ALERT.on){if(!SJ.trAl){SJ.trAl=1;sub(TAR_N+': «Тревога — сначала в укрытие. Сыграем после отбоя».',6)}}else tarConcert()}}}
function tarConcert(){const sj=S.sj,q=tarSpot();sj.tr=5.5;const crowd=[];const a0=Math.atan2(q.x-q.fx,q.z-q.fz);
 for(let i=0;i<9;i++){const a=a0+Math.PI+(i-4)*.32,r=4+(i%3)*1.2;let x=q.x+Math.sin(a)*r,z=q.z+Math.cos(a)*r;if(blocked(x,z,.3))continue;const g=typeof randPerson==='function'?randPerson():person({});g.position.set(x,TH(x,z),z);g.rotation.y=Math.atan2(q.x-x,q.z-z);if(!g.parent)scene.add(g);const pd={g,free:1,sj:1,sp:0,t:0};PEDS.push(pd);crowd.push(pd)}
 const y=TH(q.x,q.z),hd=[q.x,y+1.4,q.z],at=(a,r,dy)=>[q.x+Math.sin(a)*r,y+dy,q.z+Math.cos(a)*r];const b=cutAngle(q.x,q.z,8,a0+Math.PI*.8);
 if(SJ.tar)SJ.tar.rotation.y=a0+Math.PI;
 cutPlay([{p0:at(b,9,3),p1:at(b+.5,7,2.2),l0:[q.fx,y+1,q.fz],l1:hd,d:5,s:'Вечер у «Дзеркального струменя». Люди останавливаются послушать.'},
  {p0:at(b+.5,7,2.2),p1:at(b+1.2,4,1.6),l0:hd,d:5,s:TAR_N+': «Спасибо, что пришли! Эту песню — для тех, кто помогал».'},
  {p0:at(b+1.2,4,1.6),p1:at(b+2,10,4),l0:hd,l1:[q.fx,y+2,q.fz],d:5,s:'Аплодисменты. В футляр для гитары падают гривны.'}],()=>{
  sj.tr=6;S.money+=500;sjRep(.3,'Концерт Тараса');gain('sj_tar','Первая история: концерт у «Дзеркального струменя»');big('+500 ₴','#7CFC5A');sub(TAR_N+': «Половина сбора — твоя. Ты теперь свой в Харькове!» Репутация растёт: работы откроются быстрее.',8);setWp(null);
  setTimeout(()=>{for(const pd of crowd){scene.remove(pd.g);const i=PEDS.indexOf(pd);if(i>=0)PEDS.splice(i,1)}if(SJ.trM)for(const m of SJ.trM)if(m)scene.remove(m);SJ.trM=null;tarGone()},45000);save()})}
/* после загрузки сохранения: метка GPS и хозяйка на месте */
function sjHomeZ(){if(typeof homeZ==='function')try{homeZ()}catch(e){}}
function sjResume(){if(!S.sj)return;if(S.sj.tr===5.5)S.sj.tr=5;if(S.sj.st>0&&S.sj.st<7){sjWp();sub(sjGoal(),6)}else if(S.sj.tr===0&&!S.sj.trMsg){sjWaitWp();sub(SJ_WAIT,6)}else if(S.sj.tr!=null&&S.sj.tr<6)tarWp()}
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
window.__sj={SJ,CUT,SJ_ALB,play:(s,d)=>cutPlay(s,d),end:()=>cutEnd(true),rep:(v,w)=>sjRep(v,w),next:()=>sjNext(),begin:()=>sjBegin(),talk:()=>sjTalk(),shop:()=>sjShop(),parcel:()=>sjParcel(),lock:()=>sjQuestLock(),note:()=>sjNote(),album:()=>sjAlbum(),albumMenu:()=>sjAlbumMenu(),tick:dt=>{SJ.t=1;sjTick(dt||.3)},tarSpot:()=>tarSpot(),tarTalk:()=>tarTalk(),S:()=>S};
