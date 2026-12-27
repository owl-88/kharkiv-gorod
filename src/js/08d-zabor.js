/* ===== герой і низькі огорожі (23.12.2026, власник: «дай возможность персонажу перепрыгивать через невысокие заборы, а то забор по щиколотку, а перепрыгнуть нет возможности») =====
   Висота огорожі рахується від ніг героя до її верху в цьому місці (рельєф + плитка тротуару + висота з OSM, o.fh з 02-roads.js).
   до 0,4 м  — переступає на ходу (сам робить невеликий підскок);
   до 0,6 м  — перестрибує звичайним стрибком (Пробел / кнопка стрибка), якщо в цю мить ноги вже вище верху;
   до 1,3 м  — Пробел / кнопка стрибка поруч з огорожею: перелазить (звичайний паркан 1,2 м, відбійник 0,75 м, низька стінка);
   вище 1,3 м (стіни 2 м, сітка стадіону 3 м) — перешкода. Лише за висотою, не за видом: живопліт до 1,3 м теж перелазимо (owl 26.12 «Забор не могу перепрыгнуть», сквер біля Сергіївського майдану).
   Прохожі й машини огорожі не перелазять. */
const ZB={step:.4,hop:.6,climb:1.3,reach:1.1};
function fenTop(o,x,z){const a=o.p[0],b=o.p[o.p.length-1];const[,px,pz]=segD(x,z,a[0],a[1],b[0],b[1]);return TH(px,pz)+(o.fh!=null?o.fh:o.h||1)+walkH(px,pz)}
function heroFoot(u){return u.by!=null?u.by:P.position.y}
function heroFenSkip(o,x,z){const u=P.userData,now=performance.now();if(u.vault)return true;if(u.fenGo&&u.fenGo.o===o&&now<u.fenGo.t)return true;
 const rel=fenTop(o,x,z)-heroFoot(u);
 if(rel<=ZB.step){/* на ходу: якщо йдемо на огорожу (а не вздовж неї) — невеликий підскок, щоб ноги пройшли над нею */if(rel>.12&&!((u.jy||0)>0)&&!u.crouch&&u.hd!=null){const a=o.p[0],b=o.p[o.p.length-1];const[,px,pz]=segD(P.position.x,P.position.z,a[0],a[1],b[0],b[1]);const dx=px-P.position.x,dz=pz-P.position.z,d=Math.hypot(dx,dz)||1;if((dx*Math.sin(u.hd)+dz*Math.cos(u.hd))/d>.35){u.jv=Math.sqrt(2*JMP.g*(rel+.12));u.jy=1e-4;u.air=0;p3Act(P,'jumpS',9)}}u.fenGo={o,t:now+700};return true}
 if(rel<=ZB.hop&&o.fen!=='x'&&(u.jy||0)>=rel-.08){u.fenGo={o,t:now+700};return true}
 if(rel<=ZB.climb&&!u.fenHint&&running){u.fenHint=1;try{sub(TOUCHDEV?'Кнопка прыжка у забора — перелезть':'Пробел у забора — перелезть')}catch(e){}}
 return false}
/* рух героя пішки: як blocked, але низькі огорожі за правилами вище */
function heroBlk(x,z,r){return blocked(x,z,r,heroFenSkip)}
function fenCross(ax,az,bx,bz,cx,cz,dx,dz){const r1=bx-ax,r2=bz-az,s1=dx-cx,s2=dz-cz,den=r1*s2-r2*s1;if(Math.abs(den)<1e-9)return null;const t=((cx-ax)*s2-(cz-az)*s1)/den,u=((cx-ax)*r2-(cz-az)*r1)/den;return t>=0&&t<=1&&u>=0&&u<=1?t:null}
/* Пробел / кнопка стрибка поруч з огорожею: шукаємо огорожу попереду в межах ZB.reach і вільне місце за нею */
function heroVault(){const u=P.userData;if(u.vault||u.sit||u.knock>0||inCar)return false;const a=u.v>.05&&u.hd!=null?u.hd:P.rotation.y,fx=Math.sin(a),fz=Math.cos(a),x=P.position.x,z=P.position.z;
 const ex=x+fx*ZB.reach,ez=z+fz*ZB.reach;let best=null;const seen=new Set();
 for(const[qx,qz]of[[x,z],[ex,ez]]){const c=GRID.get(gk(Math.floor(qx/CS),Math.floor(qz/CS)));if(!c)continue;for(const o of c){if(!o.fen||o.dead||seen.has(o))continue;seen.add(o);const p0=o.p[0],p1=o.p[o.p.length-1];const t=fenCross(x,z,ex,ez,p0[0],p0[1],p1[0],p1[1]);if(t!=null&&(!best||t<best.t))best={o,t}}}
 if(!best)return false;const o=best.o,cx=x+fx*ZB.reach*best.t,cz=z+fz*ZB.reach*best.t,top=fenTop(o,cx,cz),y0=heroFoot(u),rel=top-y0;
 if(rel<=.12||rel>ZB.climb)return false;
 let land=null;for(const d of[.5,.65,.85,1.05,1.3,1.6]){const lx=cx+fx*d,lz=cz+fz*d;if(blocked(lx,lz,.35,q=>q===o))continue;const ly=surfBase(lx,lz);if(Math.abs(ly-y0)>1.2)continue;land={x:lx,z:lz,y:ly};break}
 if(!land){if(running)try{sub('Тут не перелезть')}catch(e){}return false}
 const d0=Math.hypot(cx-x,cz-z),d1=Math.hypot(land.x-cx,land.z-cz),hop=rel<=ZB.hop;
 u.crouch=false;u.jv=0;u.jy=1e-4;u.air=0;u.vault={o,x0:x,z0:z,x1:land.x,z1:land.z,t:0,d:hop?.5:.45+.35*rel,tc:d0/(d0+d1||1),Y:top+(hop?.12:.08),y0,y1:land.y,a,y:y0};
 p3Act(P,'jumpS',9);return true}
function heroVaultTick(u,dt){const V=u.vault;V.t+=dt;const k=Math.min(1,V.t/V.d),s=k*k*(3-2*k);P.position.x=V.x0+(V.x1-V.x0)*s;P.position.z=V.z0+(V.z1-V.z0)*s;
 let da=V.a-P.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));P.rotation.y+=da*Math.min(1,dt*12);
 V.y=s<V.tc?V.y0+(V.Y-V.y0)*(1-Math.pow(1-s/V.tc,2)):V.Y+(V.y1-V.Y)*Math.pow((s-V.tc)/(1-V.tc||1),2);
 if(k>.25&&u.act3&&u.act3.c==='jumpS')u.act3={c:'jumpL',t:0,d:9};
 if(k>=1){u.vault=null;u.jy=0;u.jv=0;u.fenGo={o:V.o,t:performance.now()+500};u.act3={c:'jumpE',t:0,d:.45,rate:1.5};u.v=Math.min(u.v||0,1.2);try{stepSnd(SND&&WINTER,true)}catch(e){}}
 return 0}
window.__zb={ZB,fenTop,heroVault,heroBlk,run:(src,a)=>eval('('+src+')')(a)/* тести: функція виконується всередині скрипта гри */};
