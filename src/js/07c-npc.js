// ================= ЛОГІКА Й ФІЗИКА РУХУ НПС І МАШИН (користувач 18–19.12) =================
/* Прохожі: маршрут до мети шукається по графу доріжок (A*), а не «на кожній розвилці туди, що ближче» — раніше люди, які не могли
   дійти до мети, ходили туди-сюди біля неї й збивались у великі натовпи й ланцюжки. Дійшовши, людина або заходить усередину (кав'ярня,
   магазин, під'їзд, метро) і зникає на якийсь час, або йде далі. Дорогу переходять, коли світлофор для машин червоний і жодна машина
   не наближається; на переході поспішають, перед машиною, що летить, — біжать. Збита людина відлітає від удару, падає й встає.
   Машини міста: кузов їде за точкою на смузі з передбаченням (pure pursuit) з обмеженням кута керма й бічного прискорення —
   плавно входить у поворот замість стрибка на нову смугу; на гальмуванні кузов «клює», у повороті нахиляється. Після удару машина
   відлітає й крутиться за імпульсом, потім водій зупиняється, сигналить і повертається в смугу. */
const PN={A:null,grid:null,xs:new Map()};window.__pn=PN;PN.dbg=()=>({route:pnRoute,near:pnNear,goal:pnGoal,build:pnBuild,ct:pnFootCt});
function pnBuild(){if(PN.A||!PATHG)return PN.A;const A=new Map(),grid=new Map(),G=PATHG;
 G.list.forEach(w=>{if(!w.r||w.p.length<2)return;for(let i=0;i<w.p.length;i++){const id=w.r[i];let n=A.get(id);if(!n){n={x:w.p[i][0],z:w.p[i][1],e:[]};A.set(id,n);const k=gk(Math.floor(n.x/20),Math.floor(n.z/20));let c=grid.get(k);if(!c)grid.set(k,c=[]);c.push(id)}
  for(const j of[i-1,i+1]){if(j<0||j>=w.p.length)continue;const a=w.p[i],b=w.p[j];let L=Math.hypot(b[0]-a[0],b[1]-a[1]);/* перехід через проїжджу частину «дорожчий» — маршрут без зайвих переходів */if(RP&&roadDist((a[0]+b[0])/2,(a[1]+b[1])/2)<-.8)L=L*1.6+6;n.e.push([w.r[j],L])}}});
 /* зв'язні частини мережі: мету шукаємо лише там, куди можна дійти */const comp=new Map();let ci=0;for(const id of A.keys()){if(comp.has(id))continue;const Q=[id];comp.set(id,ci);while(Q.length){const c=Q.pop();for(const[m]of A.get(c).e)if(!comp.has(m)){comp.set(m,ci);Q.push(m)}}ci++}PN.comp=comp;{const n=new Array(ci).fill(0);for(const v of comp.values())n[v]++;PN.csz=n}
 PN.A=A;PN.grid=grid;return A}
function pnNear(x,z,R){const A=pnBuild();if(!A)return null;let best=null,bd=R*R;const r=Math.ceil(R/20),i0=Math.floor(x/20),j0=Math.floor(z/20);
 for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const c=PN.grid.get(gk(i0+i,j0+j));if(!c)continue;for(const id of c){const n=A.get(id),d=(n.x-x)**2+(n.z-z)**2;if(d<bd){bd=d;best=id}}}return best}
