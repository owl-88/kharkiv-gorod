/* режим фото / камери (23.12.2026, власник: «маленькую кнопку скрытия HUD („режим камеры / фото“) в углу экрана для записи роликов»).
 Маленька кнопка з фотоапаратом у правому верхньому куті (на ПК — ще й клавіша V): торкнувся — з кадру зникає все, що поверх гри: годинник, гроші, зірки, смужки,
 мінікарта, підказки, субтитри, журнал, спідометр. Кнопки керування теж невидимі, але працюють на своїх місцях (джойстик, газ/гальмо, стрибок) — можна знімати й рух, і їзду.
 Лишається лише ледь помітна кнопка в тому ж куті — торкнутися ще раз, і інтерфейс повертається. Мінікарта в цьому режимі не малюється (менше роботи на кадр на телефоні) */
const FOTO={on:false};
function fotoSet(on){FOTO.on=!!on;document.body.classList.toggle('foto',FOTO.on);const b=$('tbPh');if(b){b.setAttribute('aria-pressed',FOTO.on?'true':'false');b.title=FOTO.on?'Показать интерфейс (V)':'Режим фото: скрыть интерфейс (V)'}}
function fotoToggle(){if(!running&&!FOTO.on)return;fotoSet(!FOTO.on)}
{const b=$('tbPh');if(b){let tt=0;b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();tt=performance.now();fotoToggle()},{passive:false});b.addEventListener('click',e=>{e.stopPropagation();if(performance.now()-tt>600)fotoToggle()})}}
addEventListener('keydown',e=>{if(e.code!=='KeyV'||e.repeat||(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName)))return;if(!running||$('menu').classList.contains('on')||(typeof mapOpen==='function'&&mapOpen()))return;fotoToggle()});
/* кнопки на телефоні (23.12, власник: «более аккуратными и полупрозрачными, чтобы не перекрывали кадр»): якщо кнопок пішки не торкались 4 с — вони ще прозоріші (класс tbq на body);
 перше ж торкання кнопки — знову звичайні. Кнопка дії (з'являється, коли поруч є що робити), пауза й педалі в машині не притихають */
const TBQ={t0:performance.now(),q:false};document.addEventListener('touchstart',e=>{const t=e.target;if(t&&t.closest&&t.closest('.tb,.tb2'))TBQ.t0=performance.now()},{capture:true,passive:true});
function fotoTick(dt){if(!TOUCHDEV)return;const q=performance.now()-TBQ.t0>4000&&!inCar&&!ADM.free;/* справжні секунди, а не ігрові */if(q!==TBQ.q){TBQ.q=q;document.body.classList.toggle('tbq',q)}}
/* для тесту tools/test/hero-feel.mjs: анімація героя без ігрового циклу */window.__heroFeel={TBQ,get P(){return P},get P3(){return P3},p3Anim,p3Act,heroJumpTick,heroCrouchAct,JMP};
