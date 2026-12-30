/* ===== Метро всередині (28.12.2026). owl: «Метро в середине тоже нужно сделать на три головы выше по реалистичности», «нпс там не просто стоять должны».
   Було (до 28.12, 09-loop.js): зала-коробка з однотонних брусків, світло — дві лампи з «підсвіткою» всього однаковим кольором, текстури розтягнуті.
   Стало: справжні склепіння й арки між пілонами, гранітна підлога з відбиттям ламп і пілонів, колії з шпалами, контактною рейкою й нішею під платформою,
   тунелі з тюбінгів, турнікети зі стулками, що відчиняються, ескалатор із рухомими сходинками й лампами-«факелами», каси, схема метро, годинник
   інтервалу, вивіски, перехід між станціями (Університет ↔ Держпром, Історичний музей ↔ Майдан Конституції), потяг із дверима й освітленим салоном.
   Світло «запечене» у вершини (лампи станції + затінення біля підлоги, пілонів і в кутах): не залежить від сонця й пори дня і дешеве для телефона.
   Текстури — у метрах світу (не розтягуються на великих гранях). Усі грані одного матеріалу — один меш (мало викликів малювання).
   Вигляд станцій — за фото, які користувач надсилав 16.12 (див. коментарі в історії 09-loop.js): «Університет» — круглі світлі колони, ніші-куполи з
   кришталевими люстрами, бура гранітна підлога з білими кільцями; «Держпром» — сірі гранітні пілони зі скошеним верхом, світле склепіння зі смугою
   світла, сіро-блакитна колійна стіна на темному цоколі; «Історичний музей» — білі мармурові пілони, люстри-решітки, бура підлога з сірими діагоналями;
   «Майдан Конституції» — сірі пілони з білими ребрами, світильники-шеврони; «Архітектора Бекетова» — біле склепіння, пілони з бурих блоків, червона
   плитка колійної стіни, «човни»-покажчики. Пасажири — metPax* нижче, за годинником станції MET.clk (однаковий хід і в грі, і в автотесті). */
const METIN=['Університет','Держпром','Історичний музей','Майдан Конституції','Архітектора Бекетова'];window.METIN=METIN;/* для автотесту metro_minimap (predeploy.page.js бачить лише window: const верхнього рівня туди не потрапляє) */
const MET={on:false,st:null,AX:-3300,AZ:-2600,y:0,G:{},R:[],C:[],clk:0,
 fy(lx,lz){if(lz<-70){/* під'їзд: марш 6→12 м піднімається на 3 м */return lx<6?0:lx<12?(lx-6)/6*3:3}if(lx<-16)return 7;/* перехід на іншу станцію: 10 сходинок угору */if(lx>80.25&&Math.abs(lz)<2.1&&lz>-70&&lz<70)return lx<83.85?(lx-80.25)/3.6*1.7:1.7;if(lx<0&&Math.abs(lz)<2.7)return 7*(-lx/16);return 0},
 blk(x,z,r){const lx=x-this.AX,lz=z-this.AZ;let ok=false;for(const q of this.R)if((!q[4]||METX[this.st])&&lx>q[0]+r&&lx<q[1]-r&&lz>q[2]+r&&lz<q[3]-r){ok=true;break}if(!ok)return{met:1};for(const c of this.C)if(Math.abs(lx-c[0])<c[2]+r&&Math.abs(lz-c[1])<c[3]+r)return{met:1};return null}};window.__met=MET;
/* вестибюль закінчується стіною на lx=-16: межа -15,5 пускала гравця в стіну, де fy=0, і він падав на платформу (автотест 18.12) */MET.R=[[-34,-16,-7,7],[-17,1,-2.6,2.6],[0,80,-9.1,9.1],[.6,18.4,59.3,60.7],[.3,14.3,-81.2,-79.4],[.3,5.25,-81.2,-77.8],[12,14.3,-81.2,-76.9],[79.5,94.6,-1.75,1.75,'x']];
/* вісь колії (край платформи 9,3 — між вагоном і платформою ~10 см, як у справжньому метро; до 28.12 вісь була на 11,8 і вагон стояв за метр від краю), колійна стіна, двері вагона, довжина вагона */
const MTZ=10.75,MTW=13.6,MRL=-1.1,MDR=[2.4,7.2,12,16.8],MCAR=19.4;
const METX={'Університет':'Держпром','Держпром':'Університет','Історичний музей':'Майдан Конституції','Майдан Конституції':'Історичний музей'};
/* стара побудова станції (до 28.12) брала Math.random у текстурах стільки разів до створення пасажирів — тепер текстури на своєму генераторі,
   а ці виклики «спалюємо», щоб далі в грі й автотестах (?check) випадковість ішла так само, як раніше (затор машин, юрби) */
const MRB={'Університет':22812,'Держпром':20116,'Історичний музей':17764,'Майдан Конституції':16900,'Архітектора Бекетова':17924};
const MST={/* PZ — вісь ряду пілонів, PW×PD — розмір, PS — крок, P0 — перший, PH — висота до арок; FL — підлога, TW/TP — колійна стіна і цоколь */
 U:{col:1,PZ:4.3,PW:.8,PD:.8,PS:10,P0:5,PH:4.9,FL:'#7c5849',FLs:['#c9b6a4','#3a2620'],TW:'#d8ccb6',TV:'#b8a68c',TP:'#4a3531',PM:'#efe6d6',PV:'#cbbfa8',CE:'#f1e8dc',lamp:[1,.86,.66]},
 D:{PZ:4.4,PW:4.2,PD:1.4,PS:8,P0:4,PH:3.9,FL:'#a9aaa7',FLs:['#d8d8d4','#4c4d4c'],TW:'#a8ccd8',TV:'#8fb6c4',TP:'#34383c',PM:'#bdbebb',PV:'#6f7270',CE:'#f2f1ec',lamp:[1,.95,.86]},
 I:{PZ:4.6,PW:3.6,PD:1.6,PS:10,P0:5,PH:4.3,FL:'#77533f',FLs:['#a68b78','#33221a'],TW:'#c7cfd5',TV:'#9aa5ad',TP:'#4b4f55',PM:'#efede9',PV:'#a9a8a4',CE:'#f2f1ed',lamp:[1,.9,.74]},
 K:{PZ:4.6,PW:3.6,PD:1.6,PS:10,P0:5,PH:4.3,FL:'#a7835f',FLs:['#cdb08e','#5a3e2a'],TW:'#c3c8cc',TV:'#98a0a6',TP:'#4b4f55',PM:'#c9b298',PV:'#9c8670',CE:'#f6ebdb',lamp:[1,.88,.7]},
 B:{PZ:4.6,PW:3.6,PD:1.6,PS:10,P0:5,PH:4.3,FL:'#b2b4b6',FLs:['#dcdedf','#6a6c6e'],TW:'#cf5a40',TV:'#a8412c',TP:'#5a2a24',PM:'#a98a70',PV:'#7c604c',CE:'#f6f3ee',lamp:[1,.93,.82]}};

/* ---------- текстури (на своєму генераторі r) ---------- */
function mtTex(w,h,f,lin){const t=canvasTex(w,h,f,lin?false:undefined);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=MOB?4:8;return t}
function mtSpk(g,w,h,r,n,a,s,c){for(let k=0;k<n;k++){const v=c?c[(r()*c.length)|0]:null;if(v)g.fillStyle=v;else{const q=r()*255|0;g.fillStyle=`rgba(${q},${q},${q},${a})`}const z=s*(.4+r()*.9);g.globalAlpha=v?a:1;g.fillRect(r()*w,r()*h,z,z)}g.globalAlpha=1}
const mtShade=(hex,k)=>{const c=new THREE.Color(hex);c.r=Math.min(1,c.r*k);c.g=Math.min(1,c.g*k);c.b=Math.min(1,c.b*k);return '#'+c.getHexString()};
/* полірований граніт плитами n×n на текстуру: тон плит трохи різний, зерно, тонкі шви */
function mtGran(r,c,sp,n,jt){return mtTex(256,256,(g,w,h)=>{const q=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){g.fillStyle=mtShade(c,.94+r()*.12);g.fillRect(i*q,j*q,q,q)}
 mtSpk(g,w,h,r,3200,.5,1.6,sp);mtSpk(g,w,h,r,900,.09,2.6);if(jt!==false){g.fillStyle='rgba(20,18,16,.45)';for(let i=0;i<n;i++){g.fillRect(i*q,0,1,h);g.fillRect(0,i*q,w,1)}}})}
/* мармур: плити nx×ny, прожилки кривими */
function mtMarb(r,c,v,nx,ny,vein){return mtTex(256,256,(g,w,h)=>{const qx=w/nx,qy=h/ny;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){g.save();g.beginPath();g.rect(i*qx,j*qy,qx,qy);g.clip();g.fillStyle=mtShade(c,.95+r()*.1);g.fillRect(i*qx,j*qy,qx,qy);
  const ang=r()*Math.PI;for(let k=0;k<(vein||5);k++){g.strokeStyle=v;g.globalAlpha=.08+r()*.22;g.lineWidth=.6+r()*2.2;const x0=i*qx+r()*qx,y0=j*qy+r()*qy,L=qx*1.6;g.beginPath();g.moveTo(x0-Math.cos(ang)*L,y0-Math.sin(ang)*L);
   g.bezierCurveTo(x0+(r()-.5)*qx,y0+(r()-.5)*qy,x0+(r()-.5)*qx,y0+(r()-.5)*qy,x0+Math.cos(ang)*L,y0+Math.sin(ang)*L);g.stroke()}g.globalAlpha=1;g.restore()}
 mtSpk(g,w,h,r,700,.07,2);g.fillStyle='rgba(40,36,32,.35)';for(let i=0;i<=nx;i++)g.fillRect(i*qx,0,1,h);for(let j=0;j<=ny;j++)g.fillRect(0,j*qy,w,1)})}
const mtPlain=(r,c,a,s)=>mtTex(128,128,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);mtSpk(g,w,h,r,900,a||.05,s||2)});
const mtConc=r=>mtTex(256,256,(g,w,h)=>{g.fillStyle='#55534f';g.fillRect(0,0,w,h);mtSpk(g,w,h,r,2600,.12,3);for(let k=0;k<14;k++){g.fillStyle=`rgba(20,18,15,${.05+r()*.1})`;g.beginPath();g.ellipse(r()*w,r()*h,8+r()*30,4+r()*14,r()*3,0,7);g.fill()}});
const mtSteel=r=>mtTex(128,128,(g,w,h)=>{g.fillStyle='#b9bdc0';g.fillRect(0,0,w,h);for(let y=0;y<h;y++){g.fillStyle=`rgba(255,255,255,${r()*.12})`;g.fillRect(0,y,w,1);g.fillStyle=`rgba(0,0,0,${r()*.08})`;g.fillRect(0,y,w,1)}});
const mtTub=r=>mtTex(128,128,(g,w,h)=>{/* чавунні тюбінги тунелю: кільця з ребрами, болти */g.fillStyle='#3e3d3b';g.fillRect(0,0,w,h);mtSpk(g,w,h,r,800,.12,2);g.fillStyle='#262524';g.fillRect(0,0,6,h);g.fillRect(0,0,w,4);g.fillStyle='#5a5855';g.fillRect(6,0,2,h);for(let y=10;y<h;y+=21)g.fillRect(2,y,3,3)});
const mtWood=r=>mtTex(128,64,(g,w,h)=>{g.fillStyle='#7a4a2a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=2){g.fillStyle=`rgba(${40+r()*30|0},${20+r()*15|0},10,${.2+r()*.3})`;g.fillRect(0,y,w,1)}g.fillStyle='rgba(20,10,5,.6)';for(let y=0;y<h;y+=16)g.fillRect(0,y,w,2)});
function mtSign(lines,w,h,bg,fg,font){return mtTex(w,h,(g)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';lines.forEach((s,i)=>{g.font=(i?'':'bold ')+(font||Math.round(h*.42/lines.length*1.5))+'px sans-serif';g.fillText(s,w/2,h*(i+.5)/lines.length+2,w-24)})})}

/* ---------- набір граней: накопичуємо трикутники по матеріалах, потім «запікаємо» світло у вершини й зливаємо в один меш на матеріал ---------- */
function mtKit(){const M={},o=k=>M[k]||(M[k]={p:[],n:[],u:[]});
 const K={M,
  /* трикутник із нормаллю n (для світла) і uv */tri(k,a,b,c,n,ua,ub,uc){const q=o(k);q.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);q.n.push(n[0],n[1],n[2],n[0],n[1],n[2],n[0],n[1],n[2]);q.u.push(ua[0],ua[1],ub[0],ub[1],uc[0],uc[1])},
  quad(k,a,b,c,d,n,ua,ub,uc,ud){K.tri(k,a,b,c,n,ua,ub,uc);K.tri(k,a,c,d,n,ua,uc,ud)},
  /* сітка f(u,v)∈[0,1]² → точка; нормаль — з різниць, повернута до точки toward (або від неї, flip) */
  surf(k,f,nu,nv,op){op=op||{};const T=op.T||1,P=[],Lu=[0],Lv=[0];for(let j=0;j<=nv;j++){const row=[];for(let i=0;i<=nu;i++)row.push(f(i/nu,j/nv));P.push(row)}
   const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);for(let i=1;i<=nu;i++)Lu.push(Lu[i-1]+D(P[0][i],P[0][i-1]));for(let j=1;j<=nv;j++)Lv.push(Lv[j-1]+D(P[j][0],P[j-1][0]));
   const tw=op.toward;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=P[j][i],b=P[j][i+1],c=P[j+1][i+1],d=P[j+1][i];if(op.clip&&!op.clip(a,b,c,d))continue;
    const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=d[0]-b[0],vy=d[1]-b[1],vz=d[2]-b[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    if(tw){const mx=(a[0]+c[0])/2,my=(a[1]+c[1])/2,mz=(a[2]+c[2])/2,s=(tw[0]-mx)*nx+(tw[1]-my)*ny+(tw[2]-mz)*nz;if((s<0)!==!!op.flip){nx=-nx;ny=-ny;nz=-nz}}
    const U=(ii,jj)=>op.uv?op.uv(ii/nu,jj/nv):[Lu[ii]/T,Lv[jj]/T];K.quad(k,a,b,c,d,[nx,ny,nz],U(i,j),U(i+1,j),U(i+1,j+1),U(i,j+1))}},
  /* брусок із підрозбиттям граней (seg — довжина клітинки, м); uv — у метрах світу (T м на текстуру); skip — без граней 'px','nx','py','ny','pz','nz' */
  box(k,x,y,z,sx,sy,sz,op){op=op||{};const T=op.T||1,sg=op.seg||2,sk=op.skip||'',ry=op.ry||0,cr=Math.cos(ry),sr=Math.sin(ry);
   const W=(px,py,pz)=>[x+px*cr+pz*sr,y+py,z-px*sr+pz*cr],Wn=(nx,ny,nz)=>[nx*cr+nz*sr,ny,-nx*sr+nz*cr];
   const F=[['px',[1,0,0],[0,0,-1],[0,1,0],sz,sy,sx/2],['nx',[-1,0,0],[0,0,1],[0,1,0],sz,sy,sx/2],['py',[0,1,0],[1,0,0],[0,0,1],sx,sz,sy/2],['ny',[0,-1,0],[1,0,0],[0,0,-1],sx,sz,sy/2],['pz',[0,0,1],[1,0,0],[0,1,0],sx,sy,sz/2],['nz',[0,0,-1],[-1,0,0],[0,1,0],sx,sy,sz/2]];
   for(const[nm,n,e1,e2,l1,l2,h]of F){if(sk.includes(nm)||(op.only&&!op.only.includes(nm)))continue;const n1=Math.max(1,Math.ceil(l1/sg)),n2=Math.max(1,Math.ceil(l2/sg)),nn=Wn(n[0],n[1],n[2]);
    const pt=(a,b)=>{const s=(a-.5)*l1,t=(b-.5)*l2;return[n[0]*h+e1[0]*s+e2[0]*t,n[1]*h+e1[1]*s+e2[1]*t,n[2]*h+e1[2]*s+e2[2]*t]};
    const uv=q=>{/* по двох осях світу, що лежать у грані */const w=W(...q);if(Math.abs(nn[1])>.7)return[w[0]/T,w[2]/T];if(Math.abs(nn[0])>Math.abs(nn[2]))return[w[2]/T,w[1]/T];return[w[0]/T,w[1]/T]};
    for(let i=0;i<n1;i++)for(let j=0;j<n2;j++){const a=pt(i/n1,j/n2),b=pt((i+1)/n1,j/n2),c=pt((i+1)/n1,(j+1)/n2),d=pt(i/n1,(j+1)/n2);K.quad(k,W(...a),W(...b),W(...c),W(...d),nn,op.uvf?op.uvf(i/n1,j/n2):uv(a),op.uvf?op.uvf((i+1)/n1,j/n2):uv(b),op.uvf?op.uvf((i+1)/n1,(j+1)/n2):uv(c),op.uvf?op.uvf(i/n1,(j+1)/n2):uv(d))}}},
  /* будь-яка геометрія three.js з матрицею (циліндри, кулі); uv — свої (keep) або площиною світу */
  geo(k,gm,m4,op){op=op||{};const g=gm.index?gm.toNonIndexed():gm,P=g.attributes.position,N=g.attributes.normal,UV=g.attributes.uv,v=new THREE.Vector3(),nv=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(m4),T=op.T||1;
   const q=o(k);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m4);nv.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();q.p.push(v.x,v.y,v.z);q.n.push(nv.x,nv.y,nv.z);
    if(op.keep&&UV)q.u.push(UV.getX(i)*(op.su||1),UV.getY(i)*(op.sv||1));else{const ax=Math.abs(nv.x),ay=Math.abs(nv.y);q.u.push(ay>.7?v.x/T:ax>.7?v.z/T:v.x/T,ay>.7?v.z/T:v.y/T)}}if(g!==gm)g.dispose()},
  cyl(k,x,y,z,r,h,n,op){const g=new THREE.CylinderGeometry(r*(op&&op.top||1),r,h,n||12,op&&op.hs||1,!!(op&&op.open));const m=new THREE.Matrix4().makeTranslation(x,y,z);if(op&&op.rz)m.multiply(new THREE.Matrix4().makeRotationZ(op.rz));if(op&&op.rx)m.multiply(new THREE.Matrix4().makeRotationX(op.rx));K.geo(k,g,m,op);g.dispose()},
  ball(k,x,y,z,r,op){const g=new THREE.SphereGeometry(r,op&&op.n||8,op&&op.m||6);K.geo(k,g,new THREE.Matrix4().makeTranslation(x,y,z),op);g.dispose()}};return K}

/* світло у вершині: розсіяне + лампи (загасання з відстанню, кут до грані), затінення AO; стиснення яскравості (без «пересвіту» білих склепінь) */
function mtLight(L,amb,ao){const n=L.length,X=new Float32Array(n*8);L.forEach((l,i)=>{X.set([l[0],l[1],l[2],l[3]*l[6],l[4]*l[6],l[5]*l[6],l[7]*l[7],(l[7]*7)**2],i*8)});
 return(px,py,pz,nx,ny,nz,out)=>{let r=amb[0],g=amb[1],b=amb[2];if(ny<-.4){/* стелю підсвічує світла підлога */r*=1.25;g*=1.25;b*=1.25}
  for(let i=0;i<n*8;i+=8){const dx=X[i]-px,dy=X[i+1]-py,dz=X[i+2]-pz,d2=dx*dx+dy*dy+dz*dz;if(d2>X[i+7])continue;const d=Math.sqrt(d2)+1e-4,c=(dx*nx+dy*ny+dz*nz)/d;if(c<=-.15)continue;const w=(c>0?c*.88+.12:.12+c*.8)/(1+d2/X[i+6]);r+=X[i+3]*w;g+=X[i+4]*w;b+=X[i+5]*w}
  const a=ao?ao(px,py,pz,nx,ny,nz):1;r*=a;g*=a;b*=a;/* м'яке стиснення: до ~1,25 */out[0]=r/(1+r*.22);out[1]=g/(1+g*.22);out[2]=b/(1+b*.22)}}

