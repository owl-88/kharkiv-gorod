
/* ===== Квартира героя (30.12.2026, owl: «саму квартиру оставляем ту же самую, но делаем интерьер более детальным», «Бери всё»).
   Образец — 5 фото квартиры владельца (kharkiv-visual/kvartira-obrazets-2026-12-29), только как образец обстановки: планировка, 4-й этаж и зоны те же.
   Здесь: aptBuild (стены, полы, мебель), отражения в шкафу-купе и зеркале ванной (только рядом с героем), вид из окна на настоящий город с этажа героя,
   кот на диване, свет днём (из окон) и вечером (люстра, споты). Автотест — tools/test/kvartira.mjs; стены, двери и мерцание — interiors.mjs. */
const KV={mirrors:[],win:null,cat:null,lamps:[],wl:[],relightK:'',frame:0};window.__kv=KV;
/* развёртка по координатам мира (м): у всех стен и полов один шаг рисунка, без растяжек на коротких кусках */
function kvWUV(geo,ox,oy,oz){const p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;if(!uv)return geo;for(let i=0;i<p.count;i++){const x=p.getX(i)+ox,y=p.getY(i)+oy,z=p.getZ(i)+oz,ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
 if(ax>=ay&&ax>=az)uv.setXY(i,n.getX(i)>0?-z:z,y);else if(az>=ay)uv.setXY(i,n.getZ(i)>0?x:-x,y);else uv.setXY(i,x,-z)}uv.needsUpdate=true;return geo}
/* мягкая тень на холсте: прямоугольник с размытым краем (shadowBlur — работает и в Safari, где нет ctx.filter) */
function kvSoft(g,x,y,w,h,blur,a,col){g.save();g.shadowColor=`rgba(${col||'20,16,12'},${a})`;g.shadowBlur=blur;g.shadowOffsetX=10000;g.fillStyle='#000';g.fillRect(x-10000,y,w,h);g.restore()}
function kvRnd(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
/* полы с запечённым затенением у стен и под мебелью: один холст на комнату (без повторов рисунка) */
function kvFloorTex(kind,x0,z0,x1,z1,shadows){const PX=LITE?60:MOB?100:150,w=Math.round((x1-x0)*PX),h=Math.round((z1-z0)*PX),r=kvRnd(kind.length*977+Math.round(x0*31+z0*17));
 const t=canvasTex(w,h,(g)=>{const m=v=>v*PX;
  if(kind==='lam'){/* ламинат светлый серо-бежевый дуб, доски 1,38×0,19 м вдоль комнаты (к окну), стыки вразбежку */g.fillStyle='#8d806e';g.fillRect(0,0,w,h);const pw=.19,pl=1.38;
   for(let i=0;i*pw<x1-x0+pw;i++){let y=-r()*pl;while(y<z1-z0){const L=pl*(.75+r()*.25),v=r(),cr=160+v*24|0,cg=147+v*21|0,cb=127+v*17|0;const X=m(i*pw),Y=m(y),W_=m(pw)-1,Hh=m(L)-1;
     const gr=g.createLinearGradient(X,Y,X,Y+Hh);gr.addColorStop(0,`rgb(${cr},${cg},${cb})`);gr.addColorStop(.5,`rgb(${cr-6},${cg-6},${cb-5})`);gr.addColorStop(1,`rgb(${cr+5},${cg+4},${cb+3})`);g.fillStyle=gr;g.fillRect(X,Y,W_,Hh);
     g.save();g.beginPath();g.rect(X,Y,W_,Hh);g.clip();for(let k=0;k<14;k++){const gx=X+r()*W_,a=.05+r()*.1;g.strokeStyle=r()<.6?`rgba(95,80,60,${a})`:`rgba(230,220,200,${a})`;g.lineWidth=.6+r()*1.2;g.beginPath();g.moveTo(gx,Y);for(let s=0;s<=10;s++)g.lineTo(gx+Math.sin(s*.9+k)*m(.006)*(1+r()),Y+Hh*s/10);g.stroke()}
     if(r()<.25){const kx=X+W_*(.2+r()*.6),ky=Y+Hh*r();for(let q=4;q>0;q--){g.strokeStyle=`rgba(110,92,70,${.06*q})`;g.beginPath();g.ellipse(kx,ky,m(.008)*q,m(.03)*q,0,0,7);g.stroke()}}g.restore();y+=L}}}
  else if(kind==='tile'){/* плитка под дерево 20×80 см, светлая серо-бежевая, со швом (кухня и прихожая, как на фото) */g.fillStyle='#9a9489';g.fillRect(0,0,w,h);const tw=.8,th=.2;for(let j=0;j*th<z1-z0+th;j++){const off=((j*2+Math.round(z0/th))%3)*tw/3;for(let x=-off-((x0%tw)+tw)%tw;x<x1-x0;x+=tw){const v=r(),c=[194+v*16|0,186+v*15|0,172+v*14|0];
     const X=m(x)+1,Y=m(j*th)+1,W_=m(tw)-2,Hh=m(th)-2;g.fillStyle=`rgb(${c})`;g.fillRect(X,Y,W_,Hh);g.save();g.beginPath();g.rect(X,Y,W_,Hh);g.clip();for(let k=0;k<12;k++){const gy=Y+r()*Hh,a=.04+r()*.08;g.strokeStyle=r()<.5?`rgba(120,110,95,${a})`:`rgba(240,236,228,${a})`;g.lineWidth=.6+r();g.beginPath();g.moveTo(X,gy);for(let s=0;s<=12;s++)g.lineTo(X+W_*s/12,gy+Math.sin(s*.7+k*3)*m(.004));g.stroke()}
     const sh=g.createLinearGradient(X,Y,X+W_,Y+Hh);sh.addColorStop(0,'rgba(255,255,255,.06)');sh.addColorStop(1,'rgba(0,0,0,.05)');g.fillStyle=sh;g.fillRect(X,Y,W_,Hh);g.restore()}}}
  else if(kind==='bath'){/* керамогранит 60×60 серый, полированный, с разводами */g.fillStyle='#6f706f';g.fillRect(0,0,w,h);const s=.6;for(let j=0;j*s<z1-z0;j++)for(let i=0;i*s<x1-x0;i++){const v=r()*10;g.fillStyle=`rgb(${136+v|0},${137+v|0},${137+v|0})`;g.fillRect(m(i*s)+1,m(j*s)+1,m(s)-2,m(s)-2);
     g.save();g.beginPath();g.rect(m(i*s)+1,m(j*s)+1,m(s)-2,m(s)-2);g.clip();for(let k=0;k<26;k++){g.fillStyle=`rgba(${r()<.5?'255,255,255':'60,60,60'},${.03+r()*.04})`;g.beginPath();g.ellipse(m(i*s+r()*s),m(j*s+r()*s),m(.02+r()*.09),m(.01+r()*.05),r()*3,0,7);g.fill()}g.restore()}}
  /* затенение у стен (запечено, как от окружающего света) */const E=m(.16);for(const[a,b,c,d,ga]of[[0,0,w,E,1],[0,h-E,w,E,1],[0,0,E,h,1],[w-E,0,E,h,1]]){const gr=ga&&(c===w?g.createLinearGradient(0,b===0?0:h,0,b===0?E:h-E):g.createLinearGradient(a===0?0:w,0,a===0?E:w-E,0));gr.addColorStop(0,'rgba(30,24,18,.34)');gr.addColorStop(1,'rgba(30,24,18,0)');g.fillStyle=gr;g.fillRect(a,b,c,d)}
  /* тени под мебелью */for(const s of shadows||[]){const[sx0,sz0,sx1,sz1,bl,a,round]=s;if(round){g.save();g.shadowColor=`rgba(20,16,12,${a})`;g.shadowBlur=m(bl);g.shadowOffsetX=10000;g.beginPath();g.ellipse(m((sx0+sx1)/2-x0)-10000,m((sz0+sz1)/2-z0),m((sx1-sx0)/2),m((sz1-sz0)/2),0,0,7);g.fill();g.restore()}else kvSoft(g,m(sx0-x0),m(sz0-z0),m(sx1-sx0),m(sz1-sz0),m(bl),a)}
 });t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t}
/* обои: холст на всю высоту стены (v = y/H), затенение у пола и потолка запечено; по горизонтали повторяется */
function kvWallTex(kind,H){const t=canvasTex(kind==='dam'?256:128,512,(g,w,h)=>{const r=kvRnd(kind==='dam'?11:kind==='str'?23:37);
 if(kind==='dam'){/* светлые серо-бежевые обои с дамаском (как в комнате на фото): узор чуть светлее фона, с блеском */g.fillStyle='#cdc2b0';g.fillRect(0,0,w,h);for(let k=0;k<5000;k++){g.fillStyle=`rgba(${r()<.5?'255,255,250':'150,140,125'},.05)`;g.fillRect(r()*w,r()*h,1.5,1.5)}
  const mot=(cx,cy,s)=>{g.save();g.translate(cx,cy);g.scale(s,s);g.strokeStyle='rgba(236,229,216,.6)';g.fillStyle='rgba(228,220,206,.4)';g.lineWidth=2.2;for(const sx of[-1,1]){g.save();g.scale(sx,1);g.beginPath();g.moveTo(0,-40);g.bezierCurveTo(22,-34,26,-10,10,0);g.bezierCurveTo(26,10,22,34,0,40);g.stroke();g.beginPath();g.moveTo(0,-22);g.bezierCurveTo(12,-16,12,-4,4,0);g.bezierCurveTo(12,4,12,16,0,22);g.fill();g.beginPath();g.arc(16,-26,4,0,7);g.arc(16,26,4,0,7);g.fill();g.restore()}g.beginPath();g.ellipse(0,0,3,6,0,0,7);g.fill();g.restore()};
  for(let y=0;y<h+64;y+=128)for(let x=0;x<=w;x+=128){mot(x,y,.9);mot(x+64,y+64,.9)}}
 else if(kind==='str'){/* кухня: обои в горизонтальную полосу бежево-серые (как на фото) */let y=0;while(y<h){const bh=6+r()*26,v=r()*12;g.fillStyle=`rgb(${203+v|0},${196+v|0},${184+v|0})`;g.fillRect(0,y,w,bh);y+=bh}for(let k=0;k<4000;k++){g.fillStyle=`rgba(${r()<.5?'255,255,255':'120,110,100'},.06)`;g.fillRect(r()*w,r()*h,2,1)}}
 else{/* прихожая: ровная светлая краска с лёгкой фактурой */g.fillStyle='#e4e0d4';g.fillRect(0,0,w,h);for(let k=0;k<3000;k++){g.fillStyle=`rgba(${r()<.5?'255,255,255':'140,130,115'},.05)`;g.fillRect(r()*w,r()*h,2,2)}}
 const a=g.createLinearGradient(0,h,0,h*.93);a.addColorStop(0,'rgba(40,32,24,.3)');a.addColorStop(1,'rgba(40,32,24,0)');g.fillStyle=a;g.fillRect(0,h*.9,w,h*.1);const b=g.createLinearGradient(0,0,0,h*.08);b.addColorStop(0,'rgba(40,32,24,.16)');b.addColorStop(1,'rgba(40,32,24,0)');g.fillStyle=b;g.fillRect(0,0,w,h*.08)});
 t.repeat.set(1/(kind==='dam'?.53:.5),1/H);t.offset.set(0,0);return t}
/* плитка санузла: светлая «под мрамор» 60×30 глянцевая и тёмная «под бетон»; швы; в метрах через kvWUV */
function kvTileTex(dark){const t=canvasTex(512,256,(g,w,h)=>{const r=kvRnd(dark?5:9);g.fillStyle=dark?'#5d5e5e':'#a9aaaa';g.fillRect(0,0,w,h);for(let j=0;j<2;j++)for(let i=0;i<2;i++){const X=i*256+1,Y=j*128+1,W_=254,Hh=126,v=r()*8;g.fillStyle=dark?`rgb(${118+v|0},${119+v|0},${119+v|0})`:`rgb(${214+v|0},${215+v|0},${215+v|0})`;g.fillRect(X,Y,W_,Hh);g.save();g.beginPath();g.rect(X,Y,W_,Hh);g.clip();
 if(dark){for(let k=0;k<900;k++){g.fillStyle=`rgba(${r()<.5?'255,255,255':'40,40,40'},${.04+r()*.05})`;g.fillRect(X+r()*W_,Y+r()*Hh,1+r()*3,1+r()*3)}}else{for(let k=0;k<5;k++){g.strokeStyle=`rgba(150,150,155,${.25+r()*.3})`;g.lineWidth=.6+r()*1.4;g.beginPath();let x=X+r()*W_,y=Y+r()*Hh;g.moveTo(x,y);for(let s=0;s<7;s++){x+=(r()-.3)*60;y+=(r()-.5)*30;g.lineTo(x,y)}g.stroke()}const s=g.createLinearGradient(X,Y,X+W_,Y+Hh);s.addColorStop(0,'rgba(255,255,255,.12)');s.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=s;g.fillRect(X,Y,W_,Hh)}g.restore()}});t.repeat.set(1/1.2,1/.6);return t}
/* ткань дивана: рогожка, строчка квадратами ~30 см (как на фото) */
function kvSofaTex(){const t=canvasTex(256,256,(g,w,h)=>{const r=kvRnd(3);g.fillStyle='#7a6656';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){const v=r()*16-8;g.fillStyle=`rgba(${v>0?'255,240,220':'0,0,0'},${Math.abs(v)/90})`;g.fillRect(x,y,2,2)}g.strokeStyle='rgba(190,170,145,.55)';g.setLineDash([3,3]);g.lineWidth=1.2;for(let k=0;k<2;k++){g.beginPath();g.moveTo(0,k*128+2);g.lineTo(w,k*128+2);g.moveTo(k*128+2,0);g.lineTo(k*128+2,h);g.stroke()}g.setLineDash([])});t.repeat.set(1/.6,1/.6);return t}
/* абстрактный ковёр синий/серый/оранжевый «потёртый», с бахромой на коротких сторонах */
function kvRugTex(){return canvasTex(256,384,(g,w,h)=>{const r=kvRnd(41);const F=18;g.clearRect(0,0,w,h);g.fillStyle='#6f8193';g.fillRect(0,F,w,h-2*F);
 for(let k=0;k<700;k++){const y=F+r()*(h-2*F),c=[['54,78,110'],['120,138,150'],['170,178,182'],['92,108,128'],['205,205,200']][r()*5|0];g.fillStyle=`rgba(${c},${.25+r()*.4})`;g.fillRect(r()*w-20,y,20+r()*90,1+r()*3)}
 for(let k=0;k<420;k++){const cx=w*.5+(r()-.5)*w*.7,cy=h*.48+(r()-.5)*h*.55,d=Math.hypot((cx-w*.5)/w,(cy-h*.48)/h);if(r()<d*1.6)continue;g.fillStyle=`rgba(${r()<.6?'205,92,40':'226,140,70'},${.3+r()*.45})`;g.fillRect(cx-10,cy,10+r()*45,1+r()*4)}
 for(let k=0;k<260;k++){g.fillStyle=`rgba(235,232,224,${.2+r()*.3})`;g.fillRect(r()*w,F+r()*(h-2*F),4+r()*30,1)}
 g.fillStyle='rgba(30,40,55,.35)';g.fillRect(0,F,w,2);g.fillRect(0,h-F-2,w,2);for(let x=2;x<w;x+=5){g.strokeStyle='rgba(225,218,200,.95)';g.lineWidth=1.6;g.beginPath();g.moveTo(x,F);g.lineTo(x+(r()-.5)*2,F-F*(.7+r()*.3));g.moveTo(x,h-F);g.lineTo(x+(r()-.5)*2,h-F+F*(.7+r()*.3));g.stroke()}})}
