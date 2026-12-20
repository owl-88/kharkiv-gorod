// ================= РЕАЛІСТИЧНІ МАШИНИ =================
/* Сучасні легкові з відкритих моделей (CREDITS.md): Tesla Model 3 — Webots (Cyberbotics), CC BY 4.0.
 models/cars/cars.bin вантажиться після старту (tools/cars/convert.py); поки його нема — та сама машина простою формою (MODELS.tesla).
 Після завантаження кузов, деталі, скло, фари й колеса замінюють просту форму і в машинах, що їздять, і в припаркованих (PK). ?nocar3 — вимкнути. */
const C3={on:!/nocar3/.test(location.search),ready:false,K:{tesla:1},m:{}};window.__C3=C3;
function c3Load(){if(!C3.on||C3.ld)return;C3.ld=1;const v=window.__BUILD||'';fetch('models/cars/cars.bin?v='+v).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(b=>{
 const n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n,A=(T,off,k)=>new T(b,o+off,k);
 const geo=m=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(A(Float32Array,m.pos,m.n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(A(Int8Array,m.nrm,m.n*3),3,true));
  const q=A(Uint16Array,m.uv,m.n*2),uv=new Float32Array(m.n*2);for(let i=0;i<m.n;i++){uv[i*2]=m.uv0[0]+q[i*2]/65535*m.uvs[0];uv[i*2+1]=m.uv0[1]+q[i*2+1]/65535*m.uvs[1]}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.setIndex(new THREE.BufferAttribute(m.i32?A(Uint32Array,m.idx,m.t*3):A(Uint16Array,m.idx,m.t*3),1));g.computeBoundingSphere();return g};
 const L=new THREE.TextureLoader(),tx=f=>{const t=L.load('models/cars/'+f+'?v='+v);t.encoding=THREE.sRGBEncoding;t.anisotropy=MOB?2:4;return t};
 const BMK=LITE?THREE.MeshPhongMaterial:THREE.MeshStandardMaterial,pb=(o,l)=>LITE?Object.assign({shininess:l||30,specular:0x333333},o.map?{map:o.map}:{},o.color!=null?{color:o.color}:{}):o;
 for(const k in H){const h=H[k],T=h.tex,M={};
  M.body=geo(h.coachwork);M.det=geo(h.details);M.glass=geo(h.windows);M.lit=geo(h.frontlights);
  /* колеса: одна геометрія на всі чотири (праві — повернуті на 180°) */const wg=geo(h.wheel),parts=[];for(const[x,y,z]of h.wheels){const g=wg.clone();if(x<0)g.rotateY(Math.PI);g.translate(x,y,z);parts.push(g)}M.wheels=c3Merge(parts);
  M.bodyMap=tx(T.body);M.detM=LIN(new BMK(pb({color:0xffffff,map:tx(T.det),metalness:.15,roughness:.6,envMapIntensity:.7})));M.whM=LIN(new BMK(pb({color:0xffffff,map:tx(T.wheel),metalness:.55,roughness:.35,envMapIntensity:.9},50)));
  M.glassM=LITE?new THREE.MeshPhongMaterial({color:0x0b0e12,shininess:110,specular:0xa8bccc}):LIN(new THREE.MeshStandardMaterial({color:0x0c1117,metalness:.2,roughness:.04,envMapIntensity:1.3}));
  M.box=h.box;M.wh=h.wheels;C3.m[k]=M}
 C3.ready=true;for(const c of CARS)c3Apply(c);c3Parked()}).catch(e=>console.warn('cars3d:',e))}
function c3Merge(list){const pos=[],nor=[],uv=[],idx=[];let base=0;for(const g of list){const p=g.attributes.position.array,nn=g.attributes.normal,u=g.attributes.uv.array,I=g.index.array;for(let i=0;i<p.length;i++)pos.push(p[i]);for(let i=0;i<nn.count;i++)nor.push(nn.getX(i),nn.getY(i),nn.getZ(i));for(let i=0;i<u.length;i++)uv.push(u[i]);for(let i=0;i<I.length;i++)idx.push(I[i]+base);base+=g.attributes.position.count}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(base>65535?new THREE.Uint32BufferAttribute(idx,1):new THREE.Uint16BufferAttribute(idx,1));g.computeBoundingSphere();return g}
/* фарба кузова: колір машини × карта (біла фарба з чорними вставками, ручками, швами); одна на колір */
const C3BM={};function c3Paint(M,col){const k=col;if(C3BM[k])return C3BM[k];const BMK=LITE?THREE.MeshPhongMaterial:THREE.MeshStandardMaterial;
 return C3BM[k]=LIN(new BMK(LITE?{color:col,map:M.bodyMap,shininess:70,specular:0x777777}:{color:col,map:M.bodyMap,metalness:.45,roughness:.28,envMapIntensity:1}))}
