/* ===== спуск у метро пішки (26.12.2026, власник: «Сделай возможность спуститься в метро и там уже возле двери нажать кнопку войти в метро») =====
   Кожен підземний вхід (metroEntrance, 04-build.js) — справжні сходи: герой іде вниз 16 сходинками між поручнями, проходить крізь торцеву стіну в світлий перехід і біля скляних дверей вестибюля натискає «Войти» (E / кнопка Ⓜ). «Держпром» — як і був: двері вестибюля одразу, без спуску (власник 24.12).
   Локальні координати входу ті самі, що в inMetroHole: u — поперек, v — уздовж спуску (v=3 — верхній край, v=-3,25 — торцева стіна, v=-8,25 — двері).
   Прохожі й машини, як і раніше, не заходять у проріз: полігон «спуск в метро» лишається для всіх, крім героя (spBlk).
   Камера на сходах і в переході не заходить у стіни, сходи, стелю й землю: промінь від голови перевіряється по самому об'єму спуску (spCam). Перевіряє автотест metro_spusk. */
var SP={L:[],h:null},SPC=null;
const SPK={top:3,end:-3.25,door:-8.25,wS:1.58,wP:1.45,dep:3.5,run:6.2};
function spAdd(o){o.door={x:o.x+(-7.75)*o.s,z:o.z+(-7.75)*o.c};o.top={x:o.x+3.8*o.s,z:o.z+3.8*o.c};o.tops=[o.top];const f=o.fc;if(f&&f.pl){/* площа: нагорі — біля верхніх сходинок обох сходів (південні — з Бурсацького узвозу) і на заході за широкими сходинками */o.tops=f.st.map(q=>spW(o,q.up<0?q.u0-.9:q.u1+.9,(q.v0+q.v1)/2)).concat([spW(o,(f.u0+f.u1)/2,f.v1+.9)]);o.top=o.tops[1]}SP.L.push(o);window.__SPL=SP.L;return o}
function spW(h,u,v){return{x:h.x+u*h.c+v*h.s,z:h.z-u*h.s+v*h.c}}
/* площа «Історичного музею» (metroPlaza, 04-build.js): площа, обидві сходи, західні сходинки й прохід за прорізом у перехід (|u| < wP) */
function spPl(h){return!!(h&&h.fc&&h.fc.pl)}
function spPU(h,u,v,e,np){const f=h.fc;e=e||0;if(u>f.u0-e&&u<f.u1+e&&v>f.v0-e&&v<f.v1+e)return true;for(const q of f.st)if(u>q.u0-e&&u<q.u1+e&&v>q.v0-e&&v<q.v1+e)return true;return!np&&Math.abs(u)<(f.wP||SPK.wP)+e&&v>SPK.door-e&&v<=f.v0+.01}
function spPFloor(h,u,v){const f=h.fc,D0=-f.dep;if(v<f.v0)return spFloor(v);for(const q of f.st)if(u>q.u0&&u<q.u1&&v>q.v0&&v<q.v1&&q.yt!=null){const uT=q.up<0?q.u0:q.u1,k=Math.min(1,Math.max(0,1-Math.abs(u-uT)/Math.abs(q.u1-q.u0)));return D0+(q.yt-D0)*k}
 if(v>f.vw){const w=spW(h,u,f.v1),yE=TH(w.x,w.z)-h.y;return D0+(yE-D0)*Math.min(1,(v-f.vw)/(f.v1-f.vw))}return D0}