/* фасад с ящиками и вырезами-ручками (тумба как Alex, комод, шкаф): рисунок на передней грани */
function kvFrontTex(rows,cols,kind,base){return canvasTex(256,256,(g,w,h)=>{g.fillStyle=base||'#f3f3f0';g.fillRect(0,0,w,h);const sh=g.createLinearGradient(0,0,w,h);sh.addColorStop(0,'rgba(255,255,255,.25)');sh.addColorStop(1,'rgba(0,0,0,.05)');g.fillStyle=sh;g.fillRect(0,0,w,h);g.strokeStyle='rgba(120,120,115,.75)';g.lineWidth=2;
 for(let i=1;i<rows;i++){const y=h*i/rows;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}for(let j=1;j<cols;j++){const x=w*j/cols;g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
 if(kind==='cut')for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const cx=w*(j+.5)/cols,cy=h*i/rows+2;g.fillStyle='#55534f';g.beginPath();g.ellipse(cx,cy,w/cols*.16,h/rows*.16,0,0,Math.PI);g.fill()}
 if(kind==='knob')for(let j=0;j<cols;j++){const cx=w*(j+.5)/cols+(j%2?-1:1)*w/cols*.36,cy=h*.14;g.fillStyle='#d9d9d5';g.beginPath();g.arc(cx,cy,5,0,7);g.fill();g.strokeStyle='#9a9a95';g.lineWidth=1;g.stroke()}})}
