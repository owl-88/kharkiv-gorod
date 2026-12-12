# DSM (Copernicus) -> «гола земля» v2: висоту землі беремо лише там, де поверхня відкрита — осі доріг і доріжок, площі, газони, вода, —
# з них відкидаємо залишки крон/дахів (робастна нижня оцінка в околі 25 м), заповнюємо решту й згладжуємо слабко (σ≈12 м), щоб справжні узвози лишались крутими
import sys,json,math,numpy as np,cv2
sys.path.insert(0,'/home/claude/dem');from elev import elev
import math
CJ=sys.argv[1];D=json.load(open(CJ));LAT0,LON0=D['lat0'],D['lon0']
R=6371000;KX=R*math.cos(math.radians(LAT0))*math.pi/180;KZ=R*math.pi/180
st=5;XS=[q[0] for r in D['roads']+D['paths'] for q in r['p']]+[q[0] for a in D['areas'] for q in a['p']]+list(D['bx']);ZS=[q[1] for r in D['roads']+D['paths'] for q in r['p']]+[q[1] for a in D['areas'] for q in a['p']]+list(D['bz'])
x0,x1=int(min(XS))-30,int(max(XS))+30;z0,z1=int(min(ZS))-30,int(max(ZS))+30  # сітка покриває всі дороги й площі, не лише будинки
xs=np.arange(x0,x1+1,st);zs=np.arange(z0,z1+1,st)
G=np.array([[elev(LAT0-z/KZ,LON0+x/KX) for x in xs] for z in zs],np.float32)
P=lambda p:np.array([[(q[0]-x0)/st,(q[1]-z0)/st] for q in p],np.int32)
ground=np.zeros(G.shape,np.uint8);block=np.zeros(G.shape,np.uint8)
for r in D['roads']:cv2.polylines(ground,[P(r['p'])],False,255,2)
for r in D['paths']:cv2.polylines(ground,[P(r['p'])],False,160,1)
for a in D['areas']:
  if a['t'] in('square','plaza','parking','sett','water','grass','pitch','flower'):cv2.fillPoly(ground,[P(a['p'])],200)
for a in D['areas']:
  if a['t'] in('wood',):cv2.fillPoly(block,[P(a['p'])],255)
for b in D['b']:cv2.fillPoly(block,[P(b['p'])],255)
block=cv2.dilate(block,np.ones((3,3),np.uint8))
ok=(ground>0)&(block==0)
S=np.where(ok,G,np.nan).astype(np.float32)
# робастна оцінка: у вікні 25 м беремо 25-й перцентиль відкритих точок і не вище за саму точку
pad=2;Hs=np.full(G.shape,np.nan,np.float32)
for i in range(G.shape[0]):
  for j in range(G.shape[1]):
    if not ok[i,j]:continue
    w=S[max(0,i-pad):i+pad+1,max(0,j-pad):j+pad+1];w=w[~np.isnan(w)]
    Hs[i,j]=min(S[i,j],float(np.percentile(w,25))+.4)
valid=(~np.isnan(Hs)).astype(np.float32);Hf=np.nan_to_num(Hs)
for s in (2,4,8,16,32):
  num=cv2.GaussianBlur(Hf*valid,(0,0),s);den=cv2.GaussianBlur(valid,(0,0),s)
  fill=num/np.maximum(den,1e-6);Hf=np.where(valid>0,Hf,np.where(den>1e-3,fill,Hf));valid=np.maximum(valid,(den>1e-3).astype(np.float32))
Hf=cv2.GaussianBlur(Hf,(0,0),4.0)
# площі й мощені майданчики сплановані рівно: вписуємо похилу площину в межах кожної (м'який край ~10 м)
for a in D['areas']:
  if a['t'] not in('square','plaza','sett'):continue
  m=np.zeros(G.shape,np.uint8);cv2.fillPoly(m,[P(a['p'])],255)
  if m.sum()/255<12:continue
  ii,jj=np.nonzero(m);vv=Hf[ii,jj];Aa=np.c_[jj,ii,np.ones_like(ii)].astype(np.float64);c,*_=np.linalg.lstsq(Aa,vv,rcond=None)
  plane=c[0]*np.arange(G.shape[1])[None,:]+c[1]*np.arange(G.shape[0])[:,None]+c[2]
  w=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3),np.uint8)).astype(np.float32)/255,(0,0),1.6)
  Hf=(Hf*(1-w)+plane*w).astype(np.float32)
