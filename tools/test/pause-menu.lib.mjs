// Меню паузи (22.12, owl «Наведи порядок в меню»): усі пункти на місці й працюють; на кожному екрані меню вміщується без прокрутки,
// кнопки не налазять одна на одну, на телефоні — під палець (≥44 px); «Продолжить» — згори; «Начать заново» внизу й лише з підтвердженням.
// Спільне для tools/test/pause-menu.mjs (швидкий прогін) і перевірки pause_menu у predeploy.mjs.
export const PM_VIEWS = {
  pc: [['ПК 1600×900', 1600, 900], ['ПК 1280×720', 1280, 720], ['ПК 1024×600', 1024, 600]],
  mob: [['телефон 390×660 (iPhone, Safari)', 390, 660], ['телефон 375×560 (iPhone SE)', 375, 560], ['телефон 360×640 (Android)', 360, 640], ['телефон лёжа 844×360', 844, 360], ['телефон лёжа 667×320 (SE)', 667, 320]],
};
const KEYS = ['go', 'set', 'quest', 'home', 'taxi', 'log', 'bag', 'look', 'cred', 'reset'];

// розкладка меню на поточному екрані (у сторінці)
const LAYOUT = (keys) => {
  const W = innerWidth, H = innerHeight, coarse = matchMedia('(pointer:coarse)').matches, box = document.getElementById('box'), bad = [];
  if (!document.getElementById('menu').classList.contains('on')) return { bad: ['меню не открылось'] };
  if ((box.querySelector('h2') || {}).textContent !== 'ПАУЗА') bad.push('заголовок не «ПАУЗА»');
  const bs = [...box.querySelectorAll('button[data-k]')], got = bs.map(b => b.dataset.k);
  for (const k of keys) if (!got.includes(k)) bad.push('нет пункта ' + k);
  for (const k of got) if (!keys.includes(k)) bad.push('лишний пункт ' + k);
  if (new Set(got).size !== got.length) bad.push('пункт повторяется');
  const R = bs.map(b => { const r = b.getBoundingClientRect(); return { k: b.dataset.k, t: b.textContent.trim().slice(0, 40), x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom }; });
  const minH = coarse ? 44 : 34, minW = coarse ? 44 : 34;
  for (const q of R) {
    if (q.y < -0.5 || q.b > H + 0.5 || q.x < -0.5 || q.r > W + 0.5) bad.push(`«${q.t}» за краем экрана`);
    if (q.h < minH - 0.5 || q.w < minW - 0.5) bad.push(`«${q.t}» мала для ${coarse ? 'пальца' : 'мыши'}: ${Math.round(q.w)}×${Math.round(q.h)}`);
  }
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i], c = R[j]; if (Math.min(a.r, c.r) - Math.max(a.x, c.x) > 1 && Math.min(a.b, c.b) - Math.max(a.y, c.y) > 1) bad.push(`«${a.t}» налезает на «${c.t}»`); }
  if (box.scrollHeight > box.clientHeight + 2) bad.push(`меню прокручивается: ${box.scrollHeight} > ${box.clientHeight} px`);
  const br = box.getBoundingClientRect(); if (br.top < -0.5 || br.bottom > H + 0.5 || br.left < -0.5 || br.right > W + 0.5) bad.push('окно меню больше экрана');
  const go = R.find(q => q.k === 'go'), rs = R.find(q => q.k === 'reset');
  if (go && R.some(q => q.y < go.y - 1)) bad.push('«Продолжить» не самая верхняя');
  if (go && go.w < Math.max(...R.map(q => q.w)) * 0.6) bad.push('«Продолжить» не главная (узкая)');
  if (rs && R.some(q => q.k !== 'reset' && !['cred', 'adm'].includes(q.k) && q.b > rs.y + 1)) bad.push('«Начать заново» не внизу');
  for (const k of ['cred', 'adm', 'reset']) { const b = box.querySelector(`[data-k="${k}"]`); if (b && !b.closest('.pz-foot')) bad.push(k + ' не в нижней строке'); }
  const ft = R.filter(q => ['cred', 'adm', 'reset'].includes(q.k)); if (ft.length && Math.max(...ft.map(q => q.y)) - Math.min(...ft.map(q => q.y)) > 2) bad.push('нижняя строка (источники, АДМИН, начать заново) в два ряда');
  for (const b of bs) { const s = b.querySelector('small'); if (s && s.scrollWidth > s.clientWidth + 1 && getComputedStyle(s).textOverflow !== 'ellipsis') bad.push(`подпись «${b.textContent.slice(0, 20)}» вылезает`); }
  return { bad, n: R.length, coarse, W, H };
};

