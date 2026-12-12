import json,sys,re,time
from sub import api
titles=json.load(open(sys.argv[1]));out=[]
for i in range(0,len(titles),20):
    d=api(action='query',titles='|'.join(titles[i:i+20]),prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth=1280,iiextmetadatafilter='DateTimeOriginal|DateTime|Artist|LicenseShortName')
    for p in d.get('query',{}).get('pages',[]):
        ii=(p.get('imageinfo') or [{}])[0];m=ii.get('extmetadata',{})
        dt=(m.get('DateTimeOriginal',{}).get('value') or m.get('DateTime',{}).get('value') or '');y=re.search(r'(20\d\d)',dt)
        out.append({'t':p['title'],'y':int(y.group(1)) if y else 0,'w':ii.get('width'),'h':ii.get('height'),'th':ii.get('thumburl'),'url':ii.get('descriptionurl'),'a':re.sub('<[^>]+>','',m.get('Artist',{}).get('value',''))[:60].strip(),'l':m.get('LicenseShortName',{}).get('value','')})
    time.sleep(5)
json.dump({'mix':out},open(sys.argv[2],'w'),ensure_ascii=False)
for i,f in enumerate(out):print(i,f['t'][5:70],f['y'],f['a'][:30],f['l'])
