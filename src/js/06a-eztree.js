
// ================= ЛИСТЯНІ ДЕРЕВА EZ-Tree (22.12, owl: «Дома и деревья») =================
/* Замість саморобних голих дерев з хрестом із гілочок-карток («пластик», образці owl 21.12) — дерева з генератора EZ-Tree (dgreenheck/ez-tree, MIT;
   перенесено на three.js r128 у модулі 00a-eztree, ліцензія — CREDITS.md). Чотири види: липа, клен, тополя (осика за формою), ще одна липа іншого зросту.
   Кора — ambientCG Bark001 (CC0), листя — гілочки з ambientCG LeafSet023/024/025 (CC0), models/trees/. Улітку — густа крона з гілочок листя,
   узимку — голі гілки зі снігом зверху на гілках (за нормаллю, без листя) і напівпрозора сітка тонких гілочок (twigT, як було), щоб крона не була «скелетом».
   Геометрія генерується один раз на старті (насіння фіксоване — дерева однакові щоразу), далі інстанси й клітинки 120 м як і раніше; далі TIMP_D — плоскі знімки (treeImpostors). */
const EZT={tex:{},n:0,ok:0,cb:[]};
function ezTex(f){if(EZT.tex[f])return EZT.tex[f];EZT.n++;const done=()=>{EZT.ok++;if(EZT.ok===EZT.n)for(const c of EZT.cb.splice(0))c()};
 const t=new THREE.TextureLoader().load('models/trees/'+f,done,undefined,done);t.encoding=THREE.sRGBEncoding;t.anisotropy=MOB?2:4;EZT.tex[f]=t;return t}
/* висота виду (м, без масштабу інстансу: середні 0,78–0,94, великі 1,25–1,8) */
const EZK=[{p:'Oak Medium',seed:4021,leaf:'lipa-1',H:12,tint:0xb5c4a0},{p:'Ash Medium',seed:771,leaf:'klen-1',H:12.5,tint:0xa9b996},{p:'Aspen Medium',seed:9113,leaf:'topol-1',H:14,tint:0xb3c2a2},{p:'Oak Medium',seed:5310,leaf:'lipa-2',H:10.5,tint:0xa8b896},
 /* 4–6: ялини (23.12, owl «ели старые»): пресет Pine Small EZ-Tree (з трьох пресетів Pine лише він конусом із гілками від землі, як ялини саду Шевченка; Medium і Large — розріджена сосна), три сіди, хвоя — гілочка-лапка з голками на canvas (взимку зі снігом), хвоя й узимку лишається */
 {p:'Pine Small',seed:13977,leaf:'ndl',H:11,tint:0xffffff,ever:1},{p:'Pine Small',seed:44166,leaf:'ndl',H:13.5,tint:0xf2f6f0,ever:1},{p:'Pine Small',seed:11744,leaf:'ndl',H:8.5,tint:0xf6f2ea,ever:1},
 /* 7: плакучі (бульвар Бурсацького узвозу, фото 2020 — невисокі, «парасольки» щеплених в'язів, як і старі): стовбур ~2,5 м, гілки дугою вгору й звисають майже до землі; улітку листя, узимку голі гілки зі снігом */
 {p:'Oak Medium',seed:2207,leaf:'lipa-2',H:4.3,tint:0xb0bf98,weep:1}];
