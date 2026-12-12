# Вирівнює рельєф (DTM) під ТРЦ «Нікольський» до рівня входу: будівля стоїть на схилі, усередині підлоги горизонтальні.
import json,sys
p=sys.argv[1];d=json.load(open(p));h=d['hgt'];b=[b for b in d['b'] if b.get('n')=='ТРЦ «Нікольський»'][0]['p']
def pip(x,z,P):
    c=False;j=len(P)-1
    for i in range(len(P)):
        if (P[i][1]>z)!=(P[j][1]>z) and x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0]:c=not c
        j=i
    return c
def H(x,z):
    fx=(x-h['x0'])/h['st'];fz=(z-h['z0'])/h['st'];i=int(fx);j=int(fz);u=fx-i;v=fz-j;n=h['nx'];a=h['d']
    return (a[j*n+i]*(1-u)*(1-v)+a[j*n+i+1]*u*(1-v)+a[(j+1)*n+i]*(1-u)*v+a[(j+1)*n+i+1]*u*v)
yG=round(H(363.4,1357.0));cnt=0
for j in range(h['nz']):
    for i in range(h['nx']):
        x=h['x0']+i*h['st'];z=h['z0']+j*h['st']
        if 340<x<540 and 1250<z<1380 and pip(x,z,b):h['d'][j*h['nx']+i]=yG;cnt+=1
json.dump(d,open(p,'w'),ensure_ascii=False,separators=(',',':'))
print('yG(dm)',yG,'nodes',cnt)