/* матеріал без освітлення сцени (світло вже у вершинах), без туману міста й без тонального відображення дня */
function mtMat(o){const m=new THREE.MeshBasicMaterial({map:o.tex||null,color:o.c!=null?o.c:0xffffff,vertexColors:!o.emit,side:THREE.DoubleSide,fog:false,transparent:!!o.op,opacity:o.op||1,alphaTest:o.at||0,depthWrite:o.dw!==false});m.toneMapped=false;m.userData.lin=1;return m}
/* злити набір у меші. MAT[k] = {tex, c, emit (світиться сам), op (напівпрозора), mir — дзеркалити в полірованій підлозі} */
function mtFinish(K,G,MAT,light,mirP){const out={},tmp=[0,0,0];
 for(const k in K.M){const q=K.M[k],md=MAT[k]||{};const nv=q.p.length/3;if(!nv)continue;const pos=new Float32Array(q.p),uv=new Float32Array(q.u),col=new Float32Array(nv*3);
  if(md.emit)col.fill(1);else for(let i=0;i<nv;i++){light(q.p[i*3],q.p[i*3+1],q.p[i*3+2],q.n[i*3],q.n[i*3+1],q.n[i*3+2],tmp);col[i*3]=tmp[0];col[i*3+1]=tmp[1];col[i*3+2]=tmp[2]}
  const mk=(P,C,U)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));if(!md.emit)g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeBoundingSphere();return g};
  const mat=md.m||(md.m=mtMat(md)),me=new THREE.Mesh(mk(pos,col,uv),mat);me.name='met_'+k;G.add(me);out[k]=me;
  /* відбиття в полірованій підлозі: дзеркальна копія того, що над підлогою, під напівпрозорою підлогою (справжній паралакс, без додаткового проходу малювання) */
  if(md.mir&&mirP)for(const pl of mirP){const P2=[],C2=[],U2=[];for(let t=0;t<nv;t+=3){let ok=true;for(let s=0;s<3;s++){const i=(t+s)*3,x=q.p[i],y=q.p[i+1],z=q.p[i+2];if(x<pl[0]||x>pl[1]||z<pl[2]||z>pl[3]||y<pl[4]-.02||y>pl[4]+pl[5]){ok=false;break}}if(!ok)continue;
    for(let s=0;s<3;s++){const i=(t+s)*3;P2.push(q.p[i],2*pl[4]-q.p[i+1],q.p[i+2]);C2.push(col[i],col[i+1],col[i+2]);U2.push(q.u[(t+s)*2],q.u[(t+s)*2+1])}}
   if(P2.length){const mm=new THREE.Mesh(mk(new Float32Array(P2),new Float32Array(C2),new Float32Array(U2)),mat);mm.name='met_'+k+'_mir';mm.userData.mir=1;G.add(mm)}}}
 return out}

/* ---------- стіна-торець із прорізами: від низу b(z) до верху top; zs — точки зламу профілю ---------- */
function mtWallX(K,k,x,zs,b,top,op){op=op||{};const n=op.n||1;for(let i=0;i+1<zs.length;i++){const z0=zs[i],z1=zs[i+1];if(z1-z0<1e-4)continue;const m=Math.max(1,Math.ceil((z1-z0)/(op.dz||.5)));
 for(let j=0;j<m;j++){const za=z0+(z1-z0)*j/m,zb=z0+(z1-z0)*(j+1)/m,ba=b(za+1e-5),bb=b(zb-1e-5);if(ba>=top-1e-3&&bb>=top-1e-3)continue;const ny=Math.max(1,Math.ceil((top-Math.min(ba,bb))/2));
  for(let q=0;q<ny;q++){const ya=ba+(top-ba)*q/ny,yb=ba+(top-ba)*(q+1)/ny,yc=bb+(top-bb)*(q+1)/ny,yd=bb+(top-bb)*q/ny,T=op.T||2.4;K.quad(k,[x,ya,za],[x,yd,zb],[x,yc,zb],[x,yb,za],[n,0,0],[za/T,ya/T],[zb/T,yd/T],[zb/T,yc/T],[za/T,yb/T])}}}}
const mtArc=(cz,cy,R)=>z=>{const d=Math.abs(z-cz);return d>=R?-99:cy+Math.sqrt(R*R-d*d)};

/* ---------- потяг: 5 вагонів по 19,4 м, двері з боку платформи розсуваються, салон зі світлом і сидіннями ---------- */
/* торець вагона з прорізом дверей переходу [½ ширини, верх дверей, ½ ширини скла, низ скла, верх скла] — стінка навколо прорізу і стулка з вікном */
const MTED=[.42,1.95,.29,1.08,1.78];
function mtEndWall(K,m,x,n,W,y0,y1){const[DZ,DH,WZ,G0,G1]=MTED,R=(z0,z1,a,b)=>{if(z1-z0>.001&&b-a>.001)K.quad(m,[x,a,z0],[x,a,z1],[x,b,z1],[x,b,z0],[n,0,0],[0,0],[1,0],[1,1],[0,1])};
 R(-W,-DZ,y0,y1);R(DZ,W,y0,y1);R(-DZ,DZ,DH,y1);R(-DZ,DZ,y0,G0);R(-DZ,-WZ,G0,G1);R(WZ,DZ,G0,G1);R(-DZ,DZ,G1,DH)}
