// Звук ДТП без браузера (22.12.2026, власник: «звучить мультяшно»). Справжній crashBuf з src/js/07b-sound.js (між /*CRASHBUF*/ і /*/CRASHBUF*/).
// Перевіряє: довжина ≤ 1,5 с; немає чистих тонів довше 50 мс (спектр 1024 точки, крок 256: пік, що на 15 дБ вищий за сусідів через 2–3 смуги,
// тримається на тій самій частоті); гучність і довжина ростуть із силою удару; скло (верх 4–10 кГц після 80 мс) — лише коли glass; швидкий хвіст.
// Сам детектор перевіряється на старому «бумі» (синус 95→34 Гц) і на дзвоні панелі — якщо їх не бачить, тест зламаний.
// Запуск: node tools/test/crash-sound.cjs (код 0 — усе гаразд).
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'js', '07b-sound.js'), 'utf8');
const i = src.indexOf('/*CRASHBUF*/'), j = src.indexOf('/*/CRASHBUF*/');
if (i < 0 || j < 0) { console.log('FAIL тест зламаний: не знайдено crashBuf'); process.exit(1); }
const crashBuf = new Function(src.slice(i, j) + ';return crashBuf')();
const SR = 44100;
let ok = 0, bad = 0; const chk = (c, m) => { c ? ok++ : (bad++, console.log('FAIL', m)); };

function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } }
const W = 1024, HOP = 256, HANN = Float64Array.from({ length: W }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / (W - 1)));
function spec(x) { const F = []; for (let s = 0; s + W <= x.length + W / 2; s += HOP) { const re = new Float64Array(W), im = new Float64Array(W); for (let i = 0; i < W; i++) re[i] = (x[s + i] || 0) * HANN[i]; fft(re, im); const P = new Float64Array(W / 2); for (let k = 0; k < W / 2; k++) P[k] = re[k] * re[k] + im[k] * im[k]; F.push(P); } return F; }
/* найдовший чистий тон, мс, і його частота */
function longestTone(x) { const F = spec(x); let mx = 0; for (const P of F) for (const v of P) mx = Math.max(mx, v); const floor = mx * 1e-4; let tr = [], best = { ms: 0, hz: 0 };
  for (const P of F) { const pk = []; for (let k = 1; k < W / 2 - 3; k++) { const p = P[k]; if (p < floor || p < P[k - 1] || p < P[k + 1]) continue; const nb = []; for (const d of [-3, -2, 2, 3]) if (k + d >= 0) nb.push(P[k + d]); const m = nb.reduce((a, b) => a + b, 0) / nb.length; if (p > 30 * m) pk.push(k); }
    const nt = []; for (const k of pk) { const p = tr.find(t => Math.abs(t.k - k) <= 2); nt.push({ k, n: p ? p.n + 1 : 1 }); } tr = nt;
    for (const t of tr) { const ms = (t.n - 1) * HOP / SR * 1000; if (ms > best.ms) best = { ms, hz: Math.round(t.k * SR / W) }; } }
  return best; }
const rms = (x, a = 0, b = x.length) => { let e = 0; for (let i = a; i < b; i++) e += x[i] * x[i]; return Math.sqrt(e / Math.max(1, b - a)); };
function band(x, a, f0, f1) { /* енергія смуги f0–f1 після моменту a (с) */ const F = spec(x.subarray(Math.floor(a * SR))); let e = 0; const k0 = Math.floor(f0 * W / SR), k1 = Math.floor(f1 * W / SR); for (const P of F) for (let k = k0; k < k1; k++) e += P[k]; return e; }
function len40(x) { /* довжина до −40 дБ від піку (вікна 10 мс) */ const w = Math.floor(SR * .01); let pk = 0; const r = []; for (let s = 0; s < x.length; s += w) { const v = rms(x, s, Math.min(x.length, s + w)); r.push(v); pk = Math.max(pk, v); } let last = 0; r.forEach((v, i) => { if (v > pk * .01) last = i; }); return (last + 1) * .01; }

