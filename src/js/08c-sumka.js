// ===== сумка (owl 22.12: «Делай всё»): покупки можно съесть на ходу, надеть, нести в руке, подарить прохожему, оставить дома на полке, выбросить в урну или сдать в магазин; безделушки — фонарик, зонт, фотоаппарат, наушники, бумажная карта, складной самокат, павербанк.
// Клавиши ПК: Q — достать последнюю вещь / убрать в сумку, R — пользоваться вещью в руке, B — сумка. Телефон: одна контекстная кнопка (действие вещи в руке), сама сумка — в меню паузы.
// Состояние — S.bag (сохраняется вместе с игрой), альбом снимков — отдельно в localStorage «kharkiv-album».
const BAG={hold:null,model:null,mk:'',ride:false,road:false,light:null,beam:null,lit:false,umb:false,music:null,zT:0,zN:0,lookT:0,shelf:null,shelfK:'',last:null,ph0:-1};
/* что можно сделать с вещью: k — вид (food еда/питьё, wear одежда, gift подарок, gad безделушка); h — модель в руке; fo/en — сытость/энергия за один раз, n — сколько раз (глотков, укусов); left — нести в левой (пакеты, коробки) */
const BI={
 'Кофе с собой':{k:'food',h:'cup',en:6,fo:1,n:3,left:0,empty:'Пустой стаканчик',verb:'глоток',ic:'☕'},
 'Чай с собой':{k:'food',h:'cup',en:4,fo:1,n:3,empty:'Пустой стаканчик',verb:'глоток',ic:'🍵'},
 'Шаурма с собой':{k:'food',h:'wrap',fo:16,en:1,n:3,empty:'Обёртка',verb:'кусь',ic:'🌯'},
 'Пирожок с собой':{k:'food',h:'wrap',fo:18,n:1,empty:'Салфетка',verb:'кусь',ic:'🥟'},
 'Вода с собой':{k:'food',h:'bottle',en:2,n:2,empty:'Пустая бутылка',verb:'глоток',ic:'💧'},
 'Термос':{k:'food',h:'flask',en:6,n:4,refill:1,verb:'глоток',ic:'☕'},
 'Конфеты':{k:'food',h:'box',fo:10,n:1,gift:.1,verb:'конфетку',ic:'🍬'},
 'Торт':{k:'food',h:'cake',fo:40,n:1,gift:.15,left:1,homeOnly:1,verb:'кусок',ic:'🎂'},
 'Пакет продуктов':{k:'food',h:'bag',fo:35,n:1,left:1,homeOnly:1,verb:'ужин',ic:'🛍'},
 'Пустой стаканчик':{k:'trash',h:'cup0'},'Обёртка':{k:'trash',h:'wrap0'},'Салфетка':{k:'trash',h:'wrap0'},'Пустая бутылка':{k:'trash',h:'bottle'},
 'Букет':{k:'gift',h:'flowers',gift:.15},'Роза':{k:'gift',h:'rose',gift:.1},'Вино':{k:'gift',h:'bottle',gift:.1},'Магнит':{k:'gift',h:'box',gift:.05},'Кружка':{k:'gift',h:'mug',gift:.05},
 'Открытки':{k:'gift',h:'box',gift:.05},'Книга о Харькове':{k:'gift',h:'book',gift:.1},'Игрушка':{k:'gift',h:'box',gift:.1},'Духи':{k:'gift',h:'box',gift:.15},'Серьги':{k:'gift',h:'box',gift:.15},
 'Крем':{k:'gift',h:'box',gift:.05},'Свеча':{k:'gift',h:'box',gift:.05},'Чай':{k:'gift',h:'box',gift:.05},'Кофе в зёрнах':{k:'gift',h:'box',gift:.05},
 'Шапка':{k:'wear',w:'hat'},'Шарф':{k:'wear',w:'scarf'},'Перчатки':{k:'wear',w:'gloves',c:0x222428},'Варежки':{k:'wear',w:'gloves',c:0x8b1e1e},'Зимняя куртка':{k:'wear',w:'coat'},'Зимние ботинки':{k:'wear',w:'boots'},'Свитер':{k:'wear',w:'sweater'},
 'Фонарик':{k:'gad',g:'torch',h:'torch',ic:'🔦'},'Велофонарь':{k:'gad',g:'torch',h:'torch',ic:'🔦',weak:1},'Зонт':{k:'gad',g:'umb',h:'umb',ic:'☂'},'Фотоаппарат':{k:'gad',g:'cam',h:'cam',ic:'📷'},
 'Наушники':{k:'gad',g:'music',ic:'🎧'},'Карта':{k:'gad',g:'map'},'Самокат':{k:'gad',g:'scoot',h:'scoot',ic:'🛴'},'Павербанк':{k:'gad',g:'pb'}};
/* где продают новое: еда с собой — в кафе и фастфуде, безделушки — в подходящих магазинах (цены примерные, Харьков 2026) */
const BAG_SELL={cafe:[['Кофе с собой',-75,{item:'Кофе с собой'}]],fast_food:[['Шаурма с собой',-150,{item:'Шаурма с собой'}],['Кофе с собой',-55,{item:'Кофе с собой'}]],
 'shop:convenience':[['Вода с собой',-25,{item:'Вода с собой'}]],'shop:supermarket':[['Вода с собой',-22,{item:'Вода с собой'}]],'shop:kiosk':[['Вода с собой',-25,{item:'Вода с собой'}],['Карта центра',-120,{item:'Карта'}]],
 'shop:bakery':[['Пирожок с собой',-45,{item:'Пирожок с собой'}]],'shop:beverages':[['Чай с собой',-40,{item:'Чай с собой'}]],
 'shop:electronics':[['Фотоаппарат',-4200,{item:'Фотоаппарат'}]],'shop:mobile_phone':[['Наушники',-700,{item:'Наушники'}]],'shop:hifi':[['Наушники',-900,{item:'Наушники'}]],
 'shop:sports':[['Складной самокат',-3500,{item:'Самокат'}]],'shop:bicycle':[['Складной самокат',-3300,{item:'Самокат'}]],
 'shop:clothes':[['Зонт',-420,{item:'Зонт'}]],'shop:hardware':[['Фонарик',-230,{item:'Фонарик'}],['Зонт',-380,{item:'Зонт'}]],'shop:gift':[['Карта центра',-120,{item:'Карта'}],['Зонт с видом Харькова',-450,{item:'Зонт'}]],
 'shop:books':[],'shop:stationery':[['Карта центра',-110,{item:'Карта'}]]};