function mtTrain(G,sd,nw,r){const T=new THREE.Group();T.position.set(500,0,sd*MTZ);T.userData.sd=sd;G.add(T);const K=mtKit(),KI=mtKit(),KL=mtKit(),KR=mtKit(),ps=-1/* бік платформи в координатах потяга (потяг лівої колії розвернутий на 180°) */;
 /* три види, як у Харкові (фото owl 28.12, лише образець): 'E' — модернізований Еж3 (борт синій із ребрами, біла кабіна з синьою дугою, чорна маска з великим склом і табло маршруту, герб міста, білий фартух із синьою смугою;
    салон білий, сидіння, поручні й підлога сині), '8' — 81-718/719 (блакитний, сірий дах, чорна маска з трьома шибками, жовта смуга під вікнами),
    '7' — 81-717/714 (синій із ребрами й світлою смугою, сірий дах, дві шибки в масці). Кольори зняті з фото owl 28.12 (лише образець; owl 29.12: «все одно синя коробка»).
    Об'ємний кузов (owl 29.12: «картонні коробки, а не нормальні вагони»): заокруглені верхні кромки й дах, завалений низ, опукла маска кабіни, утоплені вікна з гумовими рамками,
    рельєф дверей, круглі фари, буфер і зчіпка, візки з рамами й пружинами, обладнання під підлогою; світло у вершинах — з відблиском на кромках (див. lt) */
 const v=nw===true?'E':nw===false?'7':nw;nw=v==='E';T.userData.lv=v;
 const BODY={E:{base:'#1b2275',sk:'#dfe3e8',top:0x1b2275,door:'#1b2275',roof:0xc4c8cd},'8':{base:'#3274b4',sk:'#235a92',top:0x9aa0a6,door:'#3274b4',roof:0x8e949a},'7':{base:'#1f4c86',sk:'#173b6a',top:0x9a9895,door:'#1f4c86',roof:0x8c8a87}}[v];T.userData.body=BODY;
 const H0=-.45,HF=0,HW1=.95,HW2=1.85,HT=2.05,W=1.35,uv=(x,y)=>[x/19.2,(y-H0)/2.5];
 /* поперечний переріз даху: кромки радіусом R до кута A0, далі пологе склепіння — дотичне до кромок (верх ≈ 2,54 м над підлогою, як у справжнього вагона ~3,65 м над рейкою) */
 const R=.3,A0=70*Math.PI/180,EZ=W-R+R*Math.cos(A0),EY=HT+R*Math.sin(A0),RC=EZ/Math.cos(A0),YC=EY-RC*Math.sin(A0),RTOP=YC+RC;
 const prof=th=>th<=A0?[W-R+R*Math.cos(th),HT+R*Math.sin(th)]:th>=Math.PI-A0?[-(W-R)+R*Math.cos(th),HT+R*Math.sin(th)]:[RC*Math.cos(th),YC+RC*Math.sin(th)];
 const topY=z=>{const a=Math.abs(z);if(a>=W)return HT;if(a>EZ){const c=a-(W-R);return HT+Math.sqrt(Math.max(0,R*R-c*c))}return YC+Math.sqrt(RC*RC-z*z)};
 const skZ=y=>y>=-.15?W:W-.1*((-.15-y)/.3)**2;/* завалений низ борту */
 const MAT={tb:{tex:mtTex(1024,256,(g,w,h)=>{/* лівреа по висоті борту (−0,45…2,05 м) */const Y=y=>h-(y+.45)/2.5*h,X=x=>x/19.2*w,band=(y0,y1,c)=>{g.fillStyle=c;g.fillRect(0,Y(y1),w,Y(y0)-Y(y1))};
   g.fillStyle=BODY.base;g.fillRect(0,0,w,h);
   /* листи обшивки трохи різного тону (метал не одна заливка) і м'який відблиск ламп на верхній частині борту */for(let x=0;x<19.2;x+=2.4){g.fillStyle=r()<.5?'rgba(255,255,255,'+(.02+r()*.04)+')':'rgba(0,0,0,'+(.02+r()*.05)+')';g.fillRect(X(x),0,X(2.4)+1,h)}
   {const gr=g.createLinearGradient(0,Y(2.05),0,Y(.9));gr.addColorStop(0,'rgba(255,255,255,.10)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,Y(2.05),w,Y(.9)-Y(2.05))}
   /* гофри (ребра) нижньої частини борту: світла грань угорі, тінь знизу */const rib=y=>{g.fillStyle='rgba(0,0,0,.26)';g.fillRect(0,Y(y),w,3);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(0,Y(y)-3,w,2)};
   band(-.45,-.12,BODY.sk);
   if(v==='E'){for(let y=.1;y<.82;y+=.12)rib(y);band(-.16,-.12,'#0e1460');band(.87,.91,'#e8ecf0');band(1.96,2.05,mtShade(BODY.base,.82))}
   else if(v==='8'){band(.84,.95,'#d9b43c');band(.95,.975,'#a78522');band(1.9,2.05,'#9aa0a6')}
   else{for(let y=-.02;y<.82;y+=.14)rib(y);band(.86,.95,'#e9eef2');band(1.88,2.05,'#9a9895')}
   /* шви листів обшивки: біля дверей, між вікнами і на торцях — тонкі темні лінії */g.fillStyle='rgba(0,0,0,.28)';for(const d of MDR)for(const e of[-.69,.69])g.fillRect(X(d+e)-1,0,2,h);for(const x of[.06,4.8,9.6,14.4,19.14])g.fillRect(X(x)-1,0,2,Y(HW1));
   g.fillStyle='rgba(255,255,255,.16)';for(const d of MDR)for(const e of[-.72,.72])g.fillRect(X(d+e),0,1,h);
   /* легкий бруд донизу */const gr=g.createLinearGradient(0,Y(.3),0,h);gr.addColorStop(0,'rgba(40,40,40,0)');gr.addColorStop(1,'rgba(40,40,40,.35)');g.fillStyle=gr;g.fillRect(0,Y(.3),w,h-Y(.3));
   mtSpk(g,w,h,r,900,.03,2)},true)},
  tbe:{c:BODY.top},troof:{c:BODY.roof},tew:{c:new THREE.Color(BODY.base).getHex()},tund:{c:0x23262a},twh:{c:0x4a4b4e},tbg:{c:0x2c2e31},tch:{c:0xc9ced4},tgk:{c:0x1b1d20},
  /* Еж3: біла кабіна заходить на борт (перші 1,75 м від маски) синьою дугою — вузька вгорі, широка внизу; синя смуга фартуха піднімається на борт */
  tbc:{tex:mtTex(256,256,(g,w,h)=>{const Y=y=>h-(y+.45)/2.5*h,U=u=>u*w,bd=y=>.15+.8*Math.pow((2.05-y)/2.5,1.6);g.fillStyle=BODY.base;g.fillRect(0,0,w,h);
    g.fillStyle='rgba(0,0,0,.26)';for(let y=.1;y<.82;y+=.12)g.fillRect(0,Y(y),w,2);g.fillStyle='#0e1460';g.beginPath();for(let i=0;i<=20;i++){const y=2.05-2.5*i/20;g.lineTo(U(bd(y)+.07),Y(y))}for(let i=20;i>=0;i--){const y=2.05-2.5*i/20;g.lineTo(U(bd(y)),Y(y))}g.closePath();g.fill();
    g.fillStyle='#eef0f3';g.beginPath();g.moveTo(0,0);for(let i=0;i<=20;i++){const y=2.05-2.5*i/20;g.lineTo(U(bd(y)),Y(y))}g.lineTo(0,h);g.closePath();g.fill();
    g.fillStyle=BODY.sk;g.fillRect(0,Y(-.12),w,h-Y(-.12));mtSpk(g,w,h,r,200,.03,2)},true)},
  tfr:{tex:mtTex(512,512,(g,w,h)=>{const Y=y=>h-(y+.45)/3.0*h,Z=z=>(z+1.35)/2.7*w,R=(z0,y0,z1,y1,c)=>{g.fillStyle=c;g.fillRect(Z(z0),Y(y1),Z(z1)-Z(z0),Y(y0)-Y(y1))};
    const RR=(z0,y0,z1,y1,rd,c)=>{const x0=Z(z0),x1=Z(z1),ya=Y(y1),yb=Y(y0),q=rd/2.7*w;g.fillStyle=c;g.beginPath();g.moveTo(x0+q,ya);g.arcTo(x1,ya,x1,yb,q);g.arcTo(x1,yb,x0,yb,q);g.arcTo(x0,yb,x0,ya,q);g.arcTo(x0,ya,x1,ya,q);g.closePath();g.fill()};
    const glass=(z0,y0,z1,y1,rd)=>{RR(z0-.04,y0-.04,z1+.04,y1+.04,rd+.03,'#0b0c0e');const gr=g.createLinearGradient(0,Y(y1),0,Y(y0));gr.addColorStop(0,'#46586a');gr.addColorStop(.45,'#1f2b36');gr.addColorStop(1,'#11171d');RR(z0,y0,z1,y1,rd,gr);
     g.save();g.globalAlpha=.18;g.fillStyle='#e8f2ff';g.beginPath();g.moveTo(Z(z0+.15),Y(y1));g.lineTo(Z(z0+.45),Y(y1));g.lineTo(Z(z0+.05),Y(y0));g.lineTo(Z(z0-.25),Y(y0));g.closePath();g.fill();g.restore()};
    const arms=(z,y)=>{R(z-.13,y-.17,z+.13,y+.17,'#e9e2c4');R(z-.1,y-.14,z+.1,y+.14,'#2f8a3a');g.fillStyle='#f2c418';g.fillRect(Z(z-.06),Y(y+.1),Z(z-.01)-Z(z-.06),Y(y-.1)-Y(y+.1));g.fillRect(Z(z+.02),Y(y+.09),Z(z+.06)-Z(z+.02),Y(y-.09)-Y(y+.09))};
    const logo=(y,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(Z(-.3),Y(y+.06));g.lineTo(Z(0),Y(y-.05));g.lineTo(Z(.3),Y(y+.06));g.lineTo(Z(.22),Y(y-.04));g.lineTo(Z(0),Y(y-.12));g.lineTo(Z(-.22),Y(y-.04));g.closePath();g.fill()};
    if(v==='E'){g.fillStyle='#eef0f3';g.fillRect(0,0,w,h);R(-1.35,-.45,1.35,-.14,'#cfd3d8');R(-1.35,2.34,1.35,2.6,'#15171b');RR(-1.13,.36,1.13,2.42,.34,'#0d0f12');glass(-1.0,1.1,1.0,2.06,.16);
     /* табло маршруту над склом і червоний номер праворуч */R(-.7,2.13,.7,2.25,'#b9bec4');R(-.6,2.17,.3,2.2,'#8d9297');R(.4,2.14,.66,2.24,'#1a0606');R(.44,2.16,.62,2.22,'#e8341c');
     /* білий фартух під маскою з синьою смугою, що на кутах піднімається до борту */g.fillStyle='#0e1460';g.beginPath();for(const[z,y]of[[-1.35,.5],[-1.0,.16],[1.0,.16],[1.35,.5],[1.35,.34],[1.05,0],[-1.05,0],[-1.35,.34]])g.lineTo(Z(z),Y(y));g.closePath();g.fill();arms(0,.62)}
    else if(v==='8'){g.fillStyle=BODY.base;g.fillRect(0,0,w,h);R(-1.35,-.45,1.35,-.12,BODY.sk);RR(-1.22,.06,1.22,2.32,.24,'#0c0e11');glass(-1.07,1.0,-.62,1.97,.06);glass(-.5,1.0,.76,2.05,.06);glass(.88,1.05,1.08,1.95,.05);
     logo(2.2,'#c9ced4');arms(-.95,.55);arms(.95,.55);R(-1.35,2.32,1.35,2.6,'#8a9197')}
    else{g.fillStyle=BODY.base;g.fillRect(0,0,w,h);R(-1.35,-.45,1.35,-.12,BODY.sk);R(-1.35,.86,1.35,.95,'#e9eef2');RR(-1.2,1.08,1.2,2.2,.12,'#0d1014');glass(-1.12,1.15,-.1,2.1,.08);glass(.1,1.15,1.12,2.1,.08);
     logo(.72,'#c9ced4');R(-.35,-.32,.35,.4,'#1a3a70');R(-1.35,2.3,1.35,2.6,'#8a9197')}
    mtSpk(g,w,h,r,500,.03,2)},true)},
  twin:{tex:mtTex(64,128,(g,w,h)=>{/* скло: відбиття ламп угорі, темніше донизу, косий відблиск */const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#b9c8d6');gr.addColorStop(.3,'#5d7183');gr.addColorStop(1,'#24303b');g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.globalAlpha=.35;g.fillStyle='#ffffff';g.beginPath();g.moveTo(w*.1,0);g.lineTo(w*.35,0);g.lineTo(w*.05,h);g.lineTo(-w*.2,h);g.closePath();g.fill();g.globalAlpha=1},true),op:.4,dw:false},
  tdg:{c:0x9fb6c6,op:.18,dw:false,emit:1},
  tfg:{tex:mtTex(128,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.globalAlpha=.5;g.fillStyle='#ffffff';for(const x of[.12,.55]){g.beginPath();g.moveTo(w*x,0);g.lineTo(w*(x+.12),0);g.lineTo(w*(x-.06),h);g.lineTo(w*(x-.18),h);g.closePath();g.fill()}},true),op:.38,dw:false},
  tdo:{tex:mtTex(128,256,(g,w,h)=>{/* стулка: колір, вікно з гумою, ущільнювач на краю */g.fillStyle=BODY.door;g.fillRect(0,0,w,h);if(v==='E'){g.fillStyle='#16297e';g.fillRect(0,h*.8,w,h*.2)}else if(v==='8'){g.fillStyle='#d9b43c';g.fillRect(0,h*.505,w,h*.055)}
    const wy0=h*(1-1.85/1.95),wy1=h*(1-1.0/1.95);g.fillStyle='#0b0c0e';g.fillRect(12,wy0-4,w-24,wy1-wy0+8);const gr=g.createLinearGradient(0,wy0,0,wy1);gr.addColorStop(0,'#4f6376');gr.addColorStop(1,'#1b242d');g.fillStyle=gr;g.fillRect(16,wy0,w-32,wy1-wy0);
    g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,0,3,h);g.fillRect(w-3,0,3,h);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(3,0,1,h);mtSpk(g,w,h,r,120,.04,2)},true)},
  tiw:{c:v==='E'?0xf2f3f5:v==='8'?0xe2e0d8:0xe8e0c8},tifl:{tex:mtTex(64,64,(g,w,h)=>{g.fillStyle=v==='E'?'#1d367e':v==='8'?'#5a5f66':'#6d5a4a';g.fillRect(0,0,w,h);mtSpk(g,w,h,r,200,.08,2)},true)},tice:{c:0xf3f3ee},tlit:{c:0xfffcf0,emit:1},
  tse:{c:v==='E'?0x1a3aa6:v==='8'?0x3a5590:0x7a3a2a},tpo:{c:v==='E'?0x2347b4:0xc9cfd4},tlh:{c:0xfff2d8,emit:1},tlr:{c:0xff3020,emit:1}};
 const side=(KK,k,s,x0,x1,y0,y1,z0,UV)=>{const z=s*(z0||W),n=[0,0,s],a=[x0,y0,z],b=[x1,y0,z],c=[x1,y1,z],d=[x0,y1,z];if(UV){KK.quad(k,a,b,c,d,n,UV(x0,y0),UV(x1,y0),UV(x1,y1),UV(x0,y1));return}const xa=x0-Math.floor(x0/MCAR)*MCAR,xb=xa+(x1-x0);KK.quad(k,a,b,c,d,n,uv(xa,y0),uv(xb,y0),uv(xb,y1),uv(xa,y1))};
 /* утоплене вікно: скло на 5 см усередині, відкоси й гумова рамка (рамка тонша за зазор стулок 1,2 см — відчинені стулки не врізаються) */
 const win=(s,x0,x1,y0,y1)=>{const zo=s*W,zi=s*(W-.05);side(K,'twin',s,x0,x1,y0,y1,W-.05);
  K.quad('tgk',[x0,y0,zo],[x1,y0,zo],[x1,y0,zi],[x0,y0,zi],[0,1,0],[0,0],[1,0],[1,1],[0,1]);K.quad('tgk',[x0,y1,zo],[x1,y1,zo],[x1,y1,zi],[x0,y1,zi],[0,-1,0],[0,0],[1,0],[1,1],[0,1]);
  for(const[x,nx]of[[x0,1],[x1,-1]])K.quad('tgk',[x,y0,zo],[x,y1,zo],[x,y1,zi],[x,y0,zi],[nx,0,0],[0,0],[1,0],[1,1],[0,1]);
  const zr=s*(W+.004),t=.035;K.box('tgk',(x0+x1)/2,y0+t/2,zr,x1-x0+2*t,t,.008,{only:s>0?'pz':'nz'});K.box('tgk',(x0+x1)/2,y1-t/2,zr,x1-x0+2*t,t,.008,{only:s>0?'pz':'nz'});
  for(const x of[x0+t/2,x1-t/2])K.box('tgk',x,(y0+y1)/2,zr,t,y1-y0,.008,{only:s>0?'pz':'nz'})};
 /* маска кабіни: опукла в плані (до 25 см уперед посередині, по краях — дотична до борту), завалена донизу й заокруглена до даху */
 const fB=(z,y)=>{const zt=Math.min(1,Math.abs(z)/W),yt=topY(z);let bz;
  if(v==='E'){/* Еж3: кути маски заокруглені в плані (радіус ~0,5 м), низ виступає вперед — покатий лоб */const e=zt<.62?1:Math.sqrt(Math.max(0,1-((zt-.62)/.38)**2)),w=Math.min(1,Math.max(0,(y-H0)/(yt-H0)));bz=e*(.24+.05*(1-zt*zt)+.1*(1-w))}else bz=.25*Math.pow(Math.max(0,1-zt*zt),.6);let by=1;if(y<-.1)by-=.55*((-.1-y)/.35)**2;const t=(y-(yt-.6))/.6;if(t>0)by*=1-t*t;return bz*Math.max(0,by)};
 for(let c=0;c<5;c++){const X=c*MCAR,L=19.2;for(const s of[-1,1]){const plat=s===ps;
   /* низ борту: вертикально до −0,15, нижче — завал усередину на 10 см */side(K,'tb',s,X,X+L,-.15,HF);K.surf('tb',(u,w)=>{const y=H0+(-.15-H0)*w;return[X+L*u,y,s*skZ(y)]},4,4,{uv:(u,w)=>uv(L*u,H0+(-.15-H0)*w),toward:[X+L/2,0,0],flip:1});
   const dr=MDR.map(d=>X+d);let prev=X;for(const xc of dr.concat([X+L+.65])){const a=prev,b=Math.min(X+L,xc-.65);
    /* біля кабіни Еж3 — свій матеріал (біла кабіна з дугою), uv від маски */const ce=v==='E'?(c===0&&a===X?X:c===4&&b===X+L?X+L:null):null,kb=ce===null?'tb':'tbc',UV=ce===null?null:(x,y)=>[Math.min(.999,Math.abs(x-ce)/1.75),(y-H0)/2.5];
    if(b-a>.2){side(K,kb,s,a,b,HF,HW1,0,UV);side(K,kb,s,a,b,HW2,HT,0,UV);if(b-a>1){side(K,kb,s,a,a+.32,HW1,HW2,0,UV);side(K,kb,s,b-.32,b,HW1,HW2,0,UV);win(s,a+.32,b-.32,HW1,HW2)}else side(K,kb,s,a,b,HW1,HW2,0,UV)}
    if(xc<X+L){side(K,'tb',s,xc-.65,xc+.65,1.95,HT);/* гумові ущільнювачі прорізу дверей (тонші за зазор стулок) */for(const e of[-.665,.665])K.box('tgk',xc+e,.98,s*(W+.003),.03,1.96,.006,{only:s>0?'pz':'nz'});K.box('tgk',xc,1.965,s*(W+.003),1.36,.03,.006,{only:s>0?'pz':'nz'});
     const leaf=(KK,x0,x1,ed)=>{const z=s*(W+.012),n=[0,0,s];KK.quad('tdo',[x0,HF,z],[x1,HF,z],[x1,1.95,z],[x0,1.95,z],n,[0,0],[1,0],[1,1],[0,1]);
      /* рельєф стулки: гумова рамка вікна й ущільнювач по краю, де стулки сходяться */const zr=s*(W+.017);for(const yy of[1.0,1.85])KK.box('tgk',(x0+x1)/2,yy,zr,x1-x0-.2,.03,.01,{only:s>0?'pz':'nz'});for(const xx of[x0+.11,x1-.11])KK.box('tgk',xx,1.425,zr,.03,.88,.01,{only:s>0?'pz':'nz'});KK.box('tgk',ed,.975,zr,.035,1.95,.012,{only:s>0?'pz':'nz'})};
     if(plat){leaf(KL,xc-.65,xc,xc-.018);leaf(KR,xc,xc+.65,xc+.018)}else{leaf(K,xc-.65,xc,xc-.018);leaf(K,xc,xc+.65,xc+.018)}}prev=xc+.65}}
  /* дах: заокруглені кромки в кольорі борту, склепіння — у кольорі даху */const th=p=>p<.2?A0*p/.2:p>.8?Math.PI-A0+A0*(p-.8)/.2:A0+(Math.PI-2*A0)*(p-.2)/.6;
  for(const[p0,p1,k,n]of[[0,.2,'tbe',4],[.2,.8,'troof',10],[.8,1,'tbe',4]])K.surf(k,(u,w)=>{const q=prof(th(p0+(p1-p0)*w));return[X+L*u,q[1],q[0]]},6,n,{toward:[X+L/2,0,0],flip:1});
  /* вентиляційні ковпаки на даху 81-717/718 */if(v!=='E')for(let x=X+1.4;x<X+L-1;x+=2.4)for(const zz of[-.5,.5])K.box('troof',x,topY(zz)+.03,zz,.7,.09,.34,{seg:1});
  /* торці між вагонами: стінка в кольорі борту з дверима переходу, ззовні; гумова гармошка і зчіпка */
  /* owl 29.12: «там следующий вагон должен быть, а не просто белая стена» — у торці двері переходу зі склом, крізь нього видно гармошку й салон сусіднього вагона */
  for(const[xe,de]of[[X,-1],[X+L,1]]){if((c===0&&de<0)||(c===4&&de>0))continue;const arc=[[W,HT]];for(let i=1;i<=12;i++)arc.push(prof(th(i/12)).slice());arc.push([-W,HT]);
   for(let i=0;i+1<arc.length;i++)K.tri('tew',[xe,HT,0],[xe,arc[i][1],arc[i][0]],[xe,arc[i+1][1],arc[i+1][0]],[de,0,0],[0,0],[0,1],[1,1]);
   mtEndWall(K,'tew',xe,de,W,H0+.1,HT);mtEndWall(KI,'tiw',xe-de*.03,-de,W-.04,HF,HT);
   for(const[KK,x,m]of[[K,xe+de*.004,'tgk'],[KI,xe-de*.034,'tgk']]){/* рамка дверей і гумка вікна */for(const z of[-MTED[0],MTED[0]])KK.box(m,x,(HF+MTED[1])/2,z,.006,MTED[1]-HF,.04,{seg:1});KK.box(m,x,MTED[1],0,.006,.04,2*MTED[0]+.04,{seg:1});
    for(const z of[-MTED[2],MTED[2]])KK.box(m,x,(MTED[3]+MTED[4])/2,z,.008,MTED[4]-MTED[3],.03,{seg:1});for(const y of[MTED[3],MTED[4]])KK.box(m,x,y,0,.008,.03,2*MTED[2]+.03,{seg:1})}
   KI.box('tiw',xe-de*.032,.95,-MTED[0]+.12,.01,.035,.12,{seg:1})/* ручка */;K.quad('tdg',[xe-de*.015,MTED[3],-MTED[2]],[xe-de*.015,MTED[3],MTED[2]],[xe-de*.015,MTED[4],MTED[2]],[xe-de*.015,MTED[4],-MTED[2]],[de,0,0],[0,0],[1,0],[1,1],[0,1])}
  /* гармошка — порожниста труба (без торців), щоб крізь скло дверей було видно сусідній вагон */
  if(c<4){K.box('tgk',X+L+.1,1.0,0,.2,2.0,1.2,{seg:1,skip:'px nx'});K.box('tund',X+L+.1,-.55,0,.4,.16,.22)}
  /* під підлогою: рама, обладнання різного розміру (не один ящик), візки з бічними рамами, буксами, пружинами, колесами і струмоприймачами третьої рейки */
  K.box('tund',X+L/2,-.5,0,L-.6,.1,2.3,{seg:4});const eq=[[5.2,1.4,.42,.9,.55],[7.3,1.9,.36,1.0,-.45],[9.6,1.2,.45,.8,.6],[11.4,2.2,.4,1.1,-.35],[13.7,1.5,.38,.9,.5]];
  for(const[ex,lx,hy,wz,zz]of eq)K.box('tund',X+ex,-.55-hy/2,zz,lx,hy,wz,{seg:2});
  for(const bx of[X+2.9,X+L-2.9]){K.box('tbg',bx,-.66,0,1.0,.18,1.8);for(const s of[-1,1]){K.box('tbg',bx,-.76,s*.99,2.7,.2,.09);K.box('tbg',bx,-.62,s*.99,1.2,.12,.12);for(const dx of[-.5,.5])K.cyl('tch',bx+dx,-.58,s*.99,.075,.2,8);
    for(const dx of[-1.05,1.05]){K.cyl('twh',bx+dx,-.71,s*.76,.39,.1,16,{rx:Math.PI/2});K.cyl('tbg',bx+dx,-.71,s*.76,.12,.14,8,{rx:Math.PI/2});K.box('tbg',bx+dx,-.71,s*1.05,.26,.24,.16)}K.box('tbg',bx+1.45,-.98,s*1.16,.32,.06,.22)}}
  /* салон: підлога, стеля зі смугою світла, стіни під і над вікнами, сидіння вздовж бортів, поручні */KI.box('tifl',X+L/2,.03,0,L-.1,0,2*W-.06,{only:'py',seg:4,T:1});KI.box('tice',X+L/2,HT-.02,0,L-.1,0,2*W-.06,{only:'ny',seg:4});KI.box('tlit',X+L/2,HT-.04,0,L-.4,0,.32,{only:'ny',seg:20});
  for(const s of[-1,1]){/* обшивка салону — лише між дверима: суцільна панель (двобічний матеріал) закривала проріз дверей знизу, і з платформи пасажир у дверях був видний «по пояс» (owl 29.12) */
   const iw=(x0,x1,y0,y1)=>{if(x1-x0>.05)KI.box('tiw',(x0+x1)/2,(y0+y1)/2,s*(W-.03),x1-x0,y1-y0,0,{only:s>0?'nz':'pz',seg:Math.max(1,Math.round((x1-x0)/4))})};let pv=X+.05;for(const d of MDR){iw(pv,X+d-.65,HF,HW1);iw(pv,X+d-.65,HW2,HT);iw(X+d-.65,X+d+.65,1.95,HT);pv=X+d+.65}iw(pv,X+L-.05,HF,HW1);iw(pv,X+L-.05,HW2,HT);
   for(let i=0;i+1<MDR.length;i++){const a=X+MDR[i]+.75,b=X+MDR[i+1]-.75;KI.box('tse',(a+b)/2,.46,s*(W-.3),b-a,.1,.46);KI.box('tse',(a+b)/2,.78,s*(W-.07),b-a,.5,.08)}
   for(const d of MDR)for(const e of[-.66,.66])KI.cyl('tpo',X+d+e,1,s*(W-.12),.022,2,6)}
  for(let i=0;i+1<MDR.length;i++)KI.cyl('tpo',X+(MDR[i]+MDR[i+1])/2,1,0,.022,2,6);for(const s2 of[-1,1])KI.box('tpo',X+9.6,1.9,s2*.68,18.4,.035,.035)/* поздовжні поручні під стелею */}
 /* кабіни з обох кінців: опукла маска (поверхня), відблиск на склі, круглі фари з хромованими обідками, червоні габарити, срібний буфер, зчіпка; перегородка кабіни в салоні */
 for(const[fx,dir]of[[0,-1],[5*MCAR-.2,1]]){const FX=(z,y)=>fx+dir*(.004+fB(z,y));
  const FP=(u,w)=>{let z=-W+2*W*u;const y=H0+(topY(z)-H0)*w;z*=skZ(y)/W;return[z,y]};/* знизу маска звужується разом із заваленим бортом */
  K.surf('tfr',(u,w)=>{const[z,y]=FP(u,w);return[FX(z,y),y,z]},16,18,{uv:(u,w)=>{const[z,y]=FP(u,w);return[(z+1.35)/2.7,Math.min(.999,(y+.45)/3.0)]},toward:[fx-dir*6,1,0],flip:1});
  const gl=v==='E'?[[-1,1,1.12,2.12]]:v==='8'?[[-1.07,-.62,1,1.97],[-.5,.76,1,2.05],[.88,1.08,1.05,1.95]]:[[-1.12,-.1,1.15,2.1],[.1,1.12,1.15,2.1]];
  for(const[z0,z1,y0,y1]of gl)K.surf('tfg',(u,w)=>{const z=z0+(z1-z0)*u,y=y0+(y1-y0)*w;return[FX(z,y)+dir*.006,y,z]},4,3,{uv:(u,w)=>[u,w],toward:[fx-dir*6,1,0],flip:1});
  const lamp=(z,y,rr,k)=>{const x=FX(z,y);K.cyl('tch',x+dir*.015,y,z,rr+.025,.03,14,{rz:Math.PI/2});K.cyl(k,x+dir*.035,y,z,rr,.02,14,{rz:Math.PI/2})};
  const HL=v==='E'?[[-.84,.6],[-.64,.6],[.64,.6],[.84,.6]]:v==='8'?[[-.42,.5],[-.27,.5],[-.12,.5],[.12,.5],[.27,.5],[.42,.5]]:[[-.85,.55],[-.68,.55],[.68,.55],[.85,.55]];
  for(const[z,y]of HL)lamp(z,y,v==='8'?.055:.075,dir<0?'tlh':'tlr');for(const z of[-1.0,1.0])lamp(v==='E'?z*.88:z,v==='E'?2.19:2.17,.06,'tlr');
  /* срібний буфер (смуга вздовж маски) і зчіпка */const yb=v==='8'?.0:v==='E'?-.17:-.1;for(const[y0,y1,o0,o1]of[[yb-.035,yb+.035,.035,.035],[yb+.035,yb+.035,0,.035],[yb-.035,yb-.035,0,.035]])K.surf('tch',(u,w)=>{const z=-1.22+2.44*u,y=y0+(y1-y0)*w;return[FX(z,y)+dir*(o0+(o1-o0)*w),y,z]},16,1,{toward:[fx-dir*6,yb,0],flip:1})
  K.box('tund',fx+dir*.35,-.62,0,.7,.22,.3);K.box('tbg',fx+dir*.72,-.62,0,.16,.32,.36);
  KI.box('tiw',fx-dir*1.05,(HF+HT)/2,0,0,HT-HF,2*W-.08,{only:dir>0?'nx':'px'})}
 /* світло у вершинах: салон — рівне (як було); кузов — «ключове» згори-збоку, затінення донизу і відблиск на заокруглених кромках, що робить об'єм видимим */
 const ltI=(px,py,pz,nx,ny,nz,o)=>{const q=ny>.5?.78:ny<-.5?(py>1.5?.95:.32):.92+.06*nx;o[0]=o[1]=o[2]=q};
 const lt=(px,py,pz,nx,ny,nz,o)=>{if(ny<-.5){o[0]=o[1]=o[2]=.3;return}const d=.85*ny+.5*Math.abs(nz)+.25*Math.abs(nx);let q=.66+.36*Math.max(0,d);if(Math.abs(nx)>.5)q+=.06;
  if(ny<.5){q*=py<0?.7+.3*Math.max(0,(py+.45)/.45):.86+.16*Math.min(1,py/2);if(py>1.88&&py<2.06&&Math.abs(nz)>.5)q+=.07/* відбиток ламп станції під кромкою */}const s=Math.max(0,.78*ny+.62*Math.abs(nz));q+=Math.pow(s,24)*.42;q=Math.min(1.15,q);o[0]=o[1]=o[2]=q};
 mtFinish(K,T,MAT,lt);mtFinish(KI,T,MAT,ltI);const DL=new THREE.Group(),DR=new THREE.Group();T.add(DL);T.add(DR);mtFinish(KL,DL,MAT,lt);mtFinish(KR,DR,MAT,lt);T.userData.DL=DL;T.userData.DR=DR;return T}

/* самоперевірка вагона (автотест metro_train_detail, owl 29.12: «картонні коробки, а не нормальні вагони»): у потязі на станції — детальний кузов, а не плоский ящик:
   опукла маска кабіни (≥15 см уперед), заокруглений дах вище кромок, утоплене скло вікон, гумові рамки, круглі фари, візки з рамами, буфер; і не надто важкий (трикутників на потяг ≤ 60 тис.) */
function mtTrainCheck(T){const bad=[],M={};let tri=0;T.traverse(o=>{if(o.isMesh&&/^met_/.test(o.name)){const k=o.name.slice(4),P=o.geometry.attributes.position;tri+=P.count/3;const q=M[k]||(M[k]={n:0,x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9});q.n+=P.count/3;
  for(let i=0;i<P.count;i++){const x=P.getX(i)+o.position.x,y=P.getY(i),z=P.getZ(i);if(x<q.x0)q.x0=x;if(x>q.x1)q.x1=x;if(y<q.y0)q.y0=y;if(y>q.y1)q.y1=y;if(z<q.z0)q.z0=z;if(z>q.z1)q.z1=z}}});
 const need=(k,n,why)=>{if(!M[k]||M[k].n<n)bad.push(why+' ('+k+' '+(M[k]?M[k].n:0)+')')};
 need('tfr',200,'маска кабіни плоска');if(M.tfr){const d=Math.max(-M.tfr.x0,M.tfr.x1-(5*MCAR-.2));if(d<.15)bad.push('маска не опукла: '+d.toFixed(2)+' м')}
 need('troof',300,'дах без склепіння');if(M.troof&&M.troof.y1<2.4)bad.push('дах низький/плоский: '+M.troof.y1.toFixed(2));need('tbe',150,'кромки даху не заокруглені');
 need('twin',20,'нема скла вікон');if(M.twin&&Math.max(Math.abs(M.twin.z0),Math.abs(M.twin.z1))>1.35-.03)bad.push('скло не утоплене');
 need('tgk',300,'нема гумових рамок вікон/дверей');need('tch',200,'нема буфера/обідків фар');need('tbg',150,'візки без рам');need('tlh',60,'нема круглих фар');need('tfg',8,'нема відблиску на лобовому склі');
 /* вигляд як на фото owl (metro_train_look, owl 29.12: «все одно синя коробка»): кольори кузова, кабіна й маска — з образців transport-2026-12-28 */
 const lv=T.userData.lv,img=k=>{let m=null;T.traverse(o=>{if(!m&&o.isMesh&&o.name==='met_'+k&&o.material&&o.material.map&&o.material.map.image&&o.material.map.image.getContext)m=o.material.map.image});return m},
  px=(im,u,y,y0,yh)=>{const d=im.getContext('2d').getImageData(Math.min(im.width-1,u*im.width|0),Math.min(im.height-1,Math.max(0,(1-(y-y0)/yh)*im.height|0)),1,1).data;return[d[0],d[1],d[2]]},
  col=k=>{let c=null;T.traverse(o=>{if(!c&&o.isMesh&&o.name==='met_'+k&&o.material&&o.material.color)c=o.material.color});return c?[c.r*255,c.g*255,c.b*255]:null},
  blue=(c,mb)=>c&&c[2]>=mb&&c[2]-c[0]>=50,grey=c=>c&&Math.max(c[0],c[1],c[2])-Math.min(c[0],c[1],c[2])<28&&c[1]>110,
  dark=c=>c&&Math.max(c[0],c[1],c[2])<45,white=c=>c&&Math.min(c[0],c[1],c[2])>200,hx=c=>c?'#'+c.map(q=>Math.round(q).toString(16).padStart(2,'0')).join(''):'—';
 const tb=img('tb'),fr=img('tfr');if(!tb||!fr)bad.push('нема текстур борту/маски');else{const sd=px(tb,.3,.5,-.45,2.5),roof=col('troof');
  if(!grey(roof))bad.push('дах не сірий, як на образці ('+hx(roof)+')');
  if(lv==='E'){if(!blue(sd,90))bad.push('борт Еж3 не синій, як на образці ('+hx(sd)+')');const c=img('tbc');if(!c)bad.push('нема білої кабіни з синьою дугою на борту');else if(!white(px(c,.05,1.0,-.45,2.5))||!blue(px(c,.9,1.5,-.45,2.5),90))bad.push('кабіна на борту не біла з дугою');
   if(!dark(px(fr,.5,.9,-.45,3.0)))bad.push('маска Еж3 не чорна');if(!white(px(fr,.5,.26,-.45,3.0)))bad.push('нема білого фартуха');if(!blue(px(fr,.5,.08,-.45,3.0),80))bad.push('нема синьої смуги на фартусі');
   if(!grey(px(fr,.5,2.19,-.45,3.0)))bad.push('нема табло маршруту');if(M.tfr&&M.tfr.n<250)bad.push('кути маски не заокруглені')}
  else if(lv==='8'){if(!blue(sd,160)||sd[1]<95)bad.push('борт 81-718 не блакитний, як на образці ('+hx(sd)+')');if(!grey(col('tbe')))bad.push('кромки даху 81-718 не сірі');if(!dark(px(fr,.5,.6,-.45,3.0)))bad.push('маска 81-718 не чорна')}
  else{if(!blue(sd,110))bad.push('борт 81-717 не синій ('+hx(sd)+')');if(!grey(col('tbe')))bad.push('кромки даху 81-717 не сірі')}}
 /* торці між вагонами (owl 29.12: «там следующий вагон должен быть, а не просто белая стена»): із салону крізь скло дверей переходу видно салон сусіднього вагона */
 {T.updateMatrixWorld(true);const ms=[];T.traverse(o=>{if(o.isMesh&&/^met_/.test(o.name)&&!/^met_(tdg|twin|tfg)$/.test(o.name))ms.push(o)});const rc=new THREE.Raycaster(),O=new THREE.Vector3(),D=new THREE.Vector3(),inv=new THREE.Matrix4().copy(T.matrixWorld).invert();let shut=0,ex='';
  for(let c=0;c<4;c++)for(const de of[1,-1])for(const y of[1.25,1.6])for(const z of[-.15,.15]){O.set(de>0?c*MCAR+15:(c+1)*MCAR+4,y,z).applyMatrix4(T.matrixWorld);D.set(de,0,0).transformDirection(T.matrixWorld);rc.set(O,D);rc.far=30;
   const h=rc.intersectObjects(ms,false)[0],lx=h?h.point.clone().applyMatrix4(inv).x:de*1e9;if(de>0?lx<(c+1)*MCAR+.05:lx>c*MCAR+19.15){shut++;if(!ex)ex=' — вагон '+(c+1)+(de>0?' вперед':' назад')+', упор у '+(h?h.object.name:'')}}
  if(shut)bad.push('торець між вагонами глухий: сусідній вагон не видно ('+shut+' з 32 променів'+ex+')')}
 if(tri>60000)bad.push('потяг важкий: '+tri+' трикутників');return{tri,bad}}
function metTrainLook(st){metEnter(st);const out=[];for(const T of MET.TR){const c=mtTrainCheck(T);out.push({lv:T.userData.lv,tri:c.tri,bad:c.bad})}return out}
window.metTrainLook=metTrainLook;window.mtTrainCheck=mtTrainCheck;

/* ---------- станція ---------- */
/* побудова станції не чіпає Math.random (three.js бере його на кожен новий об'єкт — тут їх тисячі): на час побудови — свій генератор,
   потім «спалюємо» стільки викликів, скільки брала стара побудова (MRB), і люди створюються з тієї самої точки випадковості, що й до 28.12 */
function metBuild(st){if(MET.G[st])return MET.G[st];const mr=Math.random;Math.random=mulberry(31+METIN.indexOf(st)*7);try{return mtBuildSt(st,mr)}finally{Math.random=mr}}
function mtBuildSt(st,mr){MET.y=TH(MET.AX,MET.AZ)+420;
 const G=new THREE.Group();G.position.set(MET.AX,MET.y,MET.AZ);G.userData.dr=1;G.visible=false;scene.add(G);MET.G[st]=G;
 const SY=MET.SY=st==='Університет'?'U':st==='Держпром'?'D':st==='Історичний музей'?'I':st==='Архітектора Бекетова'?'B':'K',S=MST[SY],r=mulberry(9001+METIN.indexOf(st)*131),K=mtKit(),L=[],X2=METX[st];
 const lamp=(x,y,z,i,s,c)=>L.push([x,y,z,...(c||S.lamp),i,s||3.2]),COOL=[.92,.97,1];
 const polish=SY==='U'||SY==='I'||SY==='K'?.8:.86;
 const MAT={fl:{tex:mtGran(r,S.FL,S.FLs,2),op:polish},edge:{tex:mtGran(r,'#ddd7cc',['#f4f1ea','#9a948a'],2)},dec:{tex:mtGran(r,SY==='U'?'#ece6dc':SY==='B'?'#a2553f':SY==='I'?'#cdbca6':'#8d8f91',null,1,false)},
  tw:{tex:SY==='D'?mtTex(128,128,(g,w,h)=>{/* світло-блакитна плитка ~15×15 см зі світлими швами */for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){g.fillStyle=mtShade(S.TW,.93+r()*.12);g.fillRect(x,y,15,15)}g.fillStyle='rgba(240,244,244,.7)';for(let y=15;y<h;y+=16)g.fillRect(0,y,w,1);for(let x=15;x<w;x+=16)g.fillRect(x,0,1,h)}):SY==='B'?mtTex(128,128,(g,w,h)=>{/* червона плитка 15×7,5 см */for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=16){g.fillStyle=mtShade(S.TW,.88+r()*.22);g.fillRect(x,y,15,7)}g.fillStyle='rgba(235,225,215,.55)';for(let y=7;y<h;y+=8)g.fillRect(0,y,w,1);for(let y=0;y<h;y+=8)for(let x=15;x<w;x+=16)g.fillRect(x,y,1,8)}):mtMarb(r,S.TW,S.TV,2,3,6),mir:1},
  tp:{tex:mtGran(r,S.TP,['#6d6a68','#1c1a19'],2),mir:1},twg:{tex:mtGran(r,'#7b7e7f',['#a9acab','#3d3f40'],2),mir:1},twu:{tex:mtPlain(r,'#eeeeea',.03),mir:1},pm:{tex:SY==='B'?mtTex(256,256,(g,w,h)=>{/* бурі й бежеві мармурові блоки ~0,9×0,45 м з прожилками і тонкими швами (фото «Архітектора Бекетова») */for(let y=0;y<h;y+=64)for(let x=-((y/64)%2)*64;x<w;x+=128){g.fillStyle=['#93725d','#a88a70','#9c7c64','#b39678','#8a6a55'][(r()*5)|0];g.fillRect(x,y,128,64);g.save();g.beginPath();g.rect(x,y,128,64);g.clip();for(let k=0;k<4;k++){g.strokeStyle='rgba(70,45,30,.25)';g.lineWidth=1+r()*2;g.beginPath();const y0=y+r()*64;g.moveTo(x,y0);g.bezierCurveTo(x+40,y0+(r()-.5)*40,x+80,y0+(r()-.5)*40,x+128,y0+(r()-.5)*30);g.stroke()}g.restore()}g.fillStyle='rgba(60,40,30,.35)';for(let y=0;y<h;y+=64)g.fillRect(0,y,w,1);for(let y=0;y<h;y+=64)for(let x=-((y/64)%2)*64;x<w;x+=128)g.fillRect(x,y,1,64);mtSpk(g,w,h,r,900,.06,2)}):mtMarb(r,S.PM,S.PV,1,2,SY==='D'?2:7),mir:1},
  ce:{tex:mtPlain(r,S.CE,.03),mir:1},conc:{tex:mtConc(r)},slp:{tex:mtPlain(r,'#77746f',.1,3)},rail:{c:0x4c4a48},railh:{c:0xb8bcc0},crail:{c:0x8a8880},tub:{tex:mtTub(r)},dark:{c:0x2a2826},dkm:{c:0x3a3c3f,mir:1},
  st:{tex:mtSteel(r),mir:1},wood:{tex:mtWood(r),mir:1},rub:{c:0x151515},lmp:{c:new THREE.Color(1,.97,.9).getHex(),emit:1,mir:1},cry:{c:0xe8f0ff,emit:1,mir:1},rb:{tex:mtMarb(r,'#f1ece2','#c9c2b6',1,2,3),mir:1},gd:{tex:mtTex(64,64,(g,w,h)=>{g.fillStyle='#b89a48';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=6){g.fillStyle='rgba(60,40,10,.4)';g.fillRect(x,0,2,h)}}),mir:1},
  vf:{tex:mtGran(r,'#8f8a86',['#b9b2ab','#3e3a37'],2),op:.84},vw:{tex:mtMarb(r,'#d6cbbb','#b3a693',2,3,5),mir:1},vce:{tex:mtPlain(r,'#eeeeea',.03),mir:1},lmpv:{c:0xf4f9ff,emit:1,mir:1},glass:{c:0xd6e6ef,emit:1,mir:1},kas:{c:0xf6e8c8,emit:1,mir:1},
  esc:{tex:mtPlain(r,'#ecebe6',.03)},escr:{c:0xb4afa6},stp:{tex:mtTex(64,64,(g,w,h)=>{g.fillStyle='#4a4b4d';g.fillRect(0,0,w,h);g.fillStyle='#7a7b7d';for(let x=0;x<w;x+=4)g.fillRect(x,0,1,h)})},yl:{c:0xf1c232,emit:1},grn:{c:0x31d158,emit:1},red:{c:0xff3b30,emit:1},sg:{c:0x1f4f8f},
   /* фото owl 29.12: темний граніт пілонів «Держпрому», бірюзові рамки табло, мідно-рожева рамка лампи «Бекетова», ребра склепіння, червоний граніт вестибюля */
   dg:{tex:mtGran(r,'#55595a',['#8b8e8d','#232525'],2),mir:1},tq:{c:0x2b9ca2,mir:1},cu:{c:0xc58a74,mir:1},rib:{tex:mtPlain(r,'#e4e0d8',.03),mir:1},vrd:{tex:mtGran(r,'#9c3f33',['#c2675a','#4e1a14'],2),op:.9},vcol:{tex:mtMarb(r,'#e2d8c4','#c2b59c',1,3,4),mir:1},tkb:{c:0x2160c4,mir:1}};
 MET.C=[];MPX.seats=[];
 /* ===== зала: підлога, край платформи, ніша під платформою ===== */
 K.box('fl',40,0,0,80,0,17.6,{only:'py',seg:1,T:2.4});
 if(SY==='U')for(let x=10;x<=70;x+=10)K.surf('dec',(u,v)=>{const a=u*6.2832,R=2.55+v*.32;return[x+Math.cos(a)*R,.004,Math.sin(a)*R]},40,1,{T:1});
 else if(SY==='I')/* фото: коричнева підлога з тонкою світлою сіткою навскіс */for(const d of[-1,1])for(let c=-8.6;c<88.6;c+=2.6){const z0=Math.max(-8.6,d>0?-c:c-80),z1=Math.min(8.6,d>0?80-c:c);if(z1-z0<.3)continue;K.surf('dec',(u,v)=>{const z=z0+(z1-z0)*u,w=(v-.5)*.09;return[c+d*z+w,.004,z]},Math.max(1,Math.round((z1-z0)/4)),1,{T:1})}
 else if(SY==='B')for(let x=10;x<80;x+=10)for(const s of[-1,1])K.surf('dec',(u,v)=>{const t=u;return[x-3+t*6,.004,s*(2.2-Math.abs(t-.5)*2.4)*(1-v*.25)]},12,1,{T:1});
 for(const s of[-1,1]){const fz=s>0?'pz':'nz',bz=s>0?'nz':'pz';K.box('edge',40,.002,s*9.05,80,0,.5,{only:'py',seg:2,T:1});K.box('edge',40,-.15,s*9.3,80,.3,0,{only:fz,seg:2,T:1});K.box('dark',40,-.3,s*9.075,80,0,.45,{only:'ny',seg:4});
  K.box('conc',40,-.83,s*8.85,80,1.06,0,{only:fz,seg:3,T:3});
  /* ===== колія: бетонне ложе, водовідвід, шпали, рейки, контактна рейка з кожухом і кронштейнами ===== */
  const bz0=8.85,bw=MTW-bz0;K.box('conc',40,MRL-.25,s*(bz0+bw/2),200,0,bw,{only:'py',seg:3,T:3});K.box('dark',40,MRL-.247,s*MTZ,200,0,.32,{only:'py',seg:10});
  for(let x=-28;x<108;x+=.6)K.box('slp',x,MRL-.19,s*MTZ,.22,.12,2.5,{skip:'ny',seg:3,T:1});
  for(const e of[-.76,.76]){const z=s*MTZ+e;K.box('railh',40,MRL-.025,z,200,.05,.07,{seg:20,skip:'ny'});K.box('rail',40,MRL-.105,z,200,.11,.025,{seg:20,only:'pzz nz pz'});K.box('rail',40,MRL-.17,z,200,.02,.14,{seg:20,only:'py pz nz'})}
  const cz=s*(MTZ+1.5);K.box('crail',40,MRL+.07,cz,200,.05,.12,{seg:20});K.box('st',40,MRL+.16,cz,200,.03,.2,{seg:20});for(let x=-28;x<108;x+=5)K.box('rail',x,MRL-.02,cz+s*.04,.1,.3,.22);
  /* ===== колійна стіна: цоколь, облицювання, металеві літери назви ===== */
  K.box('tp',40,(MRL-.25+.5)/2,s*MTW,80,.5-(MRL-.25),0,{only:bz,seg:2,T:2.4});if(SY==='D'){/* фото owl 29.12 «Держпром»: знизу сірий граніт до 1,3 м, далі світло-блакитна плитка з бірюзовою смужкою, угорі біла стіна */
   K.box('twg',40,(.5+1.3)/2,s*MTW,80,.8,0,{only:bz,seg:1.2,T:2.4});K.box('tw',40,(1.3+2.75)/2,s*MTW,80,1.45,0,{only:bz,seg:1.2,T:1.2});K.box('tq',40,2.78,s*(MTW-.012),80,.06,.025,{seg:4,T:1});
   K.box('twu',40,(2.81+3.9)/2,s*MTW,80,1.09,0,{only:bz,seg:1.2,T:2.4});K.box('dkm',40,1.3,s*(MTW-.01),80,.02,.02,{seg:4})}
  else K.box('tw',40,(.5+3.9)/2,s*MTW,80,3.4,0,{only:bz,seg:1.2,T:2.4});K.box('st',40,.52,s*(MTW-.02),80,.05,.04,{seg:10})}
 /* назва станції на колійній стіні — літери з металу (за фото: «Держпром», «Університет») */{const nm=st.toUpperCase(),Lw=Math.max(4.2,nm.length*.46),gold=SY==='U'||SY==='I'||SY==='K';
  const tx=mtTex(1024,96,(g,w,h)=>{g.clearRect(0,0,w,h);g.font='bold 74px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=gold?'#c9a75a':SY==='D'?'#24363c':'#d9dde0';g.fillText(nm,w/2,h/2+4,w-20);g.fillStyle='rgba(0,0,0,.35)';g.globalCompositeOperation='source-atop';g.fillRect(0,h*.62,w,h*.38)});
  MAT.nm={tex:tx,at:.4,mir:1};for(const s of[-1,1])for(const x of[14,40,66]){const z=s*(MTW-.03),y0=2.0,y1=2.0+.8*Lw/10.6;K.quad('nm',[x-Lw/2,y0,z],[x+Lw/2,y0,z],[x+Lw/2,y1,z],[x-Lw/2,y1,z],[0,0,-s],s>0?[1,0]:[0,0],s>0?[0,0]:[1,0],s>0?[0,1]:[1,1],s>0?[1,1]:[0,1])}}
 /* ===== пілони / колони, арки між пілонами, балки ===== */
 const PX=[];for(let x=S.P0;x<80;x+=S.PS)PX.push(x);const BT=SY==='D'?5.0:S.PH+.5;
 for(const s of[-1,1]){const z0=s*S.PZ;
  for(const x of PX){if(S.col){K.cyl('pm',x,S.PH/2,z0,.4,S.PH,20,{hs:6,keep:1,su:2.4,sv:S.PH/1.6});K.cyl('pm',x,S.PH-.18,z0,.4,.36,20,{top:1.55});K.box('pm',x,S.PH+.06,z0,1.35,.12,1.35,{T:1});K.cyl('tp',x,.13,z0,.52,.26,20);MET.C.push([x,z0,.6,.6]);continue}
   K.box('pm',x,S.PH/2+.08,z0,S.PW,S.PH-.16,S.PD,{T:1.8,seg:.8,skip:'py ny'});K.box('tp',x,.08,z0,S.PW+.04,.16,S.PD+.04,{skip:'ny py',T:1});
   if(SY==='D'||SY==='I'){/* скошений верх пілона */const y0=S.PH,y1=SY==='D'?4.6:S.PH+.5,a=S.PW/2,b=S.PD/2,A=a+(SY==='D'?.5:.35),B=b+.3;const c=[[-a,-b],[a,-b],[a,b],[-a,b]],C=[[-A,-B],[A,-B],[A,B],[-A,B]];
    for(let i=0;i<4;i++){const j=(i+1)%4,p0=[x+c[i][0],y0,z0+c[i][1]],p1=[x+c[j][0],y0,z0+c[j][1]],p2=[x+C[j][0],y1,z0+C[j][1]],p3=[x+C[i][0],y1,z0+C[i][1]];const mx=(c[i][0]+c[j][0])/2,mz=(c[i][1]+c[j][1])/2,l=Math.hypot(mx,mz)||1;K.quad('pm',p0,p1,p2,p3,[mx/l*.8,.6,mz/l*.8],[p0[0]/1.8+p0[2]/1.8,0],[p1[0]/1.8+p1[2]/1.8,0],[p2[0]/1.8+p2[2]/1.8,.4],[p3[0]/1.8+p3[2]/1.8,.4])}}
   else{if(SY==='K')for(const f of[-1,1])for(let k=-3;k<=3;k++)K.box('rb',x+k*.5,S.PH/2,z0+f*(S.PD/2+.03),.12,S.PH,.06,{T:1,seg:1});if(SY==='B')for(const e of[-1,1]){/* золоте «віяло» на боковій грані пілона: вузьке внизу, широке під табло (фото) */const xf=x+e*(S.PW/2+.015),y0=.75,y1=S.PH-.9;K.surf('gd',(u,v)=>{const hw=.09+.62*Math.pow(v,1.6);return[xf,y0+(y1-y0)*v,z0+(u-.5)*2*hw]},8,8,{toward:[xf+e,2,z0],T:.5})}}
   MET.C.push([x,z0,S.PW/2,S.PD/2])}
  /* ===== деталі за фото owl 29.12 ===== */
   if(SY==='D'){/* пілони: світлий граніт, посередині широка смуга темного граніту на обох лицях */for(const x of PX)for(const f of[-1,1])K.box('dg',x,S.PH/2+.08,z0+f*(S.PD/2+.015),1.15,S.PH-.16,.03,{T:1.2,only:f>0?'pz':'nz'});
    /* табло в бірюзових рамках у прорізах між пілонами */for(let i=0;i+1<PX.length;i++){const x=(PX[i]+PX[i+1])/2;K.box('tq',x,3.5,z0,3.0,.66,.12,{T:1});const kk='sgP';if(!MAT[kk])MAT[kk]={tex:mtSign([METX[st]?'Перехід на станцію «'+METX[st]+'»':'До поїздів',st],512,96,'#1f2b30','#e8f4f4'),emit:1,mir:1};
     for(const f of[-1,1]){const z=z0+f*.065;K.quad(kk,[x-1.38,3.22,z],[x+1.38,3.22,z],[x+1.38,3.78,z],[x-1.38,3.78,z],[0,0,f],f>0?[0,0]:[1,0],f>0?[1,0]:[0,0],f>0?[1,1]:[0,1],f>0?[0,1]:[1,1])}}}
   if(SY==='B'){/* фото: у прорізах між пілонами золоті «віяла» під табло в мідно-рожевих рамках */for(let i=0;i+1<PX.length;i++){const xa=PX[i]+S.PW/2,xb=PX[i+1]-S.PW/2,xm=(xa+xb)/2;K.box('cu',xm,S.PH-.55,z0,xb-xa,.6,.14,{T:1});const kk='sgB2';if(!MAT[kk])MAT[kk]={tex:mtSign(['До поїздів',st],512,96,'#262a30','#eef0f2'),emit:1,mir:1};
     for(const f of[-1,1]){const z=z0+f*.075;K.quad(kk,[xm-2.2,S.PH-.8,z],[xm-.2,S.PH-.8,z],[xm-.2,S.PH-.3,z],[xm-2.2,S.PH-.3,z],[0,0,f],f>0?[0,0]:[1,0],f>0?[1,0]:[0,0],f>0?[1,1]:[0,1],f>0?[0,1]:[1,1]);}}}
   if(SY==='U'){/* балкони-галереї за колонами над краєм платформи: світлий мармуровий парапет, вигнутий у бік колій (фото «колонни, балкон») */for(const x of PX){const xa=x+.45,xb=x+S.PS-.45;if(xb>79.5)continue;const bz=u=>s*(S.PZ+.35+Math.sin(Math.PI*u)*.6);
     K.surf('pm',(u,v)=>[xa+(xb-xa)*u,4.15+.87*v,bz(u)],16,1,{toward:[(xa+xb)/2,4.5,0],T:1.6});K.surf('pm',(u,v)=>[xa+(xb-xa)*u,4.15,s*(S.PZ+.35)+(bz(u)-s*(S.PZ+.35))*v],16,1,{toward:[(xa+xb)/2,0,s*S.PZ],T:1.6});
     K.surf('dkm',(u,v)=>[xa+(xb-xa)*u,5.03,bz(u)+(v-.5)*.08],16,1,{toward:[(xa+xb)/2,9,0]})}}
   if(SY==='I'){/* зубчасті капітелі (зигзаг) уздовж балки над пілонами */const zf=s*(S.PZ-(S.PD+.2)/2),L=1.25;for(let x=0;x<80-1e-6;x+=L){const A=[x,BT,zf],B=[x+L,BT,zf],C=[x+L/2,BT-.62,zf],P=[x+L/2,BT-.12,zf-s*.34];
     K.quad('pm',A,C,P,P,[-.5,-.3,-s],[0,0],[.5,1],[.5,.5],[.5,.5]);K.quad('pm',C,B,P,P,[.5,-.3,-s],[.5,1],[1,0],[.5,.5],[.5,.5]);K.quad('pm',A,P,B,B,[0,.6,-s],[0,0],[.5,.5],[1,0],[1,0])}}
   /* балка над рядом пілонів (колон) */K.box(S.col?'ce':'pm',40,(BT+(S.col?S.PH+.12:S.PH))/2,z0,80,BT-(S.col?S.PH+.12:S.PH),S.col?.9:S.PD+.2,{T:2.4,seg:1.5,skip:'py'});
  /* арки між пілонами (не «Держпром» — там прямий проріз зі скошеними кутами) */if(!S.col&&SY!=='D')for(let i=0;i+1<PX.length;i++){const xa=PX[i]+S.PW/2,xb=PX[i+1]-S.PW/2,ya=S.PH-.8,yc=S.PH,ay=u=>ya+(yc-ya)*Math.sin(Math.PI*u);
   for(const f of[-1,1]){const zf=z0+f*S.PD/2;K.surf('pm',(u,v)=>{const y=ay(u);return[xa+(xb-xa)*u,y+(yc-y)*v,zf]},12,1,{toward:[(xa+xb)/2,2,zf+f]})}
   K.surf('pm',(u,v)=>[xa+(xb-xa)*u,ay(u),z0-S.PD/2+S.PD*v],12,1,{toward:[(xa+xb)/2,0,z0]})}}
 /* ===== склепіння: центральне над залою, бічні над платформами й коліями ===== */
 const zi=S.col?S.PZ-.45:S.PZ-(S.PD+.2)/2,zo=S.col?S.PZ+.45:S.PZ+(S.PD+.2)/2,TWT=3.9,rise=S.col?0:1.7;
 if(S.col){/* «Університет»: плоска стеля з нішами-куполами над люстрами (профіль по радіусу: купол, два уступи-кільця) */const prof=R=>R<3.1?5.62+.82*Math.sqrt(Math.max(0,1-(R/3.1)**2)):R<3.32?5.78:R<3.6?5.7:5.62;
  for(let x0=0;x0<80;x0+=10){const cx=x0+5,hx=5,hz=zi;const dome=cx>=10&&cx<=70;
   if(!dome){K.box('ce',cx,5.62,0,10,0,2*zi,{only:'ny',seg:2});continue}
   const RS=[0,.6,1.1,1.6,2,2.35,2.65,2.85,3.0,3.1,3.101,3.32,3.321,3.6,3.601];K.surf('ce',(u,v)=>{const a=u*6.2832,ca=Math.cos(a),sa=Math.sin(a),Rb=Math.min(hx/Math.max(1e-3,Math.abs(ca)),hz/Math.max(1e-3,Math.abs(sa)));const j=Math.round(v*RS.length);const R=j<RS.length?RS[j]:Rb;return[cx+ca*Math.min(R,Rb),prof(Math.min(R,Rb)),sa*Math.min(R,Rb)]},48,RS.length,{toward:[cx,2,0],uv:(u,v)=>[u*6,v*3]})}
  for(const s of[-1,1])K.surf('ce',(u,v)=>{const z=zo+(MTW-zo)*v;return[80*u,5.45+(TWT-5.45)*v+.45*Math.sin(Math.PI*v),s*z]},40,10,{toward:[40,1,s*9],T:3})}
 else{K.surf('ce',(u,v)=>[80*u,BT+rise*Math.sin(Math.PI*v),-zi+2*zi*v],40,14,{toward:[40,1,0],T:3});
  for(const s of[-1,1])K.surf('ce',(u,v)=>{const z=zo+(MTW-zo)*v;return[80*u,BT+(TWT-BT)*v+1.05*Math.sin(Math.PI*v),s*z]},40,12,{toward:[40,1,s*9],T:3})
   if(SY==='B')/* фото: біле склепіння в поперечних ребрах */for(let x=.8;x<80;x+=1.6){K.surf('rib',(u,v)=>[x-.11+.22*u,BT+rise*Math.sin(Math.PI*v)-.09,-zi+2*zi*v],1,14,{toward:[x,0,0]});for(const s of[-1,1])K.surf('rib',(u,v)=>{const z=zo+(MTW-zo)*v;return[x-.11+.22*u,BT+(TWT-BT)*v+1.05*Math.sin(Math.PI*v)-.08,s*z]},1,10,{toward:[x,0,s*9]})}}
 /* ===== світильники і лампи для «запікання» ===== */const crown=S.col?6.4:BT+rise;
 if(SY==='U'){for(let x=10;x<=70;x+=10){/* люстра: ярус кришталевих стрижнів у три кола навколо світлої кулі (фото) */K.cyl('dkm',x,5.85,0,.03,1.2,5);K.ball('lmp',x,4.8,0,.34,{n:10,m:8});for(const[rr2,nn,hh]of[[.95,18,1.7],[.62,12,2],[.32,8,2.2]])for(let k=0;k<nn;k++){const a=k/nn*6.283;K.cyl(k%2?'cry':'lmp',x+Math.cos(a)*rr2,4.6,Math.sin(a)*rr2,.045,hh,5)}K.ball('cry',x,3.45,0,.22);lamp(x,4.4,0,2.6,3.6);lamp(x,6.0,0,1.0,1.6)}
  for(let x=5;x<80;x+=10)for(const s of[-1,1]){K.surf('lmp',(u,v)=>{const a=u*6.2832;return[x+Math.cos(a)*.45*v,5.2-.004,s*7.6+Math.sin(a)*.45*v]},16,1);lamp(x,4.6,s*7.4,.75,3.2)}}
 else{if(SY==='D'){/* фото: плоска біла стеля, дві смуги світильників уздовж зали в нішах */for(const s of[-1,1]){K.box('dkm',40,crown-.05,s*1.9,80,.1,.5,{skip:'py',seg:4});K.box('lmp',40,crown-.105,s*1.9,80,0,.36,{only:'ny',seg:4});for(let x=3;x<80;x+=4)lamp(x,crown-.5,s*1.9,.42,3.4)}}
  if(SY==='B'){/* фото: суцільна трубчаста лампа в мідно-рожевій рамі вздовж осі склепіння */const ty=crown-.42;K.cyl('lmp',40,ty,0,.13,80,10,{rz:Math.PI/2});for(const s of[-1,1])K.box('cu',40,ty,s*.24,80,.3,.07,{seg:4});K.box('cu',40,ty+.17,0,80,.05,.55,{seg:4});for(let x=1;x<80;x+=4){K.box('cu',x,ty+.3,0,.05,.26,.05);K.box('cu',x,ty-.16,0,.06,.04,.55)}for(let x=3;x<80;x+=4)lamp(x,ty-.2,0,.62,3.4)}
  if(SY==='I')for(let x=10;x<=70;x+=12){/* фото: кришталеві люстри — гілки з підвісками навколо видовженого світлого ядра */K.cyl('dkm',x,crown-.55,0,.03,1.1,5);K.cyl('dkm',x,5.0,0,.04,2.6,6,{rz:Math.PI/2});K.cyl('lmp',x,4.92,0,.09,2.2,8,{rz:Math.PI/2});
   for(let i=-5;i<=5;i++)for(let j=-3;j<=3;j++){const e=(i/5.6)**2+(j/3.4)**2;if(e>1)continue;const px=x+i*.3,pz=j*.3,hh=.25+(1-e)*.55;if(j===0||Math.abs(i)%2===0)K.box('dkm',px,5.02,pz/2,.02,.02,Math.abs(pz)+.02);K.ball((i+j)%2?'cry':'lmp',px,5.0,pz,.05,{n:6,m:4});K.cyl('cry',px,5.0-hh/2,pz,.022,hh,4);K.ball('cry',px,4.98-hh,pz,.04,{n:5,m:4})}lamp(x,4.9,0,2.2,3.8)}
  if(SY==='K')/* фото «Майдан Конституції»: світильники-«ялинки» — стоси шевронів під склепінням, між ними хрестоподібні */for(let x=5;x<80;x+=10){for(let k=0;k<7;k++){const xx=x-2.1+k*.62,y=crown-.16-k*.03,w=1.8-k*.08;for(const s of[-1,1]){K.quad('lmp',[xx-.24,y,0],[xx+.24,y,0],[xx+.24-.5,y-.5,s*w],[xx-.24-.5,y-.5,s*w],[0,-1,0],[0,0],[1,0],[1,1],[0,1]);K.quad('rib',[xx+.24,y+.01,0],[xx+.28,y+.01,0],[xx+.28-.5,y-.49,s*w],[xx+.24-.5,y-.49,s*w],[0,-1,0],[0,0],[1,0],[1,1],[0,1])}}
   lamp(x,crown-.9,0,1.5,3.8);if(x<75){const xc=x+5;for(const s of[-1,1])K.quad('lmp',[xc-.9,crown-.3,-s*.9],[xc-.7,crown-.3,-s*.9],[xc+.9,crown-.3,s*.9],[xc+.7,crown-.3,s*.9],[0,-1,0],[0,0],[1,0],[1,1],[0,1]);lamp(xc,crown-.7,0,.7,3)}}
  if(SY==='B')for(const x of[20,40,60]){K.box('pm',x,4.55,0,3.4,.45,1.9,{T:1});K.box('cu',x,4.3,0,3.6,.12,2.1,{T:1});K.cyl('dkm',x,crown-.6,0,.03,crown-4.8,5);K.box('lmp',x,4.31,0,3.0,0,1.6,{only:'ny'});lamp(x,4.0,0,1.6,3.4);
   const t=mtSign(['Архітектора Бекетова'],512,80,'#1f4f8f','#fff');const kk='sgB'+x;MAT[kk]={tex:t,emit:1,mir:1};for(const s of[-1,1]){const z=s*.97;K.quad(kk,[x-1.3,4.33,z],[x+1.3,4.33,z],[x+1.3,4.78,z],[x-1.3,4.78,z],[0,0,s],s>0?[0,0]:[1,0],s>0?[1,0]:[0,0],s>0?[1,1]:[0,1],s>0?[0,1]:[1,1])}}
  /* світлові карнизи над платформами (вздовж балки) і над колією */for(const s of[-1,1]){K.box('lmp',40,BT+.02,s*(zo+.25),80,0,.3,{only:'ny',seg:4});for(let x=2;x<80;x+=4){lamp(x,BT-.2,s*(zo+.5),.5,3.2);lamp(x,3.6,s*(MTW-.6),.22,2.4)}}}
 /* ===== лави між пілонами (дерево, металеві ніжки): біля пілона, обличчям до осі зали ===== */
 for(const s of[-1,1])for(const x of(S.col?[10,30,50,70]:PX.slice(1,-1))){const Lb=S.col?2.2:S.PW-.5,zc=s*(S.col?S.PZ:S.PZ-S.PD/2-.42);K.box('wood',x,.45,zc,Lb,.06,.42,{T:1});K.box('wood',x,.78,zc+s*.2,Lb,.4,.05,{T:1});for(const e of[-1,1])K.box('dkm',x+e*Lb*.44,.22,zc,.06,.44,.42);
  MET.C.push([x,zc,Lb/2,.24]);for(const e of(Lb>2?[-.6,.6]:[-.45,.45]))MPX.seats.push({x:x+e,z:zc,ry:s>0?Math.PI:0,s})}
 /* ===== торці зали: прорізи ескалатора, колійних тунелів і переходу ===== */
 const tun=mtArc(0,.9,2.75),esA=mtArc(0,1.62,3.25),xr=mtArc(0,2.4,2.0);
 const endB=(z,xe)=>{const a=Math.abs(z);if(a>9.32&&a<MTW+.01){const t=mtArc(MTZ,.9,2.75)(a);return t>MRL?t:MRL-.25}if(xe===0&&a<2.75)return Math.max(0,esA(z));if(xe===80&&X2&&a<2.0)return Math.max(0,xr(z));return a<=9.32?0:MRL-.25};
 const ZS=[-MTW,-MTW+.4,-13.4,-12.5,-11.5,-10.75,-10,-9.33,-9.32,-2.75,-2.749,-2.0,-1.999,-1,0,1,1.999,2.0,2.749,2.75,9.32,9.33,10,10.75,11.5,12.5,13.4,MTW-.4,MTW];
 mtWallX(K,'tw',0,ZS,z=>endB(z,0),7.4,{n:1,dz:.4});mtWallX(K,'tw',80,ZS,z=>endB(z,80),7.4,{n:-1,dz:.4});
 /* ===== тунелі з тюбінгів за торцями: обидві колії, світильники й кабелі ===== */
 for(const s of[-1,1])for(const[x0,x1]of[[-60,0],[80,140]]){K.surf('tub',(u,v)=>{const a=-.95+v*(Math.PI+1.9);return[x0+(x1-x0)*u,.9+2.75*Math.sin(a),s*MTZ+2.75*Math.cos(a)]},30,16,{toward:[(x0+x1)/2,.9,s*MTZ],T:1});
  for(const y of[.35,.55,.75])K.cyl('rub',(x0+x1)/2,y,s*(MTZ+2.55-.05*(y*4|0)),.035,x1-x0,5,{rz:Math.PI/2});for(let x=x0+6;x<x1;x+=12){K.box('lmp',x,2.4,s*(MTZ+2.1),.5,.12,.12);lamp(x,2.3,s*(MTZ+1.9),.35,1.8,[1,.9,.75])}
  K.box('dark',x0<0?x0:x1,.9,s*MTZ,0,6,6,{only:x0<0?'px':'nx'})}
 /* сигнал на виході з тунелю і годинник інтервалу над колією (час від відправлення попереднього поїзда) */
 MET.SIG=[];MET.CLK=[];for(const s of[-1,1]){const sgm=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:0xff3020,fog:false}));sgm.position.set(s>0?-.4:80.4,MRL+1.6,s*(MTZ+1.9));G.add(sgm);MET.SIG.push([sgm,s]);
  const cv=document.createElement('canvas');cv.width=128;cv.height=48;const ct=new THREE.CanvasTexture(cv);const cm=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.42),new THREE.MeshBasicMaterial({map:ct,fog:false}));cm.material.toneMapped=false;cm.position.set(.04,4.15,s*MTZ);cm.rotation.y=Math.PI/2;G.add(cm);MET.CLK.push({cv,ct,s,last:''})}
 /* вказівники під стелею: вихід у місто; перехід (якщо є) */{const sign=(kk,lines,x,y,z,w,h,ry)=>{MAT[kk]={tex:mtSign(lines,512,Math.round(512*h/w),'#18407a','#ffffff'),emit:1,mir:1};const c=Math.cos(ry),sn=Math.sin(ry),P=(a,b)=>[x+a*c,y+b,z-a*sn];for(const f of[1,-1]){const o=f*.03;const Q=(a,b)=>{const p=P(a,b);return[p[0]+sn*o,p[1],p[2]+c*o]};K.quad(kk,Q(-w/2,-h/2),Q(w/2,-h/2),Q(w/2,h/2),Q(-w/2,h/2),[sn*f,0,c*f],f>0?[0,0]:[1,0],f>0?[1,0]:[0,0],f>0?[1,1]:[0,1],f>0?[0,1]:[1,1])}/* корпус табло між лицем і зворотом: знизу не видно напису зсередини */{const ax=Math.abs(sn)>.5;K.box('dkm',x,y,z,ax?.05:w,h,ax?w:.05)}K.box('dkm',x,y+h/2+.35,z,.04,.7,.04);K.box('dkm',x+(w/2-.2)*c,y+h/2+.35,z-(w/2-.2)*sn,.04,.7,.04)};
  sign('sgE',['← ВИХІД У МІСТО','Exit to the city'],5,3.5,0,3.2,.7,Math.PI/2);if(X2)sign('sgX',['ПЕРЕХІД НА СТАНЦІЮ →','«'+X2+'»'],75,3.5,0,3.4,.74,-Math.PI/2);
  for(const s of[-1,1])sign('sgP'+s,['ДО ПОЇЗДІВ'],40,3.0,s*(S.PZ),2.2,.42,0)}
 /* ===== перехід на іншу станцію: прохід зі сходами вгору за торцем ===== */
 if(X2){for(let i=0;i<10;i++){const x=80.25+i*.36,y=i*.17;K.box('vf',x+.18,y+.17,0,.36,0,4,{only:'py',T:1.2});K.box('tp',x,y+.085,0,0,.17,4,{only:'nx',T:1})}K.box('vf',89.4,1.7,0,11.15,0,4,{only:'py',T:2.4});K.box('vf',80.125,0,0,.25,0,4,{only:'py',T:1});
  for(const s of[-1,1])K.box('vw',87.5,2.2,s*2.0,15,4.4,0,{only:s>0?'nz':'pz',T:2.4});K.box('vw',95,3.2,0,0,6,4,{only:'nx'});K.surf('ce',(u,v)=>[80+15*u,3.6+.9*Math.sin(Math.PI*v)+Math.max(0,(80+15*u-83))*.0,-2+4*v],10,8,{toward:[87,1,0]});
  for(let x=82;x<95;x+=3){K.box('lmp',x,4.4,0,1.2,0,.25,{only:'ny'});lamp(x,3.9,0,.7,2.6)}const t=mtSign(['«'+X2+'»'],512,96,'#18407a','#fff');MAT.sgX2={tex:t,emit:1};K.quad('sgX2',[94.97,2.9,-1.2],[94.97,2.9,1.2],[94.97,3.4,1.2],[94.97,3.4,-1.2],[-1,0,0],[0,0],[1,0],[1,1],[0,1])}
 /* ===== ескалатор: три стрічки, балюстради з нержавійки й лампами-«факелами», похилий тунель із кільцями ===== */
 const sl=Math.atan2(7,16),fE=x=>x<-16?7:x>0?0:-x*7/16,NX=Math.sin(sl),NY=Math.cos(sl);
 /* балюстради впритул до стрічок (щілина ~1 см), боковини нижче сходинок — між стрічками й балюстрадами нема дір (owl 29.12) */
 for(const zb0 of[-2.35,-.875,.875,2.35]){const inner=Math.abs(zb0)<1,zb=inner?zb0:Math.sign(zb0)*2.32,w=inner?.75:.14;for(const f of[-1,1]){const z=zb+f*w/2;K.surf('st',(u,v)=>{const x=-17.2+18.4*u;return[x,fE(x)-.22+1.2*v,z]},24,1,{toward:[-8,4,zb+f*2],T:1})}
  K.surf('st',(u,v)=>{const x=-17.2+18.4*u;return[x,fE(x)+.98,zb-w/2+w*v]},24,1,{toward:[-8,9,zb],T:1});
  /* торці балюстрад закриті заокругленою «тумбою» (owl 29.12: на верхньому й нижньому майданчику були відкриті порожні короби) */
  for(const[x0,dr]of[[-17.2,-1],[1.2,1]]){const y0=fE(x0),r=w/2;K.surf('st',(u,v)=>{const a=Math.PI*u;return[x0+dr*r*Math.sin(a),y0-.22+1.2*v,zb+r*Math.cos(a)]},10,1,{toward:[x0-dr*.5,y0+.4,zb],flip:1,T:1});
   K.surf('st',(u,v)=>{const a=Math.PI*u;return[x0+dr*r*v*Math.sin(a),y0+.98,zb+r*v*Math.cos(a)]},10,1,{toward:[x0,y0+9,zb],T:1})}
  const ex=inner?.2:.06;for(const ho of(inner?[-.3,.3]:[0]))K.surf('rub',(u,v)=>{const x=-17.2-ex+(18.4+2*ex)*u;return[x,fE(x)+1.0+.02*Math.sin(Math.PI*v),zb+ho-.05+.1*v]},24,2,{toward:[-8,9,zb]});
  if(inner)for(let s=-15;s<=-1;s+=2.5){const y=fE(s)+.98;K.cyl('dkm',s,y+.22,zb,.025,.44,5);K.ball('lmp',s,y+.52,zb,.13,{n:10,m:8});lamp(s,y+.52,zb,.5,1.9)}}
 K.surf('esc',(u,v)=>{const x=-16+16*u,a=-1.5708+v*6.2832,ca=Math.cos(a),sa=Math.sin(a);return[x+sa*3.3*NX,fE(x)+1.62+sa*3.3*NY,ca*3.3]},32,24,{toward:[-8,4.6,0],T:2,clip:(a,b,c,d)=>Math.max(a[0],b[0],c[0],d[0])<.02&&Math.min(a[0],b[0],c[0],d[0])>-16.02});
 for(let x=-15.2;x<0;x+=1.6)K.surf('escr',(u,v)=>{const xx=x+.12*u,a=-.2+v*(Math.PI+.4),ca=Math.cos(a),sa=Math.sin(a);return[xx+sa*3.22*NX,fE(xx)+1.62+sa*3.22*NY,ca*3.22]},1,14,{toward:[-8,4.6,0]});
 for(const zc of[-1.75,0,1.75]){K.box('st',-16.9,7.006,zc,1.5,.012,1.0,{T:1});K.box('st',.4,.006,zc,1.5,.012,1.0,{T:1})}
 /* підлога від зовнішньої балюстради до стіни тунелю */for(const s of[-1,1])K.surf('dkm',(u,v)=>{const x=-16.4+16.8*u;return[x,fE(x)+.1,s*(2.38+.5*v)]},10,1,{toward:[-8,9,s*2.6]});
 /* ===== вестибюль: граніт, мармурові стіни, кесонна стеля зі світлими панелями, турнікети зі стулками, каси, схема, будка чергового ===== */
 K.box('vf',-25,7,0,18,0,14,{only:'py',seg:1,T:2.4});for(const s of[-1,1]){K.box('vw',-25,9.1,s*7,18,4.2,0,{only:s>0?'nz':'pz',T:2.4,seg:1.5});K.box('tp',-25,7.07,s*6.995,18,.14,0,{only:s>0?'nz':'pz',T:1})}
 K.box('vw',-34,9.1,0,0,4.2,14,{only:'px',T:2.4,seg:1.5});mtWallX(K,'vw',-16,[-7,-2.75,-2.749,-1,0,1,2.749,2.75,7],z=>Math.abs(z)<2.75?Math.min(11.2,esA(z)+7)<11.2?esA(z)+7:11.2:7,11.2,{n:-1,dz:.35});
 K.box('vce',-25,11.2,0,18,0,14,{only:'ny',seg:1.5,T:3});for(let x=-34;x<=-16;x+=3)K.box('vce',x,11.02,0,.22,.36,14,{skip:'py',T:1});for(let z=-7;z<=7;z+=2.8)K.box('vce',-25,11.02,z,18,.36,.22,{skip:'py',T:1});
 /* фото owl 29.12: низька стеля з балками, між ними довгі люмінесцентні лампи */for(let x=-32.5;x<-16;x+=3)for(let z=-5.6;z<6;z+=2.8){for(const dz of[-.45,.45]){K.box('lmpv',x,10.99,z+dz,2.5,.07,.14,{skip:'py'});K.box('dkm',x,11.05,z+dz,2.6,.05,.2,{skip:'py ny'})}lamp(x,10.9,z,.55,3.0,COOL)}
 /* підлога: сірий граніт у рамці з червоного граніту і червоні смуги між рядами (фото) */for(const s of[-1,1])K.box('vrd',-25,7.003,s*6.55,17.6,0,.36,{only:'py',seg:2,T:1});K.box('vrd',-33.55,7.003,0,.36,0,12.7,{only:'py',seg:2,T:1});for(const x of[-27.5,-19.8])K.box('vrd',x,7.003,0,.22,0,12.7,{only:'py',seg:2,T:1});
 /* квадратні колони, облицьовані кремовим мармуром, з темним цоколем */for(const[x,z]of[[-26,6.05],[-26,-6.05],[-18.9,-6.05]]){K.box('vcol',x,9.1,z,.8,4.2,.8,{T:1.4,skip:'py ny'});K.box('tp',x,7.09,z,.84,.18,.84,{T:1,skip:'ny'});MET.C.push([x,z,.45,.45])}
 /* термінали поповнення (синьо-жовті) біля дверей і круглий інформаційний стенд з червоною «М» */for(const x of[-32.9,-32.0]){K.box('tkb',x,8.0,-6.55,.62,2.0,.5,{T:1});K.box('yl',x,7.55,-6.29,.56,.9,0,{only:'pz'});K.box('glass',x,8.55,-6.295,.46,.36,0,{only:'pz'});K.box('dkm',x,8.15,-6.28,.3,.08,.03);MET.C.push([x,-6.55,.36,.3])}
 {const cx=-24,cz=-6.2;K.cyl('st',cx,7.5,cz,.55,1.0,24);K.cyl('vw',cx,8.02,cz,.6,.05,24);MAT.mlog={tex:mtTex(128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#d6322a';g.font='bold 104px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('М',w/2,h/2+6)}),mir:1};for(const a of[Math.PI*.75]){const c=Math.cos(a),sn=Math.sin(a),ox=cx+c*.565,oz=cz+sn*.565,tx=-sn*.32,tz=c*.32;K.quad('mlog',[ox-tx,7.2,oz-tz],[ox+tx,7.2,oz+tz],[ox+tx,7.84,oz+tz],[ox-tx,7.84,oz-tz],[c,0,sn],[1,0],[0,0],[0,1],[1,1])}MET.C.push([cx,cz,.65,.65])}
 MET.FLAP=[];{const fm=new THREE.MeshBasicMaterial({color:0xcfe6f2,transparent:true,opacity:.42,side:THREE.DoubleSide,fog:false,depthWrite:false});fm.toneMapped=false;const fg=new THREE.PlaneGeometry(.56,.5);fg.translate(.28,0,0);
  for(let i=0;i<8;i++){const z=-5.25+1.5*i;K.box('st',-22,7.55,z,1.3,1.1,.28,{seg:.6,T:1});K.box('dkm',-22,8.105,z,1.32,.012,.3,{T:1});K.box('yl',-22.5,8.115,z,.16,.008,.16);K.box(i<4?'grn':'red',-22.655,7.95,z,0,.12,.12,{only:'nx'});K.box(i<4?'red':'grn',-21.345,7.95,z,0,.12,.12,{only:'px'});MET.C.push([-22,z,.65,.15])}
  for(let i=0;i<7;i++){const z=-4.5+1.5*i,o={z,v:0,m:[]};for(const f of[-1,1]){const m=new THREE.Mesh(fg,fm);m.position.set(-22,7.85,z+f*.61);m.userData.f=f;G.add(m);o.m.push(m)}MET.FLAP.push(o)}}
 /* каси на південній стіні: освітлені віконця, полиця, вивіска */for(const x of[-31,-28.6]){K.box('kas',x,8.25,-6.99,1.3,1.0,0,{only:'pz'});K.box('dkm',x,8.8,-6.97,1.42,.08,.05);K.box('dkm',x,7.72,-6.97,1.42,.08,.05);K.box('st',x,7.98,-6.82,1.42,.05,.32,{T:1})}
 MAT.sgK={tex:mtSign(['КАСИ'],256,64,'#18407a','#fff'),emit:1,mir:1};K.quad('sgK',[-31.4,9.4,-6.98],[-28.2,9.4,-6.98],[-28.2,10.0,-6.98],[-31.4,10.0,-6.98],[0,0,1],[0,0],[1,0],[1,1],[0,1]);
 /* схема ліній (лайтбокс): Холодногірсько-заводська, Салтівська, Олексіївська */MAT.map={tex:mtTex(512,320,(g,w,h)=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,w,h);g.fillStyle='#1f2a36';g.font='bold 22px sans-serif';g.textAlign='center';g.fillText('Харківський метрополітен',w/2,30);
   const ln=(c,P)=>{g.strokeStyle=c;g.lineWidth=9;g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.fillStyle='#fff';g.strokeStyle=c;g.lineWidth=3;for(const p of P){g.beginPath();g.arc(p[0],p[1],6,0,7);g.fill();g.stroke()}};
   ln('#d6322a',[[40,90],[110,130],[180,170],[250,200],[320,230],[400,270],[470,290]]);ln('#1f6fd1',[[250,200],[300,150],[360,110],[430,80],[480,60]]);ln('#2f9e44',[[230,290],[240,240],[262,182],[300,150],[320,110],[330,70]]);
   g.fillStyle='#1f2a36';g.font='14px sans-serif';g.textAlign='left';g.fillText('Майдан Конституції',258,215);g.fillText('Університет',312,160);g.fillText('Держпром',340,118);g.fillText('Історичний музей',258,196+32);g.fillText('Архітектора Бекетова',140,250)}),emit:1,mir:1};
 K.quad('map',[-30.4,8.2,6.98],[-27.6,8.2,6.98],[-27.6,9.95,6.98],[-30.4,9.95,6.98],[0,0,-1],[1,0],[0,0],[0,1],[1,1]);K.box('dkm',-29,9.08,6.95,2.95,1.9,.05,{skip:'nz'});
 /* будка чергового біля турнікетів */K.box('vw',-19.2,8.15,5.85,1.7,2.3,1.5,{T:1.2});K.box('kas',-20.06,8.5,5.85,0,.8,1.1,{only:'nx'});MET.C.push([-19.2,5.85,.85,.75]);
 /* табло над спуском: «ДО ПОЇЗДІВ» */MAT.sgD={tex:mtSign(['ДО ПОЇЗДІВ ↓'],384,64,'#18407a','#fff'),emit:1,mir:1};K.quad('sgD',[-16.06,10.2,-2.2],[-16.06,10.2,2.2],[-16.06,10.75,2.2],[-16.06,10.75,-2.2],[-1,0,0],[0,0],[1,0],[1,1],[0,1]);
 /* зворот табло (видно з ескалатора): свій напис, що читається правильно (owl 29.12: «зеркальное отражение какое-то»); між лицем і зворотом — темна плита */
 MAT.sgD2={tex:mtSign(['ВИХІД У МІСТО ↑'],384,64,'#18407a','#fff'),emit:1,mir:1};K.quad('sgD2',[-15.94,10.2,2.2],[-15.94,10.2,-2.2],[-15.94,10.75,-2.2],[-15.94,10.75,2.2],[1,0,0],[0,0],[1,0],[1,1],[0,1]);K.box('dkm',-16,10.475,0,.1,.59,4.44);
 /* двері виходу в місто: скляні стулки в металевих рамах, за склом — денне світло; над ними табло (користувач 17.12: «не тупик, а двері вестибюля») */for(const z of[-4.2,-1.4,1.4,4.2]){K.box('glass',-33.93,8.25,z,0,2.5,2.5,{only:'px'});K.box('dkm',-33.88,9.55,z,.1,.12,2.62);K.box('dkm',-33.88,7.0,z,.1,.12,2.62);for(const dz of[-1.25,0,1.25])K.box('dkm',-33.88,8.27,z+dz,.1,2.6,.1);for(const dz of[-.18,.18])K.box('st',-33.78,8.2,z+dz,.06,.9,.04)}
 MAT.sgO={tex:mtSign(['ВИХІД У МІСТО →'],512,64,'#18407a','#fff'),emit:1,mir:1};K.quad('sgO',[-33.85,9.9,2.5],[-33.85,9.9,-2.5],[-33.85,10.52,-2.5],[-33.85,10.52,2.5],[1,0,0],[0,0],[1,0],[1,1],[0,1]);lamp(-33,8.5,0,.6,3,[1,1,1]);
 /* ===== «запікання» світла: розсіяне + лампи + затінення біля підлоги, пілонів, у ніші та в глибині тунелів ===== */
 const C0=MET.C.slice();/* балюстради ескалатора з лампами й тумбами на торцях — тверді (owl 29.12: «можу ходити крізь перила»); після C0, щоб не темнити сходинки */MET.C.push(...mtEscBal());
 const flr=(x,z)=>x<-16?7:(x<0&&Math.abs(z)<2.75)?fE(x):(Math.abs(z)>9.3?MRL-.25:(x>80.1&&X2&&Math.abs(z)<2?Math.min(1.7,Math.max(0,(x-80.25)*.47)):0));
 const ao=(x,y,z,nx,ny,nz)=>{const h=y-flr(x,z);let f=1;const az=Math.abs(z);
  if(ny>.6&&h<.06){let d=1.2;for(const c of C0){const dx=Math.max(0,Math.abs(x-c[0])-c[2]),dz=Math.max(0,Math.abs(z-c[1])-c[3]);const q=Math.hypot(dx,dz);if(q<d)d=q}
   if(x>=0&&x<=80){d=Math.min(d,x,80-x)}else if(x<-16)d=Math.min(d,x+34,-16-x,7-az);if(az>9.3)d=Math.min(d,MTW-az,az-8.85);f=.5+.5*Math.min(1,d/1.2)}
  else if(Math.abs(ny)<.55)f=.58+.42*Math.min(1,Math.max(0,h)/1.1);
  if(az>8.84&&az<9.33&&y<-.02)f*=.3;if((x<-.5||x>80.5)&&az>7.5){const d=x<0?-x:x-80;f*=Math.max(.22,1-d/45)}return f};
 mtFinish(K,G,MAT,mtLight(L,SY==='U'?[.2,.17,.14]:[.19,.18,.17],ao),[[-.6,80.6,-9.35,9.35,0,7.5],[-34.1,-15.9,-7.05,7.05,7,4.3]]);
 /* сходинки ескалатора — окремі меші, що їдуть (ліва стрічка вниз, права вгору, середня стоїть у резерві) */
 MET.BELT=[];for(const[zc,dir]of[[-1.75,1],[0,0],[1.75,-1]]){const KB=mtKit();for(let i=0;i<=42;i++){const x=-16.6+i*.4,yt=fE(x);KB.box('stp',x,yt-.03,zc,.41,.06,.98,{skip:'ny',T:.5});if(x>-16.2&&x<.2)KB.box('stp',x+.2,yt-.115,zc,0,.17,.98,{only:'px',T:.5})}
  const g=new THREE.Group();G.add(g);mtFinish(KB,g,MAT,mtLight(L,[.2,.19,.18],null));MET.BELT.push({g,dir})}
 /* потяги; Салтівська лінія (Історичний музей, Університет) — 81-7036 (фото railtrain.pro), решта — 81-718/719 (фото wiki) */
 MET.TR=[];for(const s of[-1,1]){const T=mtTrain(G,s,mtLv(SY),r);/* Холодногірсько-Заводська — Еж3 модерн., Салтівська — 81-718/719, Олексіївська — 81-717/714 */if(s<0)T.rotation.y=Math.PI;MET.TR.push(T)}
 /* люди на станції (metPaxInit нижче) */Math.random=mr;for(let i=MRB[st]||0;i>0;i--)Math.random();metPaxInit(G,st);G.traverse(o=>{o.receiveShadow=false;o.castShadow=false});
 /* світло для людей і потяга (Lambert): тепла лампа над залою і холодна над вестибюлем, як до 28.12 */const l1=new THREE.PointLight(0xfff0dc,.95,50);l1.position.set(40,4.6,0);G.add(l1);const l2=new THREE.PointLight(0xf2f6ff,.8,30);l2.position.set(-25,10.4,0);G.add(l2);
 MET.SY=SY;return G}

