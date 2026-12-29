# Горби, ями й хибні ухили рельєфу (owl 29.12, Жон Мироносиць: «Так там уклона и нету»; «Это поможет избежать нам горбов и всего в этом роде по всей карте?»).
# Причина: рельєф — супутникова модель поверхні Copernicus (30 м), у якій під вузькими вулицями між домами й поруч зі сквером земля вища, ніж є; mkdtm2 знімає
# це лише частково. Перевірено: дерева скверів самі по собі майже ні до чого (на Жон Мироносиць 0,7 м). Тому виправляємо по самих вулицях і доріжках:
#  1) знаходимо справжні спуски (назва «узвіз»/«в'їзд» або вулиця сходить у долину річки) — їх і 30 м довкола не чіпаємо;
#  2) решта вулиць: ухил на 30 м ≤ 7 %, і жодного горба чи ями > 1 м відносно середнього ±30 м уздовж дороги (дифузія рельєфу довкола місця);
#  3) дочищення горбів, що лишились. Автотест relief_humps (горби) і spusk_drop (перепад спусків) — tools/test/predeploy.page.js.
# python3 tools/relief_fix.py city.json   (після mkdtm2.py, flatpad.py, lake.py; запуск удруге нічого суттєво не змінює)
import sys,json,math,re,numpy as np
P=sys.argv[1];CAP=.07;W=30.0
D=json.load(open(P));h=D['hgt'];nx,nz,st,x0,z0=h['nx'],h['nz'],h['st'],h['x0'],h['z0']
key='d' if 'd' in h else 'dd'
q=np.array(h[key],dtype=np.int64);q=q if key=='d' else np.cumsum(q);Hm=(q.reshape(nz,nx)/10.0).astype(np.float64)
# справжні спуски: у назві «узвіз»/«в'їзд» або вулиця сходить у долину Лопані й Харкова (низ ≤ −8 м, перепад ≥ 8 м) — owl 29.12: «Нужно же что бы не порезало реальные спуски»
def _H0(x,z):
  fx=(x-x0)/st;fz=(z-z0)/st;i=min(max(int(fx),0),nx-2);j=min(max(int(fz),0),nz-2);u=fx-i;v=fz-j
  return Hm[j,i]*(1-u)*(1-v)+Hm[j,i+1]*u*(1-v)+Hm[j+1,i]*(1-u)*v+Hm[j+1,i+1]*u*v
from collections import defaultdict
_by=defaultdict(list)
for r in D['roads']:
  if r.get('n'):_by[r['n']]+=r['p']
SPUSK=set()
for n,ps in _by.items():
  hs=[_H0(*q) for q in ps]
  if re.search("узвіз|в.їзд",n) or (min(hs)<=-8 and max(hs)-min(hs)>=8):SPUSK.add(n)
print('спусків',len(SPUSK),'перепад до:',{n:round(max(_H0(*q) for q in _by[n])-min(_H0(*q) for q in _by[n]),1) for n in sorted(SPUSK)})
steep=lambda n:bool(n) and n in SPUSK
def samples(p):
  S=[];acc=0
  for i in range(1,len(p)):
    A,B=p[i-1],p[i];L=math.hypot(B[0]-A[0],B[1]-A[1]);n=max(1,int(L/5))
    for k in range(n):S.append((A[0]+(B[0]-A[0])*k/n,A[1]+(B[1]-A[1])*k/n,acc+L*k/n))
    acc+=L
  S.append((p[-1][0],p[-1][1],acc));return S
ROADS=[(r.get('n'),samples(r['p'])) for r in D['roads'] if len(r['p'])>1 and not steep(r.get('n'))]
# клітинки узвозів (і 25 м довкола) — незмінні
lock=np.zeros((nz,nx),bool)
for r in D['roads']:
  if not steep(r.get('n')):continue
  for x,z,_ in samples(r['p']):
    i,j=int(round((z-z0)/st)),int(round((x-x0)/st));lock[max(0,i-6):i+7,max(0,j-6):j+7]=True
