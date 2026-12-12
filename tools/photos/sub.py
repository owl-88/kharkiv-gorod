import json,sys,time,urllib.parse,subprocess,re
UA="KharkivCityGame/0.1 (https://claude.ai; game-dev; contact via github owl-88)"
def api(**kw):
    kw.update(format='json',formatversion=2)
    url='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(kw)
    for i in range(12):
        r=subprocess.run(['curl','-s','-D','/tmp/h.txt','-A',UA,url],capture_output=True,text=True).stdout
        try: return json.loads(r)
        except:
            h=open('/tmp/h.txt').read();m=re.search(r'retry-after: (\d+)',h,re.I);w=int(m.group(1))+3 if m else 20
            print('ждём',w,file=sys.stderr,flush=True);time.sleep(w)
    return {}
def subcats(cat):
    out=[];cont={}
    while True:
        d=api(action='query',list='categorymembers',cmtitle=cat,cmtype='subcat',cmlimit=500,**cont)
        out+=[m['title'] for m in d.get('query',{}).get('categorymembers',[])]
        if 'continue' in d: cont={'cmcontinue':d['continue']['cmcontinue']}
        else: return out
if __name__=='__main__':
    print(json.dumps(subcats(sys.argv[1]),ensure_ascii=False))