/* гладкий брусок со скруглёнными рёбрами (подлокотники, подушки, кондиционер) */
function kvRBox(SX,SY,SZ,rr){const b=Math.min(rr*.6,SZ/3,SX/4,SY/4),bs=b*.9,sx=SX-2*bs,sy=SY-2*bs,sz=SZ,r=Math.max(.001,Math.min(rr-bs,sx/2-.001,sy/2-.001)),s=new THREE.Shape(),x=-sx/2,y=-sy/2;s.moveTo(x+r,y);s.lineTo(x+sx-r,y);s.quadraticCurveTo(x+sx,y,x+sx,y+r);s.lineTo(x+sx,y+sy-r);s.quadraticCurveTo(x+sx,y+sy,x+sx-r,y+sy);s.lineTo(x+r,y+sy);s.quadraticCurveTo(x,y+sy,x,y+sy-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
 const g=new THREE.ExtrudeGeometry(s,{depth:sz-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b*.9,bevelSegments:2,curveSegments:3});g.translate(0,0,-(sz-2*b)/2);g.computeVertexNormals();return g}
function aptBuild(){if(APT.built)return;APT.built=true;const AX=APT.AX,AZ=APT.AZ;APT.y=TH(AX,AZ)+300;const Y=APT.y,H=APT.H=(S.home&&S.home.H)||2.7;const G=new THREE.Group();G.position.set(AX,Y,AZ);G.userData.dr=1;G.visible=false;scene.add(G);APT.G=G;APT.SEG=[];
 KV.mirrors=[];KV.lamps=[];KVLG.clear();KV.wl=[];KV.glass=[];KV.cat=null;KV.relightK='';KV.mspec=[];KV.keep=new Set();
 const L=o=>new THREE.MeshLambertMaterial(o),Ph=o=>new THREE.MeshPhongMaterial(o);
 const NR=Math.max(1,Math.min(3,(S.home&&S.home.rooms)||1));APT.X0=-3.6*(NR-1);APT.OW=6.6;APT.OD=5.4;
 // ---- материалы
 /* большие поверхности — попиксельный свет (Phong): у Lambert свет считается по вершинам, и пятно от люстры на полу из 4 вершин было бы плоским */const SP=o=>LITE?L(o):Ph(Object.assign({shininess:6,specular:0x101010},o));const WALL_R=SP({map:kvWallTex('dam',H),shininess:14,specular:0x1c1c1a}),WALL_K=SP({map:kvWallTex('str',H)}),WALL_H=SP({map:kvWallTex('pl',H)}),WALL_O=L({color:0xbdb8ae}),REV=SP({color:0xeeece6}),WH=L({color:0xf4f4f1}),WALL=WALL_R;
 const BT_L=(LITE?L:Ph)({map:kvTileTex(0),shininess:70,specular:0x2a2a2a}),BT_D=(LITE?L:Ph)({map:kvTileTex(1),shininess:30,specular:0x151515});
 const CHR=Ph({color:0xdfe3e6,shininess:120,specular:0xffffff}),ALU=Ph({color:0xb9bdc1,shininess:70,specular:0x777777}),DG=L({color:0x4a4d50}),GLS=Ph({color:0xbfdcef,transparent:true,opacity:.28,shininess:110,specular:0xffffff,side:THREE.DoubleSide,depthWrite:false});
 const MAR=Ph({map:canvasTex(256,256,(g,w,h)=>{const r=kvRnd(77);g.fillStyle='#ecebe8';g.fillRect(0,0,w,h);for(let k=0;k<9;k++){g.strokeStyle=`rgba(120,120,128,${.18+r()*.3})`;g.lineWidth=.5+r()*1.8;g.beginPath();let x=r()*w,y=r()*h;g.moveTo(x,y);for(let s=0;s<8;s++){x+=(r()-.5)*70;y+=(r()-.3)*50;g.lineTo(x,y)}g.stroke()}}),shininess:80,specular:0x333333});MAR.map.repeat.set(1/.8,1/.8);
 const zoneAt=(x,z)=>z<-.01||z>5.41||x>6.61||x<APT.X0-.01?'out':x<3.4?'room':z<2.8?'kit':x<5?'hall':'bath';
 const ZM={room:WALL_R,kit:WALL_K,hall:WALL_H,bath:BT_L,out:WALL_O};
 // ---- построение: бруски с развёрткой по метрам; материалы стен — по комнате, в которую смотрит грань
 const add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);G.add(o);return o};
 const box=(m,x,y,z,sx,sy,sz,w)=>{const g=new THREE.BoxGeometry(sx,sy,sz);if(w)kvWUV(g,x,y,z);return add(g,m,x,y,z)};
 const wallBox=(x,y,z,sx,sy,sz)=>{const g=kvWUV(new THREE.BoxGeometry(sx,sy,sz),x,y,z),ln=sx>=sz,f=(dx,dz)=>ZM[zoneAt(x+dx,z+dz)];
  const M=[ln?REV:f(sx/2+.05,0),ln?REV:f(-sx/2-.05,0),WH,REV,ln?f(0,sz/2+.05):REV,ln?f(0,-sz/2-.05):REV];return add(g,M,x,y,z)};
 const W=(x0,z0,x1,z1,th)=>{th=th||.12;APT.SEG.push([x0,z0,x1,z1,th]);/* стена режется только там, где по одну из сторон меняется комната (иначе стык двух брусков одного материала виден пунктиром) */const cut=(a,b,S_,f)=>{const p=[a];for(const s of S_)if(s>a+.05&&s<b-.05&&f(s))p.push(s+.03);/* шов на 3 см от оси стены-перегородки: он внутри неё, и луч по оси не проходит между брусками */p.push(b);return p};
  const chX=s=>[1,-1].some(d=>zoneAt(s-.05,z0+d*(th/2+.05))!==zoneAt(s+.05,z0+d*(th/2+.05))),chZ=s=>[1,-1].some(d=>zoneAt(x0+d*(th/2+.05),s-.05)!==zoneAt(x0+d*(th/2+.05),s+.05));
  if(z0===z1){const p=cut(Math.min(x0,x1),Math.max(x0,x1),[3.4,5.0],chX);for(let i=0;i<p.length-1;i++)wallBox((p[i]+p[i+1])/2,H/2,z0,p[i+1]-p[i],H,th)}
  else{const p=cut(Math.min(z0,z1),Math.max(z0,z1),[2.8],chZ);for(let i=0;i<p.length-1;i++)wallBox(x0,H/2,(p[i]+p[i+1])/2,th,H,p[i+1]-p[i])}};
 const foot=(x0,z0,x1,z1)=>APT.SEG.push([x0,z0,x1,z0,.02],[x1,z0,x1,z1,.02],[x1,z1,x0,z1,.02],[x0,z1,x0,z0,.02]);
 const quad=(m,x0,z0,x1,z1,y,down)=>{const g=new THREE.BufferGeometry(),P=[x0,y,z0,x0,y,z1,x1,y,z1,x1,y,z0];g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,down?-1:1,0,0,down?-1:1,0,0,down?-1:1,0,0,down?-1:1,0],3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,0,0,1,0,1,1],2));g.setIndex(down?[0,2,1,0,3,2]:[0,1,2,0,2,3]);return add(g,m,0,0,0)};
 // ---- полы (запечённые тени) и натяжные потолки (затенение по краю)
 const SH={room:[[.06,2.52,1.04,4.7,.12,.55],[.08,4.72,1.94,5.36,.12,.65],[2.74,1.24,3.36,1.66,.07,.5],[2.82,1.96,3.36,2.94,.07,.55],[.92,.08,1.62,.26,.1,.3],[2.17,5.0,3.03,5.36,.1,.22],[1.12,2.7,2.32,4.5,.25,.12]],
  kit:[[5.88,.03,6.58,2.12,.05,.6],[5.88,2.06,6.58,2.78,.07,.6],[4.22,1.12,4.78,1.68,.14,.5,1],[4.28,.52,4.72,.98,.18,.22,1],[4.28,1.82,4.72,2.28,.18,.22,1]],
  hall:[[3.42,4.32,3.95,5.3,.06,.6]],bath:[[5.06,2.83,5.94,3.37,.05,.5],[5.72,2.8,6.6,3.76,.05,.5],[5.88,4.8,6.32,5.38,.08,.45]]};
 const FM=(kind,x0,z0,x1,z1,sh)=>{const m=SP({map:kvFloorTex(kind,x0,z0,x1,z1,sh),shininess:kind==='bath'?60:kind==='tile'?30:22,specular:kind==='bath'?0x3a3a3a:0x1e1e1c});quad(m,x0,z0,x1,z1,.01);return m};
 FM('lam',0,0,3.4,5.4,SH.room);FM('tile',3.4,0,6.6,2.8,SH.kit);FM('tile',3.4,2.8,5.0,5.4,SH.hall);FM('bath',5.0,2.8,6.6,5.4,SH.bath);
 const VIG=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(const[x,y,ww,hh,a,b,c,d]of[[0,0,w,14,0,0,0,14],[0,h-14,w,14,0,h,0,h-14],[0,0,14,h,0,0,14,0],[w-14,0,14,h,w,0,w-14,0]]){const gr=g.createLinearGradient(a,b,c,d);gr.addColorStop(0,'rgba(150,145,138,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x,y,ww,hh)}});VIG.wrapS=VIG.wrapT=THREE.ClampToEdgeWrapping;
 const CEIL=SP({color:0xf6f5f1,map:VIG,emissive:0x141412,shininess:3}),CEILB=Ph({color:0xf8f8f8,map:VIG,shininess:120,specular:0x666666,emissive:0x161616});
 quad(CEIL,0,0,3.4,5.4,H,1);/* стык потолков — над стеной z 2,8 (до 2,86), а не по её оси: луч вверх у стены не проходит в щель */quad(CEIL,3.4,0,6.6,2.86,H,1);quad(CEIL,3.4,2.86,5.0,5.4,H,1);quad(CEILB,5.0,2.86,6.6,5.4,H,1);
 // ---- стены (наружные и перегородки с проёмами — как было)
 W(0,0,.9,0);W(2.5,0,4.3,0);W(5.5,0,6.6,0);W(0,5.4,3.8,5.4);W(4.7,5.4,6.6,5.4);if(NR>1){W(0,0,0,.5);W(0,1.4,0,5.4);wallBox(0,(2.2+H)/2,.95,.12,H-2.2,.9)}else W(0,0,0,5.4);W(6.6,0,6.6,5.4);
 /* купленные комнаты (2- и 3-комнатная): спальни 3,6×5,4 м слева от гостиной */
 const BEDS=[];for(let k=1;k<NR;k++){const x0=-3.6*k,x1=x0+3.6;FM('lam',x0,0,x1,5.4,[[x0+.9,3.1,x0+2.7,5.36,.12,.5],[x0+.04,1.78,x0+.67,3.42,.1,.5]]);quad(CEIL,x0,0,x1,5.4,H,1);W(x0,0,x0+1.0,0);W(x0+2.6,0,x1,0);wallBox(x0+1.8,(2.2+H)/2,0,1.6,H-2.2,.12);wallBox(x0+1.8,.45,0,1.6,.9,.12);W(x0,5.4,x1,5.4);
  if(k===NR-1)W(x0,0,x0,5.4);else{W(x0,0,x0,.5);W(x0,1.4,x0,5.4);wallBox(x0,(2.2+H)/2,.95,.12,H-2.2,.9)}
  KV.glass.push([x0+1.8,1.55,0,1.6,1.3]);box(WH,x0+1.8,.92,.1,1.7,.05,.28);kvRad(G,x0+1.5,x0+2.1,.16);
  box(L({color:0x7a5a40}),x0+1.8,.22,4.2,1.7,.36,2.1);box(L({color:0xf3f1ec}),x0+1.8,.47,4.25,1.6,.18,1.95);box(L({color:0x6a4a33}),x0+1.8,.7,5.3,1.75,.95,.08);for(const sx of[-.45,.45])add(kvRBox(.6,.12,.35,.05),L({color:0xffffff}),x0+1.8+sx,.6,5.03);box(L({color:k===1?0x5c7a99:0x8a6a8a}),x0+1.8,.57,3.8,1.62,.04,1.3);
  box(WH,x0+.35,1.1,2.6,.6,2.2,1.6);box(L({color:0xbdbdb8}),x0+.652,1.1,2.6,.004,2.0,.006);for(const dz of[-.06,.06])box(CHR,x0+.665,1.1,2.6+dz,.02,.3,.02);foot(x0+.05,1.8,x0+.65,3.4);foot(x0+.95,3.15,x0+2.65,5.34);
  KV.lamps.push(kvLamp(G,'bed'+k,x0+1.8,H-.05,2.7,0xfff0d8,.8,7,'disc'));BEDS.push(['Кровать',x0+1.8,3.9]);kvCorn(G,WH,H,x0+.06,.06,x1-.06,5.34)}
 W(3.4,0,3.4,3.35);W(3.4,4.25,3.4,5.4);W(3.4,2.8,3.65,2.8);W(4.45,2.8,6.6,2.8);W(5.0,2.8,5.0,3.6);W(5.0,4.35,5.0,5.4);
 for(const[x,z,sx,sz]of[[.9+.8,0,1.6,.2],[4.9,0,1.2,.2],[4.25,5.4,.9,.2],[3.4,3.8,.12,.9],[4.05,2.8,.8,.12],[5.0,3.97,.12,.75]])wallBox(x,(2.2+H)/2,z,sx,H-2.2,sz);
 wallBox(4.25,2.14,5.4,.9,.14,.12);
 // ---- санузел: тёмная плитка «под бетон» за умывальником (до 1,6 м) и на задней стене душа; остальное — светлая плитка гранями стен
 box(BT_D,5.45,.8,2.87,.9,1.6,.01,1);box(BT_D,6.25,H/2,2.87,.7,H,.01,1);
 // ---- плинтусы и карниз (в комнате — ступенчатый, белый, как на фото)
 {const PL=L({color:0xd5ccbc}),PW=L({color:0xefede8}),pl=(m,x0,z0,x1,z1,nx,nz)=>{const h=.07,d=.014;if(x0===x1)box(m,x0+nx*d/2,h/2,(z0+z1)/2,d,h,Math.abs(z1-z0));else box(m,(x0+x1)/2,h/2,z0+nz*d/2,Math.abs(x1-x0),h,d)};
  pl(PL,.06,.06,.9,.06,0,1);pl(PL,2.5,.06,3.34,.06,0,1);pl(PL,3.34,.06,3.34,1.2,-1,0);pl(PL,3.34,2.96,3.34,3.33,-1,0);pl(PL,3.34,4.27,3.34,5.34,-1,0);pl(PL,1.94,5.34,3.34,5.34,0,-1);if(NR>1){pl(PL,.06,.06,.06,.5,1,0);pl(PL,.06,1.4,.06,2.5,1,0)}else pl(PL,.06,.06,.06,2.5,1,0);pl(PL,.06,4.7,.06,5.34,1,0);
  pl(PW,3.46,.06,4.3,.06,0,1);pl(PW,5.5,.06,5.88,.06,0,1);pl(PW,3.46,.06,3.46,2.74,1,0);pl(PW,3.46,2.74,3.65,2.74,0,-1);pl(PW,4.45,2.74,5.88,2.74,0,-1);
  pl(PW,3.46,2.86,3.46,3.33,1,0);pl(PW,3.46,2.86,3.65,2.86,0,1);pl(PW,4.45,2.86,4.94,2.86,0,1);pl(PW,4.94,2.86,4.94,3.58,-1,0);pl(PW,4.94,4.37,4.94,5.34,-1,0);pl(PW,4.7,5.34,4.94,5.34,0,-1);
  kvCorn(G,WH,H,.06,.06,3.34,5.34)}
 return kvBuild2(G,{H,L,Ph,SP,box,add,quad,W,wallBox,foot,WH,REV,CHR,ALU,DG,GLS,MAR,BT_L,BT_D,WALL_R,BEDS,NR})}
function kvCorn(G,m,H,x0,z0,x1,z1){const w=x1-x0,d=z1-z0;/* ступени не вложены друг в друга (у каждой своя полоса от стены), иначе верхние грани совпадают */let p0=0;for(const[dd,hh]of[[.022,.095],[.048,.05],[.078,.022]]){const t=dd-p0,b=(x,z,sx,sz)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(sx,hh,sz),m);o.position.set(x,H-hh/2,z);G.add(o)};
 b(x0+w/2,z0+p0+t/2,w-2*p0,t);b(x0+w/2,z1-p0-t/2,w-2*p0,t);b(x0+p0+t/2,z0+d/2,t,d-2*dd);b(x1-p0-t/2,z0+d/2,t,d-2*dd);p0=dd}}
/* секционный белый радиатор (биметалл) под окном */
function kvRad(G,x0,x1,z){const m=new THREE.MeshLambertMaterial({color:0xf2f2ef}),n=Math.max(3,Math.round((x1-x0)/.08));for(let i=0;i<n;i++){const o=new THREE.Mesh(new THREE.BoxGeometry(.068,.52,.075),m);o.position.set(x0+(i+.5)*(x1-x0)/n,.43,z+.07);G.add(o)}
 for(const y of[.2,.66]){const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,.035,.05),m);o.position.set((x0+x1)/2,y,z+.07);G.add(o)}const p=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.2,8),new THREE.MeshPhongMaterial({color:0xe9e9e6,shininess:60}));p.position.set(x1+.03,.15,z+.07);G.add(p)}
