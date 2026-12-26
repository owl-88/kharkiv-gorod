/* ===== Вікна фасадів: сітка намальованих вікон, верх стіни без обрізаних вікон, рельєф точно над вікнами (owl 23.12: «Окна не должны быть обрезаны», «Что с верхними этажами?») =====
   Сітка — у метрах, як UV стіни (UVG): u уздовж ребра від лівого краю плитки, v від низу стіни (низ екструзії). rows — смуги вікон від низу плитки, cols — центр і півширина.
   kar  — фото сталінки (KAR_IMG, 10,8 × 8 м, два поверхи по 4 м), стиль stalinP;
   sum  — фото модерну з Сумської (SUM_IMG, 4,6 × 4,2 м: вікно з лиштвою, фризом і карнизом на всю плитку), стиль classic;
   flr  — намальований поверх 3,3 м (floorTex, крок вікон 4 м), stalin і classic з дошками (osb);
   mod  — скляний модерн (floorTex modern, 16 × 3,3 м). */
const WG={
 kar:{pu:10.8,pv:8,cols:[[1.688,.68],[5.252,.7],[8.838,.7]],rows:[[1.2,3.47],[4.96,7.58]],sill:1},
 sum:{pu:4.6,pv:4.2,cols:[[1.366,.58],[2.983,.58]],rows:[[.1,4.12]],glass:[[.225,2.7]],sill:1},
 flr:{pu:4,pv:3.3,cols:[[2,.88]],rows:[[.55,2.75]],sill:1},
 mod:{pu:16,pv:3.3,cols:[[1.375,1.13],[4,1.13],[6.625,1.13],[9.25,1.13],[11.875,1.13],[14.5,1.13]],rows:[[.4,2.9]],sill:0}};
function facadeWG(style,osb){if(style==='stalinP')return WG.kar;if(style==='classic')return osb?WG.flr:WG.sum;if(style==='stalin')return WG.flr;if(style==='modern')return WG.mod;return null}
/* висота стіни з вікнами: верх не посеред ряду вікон. Верх ряду + 0,2 м (місце для карниза) — можна; інакше стіна з вікнами закінчується під рядом,
   а решта до даху — глуха стіна (аттик) тієї ж фактури */
function fitTop(wg,H){if(!wg||!(H>0))return H;const f=((H%wg.pv)+wg.pv)%wg.pv;for(const[a,b]of wg.rows){if(f>a-.05&&f<Math.min(wg.pv,b+.2)){const t=H-(f-Math.max(0,a-.05));return t>.5?t:H}}return H}
/* верх стіни посеред ряду вікон, і зрізати стіну до цілого ряду нема куди */
function cutsTop(wg,H){const f=((H%wg.pv)+wg.pv)%wg.pv;for(const[a,b]of wg.rows)if(f>a+.05&&f<b-.05)return fitTop(wg,H)===H;return false}
/* яку сітку брати для стіни висотою H: модерн-фото (4,2 м) на низькій стіні не вміщає цілого вікна — тоді поверхи 3,3 м; і так ні — глуха стіна */
function wallPick(style,osb,H){let wg=facadeWG(style,osb);if(!wg)return{wg:null,osb,plain:false};if(cutsTop(wg,H)&&wg===WG.sum){wg=WG.flr;osb=true}return{wg,osb,plain:cutsTop(wg,H)}}
/* підняті ребра (edgeShift 'bottom'): верх UV −dy зрізав би верхній ряд; беремо цілу кількість поверхів n і злегка розтягуємо — sc = UV / метри */
function edgeSc(wg,H,d){if(!d||!wg)return{n:0,sc:1};let n=Math.round(d/wg.pv);if(H-n*wg.pv<wg.rows[0][1])n=0;/* перший поверх ребра піднято, і над ним лишилось менше за ряд вікон (дім 7,4 м: 1,3 м стіни) — там глуха стіна (простінок під першим рядом), а не ряд вікон, стиснутий утричі без підвіконь (flat_upper: 12 місць 23.12) *//* обхід 25.12: раніше тут брали смужку текстури під першим рядом (5 см у фото Сумської, 50 см у поверху) і тягнули на всю стіну ребра — вертикальні смуги «деревом» (Дівоча, університет; 875 місць). Тепер це ребро — гладка стіна тієї ж фактури (plain), без розтягу; автотест wall_stretch */if(n===0&&d>0&&H-d<wg.rows[0][1]-.05)return{n:H/wg.pv,sc:1,plain:1};return{n,sc:(H-n*wg.pv)/(H-d)}}
/* глуха стіна аттика тією ж фактурою: для фото — смуга стіни між вікнами (kar) або середній колір штукатурки (sum), для намальованих поверхів — те саме тло без вікон */
const PLAINM={};
const PLAINT={};function plainTex(kar){const k=kar?'kar':'sum';if(PLAINT[k])return PLAINT[k];const src=kar?KAR_IMG:SUM_IMG,TW=256,TH=kar?226:280,mw=kar?10.8:4.6,mh=kar?8:4.2;
 const c=document.createElement('canvas');c.width=TW;c.height=TH;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.repeat.set(1/mw,1/mh);const P=PLAINT[k]={t,n:null,ms:[]};
 const im=new Image();im.onload=lateTex(()=>{const g=c.getContext('2d');if(kar){/* смуга між вікнами (x 60–104 px): шви кладки без вікон */for(let x=0;x<TW;x+=44)g.drawImage(im,60,0,44,TH,x,0,44,TH)}
  else{const s=document.createElement('canvas');s.width=s.height=1;const q=s.getContext('2d');q.drawImage(im,214,205,36,55,0,0,1,1);const d=q.getImageData(0,0,1,1).data;g.fillStyle=`rgb(${d[0]},${d[1]},${d[2]})`;g.fillRect(0,0,TW,TH);g.globalCompositeOperation='multiply';g.drawImage(grainCv(TW,TH,41,null),0,0);g.globalCompositeOperation='source-over'}
  /* freeStatic міг уже вивантажити порожнє полотно на відеокарту й лишити заглушку {width,height} — фото вантажиться пізніше, тож повертаємо полотно (інакше texImage2D падає і глуха стіна лишається порожньою). Автотест free_late */t.image=c;t.needsUpdate=true;if(!LITE&&!MOB){P.n=nrmOf(t,3);for(const m of P.ms)if(m.isMeshPhongMaterial){m.normalMap=P.n;m.needsUpdate=true}}P.ms.length=0});im.src=src;return P}
