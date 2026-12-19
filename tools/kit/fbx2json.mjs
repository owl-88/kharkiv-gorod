import * as THREE from '/opt/chr/node_modules/three/build/three.module.js';
globalThis.self=globalThis;globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){},setAttribute(){},style:{}}),createElement:()=>({getContext:()=>null,style:{}})};
const { FBXLoader } = await import("/opt/chr/node_modules/three/examples/jsm/loaders/FBXLoader.js");
import fs from 'fs';
const dir=process.argv[2],out=process.argv[3],names=process.argv.slice(4);const L=new FBXLoader();const R={};
for(const n of names){const buf=fs.readFileSync(dir+'/'+n);const o=L.parse(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');o.updateMatrixWorld(true);const G={};
 o.traverse(m=>{if(!m.isMesh)return;const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry;const pos=g.attributes.position,uv=g.attributes.uv;const mats=Array.isArray(m.material)?m.material:[m.material];const groups=g.groups.length?g.groups:[{start:0,count:pos.count,materialIndex:0}];const v=new THREE.Vector3();
  for(const gr of groups){const mn=mats[gr.materialIndex].name;const A=G[mn]||(G[mn]={p:[],uv:[]});for(let i=gr.start;i<gr.start+gr.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);A.p.push(+(v.x/100).toFixed(4),+(v.y/100).toFixed(4),+(v.z/100).toFixed(4));if(uv)A.uv.push(+uv.getX(i).toFixed(4),+uv.getY(i).toFixed(4))}}});
 R[n.replace('.fbx','')]=G}
fs.writeFileSync(out,JSON.stringify(R));console.log(Object.entries(R).map(([k,G])=>k+': '+Object.entries(G).map(([m,a])=>m+'='+a.p.length/9).join(' ')).join('\n'))