/* светильник: источник света + светящийся плафон (включается вечером; в санузле и прихожей без окон — всегда) */
/* телефон і планшет (31.12, iPad: «Графика сбилась в квартире», вкладку викинуло й перезавантажило): кожне точкове світло — ще один цикл у шейдері кожного матеріалу квартири на кожен піксель. Було 11–12 світел; маленькі стельові точки однієї зони (3 на кухні, 2 у прихожій, 2 у санузлі) на телефоні світять одним спільним світлом посередині з сумарною яскравістю — 7–8 світел. Автотест perviy-zapusk --ipad */
const KVLG=new Map();
function kvLamp(G,name,x,y,z,col,I,dist,kind,always){const on=new THREE.MeshBasicMaterial({color:0xfff6e6}),fr=new THREE.MeshPhongMaterial({color:0xdcdcda,shininess:80});const gk=(MOB||LITE)&&(kind==='sq'||kind==='rnd')?name.replace(/[\d.\-]+$/,''):null,gq=gk&&KVLG.get(gk);let lt;if(gq&&gq.G===G){lt=gq.lt;gq.n++;gq.x+=x;gq.z+=z;lt.position.set(gq.x/gq.n,y-.12,gq.z/gq.n);gq.d=Math.max(gq.d,dist+Math.hypot(x-lt.position.x,z-lt.position.z));lt.distance=gq.d}else{lt=new THREE.PointLight(col,0,dist,1.6);lt.position.set(x,y-.12,z);G.add(lt);if(gk)KVLG.set(gk,{G,lt,n:1,x,z,d:dist})}const mk=(geo,m,px,py,pz)=>{const o=new THREE.Mesh(geo,m);o.position.set(px,py,pz);G.add(o);return o};
 if(kind==='disc'){mk(new THREE.CylinderGeometry(.22,.24,.06,24),on,x,y-.042,z);mk(new THREE.CylinderGeometry(.25,.25,.012,24),fr,x,y-.006,z)}
 else if(kind==='sq'){mk(new THREE.BoxGeometry(.1,.008,.1),on,x,y-.009,z);mk(new THREE.BoxGeometry(.15,.006,.15),fr,x,y-.003,z)}
 else if(kind==='rnd'){mk(new THREE.CylinderGeometry(.045,.045,.008,16),on,x,y-.009,z);mk(new THREE.CylinderGeometry(.065,.065,.006,16),fr,x,y-.003,z)}
 return{name,light:lt,mats:[on],I,always:!!always,col:new THREE.Color(col)}}