/* ---------- рух потягів за годинником станції MET.clk: цикл 70 с — прибуття 8 с (гальмування), стоянка 22 с, відправлення 8 с; другий бік — зі зсувом 35 с.
   Правий потяг (z>0) приходить з боку +x і йде в −x, лівий — навпаки (як на двоколійній лінії). Двері: відчиняються 9,6–10,6 с, зачиняються 26,8–27,8 с ---------- */
function mtLv(SY){return SY==='K'?'E':SY==='U'||SY==='I'?'8':'7'}/* вид вагонів за лінією: K — Холодногірсько-Заводська, U/I — Салтівська, D/B — Олексіївська */
function metPhase(sd,c){const t=(c!=null?c:MET.clk)+(sd>0?0:35);return((t%70)+70)%70}
const mtDoor=t=>t<9.6?0:t<10.6?t-9.6:t<26.8?1:t<27.8?27.8-t:0;
function mtTrainX(t){if(t<8){const u=t/8;return 120*(1-u)*(1-u)}if(t<30)return 0;if(t<38){const u=(t-30)/8;return-120*u*u}return 9999}
function metTrains(c){if(!MET.TR)return;for(const T of MET.TR){const sd=T.userData.sd,t=metPhase(sd,c),d=mtTrainX(t);/* d — зсув голови від місця стоянки вздовж руху */
  T.position.x=d>9000?500:(sd>0?2+d:99-d);T.visible=d<9000;const o=mtDoor(t);T.userData.DL.position.x=-.62*o;T.userData.DR.position.x=.62*o}}
