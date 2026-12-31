// Перший запуск нового гравця (owl 31.12): «Зависает на выборе языка для новых пользователей», «Зашло, но очень долго думало»,
//   «Переделай на укр полностью все без возможности выбрать язык», «Персонаж при реестрации выглядит старой фигуркой»,
//   «Графика сбилась в квартире / Тестер был на айпаде», «Название игры «Харків. Незламне місто»».
// Чистий профіль браузера, як у гравця (без window.__rawText тестів) і зі старим kh-lang='kh' у сховищі:
//   немає вікна вибору мови; стартове меню відповідає одразу; усе, що видно (DOM і написи на canvas), українською; назва — «Харків. Незламне місто»;
//   у меню персонажа — та сама 3D-модель, що й у грі; квартира з першого запуску без втрати графіки й перезавантаження.
//   node tools/test/perviy-zapusk.mjs [--repo .] [--mob | --ipad] [--shots тека]   Код виходу: 0 — усе гаразд; 1 — знахідки; 2 — браузер не запустився.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { serve, openGame } from './lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const repo = path.resolve(arg('--repo', path.join(here, '../..'))), dev = argv.includes('--ipad') ? 'ipad' : argv.includes('--mob') ? 'mob' : 'pc';
const shots = arg('--shots', null); if (shots) fs.mkdirSync(shots, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-perviy-'));
fs.copyFileSync(path.join(repo, 'build.py'), path.join(tmp, 'build.py')); fs.mkdirSync(path.join(tmp, 'tools'));
fs.copyFileSync(path.join(repo, 'tools/modules.py'), path.join(tmp, 'tools/modules.py')); fs.cpSync(path.join(repo, 'src'), path.join(tmp, 'src'), { recursive: true });
execFileSync('python3', ['build.py'], { cwd: tmp, stdio: 'pipe' });
const { srv, url } = await serve(repo, { '/index.html': path.join(tmp, 'index.html'), '/city.json': path.join(tmp, 'city.json') });
const UA = { mob: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  ipad: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' }[dev] || null;
const VP = { pc: { width: 1280, height: 720 }, mob: { width: 390, height: 844 }, ipad: { width: 820, height: 1180 } }[dev];
const found = []; let ok = 0; const bad = why => { found.push(why); console.log('  ✗ ' + why); }; const good = why => { ok++; console.log('  ✓ ' + why); };
const chk = (c, why, info) => c ? good(why) : bad(why + (info ? ' — ' + info : ''));
// знімки не обов’язкові для перевірки: у контейнері графіка програмна й кадр міста малюється секундами, тож знімок може не встигнути
const shot = async (p, clip) => { try { await pg.screenshot({ path: p, clip, timeout: 90000 }); } catch (e) { console.log('  (знімок ' + path.basename(p) + ' не встиг)'); } };
/* до завантаження гри: старе налаштування мови (до 31.12 «kh» — російською), облік вікна вибору мови, втрати графіки, перезавантажень і всіх написів на canvas */
const init = [() => {
  try { localStorage.setItem('kh-lang', 'kh'); } catch (e) {}
  try { const n = +(sessionStorage.getItem('pz-loads') || 0) + 1; sessionStorage.setItem('pz-loads', n); window.__pzLoads = n; } catch (e) {}
  window.__pz = { picker: false, lost: 0, canvas: new Set() };
  const ft = CanvasRenderingContext2D.prototype.fillText, st = CanvasRenderingContext2D.prototype.strokeText;
  CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { if (typeof t === 'string' && window.__pz.canvas.size < 5000) window.__pz.canvas.add(t); return ft.call(this, t, ...a); };
  CanvasRenderingContext2D.prototype.strokeText = function (t, ...a) { if (typeof t === 'string' && window.__pz.canvas.size < 5000) window.__pz.canvas.add(t); return st.call(this, t, ...a); };
  window.__pz.long = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__pz.long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ entryTypes: ['longtask'] }); } catch (e) {}
  addEventListener('webglcontextlost', () => { window.__pz.lost++; }, true);
  new MutationObserver(() => { if (document.querySelector('[data-lp]') || /МОВА · ЯЗЫК/.test(document.body ? document.body.textContent : '')) window.__pz.picker = true; })
    .observe(document, { childList: true, subtree: true });
}];
const RU = /[ыэъЫЭЪёЁ]|(^|[^А-Яа-яІіЇїЄєҐґ'’{|])[Ии]|(^|[^А-Яа-яІіЇїЄєҐґ'’])(что|это|как|где|если|чтобы|сейчас|есть|нет|кто|только|когда|тоже|его|нужно|можно|надо|здесь|сюда|ничего|очень|будет|был|была|было|под|после|между|около|куда|почему|сколько|еще|лучше|хорошо|спасибо|пожалуйста|привет|сегодня|теперь|нажми|домой|улица|город|новая|новый|выйти|войти|купить|взять|дверь|деньги|денег|работа|вот|она|они|ему|ей|себя|меня|тебя|мой|твой|ночь|утро|вечер|лето|снег|дождь|подъезд|дом|окно|стол|стул|шкаф|кот|кошка|поехали|ладно|конечно|сначала|потом|опять|снова|больше|меньше|вместе|всегда|никогда|здание|площадь|мост|река|свет|светло)(?![А-Яа-яІіЇїЄєҐґ'’])/i;
const KEEP = /^(ЛОМБАРДЪ|ПРІЕМЪ ЗАКАЗОВЪ|ИЗЪ СВОЕГО МАГАЗИНА|Константинъ|Харитоновъ|Ему)$|^Вивіска 1910-х|Типъ Топъ|Приемъ заказовъ|Выборъ|Шоколадъ/; // дореформені вивіски, бар «Харитоновъ», птах ему
const OLD = /Харьков\. Город|ХАРЬКОВ\. ГОРОД|Харків\. Місто|ХАРКІВ\. МІСТО/i;
const ruOf = list => [...new Set(list)].map(s => s.trim()).filter(s => s && !KEEP.test(s) && RU.test(s));
let g;
const t0 = Date.now();
try {
  g = await openGame(url, { query: '?nofree&noao', viewport: VP, userAgent: UA, isMobile: dev !== 'pc', rawText: false, init, lowMem: dev !== 'pc', deviceScaleFactor: { mob: 3, ipad: 2 }[dev] || 0 });
} catch (e) { console.log('браузер не запустився: ' + e.message); process.exit(2); }
const pg = g.page; const W = ms => pg.waitForTimeout(ms);
const until = (f, ms = 60000) => pg.waitForFunction(f, null, { timeout: ms, polling: 300 }).then(() => true, () => false);
/* усі видимі написи сторінки: тексти, підказки, плейсхолдери */
const seen = () => pg.evaluate(() => { const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const e = n.parentElement; if (!e || e.closest('script,style')) continue; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') continue; if (n.nodeValue.trim()) out.push(n.nodeValue); }
  for (const e of document.querySelectorAll('[placeholder],[title],[aria-label]')) for (const a of ['placeholder', 'title', 'aria-label']) if (e.getAttribute(a)) out.push(e.getAttribute(a));
  return out; });
const btn = re => pg.evaluate(src => { const r = new RegExp(src); const b = [...document.querySelectorAll('#box button')].find(b => r.test(b.textContent)); if (b) b.click(); return !!b; }, re.source);
const allSeen = [];
let code = 0;
try {
  console.log('perviy-zapusk.mjs (' + { pc: 'ПК', mob: 'телефон', ipad: 'iPad' }[dev] + ')');
  // 1. старт: без вибору мови, українською, нова назва
  const s1 = await pg.evaluate(() => ({ picker: __pz.picker, title: document.title, lang: document.documentElement.lang, h: document.querySelector('#box h2') && document.querySelector('#box h2').textContent,
    b: [...document.querySelectorAll('#box button')].map(b => b.textContent.trim()), LANG: __pm.lang() }));
  console.log('  меню за ' + g.loadSec.toFixed(1) + ' с');
  chk(!s1.picker, 'вікна вибору мови немає ні під час завантаження, ні після');
  chk(s1.LANG === 'uk' && s1.lang === 'uk', 'гра українською навіть зі старим налаштуванням kh-lang', s1.LANG + ' / ' + s1.lang);
  chk(s1.title === 'Харків. Незламне місто', 'у вкладці браузера «Харків. Незламне місто»', s1.title);
  chk(s1.h === 'ХАРКІВ. НЕЗЛАМНЕ МІСТО', 'стартове меню «ХАРКІВ. НЕЗЛАМНЕ МІСТО»', s1.h);
  chk(s1.b.some(t => /^Нова гра$/.test(t)), 'кнопка «Нова гра»', s1.b.join(' | '));
  /* межа на повільному безголовому Chrome зі SwiftShader (ПК ~50 с, телефон ~40 с у контейнері): ловить хвилинні очікування, як із вікном мови */
  chk(g.loadSec < (dev === 'pc' ? 150 : 180), 'стартове меню з’являється за розумний час', g.loadSec.toFixed(1) + ' с');
  allSeen.push(...await seen());
  if (shots) await shot(path.join(shots, 'start-' + dev + '.png'));
  // 2. «Нова гра» відповідає одразу → персонаж; 3D-модель у превʼю
  const tm = await pg.evaluate(() => Math.round(performance.now()));
  const tc = Date.now(); const nb = await btn(/^Нова гра$/);
  /* меню персонажа малює превʼю через readPixels, а той чекає, поки домалюється кадр міста за меню. На справжній відеокарті це мілісекунди, у контейнері (програмна графіка, кадр 2–4 с) — до пів хвилини, тому поріг 60 с ловить лише справжнє зависання */
  const hm = await until(() => document.getElementById('hcv'), 60000);
  chk(nb && hm, 'натиск «Нова гра» відкриває персонажа (без зависання)', ((Date.now() - tc) / 1000).toFixed(1) + ' с; довгі задачі після меню: ' + JSON.stringify(await pg.evaluate(T => __pz.long.filter(q => q[0] + q[1] > T - 5000), tm)));
  const p3 = await until(() => window.__P3 && __P3.ready && __pm.hpv() && __pm.hpv().g && __pm.hpv().g.userData.r3p, 90000);
  const pv = await pg.evaluate(() => ({ ready: !!(window.__P3 && __P3.ready), on: !!(window.__P3 && __P3.on), r3p: !!(__pm.hpv() && __pm.hpv().g && __pm.hpv().g.userData.r3p) }));
  chk(p3, 'у меню персонажа — нинішня 3D-модель героя, а не стара фігурка', JSON.stringify(pv));
  await W(800);
  if (shots) { await shot(path.join(shots, 'personazh-' + dev + '.png')); const bb = await pg.evaluate(() => { const r = document.getElementById('hcv').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }); await shot(path.join(shots, 'personazh-model-' + dev + '.png'), bb); }
  /* превʼю «живе»: показує те, що вибрано (стать міняється — модель міняється) */
  await pg.evaluate(() => { const b = document.querySelector('#box [data-k="sex"][data-v="f"]'); if (b) b.click(); });
  await W(300);
  const pf = await pg.evaluate(() => { const HPV = __pm.hpv(); return { sex: __pm.hero().sex, r3p: !!(HPV.g && HPV.g.userData.r3p), o: HPV.g && HPV.g.userData.o && (HPV.g.userData.o.sex || (HPV.g.userData.o.f ? 'f' : 'm')) }; });
  chk(pf.r3p && pf.sex === 'f' && pf.o === 'f', 'зміна статі в меню персонажа перемальовує 3D-модель', JSON.stringify(pf));
  allSeen.push(...await seen());
  // 3. «Готово» → «Де почати?» → вільна гра вдома; модель у грі = превʼю
  const pvO = await pg.evaluate(() => JSON.stringify(__pm.hpv().g.userData.o));
  await btn(/^Готово$/); await W(500);
  const s3 = await pg.evaluate(() => ({ h: document.querySelector('#box h2') && document.querySelector('#box h2').textContent, b: [...document.querySelectorAll('#box button')].map(b => b.textContent.trim()) }));
  chk(/ДЕ ПОЧАТИ/.test(s3.h || ''), 'після персонажа — «Де почати?» українською', s3.h);
  allSeen.push(...await seen());
  await btn(/Вільна гра/);
  await until(() => window.__game && __game.P && __game.P.userData && __game.P.userData.r3, 60000);
  await W(1500);
  const s4 = await pg.evaluate(() => ({ r3: !!__game.P.userData.r3, o: JSON.stringify(__game.P.userData.o) }));
  chk(s4.r3 && s4.o === pvO, 'герой у грі — та сама 3D-модель і той самий одяг, що в меню персонажа', s4.o === pvO ? '' : 'превʼю ' + pvO + ' / у грі ' + s4.o);
  allSeen.push(...await seen());
  // 4. пауза й налаштування: без рядка мови
  await pg.evaluate(() => { if (typeof pause === 'function') pause(); }); await W(400);
  allSeen.push(...await seen());
  await pg.evaluate(() => { if (typeof settingsMenu === 'function') settingsMenu(); }); await W(400);
  const st = await pg.evaluate(() => [...document.querySelectorAll('#box button')].map(b => b.textContent.trim()));
  chk(st.length > 3 && !st.some(t => /Мова|язык|Харківська/.test(t)), 'у налаштуваннях немає перемикача мови', st.join(' | '));
  allSeen.push(...await seen());
  if (shots) await shot(path.join(shots, 'nalashtuvannya-' + dev + '.png'));
  await pg.evaluate(() => { if (typeof closeMenu === 'function') closeMenu(); });
  // 5. квартира героя з першого запуску (iPad 31.12: «Графика сбилась в квартире», «Выкинуло его сразу и начало перезагрузку»)
  await pg.evaluate(() => { if (typeof enterApt === 'function') enterApt(); });
  await W(dev === 'pc' ? 8000 : 12000);
  const a5 = await pg.evaluate(() => ({ in: !!(__pm.apt() && __pm.apt().on), lost: __pz.lost, loads: window.__pzLoads, ctxLost: __game.R.getContext().isContextLost(), box: document.querySelector('#box h2') && document.querySelector('#box h2').textContent,
    fb: [__game.R.domElement.width, __game.R.domElement.height], prog: __game.R.info.programs.length, tex: __game.R.info.memory.textures, pl: (() => { let n = 0; const G = __pm.apt() && __pm.apt().G; if (G) G.traverse(o => { if (o.isPointLight) n++; }); return n; })() }));
  chk(a5.in, 'герой у квартирі', JSON.stringify(a5));
  chk(!a5.lost && !a5.ctxLost && !/ГРАФІКА|ГРАФИКА/.test(a5.box || ''), 'у квартирі графіка не скидається (немає втрати WebGL)', JSON.stringify(a5));
  chk(a5.loads === 1, 'гра не перезавантажувалась', 'завантажень ' + a5.loads);
  console.log('  квартира: кадр ' + a5.fb.join('×') + ', шейдерів ' + a5.prog + ', текстур ' + a5.tex + ', точкових світел ' + a5.pl);
  /* телефон і планшет (iPad 31.12): кадр не більший за ~1 млн пікселів і не більше 8 точкових світел у квартирі — кожне світло множить роботу шейдерів на кожен піксель */
  if (dev !== 'pc') { chk(a5.fb[0] * a5.fb[1] <= 1.05e6, 'на ' + (dev === 'ipad' ? 'iPad' : 'телефоні') + ' кадр не більший за 1 млн пікселів', a5.fb.join('×')); chk(a5.pl > 0 && a5.pl <= 8, 'у квартирі на ' + (dev === 'ipad' ? 'iPad' : 'телефоні') + ' не більше 8 точкових світел', String(a5.pl)); }
  allSeen.push(...await seen());
  if (shots) await shot(path.join(shots, 'kvartyra-' + dev + '.png'));
  // 6. усе, що видно, — українською, стара назва ніде
  const cv = await pg.evaluate(() => [...__pz.canvas]);
  const ruD = ruOf(allSeen), ruC = ruOf(cv);
  if (shots) fs.writeFileSync(path.join(shots, 'texts-' + dev + '.json'), JSON.stringify({ ruD, ruC, long: await pg.evaluate(() => __pz.long) }, null, 1));
  chk(!ruD.length, 'на екрані немає російських написів (' + new Set(allSeen).size + ' рядків)', ruD.slice(0, 12).join(' ‖ '));
  chk(!ruC.length, 'на мапі й вивісках (canvas) немає російських написів (' + cv.length + ' рядків)', ruC.slice(0, 12).join(' ‖ '));
  chk(![...allSeen, ...cv].some(s => OLD.test(s)), 'старої назви гри ніде не видно', [...allSeen, ...cv].filter(s => OLD.test(s)).slice(0, 3).join(' ‖ '));
  chk(!g.errors.length, 'без помилок JavaScript', g.errors.slice(0, 3).join(' ‖ '));
} catch (e) { bad('тест упав: ' + (e && e.message || e)); }
finally { await g.browser.close().catch(() => {}); srv.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(found.length ? `perviy-zapusk (${dev}): ok ${ok}, знахідок ${found.length} (${((Date.now() - t0) / 1000).toFixed(0)} с)` : `perviy-zapusk (${dev}): OK (${ok} перевірок, ${((Date.now() - t0) / 1000).toFixed(0)} с)`);
process.exit(found.length ? 1 : 0);