const BAG_TR={"СУМКА":"СУМКА","Сумка пуста":"Сумка порожня","В руку":"У руку","Убрать в сумку":"Сховати в сумку","Съесть":"З'їсти","Выпить":"Випити","Надеть":"Вдягнути","Подарить":"Подарувати","Выбросить в урну":"Викинути в урну","Положить на полку":"Покласти на полицю","Сдать покупку (½ цены)":"Повернути покупку (½ ціни)","Сдать":"Повернути","Альбом":"Альбом","Зарядить телефон":"Зарядити телефон","Назад":"Назад","Закрыть":"Закрити","Полка":"Полиця","Взять":"Взяти","В руке":"У руці","Телефон":"Телефон","Заряд":"Заряд",
 "Кофе с собой":"Кава з собою","Шаурма с собой":"Шаурма з собою","Вода с собой":"Вода з собою","Пирожок с собой":"Пиріжок з собою","Чай с собой":"Чай з собою","Пустой стаканчик":"Порожній стаканчик","Обёртка":"Обгортка","Салфетка":"Серветка","Пустая бутылка":"Порожня пляшка",
 "Фонарик":"Ліхтарик","Зонт":"Парасолька","Фотоаппарат":"Фотоапарат","Наушники":"Навушники","Самокат":"Самокат","Складной самокат":"Складаний самокат","Павербанк":"Павербанк","Карта центра":"Мапа центру",
 "СВЕТ":"СВІТЛО","ЗОНТ":"ПАРАСОЛЬКА","СНИМОК":"ЗНІМОК","ГЛОТОК":"КОВТОК","КУСЬ":"КУСЬ","ПОДАРИТЬ":"ПОДАРУВАТИ","В УРНУ":"В УРНУ","ЕХАТЬ":"ЇХАТИ","СЛОЖИТЬ":"СКЛАСТИ","Телефон сел":"Телефон розрядився"};
function bagS(){const b=S.bag||(S.bag={});if(b.hand===undefined)b.hand=null;b.shelf=b.shelf||{};if(b.ph==null)b.ph=100;if(b.pb==null)b.pb=100;b.use=b.use||{};b.gd=b.gd||{day:-1,v:0};b.worn=b.worn||{};return b}
const bagHas=n=>!!(S.inv&&S.inv[n]>0);
function bagTake(n){if(!S.inv||!(S.inv[n]>0))return false;S.inv[n]--;if(!S.inv[n])delete S.inv[n];return true}
function bagPut(n){S.inv=S.inv||{};S.inv[n]=(S.inv[n]||0)+1}
const bagInfo=n=>BI[n]||{k:'misc',h:'box'};
/* что делает вещь в руке (R, кнопка на телефоне): [значок, НАДПИСЬ, функция] */
function bagUse(){const b=bagS(),n=b.hand;if(!n)return null;const I=bagInfo(n);
 if(I.k==='trash'){if(bagUrn())return['🗑','В УРНУ',()=>bagTrash(true)];return null}
 if(I.k==='food'&&!I.homeOnly)return[I.ic||'🍽',(I.verb==='кусь'?'КУСЬ':'ГЛОТОК'),bagBite];
 if(I.g==='torch')return['🔦','СВЕТ',()=>{BAG.lit=!BAG.lit;sub(BAG.lit?'Фонарик включён.':'Фонарик выключен.')}];
 if(I.g==='umb')return['☂','ЗОНТ',()=>{BAG.umb=!BAG.umb;BAG.mk=''}];
 if(I.g==='cam')return['📷','СНИМОК',bagPhoto];
 if(I.g==='scoot')return['🛴',BAG.ride?'СЛОЖИТЬ':'ЕХАТЬ',()=>{if(!BAG.ride&&(APT.on||MET.on)){sub('Здесь на самокате не поехать.');return}BAG.ride=!BAG.ride;BAG.mk='';sub(BAG.ride?'Самокат разложен: едем по тротуару, на проезжей части — пешком рядом.':'Самокат сложен.')}];
 const p=bagPed();if(p&&(I.gift||I.k==='gift'||I.k==='food'))return['🎁','ПОДАРИТЬ',()=>bagGift(p)];return null}
/* кнопка действия на телефоне: если рядом нет дверей/машин/лавок — действие вещи в руке */
function bagCtx(){try{if(inCar||!P.visible)return null;return bagUse()}catch(e){return null}}
function bagUrn(){if(APT.on||MET.on)return null;let best=null,bd=2.6;for(const p of D.pts){if(p.t!=='bin')continue;const dx=p.x-P.position.x,dz=p.z-P.position.z;if(Math.abs(dx)>bd||Math.abs(dz)>bd)continue;const d=Math.hypot(dx,dz);if(d<bd){bd=d;best=p}}return best}
function bagPed(){let best=null,bd=3;for(const p of PEDS){if(!p.g.visible||p.down>0||p.cop||p.chase||p.free)continue;const d=Math.hypot(p.g.position.x-P.position.x,p.g.position.z-P.position.z);if(d<bd){bd=d;best=p}}return best}
/* в руку: из сумки; вещь в руке убирается обратно (Q) */
function bagHold(n){const b=bagS();if(b.hand)bagStow(true);if(!bagTake(n))return;b.hand=n;BAG.last=n;BAG.mk='';BAG.lit=false;BAG.umb=false;BAG.ride=false;const I=bagInfo(n);
 sub(n+' — в руке.'+(I.k==='food'&&!I.homeOnly?(TOUCHDEV?' Кнопка действия — '+(I.verb||'глоток')+'.':' R — '+(I.verb||'глоток')+'.'):I.g==='torch'?(TOUCHDEV?' Кнопка — свет.':' R — свет.'):I.g==='umb'?(TOUCHDEV?' Кнопка — открыть.':' R — открыть.'):I.g==='cam'?(TOUCHDEV?' Кнопка — снимок.':' R — снимок.'):I.g==='scoot'?(TOUCHDEV?' Кнопка — ехать.':' R — ехать.'):(TOUCHDEV?'':' Q — убрать.')));save()}