/* двері потяга, що стоїть, у координатах станції (лише ті, що навпроти платформи) */
function mtDoors(sd){const out=[];for(let c=0;c<5;c++)for(const d of MDR){const lx=c*MCAR+d,x=sd>0?2+lx:99-lx;if(x>1&&x<79)out.push(x)}return out.sort((a,b)=>a-b)}
function mtToT(a,T,stop){/* пересадити людину з зали в потяг (координати потяга); stop — так, ніби потяг уже стоїть біля платформи */const g=a.g,rot=T.rotation.y!==0,tx=stop?(rot?99:2):T.position.x,lx=rot?tx-a.x:a.x-tx,lz=rot?-(a.z-T.position.z):a.z-T.position.z;T.add(g);g.position.set(lx,0,lz);g.rotation.y-=T.rotation.y;a.inT=T}
function mtToG(a){const g=a.g,T=a.inT;if(!T)return;const rot=T.rotation.y!==0;a.x=rot?T.position.x-g.position.x:T.position.x+g.position.x;a.z=rot?T.position.z-g.position.z:T.position.z+g.position.z;MPX.G.add(g);g.rotation.y+=T.rotation.y;g.position.set(a.x,mpY(a.x,a.z),a.z);a.inT=null}

/* ---------- пасажири (owl 28.12: «нпс там не просто стоять должны»). Кожен проходить цикл: двері вестибюля → турнікет (прикладає картку, стулки
   розходяться) → ескалатор униз (стоїть праворуч) → між пілонами на платформу → чекає біля дверей / сидить на лаві / розмовляє → сідає в потяг
   і їде. З кожного потяга, що прибув, виходять 2–5 людей → ескалатор угору → турнікет → вихід у місто (або перехід на іншу станцію).
   Раніше (до 28.12) двоє «розмовляли» посеред зали весь день, а ті, хто сів у потяг, майже не поверталися — станція порожніла і стояла.
   Увесь рух — на власному генераторі й годиннику станції: однаково в грі й в автотесті metro_pax. ---------- */