/* A* по вузлах доріжок; обмеження кількості кроків — щоб один пошук не гальмував кадр */
function pnRoute(from,to){const A=pnBuild();if(!A||from==null||to==null)return null;if(from===to)return[from];const T=A.get(to);if(!T)return null;
 const g=new Map([[from,0]]),par=new Map(),H=[],h=id=>{const n=A.get(id);return Math.hypot(n.x-T.x,n.z-T.z)};
 const push=(id,f)=>{H.push([f,id]);let i=H.length-1;while(i>0){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}};
 const pop=()=>{const top=H[0],last=H.pop();if(H.length){H[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<H.length&&H[l][0]<H[m][0])m=l;if(r<H.length&&H[r][0]<H[m][0])m=r;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return top};
 push(from,h(from));let k=0;const closed=new Set();
 while(H.length&&k++<9000){const[,id]=pop();if(id===to){const out=[to];let c=to;while(par.has(c)){c=par.get(c);out.push(c)}return out.reverse()}if(closed.has(id))continue;closed.add(id);
  const n=A.get(id),gi=g.get(id);for(const[nb,L]of n.e){const ng=gi+L;if(ng<(g.has(nb)?g.get(nb):1e18)){g.set(nb,ng);par.set(nb,id);push(nb,ng+h(nb))}}}
 return null}
/* нова мета: заклад, під'їзд або метро за 40–350 м, до якого справді є шлях доріжками */
function pnGoal(p,cur){const x=p.g.position.x,z=p.g.position.z;let C=[];const Cb=[];
 if(ALERT.on){let b=null,bd=1e9;for(const q of Z)if(q.metro){const d=Math.hypot(q.x-x,q.z-z);if(d<bd){bd=d;b=q}}if(b&&bd<700)C=[b]}
 if(!C.length){/* до одного закладу йде не більше трьох людей одночасно, інакше всі, хто поруч, вишиковуються в колону до нього (користувач 19.12: «перебор по количеству нпс в одном месте») */const gc=pnGoalCount(),hx=Math.sin(p.g.rotation.y),hz=Math.cos(p.g.rotation.y);for(const q of Z){if(q.x==null||(gc.get(q)||0)>=3||q.met||q.apt||q.a==='lift')continue;const d=Math.hypot(q.x-x,q.z-z);if(d>40&&d<350){/* нова мета — переважно попереду чи збоку: інакше, дійшовши до дверей, людина одразу йшла назад тим самим тротуаром (26.12, ped_logic: «туди-сюди») */if(((q.x-x)*hx+(q.z-z)*hz)/d>-.3)C.push(q);else Cb.push(q)}}if(!C.length){C=Cb;Cb.length=0}
  /* зрідка — просто прогулянка до випадкової точки мережі (owl 26.12 «у них нету логики движений»: досі так ішла половина людей; тепер майже кожен іде кудись — додому, в під'їзд, у крамницю, кав'ярню, метро; і так розходяться в різні боки, бо закладів багато) */if(!C.length||Math.random()<.12){const g=pnWander(x,z,cur);if(g)return g}}
 pnBuild();const cc=PN.comp.get(cur);for(let pass=0;pass<2;pass++){if(pass){if(!Cb.length)break;C=Cb.slice();Cb.length=0}/* спершу заклади попереду, потім — решта */for(let t=0;t<6&&C.length;t++){const qi=Math.floor(Math.random()*C.length),q=C[qi];const to=q.pn!==undefined?q.pn:(q.pn=pnNear(q.x,q.z,30));if(to==null||PN.comp.get(to)!==cc){C.splice(qi,1);t--;continue}const rt=pnRoute(cur,to);if(!rt||rt.length<2)continue;const n=PN.A.get(to);
  {const gc=pnGoalCount();gc.set(q,(gc.get(q)||0)+1)}/* одразу враховуємо, щоб сусіди не обрали той самий заклад */return{x:n.x,z:n.z,q,metro:q.metro?1:0,rt,rk:0,t:0}}}
 return null}
/* вибір на розвилці: наступний вузол маршруту; якщо маршруту нема — інколи навмання (люди гуляють) */
function pnChoose(p,f){const w=PATHG.list[p.w],cur=w.r[p.i+p.d];
 if((!p.goal||!p.goal.rt||(ALERT.on&&!p.goal.metro)||(p.goal.t||0)>240)&&!(p.gcool>performance.now())){p.goal=pnGoal(p,cur);if(!p.goal)p.gcool=performance.now()+2e4/* не шукати знову одразу */}
 const G=p.goal;if(G&&G.rt){let k=G.rt.indexOf(cur,G.rk);if(k<0){/* зійшов з маршруту (обходив когось) — перебудувати */const rt=pnRoute(cur,G.rt[G.rt.length-1]);if(rt){G.rt=rt;k=0}else{p.goal=null;k=-1}}
  if(k>=0){G.rk=k;const nx=G.rt[k+1];if(nx!=null){const o=f.find(o=>PATHG.list[o[0]].r[o[1]+o[2]]===nx);if(o)return o;/* мета позаду (щойно обрав або маршрут перебудувався): розвертається тут, на вузлі, а не йде далі навпростець до тупика й назад (26.12, owl «у них нету логики движений»: люди з метою доходили до кінця доріжки й поверталися) */if(w.r[p.i]===nx)return[p.w,p.i+p.d,-p.d]}}}
 /* без мети: не розвертатися без потреби, обирати продовження приблизно прямо */
 if(f.length>1){const a=w.p[p.i],b=w.p[p.i+p.d];const ux=b[0]-a[0],uz=b[1]-a[1],ul=Math.hypot(ux,uz)||1;let best=null,bs=-9;for(const o of f){const ww=PATHG.list[o[0]],q0=ww.p[o[1]],q1=ww.p[o[1]+o[2]];if(!q1)continue;const vx=q1[0]-q0[0],vz=q1[1]-q0[1],vl=Math.hypot(vx,vz)||1;const s=(ux*vx+uz*vz)/(ul*vl)+Math.random()*1.2;if(s>bs){bs=s;best=o}}if(best)return best}
 return f[Math.floor(Math.random()*f.length)]}
/* прийшов до мети: заходить усередину (зникає на 15–75 с) або коротко зупиняється й іде далі */
function pnArrive(p){const q=p.goal&&p.goal.q;p.goal=null;if(q&&(q.metro||q.door||q.acts||q.a)&&Math.random()<(q.door||q.metro?.9:.65)&&!p.cop)/* до свого під'їзду чи метро — майже завжди заходить */{p.inb=15+Math.random()*60;p.g.visible=false;return true}
 if(Math.random()<.45){p.wait=1+Math.random()*3;return true}return false}
/* ---------- перехід дороги ---------- */
function pnSegRoad(p){const k=p.w*65536+p.i*2+(p.d>0?1:0);let v=PN.xs.get(k);if(v===undefined){const w=PATHG.list[p.w],a=w.p[p.i],b=w.p[p.i+p.d];v=!!(a&&b&&RP&&(roadDist((a[0]+b[0])/2,(a[1]+b[1])/2)<-.8||roadDist(a[0]+(b[0]-a[0])*.3,a[1]+(b[1]-a[1])*.3)<-.8||roadDist(a[0]+(b[0]-a[0])*.7,a[1]+(b[1]-a[1])*.7)<-.8));PN.xs.set(k,v)}return v}
function pnCanCross(p,a,b){const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,cx=b[0]-a[0],cz=b[1]-a[1],cl=Math.hypot(cx,cz)||1;let sig=false;
 for(const s of SGN){if(Math.abs(s.x-mx)>22||Math.abs(s.z-mz)>22)continue;if(Math.abs((cx*s.dx+cz*s.dz)/cl)>.55)continue;/* світлофор вулиці, яку перетинаємо */sig=true;if((s.st||'G')!=='R')return[false,true]}
 const chk=(o,sp)=>{if(sp<1.2)return false;const th=o.rotation.y,fx=Math.sin(th),fz=Math.cos(th),dx=mx-o.position.x,dz=mz-o.position.z,al=dx*fx+dz*fz,lt=Math.abs(dx*fz-dz*fx);return al>-2&&al<sp*4.5+7&&lt<cl/2+3};
 for(const c of CARS){if(!c.g.visible)continue;if(Math.abs(c.g.position.x-mx)>80||Math.abs(c.g.position.z-mz)>80)continue;if(chk(c.g,Math.abs(c.vx!=null&&c===inCar?c.vx:c.sp||0)))return[false,sig]}
 for(const c of TRAMS)if(chk(c.g,c.sp||0))return[false,sig];return[true,sig]}
/* ---------- збиття: людина відлітає від удару ---------- */
function pedHit(p,c,sp,fx,fz){if(p.down>0||p.inb>0)return;const dx=p.g.position.x-c.g.position.x,dz=p.g.position.z-c.g.position.z;const lat=dx*fz-dz*fx,side=lat>0?1:-1;
 if(sp<3.5){/* легкий поштовх: людина відступає вбік, не падає */p.off=(p.off||0)+side*.6;p.wait=.8;p.panic=4;if(p.g.userData)p3Act(p.g,'hitC',1.5);return}
 p.down=4+Math.random()*3;p.fly={vx:fx*sp*.55-fz*side*sp*.15,vz:fz*sp*.55+fx*side*sp*.15,vy:Math.min(6.5,1+sp*.22),y:0,rx:0};p.xing=p.xw=0;p.goal=null;CAMSH=Math.max(CAMSH,c===inCar?.25:.08);
 if(c===inCar){addWanted(1)}else if(c.drv){c.stun=Math.max(c.stun||0,4);setTimeout(()=>{try{say(c.g,'Гей, обережно!',0)}catch(e){}},700)}}
function pnDown(p,dt){const f=p.fly,g=p.g;p.down-=dt;/* лежить нерухомо: без цього 3D-тіло лишалось у кроці й «повзло» по тротуару */animWalk(g,0,dt);p.ex=p.ez=0;p.dg=null;
 if(f){const nx=g.position.x+f.vx*dt,nz=g.position.z+f.vz*dt;if(!blocked(nx,nz,.25)){g.position.x=nx;g.position.z=nz}else{f.vx*=-.25;f.vz*=-.25}
  f.vy-=G9*dt;f.y=Math.max(0,f.y+f.vy*dt);const air=f.y>0.01;if(!air){f.vy=Math.max(0,-f.vy*.25);if(f.vy<.6)f.vy=0;const k=Math.max(0,1-dt*(f.y>0?0:7));f.vx*=k;f.vz*=k}
  f.rx=Math.max(-1.45,f.rx-dt*(air?5:9));g.rotation.x=f.rx;p.fy=f.y;if(!air&&Math.hypot(f.vx,f.vz)<.1&&f.vy===0){p.fy=0}}
 else g.rotation.x=-1.4;
 if(p.down<=0){p.down=0;p.fly=null;p.fy=0;g.rotation.x=0;p.panic=6;p.wait=.6;if(p3Act)p3Act(g,'pick',1.2);
  /* встав там, куди відкинуло: до тротуару повертається кроками, а не переноситься за кадр (ped_logic 26.12: після удару людина стрибала назад на доріжку на 6–12 м) */if(p.w!=null&&PATHG.list[p.w]){const x0=g.position.x,z0=g.position.z;pedPlace(p);const dx=x0-g.position.x,dz=z0-g.position.z;if(Math.hypot(dx,dz)<25){p.ex=dx;p.ez=dz;g.position.x=x0;g.position.z=z0}}}}
/* хода прохожого: на розгоні корпус трохи вперед, у повороті — нахил у бік повороту; зупинка за кілька кадрів, а не миттєво */
function pnLean(p,dt){const g=p.g,v=p.v||0,k=Math.min(1,dt*5),acc=(v-(p.v0||0))/(dt||.016);p.v0=v;const tp=Math.max(-.05,Math.min(.12,v*.025+acc*.02)),tr=Math.max(-.1,Math.min(.1,-(p.yr||0)*v*.03));g.rotation.x+=(tp-g.rotation.x)*k;g.rotation.z+=(tr-g.rotation.z)*k}
function pnStop(p,dt){p.v=(p.v||0)*Math.max(0,1-dt*8);p.v0=p.v;animWalk(p.g,p.v<.2?0:p.v,dt);const k=Math.min(1,dt*5);p.g.rotation.x-=p.g.rotation.x*k;p.g.rotation.z-=p.g.rotation.z*k}
/* контактна тінь лежачого: пласка на землі під тулубом, а не стоїть «диском» разом із тілом */
function pnBlob(g){const b=g.userData.blob;if(!b)return;const a=g.rotation.x;if(!a&&!b.rotation.x)return;b.rotation.x=-a;if(a){const X=pnBlob.X||(pnBlob.X=new THREE.Vector3(1,0,0)),v=pnBlob.v||(pnBlob.v=new THREE.Vector3());v.set(0,.9,0).applyAxisAngle(X,a);v.set(0,.03,v.z).applyAxisAngle(X,-a);b.position.copy(v)}else b.position.set(0,.03,0)}
/* наскільки підняти лежачого над поверхністю: 3D-тіло міряє себе по кістках (p3Lift), проста фігурка лежить на п'ятах — +9 см */
function pnLift(g){const u=g.userData;return u.r3?(u.lift3||0):(g.rotation.x<-1?.09:0)}
/* ---------- машини міста: кузов за точкою на смузі ---------- */
function pnLane(c,s){const G=ROADG;let w=G.list[c.w],i=c.i,d=c.d;let a=w.p[i],b=w.p[i+d];if(!a||!b)return null;let L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
 if(s>L&&c.nx){const ww=G.list[c.nx[0]],a2=ww&&ww.p[c.nx[1]],b2=ww&&ww.p[c.nx[1]+c.nx[2]];if(a2&&b2){s-=L;w=ww;a=a2;b=b2;L=Math.hypot(b[0]-a[0],b[1]-a[1])||1}}
 s=Math.max(0,Math.min(L,s));const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,off=w.o?0:Math.min(w.w/4,3.3);return[a[0]+ux*s-uz*off,a[1]+uz*s+ux*off,ux,uz]}
/* машина, що дугою розвертається на крутому повороті, їде тілом 1,6 м/с повз швидкість смуги — і проїжджала «зебру» з людиною поруч та стоп-лінію (car_rules 26.12, «зебра» в самому повороті біля (245, 972)).
   Тепер дуга стоїть, коли до стоп-лінії чи «зебри» з людиною менше 2,5 м або людина на проїжджій частині в 4 м попереду кузова */
function pnArcHold(c,fx,fz){if(c.stopD>=0&&c.stopD<2.5)return true;if(typeof PEDS==='undefined')return false;const x=c.g.position.x,z=c.g.position.z,h=(c.L||4.4)/2;
 for(const p of PEDS){if(!p.g.visible||p.free||p.inb>0)continue;const dx=p.g.position.x-x,dz=p.g.position.z-z;if(dx>9||dx<-9||dz>9||dz<-9)continue;const al=dx*fx+dz*fz,lt=Math.abs(dx*fz-dz*fx);if(al>0&&al<h+4&&lt<2.6&&roadDist(p.g.position.x,p.g.position.z)<-.3)return true}return false}
function pnCarFollow(c,dt){const g=c.g,v=c.sp||0;
 /* після удару: ковзання й обертання за імпульсом, тертя шин μ·g */
 if(c.kv){g.position.x+=c.kv[0]*dt;g.position.z+=c.kv[1]*dt;g.rotation.y+=(c.kw||0)*dt;const s=Math.hypot(c.kv[0],c.kv[1]),dv=GRIP*G9*dt;if(s<=dv){c.kv=null}else{c.kv[0]*=1-dv/s;c.kv[1]*=1-dv/s}c.kw=(c.kw||0)*Math.max(0,1-dt*2.5);if(!c.kv&&Math.abs(c.kw)<.05)c.kw=0;
  if(!c.kv){/* прив'язати рух по смузі до місця, де кузов зупинився */const w=ROADG.list[c.w],a=w.p[c.i],b=w.p[c.i+c.d];if(a&&b){const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;c.s=Math.max(0,Math.min(L-.1,((g.position.x-a[0])*(b[0]-a[0])+(g.position.z-a[1])*(b[1]-a[1]))/L))}}return}
 const A=pnLane(c,c.s);if(!A)return;const La=Math.max(4,v*.85+2.5),T=pnLane(c,c.s+La)||A;
 const ex=A[0]-g.position.x,ez=A[1]-g.position.z;if(ex*ex+ez*ez>((c.hErr||0)>1?625:64)||c.place0){/* щойно з'явилась / телепорт — одразу на смугу */c.place0=0;g.position.x=A[0];g.position.z=A[1];g.rotation.y=Math.atan2(A[2],A[3]);return}
 const hd=g.rotation.y,fx=Math.sin(hd),fz=Math.cos(hd);let da=Math.atan2(T[0]-g.position.x,T[1]-g.position.z)-hd;da=Math.atan2(Math.sin(da),Math.cos(da));
 /* розворот і крутий поворот (точка смуги збоку чи позаду, відео користувача 21.12: Тесла розверталась посеред перехрестя й їхала боком через смуги): кузов не ковзає вбік, а повільно їде дугою з повним кермом, поки не стане вздовж смуги; точка смуги тим часом чекає (aiCar стримує c.sp за c.hErr) */
 const big=Math.abs(da)>1.1;c.hErr=Math.abs(da);{/* точка смуги всередині кола повороту (автобус, тролейбус: радіус ~10 м, а точка за 4 м) — кузов кружляв би на місці (затор car_jam 23.12); тоді точка смуги їде далі, доки не стане досяжною */const wb0=Math.max(2.3,(c.L||4.2)*.6),R0=wb0/Math.tan(.6);c.orb=big&&Math.hypot(T[0]-g.position.x,T[1]-g.position.z)<2*R0*Math.abs(Math.sin(da))+.3}const al=ex*fx+ez*fz,lt=ex*fz-ez*fx;const vb=big?((c.lead==null||c.lead>3||c.ign>0)&&!(c.stun>0)&&!pnArcHold(c,fx,fz)?Math.max(v,1.6):0):Math.max(0,v+Math.max(-2,Math.min(2,al*1.2,c.lead==null||c.ign>0?2:Math.max(0,c.lead-.3)*2)));/* доїзд до точки смуги — лише якщо попереду є місце (c.lead): інакше стояча машина, яку кузов сусіда відсунув назад, щокадру повзла в нього, штовхала його вбік і розвертала (затор car_jam 23.12 на злитті біля (−41, −553)) */
 const wb=Math.max(2.3,(c.L||4.2)*.6),wmax=Math.min(Math.max(vb,.3)/wb*Math.tan(.6),4.2/Math.max(vb,1))+.02;let w=big?(da>=0?wmax:-wmax):Math.max(-wmax,Math.min(wmax,2*Math.max(v,.6)*Math.sin(da)/La));
 if(vb<.05)w=0;g.rotation.y=hd+w*dt;/* бічне доведення до смуги — лише дрібне й повільне (≤0,3 м/с), як підрулювання; велике відхилення виправляє кермо */const sl=big?0:Math.max(-.3,Math.min(.3,lt*.8));
 g.position.x+=Math.sin(g.rotation.y)*vb*dt+fz*sl*dt;g.position.z+=Math.cos(g.rotation.y)*vb*dt-fx*sl*dt;c.bv=vb;
 /* кузов: «клює» на гальмуванні, присідає на розгоні, нахиляється в повороті */const acc=(v-(c.pv==null?v:c.pv))/Math.max(dt,1e-3);c.pv=v;c.pitchD=(c.pitchD||0)+(Math.max(-.045,Math.min(.045,-acc*.006))-(c.pitchD||0))*Math.min(1,dt*5);
 c.roll=(c.roll||0)+(Math.max(-.06,Math.min(.06,v*w*.011))-(c.roll||0))*Math.min(1,dt*5)}
/* удар по машині міста (від машини гравця): імпульс, обертання, водій гальмує й сигналить */
function pnCarKick(o,nx,nz,imp,px,pz){if(!o.ai||o.cop)return;const k=Math.min(7,imp*.45);o.kv=[(o.kv?o.kv[0]:0)-nx*k,(o.kv?o.kv[1]:0)-nz*k];
 const rx=px-o.g.position.x,rz=pz-o.g.position.z;/* момент від точки удару: r × F */o.kw=(o.kw||0)+Math.max(-2.5,Math.min(2.5,(rx*(-nz)-rz*(-nx))*k*.12/((o.L||4.2)*.5)));o.sp=0;o.stun=Math.max(o.stun||0,2.5+imp*.15);
 if(imp>3&&o.drv){o.hkc=0;setTimeout(()=>{try{aiHonk(o);if(Math.random()<.5)say(o.g,['Гей, обережно!','Ну ж бо, проходьте!'][Math.random()<.7?0:1],0)}catch(e){}},600)}}
/* машина міста зачепила людину на смузі */
function pnCarPeds(c){if((c.sp||0)<2)return;const x=c.g.position.x,z=c.g.position.z,th=c.g.rotation.y,fx=Math.sin(th),fz=Math.cos(th),hl=(c.L||4.2)/2+.25,hw=(c.W||1.8)/2+.25;
 for(const p of PEDS){if(p.down>0||!p.g.visible)continue;const dx=p.g.position.x-x,dz=p.g.position.z-z;if(Math.abs(dx)>6||Math.abs(dz)>6)continue;const al=dx*fx+dz*fz,lt=dx*fz-dz*fx;if(al>0&&al<hl&&Math.abs(lt)<hw)pedHit(p,c,c.sp,fx,fz)}}
/* гравця збила машина: відлітає по ходу машини */
function pnKnockMove(dt){const u=P.userData,k=u.kv;if(!k)return;const nx=P.position.x+k[0]*dt,nz=P.position.z+k[1]*dt;if(!blocked(nx,P.position.z,.3))P.position.x=nx;else k[0]*=-.2;if(!blocked(P.position.x,nz,.3))P.position.z=nz;else k[1]*=-.2;
 const s=Math.hypot(k[0],k[1]),dv=7*dt;if(s<=dv)u.kv=null;else{k[0]*=1-dv/s;k[1]*=1-dv/s}}
function pnKnockP(c,sp){const th=c.g.rotation.y,fx=Math.sin(th),fz=Math.cos(th),dx=P.position.x-c.g.position.x,dz=P.position.z-c.g.position.z,side=(dx*fz-dz*fx)>0?1:-1;const v=Math.min(9,sp*.6);P.userData.kv=[fx*v-fz*side*v*.25,fz*v+fx*side*v*.25];CAMSH=Math.max(CAMSH,.3)}
/* урни та інші дрібні збивні предмети: гравець не заходить усередину (раніше можна було стати в урну й застрягнути) */
function pnSmallBlock(x,z,r){const cx=Math.floor(x/KNC),cz=Math.floor(z/KNC);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=KNG.get(gk(cx+i,cz+j));if(!L)continue;for(const o of L){if(o.st)continue;if(Math.hypot(o.x-x,o.z-z)<o.r+r)return o}}const U=window.__urnG;if(U)for(const p of U){if(Math.abs(p.x-x)<1&&Math.abs(p.z-z)<1&&Math.hypot(p.x-x,p.z-z)<.27+r)return{x:p.x,z:p.z,r:.27}}return null}
function pnPushOut(r){if(inCar)return;for(let k=0;k<2;k++){const o=pnSmallBlock(P.position.x,P.position.z,r);if(!o)return;const dx=P.position.x-o.x,dz=P.position.z-o.z,d=Math.hypot(dx,dz)||1e-3,need=o.r+r-d+.01;const ux=d>1e-3?dx/d:1,uz=d>1e-3?dz/d:0;
 const nx=P.position.x+ux*need,nz=P.position.z+uz*need;if(!blocked(nx,nz,.05)){P.position.x=nx;P.position.z=nz}else return}}