function bagStow(quiet){const b=bagS();if(!b.hand)return;bagPut(b.hand);if(!quiet)sub(b.hand+' — в сумке.');b.hand=null;BAG.mk='';BAG.lit=false;BAG.umb=false;BAG.ride=false;save()}
function bagQ(){const b=bagS();if(b.hand){bagStow();return}const n=BAG.last&&bagHas(BAG.last)?BAG.last:Object.keys(S.inv||{}).find(k=>BI[k]&&BI[k].h);if(n)bagHold(n);else sub('В сумке нечего взять в руку.')}
/* еда на ходу: глоток/укус из руки; последний — остаётся пустой стаканчик/обёртка, их — в урну */
function bagBite(){const b=bagS(),n=b.hand;if(!n)return;const I=bagInfo(n);if(I.k!=='food')return;if(I.homeOnly&&!APT.on){sub(n+' — лучше дома.');return}
 const u=(b.use[n]||0)+1;S.fo=Math.min(100,S.fo+(I.fo||0));S.en=Math.min(100,S.en+(I.en||0));const left=(I.n||1)-u;
 sub(n+': '+(I.verb||'глоток')+((I.fo?' · сытость +'+I.fo:'')+(I.en?' · энергия +'+I.en:''))+(left>0?' (ещё '+left+')':''));
 if(left>0)b.use[n]=u;else{delete b.use[n];if(I.refill){b.use[n]=I.n;sub('Термос пуст. Дома можно налить снова.');b.hand=n;BAG.mk=''}else{b.hand=I.empty||null;BAG.mk='';if(I.empty)sub(n+' — всё. В руке: '+I.empty.toLowerCase()+', урна рядом? '+(TOUCHDEV?'Кнопка':'R')+' — в урну.')}}
 if((I.fo||0)>=15)gain('food','Наелись по-харьковски');save()}
/* термос: последний «глоток» помечается как пустой; дома — снова полный */
function bagEatBag(n){const I=bagInfo(n);if(I.homeOnly&&!APT.on){sub(n+' — лучше съесть дома.');return}if(!bagTake(n))return;const b=bagS();const k=I.homeOnly?1:(I.n||1)-(b.use[n]||0);S.fo=Math.min(100,S.fo+(I.fo||0)*k);S.en=Math.min(100,S.en+(I.en||0)*k);delete b.use[n];if(I.refill){bagPut(n);b.use[n]=I.n;}else if(I.empty&&!I.homeOnly)bagPut(I.empty);sub(n+' — '+(I.homeOnly?'съели дома':'готово')+'. Сытость '+Math.round(S.fo)+', энергия '+Math.round(S.en)+'.'+(I.empty&&!I.homeOnly?' '+I.empty+' — в сумке, выбросьте в урну.':''));save()}
function bagTrash(fromHand,n){const b=bagS();const u=bagUrn();if(!u){sub('Урны рядом нет — урны стоят у скамеек и остановок.');return false}if(fromHand){n=b.hand;b.hand=null;BAG.mk=''}else if(!bagTake(n))return false;delete b.use[n];BAG.urnN=(BAG.urnN||0)+1;sub(n+' — в урне.'+(bagInfo(n).k==='trash'?' Город чище.':''));if(BAG.urnN===3)gain('urn','Город чище: мусор только в урну');save();return true}
/* подарок прохожему: +репутация (одному человеку — один раз, за игровой день — не больше 0,3) */
function bagGift(p,n){const b=bagS();if(!p){sub('Подарить можно человеку рядом.');return}if(p.gifted){say(p.g,'Дякую, вже є!',pedFem(p));return}n=n||b.hand;if(!n)return;
 if(b.hand===n){b.hand=null;BAG.mk='';BAG.lit=BAG.umb=BAG.ride=false}else if(!bagTake(n))return;delete b.use[n];
 const I=bagInfo(n);let dv=I.gift||(I.k==='food'?.05:.03);if(b.gd.day!==S.day)b.gd={day:S.day,v:0};dv=Math.max(0,Math.min(dv,.3-b.gd.v));b.gd.v+=dv;p.gifted=1;
 p.wait=Math.max(p.wait||0,2.6);p.faceP=1;const fem=pedFem(p),ph=['Дякую!','Ой, дякую!','Як приємно!','Оце так! Дякую!'];say(p.g,ph[Math.floor(Math.random()*ph.length)],fem);
 let r0=null;if(typeof KWst!=='undefined'&&KWst){r0=+KWst.reputation;KWst.reputation=Math.min(5,+(r0+dv).toFixed(2));S.rep=KWst.reputation;kwHud()}else S.rep=Math.min(5,(S.rep||0)+dv);
 const rv=typeof KWst!=='undefined'&&KWst?KWst.reputation:S.rep;sub('Подарили: '+n.toLowerCase()+'. '+(dv>0&&r0!=null&&rv>r0?'Репутация +'+(rv-r0).toFixed(2)+'.':rv>=5?'Репутация и так максимальная, но человеку приятно.':'Человеку приятно (репутация за сегодня уже выросла).'));gain('gift','Порадовали прохожего подарком');save()}
/* одежда из сумки — сразу на героя */
function bagWear(n){const I=bagInfo(n);if(I.k!=='wear'||!bagTake(n))return;const b=bagS(),h={};
 if(I.w==='hat'){h.hatT='knit'}else if(I.w==='scarf'){h.scarfOn=1}else if(I.w==='coat'){h.coatT='puffer'}else if(I.w==='boots'){h.shoe=1}else if(I.w==='gloves'){b.gl=I.c}
 b.worn[n]=1;if(Object.keys(h).length)applyHero(h);else applyHero();sub('Надели: '+n.toLowerCase()+'.'+(I.w==='sweater'?' Под курткой теплее.':''));gain('wear','Обновка из магазина — сразу на себя');save()}