def Hb(A,x,z):
  fx=(x-x0)/st;fz=(z-z0)/st;i=min(max(int(fx),0),nx-2);j=min(max(int(fz),0),nz-2);u=fx-i;v=fz-j
  return A[j,i]*(1-u)*(1-v)+A[j,i+1]*u*(1-v)+A[j+1,i]*(1-u)*v+A[j+1,i+1]*u*v
def bad(A):
  out=[]
  for n,S in ROADS:
    k=0
    for i in range(len(S)):
      while k<len(S) and S[k][2]-S[i][2]<W:k+=1
      if k>=len(S):break
      g=abs(Hb(A,S[k][0],S[k][1])-Hb(A,S[i][0],S[i][1]))/(S[k][2]-S[i][2])
      if g>CAP:out.append((g,n,S[i][0],S[i][1],S[k][0],S[k][1]))
  return out
ROADS2=[(r.get('n'),samples(r['p'])) for r in D['roads']+D['paths'] if len(r['p'])>1 and not steep(r.get('n'))]
def humps(A,T=1.0,R=30):
  out=[]
  for n,S in ROADS2:
    acc=S[-1][2]
    if acc<2*R+10:continue
    d=np.array([s[2] for s in S]);hs=np.array([Hb(A,x,z) for x,z,_ in S])
    for i in range(len(S)):
      if d[i]<R or d[i]>acc-R:continue
      dev=hs[i]-(np.interp(d[i]-R,d,hs)+np.interp(d[i]+R,d,hs))/2
      if abs(dev)>T:out.append((abs(dev),n,S[i][0],S[i][1],S[i][0],S[i][1]))
  return out
_bad=bad
def bad(A):return _bad(A)+humps(A)
def blur(A):
  B=A.copy();B[1:-1,1:-1]=(A[1:-1,1:-1]*4+A[:-2,1:-1]+A[2:,1:-1]+A[1:-1,:-2]+A[1:-1,2:])/8;return B
H0=Hm.copy();b0=bad(Hm);print('було вікон >',CAP,':',len(b0),'вулиць',len({b[1] for b in b0}))
for it in range(400):
  b=bad(Hm)
  if not b:break
  M=np.zeros((nz,nx),np.float64)
  for g,n,xa,za,xb,zb in b:
    for t in np.linspace(0,1,8):
      x,z=xa+(xb-xa)*t,za+(zb-za)*t;i,j=int(round((z-z0)/st)),int(round((x-x0)/st));M[max(0,i-6):i+7,max(0,j-6):j+7]=1
  M[lock]=0
  for _ in range(3):M=blur(M)
  Hs=Hm
  for _ in range(6):Hs=blur(Hs)
  Hm=Hm*(1-M)+Hs*M
  if it%20==0:print('ітерація',it,'вікон',len(b))
b1=bad(Hm);dH=Hm-H0
print('стало вікон >',CAP,':',len(b1),'вулиць',len({x[1] for x in b1}),'зміна рельєфу: max',round(float(np.abs(dH).max()),2),'м, клітинок >0,5 м',int((np.abs(dH)>.5).sum()))
for x in sorted(b1,reverse=True)[:10]:print(' лишилось',round(x[0]*100,1),'%',x[1],round(x[2]),round(x[3]))
# просадки (owl 29.12 про ріг Жон Мироносиць і Сумської: «Ну там не такой сильный перепад»). Супутникова модель місцями дає під вулицею яму на 3–8 м
# завдовжки в сотні метрів (Сумська біля саду Шевченка: −6 м), її не видно як горб на ±30 м. Точка вулиці (не спуску) нижча за пряму між найвищими
# точками тієї ж вулиці зліва й справа в межах ±250 м більш ніж на 2 м — піднімаємо рельєф довкола вулиці до цієї прямої (лише вгору, спуски не чіпаємо)
from collections import defaultdict
SAG_R,SAG_T=250.0,2.0
_g=np.arange(-4,5);SGK=np.exp(-np.maximum(0,np.maximum(*np.meshgrid(np.abs(_g),np.abs(_g)))-1)**2/4.5)
def _chains(segs):
  segs=[list(s) for s in segs];out=[]
  while segs:
    c=segs.pop();ch=True
    while ch:
      ch=False
      for s2 in segs:
        if s2[0]==c[-1]:c+=s2[1:];segs.remove(s2);ch=True;break
        if s2[-1]==c[0]:c=s2[:-1]+c;segs.remove(s2);ch=True;break
        if s2[-1]==c[-1]:c+=s2[::-1][1:];segs.remove(s2);ch=True;break
        if s2[0]==c[0]:c=s2[::-1][:-1]+c;segs.remove(s2);ch=True;break
    out.append(c)
  return out
