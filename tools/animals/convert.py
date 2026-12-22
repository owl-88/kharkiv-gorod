#!/usr/bin/env python3
"""Кіт для дворів: Vuena «Free Low-Poly Animals» (CC0, github.com/Vuena/free-low-poly-animals-cc0) -> models/animals/cat.bin + текстури.
  python3 tools/animals/convert.py <шлях/до/animal_cat.glb> <шлях/до/animal_cat_albedo.png> models/animals
Формат cat.bin: u32 довжина JSON-заголовка, JSON, далі бінарні масиви (зсуви в заголовку відносно кінця JSON).
  Сітки LOD0 і LOD1 (позиції f32, нормалі i8, uv u16, кістки u8x4, ваги u8x4, індекси u16), кістки (батько, TRS спокою, inverse bind),
  кліпи: рівномірно 15 кадрів/с, для кожної кістки — обертання i16x4 (завжди), зсув і масштаб f32 лише якщо змінюються.
Текстура: 2048 -> 512, кілька забарвлень (рудий, сірий смугастий, чорний, білий з сірим, трикольоровий) — перефарбовуємо руде хутро за відтінком."""
import sys,json,struct,math
import numpy as np
from PIL import Image
glb,alb,out=sys.argv[1:4]
f=open(glb,'rb').read();L=struct.unpack('<I',f[12:16])[0];J=json.loads(f[20:20+L]);o=20+L;BL=struct.unpack('<I',f[o:o+4])[0];BIN=f[o+8:o+8+BL]
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
  a=J['accessors'][i];bv=J['bufferViews'][a['bufferView']];dt=CT[a['componentType']];n=NC[a['type']]
  st=bv.get('byteStride');off=bv.get('byteOffset',0)+a.get('byteOffset',0)
  if st and st!=np.dtype(dt).itemsize*n:raise SystemExit('stride')
  x=np.frombuffer(BIN,dt,a['count']*n,off).reshape(a['count'],n) if n>1 else np.frombuffer(BIN,dt,a['count'],off)
  if a.get('normalized'):x=x.astype(np.float32)/np.iinfo(dt).max
  return x
sk=J['skins'][0];joints=sk['joints'];JI={n:i for i,n in enumerate(joints)};N=J['nodes']
par={}
for i,n in enumerate(N):
  for c in n.get('children',[]):par[c]=i
bones=[];
for k,ni in enumerate(joints):
  n=N[ni];p=par.get(ni);bones.append({'n':n['name'],'p':JI.get(p,-1),'t':n.get('translation',[0,0,0]),'r':n.get('rotation',[0,0,0,1]),'s':n.get('scale',[1,1,1])})
ibm=acc(sk['inverseBindMatrices']).astype(np.float32)
blob=bytearray();H={'bones':bones,'mesh':{},'clips':{},'fps':15}
def put(a):
  global blob
  while len(blob)%4:blob.append(0)
  off=len(blob);blob+=np.ascontiguousarray(a).tobytes();return off
H['ibm']=put(ibm)
for mi,m in enumerate(J['meshes']):
  p=m['primitives'][0];A=p['attributes'];pos=acc(A['POSITION']).astype(np.float32);nrm=acc(A['NORMAL']);uv=acc(A['TEXCOORD_0']);jj=acc(A['JOINTS_0']);ww=acc(A['WEIGHTS_0']).astype(np.float32);idx=acc(p['indices'])
  ww=ww/np.maximum(ww.sum(1,keepdims=True),1e-6);wq=np.round(ww*255).astype(np.int32);wq[:,0]+=255-wq.sum(1);
  H['mesh'][m['name'].split('_')[-1].lower()]={'n':len(pos),'t':len(idx)//3,'pos':put(pos),'nrm':put(np.clip(np.round(nrm*127),-127,127).astype(np.int8)),
    'uv':put(np.clip(np.round(uv*65535),0,65535).astype(np.uint16)),'j':put(jj.astype(np.uint8)),'w':put(wq.astype(np.uint8)),'idx':put(idx.astype(np.uint16))}
