#!/usr/bin/env python3
"""Модулі коду. Робочий файл гри (index.html з мітками /*@@MOD:імʼя@@*/) ⇄ src/index.tpl.html + src/js/*.js.
  python3 modules.py split  <index.html> <src>   — розкласти на модулі (так робить ship.sh)
  python3 modules.py join   <src> <index.html>   — зібрати назад (байт у байт)"""
import sys,os,re,glob
cmd,a,b=sys.argv[1:4]
if cmd=='split':
    s=open(a,encoding='utf-8').read();parts=re.split(r'(/\*@@MOD:[\w-]+@@\*/)',s)
    head=parts[0];mods=[];i=1
    while i<len(parts):
        name=re.match(r'/\*@@MOD:([\w-]+)@@\*/',parts[i]).group(1);body=parts[i+1];mods.append((name,body));i+=2
    last=mods[-1][1];k=last.find('</script>');tail=last[k:];mods[-1]=(mods[-1][0],last[:k])
    os.makedirs(b+'/js',exist_ok=True)
    for f in glob.glob(b+'/js/*.js'):os.remove(f)
    for n,body in mods:open(f'{b}/js/{n}.js','w',encoding='utf-8').write(body)
    open(b+'/index.tpl.html','w',encoding='utf-8').write(head+'/*@@JS@@*/'+tail)
    print(len(mods),'модулів')
elif cmd=='join':
    t=open(a+'/index.tpl.html',encoding='utf-8').read();js=''
    for f in sorted(glob.glob(a+'/js/*.js')):n=os.path.basename(f)[:-3];js+='/*@@MOD:'+n+'@@*/'+open(f,encoding='utf-8').read()
    open(b,'w',encoding='utf-8').write(t.replace('/*@@JS@@*/',js,1));print('зібрано',b)