/* ---------- кроки героя в такт ногам ---------- */
/* моменти, коли стопа торкається землі, рахуємо один раз для кожного кліпу за самою анімацією (пряма кінематика скелета героя) */
function pnFootCt(r,c){const H=P3.H,C=H.clips[c];if(!C)return[];if(C.ct)return C.ct;const fi=['foot_l','foot_r'].map(n=>P3.FI[n]).filter(i=>i!=null);if(!fi.length)return C.ct=[];
 const sv=[r.c,r.t,r.rate,r.once,r.fade],end=C.nf-1,Y=fi.map(()=>[]),v=new THREE.Vector3();
 for(let f=0;f<end;f++){r.c=c;r.t=f/H.fps;r.rate=1;r.once=0;r.fade=1;p3Step(r,0);r.m.updateMatrixWorld(true);fi.forEach((b,k)=>{r.bones[b].getWorldPosition(v);Y[k].push(v.y)})}
 [r.c,r.t,r.rate,r.once,r.fade]=sv;if(r.c)p3Step(r,0);
 const ct=[];for(const y of Y){const mn=Math.min(...y),mx=Math.max(...y),th=mn+(mx-mn)*.18;for(let f=0;f<end;f++){const a=y[(f-1+end)%end],b=y[f];if(a>th&&b<=th)ct.push(f-1+(a-th)/(a-b||1))}}
 return C.ct=ct.map(x=>(x+end)%end).sort((a,b)=>a-b)}