def samp(s,t):
  inp=acc(s['input']).astype(np.float64);out=acc(s['output']).astype(np.float64);it=s.get('interpolation','LINEAR')
  if it=='CUBICSPLINE':out=out.reshape(len(inp),3,-1)[:,1]
  if t<=inp[0]:return out[0]
  if t>=inp[-1]:return out[-1]
  k=np.searchsorted(inp,t)-1;a=(t-inp[k])/(inp[k+1]-inp[k])
  if it=='STEP':return out[k]
  v=out[k]*(1-a)+out[k+1]*a
  if len(v)==4:
    if np.dot(out[k],out[k+1])<0:v=out[k]*(1-a)-out[k+1]*a
    v=v/np.linalg.norm(v)
  return v
KEEP=['idle','idle_alt','walk','run','sit','sleep','eat','call']
for an in J['animations']:
  if an['name'] not in KEEP:continue
  dur=max(acc(an['samplers'][c['sampler']]['input']).max() for c in an['channels']);nf=max(2,int(round(dur*15))+1)
  ts=np.linspace(0,dur,nf);tr={}
  for c in an['channels']:
    ni=c['target']['node']
    if ni not in JI:continue
    tr.setdefault(JI[ni],{})[c['target']['path']]=np.array([samp(an['samplers'][c['sampler']],t) for t in ts])
  C={'dur':round(float(dur),4),'nf':nf,'b':{}}
  for b,d in tr.items():
    e={}
    q=d.get('rotation')
    if q is not None:
      for i in range(1,len(q)):
        if np.dot(q[i-1],q[i])<0:q[i]=-q[i]
      e['r']=put(np.round(q*32767).astype(np.int16))
    for k,key in (('translation','t'),('scale','s')):
      v=d.get(k)
      if v is not None and np.ptp(v,axis=0).max()>1e-4:e[key]=put(v.astype(np.float32))
    C['b'][b]=e
  H['clips'][an['name']]=C
# забарвлення: руде хутро (відтінок 15..40°, насиченість > .35) перефарбовуємо, вершки/очі/ніс не чіпаємо
im=Image.open(alb).convert('RGB').resize((512,512),Image.LANCZOS);A=np.asarray(im).astype(np.float32)/255
mx=A.max(2);mn=A.min(2);d=mx-mn;S=np.where(mx>0,d/np.maximum(mx,1e-6),0)
r,g,b=A[...,0],A[...,1],A[...,2];hue=np.where(d>0,(60*((g-b)/np.maximum(d,1e-6))%360),0)
fur=(S>.35)&(hue>12)&(hue<42)&(mx>.45)
lum=(.3*r+.59*g+.11*b);base=np.median(lum[fur]);rel=lum/base   # смуги темніші -> rel<1
yy,xx=np.mgrid[0:512,0:512]
def paint(name,cols,pat=None):
  B=A.copy();c=np.array(cols[0],np.float32)/255;dk=np.array(cols[1],np.float32)/255
  t=np.clip((1-rel)*3.2,0,1)[...,None];col=c*(1-t)+dk*t
  if pat is not None:col=np.where(pat[...,None],np.array(cols[2],np.float32)/255*(1-t)+dk*t,col)
  B[fur]=col[fur];Image.fromarray(np.clip(B*255,0,255).astype(np.uint8)).save(f'{out}/cat_{name}.jpg',quality=82)
paint('ginger',[(232,140,62),(176,82,30)])
paint('grey',[(128,128,124),(62,62,64)])
paint('black',[(40,38,38),(22,21,22)])
from PIL import ImageFilter
def spots(seed,k,th):
  rng=np.random.default_rng(seed);n=Image.fromarray((rng.random((512//k,512//k))*255).astype(np.uint8)).resize((512,512),Image.BICUBIC).filter(ImageFilter.GaussianBlur(14))
  v=np.asarray(n).astype(np.float32);return v>np.percentile(v,th)
blot=spots(7,40,80)
paint('white',[(236,234,228),(120,120,118),(110,110,108)],blot)
tri=spots(11,32,62)
paint('calico',[(234,230,222),(40,34,30),(214,128,52)],tri)
hb=json.dumps(H,separators=(',',':')).encode()
open(f'{out}/cat.bin','wb').write(struct.pack('<I',len(hb))+hb+bytes(blob))
print('cat.bin',len(hb)+len(blob)+4,'байт; кліпи',{k:(v['nf'],v['dur']) for k,v in H['clips'].items()},'LOD',{k:(v['n'],v['t']) for k,v in H['mesh'].items()})
