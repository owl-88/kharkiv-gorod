/* Сюжет (owl 29.12 «Да, начинай» по документу «Сюжет и задания»): каркас и старт истории без браузера.
   Справжній src/js/08s-syuzhet.js у vm з заглушками гри: репутація з 0★ і сходинки, «следующая ступенька», замок «Заданий Харькова» до 1★,
   кат-сцена (камера через window.__fc, «Пропустить», Esc, клавіші не доходять до героя), 4 доручення хазяйки, оренда 1 500 ₴ раз на 7 днів без виселення,
   репутація за доставки й таксі; плюс текстові перевірки підключення в 08/08f/09 (нова гра з 0★, старт «История», збереження S.sj).
   node tools/test/syuzhet.cjs  → 0 OK, 1 помилки */
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..','..','src','js');
const src=fs.readFileSync(path.join(R,'08s-syuzhet.js'),'utf8');
process.on('uncaughtException',e=>{console.log('syuzhet: ПОМИЛКИ\n- збій тесту: '+(e&&e.message));process.exit(1)});
const bad=[];const ok=(c,w)=>{if(!c)bad.push(w)};
/* ---- заглушки ---- */
const L={};const win={};let rafQ=[];let now=0;
function el(id){return{id,style:{},classList:{_s:new Set(),add(c){this._s.add(c)},remove(c){this._s.delete(c)},toggle(c,v){v?this._s.add(c):this._s.delete(c)},contains(c){return this._s.has(c)}},children:[],
 set innerHTML(v){this._h=v},get innerHTML(){return this._h||''},textContent:'',appendChild(c){this.children.push(c)},remove(){this.gone=1},addEventListener(){},querySelector(q){return q==='.ck'?(this._ck||(this._ck={onclick:null})):(this._cs||(this._cs={style:{},textContent:''}))}}}
const doms={menu:el('menu'),cutcss:null};const body=el('body'),head=el('head');
const document={body,head,createElement:t=>el(t),pointerLockElement:null,exitPointerLock(){}};
const listeners={};function addEventListener(t,f,cap){(listeners[t]=listeners[t]||[]).push({f,cap})}
function dispatch(t,detail){for(const l of listeners[t]||[])l.f({detail,code:detail&&detail.code,repeat:false,stopPropagation(){this.sp=1},preventDefault(){}})}
const S={money:2000,fo:70,en:90,t:540,day:1,ach:{},rep:0,inv:{},home:{ad:'вулиця Тестова, 1',x:10,z:10,dx:10,dz:8.4,nx:0,nz:1,fl:3,lv:5,H:2.7}};
const P={position:{x:0,y:0,z:0}};const Z=[];const PEDS=[];const subs=[],bigs=[],gains=[];let menu=null,wp=null,saves=0;
const ctx={window:win,document,addEventListener,performance:{now:()=>now},requestAnimationFrame:f=>rafQ.push(f),console,Math,JSON,setTimeout:(f)=>f(),
 $:id=>id==='cutcss'?doms.cutcss:doms[id]||null,S,P,Z,PEDS,K:{KeyW:1},KWst:{reputation:0,activeQuest:null},inCar:null,TOUCHDEV:false,
 kwHud(){},jlog(){},big:t=>bigs.push(t),sub:t=>subs.push(t),gain:(k,t)=>{S.ach[k]=1;gains.push(k)},save:()=>saves++,esc:s=>String(s),
 openMenu:(t,h,it)=>{menu={t,h,it};doms.menu.classList.add('on')},closeMenu:()=>{menu=null;doms.menu.classList.remove('on')},setWp:w=>{wp=w},
 fotoSet:on=>{ctx.FOTO.on=on},FOTO:{on:false},joyEnd(){},blocked:()=>false,TH:()=>0,freeSpot:(x,z)=>[x,z],
 person:()=>({position:{x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z}},rotation:{y:0},userData:{o:{}}}),scene:{add(){},remove(){}},
 homeDefault:()=>ctx.S.home,setHome:h=>{ctx.S.home=h},gameWeekday:()=>0,ohOpen:()=>true,invAdd:n=>{S.inv[n]=(S.inv[n]||0)+1},MET:{on:false},APT:{on:false}};
{const M3=function(){this.position={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z}};this.rotation={y:0};this.userData={};this.add=()=>{}};
 ctx.THREE={Group:M3,Mesh:M3,CylinderGeometry:function(){},PlaneGeometry:function(){},MeshLambertMaterial:function(){},DoubleSide:2};ctx.canvasTex=()=>({});ctx.randPerson=()=>ctx.person();ctx.roadDist=()=>5;
 ctx.D={lm:[{n:'Дзеркальний струмінь',x:390,z:533},{n:'ХНАТОБ',x:240,z:468}]};ctx.ALERT={on:false}}