function kvBuild2(G,c){const{H,L,Ph,box,add,quad,foot,WH,REV,CHR,ALU,DG,GLS,MAR,BEDS}=c;const AX=APT.AX,AZ=APT.AZ;
 const cyl=(m,x,y,z,r0,r1,h,seg)=>add(new THREE.CylinderGeometry(r0,r1,h,seg||16),m,x,y,z),rb=(m,x,y,z,sx,sy,sz,r)=>add(kvRBox(sx,sy,sz,r),m,x,y,z);
 const tube=(m,pts,r,seg)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),seg||16,r,6,false),m,0,0,0);
 const WHM=L({color:0xf3f3f0}),PVC=L({color:0xf6f6f4}),SEAM=L({color:0xb8b8b3});
 // ================= КОМНАТА =================
 /* балконный блок: окно (слева) и дверь с нижней панелью, белый ПВХ: рамы, импосты, ручки; откосы белые; тюль и тёмно-синие шторы с волнами; карнизная шина */
 {const z=0,fr=(x0,x1,y0,y1)=>{for(const[a,b,cc,d]of[[x0,x0+.06,y0,y1],[x1-.06,x1,y0,y1],[x0,x1,y0,y0+.06],[x0,x1,y1-.06,y1]])box(PVC,(a+b)/2,(cc+d)/2,z,b-a,d-cc,.07)};
  c.wallBox(1.25,.41,0,.7,.82,.12);fr(.9,1.6,.82,2.2);box(PVC,1.25,1.51,z,.05,1.26,.06);KV.glass.push([1.075,1.51,0,.27,1.26],[1.425,1.51,0,.27,1.26]);box(WH,1.25,.84,.12,.78,.04,.24);
  fr(1.6,2.5,0,2.2);box(PVC,2.05,.47,0,.78,.84,.05);KV.glass.push([2.05,1.48,0,.78,1.36]);box(PVC,2.05,.9,z,.78,.05,.06);for(const x of[1.18,2.42]){box(CHR,x,1.25,.045,.02,.14,.02);box(CHR,x+(x<2?.025:-.025),1.31,.05,.05,.015,.015)}
  kvRad(G,.95,1.55,.06);
  const tul=new THREE.PlaneGeometry(1.75,2.5,40,1),tp=tul.attributes.position;for(let i=0;i<tp.count;i++)tp.setZ(i,Math.sin(tp.getX(i)*40)*.018);tul.computeVertexNormals();
  const TU=L({map:canvasTex(64,256,(g,w,h)=>{g.fillStyle='rgba(250,250,248,.62)';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=2){g.fillStyle=`rgba(255,255,255,${.1+Math.random()*.15})`;g.fillRect(x,0,1,h)}g.fillStyle='rgba(255,255,255,.4)';g.fillRect(0,h-6,w,6)}),transparent:true,side:THREE.DoubleSide,depthWrite:false});TU.map.repeat.set(6,1);
  add(tul,TU,1.7,1.31,.17);
  const CU=L({color:0x1d2c52,side:THREE.DoubleSide});for(const s of[-1,1]){const g=new THREE.PlaneGeometry(.5,2.56,24,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin((p.getX(i)+.25)*38)*.035+.035);g.computeVertexNormals();add(g,CU,1.7+s*1.03,1.3,.2)}
  box(WH,1.7,H-.025,.2,2.8,.025,.05);box(WH,1.7,H-.025,.14,2.8,.025,.04)}
 /* кондиционер на правой стене у окна */rb(L({color:0xf7f7f5}),3.23,H-.33,.75,.21,.28,.82,.05);box(L({color:0xd7d7d4}),3.12,H-.43,.75,.006,.04,.74);
 /* диван-кровать коричневый: короб на хромированных полозьях, сиденье со строчкой квадратами, спинка, расширяющиеся подлокотники */
 {const FA=c.SP({map:kvSofaTex(),shininess:4,specular:0x0c0c0c}),FD=c.SP({color:0x5a493c,shininess:4});box(FD,.53,.24,3.6,.9,.32,1.84,1);rb(FA,.62,.47,3.6,.76,.12,1.84,.04);
  const fa=FA;kvWUV(G.children[G.children.length-1].geometry,0,0,0);rb(fa,.24,.68,3.6,.3,.5,1.86,.07);for(const s of[-1,1]){const a=rb(fa,.53,.36,3.6+s*1.0,.96,.6,.18,.07);a.rotation.x=s*.04}
  for(const[x,z]of[[.12,2.62],[.92,2.62],[.12,4.58],[.92,4.58]])box(CHR,x,.04,z,.06,.08,.03);box(CHR,1.0,.05,2.62,.01,.06,.12);box(CHR,1.0,.05,4.58,.01,.06,.12);foot(.06,2.52,1.02,4.68)}
 /* ковёр с бахромой: отдельный слой над полом (автотест coplanar) */{const m=L({map:kvRugTex(),alphaTest:.5});box(m,1.72,.016,3.6,1.25,.008,1.9)}
 /* письменный стол вдоль стены: белая столешница со стеклом, тумба с 5 ящиками и вырезами, пуф, лампа */
 {box(WHM,3.07,.735,.95,.54,.03,1.42);box(Ph({color:0xd8efe6,transparent:true,opacity:.35,shininess:120,specular:0xffffff,depthWrite:false}),3.07,.756,.95,.53,.008,1.4);for(const z of[.28])for(const x of[2.83,3.31])box(WHM,x,.36,z,.035,.72,.035);
  const FT=L({map:kvFrontTex(5,1,'cut')});box([WHM,FT,WHM,WHM,WHM,WHM],3.07,.36,1.45,.54,.72,.36);/* ящики смотрят в комнату (−x) */
  cyl(L({color:0x1d2e55}),3.02,.2,.62,.18,.18,.4,20);cyl(L({color:0x15223f}),3.02,.405,.62,.17,.17,.01,20);
  {const LM=L({color:0xf4f4f2});cyl(LM,3.18,.765,.34,.07,.08,.02,16);tube(LM,[[3.18,.77,.34],[3.17,1.05,.35],[3.08,1.25,.4]],.008,10);const hd=add(new THREE.ConeGeometry(.06,.11,14,1,true),LM,3.03,1.23,.43);hd.rotation.z=.6}
  foot(2.78,.24,3.36,1.66)}
 /* комод (пеленальный): бортик сзади и по бокам, 4 ряда ящиков с вырезами; ТВ над ним */
 {const FT=L({map:kvFrontTex(4,2,'cut')});const b=box([FT,WHM,WHM,WHM,WHM,WHM],3.11,.43,2.45,.46,.82,.92);b.rotation.y=Math.PI;box(WHM,3.32,.9,2.45,.03,.14,.92);for(const z of[1.995,2.905])box(WHM,3.11,.88,z,.44,.1,.02);box(DG,3.11,.02,2.45,.42,.04,.88);foot(2.86,1.98,3.36,2.92);
  box(L({color:0x1c1c1e}),2.98,.865,2.6,.05,.012,.16)}
 {const TB=Ph({color:0x1b1c1e,shininess:30}),SC=Ph({map:canvasTex(64,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#16191d');gr.addColorStop(.45,'#0b0c0e');gr.addColorStop(.55,'#22262b');gr.addColorStop(1,'#08090a');g.fillStyle=gr;g.fillRect(0,0,w,h)}),shininess:140,specular:0x666666});
  box(DG,3.305,1.5,2.45,.07,.25,.3);box(TB,3.25,1.5,2.45,.04,.6,1.02);box(SC,3.228,1.5,2.45,.006,.57,.99);box(L({color:0xff3b2f,emissive:0x661010}),3.229,1.205,2.8,.004,.008,.008);tube(L({color:0xeeeeee}),[[3.3,1.2,2.45],[3.31,1.05,2.47],[3.31,.95,2.46]],.005,8)}
 /* шкаф на три секции с антресолью: швы, ручки-скобы, ящик внизу справа */
 {const FT=L({map:canvasTex(256,256,(g,w,h)=>{g.fillStyle='#f3f3f0';g.fillRect(0,0,w,h);g.strokeStyle='rgba(120,120,115,.8)';g.lineWidth=2;const yM=h*(1-(H-2.12)/H);g.beginPath();g.moveTo(0,h-yM);g.lineTo(w,h-yM);g.stroke();for(const x of[w/3,w*2/3]){g.beginPath();g.moveTo(x,0);g.lineTo(x,h-6);g.stroke()}g.beginPath();g.moveTo(w*2/3,h*.88);g.lineTo(w,h*.88);g.stroke();g.fillStyle='#9a9a95';g.fillRect(0,h-6,w,6)})});
  box([WHM,WHM,WHM,WHM,WHM,FT],1.0,(H-.006)/2,5.05,1.8,H-.006,.58);/* на 6 мм ниже потолка: верх не совпадает с карнизом */for(const[x,y]of[[.38,1.1],[.62,1.1],[1.24,1.1],[1.36,1.1],[.6,2.33],[1.0,2.33],[1.4,2.33]])box(CHR,x,y,4.745,.012,y>2?.12:.2,.012);box(CHR,1.67,.22,4.745,.12,.012,.012);foot(.1,4.74,1.92,5.36)}
 /* вешалка-стойка белая: две стойки, перекладина, нижняя полка, колёсики */
 {const RK=Ph({color:0xf0f0ee,shininess:50});for(const x of[2.22,2.98]){box(RK,x,.8,5.12,.02,1.5,.02);box(RK,x,.06,5.12,.02,.02,.4)}box(RK,2.6,1.55,5.12,.8,.02,.02);for(const z of[4.98,5.12,5.26])box(RK,2.6,.2,z,.76,.015,.015);for(const x of[2.22,2.98])for(const z of[4.94,5.3])cyl(DG,x,.025,z,.022,.022,.02,10);foot(2.2,4.92,3.0,5.32)}
 /* напольное зеркало в белой раме у окна */{const g=new THREE.Group();g.position.set(2.62,0,.42);g.rotation.y=-.5;G.add(g);const fm=L({color:0xf5f5f3}),mr=Ph({color:0xc2ccd2,shininess:140,specular:0xffffff});const b=(m,x,y,z,sx,sy,sz)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);o.position.set(x,y,z);g.add(o);return o};
  const f=new THREE.Group();f.position.set(0,.95,0);f.rotation.x=-.12;g.add(f);for(const[x,y,sx,sy]of[[-.24,0,.04,1.5],[.24,0,.04,1.5],[0,.73,.52,.04],[0,-.73,.52,.04]]){const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,.035),fm);o.position.set(x,y,0);f.add(o)}{const o=new THREE.Mesh(new THREE.BoxGeometry(.44,1.42,.01),mr);o.position.set(0,0,.004);f.add(o)}
  for(const x of[-.27,.27]){b(fm,x,.8,.12,.03,1.6,.03).rotation.x=.16}}
 /* люстра: чаша, изогнутые хромированные рожки, 5 плафонов-тюльпанов из матового стекла */
 {const cx=1.7,cz=2.7,lm=kvLamp(G,'room',cx,H-.32,cz,0xffe8c8,1.05,9,'none');const SH_=L({color:0xf3efe6,emissive:0xffe6c0,emissiveIntensity:0});lm.emi=[SH_];
  cyl(CHR,cx,H-.02,cz,.06,.07,.03,20);cyl(CHR,cx,H-.12,cz,.012,.012,.18,8);const prof=[];for(let i=0;i<=10;i++){const t=i/10;prof.push(new THREE.Vector2(.02+.075*Math.sin(t*1.7),-t*.16))}
  for(let k=0;k<5;k++){const a=k/5*6.283+.3,rr=k===4?.0:.26,ex=cx+Math.cos(a)*rr,ez=cz+Math.sin(a)*rr;if(k<4)tube(CHR,[[cx,H-.2,cz],[cx+Math.cos(a)*.12,H-.24,cz+Math.sin(a)*.12],[cx+Math.cos(a)*.24,H-.2,cz+Math.sin(a)*.24],[ex,H-.25,ez]],.008,12);
   const sh=add(new THREE.LatheGeometry(prof,14),SH_,ex,k===4?H-.3:H-.27,ez);if(k<4)sh.rotation.z=.12*Math.cos(a),sh.rotation.x=-.12*Math.sin(a)}
  KV.lamps.push(lm)}
 /* светлые карнизы штор уже есть; розетки и выключатели */{const SW=L({color:0xf8f8f6});for(const[x,y,z,ry]of[[3.33,.3,1.9,1],[3.33,.3,3.0,1],[3.33,1.0,3.24,1],[.07,.3,2.4,1]])box(SW,x,y,z,.012,.08,.08)}
 // ================= КУХНЯ =================
 {const xF=5.94,FT=L({map:kvFrontTex(1,4,'knob')}),UPF=L({map:kvFrontTex(1,4,'')}),ST=Ph({color:0xc9ccce,shininess:90,specular:0x999999}),BK=Ph({color:0x141414,shininess:60});
  /* нижние шкафы: цоколь, корпуса, фасады с ручками-кнопками; духовка; столешница под мрамор */box(DG,6.25,.04,1.07,.56,.08,2.0);box([FT,WHM,WHM,WHM,WHM,WHM],6.24,.47,1.07,.6,.78,2.0).rotation.y=Math.PI;/* фасад к −x */
  box(MAR,6.23,.88,1.07,.64,.04,2.04,1);box(MAR,6.53,1.2,1.07,.012,.6,2.04,1);
  {const OV=L({map:canvasTex(128,128,(g,w,h)=>{g.fillStyle='#b9bcbe';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=2){g.fillStyle=`rgba(255,255,255,${Math.random()*.08})`;g.fillRect(0,y,w,1)}g.fillStyle='#16181a';g.fillRect(14,34,w-28,h-48);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(18,38,w-36,8);g.fillStyle='#3a3c3e';g.fillRect(10,10,w-20,16);for(const x of[16,30,98,112]){g.fillStyle='#e6e6e3';g.beginPath();g.arc(x,18,5,0,7);g.fill()}g.fillStyle='#0d0d0d';g.fillRect(50,13,28,10);g.fillStyle='#d9dadc';g.fillRect(20,30,w-40,3)})});
   const o=box([OV,ST,ST,ST,ST,ST],6.2,.43,.8,.56,.58,.58);o.rotation.y=Math.PI;o.position.x=xF+.27-.012}
  /* газовая варочная: нержавейка, 4 конфорки, чугунные решётки */{box(ST,6.24,.9,.8,.5,.006,.56);for(const[dx,dz,r]of[[-.11,-.13,.045],[-.11,.13,.035],[.11,-.13,.035],[.11,.13,.055]]){cyl(BK,6.24+dx,.912,.8+dz,r,r,.014,16);cyl(Ph({color:0x2a2a2a}),6.24+dx,.905,.8+dz,r+.02,r+.02,.006,16)}
   for(const z of[.66,.94])for(const x of[6.04,6.44])box(BK,x,.93,z,.012,.012,.24);for(const x of[6.04,6.24,6.44])box(BK,x,.93,.8,.012,.012,.52);for(const z of[.54,1.06])box(BK,6.24,.93,z,.44,.012,.012);for(let k=0;k<4;k++)cyl(BK,5.97,.89,.6+k*.13,.014,.014,.02,10).rotation.z=Math.PI/2}
  /* мойка серая врезная, смеситель-гусак */{box(Ph({color:0x8a8d8f,shininess:40}),6.25,.906,1.6,.46,.006,.42);box(Ph({color:0x55585a}),6.25,.909,1.6,.36,.004,.32);tube(CHR,[[6.46,.9,1.86],[6.46,1.15,1.86],[6.42,1.28,1.86],[6.3,1.26,1.86],[6.27,1.12,1.86]],.012,16);box(CHR,6.47,.98,1.93,.03,.05,.04)}
  /* чайник, аэрогриль, кофеварка у окна */{const kt=L({color:0xe8c9c6});cyl(kt,6.3,.99,.25,.075,.085,.17,16);box(L({color:0xe9e9e7}),6.27,1.085,.25,.04,.02,.16);box(L({color:0x2b2b2b}),6.22,1.0,.46,.025,.12,.02);
   rb(L({color:0x1d1d1d}),6.28,1.03,.62,.28,.26,.26,.05);box(L({color:0x111111}),6.13,1.05,.62,.006,.12,.18);rb(L({color:0xf1f1ef}),6.33,1.0,1.18,.18,.2,.16,.03)}
  /* верхние шкафы до потолка, без ручек; над варкой — короче, под ним вытяжка */box([UPF,WHM,WHM,WHM,WHM,WHM],6.37,(1.5+H)/2,.3,.34,H-1.5,.48).rotation.y=Math.PI;box([UPF,WHM,WHM,WHM,WHM,WHM],6.37,(1.62+H)/2,.8,.34,H-1.62,.52).rotation.y=Math.PI;box(ST,6.36,1.58,.8,.36,.06,.5);box([UPF,WHM,WHM,WHM,WHM,WHM],6.37,(1.5+H)/2,1.57,.34,H-1.5,1.02).rotation.y=Math.PI;
  for(const z of[.545,1.065,1.575])box(SEAM,6.198,(1.5+H)/2,z,.004,H-1.55,.006);
  /* холодильник */{const FR=Ph({color:0xcdd1d4,shininess:70,specular:0x888888}),FD=Ph({color:0xd6dadd,shininess:90,specular:0x999999}),RB=L({color:0x3a3c3e});
   box(FR,6.23,.94,2.42,.58,1.82,.62);box(RB,5.95,.02,2.42,.04,.04,.6);box(FD,5.92,.37,2.42,.04,.66,.62);box(FD,5.92,1.29,2.42,.04,1.1,.62);box(RB,5.925,.715,2.42,.03,.02,.6);for(const[y,h]of[[.45,.32],[1.2,.55]]){box(CHR,5.88,y,2.67,.02,h,.025);for(const dy of[-h/2+.02,h/2-.02])box(CHR,5.895,y+dy,2.67,.03,.02,.02)}box(L({color:0x9fd8ff,emissive:0x1a3a55}),5.899,1.6,2.26,.002,.05,.08)}
  foot(5.9,.06,6.54,2.74)}
 /* окно кухни: рама с двумя створками, рулонные шторы бежевые, подоконник, радиатор; стена под окном */
 {c.wallBox(4.9,.4,0,1.2,.8,.12);box(WH,4.9,.82,.11,1.32,.04,.3);const fr=(x0,x1,y0,y1)=>{for(const[a,b,cc,d]of[[x0,x0+.06,y0,y1],[x1-.06,x1,y0,y1],[x0,x1,y0,y0+.06],[x0,x1,y1-.06,y1]])box(PVC,(a+b)/2,(cc+d)/2,0,b-a,d-cc,.07)};fr(4.3,5.5,.8,2.2);box(PVC,4.9,1.5,0,.06,1.3,.07);KV.glass.push([4.6,1.5,0,.54,1.28],[5.2,1.5,0,.54,1.28]);
  const BL=L({map:canvasTex(64,128,(g,w,h)=>{g.fillStyle='#d9d2c4';g.fillRect(0,0,w,h);for(let k=0;k<1500;k++){g.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'120,110,95'},.07)`;g.fillRect(Math.random()*w,Math.random()*h,2,1)}g.fillStyle='#c8c0b0';g.fillRect(0,h-6,w,6)}),side:THREE.DoubleSide});
  for(const x of[4.6,5.2]){box(PVC,x,2.15,.09,.56,.06,.06);box(BL,x,1.86,.075,.54,.56,.004);box(CHR,x,1.57,.075,.54,.012,.012)}kvRad(G,4.6,5.2,.06)}
 /* круглый стол под мрамор на «тюльпане», стулья «Имс» (оболочка, подушка, проволочные ножки), хромированный шар на тросе */
 {const t=cyl(MAR,4.5,.74,1.4,.45,.45,.03,32);cyl(WH,4.5,.36,1.4,.05,.07,.7,16);cyl(WH,4.5,.02,1.4,.24,.25,.04,24);
  for(const[x,z,ry]of[[4.5,.72,0],[4.5,2.08,Math.PI]]){/* стул «Имс»: белая гнутая оболочка (сиденье и спинка одной дугой), подушка, буковые ножки с проволочной связью */const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;G.add(g);const sm=Ph({color:0xf6f6f4,shininess:50,specular:0x333333}),cu=L({color:0xe6e2da}),wd=L({color:0xc89f6e}),wi=Ph({color:0x2a2a2a,shininess:60});
   const sh=new THREE.Shape();sh.moveTo(-.2,0);sh.quadraticCurveTo(-.235,0,-.235,.04);sh.lineTo(-.235,.08);sh.quadraticCurveTo(0,.11,.235,.08);sh.lineTo(.235,.04);sh.quadraticCurveTo(.235,0,.2,0);sh.closePath();
   const prof=[];for(let i=0;i<=12;i++){const t=i/12,a=t*Math.PI*.62;prof.push([-.21+(t<.5?0:Math.sin((t-.5)*2)*.0),.46+Math.max(0,t-.45)*.75,t<.45?-.2+t*.9:.2*0+.205-Math.max(0,t-.45)*.05])}
   const seat=new THREE.Mesh(kvRBox(.46,.05,.44,.03),sm);seat.position.set(0,.45,-.01);g.add(seat);const bk=new THREE.Mesh(kvRBox(.46,.34,.04,.03),sm);bk.position.set(0,.66,.2);bk.rotation.x=-.18;g.add(bk);
   const cs=new THREE.Mesh(kvRBox(.38,.035,.36,.015),cu);cs.position.set(0,.49,-.02);g.add(cs);
   for(const[a2,b2]of[[.17,.15],[-.17,.15],[.17,-.17],[-.17,-.17]]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.013,.01,.45,8),wd);l.position.set(a2,.215,b2);l.rotation.set(-Math.sign(b2)*.12,0,Math.sign(a2)*.12);g.add(l)}
   for(const r2 of[.785,-.785]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.42,5),wi);w.position.set(0,.2,-.01);w.rotation.set(Math.PI/2,0,r2);g.add(w)}}
  const lm=kvLamp(G,'kit',4.5,H-.75,1.4,0xffffff,.8,6,'none');const ball=add(new THREE.SphereGeometry(.12,20,14),Ph({color:0xc9ccd0,shininess:150,specular:0xffffff}),4.5,H-.72,1.4);add(new THREE.CylinderGeometry(.06,.06,.012,16,1,true),new THREE.MeshBasicMaterial({color:0xfff2dc,side:THREE.DoubleSide}),4.5,H-.83,1.4);lm.mats.push(G.children[G.children.length-1].material);
  box(CHR,4.5,H-.3,1.4,.004,.6,.004);cyl(CHR,4.5,H-.01,1.4,.04,.04,.02,14);KV.lamps.push(lm);foot(4.12,1.02,4.88,1.78)}
 for(const[x,z]of[[4.0,.6],[5.2,.6],[5.2,2.0]])KV.lamps.push(kvLamp(G,'kit'+x+z,x,H,z,0xfff4e4,.25,4,'sq'));
 // ================= ПРИХОЖАЯ =================
 /* шкаф-купе: корпус, две зеркальные двери в алюминиевой раме, профили сверху и снизу (зеркало — KV.mspec hall) */
 {const X=3.93,z0=4.34,z1=5.26,zc=(z0+z1)/2;box(WHM,(3.46+X)/2,H/2,zc,X-3.46,H,z1-z0);for(const[y,h]of[[H-.04,.08],[.04,.08]])box(ALU,X+.012,y,zc,.024,h,z1-z0+.02);for(const z of[z0+.01,zc,z1-.01])box(ALU,X+.016,H/2,z,.03,H-.16,.026);
  KV.mspec.push({name:'hall',x:X+.008,y:H/2,z:zc,w:z1-z0-.04,h:H-.16,ry:Math.PI/2});foot(3.46,z0,X+.02,z1)}
 /* выключатель у входной двери, светильники круглые точечные */box(L({color:0xf8f8f6}),4.86,1.0,5.33,.08,.08,.012);for(const z of[3.3,4.6])KV.lamps.push(kvLamp(G,'hall'+z,4.45,H,z,0xfff6ea,.45,4.5,'rnd',1));
 // ================= ДВЕРИ =================
 const DR=(x,z,ry)=>{const d=new THREE.Group();d.position.set(x,0,z);d.rotation.y=ry;d.userData.door=1;G.add(d);const b=(m,x0,x1,y0,y1,z0,z1)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);d.add(o);return o};return[d,b]};
 const OAK=(gl)=>canvasTex(128,256,(g,w,h)=>{const r=kvRnd(gl?71:73);g.fillStyle='#b9b5ad';g.fillRect(0,0,w,h);for(let k=0;k<70;k++){const x=r()*w,a=.05+r()*.12;g.strokeStyle=r()<.6?`rgba(110,104,95,${a})`:`rgba(240,238,232,${a})`;g.lineWidth=.6+r()*1.4;g.beginPath();g.moveTo(x,0);for(let s=0;s<=16;s++)g.lineTo(x+Math.sin(s*.8+k)*2,h*s/16);g.stroke()}
  if(gl==='in'){g.strokeStyle='rgba(95,90,82,.55)';g.lineWidth=1.2;for(let k=1;k<9;k++){const y=h*k/9;g.beginPath();g.moveTo(8,y+(k%2?10:-10));g.lineTo(w-8,y);g.stroke()}g.strokeStyle='rgba(95,90,82,.5)';g.strokeRect(6,6,w-12,h-12)}
  if(gl==='glass'){g.fillStyle='#1c1d20';for(const y of[.2,.42,.64,.86])g.fillRect(w*.62,h*y,w*.24,h*.035)}});
 {/* входная металлическая дверь, изнутри МДФ «серый дуб» с фрезеровкой: наличник, полотно, глазок, ручка-нажим, поворотник */const OKm=L({map:OAK('in')}),FRm=L({map:OAK(0)});
  const[d,b]=DR(4.25,5.34,Math.PI);b(OKm,-.44,.44,.01,2.03,-.05,-.01);b(FRm,-.51,-.44,0,2.1,-.03,.02);b(FRm,.44,.51,0,2.1,-.03,.02);b(FRm,-.51,.51,2.03,2.1,-.03,.02);
  {const ph=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,.025,10),CHR);ph.rotation.x=Math.PI/2;ph.position.set(0,1.55,.0);d.add(ph)}
  b(CHR,-.38,-.32,.96,1.08,-.01,.006);b(CHR,-.37,-.2,1.005,1.03,.006,.05);b(CHR,-.36,-.33,1.16,1.2,-.01,.012);b(CHR,-.355,-.335,.8,.84,-.01,.008)}
 {/* межкомнатные: серый дуб с чёрными стеклянными вставками (как на фото), открыты внутрь комнат; кухня — проём с наличником */const WD=L({map:OAK('glass')}),LW=L({map:OAK(0)});
  {const[,b]=DR(3.34,3.8,-Math.PI/2);for(const s of[-1,1])b(LW,s*.45-(s<0?.07:0),s*.45+(s>0?.07:0),0,2.27,0,.015);b(LW,-.52,.52,2.2,2.27,0,.015);b(WD,.37,.41,.01,2.19,.03,.88);b(CHR,.33,.37,1.0,1.03,.75,.82);b(CHR,.41,.45,1.0,1.03,.75,.82);APT.SEG.push([2.46,4.19,3.32,4.19,.05])}
  {const[,b]=DR(5.075,3.975,Math.PI/2);for(const s of[-1,1])b(LW,s*.375-(s<0?.07:0),s*.375+(s>0?.07:0),0,2.27,0,.015);b(LW,-.445,.445,2.2,2.27,0,.015);b(WD,-.425,-.385,.01,2.19,.02,.77);b(CHR,-.385,-.345,1.0,1.03,.64,.71);b(CHR,-.465,-.425,1.0,1.03,.64,.71);APT.SEG.push([5.09,4.38,5.85,4.38,.05])}
  const CS=(x0,x1,y0,y1,z0,z1)=>box(LW,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0);
  CS(3.46,3.475,0,2.27,3.28,3.35);CS(3.46,3.475,0,2.27,4.25,4.32);CS(3.46,3.475,2.2,2.27,3.35,4.25);CS(4.925,4.94,0,2.27,3.53,3.6);CS(4.925,4.94,0,2.27,4.35,4.42);CS(4.925,4.94,2.2,2.27,3.6,4.35);
  for(const z of[2.7325,2.8675])CS(3.58,3.65,0,2.27,z-.0075,z+.0075),CS(4.45,4.52,0,2.27,z-.0075,z+.0075),CS(3.65,4.45,2.2,2.27,z-.0075,z+.0075)}
 // ================= САНУЗЕЛ =================
 {const DK=L({map:canvasTex(128,128,(g,w,h)=>{g.fillStyle='#46484b';g.fillRect(0,0,w,h);for(let k=0;k<1400;k++){g.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'0,0,0'},.06)`;g.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*4,1)}g.strokeStyle='#2a2c2e';g.lineWidth=2;g.beginPath();g.moveTo(0,h*.42);g.lineTo(w,h*.42);g.stroke()})}),SAN=Ph({color:0xf7f7f5,shininess:90,specular:0x555555});
  /* тумба тёмная «под бетон» с двумя ящиками и круглыми белыми ручками, белая раковина с бортом */box([DK,DK,DK,DK,DK,DK],5.5,.47,3.1,.8,.78,.46);for(const y of[.62,.3])cyl(SAN,5.5,y,3.336,.018,.018,.012,12).rotation.x=Math.PI/2;cyl(CHR,5.3,.04,3.25,.02,.02,.08,8);cyl(CHR,5.7,.04,3.25,.02,.02,.08,8);
  rb(SAN,5.5,.9,3.12,.82,.1,.5,.03);box(Ph({color:0xe4e4e2,shininess:60}),5.5,.953,3.14,.52,.006,.3);cyl(L({color:0x777777}),5.5,.957,3.12,.02,.02,.004,10);cyl(CHR,5.5,1.03,2.96,.022,.025,.14,12);box(CHR,5.5,1.1,3.02,.025,.025,.12);box(CHR,5.5,1.12,2.94,.02,.05,.04);
  KV.mspec.push({name:'bath',x:5.5,y:1.7,z:2.89,w:.8,h:.72,ry:0});box(Ph({color:0x9da3a6}),5.5,1.7,2.882,.82,.74,.008);box(new THREE.MeshBasicMaterial({color:0xf4fbff}),5.5,1.99,2.896,.66,.07,.004);box(WH,5.95,1.2,2.888,.08,.16,.012);for(const y of[1.16,1.24])box(L({color:0xdadad8}),5.95,y,2.895,.04,.04,.004);
  /* душевая кабина: поддон-мозаика, алюминиевая рама, стекло, раздвижные двери, тропический душ */const BTM=L({map:canvasTex(128,128,(g,w,h)=>{for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){const v=120+Math.random()*50|0;g.fillStyle=`rgb(${v},${v},${v+2})`;g.fillRect(x,y,7,7)}g.fillStyle='#2b2b2b';g.fillRect(56,56,16,16)})});const sx0=5.75,sz1=3.72;box(BTM,6.17,.08,3.26,.84,.16,.9);
  for(const[x,z,a,b]of[[sx0,3.26,.008,.9],[6.17,sz1,.84,.008]]){box(GLS,x,1.15,z,a,1.95,b);box(ALU,x,2.13,z,a+.025,.05,b+.025);box(ALU,x,.18,z,a+.025,.04,b+.025)}for(const[x,z]of[[sx0,2.84],[sx0,sz1],[6.53,sz1],[6.15,sz1],[6.3,sz1]])box(ALU,x,1.15,z,.03,1.95,.03);
  box(CHR,6.5,1.4,3.1,.02,1.3,.02);box(CHR,6.38,2.05,3.1,.24,.015,.015);cyl(CHR,6.27,2.03,3.1,.12,.12,.015,20);box(CHR,6.5,1.0,3.1,.08,.06,.12);tube(L({color:0x9a9ea1}),[[6.5,1.0,3.05],[6.4,.75,3.1],[6.45,1.2,3.15],[6.5,1.38,3.1]],.008,12);
  /* бойлер вертикальный, трубы к нему */{const b=cyl(SAN,6.32,1.78,4.05,.2,.2,1.2,24);for(const y of[1.18,2.38]){const c2=add(new THREE.SphereGeometry(.2,24,8,0,6.29,0,Math.PI/2),SAN,6.32,y,4.05);if(y<2)c2.rotation.x=Math.PI;c2.scale.y=.25}box(L({color:0x777a7d}),6.45,.6,4.3,.02,1.0,.02);box(L({color:0x777a7d}),6.42,.6,4.24,.02,1.0,.02)}
  /* унитаз у правой стены, люк инсталляции над ним */box(SAN,6.1,.2,5.08,.36,.4,.45);{const s=cyl(SAN,6.1,.42,4.95,.19,.17,.08,22);s.scale.z=1.25;box(SAN,6.1,.7,5.27,.38,.55,.12);rb(SAN,6.1,.47,4.97,.38,.03,.46,.012)}box(WH,6.1,1.1,5.325,.3,.22,.01);
  /* полотенцесушитель у двери */for(const y of[.9,1.1,1.3])box(CHR,5.35,y,5.3,.5,.025,.025);for(const x of[5.1,5.6])box(CHR,x,1.1,5.3,.025,.45,.025);
  for(const[x,z]of[[5.35,3.3],[6.1,4.5]])KV.lamps.push(kvLamp(G,'bath'+x,x,H,z,0xfff6ea,.55,4,'sq',1));
  APT.SEG.push([sx0,2.8,sx0,sz1,.06],[sx0,sz1,6.6,sz1,.06],[5.1,3.34,5.9,3.34,.04],[5.9,4.85,6.4,4.85,.05])}
 // стёкла окон (прозрачные, после всего)
 for(const[x,y,z,w,h]of KV.glass)add(new THREE.PlaneGeometry(w,h),GLS,x,y,z);
 // интерактив: диван — сон; холодильник — еда; шкаф — одежда; дверь — выйти (как было)
 /* площадь за словами владельца — 39 м²: план 6,6×5,4 м пропорционально увеличен */APT.K=Math.sqrt(39/(6.6*5.4));const zz=(name,x,z,acts)=>Z.push({apt:1,name,x:AX+x*APT.K,z:AZ+z*APT.K,acts});for(const[n2,x2,z2]of BEDS)zz(n2,x2,z2,[['Поспати до ранку',0,{fn:aptSleep}]]);
 zz('Диван-ліжко',1.2,3.6,[['Поспати до ранку',0,{fn:aptSleep}],['Подрімати 2 години',0,{fn:()=>{skip(120);S.en=Math.min(100,S.en+25);sub('Подремали. Силы +25.');save()}}]]);
 zz('Холодильник',5.6,2.3,[['Поесть дома',0,{fn:()=>{S.fo=Math.min(100,S.fo+45);skip(20);sub('Поели дома. Сытость +45.');save()}}],['Попить чаю',0,{fn:()=>{S.en=Math.min(100,S.en+5);skip(10);sub('Чай с печеньем.');save()}}]]);
 zz('Душ',5.9,4.0,[['Принять душ',0,{fn:()=>{skip(15);S.en=Math.min(100,S.en+10);sub('Приняли душ. Бодрость +10.');save()}}]]);zz('Шкаф',1.1,4.4,[['Переодеться',0,{fn:()=>heroMenu(()=>{closeMenu()})}]]);
 zz('Входная дверь',4.25,4.9,[['Выйти в подъезд',0,{fn:()=>{exitApt();podEnter('top')}}],['Сохранить игру',0,{fn:()=>{save();sub('Сохранено.')}}]]);
 kvFinish(G)}