const PST={ft:null,c:null,ph:null};
function pnStepTick(dt,snow){const u=P.userData,r=u.r3;
 if(r&&P3.H&&(r.c==='walk'||r.c==='jog'||r.c==='run')&&(u.v||0)>.3){const C=P3.H.clips[r.c],end=C.nf-1,ft=(r.t*P3.H.fps)%end,ct=pnFootCt(r,r.c);
  if(PST.c===r.c&&PST.ft!=null&&ct.length){const a=PST.ft,b=ft;for(const x of ct){if((a<=b&&x>a&&x<=b)||(a>b&&(x>a||x<=b))){stepSnd(snow,r.c!=='walk');break}}}PST.c=r.c;PST.ft=ft;PST.ph=null;return true}
 PST.c=null;PST.ft=null;
 if(!r&&(u.v||0)>.3&&u.ph!=null){/* прості фігурки (LITE): крок, коли нога в крайньому положенні */const s=Math.sign(Math.cos(u.ph));if(PST.ph!=null&&s!==PST.ph)stepSnd(snow,(u.v||0)>3);PST.ph=s;return true}
 PST.ph=null;return (u.v||0)<=.3}
/* ---------- зв'язність мережі доріжок ---------- */
/* тротуари, згенеровані вздовж доріг, і доріжки OSM були окремими шматками без спільних вузлів: людина доходила до кінця тротуару
   й розверталась назад — так виникали ланцюжки й натовпи на тротуарах. Додаємо короткі сполучні ланки: між вузлами різних доріжок,
   що лежать поруч (до 3 м), і від кінця кожної доріжки до найближчої іншої (до 15 м; через широку дорогу — лише біля переходу) */
