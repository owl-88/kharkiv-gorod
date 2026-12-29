
/* ===== Сохранение игры (owl 28.12: «Сохранение игры»): одно место для записи и чтения прогресса =====
   Ключ localStorage — KEY ('kharkiv-city-v3', 08-ui-hero.js), имя ключа не меняем: старые сохранения игроков лежат под ним.
   Формат с версией SOHR_V. Правила, чтобы будущие выкладки не ломали старые сохранения:
   1) новое поле — только с запасным значением при чтении (sohrClean / begin), старое сохранение без него должно грузиться;
   2) переименование или смена смысла поля — новый SOHR_V и шаг в sohrMigrate;
   3) поля, которых эта версия игры не знает (сохранение из более новой вкладки), не выбрасываем: sohrSave пишет их обратно (SOHR.extra).
   Когда пишем: каждые 10 с (09-loop), после покупок и заданий (save() по коду), при паузе, при уходе со страницы
   (вкладка скрыта, телефон заблокирован, переход на другое приложение, закрытие, обновление). Проверка — tools/test/sohr.mjs (блокирующая sohr в predeploy). */
const SOHR_V=4;const SOHR={extra:{},warned:false,n:0,fail:0,last:null};
const SOHR_KNOWN=new Set(['v','at','build','money','fo','en','t','day','ach','alerts','delivered','rep','kwq','story','inv','taxi','home','eggs','myCar','bag','hero','x','z','ry','yaw','pitch','mission','wp','fq','sj']);
function sohrNum(v,d,lo,hi){if(v==null||v==='')return d;v=+v;if(!isFinite(v))return d;if(lo!=null&&v<lo)v=lo;if(hi!=null&&v>hi)v=hi;return v}
/* где стоит герой: в квартире и в метро — улица у входа; за рулём или в такси — машина (раньше писалась точка, где сели в машину) */
function sohrWhere(){if(typeof MET!=='undefined'&&MET.on&&MET.ret)return{x:MET.ret[0],z:MET.ret[1]};const ap=typeof APT!=='undefined'&&APT.on;
 if(ap&&typeof aptStreet==='function'){const q=aptStreet();return{x:q[0],z:q[1]}}
 if(ap){const h=S.home;return h?{x:h.x,z:h.z}:{x:(APT.ret||[0,0])[0],z:(APT.ret||[0,0])[1]}}
 if(inCar&&inCar.g){const g=inCar.g.position,r=inCar.g.rotation.y;/* выходим справа от машины, как toggleCar */return{x:g.x+Math.cos(r)*2.4,z:g.z-Math.sin(r)*2.4,ry:r}}
 return{x:P.position.x,z:P.position.z,ry:P.rotation.y}}
function sohrData(){const w=sohrWhere();const m=S.mission;
 return Object.assign({},SOHR.extra,{v:SOHR_V,at:Date.now(),build:window.__BUILD||'',money:S.money,fo:S.fo,en:S.en,t:S.t,day:S.day,ach:S.ach,alerts:S.alerts,delivered:S.delivered,rep:S.rep,kwq:S.kwq,story:S.story,inv:S.inv||{},taxi:S.taxi||null,home:S.home||null,eggs:S.eggs||{},myCar:S.myCar||null,bag:S.bag||null,sj:S.sj||null,hero:HERO,
  x:w.x,z:w.z,ry:w.ry!=null?+w.ry.toFixed(3):null,yaw:+camYaw.toFixed(3),pitch:+camPitch.toFixed(3),
  /* доставка с оставшимся временем, метка GPS (кроме ворот заезда на время — их ставит сам заезд), встреча с другом */
  mission:m?{n:m.n,x:m.x,z:m.z,pay:m.pay,t:Math.max(1,Math.round(m.t))}:null,wp:S.wp&&!S.wp.tt?{n:S.wp.n,x:S.wp.x,z:S.wp.z}:null,fq:S.fq||null})}
