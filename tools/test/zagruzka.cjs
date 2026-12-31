// Екран завантаження і стартове меню (owl 29.12, знімок з iPhone): поки «Строим город…» і до старту гри
// не видно кнопок керування (джойстик, прыжок, присесть, удар, пауза, фото) та HUD; авторів фото нема
// ні на завантаженні, ні в стартовому меню — лише в паузі «Источники и авторы». Екран завантаження (29.12):
// «Держпром» уночі, назва, відсоток і етап словами, факти й підказки, справжні етапи будування.
'use strict';
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..','..');
const tpl=fs.readFileSync(path.join(R,'src/index.tpl.html'),'utf8');
const loop=fs.readFileSync(path.join(R,'src/js/09-loop.js'),'utf8');
const ui=fs.readFileSync(path.join(R,'src/js/08-ui-hero.js'),'utf8');
let ok=0,fail=0;const t=(c,m)=>{if(c)ok++;else{fail++;console.log('FAIL: '+m)}};
// 1) body стартує з класом pre
t(/<body class="pre">/.test(tpl),'body без класу pre на старті');
// 2) правило CSS ховає кожен елемент інтерфейсу, що стоїть у розмітці до меню
const m=tpl.replace(/\/\*[\s\S]*?\*\//g,'').match(/([^{}]*body\.pre [^{}]*)\{display:none!important\}/);t(!!m,'нема правила body.pre {display:none!important}');
const sel=m?m[1].split(',').map(x=>x.trim().replace(/^body\.pre\s+/,'')):[];
const body=tpl.slice(tpl.indexOf('<body'),tpl.indexOf('id="menu"'));
const allow=new Set(['c','mapov','alertbar','msg','bigmap','mapClose','wpClear']);
const tops=[];const re=/<(div|button|canvas)\b([^>]*)>/g;let x;
while((x=re.exec(body))){const id=(x[2].match(/\bid="([^"]+)"/)||[])[1],cl=((x[2].match(/\bclass="([^"]+)"/)||[])[1]||'').split(/\s+/).filter(Boolean);tops.push({id,cl,a:x[2]})}
const covered=e=>sel.some(s=>(s[0]==='#'&&s.slice(1)===e.id)||(s[0]==='.'&&e.cl.includes(s.slice(1))));
// елемент усередині .hud покривається самим .hud
const hudPart=new Set(['clk','money','stars','rep','where','qline','ben','bfo']);
for(const e of tops){if(!e.id&&!e.cl.length)continue;if(allow.has(e.id)||hudPart.has(e.id)||e.cl.some(c=>['clock','money','stars','bars','rep','qline','top'].includes(c)))continue;
 if(/display:none/.test(e.a)&&!/^tb/.test(e.id||''))continue;
 t(covered(e),'не сховано до старту: '+(e.id?'#'+e.id:'.'+e.cl.join('.')))}