// натискання кожного пункту (у сторінці) — що відкрилось і чи не зламалось
const CLICKS = async () => {
  const sl = ms => new Promise(r => setTimeout(r, ms)), out = [], bad = [], box = document.getElementById('box'), menu = document.getElementById('menu');
  const st = () => ({ on: menu.classList.contains('on'), h2: (box.querySelector('h2') || {}).textContent || '' });
  const click = async (k) => { pause(); await sl(150); const b = box.querySelector(`[data-k="${k}"]`); if (!b) { bad.push('нет кнопки ' + k); return null; } b.click(); await sl(450); const s = st(); out.push([k, s]); return s; };
  const sub = { set: 1, quest: 1, log: 1, bag: 1, cred: 1, adm: 1 };
  let s = await click('go'); if (s && s.on) bad.push('«Продолжить» не закрыло меню');
  for (const k of Object.keys(sub)) { if (k === 'adm' && !__pm.isAdmin()) continue; s = await click(k); if (s && (!s.on || !s.h2 || s.h2 === 'ПАУЗА')) bad.push(k + ': подменю не открылось (' + JSON.stringify(s) + ')'); }
  s = await click('look'); if (s && s.h2 !== 'ПЕРСОНАЖ') bad.push('«Внешность персонажа» не открыла выбор внешности: ' + s.h2);
  s = await click('home');
  if (__game.S.home) { if (s && s.on) bad.push('«Домой» не закрыло меню'); if (!__game.S.wp || __game.S.wp.n !== 'Дом') bad.push('«Домой» не поставило метку GPS'); }
  else if (!document.getElementById('haddr')) bad.push('«Указать свой дом» не открыло ввод адреса');
  s = await click('taxi'); /* такси: меню закрилось або відкрилось меню таксі; головне — без помилок */
  s = await click('reset');
  if (!s || s.h2 !== 'НАЧАТЬ ЗАНОВО?') bad.push('«Начать заново» без подтверждения: ' + (s && s.h2));
  else {
    /* сохранение берём тут, когда меню уже открыто: пока меню открыто, игра стоит и автосохранение (раз в 10 с, 09-loop) не идёт. Раньше брали до «Продолжить», «Домой» и «Такси» — они закрывают меню, игра шла и автосохранение могло попасть между ними (тест падал через раз на телефоне, 26.12) */
    const KEY0 = localStorage.getItem(__pm.KEY);
    const bb = [...box.querySelectorAll('button')]; if (bb.length !== 2) bad.push('в подтверждении не 2 кнопки');
    bb[0].click(); await sl(300); if (st().h2 !== 'ПАУЗА') bad.push('«Нет» не вернуло в паузу');
    if (localStorage.getItem(__pm.KEY) !== KEY0) bad.push('«Нет» изменило сохранение');
    box.querySelector('[data-k="reset"]').click(); await sl(300); [...box.querySelectorAll('button')][1].click(); await sl(450);
    if (st().h2 !== 'ПЕРСОНАЖ') bad.push('«Да, начать заново» не открыло выбор персонажа');
    if (localStorage.getItem(__pm.KEY) !== KEY0) bad.push('сохранение стёрто до «Готово»');
  }
  closeMenu(); return { bad, out };
};

export async function checkPauseMenu(page, dev, { shotDir = null, fs = null, path = null } = {}) {
  const items = [], errs = [], onErr = e => errs.push(String(e && e.message || e).slice(0, 300));
  page.on('pageerror', onErr);
  try {
    const views = dev === 'mob' ? PM_VIEWS.mob : PM_VIEWS.pc, vp0 = page.viewportSize();
    // як у owl на знімку 22.12: є дім (довга назва «Домой: Римарська, 6»), у місті, не в машині
    await page.evaluate(() => { window.__pmHome = __game.S.home; window.__pmName = __pm.hero().name; __game.S.home = __game.S.home || { ad: 'Римарська, 6', x: __game.P.position.x + 30, z: __game.P.position.z, rooms: 1 }; __pm.hero().name = 'Тест'; });
    for (const admin of [false, true]) {
      await page.evaluate(a => { __pm.hero().name = a ? 'бог' : 'Тест'; }, admin);
      const keys = KEYS.concat(admin ? ['adm'] : []);
      for (const [name, w, h] of views) {
        await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(250);
        await page.evaluate(() => pause()); await page.waitForTimeout(250);
        const r = await page.evaluate(LAYOUT, keys);
        for (const b of r.bad) items.push({ screen: name, admin, why: b });
        if (shotDir && admin) await page.screenshot({ path: path.join(shotDir, `${dev}-${w}x${h}.png`), timeout: 180000 });
      }
    }
    await page.setViewportSize(vp0 || { width: views[0][1], height: views[0][2] });
    await page.evaluate(() => { __pm.hero().name = 'бог'; });
    const c = await page.evaluate(CLICKS);
    for (const b of c.bad) items.push({ screen: dev === 'mob' ? 'телефон' : 'ПК', why: b });
    await page.evaluate(() => { __pm.hero().name = 'Тест'; });
    const c2 = await page.evaluate(() => { pause(); const has = !!document.querySelector('#box [data-k="adm"]'); closeMenu(); return has; });
    if (c2) items.push({ screen: dev, why: 'АДМИН виден не админу' });
    await page.evaluate(() => { __pm.hero().name = window.__pmName; __game.S.home = window.__pmHome; closeMenu(); });
  } catch (e) { items.push({ screen: dev, why: 'тест упал: ' + String(e && e.message || e).slice(0, 300) }); }
  page.off('pageerror', onErr);
  for (const e of errs) items.push({ screen: dev, why: 'ошибка страницы: ' + e });
  return items;
}