/* запись: если память браузера заполнена (обычно альбом снимков), убираем старые снимки и пробуем снова — игра важнее фото */
function sohrWrite(o){let s;try{s=JSON.stringify(o)}catch(e){SOHR.fail++;return false}
 for(let k=0;k<25;k++){try{localStorage.setItem(KEY,s);SOHR.str=s;SOHR.n++;SOHR.last=o.at;return true}catch(e){
  let A=null;try{A=JSON.parse(localStorage.getItem('kharkiv-album')||'[]')}catch(_){A=[]}
  if(!Array.isArray(A)||!A.length){SOHR.fail++;if(!SOHR.warned){SOHR.warned=true;try{sub('Не удалось сохранить игру: память браузера заполнена.')}catch(_){}}return false}
  const drop=Math.max(1,Math.ceil(A.length/4));A.splice(A.length-drop,drop);/* в альбоме новые снимки в начале — убираем самые старые */
  try{if(A.length)localStorage.setItem('kharkiv-album',JSON.stringify(A));else localStorage.removeItem('kharkiv-album')}catch(_){try{localStorage.removeItem('kharkiv-album')}catch(__){}}
  SOHR.albumCut=(SOHR.albumCut||0)+drop}}SOHR.fail++;return false}
function sohrSave(){if(!running||SOHR.off)return false;/* SOHR.off — только тесты (sohr.mjs): подменить сохранение перед перезагрузкой *//* до начала игры S ещё не загружен — не затираем сохранение значениями по умолчанию */
 let o;try{o=sohrData()}catch(e){console.warn('sohr',e);SOHR.fail++;return false}
 /* ничего в игре не изменилось с прошлой записи (отличалось бы только время записи at) — не переписываем: пауза, «Нет» в «Начать заново?» и повторные события ухода со страницы не трогают сохранение (pause_menu, 28.12) */
 let sig=null;try{sig=JSON.stringify(Object.assign({},o,{at:0}));if(sig===SOHR.sig&&localStorage.getItem(KEY)===SOHR.str)return true}catch(e){}
 const ok=sohrWrite(o);if(ok)SOHR.sig=sig;
 if(ok&&SOHR.albumCut&&!SOHR.cutSaid){SOHR.cutSaid=true;try{sub('Память браузера заполнилась — удалили старые снимки из альбома ('+SOHR.albumCut+'), чтобы сохранить игру.')}catch(_){}}return ok}
/* старые форматы → текущий. v3 (до 28.12) без поля v: те же поля, без направления взгляда, доставки и метки */
function sohrMigrate(o){if(!o.v)o.v=3;if(o.v<4){o.v=4}return o}
/* чтение: битое или чужое значение → запасное, чтобы игра не падала и не показывала NaN ₴ */
function okP0(p){return p&&typeof p==='object'&&isFinite(p.x)&&isFinite(p.z)}
function sohrClean(o){o.money=sohrNum(o.money,2000);o.fo=sohrNum(o.fo,70,0,100);o.en=sohrNum(o.en,90,0,100);o.t=sohrNum(o.t,540,0,1439.99);o.day=Math.max(1,Math.floor(sohrNum(o.day,1)));
 o.rep=o.rep==null?5:sohrNum(o.rep,5,0,5);o.delivered=Math.max(0,Math.floor(sohrNum(o.delivered,0)));
 for(const k of['ach','inv','eggs'])if(!o[k]||typeof o[k]!=='object'||Array.isArray(o[k]))o[k]={};
 for(const k of['story','taxi','home','bag','kwq','fq','hero','sj'])if(o[k]!=null&&typeof o[k]!=='object')o[k]=null;
 /* сюжет (08s-syuzhet.js): крок — ціле 0..9, борг за кімнату ≥ 0 */if(o.sj){const j=o.sj;j.st=Math.max(0,Math.min(9,Math.floor(sohrNum(j.st,0))));j.due=Math.max(0,Math.floor(sohrNum(j.due,0)));if(j.par&&!okP0(j.par))j.par=null}
 if(!(o.x!=null&&o.z!=null&&isFinite(o.x)&&isFinite(o.z))){delete o.x;delete o.z}/* begin() без координат ставит героя у дома */
 const okP=p=>p&&typeof p==='object'&&isFinite(p.x)&&isFinite(p.z);if(o.mission&&!(okP(o.mission)&&isFinite(o.mission.t)&&o.mission.t>0))o.mission=null;if(o.wp&&!okP(o.wp))o.wp=null;if(o.fq&&!okP(o.fq))o.fq=null;
 return o}
