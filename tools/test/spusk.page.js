/* Спуск у метро пішки (26.12.2026, власник: «Сделай возможность спуститься в метро и там уже возле двери нажать кнопку войти в метро»).
   Виконується всередині скрипта гри: __zb.run(текст цього файлу, {dev:'pc'|'mob', fast}) → список (fast — для predeploy: огляд камерою скорочено, крім входів «Університет») находок { hole, why, ... }. Для кожного підземного входу на всій мапі (__SPL з 08e-spusk.js):
   1) нагорі біля прорізу кнопки метро нема, є підказка «Спуститесь по лестнице к дверям»;
   2) герой бігом і кроком доходить сходами до дверей: не застряє, не провалюється крізь сходинки і не висить над ними;
   3) кнопка Ⓜ «ВОЙТИ» з'являється лише біля дверей (на сходах — нема), меню метро відкривається;
   4) камера на сходах, у переході й при огляді біля дверей (8 напрямків × 3 нахили) не в стіні, не в сходинках, не в землі, і між нею й головою героя нічого нема;
   5) назад угору виходить на тротуар;
   6) збоку крізь парапет у проріз не падає; по тротуару над переходом ходить нагорі (не провалюється в перехід);
   7) прохожі (blocked) у проріз не заходять.
   Габарити сходинок, стін, стелі й парапетів беруться з самих деталей входу (коробки BOX групи metroE), а не з коду гри, що рухає героя й камеру. */
