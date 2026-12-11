# DSM (Copernicus) -> «голая земля» для игры: маскируем дома и лесные массивы из OSM, заполняем дырки, сглаживаем; пишем в city.json как hgt
import sys,json,math,numpy as np,cv2
sys.path.insert(0,'/home/claude/dem');from elev import elev
CJ=sys.argv[1];D=json.load(open(CJ));LAT0,LON0=D['lat0'],D['lon0']
R=6371000;KX=R*math.cos(math.radians(LAT0))*math.pi/180;KZ=R*math.pi/180
st=5;x0,x1=D['bx'][0]-20,D['bx'][1]+20;z0,z1=D['bz'][0]-20,D['bz'][1]+20
xs=np.arange(x0,x1+1,st);zs=np.arange(z0,z1+1,st)
G=np.array([[elev(LAT0-z/KZ,LON0+x/KX) for x in xs] for z in zs],np.float32)
P=lambda p:np.array([[(q[0]-x0)/st,(q[1]-z0)/st] for q in p],np.int32)
mask=np.zeros(G.shape,np.uint8)
for b in D['b']:cv2.fillPoly(mask,[P(b['p'])],255)
for a in D['areas']:
  if a['t'] in('wood','park'):pass
mask=cv2.dilate(mask,np.ones((5,5),np.uint8))   # +10 м вокруг домов
# в DSM деревья сада/парков тоже поднимают поверхность — оценим землю нижней огибающей
lowenv=cv2.erode(G,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
lowenv=cv2.dilate(lowenv,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))  # opening ~45 м
H=np.where(mask>0,np.nan,np.minimum(G,lowenv+1.5)).astype(np.float32)
# заполнение дыр: итеративное размытие с нормировкой
valid=(~np.isnan(H)).astype(np.float32);Hf=np.nan_to_num(H)
for s in (3,6,12,24):
  num=cv2.GaussianBlur(Hf*valid,(0,0),s);den=cv2.GaussianBlur(valid,(0,0),s)
  fill=num/np.maximum(den,1e-6);Hf=np.where(valid>0,Hf,np.where(den>1e-3,fill,Hf));valid=np.maximum(valid,(den>1e-3).astype(np.float32))
Hf=cv2.GaussianBlur(Hf,(0,0),7.0)  # σ≈35 м: убирает бугры от вычищенных крыш и деревьев, сохраняет уклоны улиц
base=float(round(np.median(Hf),1))
q=np.round((Hf-base)*10).astype(int)   # дециметры относительно base
D['hgt']={'x0':int(x0),'z0':int(z0),'st':st,'nx':len(xs),'nz':len(zs),'base':base,'d':q.flatten().tolist()}
json.dump(D,open(CJ,'w'),ensure_ascii=False,separators=(',',':'))
np.save('/home/claude/dem/dtm5.npy',Hf)
print('base',base,'range',round(float(Hf.min()),1),round(float(Hf.max()),1),'grid',Hf.shape)