for(const k of ['#joy','.tb','.tb2','#tbPh','.hud','#mini','#steerBtns'])t(sel.includes(k),'у правилі нема '+k);
// 3) begin() першим ділом знімає pre, і більше ніде pre не знімається раніше
const b=loop.indexOf('function begin(sv,spot){');t(b>0,'нема begin');
t(/^function begin\(sv,spot\)\{\s*document\.body\.classList\.remove\('pre'\)/.test(loop.slice(b)),'begin не знімає клас pre першим рядком');
t((loop.match(/classList\.remove\('pre'\)/g)||[]).length===1,'клас pre знімається не лише в begin');
// 4) підпису джерел нема фіксованим блоком на екрані; авторів фото нема ні на завантаженні, ні в стартовому меню
//    (owl 29.12 «Авторы фото спрятать во вкладку авторы»), повний список — у паузі «Источники и авторы»
t(!/class="attr"/.test(tpl)&&!/\.attr\{position:fixed/.test(tpl),'підпис джерел ще висить унизу екрана (.attr)');
const AUTH=/Білоус|Star61|Bobok|Тітаренко|Titarenko|Wikimedia, CC BY/;
const bootI=tpl.indexOf('<div id="boot"'),bootJ=tpl.indexOf('</script>',bootI);const boot=tpl.slice(bootI,bootJ);
t(bootI>tpl.indexOf('id="menu"'),'екран завантаження #boot не після меню (або його нема)');
t(!AUTH.test(boot),'на екрані завантаження є автори фото');
t(!/class="cr0"/.test(loop)&&!/\.cr0\{/.test(tpl),'рядок cr0 з авторами фото ще додається');
const om=loop.indexOf("openMenu('ХАРКІВ. НЕЗЛАМНЕ МІСТО'");t(om>0,'нема стартового меню');
t(!AUTH.test(loop.slice(om,loop.indexOf('requestAnimationFrame(loop)',om))),'у стартовому меню є автори фото');
const cred=ui.slice(ui.indexOf('const CREDITS'));
t(/'Источники и авторы',creditsMenu/.test(ui)&&/OpenStreetMap/.test(cred)&&/Білоус/.test(cred)&&/Bobok/.test(cred),'у паузі нема «Источники и авторы» з OpenStreetMap і авторами фото');
t(/OpenStreetMap/.test(boot),'на екрані завантаження нема рядка © OpenStreetMap (ліцензія карти)');
// 5) екран завантаження: назва, етапи словами, факти/підказки обома мовами
t(/<div class="menu on" id="menu"><div class="box" id="box"><\/div><\/div>/.test(tpl),'у меню на старті ще стара коробка завантаження');
t(!/id="ld"|id="ldb"/.test(tpl)&&!/\$\('ld'\)|\$\('ldb'\)/.test(loop+fs.readFileSync(path.join(R,'src/js/03-housekit.js'),'utf8')),'старі #ld/#ldb ще використовуються');
t(/ХАРКІВ\. НЕЗЛАМНЕ МІСТО/.test(boot)&&!/ХАРЬКОВ\. ГОРОД|ХАРКІВ\. МІСТО/i.test(boot)&&/<svg id="bootDerzh"/.test(boot)&&/class="bootLamp"/.test(boot),'нема назви «Харків. Незламне місто», лишилась стара назва або нема силуету «Держпрома»');
const css=boot.slice(boot.indexOf('<style>'),boot.indexOf('</style>'));
t(!/\.bsnow\{[^}]*animation/.test(css),'сніг на весь екран знову анімований (гальмував будування на 15–20 с)');
t((css.match(/animation:/g)||[]).length<=1,'на екрані завантаження більше анімацій, ніж вогник щогли (кожна гальмує будування на слабкій графіці)');
// 6) етапи справжні: build асинхронний і віддає кадр перед «Дома», «Метро», «Люди»; обгортка 03z чекає build
const bld=fs.readFileSync(path.join(R,'src/js/04-build.js'),'utf8'),oz=fs.readFileSync(path.join(R,'src/js/03z-fix-obhod.js'),'utf8'),core=fs.readFileSync(path.join(R,'src/js/00-core.js'),'utf8');
t(/async function build\(\)\{/.test(bld),'build не асинхронний');
const ih=bld.indexOf("await BOOT.step('houses')"),im=bld.indexOf("await BOOT.step('metro')"),ip=bld.indexOf("await BOOT.step('people')");
t(ih>0&&im>ih&&ip>im,'етапи в build не по черзі: houses → metro → people');
t(ih<bld.indexOf('// здания')&&im<bld.indexOf('// светофоры')&&ip<bld.indexOf('ROADG=graph('),'етап у build не на своєму місці');
t(/build=async function\(\)\{const r=await b0\.apply/.test(oz),'обгортка build у 03z не чекає асинхронного build (доробки пішли б до кінця будування)');
const bs=loop.indexOf("await BOOT.step('streets')"),ab=loop.indexOf('await build();'),bd=loop.indexOf('BOOT.done();const sv=loadSave();openMenu(');
t(bs>0&&ab>bs&&bd>ab,'у 09-loop нема BOOT.step(streets) → await build() → BOOT.done() → стартове меню');
t(/function loop\(now\)\{requestAnimationFrame\(loop\);if\(BOOT\.hold\)return;/.test(loop),'між етапами малюється недобудоване місто (нема BOOT.hold у loop)');
t(/BOOT\.prog\(got\/total\)/.test(fs.readFileSync(path.join(R,'src/js/03-housekit.js'),'utf8')),'завантаження карти не рухає смугу (BOOT.prog)');
for(const [src,re,m] of [[loop,/city\.json\): '[^;]*;BOOT\.done\(\);return\}/,'city.json'],[core,/Перевір інтернет і онови сторінку\.<\/p>';window\.BOOT&&BOOT\.done\(\);throw 0/,'3D-рушій'],[core,/Немає 3D-графіки[^]*?<\/p>';window\.BOOT&&BOOT\.done\(\);throw 0/,'WebGL']])t(re.test(src),'помилку «'+m+'» сховав би екран завантаження (нема BOOT.done)');
t(/n\.id==='boot'/.test(loop)&&/closest\('#boot'\)/.test(loop)&&/function langApply\(\)\{if\(window\.BOOT\)BOOT\.lang\(LANG\)/.test(loop),'переклад не обходить екран завантаження або не перемикає його мову');
// 7) BOOT у роботі (без браузера): етапи, відсотки, мови, факти й підказки
{const vm=require('vm');const code=boot.slice(boot.indexOf('<script>')+8);const els={};
 const el=id=>els[id]||(els[id]={id,textContent:'',innerHTML:'',style:{},attrs:{},classList:{c:new Set(),add(x){this.c.add(x)}},setAttribute(k,v){this.attrs[k]=String(v)},parentNode:{removeChild(){}}});
 const mk=(lang,mob)=>{for(const k in els)delete els[k];const ctx={document:{getElementById:el,documentElement:{}},localStorage:{getItem:k=>k==='kh-lang'?'kh':null},__rawText:lang==='kh'?1:0,matchMedia:()=>({matches:mob}),performance:{now:()=>0},requestAnimationFrame:f=>f(),setTimeout:(f)=>{f();return 0},Promise,Math,String};ctx.window=ctx;vm.runInNewContext(code,ctx);return ctx};
 let c=mk('kh',false);const B=c.BOOT;
 t(els.bootT.textContent==='ХАРКІВ. НЕЗЛАМНЕ МІСТО'&&els.bootSt.textContent==='Карта'&&els.bootP.textContent==='0%','старт: не «ХАРКІВ. НЕЗЛАМНЕ МІСТО», «0% · Карта»');
 B.prog(.5);t(els.bootP.textContent==='9%','половина карти не 9%');
 const seen=[];for(const s of ['streets','houses','metro','people']){B.step(s);seen.push(els.bootP.textContent+' '+els.bootSt.textContent)}
 t(seen.join('|')==='18% Улицы|44% Дома|70% Метро|80% Люди','етапи не по черзі: '+seen.join('|'));t(B.hold===true,'між етапами BOOT.hold не стоїть');
 t(/scaleX\(0\.9\d+\)/.test(els.bootBar.style.transform),'смуга не повзе до кінця етапу «Люди»');
 B.done();t(els.bootP.textContent==='100%'&&B.hold===false&&els.boot.classList.c.has('out'),'BOOT.done не закриває екран (100%, hold=false, out)');
 const strip=els.bootF.innerHTML;const items=(strip.match(/<p>/g)||[]).length;
 t(/Знаете ли вы\?/.test(strip)&&/Подсказка/.test(strip)&&/Shift: бег/.test(strip)&&!/джойстик/.test(strip),'на ПК нема фактів чи підказок для клавіатури');
 t(items===11+5+1,'не всі факти й підказки в стрічці: '+items);
 c=mk('uk',true);t(els.bootT.textContent==='ХАРКІВ. НЕЗЛАМНЕ МІСТО'&&/Справжній центр/.test(els.bootS.textContent)&&els.bootSt.textContent==='Мапа'&&/Чи знаєте ви\?/.test(els.bootF.innerHTML)&&/джойстик/.test(els.bootF.innerHTML)&&/«Джерела й автори»/.test(els.bootF.innerHTML),'українською або на телефоні не ті тексти');
 c=mk('kh',true);c.BOOT.lang('uk');t(/Справжній центр/.test(els.bootS.textContent),'BOOT.lang не перемикає мову');
 const TX=code.match(/facts:\[[^\]]*\]/g)||[];t(TX.length===2&&TX[0].split("','").length===TX[1].split("','").length,'фактів російською й українською різна кількість');}
// 8) стартові меню українською (29.12): кожен рядок стартового меню, «Новая игра?», персонажа, адреси й «Где начать?» перекладено.
//    Ловить рядок, що лишився російським: літери ы/э/ъ/ё або російські слова після перекладу tr() (той самий словник, що в грі)
{const vm=require('vm');const Ls=loop.split('\n'),a=Ls.findIndex(l=>l.startsWith('const TRD=')),b=Ls.findIndex(l=>l.startsWith('const TRC='));
 const sk=fs.readFileSync(path.join(R,'src/js/08c-sumka.js'),'utf8');const blk=(src,at)=>{let d=0,j=src.indexOf('{',at);for(let k=j;k<src.length;k++){if(src[k]==='{')d++;else if(src[k]==='}'){d--;if(!d)return src.slice(j,k+1)}}return'{}'};
 const ctx={localStorage:{getItem:()=>'uk'}};vm.createContext(ctx);let okTr=true;
 try{vm.runInContext('var BAG_TR='+blk(sk,sk.indexOf('BAG_TR='))+';\n'+Ls.slice(a,b+1).join('\n').replace(/function trNode[\s\S]*$/,'')+';this.tr=tr',ctx)}catch(e){okTr=false}
 t(okTr&&ctx.tr('Новая игра')==='Нова гра','словник перекладу не читається тестом');
 const js=f=>fs.readFileSync(path.join(R,'src/js',f),'utf8');const fn=(src,name)=>{const i=src.indexOf('function '+name+'(');return i<0?'':src.slice(i,i+blk(src,i).length+src.slice(i).indexOf('{'))};
 const om=loop.indexOf("openMenu('ХАРКІВ. НЕЗЛАМНЕ МІСТО'");const segs=[['стартове меню',loop.slice(om,loop.indexOf('requestAnimationFrame(loop)',om))],['Новая игра?',fn(js('08f-sohr.js'),'sohrNewAsk')],['персонаж',fn(js('08-ui-hero.js'),'heroMenu')],['адреса',fn(loop,'homeMenu')],['Где начать?',fn(loop,'startMenu')]];
 const RU=/[ыэъЫЭЪёЁ]|(^|[^А-Яа-яІіЇїЄєҐґ'’])(где|что|это|как|или|если|чтобы|начать|выбрать|выберите|живёт|новая|игра|сохранённ\S*|удалит|продолжить|сейчас|есть|нет|да)(?![А-Яа-яІіЇїЄєҐґ])/i;
 for(const [n,src] of segs){t(src.length>100,'тест не знайшов меню «'+n+'»');for(let l of src.match(/'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g)||[]){l=l.slice(1,-1).replace(/\$\{[^}]*\}/g,' ').replace(/<[^>]*>/g,' ');if(!/[А-Яа-яЁё]/.test(l)||/^[\s\S]{0,2}$/.test(l.trim()))continue;const u=ctx.tr(l);t(!RU.test(u),'меню «'+n+'» українською лишилось російським: '+u.trim().slice(0,70))}}}
// 9) уся гра українською (owl 31.12 «Переделай на укр полностью все без возможности выбрать язык»): кожен рядок у коді гри після tr() — без російських літер ы/э/ъ/ё,
//    слів на «и» та російських слів; вибору мови нема; стара назва «Харьков. Город» / «Харків. Місто» ніде не видна. Новий рядок російською без перекладу — додати в TRD (09-loop, «доповнення 31.12»)
{const vm=require('vm');const Ls=loop.split('\n'),a=Ls.findIndex(l=>l.startsWith('const TRD=')),b=Ls.findIndex(l=>l.startsWith('const TRC='));
 const sk=fs.readFileSync(path.join(R,'src/js/08c-sumka.js'),'utf8');const blk=(src,at)=>{let d=0,j=src.indexOf('{',at);for(let k=j;k<src.length;k++){if(src[k]==='{')d++;else if(src[k]==='}'){d--;if(!d)return src.slice(j,k+1)}}return'{}'};
 const ctx={localStorage:{getItem:()=>'kh',removeItem(){}},window:{}};vm.createContext(ctx);
 vm.runInContext('var BAG_TR='+blk(sk,sk.indexOf('BAG_TR='))+';\n'+Ls.slice(a,b+1).join('\n').replace(/function trNode[\s\S]*$/,'')+';this.tr=tr;this.LANG=LANG',ctx);
 t(ctx.LANG==='uk','гра не українською за замовчуванням (старе kh-lang у сховищі вмикає російську): '+ctx.LANG);
 const RU=/[ыэъЫЭЪёЁ]|(^|[^А-Яа-яІіЇїЄєҐґ'’{|])[Ии]|(^|[^А-Яа-яІіЇїЄєҐґ'’])(что|это|как|где|если|чтобы|сейчас|есть|нет|кто|только|когда|тоже|его|нужно|можно|надо|здесь|сюда|ничего|очень|будет|был|была|было|под|после|между|около|куда|почему|сколько|еще|лучше|хорошо|спасибо|пожалуйста|привет|сегодня|теперь|нажми|домой|улица|город|новая|новый|выйти|войти|купить|взять|дверь|деньги|денег|работа|вот|она|они|ему|ей|себя|меня|тебя|мой|твой|ночь|утро|вечер|лето|снег|дождь|подъезд|дом|окно|стол|стул|шкаф|кот|кошка|поехали|ладно|конечно|сначала|потом|опять|снова|больше|меньше|вместе|всегда|никогда|здание|площадь|мост|река|свет|светло)(?![А-Яа-яІіЇїЄєҐґ'’])/i;
 /* навмисно не українською: дореформені вивіски на фасадах (і в назвах точок «Вивіска 1910-х…»), стилізована назва бару «Харитоновъ», нік автора фото на Commons; «Ему» — птах ему, слово українське */
 const KEEP=/^(ЛОМБАРДЪ|ПРІЕМЪ ЗАКАЗОВЪ|ИЗЪ СВОЕГО МАГАЗИНА|Константинъ|Харитоновъ|Ему)$|^Вивіска 1910-х/;let n=0;const left=[];
 for(const f of fs.readdirSync(path.join(R,'src/js')).sort()){if(f.startsWith('00a'))continue;let s=fs.readFileSync(path.join(R,'src/js',f),'utf8');
  if(f==='09-loop.js'){const q=s.split('\n');for(let i=a;i<=b;i++)q[i]='';s=q.join('\n')}if(f==='08c-sumka.js'){const i=s.indexOf('BAG_TR=');s=s.slice(0,i)+s.slice(i+blk(s,i).length+7)}
  s=s.replace(/\/\*[\s\S]*?\*\//g,' ').replace(/(^|[^:'"`\\])\/\/[^\n]*/g,'$1');
  for(let l of s.match(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g)||[]){l=l.slice(1,-1).replace(/\$\{[^}]*\}/g,' ').replace(/<[^>]*>/g,' ');if(!/[А-Яа-яЁё]/.test(l)||/wikimedia\.org/.test(l))continue;n++;const u=ctx.tr(l).trim();if(KEEP.test(u))continue;if(RU.test(u))left.push(f+': '+u.slice(0,80))}}
 /* розмітка сторінки (кнопки, підказки title, мапа) і назви з даних міста (вивіски, точки на мапі, адреси) — теж через tr(), бо їх показує та сама гра. Назви з OSM, що були російською, переписує tools/ukr-names.py */
 {const h=tpl.replace(/<script[\s\S]*?<\/script>/g,' ').replace(/<style[\s\S]*?<\/style>/g,' ').replace(/<!--[\s\S]*?-->/g,' ');for(const m of h.matchAll(/>([^<]+)<|(?:title|placeholder|aria-label)="([^"]+)"/g)){const l=(m[1]||m[2]).trim();if(!/[А-Яа-яЁё]/.test(l))continue;n++;const u=ctx.tr(l).trim();if(!KEEP.test(u)&&RU.test(u))left.push('index.tpl.html: '+u.slice(0,80))}
  const cj=JSON.parse(fs.readFileSync(path.join(R,'src/city.json'),'utf8'));const walk=o=>{if(Array.isArray(o))o.forEach(walk);else if(o&&typeof o==='object')for(const [k,v] of Object.entries(o)){if(typeof v==='string'){if((k==='n'||k==='ad')&&/[А-Яа-яЁё]/.test(v)){n++;const u=ctx.tr(v).trim();if(!KEEP.test(u)&&RU.test(u))left.push('city.json: '+u.slice(0,80))}}else walk(v)}};walk(cj)}
 t(n>2000,'тест не знайшов рядків гри: '+n);t(!left.length,left.length+' рядків лишились російськими:\n   '+left.slice(0,25).join('\n   '));
 t(!/langPick|langToggle|МОВА · ЯЗЫК|Мова \/ язык/.test(loop+fs.readFileSync(path.join(R,'src/js/07-people-vehicles.js'),'utf8')),'вибір мови ще є (langPick / рядок у налаштуваннях)');
 const OLD=/Харьков\. Город|ХАРЬКОВ\. ГОРОД|Харків\. Місто|ХАРКІВ\. МІСТО/;const code=f=>fs.readFileSync(path.join(R,'src/js',f),'utf8').replace(/\/\*[\s\S]*?\*\//g,' ').replace(/(^|[^:'"`\\])\/\/[^\n]*/g,'$1');
 const oldIn=fs.readdirSync(path.join(R,'src/js')).filter(f=>OLD.test(code(f)));t(!oldIn.length,'стара назва гри в коді: '+oldIn.join(', '));
 t(/<title>Харків\. Незламне місто<\/title>/.test(tpl)&&/<html lang="uk">/.test(tpl)&&!OLD.test(tpl.replace(/\/\*[\s\S]*?\*\//g,' ')),'у вкладці браузера не «Харків. Незламне місто» або лишилась стара назва');
 t(loop.includes("openMenu('ХАРКІВ. НЕЗЛАМНЕ МІСТО'"),'стартове меню не «ХАРКІВ. НЕЗЛАМНЕ МІСТО»');}
console.log(fail?`zagruzka: ok ${ok}, fail ${fail}`:`zagruzka: OK (${ok} перевірок: без кнопок і HUD до старту, екран завантаження з етапами, автори фото лише в «Источники и авторы»)`);process.exit(fail?1:0);