/* полка дома */
function bagShelfPut(n){const b=bagS();if(!APT.on)return;if(!bagTake(n))return;b.shelf[n]=(b.shelf[n]||0)+1;BAG.shelfK='';sub(n+' — на полке дома.');save()}
function bagShelfTake(n){const b=bagS();if(!(b.shelf[n]>0))return;b.shelf[n]--;if(!b.shelf[n])delete b.shelf[n];bagPut(n);BAG.shelfK='';sub(n+' — снова в сумке.');save()}
function bagShelfMenu(){const b=bagS(),e=Object.entries(b.shelf),inv=Object.keys(S.inv||{});openMenu('ПОЛКА',e.length?'На полке: '+e.map(([n,c])=>esc(n)+(c>1?' ×'+c:'')).join(', ')+'.':'Полка пустая. Можно оставить здесь вещи из сумки.',e.map(([n])=>['Взять: '+n,()=>bagShelfTake(n)]).concat(inv.map(n=>['Положить: '+n,()=>bagShelfPut(n)])).concat([['Закрыть',null]]))}
/* сдать в магазин: за половину цены, только то, что этот магазин продаёт, и не еду */
function bagPrice(z,n){for(const[,pr,f]of(bagBase(z)||[]).concat(BAG_SELL[z.a]||[]))if(f&&f.item===n&&pr<0)return-pr;return 0}
function bagReturnMenu(z){const L=Object.keys(S.inv||{}).filter(n=>bagInfo(n).k!=='food'&&bagInfo(n).k!=='trash'&&bagPrice(z,n)>0);openMenu('СДАТЬ ПОКУПКУ','Магазин возьмёт назад за половину цены.',L.map(n=>{const v=Math.floor(bagPrice(z,n)/2);return['Сдать: '+n,()=>{if(!bagTake(n))return;S.money+=v;sub(n+' — сдали, +'+v+'₴.');save()},false,'+'+v+'₴']}).concat([['Назад',null]]))}
function bagBase(z){return z.__acts}
/* зона с дополнительными товарами: в кафе — «с собой», в магазинах — безделушки, «Сдать покупку» если есть что сдать */
function bagAug(z){if(z.__bag||z.apt||z.met||z.metro||z.door||!z.a)return;const base=z.acts;if(!Array.isArray(base))return;z.__bag=1;z.__acts=base;
 Object.defineProperty(z,'acts',{configurable:true,enumerable:true,get(){const ex=(BAG_SELL[z.a]||[]).filter(([,,f])=>!base.some(q=>q[2]&&q[2].item===f.item));let L=base.concat(ex);
   if(Object.keys(S.inv||{}).some(n=>bagInfo(n).k!=='food'&&bagInfo(n).k!=='trash'&&bagPrice(z,n)>0))L=L.concat([['Сдать покупку (½ цены)',0,{fn:()=>bagReturnMenu(z)}]]);return L},set(v){z.__acts=v}})}
/* меню сумки: список вещей → у каждой свои действия */
function bagMenu2(){const b=bagS(),e=Object.entries(S.inv||{});const ph=Math.round(b.ph);
 const txt=(b.hand?'В руке: <b>'+esc(b.hand)+'</b>. ':'')+'Телефон: '+ph+'%'+(bagHas('Павербанк')?', павербанк '+Math.round(b.pb)+'%':'')+'.<br>'+(e.length?'Что берём?':'Сумка пуста. Покупки из магазинов попадают сюда.')+(TOUCHDEV?'':'<br><small>Q — достать/убрать, R — пользоваться, B — сумка</small>');
 const items=e.map(([n,c])=>[n+(c>1?' ×'+c:''),()=>bagItemMenu(n),false,bagInfo(n).k==='wear'?'надеть':bagInfo(n).k==='food'?'еда':bagInfo(n).k==='trash'?'мусор':bagInfo(n).g?'безделушка':'']);
 if(b.hand)items.unshift(['Убрать в сумку: '+b.hand,()=>bagStow()]);
 if(BAG.album().length)items.push(['Альбом',bagAlbum,false,BAG.album().length+' снимков']);if(APT.on)items.push(['Полка',bagShelfMenu]);
 items.push(['Закрыть',null]);openMenu('СУМКА',txt,items)}
function bagItemMenu(n){const I=bagInfo(n),b=bagS(),L=[];if(!bagHas(n)){bagMenu2();return}
 if(I.h)L.push(['В руку',()=>bagHold(n)]);
 if(I.k==='food')L.push([(I.h==='cup'||I.h==='bottle'||I.h==='flask')?'Выпить':'Съесть',()=>bagEatBag(n),I.homeOnly&&!APT.on,I.homeOnly&&!APT.on?'дома':'']);
 if(I.k==='wear')L.push(['Надеть',()=>bagWear(n)]);
 if(I.g==='pb')L.push(['Зарядить телефон',()=>{if(b.pb<5){sub('Павербанк разряжен — зарядится дома.');return}const need=Math.min(100-b.ph,b.pb*1.2);b.ph+=need;b.pb-=need/1.2;sub('Телефон заряжен: '+Math.round(b.ph)+'%. Павербанк: '+Math.round(b.pb)+'%.');save()},b.ph>=99,Math.round(b.ph)+'%']);
 if(I.g==='map')L.push(['Посмотреть карту',()=>{openMap()},false,'находки отмечены']);
 if(I.g==='music')L.push([BAG.music?'Снять наушники':'Надеть наушники',()=>{bagMusic(!BAG.music)}]);
 const p=bagPed();if(p&&I.k!=='trash'&&I.k!=='wear'&&I.g==null)L.push(['Подарить',()=>bagGift(p,n),false,'человеку рядом']);
 if(bagUrn())L.push(['Выбросить в урну',()=>bagTrash(false,n)]);
 if(APT.on)L.push(['Положить на полку',()=>bagShelfPut(n)]);
 L.push(['Назад',bagMenu2]);openMenu(esc(n.toUpperCase()),bagDesc(n),L)}