/* ===== отражение: своё зеркало (как Reflector из примеров three.js r128: виртуальная камера, отражённая плоскостью зеркала, и косая плоскость отсечения).
   Рисуется только когда герой рядом (≤3,2 м) и смотрит на зеркало; иначе — обычное блестящее стекло. На телефоне — меньше разрешение и через кадр, в упрощённом режиме выключено ===== */
function kvMirror(G,sp){const pw=MOB?(sp.h>1.5?256:320):(sp.h>1.5?384:512),ph=Math.round(pw*sp.h/sp.w*(sp.h>1.5?.5:1));const rt=LITE?null:new THREE.WebGLRenderTarget(pw,Math.max(64,ph),{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat});if(rt)rt.texture.encoding=THREE.sRGBEncoding;
 const tm=new THREE.Matrix4(),mat=rt?new THREE.ShaderMaterial({uniforms:{tDiffuse:{value:rt.texture},textureMatrix:{value:tm},tint:{value:new THREE.Color(.93,.95,.96)}},toneMapped:false,fog:false,
  vertexShader:'uniform mat4 textureMatrix;varying vec4 vUv;void main(){vUv=textureMatrix*vec4(position,1.0);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform sampler2D tDiffuse;uniform vec3 tint;varying vec4 vUv;void main(){vec4 b=texture2DProj(tDiffuse,vUv);gl_FragColor=vec4(b.rgb*tint,1.0);}'}):null;
 const off=new THREE.MeshPhongMaterial({color:0x9aa4aa,shininess:140,specular:0xffffff});const m=new THREE.Mesh(new THREE.PlaneGeometry(sp.w,sp.h),off);m.position.set(sp.x,sp.y,sp.z);m.rotation.y=sp.ry;m.userData.mirror=sp.name;G.add(m);
 return{name:sp.name,m,rt,mat,off,tm,on:false,renders:0,vc:new THREE.PerspectiveCamera(),c:new THREE.Vector3(sp.x,sp.y,sp.z),n:new THREE.Vector3(Math.sin(sp.ry),0,Math.cos(sp.ry))}}