function pnLinks(list){const out=list.slice(),C=8,G=new Map(),deg=new Map();
 list.forEach((w,wi)=>{if(!w.r)return;w.r.forEach((id,i)=>{deg.set(id,(deg.get(id)||0)+1);const k=gk(Math.floor(w.p[i][0]/C),Math.floor(w.p[i][1]/C));let c=G.get(k);if(!c)G.set(k,c=[]);c.push([w.p[i][0],w.p[i][1],id,wi])})});
 const CX=[],SX=[];for(const q of D.pts||[]){if(q.t==='cross')CX.push(q);else if(q.t==='signal')SX.push(q)}const nearX=(x,z)=>CX.some(q=>Math.abs(q.x-x)<9&&Math.abs(q.z-z)<9)||SX.some(q=>Math.abs(q.x-x)<22&&Math.abs(q.z-z)<22)/* перехрестя зі світлофором */;
 const seen=new Set(),add=(a,b)=>{const key=a[2]<b[2]?a[2]+'|'+b[2]:b[2]+'|'+a[2];if(seen.has(key)||a[2]===b[2])return;seen.add(key);out.push({p:[[a[0],a[1]],[b[0],b[1]]],r:[a[2],b[2]],t:'link'})};
 const onRoad=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.ceil(L/1.5));let r=0,bad=false;for(let k=1;k<n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;if(roadDist(x,z)<-.4)r+=L/n;if(typeof inFill==='function'&&inFill(x,z))r+=L/n;else if(typeof inSett==='function'&&(inSett(x,z)||inPark(x,z)))r+=L/n;try{if(blocked(x,z,.15))bad=true}catch(e){}}return bad?1e9:r};
 const ST={ends:0,cand:0,blk:0,wide:0,ok:0,det:0};const detour=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,nx=-dz/L,nz=dx/L,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;let best=null;for(const o of[1.5,-1.5,3,-3,4.5,-4.5]){const m=[mx+nx*o,mz+nz*o];const r=onRoad(a,m)+onRoad(m,b);if(r<=8&&(!best||r+Math.abs(o)*.3<best[1]))best=[m,r+Math.abs(o)*.3]}return best};window.__pnLS=ST;list.forEach((w,wi)=>{if(!w.r)return;w.r.forEach((id,i)=>{const x=w.p[i][0],z=w.p[i][1],end=(i===0||i===w.p.length-1)&&deg.get(id)===1;const R=end?42:3;if(end)ST.ends++;const cs=[],dts=[];const cx=Math.floor(x/C),cz=Math.floor(z/C),rr=Math.ceil(R/C);
  for(let a=-rr;a<=rr;a++)for(let b=-rr;b<=rr;b++){const L=G.get(gk(cx+a,cz+b));if(!L)continue;for(const q of L){if(q[3]===wi||q[2]===id)continue;const d=Math.hypot(q[0]-x,q[1]-z);if(d>R)continue;
   if(!end){if(onRoad([x,z],q)<.5)cs.push([d,q]);continue}
   ST.cand++;const rd=onRoad([x,z],q);if(rd>=1e9){ST.blk++;if(d<=30){const m=detour([x,z],q);if(m)dts.push([d+m[1]*1.5+4,q,m[0]])}continue}if(d>22&&rd>2)continue;/* довга ланка — лише площею чи сквером, не вздовж дороги */if(rd>(nearX((x+q[0])/2,(z+q[1])/2)?20:13)){ST.wide++;continue}cs.push([d+rd*1.5+(deg.get(q[2])===1?0:2),q])}}
  cs.sort((a,b)=>a[0]-b[0]);const used=new Set();let n=0;for(const[,q]of cs){if(used.has(q[3]))continue;used.add(q[3]);add([x,z,id],q);if(++n>=(end?3:1))break}if(end&&n)ST.ok++;
  /* тротуар розірваний виступом будинку чи огорожею: обходимо збоку (через точку, зсунуту до 4,5 м від прямої), інакше вулиця розпадається на острівці, де люди ходять туди-сюди купкою (Університетська, 19.12) */if(end&&!n&&dts.length){dts.sort((a,b)=>a[0]-b[0]);const[,q,m]=dts[0];const key=id+'|'+q[2];if(!seen.has(key)){seen.add(key);out.push({p:[[x,z],m,[q[0],q[1]]],r:[id,'dt'+(ST.det++),q[2]],t:'link'})}}})});
 /* переходи OSM і перехрестя зі світлофором: з'єднати тротуари по різні боки дороги (до 4 ланок на точку, найкоротші в різних напрямках) */
 for(const c of CX.concat(SX)){const R=c.t==='signal'?24:14,L=[];const cx=Math.floor(c.x/C),cz=Math.floor(c.z/C),rr=Math.ceil(R/C);for(let a=-rr;a<=rr;a++)for(let b=-rr;b<=rr;b++){const Q=G.get(gk(cx+a,cz+b));if(Q)for(const q of Q)if(Math.hypot(q[0]-c.x,q[1]-c.z)<R)L.push(q)}
  const pairs=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const p=L[i],q=L[j];if(p[3]===q[3])continue;const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<6||d>28)continue;const[sd]=segD(c.x,c.z,p[0],p[1],q[0],q[1]);if(sd>(c.t==='signal'?14:6))continue;pairs.push([d,p,q])}
  pairs.sort((a,b)=>a[0]-b[0]);const dirs=[];let n=0;for(const[d,p,q]of pairs){if(n>=4)break;const ux=(q[0]-p[0])/d,uz=(q[1]-p[1])/d;if(dirs.some(v=>Math.abs(v[0]*ux+v[1]*uz)>.85&&Math.hypot(v[2]-(p[0]+q[0])/2,v[3]-(p[1]+q[1])/2)<8))continue;const rd=onRoad([p[0],p[1]],[q[0],q[1]]);if(rd>=1e9||rd<2||rd>22)continue;add(p,q);dirs.push([ux,uz,(p[0]+q[0])/2,(p[1]+q[1])/2]);n++}}
 /* острівці мережі: тротуари по два боки вулиці лишались не з'єднаними там, де найкоротші ланки переходу вели на той самий бік (OSM-лінії переходу нема, лише «зебра»):
  281 острівець, біля «Держпрому» — 76 вузлів, тож людям не було куди йти, і вони кружляли кварталом (26.12, owl «у них нету логики движений»).
  Тепер біля кожної «зебри» (ZEB) і переходу — ще до двох ланок через дорогу, але лише між різними острівцями */
 {const P=new Map(),f=x=>{let r=x;while(P.has(r)&&P.get(r)!==r)r=P.get(r);let y=x;while(y!==r){const n=P.get(y);P.set(y,r);y=n}return r},u=(a,b)=>{const A=f(a),B=f(b);if(A!==B)P.set(A,B)};
  for(const w of out){if(!w.r)continue;for(let i=1;i<w.r.length;i++)u(w.r[i-1],w.r[i])}
  const PTS=(typeof ZEB!=='undefined'?ZEB:[]).map(z=>({x:z.x,z:z.z,t:'zeb'})).concat(CX,SX);let nz=0;
  for(const c of PTS){const R=c.t==='signal'?36:30,L=[];const cx=Math.floor(c.x/C),cz=Math.floor(c.z/C),rr=Math.ceil(R/C);for(let a=-rr;a<=rr;a++)for(let b=-rr;b<=rr;b++){const Q=G.get(gk(cx+a,cz+b));if(Q)for(const q of Q)if(Math.hypot(q[0]-c.x,q[1]-c.z)<R&&roadDist(q[0],q[1])>-.3)L.push(q)}
   const best=new Map();for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const p=L[i],q=L[j],fp=f(p[2]),fq=f(q[2]);if(fp===fq)continue;if((p[0]-c.x)*(q[0]-c.x)+(p[1]-c.z)*(q[1]-c.z)>=0)continue;/* по різні боки переходу */
    const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<5||d>50)continue;const[sd]=segD(c.x,c.z,p[0],p[1],q[0],q[1]);if(sd>(c.t==='signal'?9:4.5))continue;const sc=sd*3+d*.2,k=fp<fq?fp+'|'+fq:fq+'|'+fp,o=best.get(k);if(!o||o[0]>sc)best.set(k,[sc,p,q])}
   let n=0;for(const[,p,q]of[...best.values()].sort((a,b)=>a[0]-b[0])){if(n>=3)break;if(f(p[2])===f(q[2]))continue;const rd=onRoad([p[0],p[1]],[q[0],q[1]]);if(rd>=1e9||rd>34)continue;/* бруківкою проїжджої частини, острівцем чи парковкою — лише біля самого переходу, як у safePaths (ped_on_road) */{const L2=Math.hypot(q[0]-p[0],q[1]-p[1]),m=Math.ceil(L2);let bad=false;for(let k=1;k<m&&!bad;k++){const x=p[0]+(q[0]-p[0])*k/m,z=p[1]+(q[1]-p[1])*k/m;if(Math.hypot(x-c.x,z-c.z)<6)continue;if((typeof inSett==='function'&&inSett(x,z))||(typeof inFill==='function'&&inFill(x,z))||(typeof inPark==='function'&&inPark(x,z))||(D.isl&&D.isl.some(o=>pip(x,z,o.p))))bad=true}if(bad)continue}add(p,q);u(p[2],q[2]);n++;nz++}}
  /* і розриви без дороги між острівцями (доріжки скверу, що OSM обриває перед проїжджою частиною чи огорожею, площа): найкоротша вільна ланка до 40 м між різними острівцями */
  {const best=new Map();for(const L of G.values())for(const p of L){const fp=f(p[2]);const cx=Math.floor(p[0]/C),cz=Math.floor(p[1]/C),rr=5;for(let a=-rr;a<=rr;a++)for(let b=-rr;b<=rr;b++){const Q=G.get(gk(cx+a,cz+b));if(!Q)continue;for(const q of Q){const fq=f(q[2]);if(fq===fp)continue;const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d>40)continue;const k=fp<fq?fp+'|'+fq:fq+'|'+fp,o=best.get(k);if(!o||o[0]>d)best.set(k,[d,p,q])}}}
   for(const[d,p,q]of[...best.values()].sort((a,b)=>a[0]-b[0])){if(f(p[2])===f(q[2]))continue;if(roadDist(p[0],p[1])<-.3||roadDist(q[0],q[1])<-.3)continue;const rd=onRoad([p[0],p[1]],[q[0],q[1]]);if(rd>(d>12?.5:1.5))continue;add(p,q);u(p[2],q[2]);nz++;ST.gap=(ST.gap||0)+1}}
  ST.isl=nz}
 window.__pnL=out.length-list.length;return out}
/* ---------- пасажири метро (користувач 19.12: «мають рухатися логічно і не проходити крізь них») ----------
   Рух як у справжніх пасажирів: від дверей вестибюля через турнікети на ескалатор униз (ліва стрічка), з ескалатора — між пілонами на
   платформу, там чекають потяг обличчям до колії; коли потяг стоїть — сідають. З потяга, що прибув, виходять люди й ідуть до ескалатора
   (права стрічка вгору), через турнікети до виходу. На ескалаторі стоять (стрічка їде 0,75 м/с). Люди обходять одне одного й героя,
   а герой не проходить крізь них: кожен пасажир — перешкода для руху й камери. Координати — у системі станції (як MET.R/MET.C). */
const MPX={L:null,G:null,n0:0,gaps:null,ph:{}};window.__mpx=MPX;
const mpY=x=>x<=-16?7:x>=0?0:-x*7/16;
function mpGaps(){if(MPX.gaps)return MPX.gaps;const B=MET.C.slice(0,MPX.n0).filter(c=>c[0]>0&&Math.abs(c[1])>2.5&&Math.abs(c[1])<7),out=[];
 for(let x=7;x<=74;x+=.5){if(B.every(c=>Math.abs(x-c[0])>c[2]+.55))out.push(x)}/* середини вільних проміжків */const g=[];let run=[];for(const x of out){if(run.length&&x-run[run.length-1]>.6){g.push((run[0]+run[run.length-1])/2);run=[]}run.push(x)}if(run.length)g.push((run[0]+run[run.length-1])/2);return MPX.gaps=g.length?g:[10,30,50,70]}
const mpGap=x=>{const g=mpGaps();let b=g[0];for(const v of g)if(Math.abs(v-x)<Math.abs(b-x))b=v;return b};
const mpTurn=()=>[-4.5,-3,-1.5,0,1.5,3,4.5][Math.floor(Math.random()*7)];/* проходи між турнікетами */
function mpRoute(a,kind){const sd=Math.random()<.5?-1:1,r=Math.random;a.sd=sd;a.wp=[];a.ride=0;
 if(kind==='in'){const tz=mpTurn(),wx=8+r()*62,gx=mpGap(wx);a.x=-33.2;a.z=(r()-.5)*8;a.wp=[[-24,tz],[-20.5,tz],[-16.6,-1.75,1],[.6,-1.75],[3,(r()-.5)*3],[gx,sd*3.2],[gx,sd*6.2],[wx,sd*(6.6+r()*1.6)]];a.then='wait'}
 else{const x0=8+r()*62,gx=mpGap(x0),tz=mpTurn();a.x=x0;a.z=sd*8.7;a.wp=[[gx,sd*6.2],[gx,sd*3.2],[2.5,1.75],[.4,1.75,1],[-16.6,1.75],[-20.5,tz],[-24,tz],[-33.3,(r()-.5)*8]];a.then='gone'}
 a.g.visible=true;a.st='walk';a.t=0}
function metPaxInit(G){const n=MOB?11:18,L=[];MPX.G=G;MPX.n0=MET.C.length;MPX.gaps=null;MPX.ph={};
 for(let k=0;k<n;k++){const g=randPerson();G.add(g);const a={g,sp:1.15+Math.random()*.35,st:'gone',t:Math.random()*20,x:0,z:0,wp:[]};
  if(k<2){/* двоє розмовляють у залі */a.st='talk';a.x=20+k*.9;a.z=k?.4:-.4;g.userData.talk3=true}
  else if(k<n*.55){mpRoute(a,'in');/* на старті — уже хто де: на платформі чекають */a.st='wait';a.wp=[];a.x=8+Math.random()*62;a.z=a.sd*(6.6+Math.random()*1.6)}
  else if(k<n*.75){mpRoute(a,'in');const s=Math.floor(Math.random()*3);a.wp.splice(0,s)}
  else{a.st='gone';a.t=Math.random()*25;g.visible=false}
  g.position.set(a.x,mpY(a.x),a.z);L.push(a)}MPX.L=L}
