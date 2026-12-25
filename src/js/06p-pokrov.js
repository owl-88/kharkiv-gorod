/* ===== Бані храмів з частин OSM (Покровський собор і Озерянська церква, обхід «схожість місць» 25.12) =====
   Було: кожен ярус бані (OSM building:part, roof:shape=dome, без min_height) малювався як окремий будинок від землі —
   круглий стовп зі стінами храму і пласким верхом, цибулини (roof:shape=onion) — пласкими золотими шайбами. Тому три
   вежі Покровського собору виглядали синіми башнями з вікнами. Насправді (osvita.ua, «Архітектура Покровського собору»):
   «Кожна вежа — три восьмерики, поставлені один над одним (менший над більшим)», «заломи бань, їх високі й тонкі
   завершення». Тепер: ярус — восьмигранник від верху нижнього ярусу, угорі темний залом (колір даху OSM), що сходиться
   до наступного ярусу; цибулина — золота глава зі шпилем і хрестом на верху свого барабана. Висоти ярусів — з OSM.
   Автотест church_domes (predeploy, по всій мапі). */
const PKR={t:[],o:[],base:[]};window.__PKRL=PKR;
function pkC(o){let cx=0,cz=0;for(const q of o.p){cx+=q[0];cz+=q[1]}cx/=o.p.length;cz/=o.p.length;let r=0;for(const q of o.p)r=Math.max(r,Math.hypot(q[0]-cx,q[1]-cz));return[cx,cz,r]}
/* до побудови будинків: яруси й цибулини храмів (b.chu=1 з fixObhod) ховаємо зі звичайної забудови */
function pokrPrep(){for(const b of D.b){if(!b.part||b.chu!==1||b.hid||b.m)continue;const[cx,cz,r]=pkC(b);
  if(b.rs==='dome'){if(r>8){b.pkBase=1;PKR.base.push(b);continue}/* підкліть під усіма вежами (r 14,7 м) — лишається корпусом */
   b.hid=1;b.pkHid=1;Object.assign(b,{_cx:cx,_cz:cz,_r:r});PKR.t.push(b)}
  else if(b.rs==='onion'&&r<2.5){b.hid=1;b.pkHid=1;Object.assign(b,{_cx:cx,_cz:cz,_r:r});PKR.o.push(b)}}}
function pokrDomes(){const T=PKR.t,O=PKR.o;if(!T.length&&!O.length)return;const A=klAcc();
 /* низ частини: найвища нижча частина, що накриває центр (так OSM складає яруси без min_height) */
 const under=(o)=>{let b=0,g=null,gr=0;for(const q of D.b){if(q===o||!q.part||q.h>=o.h-.3||!pip(o._cx,o._cz,q.p))continue;b=Math.max(b,q.h);const rr=pkC(q)[2];if(rr>gr){gr=rr;g=q}}return[b,g]};
 const M8=new THREE.Matrix4(),R8=new THREE.Matrix4().makeRotationY(Math.PI/8);
 const mats={},key=c=>{const k='w'+c;if(!mats[k])mats[k]=churchMat(c,false,false);return k};
const dk=c=>{const k='d'+c;if(!mats[k])mats[k]=pbrMat?pbrMat(new THREE.Color(c).getHex(),{metalness:.45,roughness:.45}):mat(new THREE.Color(c).getHex());return k};
 mats.au=pbrMat?pbrMat(0xd9b13a,{roughness:.3,metalness:.9}):mat(0xd9b13a);
 let caps=0,nO=0;
 for(const o of T){const[b,g]=under(o);o._b=b;o._y=baseH((g||o).p)}
 for(const o of O){const[b,g]=under(o);o._b=b;o._y=baseH((g||o).p)}
 for(const o of T){const H=o.h-o._b;if(H<=.3)continue;const r=o._r;
  /* наступний ярус над цим (те саме коло) — до нього сходиться залом; інакше — шийка цибулини */
  const up=T.find(q=>q!==o&&Math.abs(q._b-o.h)<.4&&Math.hypot(q._cx-o._cx,q._cz-o._cz)<1.2);const on=O.find(q=>Math.hypot(q._cx-o._cx,q._cz-o._cz)<1.2&&Math.abs(q._b-o.h)<.4);
  const rn=up?up._r:on?Math.max(.45,on._r*.55):r*.3;const ch=Math.min(H*.42,Math.max(1,(r-rn)*1.5+.6)),dh=H-ch,Y=o._y+o._b;
  if(dh>.2){const ge=new THREE.CylinderGeometry(r,r,dh,8,1,true);const u=ge.attributes.uv,s=Math.min(1,dh/6.4);for(let i=0;i<u.count;i++){u.setX(i,u.getX(i)*32);u.setY(i,u.getY(i)*dh/s)}
   A.geo(key(o.c||'#f2efe6'),ge,M8.makeTranslation(o._cx,Y+dh/2,o._cz).multiply(R8))}
  /* залом: виступ карниза, опуклий схил, увігнута шийка до наступного ярусу */
  const pr=[[r*1.06,0],[r*1.05,.08],[r*.97,.22],[r*.82,.42],[rn+(r-rn)*.45,.62],[rn+(r-rn)*.12,.84],[rn,1]].map(([x,y])=>new THREE.Vector2(x,y*ch));
  A.geo(dk(o.rc||'#2a2f36'),new THREE.LatheGeometry(pr,8),M8.makeTranslation(o._cx,Y+dh,o._cz).multiply(R8));caps++}
 for(const o of O){/* барабан під цибулиною (частина без даху того ж кола) або залом ярусу — глава стоїть на ньому */
  const r=Math.max(o._r,.55),Y=o._y+o._b;const nk=r*.45,nh=r*.5;
  A.geo('au',new THREE.CylinderGeometry(nk,nk*1.1,nh,8,1,true),M8.makeTranslation(o._cx,Y+nh/2,o._cz));
  const k=r*2.3;const pr=[[nk,0],[r*.95,.18*k],[r*1.05,.33*k],[r*.92,.48*k],[r*.55,.66*k],[r*.2,.84*k],[r*.07,.95*k],[0,k]].map(([x,y])=>new THREE.Vector2(x,y));
  A.geo('au',new THREE.LatheGeometry(pr,12),M8.makeTranslation(o._cx,Y+nh,o._cz));
  const yb=Y+nh+k,cH=Math.max(1,r*1.3);A.geo('au',new THREE.BoxGeometry(.08,cH,.08),M8.makeTranslation(o._cx,yb+cH/2,o._cz));A.geo('au',new THREE.BoxGeometry(cH*.5,.07,.08),M8.makeTranslation(o._cx,yb+cH*.72,o._cz));nO++}
 const ms=A.done(mats,'Бані храму');for(const m of ms)m.userData.pkDome=1;
 window.__PKR={tiers:T.length,caps,onions:nO,meshes:ms.length,tris:ms.reduce((s,m)=>s+m.geometry.attributes.position.count/3,0)}}