const MPX={L:null,G:null,n0:0,gaps:null,seats:[],ph:{},sp:0,r:null,clk:0,stat:null};window.__mpx=MPX;
const mpY=(x,z)=>x<=-16?7:x<0?-x*7/16:(x>80.25&&Math.abs(z)<2.1?(x<83.85?(x-80.25)/3.6*1.7:1.7):0);
function mpGaps(sd){const k=sd>0?1:0;MPX.gaps=MPX.gaps||[];if(MPX.gaps[k])return MPX.gaps[k];const S=MST[MET.SY],B=MET.C.slice(0,MPX.n0).filter(c=>c[0]>-1&&c[0]<81&&Math.abs(c[1]-sd*S.PZ)<1.5),out=[];
 for(let x=3;x<=78;x+=.25)if(B.every(c=>Math.abs(x-c[0])>c[2]+.62))out.push(x);const g=[];let run=[];const fl=()=>{if(run.length&&run[run.length-1]-run[0]>=.5)g.push((run[0]+run[run.length-1])/2);run=[]};
 for(const x of out){if(run.length&&x-run[run.length-1]>.3)fl();run.push(x)}fl();return MPX.gaps[k]=g.length?g:[10,30,50,70]}
const mpGap=(sd,x)=>{let b=null;for(const v of mpGaps(sd))if(b==null||Math.abs(v-x)<Math.abs(b-x))b=v;return b};
const mpPl=sd=>{const S=MST[MET.SY];return sd*(S.PZ+(S.col?.6:S.PD/2)+.75)},mpHl=sd=>{const S=MST[MET.SY];return sd*Math.max(1.2,S.PZ-(S.col?.6:S.PD/2)-.75)};
/* маршрути (точка: [x, z, позначка]; E — ескалатор, T — турнікет, D — крок у двері/з дверей, без перевірки стін) */
function mpToPlat(a,sd,x0,z0){const r=MPX.r,ds=mtDoors(sd),dx=ds[(r()*ds.length)|0],gx=mpGap(sd,(dx+x0)/2);a.sd=sd;a.door=dx;
 /* де чекати: біля дверей збоку (не навпроти), або поруч із тим, хто вже чекає — і тоді вони розмовляють */let wx=dx+(r()<.5?-1:1)*(.95+r()*.5),wz=sd*(8.05+r()*.65);a.pair=null;
 if(r()<.3){const b=MPX.L.find(b=>b!==a&&b.st==='wait'&&b.sd===sd&&!b.pair&&Math.abs(b.x-dx)<7);if(b){a.pair=b;b.pair=a;wx=b.x+(r()<.5?-.85:.85);wz=b.z+(r()-.5)*.3;a.door=b.door}}
 let then='wait';if(!a.pair&&r()<.22){const fr=MPX.seats.filter(q=>!q.a&&q.s===sd);if(fr.length){const q=fr[(r()*fr.length)|0];q.a=a;a.seat=q;then='seat'}}
 const W=[];
 if(then==='seat'){const q=a.seat;W.push([q.x,q.z-sd*.62])}else{W.push([gx,mpHl(sd)],[gx,mpPl(sd)],[wx,wz])}a.then=then;return W}