function metPaxTick(dt){const L=MPX.L;if(!L||!MPX.G||!MPX.G.visible)return;MET.C.length=MPX.n0;const hx=P.position.x-MET.AX,hz=P.position.z-MET.AZ;
 /* потяг прибув і став (фаза 8..30 с): частина людей виходить */for(const sd of[-1,1]){const t=metPhase(sd),dw=t>=8&&t<30;if(dw&&!MPX.ph[sd]){let k=1+Math.floor(Math.random()*3);for(const a of L){if(k<=0)break;if(a.st==='gone'&&a.t<=0){mpRoute(a,'out');a.sd=sd;a.z=sd*8.7;a.wp[0][1]=sd*6.2;a.wp[1][1]=sd*3.2;k--}}}MPX.ph[sd]=dw}
 for(const a of L){const g=a.g,u=g.userData;
  if(a.st==='gone'){a.t-=dt;if(a.t<=0&&Math.random()<dt*.15){mpRoute(a,'in')}continue}
  if(a.st==='talk'){animWalk(g,0,dt);continue}
  if(a.st==='wait'){animWalk(g,0,dt);const ty=a.sd>0?0:Math.PI;let da=ty-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*3);
   const t=metPhase(a.sd);if(t>=9&&t<27&&Math.random()<dt*.6){a.st='walk';a.wp=[[a.x,a.sd*8.7]];a.then='board'}continue}
  /* ідемо до наступної точки */const w=a.wp[0];if(!w){if(a.then==='wait'){a.st='wait'}else{a.st='gone';a.t=6+Math.random()*20;g.visible=false}continue}
  const onEsc=a.x>-16.8&&a.x<.5&&Math.abs(a.z)>1&&Math.abs(a.z)<2.5&&a.ride;let vx=w[0]-a.x,vz=w[1]-a.z;const d=Math.hypot(vx,vz);
  if(d<.25){a.wp.shift();a.ride=w[2]?1:0;if(a.then==='board'&&!a.wp.length){a.st='gone';a.t=15+Math.random()*25;g.visible=false}continue}
  let sp=onEsc?.75:a.sp;vx/=d;vz/=d;
  if(!onEsc){/* обходимо інших і героя: бічне зміщення від сусідів попереду, зупинка, якщо шлях перекрито */let sx=0,sz=0,stop=false;
   const near=(ox,oz,R)=>{const dx=ox-a.x,dz=oz-a.z,dd=Math.hypot(dx,dz);if(dd>R||dd<1e-3)return;const ah=dx*vx+dz*vz;if(ah>0&&ah<R){const lt=dx*-vz+dz*vx;const s=lt>0?-1:1;sx+=-vz*s*(R-dd);sz+=vx*s*(R-dd);if(dd<.75&&ah>.3)stop=true}if(dd<.55){sx-=dx/dd*(.55-dd)*3;sz-=dz/dd*(.55-dd)*3}};
   for(const b of L)if(b!==a&&b.g.visible&&b.st!=='gone')near(b.x,b.z,1.4);if(!inCar)near(hx,hz,1.8);
   vx+=sx*1.2;vz+=sz*1.2;const l=Math.hypot(vx,vz)||1;vx/=l;vz/=l;if(stop)sp*=.25}
  const nx=a.x+vx*sp*dt,nz=a.z+vz*sp*dt;/* не входити в стіни станції */if(onEsc||!__met.blk(MET.AX+nx,MET.AZ+nz,.22)){a.x=nx;a.z=nz}else if(!__met.blk(MET.AX+a.x,MET.AZ+nz,.22))a.z=nz;else if(!__met.blk(MET.AX+nx,MET.AZ+a.z,.22))a.x=nx;else{a.x+=(w[0]-a.x)*.02;a.z+=(w[1]-a.z)*.02}
  g.position.set(a.x,mpY(a.x),a.z);const ry=Math.atan2(vx,vz);let da=ry-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*8);animWalk(g,onEsc?0:sp,dt)}
 /* пасажири — перешкоди для героя (і для камери від першої особи) */MET.C.length=MPX.n0;for(const a of L)if(a.g.visible&&a.st!=='gone')MET.C.push([a.x,a.z,.24,.24])}
/* ---------- лавочка: таз героя — на сидінні, спина біля спинки (користувач 19.12: «сидить максимально криво») ----------
   Кліп сидіння 3D-тіла зсуває таз на ~0,33 м назад від точки опори, тож герой «сідав» на спинку. Підганяємо положення героя так,
   щоб таз був над серединою сидіння (трохи ближче до спинки) і по центру довжини лавки. */
const PSV=new THREE.Vector3();
function pnSitFix(){const u=P.userData,b=u.sit,r=u.r3;if(!b||!r||r.c!=='sit'||r.fade<1)return;r.bones[P3.FI.pelvis].getWorldPosition(PSV);const th=b[2],fx=Math.sin(th),fz=Math.cos(th);
 const ex=b[0]-fx*.06-PSV.x,ez=b[1]-fz*.06-PSV.z;if(Math.abs(ex)+Math.abs(ez)<.005||Math.hypot(ex,ez)>1.2)return;P.position.x+=ex*.5;P.position.z+=ez*.5}

/* ---------- юрба біля переходу ---------- */
/* скільки людей уже чекає біля того самого краю (у радіусі 3,5 м) */
function pnQueue(p){const x=p.g.position.x,z=p.g.position.z;let n=0;for(const q of PEDS){if(q===p||!(q.xwt>0)||!q.g.visible)continue;if(Math.abs(q.g.position.x-x)<3.5&&Math.abs(q.g.position.z-z)<3.5)n++}return n}
/* розвернутись на місці й піти іншою дорогою: ціль скидаємо, нову оберемо на розвилці */
function pnTurnBack(p){const L=p.L||1,x0=p.g.position.x,z0=p.g.position.z;p.i=p.i+p.d;p.d=-p.d;p.s=Math.max(0,L-p.s);p.off=-(p.off||0);p.off0=-(p.off0||0);p.xwb=0;p.xws=0;p.goal=null;p.gcool=performance.now()+12e3;p.xwt=0;p.xw=0;p.xu=0;pedPlace(p);
 /* розвертається на місці: бічний зсув дзеркалимо, а різницю з місцем очікування переносимо в плавний зсув — раніше людина за кадр перескакувала на другий бік доріжки (26.12) */const dx=x0-p.g.position.x,dz=z0-p.g.position.z;if(Math.hypot(dx,dz)<3){p.ex=(p.ex||0)+dx;p.ez=(p.ez||0)+dz;p.g.position.x=x0;p.g.position.z=z0}}
/* місце очікування: трохи позаду від краю й убік, щоб люди не стояли в одній точці й не вишиковувались у ланцюжок. Туди людина переступає (до 0,7 м/с), а не стрибає:
 26.12 (owl «нпс ведут себя слишком хаотично»): місце ставилось одразу, і людина за кадр відскакувала на 1–2 м назад, а рушаючи — так само вперед. Повертає швидкість переступання */
function pnWaitSpot(p,dt){const w=PATHG.list[p.w],a=w.p[p.i],b=w.p[p.i+p.d];if(!a||!b)return 0;const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L;
 const eb=(p.xb||0)-(p.xwb||0),es=(p.xo||0)-(p.xws||0),e=Math.hypot(eb,es),st=Math.min(e,.7*(dt||.016));if(e>1e-3){const nb=(p.xwb||0)+eb/e*st,ns=(p.xws||0)+es/e*st,x=p.g.position.x-ux*nb-uz*ns,z=p.g.position.z-uz*nb+ux*ns;if(!blocked(x,z,.2)){p.xwb=nb;p.xws=ns}else{p.xb=p.xwb||0;p.xo=p.xws||0}}
 const bk=p.xwb||0,sd=p.xws||0;p.g.position.x-=ux*bk+uz*sd;p.g.position.z+=-uz*bk+ux*sd;return e>1e-3?st/(dt||.016):0}
/* ---------- люди відскакують від машини, що їде на них тротуаром ---------- */
function pnDodgeTick(p,dt){if(p.dg){const st=Math.min(dt,p.dg.t),nx=p.g.position.x+p.dg.vx*st,nz=p.g.position.z+p.dg.vz*st;if(!blocked(nx,nz,.25)){p.ex=(p.ex||0)+p.dg.vx*st;p.ez=(p.ez||0)+p.dg.vz*st}p.dg.t-=dt;if(p.dg.t<=0)p.dg=null;return}
 if(p.ex||p.ez){/* потім спокійно повертаються на свою лінію тротуару */const d=Math.hypot(p.ex,p.ez),k=d>1e-3?Math.max(0,d-.7*dt)/d:0;p.ex*=k;p.ez*=k;if(d<.02)p.ex=p.ez=0}}