/* місця ліхтарів на справжній моделі (метри, рамка машини): стоп-сигнали, поворотники, номери */
const C3LT={tesla:{brk:[.62,.9,-2.25,.3,.08],ind:[[.72,.78,2.08],[.7,.92,-2.2]],plate:[[.47,2.355],[.743,-2.315]],
 /* сніг на припаркованих: [ширина, товщина, довжина, y, z, нахил] — дах, капот (похилий), кришка багажника; висоти зняті з моделі */snow:[[1.02,.07,1.25,1.44,-.5,0],[1.2,.06,.7,.89,1.6,.18],[.95,.05,.38,1.16,-2,0]]}};
function c3Apply(c){if(!C3.ready||c.c3||!C3.K[c.kind]||!c.proc)return;const M=C3.m[c.kind],LT=C3LT[c.kind],g=c.g;c.c3=1;
 for(const m of c.proc)if(m.material!==BLOBM)m.visible=false;/* проста форма лишається в групі прихованою (на неї ніхто не посилається) */
 const add=(geo,mt,sh)=>{const m=new THREE.Mesh(geo,mt);if(sh)m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 add(M.body,c3Paint(M,c.col!=null?c.col:0xbfc4c8),1);add(M.det,M.detM,1);add(M.glass,M.glassM);add(M.lit,HLM);add(M.wheels,M.whM,1);
 for(const[y,z]of LT.plate){const p=add(BOX,plateM);p.scale.set(.52,.12,.01);p.position.set(0,y,z)}
 /* стоп-сигнали: замість копій простих ліхтарів — дві смуги на місці справжніх задніх ліхтарів */
 for(const b of c.bl||[])g.remove(b);c.bl=[];const[bx,by,bz,bw,bh]=LT.brk;for(const s of[-1,1]){const b=new THREE.Mesh(BOX,BRKM);b.scale.set(bw,bh,.02);b.position.set(s*bx,by,bz);b.visible=false;g.add(b);c.bl.push(b)}
 if(c.ind)for(const sd of[-1,1])c.ind[sd].forEach((m,i)=>{const p=LT.ind[i];m.position.set(-sd*p[0],p[1],p[2]);m.scale.set(.12,.06,.04)})}
/* припарковані: ті самі InstancedMesh-матриці, нові геометрії; старі прості — геть зі сцени */
function c3Parked(){if(typeof PK==='undefined'||!PK)return;for(const k in C3.K){const P=PK[k];if(!P||P.c3)continue;const M=C3.m[k],n=P.body.count,LT=C3LT[k];
 const mk=(geo,mt,sh)=>{const im=new THREE.InstancedMesh(geo,mt,n);im.instanceMatrix.copy(P.body.instanceMatrix);im.castShadow=!!sh;im.receiveShadow=true;scene.add(im);return im};
 const bm=c3Paint(M,0xffffff).clone();bm.userData.lin=1;const body=mk(M.body,bm,1);if(P.body.instanceColor){body.instanceColor=P.body.instanceColor.clone()}
 const N={body,det:mk(M.det,M.detM,1),glass:mk(M.glass,M.glassM),lit:mk(M.lit,HLM),wheels:mk(M.wheels,M.whM,1)};
 const pg=c3Merge(LT.plate.map(([y,z])=>{const b=new THREE.BoxGeometry(.52,.12,.01);b.translate(0,y,z);return b}));N.plate=mk(pg,plateM);
 for(const kk of['body','glass','wheels'])if(P[kk]){scene.remove(P[kk]);delete P[kk]}if(P.snow){N.snow=P.snow;delete P.snow}
 if(N.snow&&LT.snow){const old=N.snow.geometry;N.snow.geometry=c3Merge(LT.snow.map(([w,t,l,y,z,rx])=>{const g=new THREE.BoxGeometry(w,t,l);g.rotateX(rx);g.translate(0,y,z);return g}));old.dispose()}/* старий сніг був під просту форму й висів над капотом */Object.assign(P,N);P.c3=1}}
