#!/usr/bin/env python3
"""Деталі з Quaternius «Downtown City MegaKit» (Standard, CC0) → src/js/03k-kit.js.
Джерело FBX: копія набору на GitHub (JacobSalgado/Waste-Management, "Assets/Downtown City MegaKit[Standard]").
  node tools/kit/fbx2json.mjs "<теки FBX>" /tmp/parts.json Cornice_Trim_Center.fbx Brick_Window_Trim_Single.fbx DoorFrame_Wooden.fbx Metal_FullWindow.fbx
  python3 tools/kit/kit2js.py /tmp/parts.json src/js/03k-kit.js
Беремо лише форму (без текстур і кольорів набору): профіль карниза з модульйонами, клинчасту перемичку
вікна з замковим каменем, портал входу, рама вітрини. Колір дає гра (штукатурка будинку)."""
import json,sys
J=json.load(open(sys.argv[1]))
def tris(k,m):
    p=J[k][m]['p'];return [p[i:i+9] for i in range(0,len(p),9)]
r=lambda v:round(v,3)
# 1) карниз: профіль (y, виступ від стіни) з довгих смуг; модульйон — один кронштейн біля x=0,5
T=tris('Cornice_Trim_Center','MI_Trim')
E=[]
for t in T:
    if max(t[0::3])-min(t[0::3])<1.9:continue
    s=sorted(set((r(t[3*i+1]),r(max(0,t[3*i+2]))) for i in range(3)))
    if len(s)==2 and not(s[0][1]==0 and s[1][1]==0):E.append(tuple(s))
E=list(set(E))
# ланцюжок: від нижньої точки біля стіни
adj={}
for a,b in E:adj.setdefault(a,[]).append(b);adj.setdefault(b,[]).append(a)
start=min((p for p in adj if p[1]==0),key=lambda p:p[0]);prof=[start];prev=None;cur=start
while True:
    nx=[q for q in adj[cur] if q!=prev and q not in prof]
    if not nx:break
    prev,cur=cur,nx[0];prof.append(cur)
mod=[]
for t in T:
    xs=t[0::3]
    if min(xs)>=.41 and max(xs)<=.59:
        for i in range(3):mod+= [r(t[3*i]-.5),r(t[3*i+1]),r(max(0,t[3*i+2]))]
# 2) перемичка над вікном (клинчаста, з замковим каменем): y≥2,1; задня площина — на стіні
L=[t for t in tris('Brick_Window_Trim_Single','MI_Trim') if min(t[1::3])>=2.1]
z0=min(v for t in L for v in t[2::3]);y0=min(v for t in L for v in t[1::3])
lin=[]
for t in L:
    for i in range(3):lin+=[r(t[3*i]),r(t[3*i+1]-y0),r(t[3*i+2]-z0)]
# 3) портал входу: усе, що перед стіною після зсуву на 0,12 м (бічні вітражі й фрамуга стають видимими)
def door(m,sh=.12):
    o=[]
    for t in tris('DoorFrame_Wooden',m):
        if max(t[2::3])+sh<=.005:continue
        for i in range(3):o+=[r(t[3*i]),r(t[3*i+1]),r(t[3*i+2]+sh)]
    return o
dt,dg=door('MI_Trim'),door('MI_Glass')
# 4) вітрина: металева рама (без скла — скло намальоване у фасадній текстурі), лице рами виступає з площини стіни
vit=[]
for t in tris('Metal_FullWindow','MI_Trim_MetalConcrete'):
    if max(t[2::3])+.07<=.005:continue
    for i in range(3):vit+=[r(t[3*i]),r(t[3*i+1]),r(t[3*i+2]+.07)]
f=lambda a:','.join(('%g'%v) for v in a)
open(sys.argv[2],'w',encoding='utf-8').write(
"/* Деталі фасадів із набору Quaternius «Downtown City MegaKit» (CC0): лише форма, колір — від будинку. Згенеровано tools/kit/kit2js.py.\n"
" c — профіль карниза [y, виступ] (висота 1 м, масштабується), m — модульйон (трикутники x,y,виступ),\n"
" l — клинчаста перемичка вікна з замковим каменем, d/g — портал входу (рама / скло), v — рама вітрини. */\n"
"const KIT={c:[%s],m:[%s],l:[%s],d:[%s],g:[%s],v:[%s]};\n"%(f([v for p in prof for v in p]),f(mod),f(lin),f(dt),f(dg),f(vit)))
print('profile',len(prof),'mod',len(mod)//9,'lintel',len(lin)//9,'door',len(dt)//9,len(dg)//9,'vit',len(vit)//9)
print(prof)