function bagDesc(n){const I=bagInfo(n);return I.k==='food'?(I.homeOnly?'Можно съесть дома.':'Можно съесть на ходу: возьмите в руку и '+(TOUCHDEV?'жмите кнопку действия.':'жмите R.')):I.k==='wear'?'Надеть прямо сейчас.':I.g==='torch'?'Возьмите в руку: свет ночью во дворах, подъездах и в метро.':I.g==='umb'?'Возьмите в руку и откройте.':I.g==='cam'?'Возьмите в руку и снимайте: снимки — в альбоме сумки.':I.g==='music'?'Своя музыка, шум улицы тише.':I.g==='map'?'Бумажная карта: на большой карте (M) видно, где ещё не найдены находки.':I.g==='scoot'?'Складной самокат: по тротуару быстрее, на проезжей части — пешком рядом.':I.g==='pb'?'Подзарядить телефон: без заряда пропадает мини-карта.':I.k==='trash'?'Выбросить в урну.':I.k==='gift'?'Можно подарить прохожему или оставить дома.':'Покупка.'}
/* ===== модели в руке: держим у кисти, вещь всегда стоит ровно (не крутится вместе с кистью) */
const BAGM={};function bagMat(c,o){const k=c+(o?JSON.stringify(o):'');return BAGM[k]||(BAGM[k]=new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})))}
function bagModel(h){const G=new THREE.Group(),m=(geo,c,sx,sy,sz,x,y,z,o)=>{const e=new THREE.Mesh(geo,bagMat(c,o));e.scale.set(sx,sy,sz);e.position.set(x||0,y||0,z||0);e.castShadow=true;G.add(e);return e};
 if(h==='cup'||h==='cup0'){m(CYLT,0xf3efe6,.04,.12,.04);m(CYLT,0x6b4a2f,.042,.035,.042,0,0);if(h==='cup')m(CYL,0x2a2a2a,.037,.012,.037,0,.065)}
 else if(h==='wrap'){m(CYL,0xd9b78a,.038,.17,.038,0,.02);m(CYL,0xe9e3d3,.041,.1,.041,0,-.03)}else if(h==='wrap0'){m(BOX,0xe9e3d3,.07,.05,.05)}
 else if(h==='bottle'){m(CYL,0x9fd3e6,.032,.2,.032,0,.03,0,{transparent:true,opacity:.75});m(CYL,0x1f6fd1,.016,.03,.016,0,.145)}
 else if(h==='flask'){m(CYL,0x4a5a68,.04,.24,.04,0,.05);m(CYL,0x222222,.043,.04,.043,0,.18)}
 else if(h==='box'){m(BOX,0xc93a3a,.1,.07,.1);m(BOX,0xf2c230,.104,.012,.02)}else if(h==='book'){m(BOX,0x2c4a7a,.16,.04,.12)}else if(h==='mug'){m(CYL,0xf2f2f2,.045,.1,.045)}
 else if(h==='cake'){m(BOX,0xf3e7d6,.26,.12,.26,0,-.12);m(BOX,0xc93a3a,.27,.015,.03,0,-.06)}
 else if(h==='bag'){m(BOX,0xe8e2d2,.11,.3,.3,0,-.18);m(BOX,0x3a7a3a,.115,.05,.305,0,-.07)}
 else if(h==='flowers'||h==='rose'){const big=h==='flowers';m(CONE,0xe8dcc0,big?.07:.03,big?.3:.28,big?.07:.03,0,big?.06:.05).rotation.x=Math.PI;const cs=big?[0xc4233b,0xf2f2f2,0xe86aa0,0xf2c230,0xc4233b,0xe86aa0,0xf2f2f2]:[0xb0142c];cs.forEach((c,i)=>{const a=i/cs.length*6.28,r=big&&i?.055:0;m(SPH,c,big?.04:.03,big?.035:.03,big?.04:.03,Math.cos(a)*r,big?.24:.21,Math.sin(a)*r)});if(big)for(let i=0;i<5;i++){const a=i*1.3;m(SPH,0x3a7a3a,.02,.03,.02,Math.cos(a)*.07,.19,Math.sin(a)*.07)}}
 else if(h==='torch'){m(CYL,0x1a1a1a,.02,.16,.02,0,0,0).rotation.x=Math.PI/2;m(CYL,0x3a3a3a,.03,.04,.03,0,0,.09).rotation.x=Math.PI/2;m(CYL,0xfff6cc,.024,.005,.024,0,0,.112,{emissive:0xfff2b0}).rotation.x=Math.PI/2}
 else if(h==='cam'){m(BOX,0x1d1d1f,.13,.08,.06);m(CYL,0x2a2a2a,.03,.05,.03,0,0,.05).rotation.x=Math.PI/2;m(CYL,0x223344,.022,.002,.022,0,0,.076,{emissive:0x101820}).rotation.x=Math.PI/2}
 else if(h==='umb'){const sh=m(CYL,0x222222,.008,1,.008);sh.name='shaft';const cp=new THREE.Group();cp.name='canopy';G.add(cp);const cn=new THREE.Mesh(BAG.UCN||(BAG.UCN=new THREE.ConeGeometry(.62,.22,10,1,true)),bagMat(0x1d3557,{side:THREE.DoubleSide}));cn.castShadow=true;cp.add(cn);const cl=new THREE.Mesh(CYL,bagMat(0x1d3557));cl.name='closed';cl.scale.set(.03,.5,.03);G.add(cl)}
 else if(h==='scoot'){const deck=m(BOX,0x2a2a2a,.13,.03,.55,0,.08,0);deck.name='deck';for(const z of[-.24,.24]){const w=m(CYL,0x111111,.06,.035,.06,0,.06,z);w.rotation.z=Math.PI/2}const st=m(CYL,0x9a9aa0,.014,1,.014);st.name='stem';const hb=m(CYL,0x111111,.014,.4,.014);hb.name='bar';hb.rotation.z=Math.PI/2}
 else m(BOX,0x8a7a5a,.09,.07,.09);
 G.userData.h=h;return G}
/* наушники — на голове поверх причёски */
function bagPhones(){const G=new THREE.Group(),bm=bagMat(0x181818);const band=new THREE.Mesh(new THREE.TorusGeometry(.105,.009,6,16,Math.PI),bm);G.add(band);for(const s of[-1,1]){const c=new THREE.Mesh(CYL,bm);c.scale.set(.04,.025,.04);c.rotation.z=Math.PI/2;c.position.set(s*.105,0,0);G.add(c)}G.name='phones';return G}
const BGV=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];
function bagHandW(r,left,out){const h=left?r.hL:r.hR;h.updateWorldMatrix(true,false);return out.setFromMatrixPosition(h.matrixWorld)}
/* после анимации: вещь в руке, наушники, свет, самокат, прохожие поворачивают голову */
function bagPost(dt){if(!running||typeof P==='undefined')return;const b=S.bag;const n=b&&b.hand,I=n?bagInfo(n):null,r=P.userData.r3,show=!!(n&&I.h&&P.visible&&!inCar);
 const key=show?I.h+(I.left?'L':'R'):'';if(key!==BAG.mk||(!show&&BAG.model)){if(BAG.model){P.remove(BAG.model);BAG.model=null}BAG.mk=key;if(show){BAG.model=bagModel(I.h);P.add(BAG.model)}}
 if(r){const ov=show?(I.left?'bag':(I.h==='scoot'&&BAG.ride?null:'phone')):null;if(r.ov!==ov)r.ov=ov;}
 if(BAG.model){const M=BAG.model,h=I.h;P.updateWorldMatrix(true,false);let hw;if(r){hw=P.worldToLocal(bagHandW(r,!!I.left,BGV[0]))}else hw=BGV[0].set(I.left?.32:-.25,I.left?.85:1.05,I.left?0:.32);
  if(h==='scoot'){const deck=M.getObjectByName('deck'),st=M.getObjectByName('stem'),bar=M.getObjectByName('bar');const on=BAG.ride&&!BAG.road;const fz=on?.2:.35,fx=on?0:-.42,bz=on?0:0;M.position.set(fx,0,bz);
   const top=on?BGV[1].set(hw.x-fx,hw.y-.02,hw.z-bz):BGV[1].set(hw.x-fx,Math.max(.7,hw.y-.03),hw.z-bz);const base=BGV[2].set(0,.1,fz);const d=top.clone().sub(base),L=d.length();st.position.copy(base).addScaledVector(d,.5);st.scale.set(.014,L,.014);st.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());bar.position.copy(top);deck.position.set(0,.08,0)}
  else if(h==='umb'){const cp=M.getObjectByName('canopy'),sh=M.getObjectByName('shaft'),cl=M.getObjectByName('closed');M.position.set(0,0,0);cp.visible=BAG.umb;sh.visible=BAG.umb;cl.visible=!BAG.umb;
   if(BAG.umb){const top=BGV[1].set(0,2.12,.16),d=top.clone().sub(hw),L=d.length();sh.position.copy(hw).addScaledVector(d,.5);sh.scale.set(.008,L,.008);sh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());cp.position.copy(top).add(BGV[2].set(0,.05,0))}else cl.position.set(hw.x,hw.y-.12,hw.z)}
  else{M.position.copy(hw);if(I.left){const s=Math.sign(hw.x)||1;M.position.x+=s*.06;M.position.y-=.02}else{M.position.z+=.02;M.position.y+=h==='flowers'||h==='rose'?-.02:.02}
   M.rotation.set(h==='torch'?.18:h==='wrap'?.25:0,0,0)}}
 /* наушники на голове */const wantPh=!!(BAG.music&&r&&P.visible&&!inCar);if(wantPh&&(!BAG.ph||BAG.ph.parent!==r.head)){if(BAG.ph&&BAG.ph.parent)BAG.ph.parent.remove(BAG.ph);BAG.ph=bagPhones();const bz=P3.H.parts.Hair_Buzzed;BAG.ph.position.set((bz.mn[0]+bz.mx[0])/2,(bz.mn[1]+bz.mx[1])/2+.02,(bz.mn[2]+bz.mx[2])/2-.01);const rx=(bz.mx[0]-bz.mn[0])/2;BAG.ph.scale.setScalar(Math.max(.9,rx*1.12/.105));r.head.add(BAG.ph)}else if(!wantPh&&BAG.ph&&BAG.ph.parent)BAG.ph.parent.remove(BAG.ph);
 bagTorch(show&&I.g==='torch'&&BAG.lit,I&&I.weak);bagLook(dt,show);bagShelfDraw()}