/* хвоя: лапка ялини — стебло знизу вгору (як гілочки листя в models/trees), бічні гілочки, голки обабіч; узимку грудки снігу */
const EZC={};
function ezCanvasLeaf(k){if(EZC[k])return EZC[k];const r=mulberry(17);const t=canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);const C=['#1d3527','#23402d','#2a4a32','#183022','#31553a','#20392a'];
  /* 01.01 (owl 26.12, знімок майдану Свободи: ялина «рябить»): було — 1400 голок розкидано навмання поверх лапки, між ними прозоре; з відстані мип-рівні усереднювали голки з прозорим, alphaTest різав — крона світилася наскрізь точками, сніг висів окремими білими плямами. Тепер кожна гілочка — суцільна темна «ялинка» (стрічка, що звужується до кінчика) з голками лише по краю, сніг — смугою по верхньому боці гілочки. Тест spruce_dense. */
  const ndl=(x,y,a,L)=>{g.strokeStyle=C[Math.floor(r()*C.length)];g.lineWidth=1.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);g.stroke()};
  const tw=[];const twig=(x0,y0,x1,y1,L0,wd)=>{const a=Math.atan2(y1-y0,x1-x0),D=Math.hypot(x1-x0,y1-y0),n=Math.round(D/1.8),nx=-Math.sin(a),nz=Math.cos(a);tw.push([x0,y0,x1,y1,L0,a]);
   g.fillStyle='#1b3224';g.beginPath();g.moveTo(x0+nx*L0*.8,y0+nz*L0*.8);g.lineTo(x1+nx*2,y1+nz*2);g.lineTo(x1-nx*2,y1-nz*2);g.lineTo(x0-nx*L0*.8,y0-nz*L0*.8);g.closePath();g.fill();
   g.strokeStyle='#3b2e22';g.lineWidth=wd;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
   for(let i=0;i<n;i++){const u=i/n,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u,L=L0*(1-u*.55)*(.85+r()*.3);for(const sd of[-1,1])ndl(x,y,a+sd*(.9+r()*.3),L)}
   for(let i=0;i<n*.6;i++){const u=r(),x=x0+(x1-x0)*u,y=y0+(y1-y0)*u;ndl(x,y,a+(r()-.5)*2.4,L0*(1-u*.55)*.7)}};
  /* глибина лапки: темна тінь між гілочками (у справжньої ялини крізь лапку не видно неба), краї — рвані від голок */g.fillStyle='#172a1e';g.beginPath();g.moveTo(w/2,14);g.lineTo(w/2+80,h-84);g.lineTo(w/2+36,h-30);g.lineTo(w/2,h-12);g.lineTo(w/2-36,h-30);g.lineTo(w/2-80,h-84);g.closePath();g.fill();
  twig(w/2,h-2,w/2+(r()-.5)*8,6,16,3.2);
  for(let j=0;j<9;j++){const y=h-24-j*24,sd=j%2?1:-1,L=(1-j/10)*76+16;twig(w/2,y,w/2+sd*L,y-L*.62,15,1.8);twig(w/2,y-11,w/2-sd*L*.85,y-11-L*.58,14,1.6)}
  if(WINTER)for(const[x0,y0,x1,y1,L0,a]of tw.slice(1)){/* сніг лежить на гілочці: смуга вздовж неї з верхнього боку, рвана */const up=Math.sin(a)>0?1:-1,nx=-Math.sin(a)*up,nz=Math.cos(a)*up,D=Math.hypot(x1-x0,y1-y0);
   for(let u=.15;u<.85;u+=.09){if(r()<.55)continue;const x=x0+(x1-x0)*u-nx*L0*.3,y=y0+(y1-y0)*u-nz*L0*.3;g.fillStyle=`rgba(226,234,242,${.55+r()*.25})`;g.beginPath();g.ellipse(x,y,D*.03+1.5+r()*2.5,1.2+r()*1.2,a,0,7);g.fill()}}},true);

 t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return EZC[k]=t}
function ezKind(k){const o=EZTree.loadPreset(k.p);o.seed=k.seed;
 if(k.weep){/* плакуче: короткий стовбур, гілки під силою донизу (тонкі звисають), довгі звислі пагони */o.branch.levels=2;o.branch.length={0:6,1:4,2:2.5};o.branch.radius={0:.6,1:.42,2:.5};o.branch.start={1:.7,2:.15};o.branch.angle={1:72,2:28};o.branch.children={0:8,1:7};o.branch.force={direction:{x:0,y:-1,z:0},strength:.03};o.branch.gnarliness={0:.02,1:.12,2:.06};o.leaves.start=.08;o.branch.gnarliness={0:.03,1:.1,2:.08,3:.05};o.branch.taper={0:.75,1:.7,2:.7,3:.7}}
 /* менше кілець і граней (дерево бачимо не ближче кількох метрів), менше, але більших пучків листя (у текстурі гілочка з 5–9 листками) */
 o.branch.sections={0:7,1:4,2:3,3:1};o.branch.segments={0:7,1:5,2:3,3:3};
 if(k.ever){/* хвоя: пресет Pine — лапки густіше, ніж листяні пучки (крона ялини щільна), розмір лапки ~1,4 м; 01.01 лапка більша (2,3→2,8): крона ялини суцільна, крізь неї не видно неба (owl 26.12 «рябить»), трикутників стільки ж */o.leaves.count=12;o.leaves.size=2.8;/* підібрано на стенді 23.12: густа крона, ~6 тис. трикутників на ближньому рівні (24×1,7 — 10,5 тис. і на вигляд те саме) *//* ель, не сосна: гілки від самого низу; лапок менше й вони більші, гілки тонкі — 3 кільця по 3 грані (ближній рівень ~4 тис. трикутників, як листяні: «Тормоза») */o.branch.start[1]=.03;o.branch.sections[1]=3;o.branch.segments[1]=3}else{o.leaves.count=Math.max(4,Math.round(o.leaves.count*.12));o.leaves.size*=1.6;/* пучків менше, ніж у пресеті, і більші; при 1,6 крона має просвіти (знімок здалеку не «куля», trees_far cov 0,86–0,93) */o.leaves.sizeVariance=.45;
 if(WINTER){/* зима: замість листя — сітка гілочок; менша, щоб крона не була суцільною (trees_far cov) і не скидалася на хвою */o.leaves.count=Math.max(2,Math.round(o.leaves.count*.5));o.leaves.size*=.95;o.leaves.start=.35}}
 if(k.weep&&!WINTER){/* густіша «завіса» з менших пучків */o.leaves.count=Math.max(8,Math.round(o.leaves.count*1.3));o.leaves.size*=.38}
 if(MOB&&(k.ever||k.weep)){/* телефон: лапок/пучків менше й вони більші — ялини й плакучі вміщаються в «Тормоза» 1,5 млн (23.12) */o.leaves.count=Math.max(4,Math.round(o.leaves.count*.45));o.leaves.size*=1.35;if(k.weep)o.branch.children={0:7,1:5};if(k.ever){o.branch.children[0]=Math.round(o.branch.children[0]*.7);o.leaves.size*=1.1}}
 /* два рівні: ближче TIMP_N — повний, до TIMP_D — кожне друге кільце, менше граней, без найтонших гілок, кожен третій пучок (більший, одна площина) — ~1 тис. трикутників на дерево замість ~5 тис. */const t=new EZTree.Tree(o),g=t.createGeometry({}),m=t.createGeometry({sectionStride:2,segmentFactor:.6,leafStride:3,leafScale:2,billboard:'single',maxLevel:2});g.branches.computeBoundingBox();const s=k.H/g.branches.boundingBox.max.y;const sx=s*(k.ever?.75:1);/* ялина вужча за пресет: при висоті 11 м основа ~6 м, а не ~8 (стенд 23.12; ялини саду Шевченка ростуть тісно — ширші зливалися в стіну) */for(const q of[g.branches,g.leaves,m.branches,m.leaves])q.scale(sx,s,sx);
 if(WINTER){/* сніг лежить на верхніх боках гілок (не на стовбурі): частка за нахилом нормалі, з плямами */for(const G of[g.branches,m.branches]){const n=G.attributes.normal,p=G.attributes.position,a=new Float32Array(n.count);
  for(let i=0;i<n.count;i++){const y=n.getY(i),h=p.getY(i);const u=Math.min(1,Math.max(0,(y-.18)/.4));a[i]=u*u*(3-2*u)*(h>2.2?1:0)*(.75+.25*Math.sin(p.getX(i)*7.1+p.getZ(i)*5.3))}G.setAttribute('aSnow',new THREE.BufferAttribute(a,1))}}
 return{near:g,mid:m}}