/* машина гравця (або будь-яка, що їде тротуаром): хто бачить її попереду — встигає відскочити вбік; хто не встиг — буде збитий */
function pnDodgeCar(c,x,z){const sp=Math.abs(c.sp||0);if(sp<3)return;const h=c.g.rotation.y,sg=c.sp>0?1:-1,fx=Math.sin(h)*sg,fz=Math.cos(h)*sg,hl=(c.L||4.2)/2,hw=(c.W||1.8)/2,reach=hl+Math.min(14,sp*.9+2);
 for(const p of PEDS){if(p.down>0||p.inb>0||p.dg||!p.g.visible||p.free||p.chase)continue;const dx=p.g.position.x-x,dz=p.g.position.z-z;if(Math.abs(dx)>reach||Math.abs(dz)>reach)continue;const al=dx*fx+dz*fz,lt=dx*fz-dz*fx;
  if(al<hl||al>reach||Math.abs(lt)>hw+1)continue;if(p.dgk===c&&p.dgT>performance.now())continue;p.dgk=c;p.dgT=performance.now()+3000;if(Math.random()<.2)continue;/* дехто не встигає */
  const side=Math.abs(lt)>.25?Math.sign(lt):(Math.random()<.5?-1:1),v=4.5+Math.random()*1.5;p.dg={vx:fz*side*v,vz:-fx*side*v,t:Math.min(.7,(hw+1.3-Math.abs(lt)*side*side)/v+.15)};p.panic=Math.max(p.panic||0,5);p.wait=0;if(p.g.userData&&p3Act)try{p3Act(p.g,'hitC',.8)}catch(e){}}}
/* скільки людей зараз іде до кожного закладу (перераховуємо раз на 2 с) */
function pnGoalCount(){const now=performance.now();if(PN.gcm&&now-PN.gct<2000&&(PN.gcn=(PN.gcn||0)+1)<400)return PN.gcm;PN.gcn=0;const m=new Map();for(const p of PEDS){const q=p.goal&&p.goal.q;if(q)m.set(q,(m.get(q)||0)+1)}PN.gcm=m;PN.gct=now;return m}
/* ціль-прогулянка: випадковий вузол тієї ж мережі за 60–300 м у випадковому напрямку */
function pnWander(x,z,cur){pnBuild();const cc=PN.comp.get(cur);if(cc==null)return null;if(!PN.cn){PN.cn=[];for(const[id,c]of PN.comp)(PN.cn[c]||(PN.cn[c]=[])).push(id)}const N=PN.cn[cc];for(let t=0;t<10;t++){const to=N[Math.floor(Math.random()*N.length)],m=PN.A.get(to),d=Math.hypot(m.x-x,m.z-z);if(to===cur||d<40||d>300)continue;const rt=pnRoute(cur,to);if(!rt||rt.length<2)continue;const n=PN.A.get(to);return{x:n.x,z:n.z,q:null,metro:0,rt,rk:0,t:0}}return null}
/* найближча вітрина (заклад OSM з типом: крамниця, кав'ярня, аптека…; не під'їзд, не метро) за 2–6 м — сітка 20 м, будується раз */
function pnShopNear(x,z){if(!PN.zg||PN.zgn!==Z.length){PN.zgn=Z.length;PN.zg=new Map();for(const q of Z){if(q.x==null||!q.a||q.door||q.metro||q.met||q.apt||q.a==='lift')continue;const k=Math.floor(q.x/20)*100003+Math.floor(q.z/20);(PN.zg.get(k)||PN.zg.set(k,[]).get(k)).push(q)}}
 const i0=Math.floor(x/20),j0=Math.floor(z/20);let b=null,bd=36;for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const L=PN.zg.get(i*100003+j);if(L)for(const q of L){const d=(q.x-x)**2+(q.z-z)**2;if(d>4&&d<bd){bd=d;b=q}}}return b}
/* ---------- жорстка межа щільності ----------
 Гра тримає всіх перехожих у межах ~220 м від гравця; там, де тротуарів мало, вони збивались у колони по 50 людей.
 Раз на секунду рахуємо людей у клітинках 25×25 м; зайві (понад MOB?6:9) «заходять у будинки» (ховаються на 30–90 с),
 але лише ті, кого гравець зараз не бачить зблизька: за кадром або далі 45 м від камери. */
const PNC=20;function pnCap(){return MOB?4:6}
function pnDensity(){const cap=pnCap(),M=new Map(),cx=cam.position.x,cz=cam.position.z;
 const F=pnDensity.F||(pnDensity.F=new THREE.Frustum()),Mx=pnDensity.M||(pnDensity.M=new THREE.Matrix4()),V=pnDensity.V||(pnDensity.V=new THREE.Vector3());cam.updateMatrixWorld();Mx.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);F.setFromProjectionMatrix(Mx);
 for(const p of PEDS){if(p.free||p.crowd||p.cop||p.chase||p.inb>0||p.down>0||p.w==null)continue;const k=pnCellK(p.g.position.x,p.g.position.z);let L=M.get(k);if(!L)M.set(k,L=[]);L.push(p)}
 const sc=p=>{const d=Math.hypot(p.g.position.x-cx,p.g.position.z-cz);V.set(p.g.position.x,(p.g.position.y||0)+1,p.g.position.z);return((!p.g.visible||!F.containsPoint(V))?1e4:0)+d};
 let hid=0;for(const L of M.values()){if(L.length<=cap)continue;/* спершу ховаємо тих, кого не видно, потім найдальших від камери */
  L.sort((a,b)=>sc(b)-sc(a));for(let i=0;i<L.length-cap;i++){const p=L[i];if(sc(p)<45)continue;p.inb=30+Math.random()*60;p.g.visible=false;p.goal=null;p.xwt=0;hid++}}
 /* клітинки 20×20 м не ловлять купку на їхньому стику (до 4 клітинок по 6): рахуємо сусідів у колі 10 м. Де там понад 8 людей —
  тих, кого не видно чи хто далеко, ховаємо, а з видимих розвертаються ті, хто йде в саму купку (користувач 20.12, автотест: 11–12 біля «Держпрому») */
 const N=new Map(),A=[],now=performance.now();for(const L of M.values())for(const p of L){if(p.inb>0)continue;A.push(p);const k=Math.floor(p.g.position.x/10)*65536+Math.floor(p.g.position.z/10);(N.get(k)||N.set(k,[]).get(k)).push(p)}
 for(const p of A){if(p.inb>0)continue;const x=p.g.position.x,z=p.g.position.z,i0=Math.floor(x/10),j0=Math.floor(z/10);let n=0,mx=0,mz=0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=N.get((i0+i)*65536+j0+j);if(L)for(const q of L){if(q===p||q.inb>0)continue;const dx=q.g.position.x-x,dz=q.g.position.z-z;if(dx*dx+dz*dz<100){n++;mx+=dx;mz+=dz}}}
  if(n<8)continue;if(sc(p)>=45){p.inb=30+Math.random()*60;p.g.visible=false;p.goal=null;p.xwt=0;hid++;continue}
  if(p.xwt>0||p.wait>0||p.tbT>now)continue;const w=PATHG.list[p.w],a=w&&w.p[p.i],b=w&&w.p[p.i+p.d];if(!a||!b)continue;if((b[0]-a[0])*mx+(b[1]-a[1])*mz>0){pnTurnBack(p);p.tbT=now+15e3}}
 PN.dens={cells:M.size,hid};PN.cell=k=>{const L=M.get(k);return L?L.length:0};return hid}
