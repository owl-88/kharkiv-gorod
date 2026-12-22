// ================= ЩЕ РЕАЛІСТИЧНІ МАШИНИ (вибір owl 21.12) =================
/* Tesla Model Y, Chevrolet Cruze, Toyota Corolla, Honda CR-V, Toyota RAV4, Kia Sportage, Audi A5 — у потоці й на парковках;
 Mercedes-Benz Sprinter — звичайний фургон, 2–3 на всю карту в потоці (не маршрутка). Автори й ліцензії — CREDITS.md і «Авторы» в меню.
 Моделі спрощені до ваги Теслы (~12,6 тис. трикутників), колеса окремо (tools/cars/models.py → pack.py → models/cars/more.bin).
 more.bin вантажиться одразу після cars.bin (07d, c3More); поки його нема — проста форма за розмірами справжньої машини. */
/* розміри: довжина й ширина кузова без дзеркал (паспортні), висота й колеса — зі справжньої моделі */
const C3X={
 modely:{L:4.751,W:1.921,H:1.65,wx:[1.466,-1.419],wr:.398,nm:'Tesla Model Y'},
 cruze:{L:4.597,W:1.797,H:1.507,wx:[1.423,-1.326],wr:.354,nm:'Chevrolet Cruze'},
 corolla:{L:4.62,W:1.776,H:1.469,wx:[1.333,-1.376],wr:.329,nm:'Toyota Corolla'},
 crv:{L:4.694,W:1.866,H:1.696,wx:[1.36,-1.37],wr:.372,nm:'Honda CR-V'},
 rav4:{L:4.60,W:1.855,H:1.643,wx:[1.383,-1.333],wr:.368,nm:'Toyota RAV4'},
 sportage:{L:4.515,W:1.865,H:1.623,wx:[1.333,-1.334],wr:.352,nm:'Kia Sportage'},
 audi:{L:4.71,W:1.843,H:1.238,wx:[1.496,-1.325],wr:.337,nm:'Audi A5'},
 sprinter:{L:6.94,W:2.02,H:2.631,wx:[2.518,-1.759],wr:.363,nm:'Mercedes-Benz Sprinter'}};
/* проста форма (далеко і до завантаження): профіль Тесли під розміри машини; Sprinter — свій профіль фургона */
for(const k in C3X){const s=C3X[k];if(k==='sprinter'){MODELS[k]={L:s.L,W:s.W,body:[[-3.47,.4],[-3.47,2.55],[-3.37,2.63],[1.95,2.63],[2.25,2.42],[2.78,1.36],[3.38,1.08],[3.47,.78],[3.47,.4]],
  win:[[[-2.95,1.55],[-2.95,2.2],[-1.4,2.2],[-1.4,1.55]],[[-1.3,1.55],[-1.3,2.2],[.2,2.2],[.2,1.55]],[[.3,1.55],[.3,2.2],[1.85,2.2],[2.55,1.55]]],ws:[[2.78,1.36],[2.25,2.42]],rw:[[-3.47,1.55],[-3.47,2.3]],wx:s.wx,wr:s.wr,hy:1.0};continue}
 const T=MODELS.tesla,sx=s.L/T.L,sy=s.H/1.43,P=q=>[+(q[0]*sx).toFixed(3),+(q[1]*sy).toFixed(3)];
 MODELS[k]={L:s.L,W:s.W,body:T.body.map(P),win:T.win.map(w=>w.map(P)),ws:T.ws.map(P),rw:T.rw.map(P),wx:s.wx,wr:s.wr,hy:+(T.hy*sy).toFixed(2)}}