/* смуга парапету між сходами й площею */
function spPPar(h,u,v,r){for(const q of h.fc.st)if(u>q.u0-r&&u<q.u1+r&&v>q.sw[0]-r&&v<q.sw[1]+r)return q;return null}
/* вихід нагору: за верхньою сходинкою сходів або за західними сходинками */
/* простінки між прорізами (три двері на Бурсацькому) */function spPier(f,u,r){for(const pu of f.pier||[])if(Math.abs(u-pu)<(f.pw||.36)/2+r)return true;return false}
function spPExit(h,u,v,r){const f=h.fc;for(const q of f.st){if(v>q.v0+r&&v<q.v1-r&&(q.up<0?u<q.u0+r:u>q.u1-r))return true}return v>f.v1-r&&u>f.u0+r&&u<f.u1-r}
function spL(h,x,z){const dx=x-h.x,dz=z-h.z;return[dx*h.c-dz*h.s,dx*h.s+dz*h.c]}
/* висота підлоги спуску (від h.y): плавна похила по середині сходинок, унизу — підлога переходу */
function spFloor(v){if(v>=SPK.top)return 0;return Math.max(-SPK.dep,-(SPK.top-v)*SPK.dep/SPK.run-SPK.dep/32)}
/* площа перед входом (metroFC, 04-build.js — «Історичний музей»): u від сходів до західної стіни, v від торцевої стіни до північної */
function spFC(h,u,v,e){const f=h&&h.fc;return!!f&&u>SPK.wS-(e||0)&&u<f.u1+(e||0)&&v>f.v0-(e||0)&&v<f.v1+(e||0)}
/* підлога під героєм: на площі — її плитка, у проході зі сходів на площу — сходинки, далі — як на сходах */
function spFloorAt(h,u,v){if(spPl(h))return spPFloor(h,u,v);if(spFC(h,u,v)&&!(u<2.1&&v>h.fc.bal-.4))return u<2.1?spFloor(v):-h.fc.dep;return spFloor(v)}
/* поза об'ємом спуску (сходи, перехід, площа з її стінками) — для камери */
function spOut(h,u,v){if(spPl(h))return!spPU(h,u,v,.6)&&!(v<h.fc.v0&&v>h.fc.v0-.6&&Math.abs(u)<14);if(spFC(h,u,v,.6))return false;return v>3.3||Math.abs(u)>2.25||v<SPK.door-.4}
/* де зараз герой: на сходах (входимо лише згори), у переході (тільки якщо прийшов сходами) або нагорі */
function spUpd(){const x=P.position.x,z=P.position.z;if(inCar||(typeof MET!=='undefined'&&MET.on)||(typeof APT!=='undefined'&&APT.on)){SP.h=null;return null}
 if(SP.h&&spPl(SP.h)){const[u,v]=spL(SP.h,x,z);if(spPU(SP.h,u,v,.02))return SP.h;SP.h=null}
 if(SP.h){const[u,v]=spL(SP.h,x,z);if((Math.abs(u)<SPK.wS+.02&&v>SPK.door-.05&&v<SPK.top)||spFC(SP.h,u,v,.02))return SP.h;SP.h=null}
 for(const h of SP.L){if(Math.abs(x-h.x)>(spPl(h)?18:9)||Math.abs(z-h.z)>(spPl(h)?18:9))continue;const[u,v]=spL(h,x,z);if(spPl(h)){if(spPU(h,u,v,0,1)){SP.h=h;return h}continue}if(Math.abs(u)<SPK.wS&&v>SPK.end&&v<SPK.top){SP.h=h;return h}}return null}
/* герой під землею (глибше 1 м) — машини й прохожі нагорі його не штовхають і не збивають */
function spUnder(){const h=SP.h;return!!h&&P.position.y<h.y-1}
/* перешкоди для героя біля входу: усередині — тільки стіни спуску й переходу; згори — заходимо в проріз між парапетами */
function spBlk(x,z,r,base){for(const h of SP.L){if(Math.abs(x-h.x)>(spPl(h)?20:10)||Math.abs(z-h.z)>(spPl(h)?20:10))continue;const[u,v]=spL(h,x,z),au=Math.abs(u);
  if(spPl(h)){const f=h.fc;if(SP.h===h){/* усередині: вільно в площі, на сходах і в переході, крім парапетів; нагору — лише за верхньою сходинкою чи західними сходинками */if(spPExit(h,u,v,r)&&!spPU(h,u,v,-r)){/* вихід нагору: смуга над верхньою сходинкою (свій многокутник «спуск в метро» базова колізія вважає ямою) — вільна в ширину маршу; далі вулиця */for(const q of f.st)if(v>q.v0+r&&v<q.v1-r&&(q.up<0?u>q.u0-r-.5&&u<q.u0+r:u<q.u1+r+.5&&u>q.u1-r))return false;if(v>f.v1-r&&v<f.v1+r+.5&&u>f.u0+r&&u<f.u1-r)return false;return base(x,z,r)}if(spPPar(h,u,v,r))return true;const wP=f.wP||SPK.wP;if(v<f.v0+r&&v>f.v0-.5-r)return au>wP-r||spPier(f,u,r);/* проріз у стіні; простінки між трьома дверима */if(v<=f.v0-.5-r)return au>wP-r||v<SPK.door+r;return!spPU(h,u,v,-r)}
   /* нагорі: у площу ступаємо лише з верхньої сходинки чи з заходу */if(!spPU(h,u,v,r+.6,1)&&!(v>f.v0-.8&&v<f.v1+r+.6&&u>f.u0-r-.6&&u<f.u1+r+.6))continue;if(spPU(h,u,v,r,1)&&spPExit(h,u,v,r))return false;/* біля верхньої сходинки (у межах радіуса героя) — вхід вільний; раніше смуга u1..u1+r тримала героя на краю (бігом із Бурсацького застрягав) */if(spPU(h,u,v,r,1))return true;return base(x,z,r)}if(!(au<1.92+r&&v<2.9+r&&v>SPK.door-r-.5)&&!spFC(h,u,v,r+.6))continue;
  const[u0,v0]=spL(h,P.position.x,P.position.z);const mouth=SP.h===h||(Math.abs(u0)<SPK.wS&&v0>=2.85&&v0<3.6);if(!mouth)continue;/* свій спуск важливіший за сусідній */
  if(h.fc&&SP.h===h&&u>SPK.wS-r&&v>SPK.end&&v<h.fc.v1+r+.6){const f=h.fc;if(u<2.1+r&&v>f.bal-r)return true;/* балюстрада */return u>f.u1-r||v>f.v1-r||v<f.v0+r}/* площа: її стінки */
  if(v>=2.9)return au>SPK.wS-r?base(x,z,r):false;
  if(v>SPK.end)return au>SPK.wS-r;
  return au>SPK.wP-r||v<SPK.door+r}
 return base(x,z,r)}