const EZM={};
function ezBark(){if(EZM.bark)return EZM.bark;const t=ezTex('bark.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,.5);
 const m=LIN(new THREE.MeshLambertMaterial({map:t,color:WINTER?0x9a948c:0x8d877e}));
 if(WINTER){m.onBeforeCompile=function(sh){THREE.Material.prototype.onBeforeCompile.call(this,sh);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aSnow;varying float vSnow;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSnow=aSnow;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vSnow;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.93),vSnow);')};m.customProgramCacheKey=()=>'ezBarkSnow'}
 return EZM.bark=m}
/* листя: двобічне, але світло — за «округлими» нормалями крони з обох боків (інакше тильний бік пучка темний і крона в плямах) */
function ezLeaf(k){const key='leaf'+k.leaf;if(EZM[key])return EZM[key];const m=LIN(new THREE.MeshLambertMaterial({map:k.ever?ezCanvasLeaf(k.leaf):ezTex(k.leaf+'.png'),color:k.tint,alphaTest:.5,side:THREE.DoubleSide}));
 m.onBeforeCompile=function(sh){THREE.Material.prototype.onBeforeCompile.call(this,sh);sh.fragmentShader=sh.fragmentShader.replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack','vIndirectFront').replace('( gl_FrontFacing ) ? vLightFront : vLightBack','vLightFront')};m.customProgramCacheKey=()=>'ezLeaf';
 return EZM[key]=m}
/* для plantTrees: [{geo,mat,shadow,lod}] на кожен вид 0..3; lod 0 — ближче TIMP_N, 1 — від TIMP_N до TIMP_D (тінь кидає лише ближній рівень) */
function ezTrees(twigMat){return EZK.map(k=>{const G=ezKind(k),lm=WINTER&&!k.ever?twigMat:ezLeaf(k);/* плакуче взимку — лише голі звислі гілки зі снігом (сітка гілочок робила з нього бурий клубок) */if(WINTER&&k.weep)return[{geo:G.near.branches,mat:ezBark(),shadow:true,lod:0},{geo:G.mid.branches,mat:ezBark(),shadow:false,lod:1}];return[{geo:G.near.branches,mat:ezBark(),shadow:!(MOB&&k.ever)/* телефон: гілки ялини сховані під лапками, тінь дають лапки */,lod:0},{geo:G.near.leaves,mat:lm,shadow:!WINTER,lod:0},{geo:G.mid.branches,mat:ezBark(),shadow:false,lod:1},{geo:G.mid.leaves,mat:lm,shadow:false,lod:1}]})}
