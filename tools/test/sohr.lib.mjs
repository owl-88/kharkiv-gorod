// Сохранение игры (owl 28.12 «Сохранение игры»): проверки на уже открытой и начатой игре, без перезагрузки страницы.
// checkSohr(page, dev) → [{why, ...}] — пустой список: всё в порядке. Сохранение игрока (KEY) и альбом возвращаются как были.
// Перезагрузку и «Продолжить» проверяет tools/test/sohr.mjs.
export async function checkSohr(page, dev, { car = false } = {}) {
  const r = await page.evaluate(async (car) => {
    const out = [], G = window.__game, H = window.__sohr; if (!H || !G) return [{ why: 'нет window.__sohr — модуль 08f-sohr.js не собран' }];
    const S = G.S, P = G.P, KEY = H.KEY; const keep = { k: localStorage.getItem(KEY), a: localStorage.getItem('kharkiv-album'), S: JSON.stringify({ money: S.money, mission: S.mission, wp: S.wp, fq: S.fq }), x: P.position.x, z: P.position.z, ry: P.rotation.y };
    const stored = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch (e) { return null } };
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    try {
      // 1) уход со страницы пишет сразу (раньше — только раз в 10 с: на телефоне терялись последние секунды)
      for (const [ev, tgt] of [['visibilitychange', document], ['pagehide', window]]) {
        S.money = 777000 + (ev === 'pagehide' ? 1 : 0); const was = stored(); if (was && was.money === S.money) out.push({ why: 'тест: деньги уже записаны до события ' + ev });
        if (ev === 'visibilitychange') { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); tgt.dispatchEvent(new Event(ev)); delete document.hidden; }
        else tgt.dispatchEvent(new Event(ev));
        const now = stored(); if (!now || now.money !== S.money) out.push({ why: 'после «' + ev + '» сохранение не записалось (в памяти ' + (now && now.money) + ' ₴, в игре ' + S.money + ' ₴)' }); }
      // 1б) пауза пишет сохранение; повторная пауза без изменений в игре его не переписывает («Нет» в «Начать заново?» снова зовёт pause(), меню перед этим закрывается — pause_menu падал на этом, 28.12)
      if (typeof pause === 'function' && typeof closeMenu === 'function') { closeMenu(); S.money = 777333; pause(); const p1 = localStorage.getItem(KEY); if (!p1 || JSON.parse(p1).money !== 777333) out.push({ why: 'вход в паузу не записал сохранение' });
        await sleep(20); closeMenu(); pause(); if (localStorage.getItem(KEY) !== p1) out.push({ why: 'повторная пауза без изменений в игре переписала сохранение' });
        closeMenu(); S.money = 777334; pause(); const p2 = localStorage.getItem(KEY); if (!p2 || JSON.parse(p2).money !== 777334) out.push({ why: 'после изменения в игре пауза не записала сохранение' }); closeMenu(); }
      // 2) версия формата и обязательные поля
      H.save(); let o = stored();
      if (!o || o.v !== H.V) out.push({ why: 'в сохранении нет версии формата v=' + H.V + ' (есть ' + (o && o.v) + ')' });
      for (const k of ['money', 'fo', 'en', 't', 'day', 'rep', 'x', 'z', 'ry', 'yaw', 'bag', 'hero', 'inv', 'home']) if (!o || !(k in o)) out.push({ why: 'в сохранении нет поля ' + k });
      if (o && (Math.abs(o.x - P.position.x) > .01 || Math.abs(o.z - P.position.z) > .01)) out.push({ why: 'место героя в сохранении не совпадает с игрой', x: Math.round(P.position.x), z: Math.round(P.position.z) });
      // 3) доставка: жёлтый столб есть (раньше его создание стояло в комментарии), доставка и метка GPS пишутся
      const z0 = { name: 'тест', x: P.position.x, z: P.position.z }; S.mission = null; try { startMission(z0) } catch (e) { out.push({ why: 'startMission упала: ' + e.message }) }
      if (!S.mission) out.push({ why: 'доставка не началась' }); else { if (!window.__mbeam || !window.__mbeam.parent) out.push({ why: 'у доставки нет жёлтого столба над местом' });
        S.mission.t = 123.4; H.save(); o = stored(); if (!o.mission || o.mission.n !== S.mission.n || Math.abs(o.mission.t - 123) > 1) out.push({ why: 'доставка не сохраняется (в сохранении ' + JSON.stringify(o.mission) + ')' }); }
      S.wp = { n: 'Тест-метка', x: 10, z: 20 }; H.save(); o = stored(); if (!o.wp || o.wp.n !== 'Тест-метка') out.push({ why: 'метка GPS не сохраняется' });
      S.wp = { n: 'Ворота', x: 1, z: 2, tt: 1 }; H.save(); o = stored(); if (o.wp) out.push({ why: 'ворота заезда на время попали в сохранение как метка GPS' }); S.wp = null;
      // 4) за рулём — место машины, а не точка, где сели
      if (car && !H.inCar()) { const w0 = S.wanted; const C = G.CARS.filter(c => c.g && !c.cop && c.kind !== 'tram' && !c.taxi && c.kind !== 'bus'); let best = null, bd = 1e9; for (const c of C) { const d = Math.hypot(c.g.position.x - P.position.x, c.g.position.z - P.position.z); if (d < bd) { bd = d; best = c } }
        if (best) { P.position.set(best.g.position.x + 1, 0, best.g.position.z); toggleCar(); await sleep(50);
          if (H.inCar()) { const c = H.inCar(); c.g.position.x += 60; const d = H.data(); const dc = Math.hypot(d.x - c.g.position.x, d.z - c.g.position.z);
            if (dc > 4) out.push({ why: 'за рулём сохраняется не место машины: до машины ' + Math.round(dc) + ' м', x: Math.round(c.g.position.x), z: Math.round(c.g.position.z) });
            c.g.position.x -= 60; toggleCar(); } else out.push({ why: 'тест: не удалось сесть в машину' }); } S.wanted = w0; }
      // 5) битые значения не ломают игру
      const c = H.clean({ money: 'abc', fo: 500, en: -3, t: null, day: 'x', rep: 9, x: NaN, z: 1, inv: [1], mission: { n: 'a', x: 1 }, wp: 5 });
      if (c.money !== 2000 || c.fo !== 100 || c.en !== 0 || c.t !== 540 || c.day !== 1 || c.rep !== 5 || 'x' in c || Array.isArray(c.inv) || c.mission || c.wp) out.push({ why: 'битое сохранение не исправляется: ' + JSON.stringify(c) });
      const v3 = H.migrate({ money: 5, t: 10 }); if (v3.v !== H.V) out.push({ why: 'старое сохранение без версии не переводится в v' + H.V });
      // 6) поля из более новой версии игры не теряются при записи этой версией
      localStorage.setItem(KEY, JSON.stringify(Object.assign(stored(), { v: H.V + 3, budushchee: { a: 1 } }))); const L = H.load(); if (!L) out.push({ why: 'сохранение новой версии не читается' });
      H.save(); o = stored(); if (!o.budushchee || o.budushchee.a !== 1) out.push({ why: 'поле новой версии игры пропало после записи этой версией' });
      H.SOHR.extra = {};
      // 7) память браузера заполнена альбомом — игра всё равно сохраняется, убираются старые снимки
      localStorage.removeItem('kharkiv-album'); localStorage.removeItem(KEY); /* без старой записи: новая не влезет на её место */ const big = 'x'.repeat(200000); const A = []; let full = false;
      for (let i = 0; i < 80 && !full; i++) { A.push('data:image/jpeg;base64,' + big + i); try { localStorage.setItem('kharkiv-album', JSON.stringify(A.map((img, k) => ({ d: 1, t: k, img })))) } catch (e) { full = true; A.pop() } }
      if (!full) out.push({ why: 'тест: не удалось заполнить память браузера' }); else {
        S.money = 4242; let np = 0; for (let sz = 1 << 22; sz >= 64; ) { try { localStorage.setItem('kh-sohr-pad' + np, 'p'.repeat(sz)); np++ } catch (e) { sz >>= 1 } } /* добиваем остаток кусками всё меньше */
        const n0 = JSON.parse(localStorage.getItem('kharkiv-album')).length; const ok = H.save(); for (let i = 0; i < np; i++) localStorage.removeItem('kh-sohr-pad' + i); o = stored(); const n1 = (JSON.parse(localStorage.getItem('kharkiv-album') || '[]')).length;
        if (!ok || !o || o.money !== 4242) out.push({ why: 'при заполненной памяти игра не сохранилась (альбом ' + n0 + ' → ' + n1 + ' снимков)' }); else if (!(n1 < n0)) out.push({ why: 'тест: альбом не уменьшился, а запись прошла — память не была полной?' }); }
    } catch (e) { out.push({ why: 'тест упал: ' + (e && e.message || e) }) }
    finally { const k = JSON.parse(keep.S); S.money = k.money; S.mission = k.mission; S.wp = k.wp; S.fq = k.fq; if (window.__mbeam && window.__mbeam.parent) window.__mbeam.parent.remove(window.__mbeam); P.position.set(keep.x, 0, keep.z); P.rotation.y = keep.ry;
      for (let i = 0; i < 64; i++) localStorage.removeItem('kh-sohr-pad' + i); if (keep.a == null) localStorage.removeItem('kharkiv-album'); else try { localStorage.setItem('kharkiv-album', keep.a) } catch (e) {}
      if (keep.k == null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, keep.k); H.SOHR.extra = {}; H.SOHR.warned = false; H.SOHR.cutSaid = false; H.SOHR.albumCut = 0; }
    return out;
  }, car);
  return r.map(q => Object.assign({ device: dev }, q));
}