const KVMR={P:new THREE.Vector3(),C:new THREE.Vector3(),N:new THREE.Vector3(),V:new THREE.Vector3(),T:new THREE.Vector3(),L:new THREE.Vector3(),RM:new THREE.Matrix4(),PL:new THREE.Plane(),CP:new THREE.Vector4(),Q:new THREE.Vector4(),FR:new THREE.Frustum(),PM:new THREE.Matrix4(),SP:new THREE.Sphere()};
function kvMirrorRender(M){const o=M.m,{P:p,C:c,N:n,V:v,T:t,L:l,RM:rm}=KVMR;o.updateMatrixWorld();p.setFromMatrixPosition(o.matrixWorld);c.setFromMatrixPosition(cam.matrixWorld);rm.extractRotation(o.matrixWorld);n.set(0,0,1).applyMatrix4(rm).normalize();v.subVectors(p,c);if(v.dot(n)>0)return false;
 v.reflect(n).negate().add(p);rm.extractRotation(cam.matrixWorld);l.set(0,0,-1).applyMatrix4(rm).add(c);t.subVectors(p,l).reflect(n).negate().add(p);const vc=M.vc;vc.position.copy(v);vc.up.set(0,1,0).applyMatrix4(rm).reflect(n);vc.lookAt(t);/* отражение — только сама квартира: дальняя плоскость 16 м (город за окном — картинка в 30 м, её видно и так) */vc.fov=cam.fov;vc.aspect=cam.aspect;vc.near=.05;vc.far=16;vc.updateProjectionMatrix();vc.updateMatrixWorld();
 M.tm.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);M.tm.multiply(vc.projectionMatrix);M.tm.multiply(vc.matrixWorldInverse);M.tm.multiply(o.matrixWorld);
 KVMR.PL.setFromNormalAndCoplanarPoint(n,p);KVMR.PL.applyMatrix4(vc.matrixWorldInverse);const cp=KVMR.CP.set(KVMR.PL.normal.x,KVMR.PL.normal.y,KVMR.PL.normal.z,KVMR.PL.constant),pm=vc.projectionMatrix,q=KVMR.Q;
 q.x=(Math.sign(cp.x)+pm.elements[8])/pm.elements[0];q.y=(Math.sign(cp.y)+pm.elements[9])/pm.elements[5];q.z=-1;q.w=(1+pm.elements[10])/pm.elements[14];cp.multiplyScalar(2/cp.dot(q));pm.elements[2]=cp.x;pm.elements[6]=cp.y;pm.elements[10]=cp.z+1-.003;pm.elements[14]=cp.w;
 const pv=P.visible,au=R.shadowMap.autoUpdate,wv=KV.win&&KV.win.m.visible;o.visible=false;P.visible=true;R.shadowMap.autoUpdate=false;const rtw=R.getRenderTarget();R.setRenderTarget(M.rt);R.clear();R.render(scene,vc);R.setRenderTarget(rtw);R.shadowMap.autoUpdate=au;P.visible=pv;o.visible=true;M.renders++;return true}
/* ===== вид из окна: настоящий город с 4-го этажа своего дома. Раз в 20 игровых минут (и при смене погоды) камера встаёт у фасада дома на высоте этажа и снимает город в текстуру;
   текстура висит за окнами в 30 м — с такого расстояния параллакс почти не виден. На упрощённой графике — нарисованный вид ===== */
function kvWinMake(G){const D=30,HF=110,VF=80,e=1.5,w=2*(D+e)*Math.tan(HF/2*Math.PI/180),h=2*(D+e)*Math.tan(VF/2*Math.PI/180);const W_=LITE?0:MOB?1024:1536,H_=LITE?0:MOB?600:900;
 let rt=null,tex;if(LITE){tex=canvasTex(512,256,(g,w2,h2)=>{const gr=g.createLinearGradient(0,0,0,h2);gr.addColorStop(0,'#7d9cc4');gr.addColorStop(.55,'#cfd9e3');gr.addColorStop(1,'#a7a59c');g.fillStyle=gr;g.fillRect(0,0,w2,h2);const r=kvRnd(5);for(let k=0;k<40;k++){const x=r()*w2,bw=20+r()*50,bh=30+r()*90;g.fillStyle=`hsl(${30+r()*20},${8+r()*12}%,${55+r()*20}%)`;g.fillRect(x,h2*.62-bh,bw,bh+h2);g.fillStyle='rgba(60,70,80,.45)';for(let y=h2*.62-bh+6;y<h2*.62;y+=10)for(let xx=x+4;xx<x+bw-4;xx+=9)g.fillRect(xx,y,4,5)}})}
 else{rt=new THREE.WebGLRenderTarget(W_,H_,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat});rt.texture.encoding=THREE.sRGBEncoding;tex=rt.texture}
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,fog:false,toneMapped:false}));m.position.set(3.3,1.6,-D);m.userData.winView=1;G.add(m);
 return{m,rt,tex,D,HF,VF,cam:new THREE.PerspectiveCamera(VF,Math.tan(HF/2*Math.PI/180)/Math.tan(VF/2*Math.PI/180),.3,CAMFAR||760),k:'',t0:0,n:0,from:null,px:null}}