ctx.window=win;vm.createContext(ctx);vm.runInContext(src+';window.__sjL={SJ_LAD,sjRepNow,sjNext,sjGoal};',ctx);const A=win.__sj,X=win.__sjL;
const frames=(n,dt)=>{for(let i=0;i<n;i++){now+=dt*1000;const q=rafQ;rafQ=[];for(const f of q)f(now)}};
/* 1. репутація і сходинки */
ok(X.sjRepNow()===0,'нова гра: репутація не 0★');
ok(/С 1★ — задания харькова/.test(X.sjNext()),'«следующая ступенька» при 0★ не називає «Задания Харькова»: '+X.sjNext());
ok(A.lock()===true&&menu&&/откроются с репутации 1★/.test(menu.h),'«Задания Харькова» відкриті при 0★');ok(/^откроются с 1★$/.test(A.note()),'підпис плитки паузи: '+A.note());ctx.closeMenu();
A.rep(.95);bigs.length=0;A.rep(.1);ok(Math.abs(S.rep-1.05)<1e-9&&ctx.KWst.reputation===S.rep,'репутація не дійшла до 1,05★ у S і KWst');
ok(bigs.some(b=>/НОВАЯ СТУПЕНЬКА: 1★/.test(b)),'перехід на 1★ без повідомлення про нову сходинку');ok(A.lock()===false,'при 1★ задання все ще закриті');
ok(/С 2★ — курьер на машине \(скоро в игре\)/.test(X.sjNext()),'наступна сходинка при 1★ не «курьер на машине (скоро в игре)»');
A.rep(10);ok(S.rep===5,'репутація вище 5★');A.rep(-20);ok(S.rep===0,'репутація нижче 0★');
/* репутація за роботу */
dispatch('kh:deliver',{ok:1});ok(Math.abs(S.rep-.1)<1e-9,'доставка вчасно не дала +0,1★');dispatch('kh:deliver',{ok:0});ok(Math.abs(S.rep-.05)<1e-9,'запізнення не забрало 0,05★');
dispatch('kh:ride',{st:5});ok(Math.abs(S.rep-.15)<1e-9,'таксі 5★ не дало +0,1★');dispatch('kh:ride',{st:3});ok(Math.abs(S.rep-.15)<1e-9,'таксі 3★ змінило репутацію');A.rep(-1);
/* 2. кат-сцена: камера через __fc, герой не керується, кінець — __fc знято, колбек один раз */
let ends=[];A.play([{p0:[0,10,0],p1:[10,10,0],l0:[0,0,0],d:2,s:'Перший кадр'},{p0:[10,10,0],l0:[0,0,0],d:1,s:'Другий'}],sk=>ends.push(sk));
ok(A.CUT.on&&body.classList.contains('cut'),'кат-сцена не ввімкнулась (body.cut)');ok(ctx.K.KeyW===0,'клавіші героя не скинуті на старті сцени');ok(ctx.FOTO.on===true,'інтерфейс не сховано на час сцени');
frames(10,.1);ok(win.__fc&&win.__fc[0]>0&&win.__fc[0]<10,'камера не рухається між точками: '+(win.__fc&&win.__fc[0]));
{const e={code:'KeyW',repeat:false,stopPropagation(){this.sp=1},preventDefault(){}};for(const l of listeners.keydown)if(l.cap)l.f(e);ok(e.sp===1,'клавіша під час сцени доходить до героя')}
frames(25,.1);ok(!A.CUT.on&&win.__fc===null,'сцена не закінчилась сама або камера не повернулась');ok(ends.length===1&&ends[0]===false,'колбек кінця сцени: '+JSON.stringify(ends));ok(ctx.FOTO.on===false,'інтерфейс не повернувся після сцени');
ends=[];A.play([{p0:[0,1,0],l0:[0,0,0],d:30,s:'Довго'}],sk=>ends.push(sk));frames(3,.1);{const e={code:'Escape',repeat:false,stopPropagation(){},preventDefault(){}};for(const l of listeners.keydown)if(l.cap)l.f(e)}
ok(!A.CUT.on&&ends.length===1&&ends[0]===true&&win.__fc===null,'Esc не пропускає сцену');
ends=[];A.play([{p0:[0,1,0],l0:[0,0,0],d:30}],sk=>ends.push(sk));A.CUT.el._ck.onclick({stopPropagation(){}});ok(!A.CUT.on&&ends[0]===true,'кнопка «Пропустить» не працює');
ends=[];A.play([{p0:[0,1,0],l0:[0,0,0],d:1}],sk=>ends.push(sk));ctx.openMenu('x','',[]);frames(20,.1);ok(A.CUT.on,'сцена йде далі під відкритим меню');ctx.closeMenu();frames(15,.1);ok(!A.CUT.on,'сцена не продовжилась після меню');
/* 3. старт історії: прибуття → дзвінок → 4 доручення */
S.rep=0;ctx.KWst.reputation=0;Z.push({name:'Продукти',a:'shop:convenience',x:60,z:10,sg:1,wx:60,wz:8.3,nx:0,nz:1,sy:3.5},{name:'вулиця Сусідня, 7',door:1,x:200,z:10},{name:'Ваш дом',home:1,x:10,z:10});
A.begin();ok(S.sj&&S.sj.st===0&&S.home.rent===true,'нова історія: немає S.sj або кімнати в найм');ok(A.CUT.on,'немає кат-сцени прибуття');
A.end();ok(menu&&/ЗВОНИТ/.test(menu.t)&&/вулиця Тестова, 1/.test(menu.h),'після прибуття немає дзвінка хазяйки з адресою');menu.it[0][1]();
ok(S.sj.st===1&&wp&&wp.x===10,'після дзвінка немає мітки GPS до дому');
A.tick();ok(A.SJ.npc&&Z.some(q=>q.sjn),'хазяйка не з\'явилась біля під\'їзду');const g=A.SJ.npc.position;ok(Math.hypot(g.x-10,g.z-8.4)>1.5,'хазяйка стоїть просто в дверях');
P.position.x=g.x+2;P.position.z=g.z;A.tick();ok(S.sj.st===2&&A.CUT.on,'підійшли до хазяйки — немає сцени знайомства');A.end();ok(S.ach.sj_meet,'немає досягнення знайомства');
ctx.APT.on=true;A.tick();ctx.APT.on=false;ok(S.sj.st===3&&wp&&wp.n==='Продукти','зайшли додому — немає доручення в магазин з міткою');
dispatch('kh:buy',{a:'shop:pharmacy',n:'Ліки',pr:-100});ok(S.sj.st===3,'покупка в аптеці зарахувалась як продукти');
dispatch('kh:buy',{a:'shop:convenience',n:'Батон и кефир',pr:-75});ok(S.sj.st===4,'покупка в «Продуктах» не зарахувалась');
A.talk();ok(menu&&/посылка/.test(menu.h),'хазяйка не просить віднести посилку');menu.it[0][1]();ok(S.sj.st===5&&S.sj.par&&S.sj.par.n==='вулиця Сусідня, 7','посилка не на сусідню вулицю: '+JSON.stringify(S.sj.par));
/* wp_r (01.01, owl 30.12 «Афиши в заданиях не клеится сами. Нужно что-то ждать еще»): гравець підходить до мітки, доки вона не зникне («НА МЕСТЕ») — крок має зарахуватись там, не ближче */
const AR=()=>(wp&&wp.r||10)-.05;
const m0=S.money;ok(wp&&/Соседка/.test(wp.n),'немає мітки до сусідки');P.position.x=S.sj.par.x+AR();P.position.z=S.sj.par.z;A.tick();ok(S.sj.st===6&&S.money===m0+150,'посилку не віддано або не +150 ₴');
A.talk();ok(menu&&/1 500 ₴ в неделю, плати, когда сможешь/.test(menu.h.replace(/\u00a0/g,' '))&&/всегда кто-то нужен/.test(menu.h),'розмова про кімнату не та: '+(menu&&menu.h));
menu.it[0][1]();ok(S.sj.st===7&&Math.abs(S.rep-.2)<1e-9&&S.ach.sj_start,'старт не закінчився: крок '+S.sj.st+', репутація '+S.rep);ok(!A.SJ.npc&&!Z.some(q=>q.sjn),'хазяйка лишилась після старту');
/* 4. оренда: раз на 7 днів +1 500 ₴ боргу, без виселення; оплата */
S.day+=6;A.tick();ok(!S.sj.due,'борг за кімнату раніше 7 днів');S.day+=1;A.tick();ok(S.sj.due===1500,'через 7 днів немає боргу 1 500 ₴');S.day+=7;A.tick();ok(S.sj.due===3000&&S.home.rent,'борг не накопичується або виселили');
S.money=100;A.SJ.npcZ=null;ctx.S.sj.due=3000;
/* 4б. «Альбом города»: сторінка на кожну знахідку, лише перевірені тексти, сцена кожні 5 знахідок */
ctx.EGG={list:['gos','shev','univ','pokr','osn','dzerk','burs','zoo','ukr','opera'].map(k=>({k,n:'Місце '+k}))};ctx.camYaw=0;S.eggs={};
ok(A.album().length===0,'порожній альбом не порожній');S.eggs.gos=1;S.eggs.burs=1;const al=A.album();
ok(al.length===2&&/1925–1928/.test(al[0].t)&&/Серафимов/.test(al[0].t),'сторінка Госпрому без перевіреного тексту');ok(al[1].t==='','неперевірене місце отримало вигаданий текст: '+al[1].t);
A.albumMenu();ok(menu&&/2 из 10 страниц/.test(menu.h),'меню альбому: '+(menu&&menu.h));menu.it[1][1]();ok(/выцвела/.test(menu.h),'неперевірена сторінка без «подпись выцвела»');ctx.closeMenu();
for(const k of['shev','univ','pokr'])S.eggs[k]=1;dispatch('kh:egg',{k:'pokr',n:'Покровский собор',c:5,of:10});ok(A.CUT.on,'5-та знахідка без сцени альбому');A.end();ok(S.ach.alb5,'сцена альбому без досягнення');
dispatch('kh:egg',{k:'osn',n:'Памятник',c:6,of:10});ok(!A.CUT.on,'сцена альбому на 6-й знахідці');
{const txt=Object.values(A.SJ_ALB).join(' ');for(const w of['Церетели','2004','Харко'])ok(!txt.includes(w),'у альбомі неперевірений факт: '+w)}
/* 4в. перша історія: Тарас — гітара, 3 афіші, колонка машиною, концерт увечері */
{ Z.push({name:'вулиця Майстра, 3',door:1,x:390,z:833},{name:'вулиця Колонки, 9',door:1,x:690,z:533});
 const sj=S.sj;ok(sj.tr===0,'після старту історія Тараса не почалась: tr='+sj.tr);S.t=sj.trT+1;P.position.x=0;P.position.z=0;A.tick();ok(sj.trMsg&&subs.some(t=>/Тарас, музыкант/.test(t)),'немає повідомлення хазяйки про Тараса');
 ok(A.SJ.tar&&Z.some(q=>q.name==='Тарас'),'Тарас не стоїть біля фонтану');const q=A.tarSpot();ok(Math.hypot(q.x-390,q.z-533)>=8,'Тарас стоїть у фонтані');
 A.tarTalk();ok(menu&&/гитара у друга-мастера/.test(menu.h),'Тарас не просить забрати гітару');menu.it[0][1]();ok(sj.tr===1&&wp&&/Мастер/.test(wp.n),'немає мітки до майстра');
 P.position.x=sj.trG.x+AR();P.position.z=sj.trG.z;A.tick();ok(sj.tr===2&&S.inv['Гитара Тараса'],'гітару не забрано');
 A.tarTalk();menu.it[0][1]();ok(sj.tr===3&&!S.inv['Гитара Тараса']&&sj.trA.length===3,'гітару не віддано або немає 3 афіш');
 for(const p of sj.trA){ok(Math.hypot(p.x-240,p.z-468)<60,'афіша далеко від ХНАТОБу');ok(wp&&wp.x===p.x&&wp.z===p.z,'мітка не на наступній афіші');P.position.x=p.x+AR();P.position.z=p.z;A.tick();ok(p.d,'афіша не клеїться там, де зникає мітка ('+AR().toFixed(1)+' м)')}ok(sj.tr===4&&sj.trK,'3 афіші не зараховано: tr='+sj.tr);
 ok(wp&&/Колонка/.test(wp.n),'немає мітки до колонки');P.position.x=sj.trK.x+AR();P.position.z=sj.trK.z;A.tick();ok(!sj.trKk&&subs.some(t=>/[Нн]ужна машина/.test(t)),'колонку взято пішки');
 ctx.inCar={g:{position:P.position}};A.tick();ok(sj.trKk===1,'колонку не взято машиною');P.position.x=q.x+3;P.position.z=q.z;A.tick();ok(sj.tr===5,'колонку не довезено');ctx.inCar=null;
 S.t=15*60;A.tick();ok(!A.CUT.on,'концерт почався вдень');S.t=19*60+5;ctx.ALERT.on=true;A.tick();ok(!A.CUT.on&&subs.some(t=>/Тревога/.test(t)),'концерт під час тривоги');ctx.ALERT.on=false;
 const m1=S.money,r1=S.rep;A.tick();ok(A.CUT.on,'увечері немає сцени концерту');A.end();ok(sj.tr===6&&S.money===m1+500&&Math.abs(S.rep-r1-.3)<1e-9&&S.ach.sj_tar,'концерт не дав +500 ₴ і +0,3★');
 ok(A.SJ.tar===null&&!Z.some(q=>q.name==='Тарас'),'після концерту Тарас лишився (сцена має прибрати через 45 с)')}