function mpIn(a){const r=MPX.r,X2=METX[MET.st],sd=r()<.5?-1:1;a.wp=[];a.tq=0;a.tap=0;a.ride=0;a.seat=null;
 if(X2&&r()<.3){/* прийшов переходом з іншої станції */a.x=94.2;a.z=(r()-.5)*2.4;a.wp.push([84.5,(r()-.5)*2],[79.2,(r()-.5)*2.4]);a.wp.push(...mpToPlat(a,sd,79,0))}
 else{const lz=[-4.5,-3,-1.5,0][(r()*4)|0];a.x=-33.4;a.z=(r()-.5)*9;a.wp.push([-24.6,lz*.7+a.z*.3],[-23.05,lz,'T'],[-20.4,lz],[-17.3,-1.53,'E'],[1.6,-1.6+(r()-.5)*.6]);a.wp.push(...mpToPlat(a,sd,2,-1.6))}
 a.st='walk';a.g.visible=true;a.mv=0;a.nm=0;mpPut(a)}
function mpOut(a){const r=MPX.r,sd=a.sd,X2=METX[MET.st],gx=mpGap(sd,a.x);a.wp=[[a.x,sd*8.55,'D'],[gx,mpPl(sd)],[gx,mpHl(sd)]];a.seat=null;a.pair=null;a.tap=0;a.ride=0;
 if(X2&&r()<.35){a.wp.push([78.6,(r()-.5)*2.2],[84.8,(r()-.5)*2],[94.3,(r()-.5)*2.4]);a.then='gone'}
 else{const lz=[0,1.5,3,4.5][(r()*4)|0];a.wp.push([1.7,1.5+(r()-.5)*.5],[.9,1.53,'E'],[-19.6,lz],[-21,lz,'T'],[-23.6,lz],[-33.3,(r()-.5)*9]);a.then='gone'}a.st='walk'}
function mpBoard(a){a.up=a.st==='seat';const sd=a.sd,ds=mtDoors(sd);let dx=ds[0];for(const v of ds)if(Math.abs(v-a.x)<Math.abs(dx-a.x))dx=v;const r=MPX.r;a.door=dx;
 const W=[];if(a.st==='seat'){const q=a.seat;mpStand(a);W.push([q.x,q.z-sd*.62]);const gx=mpGap(sd,dx);W.push([gx,mpHl(sd)],[gx,mpPl(sd)])}const k=MPX.L.filter(b=>b!==a&&b.sd===sd&&b.door===dx&&(b.then==='inT'||b.st==='inT')).length,SL=[[0,10.3],[-.34,10.32],[.34,10.32],[0,10.72],[-.34,10.74],[.34,10.74],[0,11.14],[-.34,11.16],[.34,11.16]][k%9];
 /* у вагоні стає в проході біля дверей, не в сидіннях (owl 29.12: «стоят внутри скамеек»); місця сіткою 0,34×0,42 м навколо осі вагона — двоє не стають одне в одного (тест metro_pax) і ніхто не зачіпає лави (metro_train_seats) */W.push([dx+SL[0],sd*8.85],[dx+SL[0],sd*SL[1],'D']);a.wp=W;a.then='inT';a.st='walk';if(a.pair){a.pair.pair=null;a.pair=null}a.g.userData.talk3=false}
function mpStand(a){const u=a.g.userData;u.sit=0;if(a.seat){a.seat.a=null;a.seat=null}}
function mpPut(a){a.g.position.set(a.x,mpY(a.x,a.z),a.z)}
function mpPool(a){mpStand(a);if(a.inT){MPX.G.add(a.g);a.inT=null}a.st='pool';a.g.visible=false;a.wp=[];a.pair&&(a.pair.pair=null);a.pair=null;a.g.userData.talk3=false;a.x=-40;a.z=0;mpPut(a)}

/* балюстради ескалатора як перешкоди [x,z,½x,½z]: внутрішні (з лампами) 0,5…1,25 м від осі, зовнішні 2,25…2,39 м; уздовж x — від тумби до тумби */
function mtEscBal(){return[[-8,-.875,9.6,.375],[-8,.875,9.6,.375],[-8,-2.32,9.27,.07],[-8,2.32,9.27,.07]]}
function metPaxInit(G,st){const n=MOB?11:18,L=[];MPX.G=G;MPX.n0=MET.N0=MET.C.length;/* MET.N0 — скільки в MET.C нерухомих перешкод (далі — пасажири; тест metro_wall_holes їх не рахує) */MPX.gaps=null;MPX.ph={};MPX.L=L;MPX.r=mulberry(4242+METIN.indexOf(st)*977);MPX.sp=0;
 MPX.stat={board:0,alight:0,tap:0,esc:0,spawn:0,stuck:0,maxStill:0,still:null,skip:0};
 for(let k=0;k<n;k++){const g=randPerson();G.add(g);/* старі виклики Math.random на людину (див. MRB) */for(let i=2+(k<2?0:k<n*.55?8:k<n*.75?7:1);i>0;i--)Math.random();
  const a={g,sp:1.12+MPX.r()*.38,st:'pool',t:0,x:-40,z:0,wp:[],mv:0,nm:0,lx:0,lz:0,still:0};g.visible=false;L.push(a)}
 /* станція вже «живе»: проганяємо 110 с руху, щоб люди були хто де — на платформах, на ескалаторах, у вестибюлі */const c1=MET.clk;for(let c=c1-110;c<c1;c+=.1){metTrains(c);mpStep(.1,c,1)}metTrains(c1);
 MPX.stat={board:0,alight:0,tap:0,esc:0,spawn:0,stuck:0,maxStill:0,still:null,skip:0}}
/* один крок руху всіх пасажирів; pre — без героя (попереднє прогнання) */
function mpStep(dt,clk,pre,rec){const L=MPX.L,r=MPX.r,S=MPX.stat;if(!L)return;MET.C.length=MPX.n0;const hx=pre?1e9:P.position.x-MET.AX,hz=pre?1e9:P.position.z-MET.AZ;
 /* поява нових: з вулиці (і з переходу) — раз на кілька секунд, якщо є вільні */MPX.sp-=dt;if(MPX.sp<=0){const f=L.filter(a=>a.st==='pool'&&!a.inT);if(f.length>(MOB?1:2)){mpIn(f[(r()*f.length)|0]);S.spawn++}MPX.sp=(MOB?5.5:3.6)+r()*2.5}
 for(const sd of[-1,1]){const t=metPhase(sd,clk),T=MET.TR&&MET.TR.find(q=>q.userData.sd===sd),ph=t<8?'arr':t<30?'stop':'go',was=MPX.ph[sd];
  if(ph!==was){MPX.ph[sd]=ph;
   if(ph==='arr'&&T){/* у потязі, що під'їжджає, — ті, хто вийде на цій станції */let k=2+((r()*4)|0);const f=L.filter(a=>a.st==='pool'&&!a.inT);for(const a of f){if(k--<=0)break;const ds=mtDoors(sd),dx=ds[(r()*ds.length)|0];a.x=dx+(r()-.5)*.6;a.z=sd*(9.9+r()*.2);a.sd=sd;a.st='arr';a.t=10.7+r()*1.6;a.g.visible=true;a.g.rotation.y=sd>0?Math.PI:0;a.g.position.set(a.x,0,a.z);mtToT(a,T,1)}}
   if(ph==='go'&&T)for(const a of L)if(a.st==='inT'&&a.sd===sd&&!a.inT)mtToT(a,T)}
  if(ph!=='stop'&&!(ph==='arr')){/* потяг пішов: ті, хто в ньому, поїхали */for(const a of L)if(a.inT&&a.inT===T&&!a.inT.visible)mpPool(a)}}
 for(const a of L){const g=a.g,u=g.userData;if(a.st==='pool')continue;const t=metPhase(a.sd,clk),open=t>=10.6&&t<26.6;
  if(a.st==='arr'){animWalk(g,0,dt);if(t>=a.t&&t<26.6){mtToG(a);S.alight++;mpOut(a)}continue}
  if(a.st==='inT'){animWalk(g,0,dt);if(a.inT&&!a.inT.visible)mpPool(a);else if(!a.inT&&t>=29.5){const T=MET.TR.find(q=>q.userData.sd===a.sd);if(T)mtToT(a,T)}continue}
  if(a.st==='tq'){animWalk(g,0,dt);a.t-=dt;if(a.t<=0){a.tap=1;S.tap++;a.st='walk'}continue}
  if(a.st==='seat'||a.st==='wait'){animWalk(g,0,dt);if(open&&(t<25||a.st==='wait')){S.board++;mpBoard(a);continue}
   if(a.st==='wait'){/* дивиться на колію або на співрозмовника; час від часу переступає */let ty=a.sd>0?0:Math.PI;if(a.pair&&a.pair.st==='wait'){ty=Math.atan2(a.pair.x-a.x,a.pair.z-a.z);a.tk-=dt;if(a.tk<=0){u.talk3=!u.talk3;a.tk=2+r()*4;if(u.talk3)a.pair.g.userData.talk3=false}}else u.talk3=false;
    let da=ty-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*3);a.t-=dt;if(a.t<=0&&!a.pair){a.t=12+r()*16;const nx=a.x+(r()-.5)*2.2,nz=a.sd*Math.min(8.75,Math.max(Math.abs(mpPl(a.sd))+.2,Math.abs(a.z)+(r()-.5)*.8));a.wp=[[nx,nz]];a.then='wait';a.st='walk'}}
   continue}
  /* не встиг до дверей — двері зачиняються: чекає наступного */if(a.then==='inT'&&!a.ride&&(t>=27.2||t<10.6)){const l=a.wp[a.wp.length-1];if(!(a.wp.length===1&&Math.hypot(l[0]-a.x,l[1]-a.z)<.7&&t<29)){a.wp=[[a.x,a.sd*Math.min(8.6,Math.abs(a.z))]];a.then='wait';S.miss=(S.miss||0)+1}}
  /* іде за маршрутом */const w=a.wp[0];if(!w&&a.then==='wait'){/* місце зайняте — стає поруч */const o=L.find(b=>b!==a&&b!==a.pair&&b.st!=='pool'&&!b.inT&&b.st!=='arr'&&Math.hypot(b.x-a.x,b.z-a.z)<.55);if(o){const s2=a.x>=o.x?1:-1;a.wp=[[o.x+s2*.7,a.z+(r()-.5)*.3]];continue}}
  if(!w){if(a.then==='wait'){a.st='wait';a.t=10+r()*14;a.tk=r()*2}else if(a.then==='seat'&&a.seat){const q=a.seat;a.st='seat';a.x=q.x;a.z=q.z-a.sd*.04;mpPut(a);g.rotation.y=q.ry;u.sit=1;u.seatY=.48;/* лава на платформі */u.sit3=r()<.3?'sitTalk':'sit';if(typeof dvSitPose==='function')dvSitPose(g)}
    else if(a.then==='inT'){a.st='inT';g.rotation.y=a.sd>0?0:Math.PI}else mpPool(a);continue}
  if(a.ride){/* на ескалаторі: стоїть праворуч, стрічка везе 0,75 м/с */const dir=a.ride;a.x+=dir*.75*dt;a.z+=(w[1]-a.z)*Math.min(1,dt*4);mpPut(a);animWalk(g,0,dt);let da=(dir>0?Math.PI/2:-Math.PI/2)-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*6);
   if((dir>0&&a.x>=.35)||(dir<0&&a.x<=-16.45)){a.ride=0;a.wp.shift();S.esc++}continue}
  let vx=w[0]-a.x,vz=w[1]-a.z;const d=Math.hypot(vx,vz);
  if(d<.2){a.wp.shift();a.nm=0;if(w[2]==='E'){a.ride=w[0]>-1?-1:1;a.wp.unshift([w[0]>-1?-16.6:.5,w[1]])}else if(w[2]==='T'&&!a.tap){a.st='tq';a.t=.5+r()*.5}continue}
  let sp=a.sp;vx/=d;vz/=d;const free=w[2]==='D'||Math.abs(a.z)>9.05;
  {/* обходимо інших і героя: зміщення вбік від тих, хто попереду; зупинка, якщо шлях перекрито */let sx=0,sz=0,stop=false;
   const near=(ox,oz,R)=>{const dx=ox-a.x,dz=oz-a.z,dd=Math.hypot(dx,dz);if(dd>R||dd<1e-3)return;const ah=dx*vx+dz*vz;if(ah>0&&ah<R){const lt=dx*-vz+dz*vx,s=lt>0?-1:1;sx+=-vz*s*(R-dd);sz+=vx*s*(R-dd);if(dd<.7&&ah>.3)stop=true}if(dd<.55){sx-=dx/dd*(.55-dd)*3;sz-=dz/dd*(.55-dd)*3}};
   for(const b of L)if(b!==a&&b.st!=='pool'&&!b.inT&&b.st!=='arr'&&!b.ride&&b!==a.pair)near(b.x,b.z,1.3);if(!inCar&&!pre)near(hx,hz,1.7);
   /* черга: точку (турнікет, ескалатор, двері, місце) вже зайняв той, хто ближче до неї, — чекаємо за ним */if(d<1.2&&w[2]!=='D'){for(const b of L)if(b!==a&&b!==a.pair&&b.st!=='pool'&&!b.inT&&b.st!=='arr'&&!b.ride){const bw=Math.hypot(b.x-w[0],b.z-w[1]);if(bw<.4&&bw<d&&(b.st==='tq'||b.st==='wait'||b.st==='seat'||(b.wp[0]&&Math.hypot(b.wp[0][0]-w[0],b.wp[0][1]-w[1])<.4))&&Math.hypot(b.x-a.x,b.z-a.z)<1.1){stop=true;sp=0;break}}}
   if(d>.6){vx+=sx*1.1;vz+=sz*1.1;const l=Math.hypot(vx,vz)||1;vx/=l;vz/=l}else if(sx||sz){vx+=sx*.5;vz+=sz*.5;const l=Math.hypot(vx,vz)||1;vx/=l;vz/=l}if(stop)sp*=.2;if(d<.8)sp*=.55+.45*d/.8}
  const nx=a.x+vx*sp*dt,nz=a.z+vz*sp*dt,B0=(x,z)=>!free&&__met.blk(MET.AX+x,MET.AZ+z,.22),ins=B0(a.x,a.z),B=(x,z)=>!ins&&B0(x,z);if(!ins)a.up=0;const ox=a.x,oz=a.z;/* ins — стоїть у перешкоді (встає з лави): виходить вільно */
  if(!B(nx,nz)){a.x=nx;a.z=nz}else if(!B(a.x,nz))a.z=nz;else if(!B(nx,a.z))a.x=nx;
  /* не просуваємося 6 с — пропускаємо точку (і рахуємо: автотест вимагає, щоб це було рідко) */const pr=Math.hypot(a.x-ox,a.z-oz);a.nm=pr<a.sp*dt*.15?a.nm+dt:Math.max(0,a.nm-dt);if(a.nm>6){a.nm=0;S.skip++;a.wp.shift();if(!a.wp.length&&a.then!=='inT'){S.stuck++;(S.exS=S.exS||[]).push(a.then+' '+a.x.toFixed(1)+','+a.z.toFixed(1)+' tr '+(a.tr||[]).join(' '));mpPool(a)}}
  if(rec){a.tr=a.tr||[];if(Math.round(clk*10)%20===0){a.tr.push(a.x.toFixed(1)+','+a.z.toFixed(1)+':'+(w[0].toFixed?w[0].toFixed(1):w[0])+','+(w[1].toFixed?w[1].toFixed(1):w[1]));if(a.tr.length>8)a.tr.shift()}}
  mpPut(a);const ry=Math.atan2(vx,vz);let da=ry-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*7);animWalk(g,pr/dt>.05?Math.max(.6,pr/dt):0,dt)}
 /* хто довго стоїть на місці (для автотесту metro_pax: «нпс не просто стоять») */for(const a of L){const vis=a.st!=='pool'&&!a.inT;if(!vis){a.still=0;continue}if(Math.hypot(a.x-a.lx,a.z-a.lz)>.3||a.st==='tq'){a.lx=a.x;a.lz=a.z;a.still=0}else a.still+=dt;if((!pre||rec)&&a.still>S.maxStill){S.maxStill=a.still;S.still=a.st+' '+a.x.toFixed(1)+','+a.z.toFixed(1)}}
 /* пасажири — перешкоди для героя (і для камери від першої особи) */MET.C.length=MPX.n0;for(const a of L)if(a.st!=='pool'&&!a.inT&&a.st!=='arr')MET.C.push([a.x,a.z,.24,.24]);
 /* стулки турнікетів: розходяться, коли пасажир приклав картку, і перед героєм */if(MET.FLAP)for(const f of MET.FLAP){let want=0;for(const a of L)if(a.st!=='pool'&&a.tap&&Math.abs(a.z-f.z)<.5&&a.x>-23.4&&a.x<-20.6)want=1;if(!pre&&Math.abs(hz-f.z)<.55&&hx>-23.8&&hx<-20.3)want=1;
   f.v+=(want-f.v)*Math.min(1,dt*7);for(const m of f.m)m.rotation.y=m.userData.f*(Math.PI/2)*(1-f.v)}}