function facadePlain(style,base,osb){const wg=facadeWG(style,osb);const key=(wg===WG.kar?'kar':wg===WG.sum?'sum':'f')+(base||'');if(PLAINM[key])return PLAINM[key];
 let m;if(wg===WG.kar||wg===WG.sum){const kar=wg===WG.kar,P=plainTex(kar);/* текстура й рельєф — одні на вид фасаду (як у photoMat), колір — свій */
  m=PMk({map:P.t,color:base?new THREE.Color(base).lerp(new THREE.Color(0xffffff),kar?.72:.3):0xffffff});m.userData.plain=1;if(P.n&&m.isMeshPhongMaterial)m.normalMap=P.n;else P.ms.push(m)}
 else{const t=canvasTex(64,64,(g,w,h)=>{g.fillStyle=base||'#d8cfc0';g.fillRect(0,0,w,h);if(style!=='modern'){g.globalCompositeOperation='multiply';g.drawImage(grainCv(w,h,(base||'').length*7+11,null),0,0);g.globalCompositeOperation='source-over'}});t.repeat.set(1/4,1/4);m=RMat({map:t},3.2,5,0x0c0c0c)}
 FMATS.push(m);return PLAINM[key]=m}
/* стіна з вікнами + аттик: повертає меш стіни з вікнами (як extrude), аттик — окремо, без зсувів першого поверху */
function wallFit(p,low,h,mats,wg,plain){const Hw=fitTop(wg,h-low);const m=extrude(p,low,low+Hw,mats);if(h-low-Hw>.04)extrude(p,low+Hw,h,[mats[0],plain]);return{m,Hw}}
/* «відкритий» фасад для телефону: до вулиці (≤16 м) або до площі/пішохідної зони (≤40 м) — там рельєф вікон і карниз видно; у дворах — лише текстура */
let SQP=null;function openFront(x,z){if(RP&&roadDist(x,z)<16)return true;if(!SQP){SQP=(D.areas||[]).filter(a=>a.t==='square'||a.t==='pedestrian'||a.t==='plaza').map(a=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of a.p){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}return{p:a.p,bb:[x0-40,z0-40,x1+40,z1+40]}})}
 for(const s of SQP){if(x<s.bb[0]||x>s.bb[2]||z<s.bb[1]||z>s.bb[3])continue;if(pip(x,z,s.p))return true;for(let i=0;i<s.p.length;i++){const a=s.p[i],b=s.p[(i+1)%s.p.length];if(segD(x,z,a[0],a[1],b[0],b[1])[0]<40)return true}}return false}
/* матеріал фасаду знає свою сітку вікон — для автотесту cut_windows / flat_facades (tools/test/predeploy.page.js) */
{const fm0=facadeMat;facadeMat=function(style,base,ground,osb){const m=fm0(style,base,ground,osb);if(!ground&&m&&!m.userData.wg){const w=facadeWG(style==='stalinP'?'stalinP':style,osb);if(w&&style!=='church'&&style!=='gosprom')m.userData.wg=w}return m}}