/* кнопка біля дверей: зона метро з q.sp «стоїть» біля дверей, лише коли герой спустився в перехід цього входу */
const SPFAR={x:1e9,z:1e9};function spZ(q){if(q.apt){/* у квартирі напис і дія — лише в тій самій кімнаті й поруч (owl 30.12: «Холодильник» висів і в прихожій); автотест kvartira.mjs kv_labels */if(!APT.on||typeof kvZone!=='function')return q;const K=APT.K||1,hx=(P.position.x-APT.AX)/K,hz=(P.position.z-APT.AZ)/K,qx=(q.x-APT.AX)/K,qz=(q.z-APT.AZ)/K;return kvZone(hx,hz)===kvZone(qx,qz)&&Math.hypot(hx-qx,hz-qz)<1.6?q:SPFAR}if(!q.sp)return q;const h=q.sp;if(SP.h!==h)return SPFAR;const[u,v]=spL(h,P.position.x,P.position.z);return v<-6.2?h.door:SPFAR}
/* нагорі біля прорізу — підказка, що двері внизу */
function spHint(){if(SP.h)return'';for(const h of SP.L){if(h.tops.some(t=>Math.hypot(P.position.x-t.x,P.position.z-t.z)<3.2))return'<b>Метро «'+esc(h.n||'')+'»</b><br>Спуститесь по лестнице к дверям'}return''}
/* збережена позиція на сходах, у переході чи біля дверей (вихід із гри в метро) — повертаємо нагору до прорізу, інакше герой з'явився б «у дірці» на рівні тротуару */
function spFix(){SP.h=null;const x=P.position.x,z=P.position.z;for(const h of SP.L){const[u,v]=spL(h,x,z);if(spPl(h)?spPU(h,u,v,.6):((Math.abs(u)<2.3&&v>SPK.door-.6&&v<3.2)||spFC(h,u,v,.6))){P.position.set(h.top.x,0,h.top.z);return true}}return false}
/* чи вільна точка для камери (світові координати) */
function spFree(h,x,y,z){const[u,v]=spL(h,x,z),au=Math.abs(u),yl=y-h.y;
 if(spPl(h)){const f=h.fc,wP=f.wP||1.45;if(v<f.v0-.42){if(v<SPK.door-.4||au>wP+.05)return y>TH(x,z)+.45;return(au<wP-.15&&v>SPK.door+.15&&yl>-3.3&&yl<-1.25)||(yl>-.5&&y>TH(x,z)+.45)}
  if(v<f.v0+.02&&v>f.v0-.42&&u>-11.62&&u<13.82){if(au<wP-.05&&!spPier(f,u,.05)&&yl>-3.3&&yl<-1.2)return true;return yl>(h.g&&h.g.userData.burs?h.g.userData.burs.wall:2)+.2}
  const q=spPPar(h,u,v,.1);if(q){const k=Math.min(1,Math.max(0,1-Math.abs(u-(q.up<0?q.u0:q.u1))/Math.abs(q.u1-q.u0)));return yl>-f.dep+1+(q.yt-(-f.dep))*k+.15}
  if(spPU(h,u,v))return yl>spPFloor(h,u,v)+.3;
  if(u>f.u0-.45&&u<f.u1+.45&&v>f.v0&&v<f.v1+.45)return y>TH(x,z)+.75;return y>TH(x,z)+.45}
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
function spMask(){const h=SPC;let m=null;if(h){P.traverse(o=>{if(o.isMesh&&o.renderOrder!==-2)o.renderOrder=-2});const[u,v]=spL(h,cam.position.x,cam.position.z);if(spPl(h)?(spPU(h,u,v,.6)&&cam.position.y<TH(cam.position.x,cam.position.z)+.6):(((Math.abs(u)<2.3&&v<3.3&&v>SPK.door-.6)||spFC(h,u,v,.6))&&cam.position.y<TH(cam.position.x,cam.position.z)+.05))m=spMaskOf(h)}
 if(SPM&&SPM!==m)for(const q of SPM)q.visible=true;if(m)for(const q of m)q.visible=false;SPM=m}