/* фонарик: прожектор от руки вперёд; луч не проходит сквозь стены (длина — до первой стены) */
function bagTorch(on,weak){if(!on&&!BAG.light)return;if(on&&!BAG.light){const L=new THREE.SpotLight(0xfff1d0,0,24,.36,.45,1.2);L.castShadow=false;scene.add(L);scene.add(L.target);BAG.light=L;
  const cg=new THREE.CylinderGeometry(.035,1,1,16,1,true);cg.translate(0,-.5,0);cg.rotateX(-Math.PI/2);const bm=new THREE.MeshBasicMaterial({color:0xfff0c0,transparent:true,opacity:.07,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});BAG.beam=new THREE.Mesh(cg,bm);BAG.beam.renderOrder=5;scene.add(BAG.beam)}
 const L=BAG.light;if(!on||!BAG.model){L.intensity=0;BAG.beam.visible=false;BAG.beamL=0;return}
 const M=BAG.model;M.updateWorldMatrix(true,false);const o=M.localToWorld(BGV[1].set(0,0,.11)),dir=BGV[2].set(0,-.18,1).normalize().transformDirection(P.matrixWorld);
 const MAX=weak?14:24;let Ld=MAX;if(APT.on||MET.on)Ld=APT.on?5:14;else{const f=camHit(o.x,o.y,o.z,o.x+dir.x*MAX,o.y+dir.y*MAX,o.z+dir.z*MAX);Ld=Math.max(.3,MAX*f)}
 /* луч упирается в землю: дальше земли тоже не светим */if(!APT.on&&!MET.on&&dir.y<-.01){const g=(o.y-TH(o.x,o.z))/-dir.y;if(g>0&&g<Ld)Ld=Math.max(.3,g+.4)}
 BAG.beamL=Ld;L.position.copy(o);L.target.position.copy(o).addScaledVector(dir,Ld);L.target.updateMatrixWorld();L.distance=Ld+.5;const H=S.t/60,dark=H<7.5||H>=16.7;L.intensity=(weak?1.3:2.2)*(dark?1:.35);
 const bm=BAG.beam;bm.visible=true;bm.position.copy(o);bm.lookAt(o.x+dir.x,o.y+dir.y,o.z+dir.z);const rr=Math.tan(.36)*Ld;bm.scale.set(rr,rr,Ld);bm.material.opacity=dark?.07:.025}
/* прохожие рядом смотрят на героя с вещью в руке */
function bagLook(dt,show){if(!P3.ready||!P3.act)return;const hx=P.position.x,hz=P.position.z,q=BGV[0];for(const g of P3.act){if(g===P)continue;const r=g.userData.r3,u=g.userData;if(!r)continue;const dx=hx-g.position.x,dz=hz-g.position.z,d=Math.hypot(dx,dz);
  let want=0;if(show&&d<7&&d>.6&&!u.sit&&g.rotation.x>-1){let a=Math.atan2(dx,dz)-g.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)<1.9)want=Math.max(-1,Math.min(1,a))}
  u.lk=(u.lk||0)+(want-(u.lk||0))*Math.min(1,dt*3);if(Math.abs(u.lk)<.01){u.lk=0;continue}
  const hb=r.bones[P3.FI.Head],nb=r.bones[P3.FI.neck_01];/* поворот головы и шеи вокруг вертикали мира */for(const[bn,k]of[[nb,.4],[hb,.6]]){if(!bn)continue;bn.parent.getWorldQuaternion(BAG.pq||(BAG.pq=new THREE.Quaternion()));const yq=(BAG.yq||(BAG.yq=new THREE.Quaternion())).setFromAxisAngle(BGV[1].set(0,1,0),u.lk*k);const inv=BAG.pq.clone().invert();bn.quaternion.premultiply(inv.multiply(yq).multiply(BAG.pq))}}}