/* 5. підключення в інших модулях (текст) */
const ui=fs.readFileSync(path.join(R,'08-ui-hero.js'),'utf8'),lp=fs.readFileSync(path.join(R,'09-loop.js'),'utf8'),so=fs.readFileSync(path.join(R,'08f-sohr.js'),'utf8');
ok(/delivered:0,wanted:0,rep:0,/.test(lp),'нова гра починається не з 0★');ok(/begin\(null,'story'\)/.test(lp)&&/История: приезд в Харьков/.test(lp),'у «Где начать?» немає історії');
ok(/if\(spot==='story'&&!sv\)\{sjBegin\(\);return\}/.test(lp),'begin не запускає історію');ok(/sjTick\(dt\)/.test(lp),'sjTick не викликається в кроці гри');
ok(/sjQuestLock\(\)\)return/.test(lp),'kwQuestMenu без замка 1★');ok(/kh:buy/.test(ui)&&/kh:deliver/.test(ui)&&/kh:ride/.test(ui),'08-ui-hero не надсилає kh:buy/kh:deliver/kh:ride');
ok(/kwQuestMenu,typeof sjNote==='function'\?sjNote\(\)/.test(ui)&&/sjGoal\(\)\?'<p class="pz-sv"><b>Сейчас:<\/b> '/.test(ui),'пауза не показує сходинку й поточне доручення');ok(/if\(z\.npc\)/.test(ui),'interact не говорить з персонажами сюжету');ok(/'sj'\]\)/.test(so)&&/sj:S\.sj\|\|null/.test(so),'S.sj не зберігається (08f-sohr.js)');
ok(/sj:sv\.sj\|\|null/.test(lp),'begin не відновлює S.sj зі збереження');ok(/for\(const r of\[1,2,3\]\)/.test(lp)&&/S\.home\.rent=false/.test(lp),'своєї квартири з кімнати не купити');
const pv=fs.readFileSync(path.join(R,'07-people-vehicles.js'),'utf8'),sm=fs.readFileSync(path.join(R,'08c-sumka.js'),'utf8');
ok(!/add\('stek'/.test(pv)&&/add\('pokr','Покровский собор'/.test(pv)&&/add\('osn',/.test(pv)&&/'opera','book'\]/.test(pv),'знахідки: «Стекляшку» і книжковий ринок не замінено на собор і пам\'ятник засновникам');
ok(/kh:egg/.test(pv)&&/EGG\.list\.filter\(q=>S\.eggs\[q\.k\]\)\.length/.test(pv),'знахідки рахують старі ключі або не кличуть альбом');ok(/'Альбом города',sjAlbumMenu/.test(sm),'«Альбома города» немає в сумці');
if(bad.length){console.log('syuzhet: ПОМИЛКИ ('+bad.length+')\n- '+bad.join('\n- '));process.exit(1)}console.log('syuzhet: OK (репутація, кат-сцена, 4 доручення, оренда, альбом, Тарас, підключення)');