// 0) детектор бачить старі тони
{ const n = Math.floor(SR * .4), x = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, f = 95 * Math.pow(34 / 95, Math.min(1, t / .3)); ph += 2 * Math.PI * f / SR; x[i] = .5 * Math.sin(ph) * Math.exp(-t / .2) + .05 * (Math.random() * 2 - 1); }
  const a = longestTone(x); chk(a.ms > 50, `тест зламаний: старий «бум» 95→34 Гц не видно як тон (${a.ms} мс)`);
  const y = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; y[i] = .3 * Math.sin(2 * Math.PI * 1043 * t) * Math.exp(-t / .3) + .2 * (Math.random() * 2 - 1) * Math.exp(-t / .1); }
  const b = longestTone(y); chk(b.ms > 50, `тест зламаний: дзвін панелі 1043 Гц не видно як тон (${b.ms} мс)`); }

// 1) усі варіанти: сила, скло, стіна, своя машина; по 8 повторів
const IMP = [2.5, 5, 9, 13, 18, 30], S = imp => Math.max(0, Math.min(1, (imp - 2) / 16));
const stat = {}; let worstTone = { ms: 0 };
for (const imp of IMP) for (const glass of [false, true]) for (const wall of [false, true]) for (const mine of [false, true]) for (let r = 0; r < 8; r++) {
  const x = crashBuf(SR, { s: S(imp), glass, wall, mine }), tag = `удар ${imp}${glass ? ' зі склом' : ''}${wall ? ' об стіну' : ''}${mine ? ' (своя машина)' : ''}`;
  chk(x instanceof Float32Array && x.length > SR * .05, `${tag}: немає звуку`);
  chk(x.length <= SR * 1.5, `${tag}: довжина ${(x.length / SR).toFixed(2)} с > 1,5 с`);
  let pk = 0, nan = false; for (const v of x) { if (!isFinite(v)) nan = true; pk = Math.max(pk, Math.abs(v)); } chk(!nan && pk <= 1, `${tag}: пік ${pk} або NaN`);
  const t = longestTone(x); if (t.ms > worstTone.ms) worstTone = { ...t, tag }; chk(t.ms <= 50, `${tag}: чистий тон ${t.hz} Гц ${t.ms.toFixed(0)} мс > 50 мс`);
  const tail = rms(x, x.length - Math.floor(SR * .03)); chk(tail < pk * .02, `${tag}: хвіст не затих (кінець ${tail.toFixed(4)} при піку ${pk.toFixed(3)})`);
  if (!wall && !mine) { const k = imp + (glass ? 'g' : ''); (stat[k] = stat[k] || []).push({ rms: rms(x, 0, Math.min(x.length, SR * .1)), len: len40(x), hf: band(x, .08, 5000, 10000), all: band(x, 0, 20, 10000) }); }
}
const avg = (k, f) => stat[k].reduce((a, b) => a + b[f], 0) / stat[k].length;
// 2) гучність і довжина за силою
for (let q = 1; q < IMP.length - 1; q++) { const a = IMP[q - 1], b = IMP[q]; chk(avg(b, 'rms') > avg(a, 'rms') * 1.05, `гучність не росте з силою: ${a}→${b} (${avg(a, 'rms').toFixed(3)} → ${avg(b, 'rms').toFixed(3)})`); }
chk(avg(30, 'len') > avg(2.5, 'len') * 1.6, `довжина не росте з силою: ${avg(2.5, 'len').toFixed(2)} → ${avg(30, 'len').toFixed(2)} с`);
// 3) скло лише коли glass
for (const imp of IMP) { const g = avg(imp + 'g', 'hf'), n = avg(imp, 'hf'), a = avg(imp + 'g', 'all'); chk(g > n * 4, `удар ${imp}: скла не чути (5–10 кГц після 80 мс: зі склом ${g.toFixed(1)}, без скла ${n.toFixed(1)})`); chk(g > a * .02, `удар ${imp}: скло ледь чутне (${(100 * g / a).toFixed(1)}% енергії)`); }
console.log(`звук аварії: найдовший тон ${worstTone.ms.toFixed(0)} мс${worstTone.hz ? ' (' + worstTone.hz + ' Гц, ' + worstTone.tag + ')' : ''}; довжина до −40 дБ: слабкий ${avg(2.5, 'len').toFixed(2)} с, сильний ${avg(30, 'len').toFixed(2)} с, сильний зі склом ${avg('30g', 'len').toFixed(2)} с`);
console.log(`звук аварії: ok ${ok}, fail ${bad}`); process.exit(bad ? 1 : 0);