function kvWinFrom(){const h=S.home;if(!h||h.dx==null)return null;const fl=h.fl||1,Hs=(h.H||2.7)+.35,base=h.yb!=null?h.yb:TH(h.dx,h.dz);const x=h.dx+h.nx*.5,z=h.dz+h.nz*.5;return[x,base+1.0+(fl-1)*Hs+1.6,z,base]}
function kvTilesNear(){const h=S.home;let built=0,dropped=0;if(typeof TLQ==='undefined'||!h)return{built,dropped};for(const t of TLQ.values()){const d=Math.hypot(t.cx-h.dx,t.cz-h.dz);if(d<TILE*.8){if(t.objs)built++;else dropped++}}return{built,dropped}}
function kvWinCapture(){const W=KV.win;if(!W||!W.rt)return;const f=kvWinFrom();if(!f)return;W.from=f;const c=W.cam,h=S.home;c.position.set(f[0],f[1],f[2]);c.lookAt(f[0]+h.nx*10,f[1]-.6,f[2]+h.nz*10);c.updateMatrixWorld();c.updateProjectionMatrix();
 /* камера игры временно ставится в точку окна: отсечение кварталов (cullChunks) и мелочи (SMALLC) считаются от неё; потом всё возвращается */
 const sv={p:cam.position.clone(),q:cam.quaternion.clone(),fov:cam.fov,asp:cam.aspect,near:cam.near,far:cam.far},aptV=APT.G.visible,pv=P.visible,sp=sun.position.clone(),st=sun.target.position.clone(),skp=sky.position.clone(),scs=[];
 cam.position.copy(c.position);cam.quaternion.copy(c.quaternion);cam.fov=c.fov;cam.aspect=c.aspect;cam.near=.3;cam.far=c.far;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 APT.G.visible=false;P.visible=false;sky.position.copy(cam.position);sun.position.set(f[0]+SUNDIR.x*300,f[1]+SUNDIR.y*300,f[2]+SUNDIR.z*300);sun.target.position.set(f[0],0,f[2]);sun.target.updateMatrixWorld();kvSunCam(false);
 if(window.SMALLC){const Rr=SMALLC.R+28;for(const g of SMALLC.G.values()){const on=Math.hypot(g.x-f[0],g.z-f[2])<Rr;scs.push([g,g.on]);if(on!==g.on)for(const o of g.o)o.visible=on}}
 if(typeof cullChunks==='function'&&CHUNKS.length)cullChunks();const rtw=R.getRenderTarget(),te=R.toneMappingExposure;R.setRenderTarget(W.rt);R.clear();R.render(scene,cam);R.setRenderTarget(rtw);W.n++;
 for(const[g,on]of scs)if(on!==g.on||true)for(const o of g.o)o.visible=on;cam.position.copy(sv.p);cam.quaternion.copy(sv.q);cam.fov=sv.fov;cam.aspect=sv.asp;cam.near=sv.near;cam.far=sv.far;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 APT.G.visible=aptV;P.visible=pv;sun.position.copy(sp);sun.target.position.copy(st);sky.position.copy(skp);if(KV.px)W.px=null}
window.__kvWinPixels=()=>{const W=KV.win;if(!W||!W.rt)return null;const w=W.rt.width,h=W.rt.height,b=new Uint8Array(w*h*4);R.readRenderTargetPixels(W.rt,0,0,w,h,b);const s=[];for(let i=0;i<b.length;i+=4*97)s.push(b[i],b[i+1],b[i+2],b[i+3]);return s};
/* ===== свет: днём — солнце и небо через окна (солнце сцены на время квартиры светит в окна, с маленькой картой теней по комнате), лампы в комнате и на кухне выключены;
   вечером — люстра, шар на кухне и точечные светильники. В прихожей и санузле без окон свет горит всегда ===== */
function kvSunCam(apt){const c=sun.shadow.camera;if(apt){c.left=-7;c.right=7;c.top=7;c.bottom=-7;c.near=1;c.far=70;sun.shadow.bias=-.0012;sun.shadow.normalBias=.04}else{c.left=-95;c.right=95;c.top=95;c.bottom=-95;c.near=10;c.far=700;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03}c.updateProjectionMatrix();KV.shApt=apt}
function kvRelight(force){if(!APT.G)return;const day=LC.day!=null?LC.day:1,ev=day<.45,acc=new Map();/* спільне світло кількох точок (телефон) — сума їхніх яскравостей */for(const l of KV.lamps){const on=l.always||ev;acc.set(l.light,(acc.get(l.light)||0)+(on?l.I*(l.always&&!ev?.85:1):0));for(const m of l.mats)m.color.setHex(on?0xfff6e6:0x9a9a96);if(l.emi)for(const m of l.emi)m.emissiveIntensity=on?.85:0}
 for(const[lt,v]of acc)lt.intensity=v;for(const w of KV.wl)w.light.intensity=w.I*day;KV.relightK=String(ev)}
function kvLightState(){let lamps=0,win=0;const seen=new Set();for(const l of KV.lamps)if(!l.always&&!seen.has(l.light)){seen.add(l.light);lamps+=l.light.intensity}for(const w of KV.wl)win+=w.light.intensity;win+=KV.sunIn||0;return{lamps:+lamps.toFixed(3),window:+win.toFixed(3)}}
function kvFinish(G){/* дневной свет из окон: мягкие источники у балконного блока и окна кухни */for(const[x,z,I]of[[1.7,.7,.7],[4.9,.7,.5]]){const l=new THREE.PointLight(0xdfe9f5,0,7.5,1.4);l.position.set(x,1.7,z);G.add(l);KV.wl.push({light:l,I})}
 for(const sp of KV.mspec)KV.mirrors.push(kvMirror(G,sp));KV.win=kvWinMake(G);
 G.traverse(o=>{if(!o.isMesh)return;const m=Array.isArray(o.material)?o.material[0]:o.material;if(o.userData.winView||o.userData.mirror||m.transparent||m.isMeshBasicMaterial)return;o.castShadow=!LITE;o.receiveShadow=!LITE});
 if(typeof dvCatLoad==='function')try{dvCatLoad()}catch(e){}kvRelight(true)}
/* кот на диване: днём спит, вечером сидит */
function kvCatTick(dt){if(!APT.G||typeof DV==='undefined')return;if(!KV.cat&&DV.cat){const c=dvCatMake();c.m.material=DV.cat.mats.grey;c.m.geometry=DV.cat.geo[MOB?1:0];const K=APT.K||1,s=.6;c.g.scale.set(s/K,s,s/K);c.g.position.set(.62,.535,3.05);c.g.rotation.y=-.4;APT.G.add(c.g);KV.cat=c;dvCatPlay(c,'sleep')}
 const c=KV.cat;if(!c)return;const want=(LC.day!=null?LC.day:1)<.45?'sit':'sleep';if(c.clip!==want){dvCatPlay(c,want);c.g.position.x=want==='sit'?.6:.62;c.g.rotation.y=want==='sit'?Math.PI/2:-.4}dvCatStep(c,dt,want==='sleep'?.6:1)}
function kvCatCheck(){const c=KV.cat;if(!c)return{ok:false,why:'кота нет',err:DV&&DV.catErr};const v=new THREE.Vector3();c.g.getWorldPosition(v);const lx=(v.x-APT.AX)/(APT.K||1),lz=(v.z-APT.AZ)/(APT.K||1),ly=v.y-APT.y;
 const ok=lx>.1&&lx<1.0&&lz>2.65&&lz<4.55&&ly>.5&&ly<.6&&c.g.visible&&APT.G.visible;return{ok,lx:+lx.toFixed(2),lz:+lz.toFixed(2),ly:+ly.toFixed(3),clip:c.clip}}
/* кадр квартиры: вызывается из цикла игры перед отрисовкой */
function kvFrame(dt){if(!APT.on||!APT.G||!APT.G.visible){if(KV.shApt)kvSunCam(false);for(const M of KV.mirrors)if(M.on){M.on=false;M.m.material=M.off}return false}
 KV.frame++;if(KV.relightK!==String((LC.day!=null?LC.day:1)<.45))kvRelight();kvCatTick(dt);
 /* солнце: настоящее направление (SUNDIR) в осях квартиры — окна смотрят туда же, куда фасад дома (наружу) */const h=S.home||{nx:0,nz:1},nx=h.nx||0,nz=h.nz==null?1:h.nz,lx=-SUNDIR.x*nz+SUNDIR.z*nx,lz=-(SUNDIR.x*nx+SUNDIR.z*nz),ly=SUNDIR.y,K=APT.K||1;
 const tx=APT.AX+2.4*K,tz=APT.AZ+1.8*K,ty=APT.y+.4,inS=lz<-.08&&ly>.03,d=30;sun.target.position.set(tx,ty,tz);sun.target.updateMatrixWorld();if(inS)sun.position.set(tx+lx*K*d,ty+ly*d,tz+lz*K*d);else sun.position.set(tx,ty+d,tz-d*.3);
 KV.sunIn=inS?sun.intensity:0;if(!inS)sun.intensity*=.05;if(!KV.shApt)kvSunCam(true);hemi.intensity=Math.min(hemi.intensity,.08+.3*(LC.day!=null?LC.day:1));R.toneMappingExposure=1.0+.04*(LC.day!=null?LC.day:1);/* на улице ночью экспозиция выше (глаз привыкает к темноте) — в квартире с лампами нет *//* вечером квартира светится лампами, а не небом */
 /* вид из окна: при входе (когда кварталы у дома построены, но не дольше 8 с) и раз в 20 игровых минут */const W=KV.win;if(W&&W.rt){const k=Math.floor(S.t/20)+'|'+(WINTER?1:0)+'|'+(typeof WX!=='undefined'&&WX.snow>.02?1:0)+'|'+S.day;
  if(W.k!==k){const tn=kvTilesNear(),now=performance.now();if(!W.t0)W.t0=now;if(tn.built>0&&tn.dropped===0||now-W.t0>8000||W.n>0){kvWinCapture();W.k=k;W.t0=0}}}
 /* зеркала */const cp=cam.position;KVMR.PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);KVMR.FR.setFromProjectionMatrix(KVMR.PM);for(const M of KV.mirrors){if(!M.rt)continue;M.m.updateMatrixWorld();KVMR.P.setFromMatrixPosition(M.m.matrixWorld);const dd=Math.hypot(KVMR.P.x-cp.x,KVMR.P.z-cp.z)/K;KVMR.SP.center.copy(KVMR.P);KVMR.SP.radius=.6;
  /* зеркало включается, только когда герой в той же комнате (зеркало ванной сквозь стену из прихожей не рисуем) */const hz=(()=>{const lx=(P.position.x-APT.AX)/K,lz=(P.position.z-APT.AZ)/K;return lx<3.4?'room':lz<2.8?'kit':lx<5?'hall':'bath'})();const want=dd<3.2&&hz===(M.name==='bath'?'bath':'hall')&&KVMR.FR.intersectsSphere(KVMR.SP);if(want!==M.on){M.on=want;M.m.material=want?M.mat:M.off}if(want&&(!MOB||KV.frame%2===0))if(!kvMirrorRender(M)){M.on=false;M.m.material=M.off}}
 return false}
window.__kv=Object.assign(KV,{winPixels:()=>window.__kvWinPixels(),tilesNear:kvTilesNear,lightState:kvLightState,catCheck:kvCatCheck,relight:kvRelight,capture:()=>{if(KV.win){KV.win.k=''}}});
