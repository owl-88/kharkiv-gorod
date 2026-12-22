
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
const EZK=[{p:'Oak Medium',seed:4021,leaf:'lipa-1',H:12,tint:0xb5c4a0},{p:'Ash Medium',seed:771,leaf:'klen-1',H:12.5,tint:0xa9b996},{p:'Aspen Medium',seed:9113,leaf:'topol-1',H:14,tint:0xb3c2a2},{p:'Oak Medium',seed:5310,leaf:'lipa-2',H:10.5,tint:0xa8b896}];
function ezKind(k){const o=EZTree.loadPreset(k.p);o.seed=k.seed;
 /* менше кілець і граней (дерево бачимо не ближче кількох метрів), менше, але більших пучків листя (у текстурі гілочка з 5–9 листками) */
 o.branch.sections={0:7,1:4,2:3,3:1};o.branch.segments={0:7,1:5,2:3,3:3};
 o.leaves.count=Math.max(4,Math.round(o.leaves.count*.12));o.leaves.size*=1.6;/* пучків менше, ніж у пресеті, і більші; при 1,6 крона має просвіти (знімок здалеку не «куля», trees_far cov 0,86–0,93) */o.leaves.sizeVariance=.45;
 if(WINTER){/* зима: замість листя — сітка гілочок; менша, щоб крона не була суцільною (trees_far cov) і не скидалася на хвою */o.leaves.count=Math.max(2,Math.round(o.leaves.count*.5));o.leaves.size*=.95;o.leaves.start=.35}
 /* два рівні: ближче TIMP_N — повний, до TIMP_D — кожне друге кільце, менше граней, без найтонших гілок, кожен третій пучок (більший, одна площина) — ~1 тис. трикутників на дерево замість ~5 тис. */const t=new EZTree.Tree(o),g=t.createGeometry({}),m=t.createGeometry({sectionStride:2,segmentFactor:.6,leafStride:3,leafScale:2,billboard:'single',maxLevel:2});g.branches.computeBoundingBox();const s=k.H/g.branches.boundingBox.max.y;for(const q of[g.branches,g.leaves,m.branches,m.leaves])q.scale(s,s,s);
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
function ezLeaf(k){const key='leaf'+k.leaf;if(EZM[key])return EZM[key];const m=LIN(new THREE.MeshLambertMaterial({map:ezTex(k.leaf+'.png'),color:k.tint,alphaTest:.5,side:THREE.DoubleSide}));
 m.onBeforeCompile=function(sh){THREE.Material.prototype.onBeforeCompile.call(this,sh);sh.fragmentShader=sh.fragmentShader.replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack','vIndirectFront').replace('( gl_FrontFacing ) ? vLightFront : vLightBack','vLightFront')};m.customProgramCacheKey=()=>'ezLeaf';
 return EZM[key]=m}
/* для plantTrees: [{geo,mat,shadow,lod}] на кожен вид 0..3; lod 0 — ближче TIMP_N, 1 — від TIMP_N до TIMP_D (тінь кидає лише ближній рівень) */
function ezTrees(twigMat){return EZK.map(k=>{const G=ezKind(k),lm=WINTER?twigMat:ezLeaf(k);return[{geo:G.near.branches,mat:ezBark(),shadow:true,lod:0},{geo:G.near.leaves,mat:lm,shadow:!WINTER,lod:0},{geo:G.mid.branches,mat:ezBark(),shadow:false,lod:1},{geo:G.mid.leaves,mat:lm,shadow:false,lod:1}]})}