_byn=defaultdict(list)
for r in D['roads']:
  n=r.get('n')
  if n and len(r['p'])>1 and not steep(n):_byn[n].append([tuple(q) for q in r['p']])
SAGCH=[(n,samples(c)) for n,segs in _byn.items() for c in _chains(segs)]
def sags(A,T=SAG_T):
  out=[]
  for n,S in SAGCH:
    d=np.array([q[2] for q in S])
    if d[-1]<150:continue
    hs=np.array([Hb(A,x,z) for x,z,_ in S])
    if hs.max()<=-8 or (hs.min()<=-8 and hs.max()-hs.min()>=8):continue
    for i in range(len(S)):
      L=(d>=d[i]-SAG_R)&(d<d[i]-20);Rr=(d<=d[i]+SAG_R)&(d>d[i]+20)
      if not L.any() or not Rr.any():continue
      li=np.where(L)[0][np.argmax(hs[L])];ri=np.where(Rr)[0][np.argmax(hs[Rr])]
      line=hs[li]+(hs[ri]-hs[li])*(d[i]-d[li])/(d[ri]-d[li])
      if line-hs[i]>T:out.append((n,S[i][0],S[i][1],line-hs[i]))
  return out
s0=sags(Hm);print('просадок (точок вулиць) було',len(s0),'вулиць',len({q[0] for q in s0}),'найглибша',round(max([q[3] for q in s0] or [0]),1),'м')
# ціль — один раз, з поточного профілю: точка не нижча за пряму між найвищими сусідами ±250 м (мінус 0,5 м запасу); далі лише доводимо рельєф до цілі
# два кола «просадки → дочищення»: дочищення горбів може знову трохи просісти вулицю, друге коло це добирає
RAMPT=defaultdict(float)
for rnd in range(1):
  # кілька проходів: до тієї самої цілі (сусідні підняття перекриваються не повністю); точку, яку не можна підняти (біля низу спуску), відкидаємо
  for sp in range(8):
    # ціль — один раз, з профілю до підняття (інакше кожен прохід міряє від уже піднятих сусідів і рельєф повзе вгору); далі лише доводимо до цілі
    if sp==0 or sp%2==1:
      TG=[] if sp==0 else TG
      for n,S in SAGCH:
        d=np.array([q[2] for q in S])
        if d[-1]<150:continue
        hs=np.array([Hb(Hm,x,z) for x,z,_ in S]);tg=hs.copy()
        if hs.max()<=-8 or (hs.min()<=-8 and hs.max()-hs.min()>=8):continue  # вулиця на дні долини річки чи сходить у неї — не чіпаємо
        for i in range(len(S)):
          L=(d>=d[i]-SAG_R)&(d<d[i]-20);Rr=(d<=d[i]+SAG_R)&(d>d[i]+20)
          if not L.any() or not Rr.any():continue
          li=np.where(L)[0][np.argmax(hs[L])];ri=np.where(Rr)[0][np.argmax(hs[Rr])]
          line=hs[li]+(hs[ri]-hs[li])*(d[i]-d[li])/(d[ri]-d[li])
          if sp==0 and line-hs[i]>SAG_T*.5:tg[i]=line-.5
          elif sp>0 and line-hs[i]>SAG_T*.8:tg[i]=line-SAG_T*.6  # нові ямки, що з'явились поруч піднятих ділянок, — лише до 1,2 м
        for i in range(len(S)):
          if tg[i]>hs[i]+.05:TG.append((S[i][0],S[i][1],tg[i]))
    print('точок вулиць до підняття',len(TG))
    # один прохід без накопичення: клітинка піднімається на найбільше з потрібних підняттів сусідніх точок (у межах 1 клітинки — повністю, далі спадає за 15 м)
    upU=np.zeros((nz,nx))
    # клітинка піднімається на найбільше з потрібних підняттів сусідніх точок вулиці (у межах 1 клітинки — повністю, далі спадає за 15 м)
    for x,z,t in TG:
      dd=t-Hb(Hm,x,z)
      if dd<=.05:continue
      i0,j0=int(round((z-z0)/st)),int(round((x-x0)/st));ia,ib,ja,jb=max(0,i0-4),min(nz,i0+5),max(0,j0-4),min(nx,j0+5)
      np.maximum(upU[ia:ib,ja:jb],dd*SGK[ia-i0+4:ib-i0+4,ja-j0+4:jb-j0+4],out=upU[ia:ib,ja:jb])
    # спуск, що починається з просілої вулиці (Римарська від Сумської), іде вгору разом із нею: на верхньому кінці — те саме підняття, униз рівно спадає до 0,
    # тож низ спуску не рухається, а сам спуск лишається рівним схилом (перепад зростає на підняття вулиці вгорі)
    ramp=np.zeros((nz,nx));rf=np.zeros((nz,nx));best=np.full((nz,nx),1e9);RAMPS={}
    _bys=defaultdict(list)
    for r in D['roads']:
      if steep(r.get('n')) and len(r['p'])>1:_bys[r['n']].append([tuple(q) for q in r['p']])
    for n,segs in _bys.items():
      for c in _chains(segs):
        S=samples(c);L=S[-1][2]
        if L<1:continue
        def _e(x,z):
          i,j=int(round((z-z0)/st)),int(round((x-x0)/st));return float(upU[max(0,i-1):i+2,max(0,j-1):j+2].max())
        rA,rB=_e(S[0][0],S[0][1]),_e(S[-1][0],S[-1][1])
        # лише верхній кінець: низ спуску (долина) не рухається ніколи — owl: «Нужно же что бы не порезало реальные спуски»
        if _H0(S[0][0],S[0][1])<_H0(S[-1][0],S[-1][1]):rA=0.
        else:rB=0.
        # верх спуску в самій долині (Бурсацький узвіз від Римарської, верх −8 м) — спуск зовсім не рухаємо
        TOPLOW=max(_H0(S[0][0],S[0][1]),_H0(S[-1][0],S[-1][1]))<=0
        if TOPLOW:rA=rB=0.
        if rA>.05 or rB>.05:RAMPS[n]=round(max(rA,rB),1)
        for x,z,sd in S:
          v=rA+(rB-rA)*sd/L;fr=0. if TOPLOW else ((1-sd/L) if rB==0. else sd/L);i0,j0=int(round((z-z0)/st)),int(round((x-x0)/st))
          for di in range(-6,7):
            for dj in range(-6,7):
              i2,j2=i0+di,j0+dj;r2=di*di+dj*dj
              if 0<=i2<nz and 0<=j2<nx and r2<best[i2,j2]:best[i2,j2]=r2;ramp[i2,j2]=v;rf[i2,j2]=fr
    print('спуски, що підняті разом із вулицею вгорі (м):',RAMPS)
    # на самому спуску (±15 м) — рампа, а вулиця на верхніх 30 % спуску піднімається як треба їй, на нижніх 30 % — лише рампа, між ними плавно; далі до краю захищеної смуги (30 м) плавно переходить у підняття ділянки, щоб не було уступу
    wb=np.clip((np.sqrt(best)-3)/3,0,1);up=np.where(lock,ramp+(np.maximum(upU*np.maximum(wb,np.clip((rf-.3)/.4,0,1)),ramp)-ramp),upU)
    # без уступів: підняття клітинки не більше ніж на 0,6 м (12 %) вище за сусідню — інакше біля незрушного низу спуску виходить стінка (філармонія, Римарська, 21)
    for _k in range(40):
      _o=up.copy();_P=np.pad(up,1,mode='edge')
      for di,dj,g in ((0,1,.6),(0,-1,.6),(1,0,.6),(-1,0,.6),(1,1,.85),(1,-1,.85),(-1,1,.85),(-1,-1,.85)):np.minimum(up,_P[1+di:1+di+nz,1+dj:1+dj+nx]+g,out=up)
      if np.abs(up-_o).max()<.01:break
    _b4=[Hb(Hm,x,z) for x,z,t in TG]
    Hm+=up;print('просадки: підняття до',round(float(up.max()),2),'м')
    TG=[(x,z,t) for (x,z,t),h0 in zip(TG,_b4) if Hb(Hm,x,z)-h0>.3*(t-h0) or t-h0<=.05]

    for k,v in RAMPS.items():RAMPT[k]+=v
    if not TG:break
  print('спуски, підняті разом із вулицею вгорі, разом (м):',{k:round(v,1) for k,v in RAMPT.items()})
  s1=sags(Hm);print('просадок стало',len(s1))
  # дочищення: де горб чи яма лишились (дифузія з обмеженням ухилу не сходиться в кількох місцях) — пряма поправка −0,7·відхилення гаусом σ 10 м
  def _find(A,T=.9):
    out=[]
    for n,S in ROADS2:
      acc=S[-1][2]
      if acc<70:continue
      d=np.array([s[2] for s in S]);hs=np.array([Hb(A,x,z) for x,z,_ in S])
      if hs.min()<=-8 and hs.max()-hs.min()>=8:continue
      for i in range(len(S)):
        if d[i]<30 or d[i]>acc-30:continue
        ii,jj=int(round((S[i][1]-z0)/st)),int(round((S[i][0]-x0)/st))
        if lock[min(max(ii,0),nz-1),min(max(jj,0),nx-1)]:continue
        dev=hs[i]-(np.interp(d[i]-30,d,hs)+np.interp(d[i]+30,d,hs))/2
        if abs(dev)>T:out.append((ii,jj,dev))
    return out
  for it in range(30):
    f=_find(np.round(Hm*10)/10);n1=sum(abs(x[2])>1 for x in f);print('дочищення',it,'горбів > 1 м',n1)
    if not n1:break
    cs=np.zeros((nz,nx));ws=np.zeros((nz,nx))
    for ii,jj,dev in f:
      for di in range(-6,7):
        for dj in range(-6,7):
          w=math.exp(-(di*di+dj*dj)/8.0);i2,j2=ii+di,jj+dj
          if 0<=i2<nz and 0<=j2<nx:cs[i2,j2]+=w*(-dev*.5);ws[i2,j2]+=w
    corr=np.where(ws>0,cs/np.maximum(ws,1e-9)*np.minimum(1,ws),0);corr[lock]=0;Hm+=corr
dH=Hm-H0;print('разом зміна рельєфу: max',round(float(np.abs(dH).max()),2),'м, клітинок >0,5 м',int((np.abs(dH)>.5).sum()))
qq=np.round(Hm*10).astype(np.int64).ravel()
if key=='d':h['d']=[int(v) for v in qq]
else:h['dd']=[int(qq[0])]+[int(v) for v in np.diff(qq)]
json.dump(D,open(P,'w'),ensure_ascii=False,separators=(',',':'))
