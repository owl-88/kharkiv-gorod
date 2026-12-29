// Екран завантаження і стартове меню (owl 29.12, знімок з iPhone): поки «Строим город…» і до старту гри
// не видно кнопок керування (джойстик, прыжок, присесть, удар, пауза, фото) та HUD, а підпис джерел
// не висить унизу екрана — він дрібно в стартовому меню, повний список у паузі «Источники и авторы».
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
// 4) підпису джерел нема фіксованим блоком на екрані; він є в стартовому меню і повний список у паузі
t(!/class="attr"/.test(tpl)&&!/\.attr\{position:fixed/.test(tpl),'підпис джерел ще висить унизу екрана (.attr)');
const st=loop.indexOf("$('ld').textContent='Строим город…'"),cr=loop.indexOf('class="cr0"',st);
t(st>0&&cr>st&&/© OpenStreetMap/.test(loop.slice(cr,cr+300))&&/Тітаренко/.test(loop.slice(cr,cr+300)),'у стартовому меню нема підпису © OpenStreetMap і авторів фото');
t(/'Источники и авторы',creditsMenu/.test(ui)&&/OpenStreetMap/.test(ui.slice(ui.indexOf('const CREDITS'))),'у паузі нема «Источники и авторы» з OpenStreetMap');
t(/\.cr0\{[^}]*font-size:1[01]px/.test(tpl)&&!/\.cr0\{[^}]*position:fixed/.test(tpl),'підпис у меню не дрібний або фіксований');
console.log(fail?`zagruzka: ok ${ok}, fail ${fail}`:`zagruzka: OK (${ok} перевірок: без кнопок і HUD до старту, підпис у меню)`);process.exit(fail?1:0);
