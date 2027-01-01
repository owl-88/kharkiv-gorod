/* Звук гри і оголошення (01.01.2027, owl 30.12: «Звук все равно пропадает в игре», «Нету озвучки станций. Где-то пропали»).
   Причина: оголошення й репліки без запису йшли голосом системи (speechSynthesis). На iPhone він забирає аудіосесію — звук гри переривається
   і сам не відновлювався до дотику, а в беззвучному режимі голос системи ще й мовчить. Тепер оголошення — записані файли через звук гри,
   на Apple-телефонах голос системи вимкнено, перерваний звук відновлюється з ігрового циклу.
   Перевіряє:
   - announce: кожна фраза, яку гра може сказати (зупинки з даних усієї мапи, зупинки трамвая, станції і «наступна станція»), має запис;
     запис справді грає через звук гри, і голос системи при цьому не викликається; на телефоні Apple голос системи вимкнено;
   - snd_recover: звук, перерваний ззовні (тут — suspend), за 3 с сам вертається в «running» без дотику; новий контекст не частіше ніж раз на 5 с. */
export async function checkZvuk(page, dev) {
  return page.evaluate(async (dev) => {
    const out = { items: [], info: {} }; const A = window.__ann;
    if (!A) { out.broken = 'немає __ann'; return out; }
    const AC0 = () => A.ac(); const ph = A.phrases(); out.info.phrases = ph.length;
    for (const t of ph) if (!A.has(t)) out.items.push({ kind: 'announce', why: 'фраза без запису (node tools/ann.mjs)', phrase: t });
    let nf = 0; for (const t of ph) if (A.has(t)) { try { const r = await fetch('voice/ann/' + A.key(t) + '.mp3', { method: 'HEAD' }); if (!r.ok) { nf++; out.items.push({ kind: 'announce', why: 'запис є у списку, але файлу немає', phrase: t }); } } catch (e) { nf++; } } out.info.files_missing = nf;
    const rn = A.railNames(); out.info.rail_stops = rn.length;
    for (const n of rn) if (!ph.includes('Зупинка «' + n + '».')) out.items.push({ kind: 'announce', why: 'зупинку трамвая не враховано у фразах', phrase: n });
    const apple = /iPhone|iPad|iPod/.test(navigator.userAgent); out.info.apple = apple;
    if (apple && A.vox()) out.items.push({ kind: 'announce', why: 'на iPhone увімкнено голос системи — він глушить звук гри' });
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    try { if (window.__crashT) __crashT.init(); } catch (e) { }
    for (let k = 0; k < 20 && !(AC0() && AC0().state === 'running'); k++) { try { AC0().resume(); } catch (e) { } await sleep(100); }
    if (!(AC0() && AC0().state === 'running')) { out.broken = 'звук гри не запустився (' + (AC0() ? AC0().state : 'немає') + ')'; return out; }
    let spoke = 0; const ss = typeof speechSynthesis !== 'undefined' ? speechSynthesis : null; const sp0 = ss && ss.speak;
    if (ss) ss.speak = function () { spoke++; };
    try {
      const t = 'Станція «Держпром».', r0 = A.recN(); A.say(t);
      for (let k = 0; k < 40 && A.recN() === r0; k++) await sleep(100);
      const b = A.buf(t); out.info.play = { rec: A.recN() - r0, buf: b, spoke };
      if (A.recN() === r0) out.items.push({ kind: 'announce', why: 'запис «' + t + '» не заграв через звук гри', buf: b });
      else if (!(b && b.dur > 1)) out.items.push({ kind: 'announce', why: 'запис «' + t + '» порожній', buf: b });
      if (spoke) out.items.push({ kind: 'announce', why: 'для фрази з записом викликано голос системи (' + spoke + ')' });
      const m = A.miss(); if (m.length) out.items.push({ kind: 'announce', why: 'гра сказала фрази без запису', phrases: m.slice(0, 5) });
    } finally { if (ss) ss.speak = sp0; }
    /* перерваний звук: як переривання на iPhone — контекст не грає, вкладка на екрані, гравець нічого не торкається */
    const w0 = window.__acst ? __acst.res : 0;
    const ac = AC0(); try { await ac.suspend(); } catch (e) { }
    let back = -1; for (let k = 0; k < 40; k++) { await sleep(100); if (AC0().state === 'running') { back = k * 100; break; } }
    out.info.recover = { ms: back, tries: (window.__acst ? __acst.res : 0) - w0 };
    if (back < 0) out.items.push({ kind: 'snd_recover', why: 'звук перервався і за 4 с сам не відновився (стан ' + AC0().state + ')' });
    if (window.__acst) { const n0 = __acst.n; __acst.t = -1e9; A.newAC(); A.newAC(); A.newAC(); const dn = __acst.n - n0; out.info.newac = dn;
      if (dn !== 1) out.items.push({ kind: 'snd_recover', why: 'три нові контексти звуку поспіль створили ' + dn + ' (iPhone тримає лише кілька)' }); }
    return out;
  }, dev);
}
