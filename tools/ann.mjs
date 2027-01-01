// Записані оголошення транспорту й метро (01.01.2027, owl 30.12 «Нету озвучки станций»): гра бере всі фрази з trPhrases(),
// для кожної без запису синтезує голос Piper (uk lada x-low, Apache 2.0) у voice/ann/<ключ>.mp3 і вписує ключі в ANNK (src/js/07h-transport.js).
// Запуск: PIPER_MODEL=/шлях/uk-lada-x-low.onnx node tools/ann.mjs   (модель: github.com/rhasspy/piper/releases/download/v0.0.2/voice-uk-lada-x-low.tar.gz)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const lib = await import(path.join(repo, 'tools/test/lib.mjs'));
const model = process.env.PIPER_MODEL; if (!model || !fs.existsSync(model)) { console.error('PIPER_MODEL не задано'); process.exit(2); }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-ann-'));
fs.copyFileSync(path.join(repo, 'build.py'), path.join(tmp, 'build.py')); fs.mkdirSync(path.join(tmp, 'tools'));
fs.copyFileSync(path.join(repo, 'tools/modules.py'), path.join(tmp, 'tools/modules.py')); fs.cpSync(path.join(repo, 'src'), path.join(tmp, 'src'), { recursive: true });
execFileSync('python3', ['build.py'], { cwd: tmp, stdio: 'pipe' });
const { srv, url } = await lib.serve(repo, { '/index.html': path.join(tmp, 'index.html'), '/city.json': path.join(tmp, 'city.json') });
const g = await lib.openGame(url, { query: '?nostream&noao', viewport: { width: 1000, height: 600 }, holdRender: true, gcDuringLoad: true, lowMem: true });
let list;
try { list = await g.page.evaluate(() => window.__ann.phrases().map(t => [window.__ann.key(t), t])); }
finally { await g.browser.close(); srv.close(); }
const dir = path.join(repo, 'voice/ann'); fs.mkdirSync(dir, { recursive: true });
let made = 0;
for (const [k, t] of list) {
  const out = path.join(dir, k + '.mp3'); if (fs.existsSync(out)) continue;
  const wav = path.join(tmp, k + '.wav');
  execFileSync('python3', ['-m', 'piper', '-m', model, '-f', wav, '--length-scale', '1.08', '--sentence-silence', '0.25'], { input: t.replace(/ ім\. /g, ' імені ').replace(/[«»]/g, ''), stdio: ['pipe', 'pipe', 'pipe'] });
  // гучномовець вагона: трохи зрізаний низ і верх, рівна гучність; тиша на початку й у кінці
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-af', 'highpass=f=160,lowpass=f=6500,loudnorm=I=-18:TP=-2,adelay=80,apad=pad_dur=0.15', '-ac', '1', '-ar', '22050', '-b:a', '40k', out]);
  made++; console.log('+', k, t);
}
const keys = list.map(([k]) => k).sort();
const src = path.join(repo, 'src/js/07h-transport.js'); let s = fs.readFileSync(src, 'utf8');
s = s.replace(/\/\*ANN-KEYS\*\/\[[^\]]*\]\/\*\/ANN-KEYS\*\//, '/*ANN-KEYS*/' + JSON.stringify(keys) + '/*/ANN-KEYS*/'); fs.writeFileSync(src, s);
fs.writeFileSync(path.join(dir, 'phrases.json'), JSON.stringify(Object.fromEntries(list), null, 1) + '\n');
console.log(`фраз ${list.length}, нових записів ${made}`);
fs.rmSync(tmp, { recursive: true, force: true });