# УЗВОЗИ йдуть у виїмці схилу: профіль дороги монотонно спадає до нижнього кінця, береги з укосом піднімаються до навколишньої землі
DESC=('Клочківський узвіз','Бурсацький узвіз','Соборний узвіз','Скрипниківський узвіз','Куликівський узвіз')
from collections import defaultdict
for nm in DESC:
  segs=[r['p'] for r in D['roads'] if r.get('n')==nm]
  if not segs:continue
  pts=[q for p in segs for q in p]
  # точки дороги через 5 м і їх висоти
  S=[]
  for p in segs:
    for i in range(1,len(p)):
      a,b=p[i-1],p[i];L=math.hypot(b[0]-a[0],b[1]-a[1]);n=max(1,int(L/4))
      for k in range(n+1):S.append((a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))
  hv=lambda x,z:float(Hf[min(max(int(round((z-z0)/st)),0),Hf.shape[0]-1),min(max(int(round((x-x0)/st)),0),Hf.shape[1]-1)])
  # головна вісь узвозу: від найвищої кінцевої точки до найнижчої
  ends=[p[0] for p in segs]+[p[-1] for p in segs];hi=max(ends,key=lambda q:hv(*q));lo=min(ends,key=lambda q:hv(*q))
  ax,az=lo[0]-hi[0],lo[1]-hi[1];AL=math.hypot(ax,az) or 1;ax/=AL;az/=AL
  H0,H1=hv(*hi),min(hv(*lo),min(float(elev(LAT0-z/KZ,LON0+x/KX)) for x,z in S))
  prof=lambda x,z:H0+(H1-H0)*min(1,max(0,((x-hi[0])*ax+(z-hi[1])*az)/AL))**1.15
  w=6.5;bank=.32;cut=0
  for (x,z) in S:
    t=prof(x,z);ci,cj=int(round((z-z0)/st)),int(round((x-x0)/st))
    for di in range(-6,7):
      for dj in range(-6,7):
        i,j=ci+di,cj+dj
        if not(0<=i<Hf.shape[0] and 0<=j<Hf.shape[1]):continue
        d=math.hypot(di*st,dj*st);lim=t+max(0,d-w)*bank
        if Hf[i,j]>lim:Hf[i,j]=lim;cut+=1
  print('узвіз',nm,'верх',round(H0,1),'низ',round(H1,1),'клітинок прорізано',cut)
# площадка «Дзеркального струменя» (фото 2018–2021): рівна гранітна площа з неглибокими сходами — вирівнюємо круг 35 м навколо фонтану
for b in D['b']:
  if 'струмін' in (b.get('n') or ''):
    cx=sum(q[0] for q in b['p'])/len(b['p']);cz=sum(q[1] for q in b['p'])/len(b['p']);m=np.zeros(G.shape,np.uint8);cv2.circle(m,(int((cx-x0)/st),int((cz-z0)/st)),7,255,-1)
    ii,jj=np.nonzero(m);lvl=float(np.median(Hf[ii,jj]));w=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),2.5);w=np.maximum(w,m.astype(np.float32)/255)
    Hf=(Hf*(1-w)+lvl*w).astype(np.float32);print('струмінь вирівняно до',round(lvl,1))
base=float(round(np.median(Hf),1))
q=np.round((Hf-base)*10).astype(int)
D['hgt']={'x0':int(x0),'z0':int(z0),'st':st,'nx':len(xs),'nz':len(zs),'base':base,'d':q.flatten().tolist()}
json.dump(D,open(CJ,'w'),ensure_ascii=False,separators=(',',':'))
np.save('/home/claude/dem/dtm5v2.npy',Hf)
print('base',base,'range',round(float(Hf.min()),1),round(float(Hf.max()),1),'grid',Hf.shape,'ground px',int(ok.sum()))