/* хто на вулицях і парковках: звичні для міста кольори; Тесла 3 — як і була, найчастіша */
CARCOL.length=0;for(const[k,cols]of[['tesla',[0xf2f2f0,0x1d1e20,0x8d9297,0x1f3a63,0x8c1c1c]],['modely',[0xf2f2f0,0x1d1e20,0x5a6470]],['cruze',[0xb8bcc0,0x1d1e20,0x22304a]],
 ['corolla',[0xeeeeea,0xa9adb2,0x3f4347]],['crv',[0xe8e6e0,0x1d1e20,0x5c1a1e]],['rav4',[0xf0f0ee,0x707780,0x6f6a58]],['sportage',[0xf0f0ee,0x2b2d30]],['audi',[0x22355a,0x1d1e20,0x8d9297]]])
 for(const c of cols)CARCOL.push([c,k==='tesla'?'Tesla Model 3':C3X[k].nm,k]);
/* фургон Sprinter у потоці: кожна 17-та машина, поки їх менше 3 (без rr — щоб не зсувати випадкові числа решти міста) */
let VANN=0;function VAN(){VANN++;if(VANN%17!==5||CARS.filter(c=>c.kind==='sprinter').length>=3)return null;return[VANN%2?0xf0f0ee:0xb5b9bd,'Mercedes-Benz Sprinter','sprinter']}
/* фізика: маса, база (a — центр ваги до передньої осі, b — до задньої), радіус колеса, мотор; Model Y — електромобіль, як Тесла 3 */
Object.assign(CPAR,{
 modely:{m:1980,a:1.42,b:1.465,h:.56,Iz:3100,rw:.4,T:340,rpmT:3800,fd:3.3,drv:'r',CdA:.6,ev:{T:420,R:9.04,Pw:220000,max:16000,regen:1700}},/* Model Y RWD: 1980 кг, база 2,89 м */
 cruze:{m:1400,a:1.07,b:1.68,h:.55,Iz:2300,rw:.32,T:176,rpmT:3800,fd:4.0,drv:'f',CdA:.66},/* 1.8, 176 Н·м */
 corolla:{m:1300,a:1.08,b:1.62,h:.54,Iz:2150,rw:.32,T:154,rpmT:4200,fd:4.1,drv:'f',CdA:.63},/* 1.6, 154 Н·м */
 crv:{m:1600,a:1.1,b:1.6,h:.62,Iz:2800,rw:.36,T:240,rpmT:3000,fd:3.9,drv:'f',CdA:.82},/* 1.5 турбо, 240 Н·м */
 rav4:{m:1600,a:1.09,b:1.6,h:.62,Iz:2800,rw:.36,T:243,rpmT:4000,fd:3.9,drv:'f',CdA:.8},/* 2.5, 243 Н·м */
 sportage:{m:1550,a:1.07,b:1.6,h:.61,Iz:2700,rw:.35,T:265,rpmT:2500,fd:3.9,drv:'f',CdA:.8},/* 1.6 турбо, 265 Н·м */
 audi:{m:1600,a:1.13,b:1.69,h:.52,Iz:2700,rw:.34,T:320,rpmT:3000,fd:3.4,drv:'f',CdA:.6},/* 2.0 TFSI, 320 Н·м */
 sprinter:{m:2500,a:1.6,b:2.68,h:.85,Iz:7000,rw:.36,T:360,rpmT:2000,fd:4.2,drv:'r',CdA:1.5}});/* 2.2 CDI, 360 Н·м, база 4,28 м */
function EVK(k){return !!(CPAR[k]&&CPAR[k].ev)}
/* завантаження: після cars.bin (Тесла) — more.bin; C3.all — усе, що мало завантажитися, готове (чекають автотести) */
C3.all=!C3.on;function c3More(){if(C3.mld)return;C3.mld=1;const v=window.__BUILD||'';fetch('models/cars/more.bin?v='+v).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(b=>{
 c3Parse(b);for(const c of CARS)c3Apply(c);c3Parked();C3.all=true}).catch(e=>{console.warn('cars3d more:',e);C3.all=true})}
window.__CARCOL=CARCOL;window.__MODELS=MODELS;/* для автотесту car_kinds */
