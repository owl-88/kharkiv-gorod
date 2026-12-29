# Силует «Держпрому» для екрана завантаження (owl 29.12): справжні обриси з city.json (частини будівлі з висотами OSM),
# вигляд з майдану Свободи вночі, сніг на кромках, кілька освітлених вікон, вогник на щоглі.
# Запуск: python3 tools/boot-svg.py > /tmp/derzh.svg  (результат вставлено в src/index.tpl.html між <!--DERZH--> … <!--/DERZH-->)
import json,math,random,sys
c=json.load(open('src/city.json',encoding='utf-8'))
B=[x for x in c['b'] if all(-330<q[0]<-20 and -560<q[1]<-150 for q in x['p']) and x.get('h',0)>6]
cx,cz,cy=160.0,-200.0,1.7;tx,tz=-150.0,-350.0
yaw=math.atan2(tx-cx,tz-cz);fw=(math.sin(yaw),math.cos(yaw));rt=(math.cos(yaw),-math.sin(yaw))
W,H=1600,900;f=W/2/math.tan(math.radians(55/2));HY=H*.72
def P(x,y,z):
    dx,dz=x-cx,z-cz;d=max(1,dx*fw[0]+dz*fw[1]);r=dx*rt[0]+dz*rt[1]
    return (W/2-r*f/d,HY-(y-cy)*f/d,d)
rnd=random.Random(1928)
items=[]
mast=max(B,key=lambda b:b['h'])
def lerp(a,b,t):return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
def hexc(t):return '#%02x%02x%02x'%t
for b in B:
    p=b['p'];h=b['h'];base=b.get('m',0) or 0
    n=len(p);area=sum(p[i][0]*p[(i+1)%n][1]-p[(i+1)%n][0]*p[i][1] for i in range(n))/2;sgn=1 if area>0 else -1
    for i in range(n):
        a=p[i];q=p[(i+1)%n];ux,uz=q[0]-a[0],q[1]-a[1];L=math.hypot(ux,uz)
        if L<.3:continue
        # зовнішня нормаль і чи стіна дивиться на камеру
        nx,nz=uz*sgn,-ux*sgn
        mx,mz=(a[0]+q[0])/2,(a[1]+q[1])/2;front=(nx*(cx-mx)+nz*(cz-mz))>0
        Q=[P(a[0],base,a[1]),P(q[0],base,q[1]),P(q[0],h,q[1]),P(a[0],h,a[1])]
        d=sum(v[2] for v in Q)/4
        if not 150<(Q[0][0]+Q[1][0])/2<1450:continue# дрібна прибудова далеко збоку — не Держпром у кадрі
        items.append((d,'w',[v[:2] for v in Q],front,b,(a,q,L,base,h)))
items.sort(key=lambda t:-t[0])
out=[];fmt=lambda pts:'M'+'L'.join('%d,%d'%(round(x),round(y)) for x,y in pts)+'Z'
def add(fill,pts,op=None):
    n=len(pts);ar=abs(sum(pts[i][0]*pts[(i+1)%n][1]-pts[(i+1)%n][0]*pts[i][1] for i in range(n)))/2
    if ar<2:return# нульові й крихітні грані — лише зайві байти
    k=(fill,op)
    if out and out[-1][0]==k:out[-1][1].append(fmt(pts))
    else:out.append((k,[fmt(pts)]))
xs=[];ys=[]
for d,kind,pts,front,b,geo in items:
    t=round(min(1,max(0,(d-120)/260))*3)/3
    col=lerp((26,36,56),(40,54,80),t) if front else lerp((14,21,35),(24,33,51),t)
    if b is mast:col=(22,28,42)
    add(hexc(col),pts)
    xs+= [x for x,_ in pts];ys+=[y for _,y in pts]
    if kind!='w' or not front or b is mast:continue
    a,q,L,base,h=geo
    # сніг на кромці даху
    S=[P(a[0],h-.45,a[1]),P(q[0],h-.45,q[1]),P(q[0],h,q[1]),P(a[0],h,a[1])]
    if L>2.5:add('#cfdbe8',[v[:2] for v in S],'.8')
    # вікна: поверх 3,4 м, крок 2,4 м
    ux,uz=(q[0]-a[0])/L,(q[1]-a[1])/L
    y=base+1.8
    while y+1.6<h-1:
        s=1.0
        while s+1.3<L-.6:
            if rnd.random()<.11:
                c0=rnd.choice(['#ffd27a','#ffc45e','#ffe4a6','#ffd27a','#bcd2f5'])
                cs=[(a[0]+ux*s,a[1]+uz*s,y),(a[0]+ux*(s+1.3),a[1]+uz*(s+1.3),y),(a[0]+ux*(s+1.3),a[1]+uz*(s+1.3),y+1.7),(a[0]+ux*s,a[1]+uz*s,y+1.7)]
                pp=[P(x,yy,z)[:2] for x,z,yy in cs]
                if abs(pp[1][0]-pp[0][0])>1.1:add(c0,pp,rnd.choice(['.6','.85']))
            s+=2.4
        y+=3.4
# вогник на щоглі
mx=sum(v[0] for v in mast['p'])/len(mast['p']);mz=sum(v[1] for v in mast['p'])/len(mast['p'])
top=P(mx,mast['h']+.5,mz)
hw=max(top[0]-min(xs),max(xs)-top[0])+10;x0,x1,y0,y1=top[0]-hw,top[0]+hw,top[1]-30,max(ys)
vb='%d %d %d %d'%(x0,y0,x1-x0,y1-y0)
# дальні будинки по обидва боки (за межами viewBox, svg має overflow:visible), щоб на широкому екрані горизонт не уривався
fr=random.Random(1975);far=[];x=x0-2200
while x<x1+2200:
    w=fr.randint(50,140);h=fr.randint(50,150)
    far.append('M%d,%dL%d,%dL%d,%dL%d,%dZ'%(x,y1,x+w,y1,x+w,y1-h,x,y1-h))
    x+=w+fr.randint(-10,25)
farsvg='<path fill="#141d30" d="%s"/>'%''.join(far)
svg='<svg id="bootDerzh" viewBox="%s" preserveAspectRatio="xMidYMax meet" aria-hidden="true">%s%s<circle class="bootLamp" cx="%.1f" cy="%.1f" r="3.2" fill="#ff3b30"/></svg>'%(vb,farsvg,''.join('<path fill="%s"%s d="%s"/>'%(k[0],' fill-opacity="%s"'%k[1] if k[1] else '',''.join(v)) for k,v in out),top[0],top[1])
sys.stdout.write(svg)
sys.stderr.write('mast x %.1f of %d..%d; size %d bytes; parts %d\n'%(top[0],x0,x1,len(svg),len(B)))
