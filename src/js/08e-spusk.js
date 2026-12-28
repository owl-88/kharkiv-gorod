/* ===== спуск у метро пішки (26.12.2026, власник: «Сделай возможность спуститься в метро и там уже возле двери нажать кнопку войти в метро») =====
   Кожен підземний вхід (metroEntrance, 04-build.js) — справжні сходи: герой іде вниз 16 сходинками між поручнями, проходить крізь торцеву стіну в світлий перехід і біля скляних дверей вестибюля натискає «Войти» (E / кнопка Ⓜ). «Держпром» — як і був: двері вестибюля одразу, без спуску (власник 24.12).
   Локальні координати входу ті самі, що в inMetroHole: u — поперек, v — уздовж спуску (v=3 — верхній край, v=-3,25 — торцева стіна, v=-8,25 — двері).
   Прохожі й машини, як і раніше, не заходять у проріз: полігон «спуск в метро» лишається для всіх, крім героя (spBlk).
   Камера на сходах і в переході не заходить у стіни, сходи, стелю й землю: промінь від голови перевіряється по самому об'єму спуску (spCam). Перевіряє автотест metro_spusk. */
var SP={L:[],h:null},SPC=null;
const SPK={top:3,end:-3.25,door:-8.25,wS:1.58,wP:1.45,dep:3.5,run:6.2};
function spAdd(o){o.door={x:o.x+(-7.75)*o.s,z:o.z+(-7.75)*o.c};o.top={x:o.x+3.8*o.s,z:o.z+3.8*o.c};SP.L.push(o);window.__SPL=SP.L;return o}
function spL(h,x,z){const dx=x-h.x,dz=z-h.z;return[dx*h.c-dz*h.s,dx*h.s+dz*h.c]}
/* висота підлоги спуску (від h.y): плавна похила по середині сходинок, унизу — підлога переходу */
function spFloor(v){if(v>=SPK.top)return 0;return Math.max(-SPK.dep,-(SPK.top-v)*SPK.dep/SPK.run-SPK.dep/32)}
/* площа перед входом (metroFC, 04-build.js — «Історичний музей»): u від сходів до західної стіни, v від торцевої стіни до північної */
function spFC(h,u,v,e){const f=h&&h.fc;return!!f&&u>SPK.wS-(e||0)&&u<f.u1+(e||0)&&v>f.v0-(e||0)&&v<f.v1+(e||0)}
/* підлога під героєм: на площі — її плитка, у проході зі сходів на площу — сходинки, далі — як на сходах */
function spFloorAt(h,u,v){if(spFC(h,u,v)&&!(u<2.1&&v>h.fc.bal-.4))return u<2.1?spFloor(v):-h.fc.dep;return spFloor(v)}
/* поза об'ємом спуску (сходи, перехід, площа з її стінками) — для камери */
function spOut(h,u,v){if(spFC(h,u,v,.6))return false;return v>3.3||Math.abs(u)>2.25||v<SPK.door-.4}
/* де зараз герой: на сходах (входимо лише згори), у переході (тільки якщо прийшов сходами) або нагорі */
function spUpd(){const x=P.position.x,z=P.position.z;if(inCar||(typeof MET!=='undefined'&&MET.on)||(typeof APT!=='undefined'&&APT.on)){SP.h=null;return null}
 if(SP.h){const[u,v]=spL(SP.h,x,z);if((Math.abs(u)<SPK.wS+.02&&v>SPK.door-.05&&v<SPK.top)||spFC(SP.h,u,v,.02))return SP.h;SP.h=null}
 for(const h of SP.L){if(Math.abs(x-h.x)>9||Math.abs(z-h.z)>9)continue;const[u,v]=spL(h,x,z);if(Math.abs(u)<SPK.wS&&v>SPK.end&&v<SPK.top){SP.h=h;return h}}return null}
/* герой під землею (глибше 1 м) — машини й прохожі нагорі його не штовхають і не збивають */
function spUnder(){const h=SP.h;return!!h&&P.position.y<h.y-1}
/* перешкоди для героя біля входу: усередині — тільки стіни спуску й переходу; згори — заходимо в проріз між парапетами */
function spBlk(x,z,r,base){for(const h of SP.L){if(Math.abs(x-h.x)>10||Math.abs(z-h.z)>10)continue;const[u,v]=spL(h,x,z),au=Math.abs(u);if(!(au<1.92+r&&v<2.9+r&&v>SPK.door-r-.5)&&!spFC(h,u,v,r+.6))continue;
  const[u0,v0]=spL(h,P.position.x,P.position.z);const mouth=SP.h===h||(Math.abs(u0)<SPK.wS&&v0>=2.85&&v0<3.6);if(!mouth)continue;/* свій спуск важливіший за сусідній */
  if(h.fc&&SP.h===h&&u>SPK.wS-r&&v>SPK.end&&v<h.fc.v1+r+.6){const f=h.fc;if(u<2.1+r&&v>f.bal-r)return true;/* балюстрада */return u>f.u1-r||v>f.v1-r||v<f.v0+r}/* площа: її стінки */
  if(v>=2.9)return au>SPK.wS-r?base(x,z,r):false;
  if(v>SPK.end)return au>SPK.wS-r;
  return au>SPK.wP-r||v<SPK.door+r}
 return base(x,z,r)}