function sohrLoad(){let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){o=null}if(!o||typeof o!=='object'||Array.isArray(o))return null;
 if(o.v>SOHR_V)console.warn('сохранение из более новой версии игры',o.v);
 try{o=sohrClean(sohrMigrate(o))}catch(e){return null}SOHR.extra={};for(const k in o)if(!SOHR_KNOWN.has(k))SOHR.extra[k]=o[k];return o}
/* после begin(sv): направление героя и камеры, доставка, метка GPS, встреча (begin восстанавливает остальное) */
function sohrApply(sv){if(!sv){SOHR.extra={};return}/* новая игра — поля старого сохранения не тащим */if(isFinite(sv.ry)&&sv.ry!=null&&!(typeof APT!=='undefined'&&APT.on))P.rotation.y=+sv.ry;if(isFinite(sv.yaw)&&sv.yaw!=null)camYaw=+sv.yaw;if(isFinite(sv.pitch)&&sv.pitch!=null)camPitch=sohrNum(sv.pitch,.3,-1.2,1.4);
 if(sv.mission&&!S.mission){S.mission=Object.assign({},sv.mission);try{missionBeam(S.mission)}catch(e){}}
 if(sv.fq&&!S.fq)S.fq=Object.assign({},sv.fq);
 if(sv.wp&&!S.wp){try{setWp(Object.assign({},sv.wp))}catch(e){}}}
/* новая игра поверх сохранения — сначала спросить (раньше один тап по «Новая игра» на телефоне молча затирал прогресс) */
function sohrNewAsk(sv,go){if(!sv){go();return}const nm=sv.hero&&sv.hero.name?sv.hero.name+', ':'';
 openMenu('НОВАЯ ИГРА?','Сейчас есть сохранённая игра ('+esc(nm+Math.floor(sv.money)+' ₴, день '+sv.day)+'). Новая игра удалит её: деньги, дом, сумку и задания.',
  [['Нет, продолжить сохранённую',()=>begin(sv)],['Да, начать новую',go]]);const d=$('box').querySelector('button[data-i="1"]');if(d)d.classList.add('pz-danger')}
/* уход со страницы: телефон блокируется, вкладка уходит в фон, закрытие или обновление — пишем сразу, не ждём 10 с */
function sohrLeave(){try{sohrSave()}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)sohrLeave()});addEventListener('pagehide',sohrLeave);addEventListener('beforeunload',sohrLeave);
/* просим браузер не стирать данные игры сам (Safari и Chrome чистят «неважные» сайты при нехватке места). Ничего не спрашивает у игрока */
function sohrPersist(){try{if(navigator.storage&&navigator.storage.persist&&!SOHR.pp){SOHR.pp=1;navigator.storage.persist().then(r=>{SOHR.persisted=r}).catch(()=>{})}}catch(e){}}
window.__sohr={SOHR,V:SOHR_V,KEY,data:()=>sohrData(),save:()=>sohrSave(),load:()=>sohrLoad(),clean:o=>sohrClean(o),migrate:o=>sohrMigrate(o),apply:sv=>sohrApply(sv),inCar:()=>inCar,cam:()=>[camYaw,camPitch]};