function (opt) {
  const dev = typeof opt === 'string' ? opt : (opt && opt.dev) || 'pc', fast = !!(opt && opt.fast);
  const out = [], L = window.__SPL || [], r1 = v => Math.round(v * 10) / 10;
  if (L.length < 19) out.push({ hole: '-', why: 'входов со спуском ' + L.length + ' (ждали не меньше 19)' }); /* было 20: «Університет» у пр. Незалежності, 37 — вход через двери павильона, без открытого спуска (owl 27.12, тест metro_univ) */
  const DY = 3.5 / 16, DZ = 6.2 / 16, stepTop = v => v >= 3 ? 0 : v <= -3.2 ? -3.5 : -(Math.min(15, Math.floor((3 - v) / DZ)) + 1) * DY;
  const groups = scene.children.filter(o => o.userData && o.userData.metroE);
  const sv = { x: P.position.x, z: P.position.z, yaw: camYaw, pitch: camPitch, rot: P.rotation.y, S: { t: S.t, day: S.day, fo: S.fo, en: S.en, money: S.money, wanted: S.wanted } }; /* час гри й стан героя — назад після тисяч кадрів step() */
  const reset = () => { for (const k in K) K[k] = 0; Object.assign(P.userData, { v: 0, jy: 0, jv: 0, vault: null, fenGo: null, crouch: false, sit: false, knock: 0, kv: null, by: null }); };
  const fr = n => { for (let i = 0; i < n; i++) step(.05, performance.now()); };
  try {
    for (const h of L) {
      const nm = h.n + ' ' + Math.round(h.x) + ',' + Math.round(h.z), a = Math.atan2(h.s, h.c), W = (u, v) => [h.x + u * h.c + v * h.s, h.z - u * h.s + v * h.c];
      const add = (why, o) => { if (out.filter(q => q.hole === nm).length < 6) out.push(Object.assign({ hole: nm, why }, o || {})); };
      const g = groups.find(o => Math.abs(o.position.x - h.x) < .01 && Math.abs(o.position.z - h.z) < .01);
      if (!g) { add('нет группы входа (metroE)'); continue; }
      /* ===== площа «Історичного музею» (owl 28.12, metroPlaza): проріз у стіні лицем на площу, двоє сходів уздовж стіни — з Бурсацького узвозу (південні) і з півночі. Герой сходить південними сходами на площу, іде до прорізу й дверей, виходить північними; з вулиць через стінки не падає; прохожі в площу не заходять. Висота сходинок — з самих коробок сходів (mstep) ===== */
      if (h.fc && h.fc.pl) { const vBtn = () => { const q = ctxAct(); return q && q[0] === 'Ⓜ' && q[1] === 'ВОЙТИ' }, mBtn = () => { const q = ctxAct(); return !!q && q[0] === 'Ⓜ' }; const f = g.userData.fore; if (!f || !f.pl || !f.st || f.st.length < 2) { add('площа без сходов (fore.st)'); continue; }
        const SB = []; for (const c of g.children) if (c.isMesh && c.userData.mstep && c.geometry === BOX) SB.push([c.position.x, c.position.z, Math.abs(c.scale.x) / 2, Math.abs(c.scale.z) / 2, c.position.y + Math.abs(c.scale.y) / 2]);
        const BX = []; for (const c of g.children) if (c.isMesh && c.geometry === BOX && c.material && c.material.colorWrite !== false && !c.userData.mstep) BX.push([c.position.x, c.position.y, c.position.z, Math.abs(c.scale.x) / 2, Math.abs(c.scale.y) / 2, Math.abs(c.scale.z) / 2]);
        const grd = (u, v) => { let y = f.floor; for (const b of SB) if (Math.abs(u - b[0]) < b[2] && Math.abs(v - b[1]) < b[3]) y = Math.max(y, b[4]); return y };
        const inU = (u, v) => (u > f.u0 && u < f.u1 && v > f.v0 && v < f.v1) || f.st.some(q => u > q.u0 && u < q.u1 && v > q.v0 && v < q.v1);
        const solidP = (x, y, z) => { const [u, v] = spL(h, x, z), yl = y - g.position.y; for (const b of BX) if (Math.abs(u - b[0]) < b[3] - .02 && Math.abs(yl - b[1]) < b[4] - .02 && Math.abs(v - b[2]) < b[5] - .02) return 'в стене площади';
          if (inU(u, v)) return yl < grd(u, v) - .05 ? 'в ступенях/плитке' : null; if (Math.abs(u) < (f.wP || 1.45) && v <= f.v0 && v > -8.25) { if (v > f.v0 - .45 && (f.pier || []).some(pu => Math.abs(u - pu) < (f.pw || .36) / 2 - .02)) return 'в простенке между дверями'; return yl > -3.5 && yl < -1.1 ? null : 'в стене перехода'; } return y < TH(x, z) - .03 ? 'в земле' : null };
        let cb = 0; const camP = where => { if (cb >= 2) return; const c = cam.position, q = solidP(c.x, c.y, c.z); if (q) { cb++; add('камера ' + q + ' (' + where + ')', { cam: [r1(c.x), r1(c.y - g.position.y), r1(c.z)] }) } };
        /* іти до точок (u,v): напрям руху героя — проти камери */
        const walk = (pts, run, tag, chk) => { K.KeyW = 1; if (run) K.ShiftLeft = 1; let i = 0, lo = null, hi = null, f2 = 0; for (; f2 < 900 && i < pts.length; f2++) { const [u, v] = spL(h, P.position.x, P.position.z), [tx, tz] = W(pts[i][0], pts[i][1]); const dx = tx - P.position.x, dz = tz - P.position.z; if (Math.hypot(dx, dz) < .6) { i++; continue } camYaw = Math.atan2(-dx, -dz); camPitch = .3; step(.05, performance.now());
            if (SP.h === h && inU(u, v)) { const d = P.position.y - g.position.y - grd(u, v); if (d < -.5 && !lo) lo = { u: r1(u), v: r1(v), d: r1(d) }; if (d > .6 && !hi) hi = { u: r1(u), v: r1(v), d: r1(d) } } if (chk) chk(u, v); camP(tag) }
          for (const k in K) K[k] = 0; fr(6); if (i < pts.length) add(tag + ': застрял, не дошёл до точки ' + i, { u: r1(spL(h, P.position.x, P.position.z)[0]), v: r1(spL(h, P.position.x, P.position.z)[1]) }); if (lo) add(tag + ': провалился сквозь ступени/плитку', lo); if (hi) add(tag + ': висит над ступенями', hi); return i >= pts.length };
        const S0 = f.st.find(q => q.up > 0), N0 = f.st.find(q => q.up < 0); if (!S0 || !N0) { add('нет южной или северной лестницы'); continue; }
        const sm = (S0.v0 + S0.v1) / 2, nm2 = (N0.v0 + N0.v1) / 2;
        /* 1) нагорі біля південних сходів (з Бурсацького узвозу) — підказка, кнопки нема */
        { const [x, z] = W(S0.u1 + .9, sm); reset(); SP.h = null; P.position.set(x, surfBase(x, z), z); fr(3); if (mBtn()) add('наверху у южной лестницы есть кнопка метро (должна быть только у дверей)'); if (dev !== 'mob' && !/Спуститесь по лестнице/.test($('zone').innerHTML)) add('наверху у южной лестницы нет подсказки «Спуститесь по лестнице к дверям»'); }
        /* 2) вниз південними сходами → площа → проріз → двері */
        for (const run of fast ? [true] : [true, false]) { const [x, z] = W(S0.u1 + 1.2, sm); reset(); SP.h = null; P.position.set(x, surfBase(x, z), z); fr(2); let onBtn = false;
          walk([[S0.u1 - .5, sm], [S0.u0 - 1, sm], [1, f.v0 + 2], [0, f.v0 + .8], [0, -5], [0, -7.3]], run, run ? 'бегом с Бурсацкого к дверям' : 'шагом с Бурсацкого к дверям', (u, v) => { if (v > -6 && mBtn()) onBtn = true });
          if (onBtn) add('кнопка метро не у дверей (на лестнице или площади)') }
        if (SP.h !== h) { add('у дверей игра не считает, что герой в спуске'); continue; }
        if (!vBtn()) add('у дверей нет кнопки «ВОЙТИ» (' + JSON.stringify((ctxAct() || []).slice(0, 2)) + ')');
        if (dev === 'mob') { ctxT = 0; ctxTick(); if (!/ВОЙТИ/.test($('tbE').innerHTML) || $('tbE').style.display === 'none') add('телефон: у дверей кнопка не «ВОЙТИ»'); }
        interact(); { const mo = $('menu').classList.contains('on'), mt = $('menu').textContent; closeMenu(); if (!mo || !/МЕТРО «/.test(mt)) add('у дверей не открылось меню метро'); }
        /* 4) огляд камерою біля дверей і посеред площі */
        for (const at of [[0, -7.2], [2, 5]]) { const [x, z] = W(at[0], at[1]); P.position.x = x; P.position.z = z; fr(8); for (let k = 0; k < 6; k++) for (const pp of [-.3, .6]) { camYaw = k / 6 * Math.PI * 2; camPitch = pp; fr(2); camP('обзор у ' + at.join(',')) } }
        /* 5) нагору північними сходами */
        /* три двері (owl 28.12): у кожен із трьох прорізів можна зайти з площі і дійти до дверей; простінок між ними не пропускає */
        if (f.pier && f.pier.length) { const wP = f.wP, bw = 2 * wP / (f.pier.length + 1); for (let i = 0; i <= f.pier.length; i++) { const uc = -wP + bw * (i + .5); const [x0, z0] = W(uc, f.v0 + 2.5); P.position.x = x0; P.position.z = z0; reset(); SP.h = h; fr(2); walk([[uc, f.v0 + 1], [uc, -5], [uc, -7.3]], false, 'в проём ' + (i + 1) + ' из ' + (f.pier.length + 1) + ' и к его дверям'); }
          for (const pu of f.pier) { const [x0, z0] = W(pu, f.v0 + 1.2); P.position.x = x0; P.position.z = z0; reset(); SP.h = h; fr(2); const [x1, z1] = W(pu, f.v0 - 1.5); const [lu, lv] = (() => { const dx = x1 - x0, dz = z1 - z0; K.KeyW = 1; for (let k = 0; k < 90; k++) { camYaw = Math.atan2(-dx, -dz); camPitch = .3; step(.05, performance.now()); } K.KeyW = 0; const ca = Math.cos(g.rotation.y), sa = Math.sin(g.rotation.y), ddx = P.position.x - g.position.x, ddz = P.position.z - g.position.z; return [ddx * ca - ddz * sa, ddx * sa + ddz * ca]; })(); if (lv < f.v0 - .6 && Math.abs(lu - pu) < .3) add('герой прошёл сквозь простенок между дверями', { u: Math.round(lu * 10) / 10, v: Math.round(lv * 10) / 10 }); } }
        { const [x, z] = W(0, -7.2); P.position.x = x; P.position.z = z; reset(); fr(2); walk([[0, f.v0 + 1], [N0.u1 + 1.5, f.v0 + 4.5], [N0.u1 + .5, nm2], [N0.u0 + .4, nm2], [N0.u0 - 1.3, nm2]], true, 'к северной лестнице и наверх');
          if (SP.h || Math.abs(P.position.y - surfBase(P.position.x, P.position.z)) > .3) add('наверху у северной лестницы герой не на тротуаре', { dy: r1(P.position.y - surfBase(P.position.x, P.position.z)) }) }
        /* 6) з вулиць — у площу не падає: з півночі, з півдня, зі сходу через стіну з прорізом, і по тротуару над переходом */
        for (const [u0, v0, u1, v1, nmw] of [[f.u0 - 1.6, 7, f.u0 + 3, 7, 'с севера через стенку'], [f.u1 + 1.6, 8, f.u1 - 3, 8, 'с юга через стенку'], [6, f.v0 - 1.5, 6, f.v0 + 3, 'с Университетской через стену']]) { const [x, z] = W(u0, v0); if (blocked(x, z, .38)) continue; reset(); SP.h = null; P.position.set(x, surfBase(x, z), z); const [tx, tz] = W(u1, v1); let fell = false; K.KeyW = 1;
          for (let k = 0; k < 40; k++) { camYaw = Math.atan2(-(tx - P.position.x), -(tz - P.position.z)); step(.05, performance.now()); if (SP.h || P.position.y < surfBase(P.position.x, P.position.z) - .5) fell = true }
          for (const k in K) K[k] = 0; if (fell) add('с улицы упал в площадь ' + nmw) }
        for (const v of [-4.6, -6.2, -7.8]) { const [x, z] = W(0, v); if (blocked(x, z, .38)) continue; reset(); SP.h = null; P.position.set(x, surfBase(x, z), z); fr(6); if (SP.h || P.position.y < surfBase(x, z) - .3) { add('на тротуаре над переходом провалился вниз', { v }); break } }
        /* 7) прохожі */
        let open = 0; for (let v = f.v0 + .5; v < f.v1 - .3; v += 1.5) for (let u = f.u0 + .5; u < f.u1 - .3; u += 1.5) { const [x, z] = W(u, v); if (!blocked(x, z, .3)) open++ }
        if (open) add('прохожие могут зайти на площадь (' + open + ' точек)');
        continue; }
      const mk = g.children.find(c => c.isMesh && c.material && c.material.colorWrite === false); if (!mk) { add('нет маски проёма'); continue; }
      const B = []; for (const c of g.children) if (c.isMesh && c.geometry === BOX && c.material && c.material.colorWrite !== false) B.push([c.position.x, c.position.y, c.position.z, Math.abs(c.scale.x) / 2, Math.abs(c.scale.y) / 2, Math.abs(c.scale.z) / 2]);
      const solid = (x, y, z) => { const [u, v] = spL(h, x, z), yl = y - g.position.y;
        for (const b of B) if (Math.abs(u - b[0]) < b[3] - .02 && Math.abs(yl - b[1]) < b[4] - .02 && Math.abs(v - b[2]) < b[5] - .02) return 'в детали входа';
        const inSt = Math.abs(u) < 1.58 && v > -3.25 && v < 3.05 && yl > stepTop(v) - .15, inPs = Math.abs(u) < 1.45 && v <= -3.25 && v > -8.25 && yl > -3.5 && yl < -1.1;
        const fo = g.userData.fore, inFo = !!fo && u > 1.58 && u < fo.u1 && v > fo.v0 && v < fo.v1 && yl > fo.floor - .02; /* заглиблена площа перед входом (metroFC) — відкрита зверху */
        if (!inSt && !inPs && !inFo && y < TH(x, z) - .03) return 'в земле'; return null };
      let camBad = 0;
      const camCk = (where) => { if (camBad >= 2) return; const c = cam.position, s = solid(c.x, c.y, c.z); if (s) { camBad++; add('камера ' + s + ' (' + where + ')', { cam: [r1(c.x), r1(c.y - g.position.y), r1(c.z)], v: r1(spL(h, c.x, c.z)[1]) }); return }
        const hx = P.position.x, hy = P.position.y + 1.6, hz = P.position.z; for (let k = 1; k < 12; k++) { const t = k / 12, x = hx + (c.x - hx) * t, y = hy + (c.y - hy) * t, z = hz + (c.z - hz) * t, q = solid(x, y, z); if (q) { camBad++; add('между камерой и героем препятствие: ' + q + ' (' + where + ')', { v: r1(spL(h, x, z)[1]), yl: r1(y - g.position.y) }); return } } };
      const btn = () => { const q = ctxAct(); return q && q[0] === 'Ⓜ' && q[1] === 'ВОЙТИ' };
      const metroBtn = () => { const q = ctxAct(); return !!q && q[0] === 'Ⓜ' };
      // 1) нагорі
      let st = null; for (const v of [4.6, 4.2, 5.2, 3.9]) { const [x, z] = W(0, v); if (!blocked(x, z, .35)) { st = [x, z]; break } }
      if (!st) { add('у верхнего края спуска нет свободного места'); continue; }
      reset(); SP.h = null; P.position.set(st[0], surfBase(st[0], st[1]), st[1]); P.rotation.y = a + Math.PI; camYaw = a; camPitch = .3; fr(3);
      { const [x, z] = W(0, 3.8); P.position.set(x, surfBase(x, z), z); fr(2); if (metroBtn()) add('наверху у проёма есть кнопка метро (должна быть только у дверей)');
        if (dev !== 'mob' && !Z.some(q => !q.sp && Math.hypot(q.x - x, q.z - z) < 3.3) && !/Спуститесь по лестнице/.test($('zone').innerHTML)) add('наверху нет подсказки «Спуститесь по лестнице к дверям»'); P.position.set(st[0], surfBase(st[0], st[1]), st[1]); fr(1) }
      // 2–4) вниз: бігом (на всіх) і кроком (на «Університеті» — вхід зі снімка власника)
      for (const run of (/Університет/.test(h.n) && !fast ? [true, false] : [true])) {
        reset(); SP.h = null; P.position.set(st[0], surfBase(st[0], st[1]), st[1]); P.rotation.y = a + Math.PI; camYaw = a; camPitch = .3; fr(2);
        K.KeyW = 1; if (run) K.ShiftLeft = 1; let ordBad = false; let f = 0, minV = 9, onStairBtn = false, lo = null, hi = null, last = null;
        for (; f < 400; f++) { camYaw = a; step(.05, performance.now()); const [u, v] = spL(h, P.position.x, P.position.z); minV = Math.min(minV, v); last = [r1(u), r1(v)];
          if (SP.h === h && v < 2.8) { const d = P.position.y - g.position.y - stepTop(v); if (d < -.6 && !lo) lo = { v: r1(v), d: r1(d) }; if (d > .6 && v > -3.1 && !hi) hi = { v: r1(v), d: r1(d) } }
          if (v < 3.2) camCk(run ? 'бегом вниз' : 'шагом вниз'); if (v < 1 && P.visible && !ordBad) { let bad = 0; P.traverse(o => { if (o.isMesh && o.visible && !(o.renderOrder < mk.renderOrder)) bad++ }); if (bad) { ordBad = true; add('герой на ступенях прячется за невидимой маской проёма (рисуется после неё)', { meshes: bad }) } } if (v > -5.6 && v < 2.5 && metroBtn()) onStairBtn = true; if (v < -7.3) break }
        for (const k in K) K[k] = 0; fr(6);
        if (minV > -7) add((run ? 'бегом' : 'шагом') + ': не дошёл до дверей, застрял', { u: last[0], v: last[1] });
        if (lo) add('провалился сквозь ступени', lo); if (hi) add('висит над ступенями', hi); if (onStairBtn) add('кнопка метро на лестнице, а не у дверей');
      }
      if (SP.h !== h) { add('у дверей игра не считает, что герой в спуске'); continue; }
      // 3) кнопка й меню біля дверей
      if (!btn()) add('у дверей нет кнопки «ВОЙТИ» (' + JSON.stringify((ctxAct() || []).slice(0, 2)) + ')');
      if (dev === 'mob') { ctxT = 0; ctxTick(); if (!/ВОЙТИ/.test($('tbE').innerHTML) || $('tbE').style.display === 'none') add('телефон: у дверей кнопка не «ВОЙТИ»'); }
      else if (!/войти в метро/.test($('zone').innerHTML)) add('у дверей нет подсказки «E — войти в метро»');
      interact(); const mo = $('menu').classList.contains('on'), mt = $('menu').textContent; closeMenu(); if (!mo || !/МЕТРО «/.test(mt)) add('у дверей не открылось меню метро');
      // 4) огляд камерою біля дверей і на середині сходів
      let mkBad = false; const full = !fast || /Університет/.test(h.n); for (const at of full ? [-7.2, -4.6, 0] : [-7.2, -1]) { const [x, z] = W(0, at); P.position.x = x; P.position.z = z; fr(full ? 12 : 6);
        for (let k = 0; k < (full ? 8 : 6); k++) for (const p of full ? [-.35, .25, .7] : [-.3, .6]) { camYaw = a + k / (full ? 8 : 6) * Math.PI * 2; camPitch = p; fr(full ? 3 : 2); camCk('обзор, v=' + at); { const c = cam.position, [cu, cv] = spL(h, c.x, c.z); if (Math.abs(cu) < 1.4 && cv < 3 && cv > -8.2 && c.y < TH(c.x, c.z) - .1 && mk.visible && !mkBad) { mkBad = true; add('снизу отверстие над лестницей закрыто невидимой маской (чёрное вместо неба)', { v: at }) } } } }
      // 5) угору
      { const [x, z] = W(0, -7.2); P.position.x = x; P.position.z = z; reset(); fr(2); K.KeyW = 1; K.ShiftLeft = 1; let maxV = -9, lo = null;
        for (let f = 0; f < 300; f++) { camYaw = a + Math.PI; camPitch = .3; step(.05, performance.now()); const [u, v] = spL(h, P.position.x, P.position.z); maxV = Math.max(maxV, v);
          if (SP.h === h && v < 2.8) { const d = P.position.y - g.position.y - stepTop(v); if (d < -.6 && !lo) lo = { v: r1(v), d: r1(d) } } camCk('вверх'); if (v > 4.3) break }
        for (const k in K) K[k] = 0; fr(8);
        if (maxV < 4) add('не вышел обратно наверх', { v: r1(maxV) }); else if (SP.h || Math.abs(P.position.y - surfBase(P.position.x, P.position.z)) > .3) add('наверху герой не на тротуаре', { dy: r1(P.position.y - surfBase(P.position.x, P.position.z)) });
        if (lo) add('вверх: провалился сквозь ступени', lo) }
      // 6) збоку і над переходом
      for (const sx of [-1, 1]) { const [x, z] = W(sx * 2.45, 0); if (blocked(x, z, .38)) continue; reset(); SP.h = null; P.position.set(x, surfBase(x, z), z);
        const dx = -sx * h.c, dz = sx * h.s, ad = Math.atan2(dx, dz); K.KeyW = 1; let fell = false, minU = 9; for (let f = 0; f < 30; f++) { camYaw = ad - Math.PI; step(.05, performance.now()); const [u] = spL(h, P.position.x, P.position.z); minU = Math.min(minU, Math.abs(u)); if (SP.h) fell = true }
        for (const k in K) K[k] = 0; if (fell || minU < 1.85) add('сбоку прошёл сквозь парапет в проём', { u: r1(minU) }) }
      for (const v of [-4.6, -6.2, -7.8]) { const [x, z] = W(0, v); if (blocked(x, z, .38)) continue; reset(); SP.h = null; P.position.set(x, surfBase(x, z), z); fr(6);
        if (SP.h || P.position.y < surfBase(x, z) - .3) { add('на тротуаре над переходом провалился вниз', { v }); break } }
      // 8) заглиблена площа перед входом (owl 28.12, Бурсацький): з низу сходів герой виходить на площу й стоїть на її плитці, стінки площі не пускає; з вулиці в площу не падає
      const fo = g.userData.fore; if (fo) {
        { const [x, z] = W(0, -2.8); reset(); SP.h = h; P.position.set(x, g.position.y + spFloor(-2.8), z); fr(2); const ad = Math.atan2(h.c, -h.s); K.KeyW = 1; let maxU = -9, lo = null;
          for (let f = 0; f < 120; f++) { camYaw = ad - Math.PI; camPitch = .3; step(.05, performance.now()); const [u, v] = spL(h, P.position.x, P.position.z); maxU = Math.max(maxU, u); if (u > 2.4 && SP.h === h) { const d = P.position.y - g.position.y - fo.floor; if (Math.abs(d) > .3 && !lo) lo = { u: r1(u), d: r1(d) } } if (SP.h !== h) break; camCk('площа'); }
          for (const k in K) K[k] = 0; fr(4);
          if (maxU < 5) add('с низа лестницы не выходит на площадь перед входом', { u: r1(maxU) }); if (lo) add('на площади перед входом не на плитке (висит или провалился)', lo); if (SP.h !== h) add('на площади перед входом игра потеряла спуск (герой наверху или в земле)');
          const [u1] = spL(h, P.position.x, P.position.z); if (u1 > fo.u1 - .2) add('прошёл сквозь стену площади', { u: r1(u1) }); }
        { const [x, z] = W(6, fo.v1 + 2.4); if (!blocked(x, z, .38)) { reset(); SP.h = null; P.position.set(x, surfBase(x, z), z); const ad = Math.atan2(-h.s, -h.c); K.KeyW = 1; let fell = false;
          for (let f = 0; f < 50; f++) { camYaw = ad - Math.PI; step(.05, performance.now()); if (SP.h || P.position.y < surfBase(P.position.x, P.position.z) - .5) fell = true }
          for (const k in K) K[k] = 0; if (fell) add('с улицы упал через парапет в площадь перед входом') } }
      }
      // 7) прохожі
      let open = 0; for (let v = -3; v <= 2.8; v += .5) for (let u = -1.2; u <= 1.21; u += .6) { const [x, z] = W(u, v); if (!blocked(x, z, .3)) open++ }
      if (open) add('прохожие могут зайти в проём (' + open + ' точек)');
    }
  } finally { reset(); SP.h = null; Object.assign(S, sv.S); P.position.set(sv.x, surfBase(sv.x, sv.z), sv.z); P.rotation.y = sv.rot; camYaw = sv.yaw; camPitch = sv.pitch; P.visible = true; try { closeMenu() } catch (e) {} fr(2); }
  return out;
}