/* фотоаппарат: снимок того, что видит камера, в альбом (до 20 снимков) */
BAG.album=()=>{try{return JSON.parse(localStorage.getItem('kharkiv-album')||'[]')}catch(e){return[]}};
function bagPhoto(){try{draw();const c=document.createElement('canvas'),W=R.domElement.width,H=R.domElement.height,k=360/Math.max(W,H);c.width=Math.round(W*k);c.height=Math.round(H*k);c.getContext('2d').drawImage(R.domElement,0,0,c.width,c.height);const img=c.toDataURL('image/jpeg',.7);
  const A=BAG.album();let hint='';const f=bagEggSeen();if(f)hint=' На снимке что-то блестит у места «'+f.n+'».';A.unshift({d:DAYNUM+S.day-1,t:Math.floor(S.t),img,w:bagWhere()});while(A.length>20)A.pop();try{localStorage.setItem('kharkiv-album',JSON.stringify(A))}catch(e){A.pop();A.pop();try{localStorage.setItem('kharkiv-album',JSON.stringify(A))}catch(e2){}}
  const fl=document.createElement('div');fl.style.cssText='position:fixed;inset:0;background:#fff;opacity:.85;z-index:50;pointer-events:none;transition:opacity .35s';document.body.appendChild(fl);requestAnimationFrame(()=>{fl.style.opacity=0;setTimeout(()=>fl.remove(),400)});
  if(AC&&AC.state==='running'&&sndOn()){const o=AC.createBufferSource(),g=AC.createGain(),n=AC.createBuffer(1,AC.sampleRate*.08,AC.sampleRate),a=n.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,3);o.buffer=n;g.gain.value=.25*(SET.vol||1);o.connect(g);g.connect(AC.destination);o.start()}
  sub('Снимок в альбоме ('+A.length+'/20).'+hint);gain('photo','Первый снимок Харькова')}catch(e){sub('Снимок не получился.')}}
function bagWhere(){try{return $('where').textContent||''}catch(e){return''}}
function bagEggSeen(){if(!EGG||!EGG.list)return null;const f=BGV[2];cam.getWorldDirection(f);for(const e of EGG.list){if(S.eggs&&S.eggs[e.k])continue;const dx=e.x-cam.position.x,dz=e.z-cam.position.z,d=Math.hypot(dx,dz);if(d>70||d<2)continue;if((dx*f.x+dz*f.z)/d/Math.hypot(f.x,f.z)>.9&&camHit(cam.position.x,cam.position.y,cam.position.z,e.x,TH(e.x,e.z)+1.1,e.z)>.97)return e}return null}
function bagAlbum(){const A=BAG.album();openMenu('АЛЬБОМ',A.length?'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px;max-height:55vh;overflow:auto">'+A.map(a=>`<figure style="margin:0"><img src="${a.img}" style="width:100%;border-radius:6px;display:block"><figcaption style="font-size:11px;opacity:.75">${esc(a.d+' · '+String(Math.floor(a.t/60)).padStart(2,'0')+':'+String(a.t%60).padStart(2,'0')+(a.w?' · '+a.w:''))}</figcaption></figure>`).join('')+'</div>':'Пока нет снимков.',[['Удалить все снимки',()=>{try{localStorage.removeItem('kharkiv-album')}catch(e){}sub('Альбом очищен.')},!A.length],['Назад',bagMenu2]])}
/* наушники: своя синтезированная музыка (аккорды, бас, тихие тарелки), шум города тише */
function bagMusic(on){if(on&&!bagHas('Наушники')&&!(S.bag&&S.bag.hand==='Наушники'))return;if(!on){if(BAG.music){const m=BAG.music;try{m.g.gain.setTargetAtTime(0,AC.currentTime,.2);setTimeout(()=>{try{m.g.disconnect()}catch(e){}},900)}catch(e){}BAG.music=null;if(SND)SND.M.gain.setTargetAtTime(sndOn()?SET.vol:0,AC.currentTime,.3)}sub('Наушники сняты.');return}
 if(!AC){sub('Звук ещё не включён — коснитесь экрана или нажмите клавишу.');return}if(BAG.music)return;const g=AC.createGain();g.gain.value=0;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;lp.connect(g);g.connect(AC.destination);g.gain.setTargetAtTime(sndOn()?.16*(SET.vol||1):0,AC.currentTime,.5);
 const nb=AC.createBuffer(1,AC.sampleRate*.2,AC.sampleRate),na=nb.getChannelData(0);for(let i=0;i<na.length;i++)na[i]=Math.random()*2-1;
 BAG.music={g,lp,nb,t:AC.currentTime+.1,step:0,song:Math.floor(Math.random()*3)};if(SND)SND.M.gain.setTargetAtTime((sndOn()?SET.vol:0)*.35,AC.currentTime,.4);sub('Наушники: своя музыка, город тише.');gain('music','Харьков под свою музыку')}
const BAG_SONG=[[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],[[50,53,57],[55,58,62],[48,52,55],[53,57,60]],[[52,55,59],[48,52,55],[55,59,62],[50,54,57]]];
function bagMusicTick(){const m=BAG.music;if(!m||!AC)return;if(AC.state!=='running')return;const bt=60/84/2;/* восьмые, 84 удара в минуту */const hz=n=>440*Math.pow(2,(n-69)/12);
 while(m.t<AC.currentTime+.35){const s=m.step,t=m.t,bar=Math.floor(s/16)%4,ch=BAG_SONG[m.song][bar],pos=s%16;
  const tone=(f,dur,vol,type,dest)=>{const o=AC.createOscillator(),e=AC.createGain();o.type=type;o.frequency.value=f;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(vol,t+.02);e.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(e);e.connect(dest||m.lp);o.start(t);o.stop(t+dur+.05)};
  if(pos===0)for(const n of ch){tone(hz(n),bt*15,.05,'triangle');tone(hz(n)*1.004,bt*15,.03,'sawtooth')}
  if(pos%4===0)tone(hz(ch[0]-12),bt*3,.22,'sine');if(pos===6||pos===10)tone(hz(ch[0]-12),bt*1.5,.14,'sine');
  if(pos%8===0){const o=AC.createOscillator(),e=AC.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);e.gain.setValueAtTime(.35,t);e.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(e);e.connect(m.g);o.start(t);o.stop(t+.2)}
  if(pos%2===1){const src=AC.createBufferSource(),hp=AC.createBiquadFilter(),e=AC.createGain();src.buffer=m.nb;hp.type='highpass';hp.frequency.value=7000;e.gain.setValueAtTime(.05,t);e.gain.exponentialRampToValueAtTime(.001,t+.05);src.connect(hp);hp.connect(e);e.connect(m.g);src.start(t);src.stop(t+.06)}
  if((pos===2||pos===7||pos===12)&&Math.random()<.7){const n=ch[Math.floor(Math.random()*3)]+12+(Math.random()<.3?2:0);tone(hz(n),bt*2,.04,'sine')}
  m.step++;m.t+=bt}}