const pnCellK=(x,z)=>Math.floor(x/PNC)*65536+Math.floor(z/PNC);
window.__pnDens=()=>{const M=new Map();for(const p of PEDS){if(p.free||p.crowd||p.cop||p.inb>0||p.w==null)continue;const k=Math.floor(p.g.position.x/PNC)+','+Math.floor(p.g.position.z/PNC);M.set(k,(M.get(k)||0)+1)}return{cap:pnCap(),max:Math.max(0,...M.values()),last:PN.dens}};
/* чи лежить доріжка у великій частині мережі (≥60 вузлів): у маленьких острівцях доріжок люди лише ходять туди-сюди купкою, тож туди їх не ставимо */
function pnBigWay(w){pnBuild();const id=w.r&&w.r[0];const c=PN.comp.get(id);return c!=null&&PN.csz[c]>=60}
/* людина виходить із будинку лише туди, де не людно; інакше лишається всередині ще трохи (щоб не з'являлась і не зникала на очах) */
function pnInbEnd(p){if(PN.cell&&!p.cop&&PN.cell(pnCellK(p.g.position.x,p.g.position.z))>=pnCap()){p.inb=8+Math.random()*12;return}p.inb=0;p.wait=.4;/* поки людина була всередині, сітка її не ставила: з'являється на своєму місці доріжки, а не на старому і потім ривком (26.12, ped_logic) */if(p.w!=null&&PATHG.list[p.w]){p.ex=0;p.ez=0;pedPlace(p);pnGoalNow(p)}}
/* мета одразу, а не на першому розі: хто вийшов з будинку чи метро або з'явився на новому місці, іде кудись від самих дверей (26.12, ped_logic: після виходу люди йшли навмання до першого вузла) */
/* чи є на цьому острівці мережі доріжок місце ще для однієї людини: не більше трьох на кожен заклад, під'їзд чи метро (мета pnGoal) і ще трохи гуляє */
function pnRoomFor(wi,i){pnBuild();const w=PATHG.list[wi];if(!w||!w.r)return true;const c=PN.comp.get(w.r[i]);if(c==null)return true;const now=performance.now();
 if(!PN.zc){PN.zc=new Map();for(const q of Z){if(q.x==null||q.met||q.apt||q.a==='lift')continue;const to=q.pn!==undefined?q.pn:(q.pn=pnNear(q.x,q.z,30));if(to==null)continue;const k=PN.comp.get(to);PN.zc.set(k,(PN.zc.get(k)||0)+1)}}
 if(!PN.pc||now-PN.pct>900){PN.pct=now;PN.pc=new Map();for(const p of PEDS){if(p.free||p.w==null)continue;const ww=PATHG.list[p.w];const k=ww&&ww.r?PN.comp.get(ww.r[p.i]):null;if(k!=null)PN.pc.set(k,(PN.pc.get(k)||0)+1)}}
 const n=PN.pc.get(c)||0;if(n>=3*(PN.zc.get(c)||0)+Math.min(20,(PN.csz[c]||0)/5))return false;PN.pc.set(c,n+1);return true}
function pnGoalNow(p){if(p.goal||p.cop||p.free||p.crowd)return;const w=PATHG.list[p.w];if(!w||!w.r)return;const cur=w.r[Math.min(w.r.length-1,Math.max(0,p.i+p.d))];if(cur==null)return;p.goal=pnGoal(p,cur);if(!p.goal)p.gcool=performance.now()+2e4}
/* ---------- зіткнення машин за прямокутниками кузовів ----------
 Раніше машини перевіряли кругом радіусом 0,6 від середньої довжини: біля трамвая (15 м) це ~6 м, біля автобуса ~3,6 м —
 машина «влучала» в порожнечу сусідньої смуги і різко зупинялась (користувач 19.12: «може різко припинити їзду»).
 Тепер — перетин двох повернутих прямокутників (довжина × ширина кузова), нормаль — уздовж найменшого перекриття. */
function pnOBB(ax,az,ah,aL,aW,o){const bx=o.g.position.x,bz=o.g.position.z,bh=o.g.rotation.y,bL=(o.L||4.2)*.48,bW=(o.W||1.8)*.46,hL=aL*.48,hW=aW*.46;
 const dx=ax-bx,dz=az-bz;if(Math.abs(dx)>hL+hW+bL+bW||Math.abs(dz)>hL+hW+bL+bW)return null;
 const A=[[Math.sin(ah),Math.cos(ah)],[Math.cos(ah),-Math.sin(ah)],[Math.sin(bh),Math.cos(bh)],[Math.cos(bh),-Math.sin(bh)]];let best=1e9,bn=null;
 for(const[x,z]of A){const pa=hL*Math.abs(x*A[0][0]+z*A[0][1])+hW*Math.abs(x*A[1][0]+z*A[1][1]),pb=bL*Math.abs(x*A[2][0]+z*A[2][1])+bW*Math.abs(x*A[3][0]+z*A[3][1]),d=dx*x+dz*z,ov=pa+pb-Math.abs(d);
  if(ov<=0)return null;if(ov<best){best=ov;bn=d>=0?[x,z]:[-x,-z]}}return{n:bn,d:best}}
window.__obb=(a,b)=>pnOBB(a.g.position.x,a.g.position.z,a.g.rotation.y,a.L||4.2,a.W||1.8,b);

/* ---------- машини трафіку між собою: зіткнення за формою кузова (користувач, 6-й раз 21.12: «машини одна в одній після аварії») ----------
 Раніше машини міста дивились лише вперед по своїй смузі: після удару, ковзаючи (c.kv), в'їжджали в бік сусідньої й лишались у ній.
 Тепер кожен кадр: перетин прямокутників кузовів (pnOBB) з усіма машинами поруч → (1) обмін імпульсом уздовж нормалі (рівні маси;
 якщо інша — машина міста, вона отримує поштовх як від удару), (2) розведення кузовів на глибину перекриття: обидві машини міста — порівну,
 машина гравця, трамвай, поліція — не рухаються, відсувається лише ця. Перекриття після кроку = 0. */
function pnPk(q){if(q.pg)return q.pg;const M=MODELS[q[5]]||{L:4.2,W:1.8};return q.pg={g:{position:{x:q[0],z:q[1]},rotation:{y:q[2]}},L:M.L,W:M.W}}window.__pk=pnPk;window.__tramTick=(c,dt)=>tramTick(c,dt);
function pnCarSep(c){if(!c.ai||c.kind==='tram')return;const g=c.g,L=c.L||4.2,W=c.W||1.8;
 for(let it=0;it<2;it++){let any=false;for(const o of CARS){if(o===c||!o.g.visible)continue;const dx=o.g.position.x-g.position.x,dz=o.g.position.z-g.position.z;if(Math.abs(dx)>9+(o.L||4)/2||Math.abs(dz)>9+(o.L||4)/2)continue;
  const h=pnOBB(g.position.x,g.position.z,g.rotation.y,L,W,o);if(!h)continue;any=true;const nx=-h.n[0],nz=-h.n[1];/* n — від o до c; d = від c до o */
  const vc=c.kv?[c.kv[0],c.kv[1]]:[Math.sin(g.rotation.y)*(c.sp||0),Math.cos(g.rotation.y)*(c.sp||0)];const ov2=o.kv?o.kv:o===inCar&&o.vx!=null?[Math.sin(o.g.rotation.y)*o.vx,Math.cos(o.g.rotation.y)*o.vx]:[Math.sin(o.g.rotation.y)*(o.sp||0),Math.cos(o.g.rotation.y)*(o.sp||0)];
  const vrel=(vc[0]-ov2[0])*nx+(vc[1]-ov2[1])*nz;const mov=o.ai&&!o.cop&&o!==inCar&&o.kind!=='tram';
  if(vrel>.05){/* наближаються: гасимо зближення (непружно), половину — іншій машині */if(c.kv){c.kv[0]-=nx*vrel*(mov?.5:1);c.kv[1]-=nz*vrel*(mov?.5:1)}else if(c.ign>0&&vrel<3){/* розʼїжджається із затору (aiCar): лише розводимо кузови */}else if(vc[0]*nx+vc[1]*nz>.05){/* гальмує лише та, що сама їде в іншу: стоячу, в яку вʼїхали, не «глушимо» (затор car_jam 23.12: на злитті біля (−41, −553) машини глушили одна одну щокадру й стояли понад 90 с) */c.sp=0;c.stun=Math.max(c.stun||0,1.5)}
   /* поштовх з обертанням — лише справжній удар (від 3 м/с, ~11 км/год); дотик у заторі кузови лише розводить. Раніше вже з 0,8 м/с машину на злитті крутило впоперек смуги, і вона тримала перехрестя */
   if(mov&&vrel>3)pnCarKick(o,-nx,-nz,vrel*.5/.45,g.position.x+nx*L*.3,g.position.z+nz*L*.3);c.sepHit=(c.sepHit||0)+1}
  const push=h.d+.02,sh=mov?.5:1;g.position.x-=nx*push*sh;g.position.z-=nz*push*sh;if(mov){o.g.position.x+=nx*push*(1-sh);o.g.position.z+=nz*push*(1-sh)}}
  /* припарковані (не в CARS): нерухомі — відсувається лише ця машина */
  if(typeof PARKED!=='undefined')for(const q of PARKED){if(Math.abs(q[0]-g.position.x)>8||Math.abs(q[1]-g.position.z)>8)continue;const o=pnPk(q);
   const h=pnOBB(g.position.x,g.position.z,g.rotation.y,L,W,o);if(!h)continue;any=true;const nx=-h.n[0],nz=-h.n[1];const vc=c.kv?c.kv:[Math.sin(g.rotation.y)*(c.sp||0),Math.cos(g.rotation.y)*(c.sp||0)];const vr=vc[0]*nx+vc[1]*nz;
   if(vr>.05){if(c.kv){c.kv[0]-=nx*vr;c.kv[1]-=nz*vr}else if(c.ign>0&&vr<3){}else{c.sp=0;c.stun=Math.max(c.stun||0,1.5)}}g.position.x-=nx*(h.d+.02);g.position.z-=nz*(h.d+.02)}
  if(!any)break}}