function metPaxTick(dt){if(!MPX.L||!MPX.G||!MPX.G.visible)return;mpStep(dt,MET.clk,0)}

/* ---------- кадр метро: годинник, потяги, люди, ескалатор, табло ---------- */
function metTick(){const now=performance.now(),dt=Math.min(.1,(now-(MET.lt||now))/1000);MET.lt=now;if(MET.ride){try{metRideTick(dt)}catch(e){console.warn('ride',e)}}if(!MET.st||MET.st==='pod')return;MET.clk+=dt;metTrains(MET.clk);try{metPaxTick(dt)}catch(e){console.warn(e)}try{mtSndTick()}catch(e){console.warn('mtsnd',e)}
 /* сходинки ескалатора їдуть */if(MET.BELT){const s=(MET.clk*.75)%.4;for(const b of MET.BELT){const m=b.dir*s;b.g.position.set(m,-m*7/16,0)}}
 /* герой на ескалаторі: ліва стрічка (z<0) — униз, права — угору, 0,75 м/с; середня стоїть (резервна) */if(!inCar){const lx=P.position.x-MET.AX,lz=P.position.z-MET.AZ;if(lx>-16&&lx<0&&Math.abs(lz)<2.6){const v=lz<-.62?.75:lz>.62?-.75:0,nx=P.position.x+v*dt;if(v&&!blocked(nx,P.position.z,.3))P.position.x=nx}}
 /* сигнал на виході з платформи і годинник інтервалу (хв:с від відправлення попереднього потяга) */if(MET.SIG)for(const[m,s]of MET.SIG){const t=metPhase(s);m.material.color.setHex(t>=27&&t<38?0x2bd14a:0xff3020)}
 if(MET.CLK)for(const c of MET.CLK){const t=metPhase(c.s),v=Math.floor(t>=30?t-30:t+40),txt=Math.floor(v/60)+':'+String(v%60).padStart(2,'0');if(txt===c.last)continue;c.last=txt;const g=c.cv.getContext('2d');g.fillStyle='#0b0b0b';g.fillRect(0,0,128,48);g.fillStyle='#ff3b22';g.font='bold 36px monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,64,26);c.ct.needsUpdate=true}}
/* автотест: прогнати станцію sec секунд (герой далеко) і повернути статистику руху пасажирів */
/* чи перетинає людина радіуса r (у координатах потяга/вагона) сидіння: сидіння між дверима, |z| від W−0,53 до борту (owl 29.12: «в салоне пассажиры стоят внутри скамеек») */
function mtSeatHit(lx,lz,r){const c=Math.floor(lx/MCAR),X=c*MCAR;if(c<0||c>4)return false;if(Math.abs(lz)+r<=1.35-.53)return false;for(let i=0;i+1<MDR.length;i++){const a=X+MDR[i]+.75,b=X+MDR[i+1]-.75;if(lx+r>a&&lx-r<b)return true}return false}
function metSim(st,sec){metEnter(st);const sv=[P.position.x,P.position.z];P.position.set(MET.AX-200,MET.y,MET.AZ);const out={vis:[],over:0,inWall:0,edge:0,exO:[],exW:[],exE:[],inSeat:0,outCar:0,exT:[]};
 for(let c=0;c<sec;c+=.1){MET.clk+=.1;metTrains(MET.clk);mpStep(.1,MET.clk,1,1);/* у потязі: стоїть у проході (не в сидіннях), на підлозі вагона, всередині бортів */for(const a of MPX.L){if(!a.inT)continue;const q=a.g.position;let w='';if(Math.abs(q.y)>.05)w='не на підлозі y '+q.y.toFixed(2);else if(Math.abs(q.z)>1.2)w='за бортом z '+q.z.toFixed(2);else if(!a.g.userData.sit&&mtSeatHit(q.x,q.z,.2))w='у сидінні';if(w){if(w[0]==='у')out.inSeat++;else out.outCar++;if(out.exT.length<6)out.exT.push(a.st+' '+w+' x '+q.x.toFixed(1)+' z '+q.z.toFixed(2))}}
  const V=MPX.L.filter(a=>a.st!=='pool'&&!a.inT&&a.st!=='arr');if(Math.round(c*10)%50===0)out.vis.push(V.length);
  for(let i=0;i<V.length;i++){const a=V[i];for(let j=i+1;j<V.length;j++){const b=V[j];if(a.pair===b||a.ride||b.ride)continue;if(Math.hypot(a.x-b.x,a.z-b.z)<.3){out.over++;if(out.exO.length<6)out.exO.push(a.st+'/'+b.st+' '+a.x.toFixed(1)+','+a.z.toFixed(1)+' '+(a.wp[0]||[]).join(':'))}}
   if(Math.abs(a.z)>9.3&&!(a.st!=='wait'&&metPhase(a.z>0?1:-1)>=8&&metPhase(a.z>0?1:-1)<30)){out.edge++;if(out.exE.length<6)out.exE.push(a.st+' '+a.x.toFixed(1)+','+a.z.toFixed(1)+' '+metPhase(a.z>0?1:-1).toFixed(1)+' '+a.then)}
   if(!a.ride&&!a.up&&a.st!=='seat'&&a.st!=='inT'&&!(a.wp[0]&&a.wp[0][2]==='D')&&Math.abs(a.z)<9.05){let hit=false;for(const c2 of MET.C.slice(0,MPX.n0))if(Math.abs(a.x-c2[0])<c2[2]+.02&&Math.abs(a.z-c2[1])<c2[3]+.02)hit=true;if(hit){out.inWall++;if(out.exW.length<6)out.exW.push(a.st+' '+a.x.toFixed(2)+','+a.z.toFixed(2)+' '+(a.wp[0]||[]).join(':')+' th '+a.then)}}}}
 P.position.set(sv[0],MET.y,sv[1]);return Object.assign(out,MPX.stat)}
window.metSim=metSim;

function metEnter(st,where){if(inCar){sub('Сначала выйдите из машины.');return}if(APT.on)exitApt();for(const k in MET.G)MET.G[k].visible=false;MET.C=[];
 /* люди старої станції — прибрати з 3D-тіл (інакше накопичувались після кожного спуску) */if(MPX.L){for(const a of MPX.L){if(a.g.userData.r3&&typeof p3Hide==='function')p3Hide(a.g)}if(typeof P3!=='undefined'&&P3.all){const s=new Set(MPX.L.map(a=>a.g));P3.all=P3.all.filter(g=>!s.has(g))}MPX.L=null}
 if(MET.G[st]){MET.G[st].parent.remove(MET.G[st]);delete MET.G[st]}if(!MET.clk)MET.clk=120;MET.st=st;const G=metBuild(st);G.visible=true;if(!MET.on)MET.ret=[P.position.x,P.position.z];MET.on=true;MET.st=st;MET.lt=0;
 if(where==='plat'){P.position.set(MET.AX+40,MET.y,MET.AZ+3.5);P.rotation.y=0;camYaw=Math.PI/2}else if(where==='perehid'){P.position.set(MET.AX+92.5,MET.y+1.7,MET.AZ);P.rotation.y=Math.PI/2;camYaw=Math.PI/2}else{P.position.set(MET.AX-31,MET.y+7,MET.AZ);P.rotation.y=-Math.PI/2;camYaw=-Math.PI/2}
 for(let i=Z.length-1;i>=0;i--)if(Z[i].met)Z.splice(i,1);const zz=(name,x,z,acts)=>Z.push({met:1,name,x:MET.AX+x,z:MET.AZ+z,acts});
 zz('Выход в город',-32.5,0,[['Выйти на улицу',0,{fn:metExit}]]);const X2=METX[st];if(X2)zz('Переход на «'+X2+'»',93.2,0,[['Перейти на станцию «'+X2+'»',0,{fn:()=>{closeMenu();metEnter(X2,'perehid')}}]]);
 for(const[x,z]of[[30,8.8],[30,-8.8],[60,8.8],[60,-8.8],[12,-8.8],[12,8.8]])zz('Посадка на поезд',x,z,metDest(st).map(a=>[a[0],a[1],{fn:()=>{const t=metPhase(z>0?1:-1);if(t<10.6||t>=26.6){const w=Math.ceil(t<10.6?10.6-t:80.6-t);closeMenu();sub('Поезда нет — прибудет через '+w+' с.');return}a[2].fn()}}]));
 sub(`Станция «${st}». К поезду — на край платформы (E), выход — через турникеты наверх${X2?', переход на «'+X2+'» — в конце зала':''}.`);gain('metroIn','Спустились в харьковское метро')}
/* ---------- самоперевірка вигляду станції (для автотестів metro_esc_gaps і metro_text_back, owl 29.12: «эскалатор без дырок между ними», «зеркальное отражение какое-то») ----------
   1) ескалатор: промені згори (над поручнями) вниз поперек усієї ширини (|z| ≤ 2,38, крок 2 см) на похилій частині — перше влучання має бути не нижче сходинок (fE − 0,3 м);
   2) написи (назва станції, табло, вказівники, схема): з прохідних місць не видно напису «задом наперед» — тобто з того боку, звідки текст читається дзеркально. */
function metLook(st){metEnter(st);const G=MET.G[st];G.updateMatrixWorld(true);const ms=[];G.traverse(o=>{if(o.isMesh&&!o.userData.mir&&o.visible!==false)ms.push(o)});
 const rc=new THREE.Raycaster(),O=new THREE.Vector3(),D=new THREE.Vector3(),fE=x=>x<-16?7:x>0?0:-x*7/16,gaps=[],back=[];
 /* і похила частина, і обидва майданчики біля гребінок (там стоять торці балюстрад) */for(let x=-16.9;x<=1.1;x+=.5){let run=null;for(let z=-2.38;z<=2.381;z+=.02){O.set(MET.AX+x,MET.y+fE(x)+1.15,MET.AZ+z);rc.set(O,D.set(0,-1,0));rc.far=4;const h=rc.intersectObjects(ms,false)[0];const bad=!h||h.point.y-MET.y<fE(x)-.3;
   if(bad){if(!run)run=[x,z,z,h?h.object.name:'порожньо'];run[2]=z}else if(run){gaps.push(run);run=null}}if(run)gaps.push(run)}
 /* торці балюстрад (owl 29.12, верхній майданчик: «порожні короби»): горизонтальний промінь ззовні на торець мусить упертися в тумбу, а не пройти всередину короба */
 for(const b of mtEscBal())for(const[x0,dr]of[[-17.2,-1],[1.2,1]]){const r=b[3]-.02;for(const dz of[-.8,0,.8])for(const dy of[.05,.5,.9]){const z=b[1]+dz*r,y=fE(x0)+dy;
   O.set(MET.AX+x0+dr*1.5,MET.y+y,MET.AZ+z);rc.set(O,D.set(-dr,0,0));rc.far=6;const h=rc.intersectObjects(ms,false)[0];if(!h||h.distance>1.52)gaps.push([x0,z,z,'торець балюстради відкритий на висоті '+dy+' м'+(h?' ('+h.object.name+' за '+h.distance.toFixed(2)+' м)':'')])}}
 /* балюстради й лампи — тверді (owl 29.12: «можу ходити крізь перила»), смуги ескалатора — прохідні */
 const rails=[],CA=MET.C;MET.C=CA.slice(0,MET.N0!=null?MET.N0:CA.length);/* лише нерухомі перешкоди: пасажири на стрічках — не стіна */for(const b of mtEscBal()){for(let x=b[0]-b[2]+.05;x<=b[0]+b[2]-.05;x+=.5)if(!MET.blk(MET.AX+x,MET.AZ+b[1],.2))rails.push('крізь балюстраду x '+x.toFixed(1)+' z '+b[1])}
 for(let x=-16.5;x<=.5;x+=1)for(const z of[-1.75,0,1.75])if(MET.blk(MET.AX+x,MET.AZ+z,.25))rails.push('смуга z '+z+' закрита на x '+x.toFixed(1));
 for(let x=-15;x<=-1;x+=2.5)for(const z of[-.875,.875])if(!MET.blk(MET.AX+x,MET.AZ+z,.2))rails.push('крізь лампу x '+x+' z '+z);MET.C=CA;
 const VW=[];for(let x=2;x<79;x+=3)for(let z=-8;z<=8;z+=2)if(!MET.blk(MET.AX+x,MET.AZ+z,.3))VW.push([x,1.6,z]);for(let x=-32;x<=-17;x+=3)for(let z=-6;z<=6;z+=2)if(!MET.blk(MET.AX+x,MET.AZ+z,.3))VW.push([x,8.6,z]);
 for(let x=-15;x<=-1;x+=2)for(const z of[-1.75,0,1.75])VW.push([x,fE(x)+1.6,z]);if(METX[st])for(let x=82;x<=94;x+=3)VW.push([x,1.6+Math.min(1.7,Math.max(0,(x-80.25)*.47)),0]);
 const A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),T=new THREE.Vector3(),Bt=new THREE.Vector3(),N=new THREE.Vector3(),c=new THREE.Vector3(),v=new THREE.Vector3();
 for(const m of ms){if(!/^met_(nm|sg|map)/.test(m.name))continue;const P=m.geometry.attributes.position,U=m.geometry.attributes.uv;
  for(let t=0;t<P.count;t+=3){A.fromBufferAttribute(P,t).applyMatrix4(m.matrixWorld);B.fromBufferAttribute(P,t+1).applyMatrix4(m.matrixWorld);C.fromBufferAttribute(P,t+2).applyMatrix4(m.matrixWorld);
   const u0=U.getX(t),v0=U.getY(t),u1=U.getX(t+1)-u0,v1=U.getY(t+1)-v0,u2=U.getX(t+2)-u0,v2=U.getY(t+2)-v0,det=u1*v2-u2*v1;if(Math.abs(det)<1e-9)continue;
   const e1=B.clone().sub(A),e2=C.clone().sub(A);T.copy(e1).multiplyScalar(v2).addScaledVector(e2,-v1).divideScalar(det);Bt.copy(e2).multiplyScalar(u1).addScaledVector(e1,-u2).divideScalar(det);N.crossVectors(T,Bt).normalize();
   c.copy(A).add(B).add(C).divideScalar(3);let hit=null;
   for(const w of VW){v.set(MET.AX+w[0],MET.y+w[1],MET.AZ+w[2]);const d=v.distanceTo(c);if(d>35||d<.3)continue;D.copy(c).sub(v).divideScalar(d);if(D.dot(N)<=.15)continue;/* дивимось на зворот */
    rc.set(v,D);rc.far=d+.05;const h=rc.intersectObjects(ms,false)[0];if(h&&h.object===m&&Math.abs(h.distance-d)<.06&&h.faceIndex===t/3){hit=w;break}}
   if(hit)back.push([m.name.replace('met_',''),+(c.x-MET.AX).toFixed(1),+(c.y-MET.y).toFixed(1),+(c.z-MET.AZ).toFixed(1),hit])}}
 /* 3) двері потяга: з платформи крізь відчинені двері видно салон від підлоги до 1,8 м — нічого з потяга не закриває проріз (owl 29.12: «пассажир виден только по пояс») */
 const doors=[],c0=MET.clk;for(const sd of[-1,1]){const cl=15-(sd>0?0:35);MET.clk=c0+((cl-c0%70)%70+70)%70;metTrains(MET.clk);const T=MET.TR.find(q=>q.userData.sd===sd);if(!T)continue;G.updateMatrixWorld(true);const tm=[];/* лише геометрія вагона (met_…): пасажир, що саме заходить у двері, — не завада */T.traverse(o=>{if(o.isMesh&&/^met_/.test(o.name))tm.push(o)});
  for(const x of mtDoors(sd))for(const dx of[-.4,0,.4])for(let y=.15;y<1.81;y+=.15){v.set(MET.AX+x,MET.y+1.6,MET.AZ+sd*6.5);c.set(MET.AX+x+dx,MET.y+y,MET.AZ+sd*(MTZ-.2));const d=v.distanceTo(c);D.copy(c).sub(v).divideScalar(d);rc.set(v,D);rc.far=d;const h=rc.intersectObjects(tm,false)[0];
   if(h&&h.distance<d-.05){doors.push([sd,+x.toFixed(1),+(x+dx).toFixed(1),+y.toFixed(2),h.object.name.replace('met_','')]);break}}}
 MET.clk=c0;metTrains(c0);
 const seen=new Set(),bk=back.filter(b=>{const k=b[0]+Math.round(b[1])+','+Math.round(b[3]);if(seen.has(k))return false;seen.add(k);return true});
 return{gaps:gaps.map(g=>[g[0],+g[1].toFixed(2),+g[2].toFixed(2),g[3]]),back:bk,views:VW.length,doors,rails,look:mtStLook(st,G)}}
/* вигляд колійної стіни за фото owl (29.12, «Держпром»: «предыдущий вроде был более похожий» — світла стіна, сірий граніт): знизу сірий граніт, далі світла блакитна плитка, угорі біла */
function mtStLook(st,G){const bad=[];if(st!=='Держпром')return bad;const px=(k,u,v)=>{let im=null;G.traverse(o=>{if(!im&&o.isMesh&&o.name==='met_'+k&&o.material&&o.material.map&&o.material.map.image&&o.material.map.image.getContext)im=o.material.map.image});if(!im)return null;
  const W=im.width,H=im.height,d=im.getContext('2d').getImageData(0,0,W,H).data;let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=16){r+=d[i];g+=d[i+1];b+=d[i+2];n++}return[r/n,g/n,b/n]},sat=c=>Math.max(...c)-Math.min(...c),lum=c=>(c[0]+c[1]+c[2])/3,hx=c=>c?'#'+c.map(q=>Math.round(q).toString(16).padStart(2,'0')).join(''):'—';
 const tw=px('tw'),tg=px('twg'),tu=px('twu');
 if(!tg||!(lum(tg)>90&&lum(tg)<160&&sat(tg)<22))bad.push('нема сірого граніту внизу колійної стіни ('+hx(tg)+')');
 if(!tw||!(lum(tw)>165&&sat(tw)<70&&tw[2]>=tw[0]))bad.push('плитка колійної стіни не світло-блакитна ('+hx(tw)+')');
 if(!tu||!(lum(tu)>215&&sat(tu)<15))bad.push('верх колійної стіни не білий ('+hx(tu)+')');return bad}