/* полка дома: вещи на полке видно */
function bagShelfDraw(){if(!APT.on||!APT.G)return;if(!BAG.shelf||BAG.shelf.parent!==APT.G){BAG.shelf=new THREE.Group();const pl=new THREE.Mesh(BOX,bagMat(0x8a6a48));pl.scale.set(.7,.03,.2);BAG.shelf.add(pl);for(const s of[-1,1]){const b=new THREE.Mesh(BOX,bagMat(0x2a2a2a));b.scale.set(.02,.08,.18);b.position.set(s*.3,-.05,0);BAG.shelf.add(b)}BAG.shelf.position.set(5.15,1.35,5.28);APT.G.add(BAG.shelf);BAG.shelfK=''}
 const b=bagS(),k=JSON.stringify(b.shelf);if(k===BAG.shelfK)return;BAG.shelfK=k;while(BAG.shelf.children.length>3)BAG.shelf.remove(BAG.shelf.children[3]);let x=-.26;for(const[n,c]of Object.entries(b.shelf)){for(let i=0;i<Math.min(c,2)&&x<.28;i++){const I=bagInfo(n),M=bagModel(I.h&&I.h!=='scoot'&&I.h!=='umb'&&I.h!=='cake'&&I.h!=='bag'?I.h:'box');M.scale.setScalar(.8);M.position.set(x,.015+.06,0);BAG.shelf.add(M);x+=.11}}}
/* бумажная карта: на большой карте — где ещё не найдены находки */
function bagMapDraw(g,P2){if(!bagHas('Карта')||!EGG.list)return;g.save();g.font='bold 12px system-ui';g.textAlign='center';g.textBaseline='middle';for(const e of EGG.list){if(S.eggs&&S.eggs[e.k])continue;const[a,b]=P2(e.x,e.z);g.fillStyle='#f2c230';g.strokeStyle='#5a4206';g.lineWidth=2;g.beginPath();g.arc(a,b,8,0,7);g.fill();g.stroke();g.fillStyle='#5a4206';g.fillText('?',a,b+1)}g.restore()}
/* в цикле игры: заряд телефона, полка дома, товары в магазинах, самокат */
function bagTick(dt){const b=bagS();
 /* телефон садится за ~5,5 ч игры подряд; дома заряжается сам; павербанк заряжается дома тоже */if(APT.on){b.ph=Math.min(100,b.ph+dt*.8);b.pb=Math.min(100,b.pb+dt*.6)}else b.ph=Math.max(0,b.ph-dt*100/(5.5*3600));
 const lvl=b.ph<=0?0:b.ph<=25?1:2;if(lvl!==BAG.ph0){BAG.ph0=lvl;const mi=$('mini');if(mi)mi.style.visibility=lvl?'':'hidden';let el=$('bagBat');if(!el){el=document.createElement('div');el.id='bagBat';el.style.cssText='position:fixed;right:18px;z-index:3;font:600 12px system-ui;color:#fff;text-shadow:0 1px 2px #000;pointer-events:none';document.body.appendChild(el)}const mr=mi?mi.getBoundingClientRect():{bottom:200};el.style.top=(lvl?mr.bottom+4:14)+'px';el.textContent=lvl===0?'🔋 Телефон сел — мини-карты нет'+(bagHas('Павербанк')?' (павербанк в сумке)':''):lvl===1?'🔋 '+Math.ceil(b.ph)+'%':'';el.style.display=lvl===2?'none':'block'}else if(lvl===1&&BAG.ph1!==Math.ceil(b.ph)){BAG.ph1=Math.ceil(b.ph);const el=$('bagBat');if(el)el.textContent='🔋 '+BAG.ph1+'%'}
 if(b.ph<=0&&!BAG.warned){BAG.warned=1;sub('Телефон сел: мини-карты нет. Зарядите дома или павербанком из сумки.')}if(b.ph>5)BAG.warned=0;
 /* полка в квартире */if(APT.on&&!Z.some(z=>z.apt&&z.bagShelf)){const K=APT.K||1;Z.push({apt:1,bagShelf:1,name:'Полка',x:APT.AX+5.15*K,z:APT.AZ+4.95*K,acts:[['Открыть полку',0,{fn:bagShelfMenu}]]})}
 /* дома термос снова полный */if(APT.on&&b.use['Термос']){delete b.use['Термос']}
 if((BAG.zT-=dt)<=0){BAG.zT=2;if(Z.length!==BAG.zN){BAG.zN=Z.length;for(const z of Z)bagAug(z)}}
 /* наушники */if(BAG.music){if(!bagHas('Наушники'))bagMusic(false);else bagMusicTick()}
 /* самокат: едем по тротуару; на проезжей части, в квартире, в метро — пешком */const u=P.userData;if(BAG.ride){if(b.hand!=='Самокат'||inCar||APT.on||MET.on){BAG.ride=false;BAG.mk=''}else{const a=u.hd!=null?u.hd:P.rotation.y,ax=P.position.x+Math.sin(a)*1.2,az=P.position.z+Math.cos(a)*1.2;const rd=bagRoad(P.position.x,P.position.z)||bagRoad(ax,az);if(rd!==BAG.road){BAG.road=rd;if(rd&&!BAG.roadMsg){BAG.roadMsg=1;sub('Проезжая часть — самокат ведём рядом.')}}if(!BAG.road&&(u.v||0)>.4)u.sp3=0;if(BAG.road&&(u.v||0)>1.7)u.v=1.7/* на проезжей части — шагом рядом с самокатом */}}else BAG.road=false}
function bagRoad(x,z){try{return onCarriage(x,z,-.15)||inFill(x,z)||(typeof inSett==='function'&&inSett(x,z))}catch(e){return false}}
/* скорость шага: на разложенном самокате по тротуару быстрее (≈16 км/ч, с Shift ≈ 22 км/ч) */
function bagVt(vt,run){if(!BAG.ride||BAG.road||vt<=0)return vt;return run?6.2:4.4}
addEventListener('keydown',e=>{if(e.repeat||!running||inCar||(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName)))return;if($('menu').classList.contains('on')||mapOpen())return;
 if(e.code==='KeyQ')bagQ();else if(e.code==='KeyB')bagMenu2();else if(e.code==='KeyR'){const a=bagUse();if(a)a[2]();else if(S.bag&&S.bag.hand)sub(bagInfo(S.bag.hand).k==='trash'?'Урны рядом нет.':'С этим ничего не сделать — Q, чтобы убрать.')}});
/* для автотестов */
window.__bag={run:(src,a)=>eval('('+src+')')(a)/* тесты: функция выполняется внутри скрипта игры */,BAG,BI,bagS,bagHold,bagStow,bagUse,bagBite,bagGift,bagWear,bagTrash,bagShelfPut,bagShelfTake,bagReturnMenu,bagPrice,bagRoad,bagMenu2,bagPost,bagTick,bagMusic,bagEggSeen,bagPed,bagUrn};