/* кнопка біля дверей: зона метро з q.sp «стоїть» біля дверей, лише коли герой спустився в перехід цього входу */
const SPFAR={x:1e9,z:1e9};function spZ(q){if(!q.sp)return q;const h=q.sp;if(SP.h!==h)return SPFAR;const[u,v]=spL(h,P.position.x,P.position.z);return v<-6.2?h.door:SPFAR}
/* нагорі біля прорізу — підказка, що двері внизу */
function spHint(){if(SP.h)return'';for(const h of SP.L){if(Math.hypot(P.position.x-h.top.x,P.position.z-h.top.z)<3.2)return'<b>Метро «'+esc(h.n||'')+'»</b><br>Спуститесь по лестнице к дверям'}return''}
/* збережена позиція на сходах, у переході чи біля дверей (вихід із гри в метро) — повертаємо нагору до прорізу, інакше герой з'явився б «у дірці» на рівні тротуару */
function spFix(){SP.h=null;const x=P.position.x,z=P.position.z;for(const h of SP.L){const[u,v]=spL(h,x,z);if((Math.abs(u)<2.3&&v>SPK.door-.6&&v<3.2)||spFC(h,u,v,.6)){P.position.set(h.top.x,0,h.top.z);return true}}return false}
/* чи вільна точка для камери (світові координати) */
function spFree(h,x,y,z){const[u,v]=spL(h,x,z),au=Math.abs(u),yl=y-h.y;
 if(h.fc&&u>SPK.wS-.05&&v>-3.2&&v<h.fc.v1+.6){const f=h.fc;if(spFC(h,u,v)){if(u<2.15)return v>f.bal-.15?yl>Math.min(1,spFloor(v)+1)+.15:yl>spFloor(v)+.3;return yl>-f.dep+.3}if(u<f.u1+.6&&v>f.v0-.5&&v<f.v1+.6)return yl>TH(x,z)-h.y+1.2}
 if(v>3.3||au>2.25||v<SPK.door-.4)return y>TH(x,z)+.45;
 if(v>=-3.2){if(au<1.4){if(v>3)return y>TH(x,z)+.45;if(v>2.75&&y<TH(x,z)+.35)return false;/* верхній підступенок до рівня тротуару (на схилі) */if(v<-3&&yl>-1.15&&yl<-.85)return false;/* світильник над проходом */return yl>spFloor(v)+.3}
  return yl>1.35&&y>TH(x,z)+.45}
 if(v>-3.75)return(au<1.3&&yl>-3.3&&yl<-1.3)||(yl>2.95&&y>TH(x,z)+.45);
 return(au<1.3&&v>SPK.door+.15&&yl>-3.3&&yl<-1.25)||(yl>-.5&&y>TH(x,z)+.45)}
/* камера за спиною на сходах і в переході: відрізок голова→камера крок за кроком по вільному об'єму; за межами спуску — як звичайно (camHit / camMeshHit по полігонах і деталях) */
function spCam(tq,yaw,pitch,dist){const h=SP.h,hx=tq.x,hy=tq.y+1.7,hz=tq.z,cp=Math.cos(pitch),sp=Math.sin(pitch),dx=Math.sin(yaw)*cp,dy=sp,dz=Math.cos(yaw)*cp;
 let t=0,o=null;const st=.08;for(let s=st;s<=dist+1e-6;s+=st){const x=hx+dx*s,y=hy+dy*s,z=hz+dz*s;if(!spFree(h,x,y,z))break;t=s;if(!o){const[u,v]=spL(h,x,z);if(spOut(h,u,v))o=s}}
 if(t<dist-1e-6)t=Math.max(0,t-.18);
 if(o!=null&&o<t){const ax=hx+dx*o,ay=hy+dy*o,az=hz+dz*o,bx=hx+dx*t,by=hy+dy*t,bz=hz+dz*t;let k=1;try{k=Math.min(camHit(ax,ay,az,bx,by,bz),camMeshHit(ax,ay,az,bx,by,bz))}catch(e){}if(k<1)t=o+(t-o)*Math.max(0,k-.06)}
 t=Math.max(.12,t);spCam.d=t;return[hx+dx*t,hy+dy*t,hz+dz*t]}
/* камера в переході під землею (під стелею) — сніг і дощ не показуємо */
function spCamIn(){const h=SPC;if(!h)return false;const[u,v]=spL(h,cam.position.x,cam.position.z);return v<-3.2&&cam.position.y<h.y-1}
/* «вікно» в землі (невидима маска прорізу, 04-build.js) пише глибину на рівні тротуару, тож:
   - згори все, що в прорізі й малюється після маски, ховалося — герой на сходах зникав; герой тепер малюється разом зі сходами (renderOrder −2), до маски;
   - знизу маска закривала отвір над сходами — замість неба й будинків було чорне; коли камера нижче тротуару в своєму спуску, маску цього входу не малюємо (земля й плитка знизу не видні — односторонні) */
let SPM=null;function spMaskOf(h){if(h.mask===undefined){h.mask=[];if(h.g)for(const c of h.g.children)if(c.isMesh&&c.material&&c.material.colorWrite===false)h.mask.push(c)}return h.mask}
function spMask(){const h=SPC;let m=null;if(h){P.traverse(o=>{if(o.isMesh&&o.renderOrder!==-2)o.renderOrder=-2});const[u,v]=spL(h,cam.position.x,cam.position.z);if(((Math.abs(u)<2.3&&v<3.3&&v>SPK.door-.6)||spFC(h,u,v,.6))&&cam.position.y<TH(cam.position.x,cam.position.z)+.05)m=spMaskOf(h)}
 if(SPM&&SPM!==m)for(const q of SPM)q.visible=true;if(m)for(const q of m)q.visible=false;SPM=m}
