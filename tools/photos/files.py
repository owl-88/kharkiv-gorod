import json,sys,time,re
from sub import api
pairs=json.load(open(sys.argv[1]));out={}
for ad,cat in pairs:
    d=api(action='query',generator='categorymembers',gcmtitle=cat,gcmtype='file',gcmlimit=100,prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth=1280,iiextmetadatafilter='DateTimeOriginal|DateTime|Artist|LicenseShortName|ImageDescription')
    fs=[]
    for p in d.get('query',{}).get('pages',[]):
        ii=(p.get('imageinfo') or [{}])[0];m=ii.get('extmetadata',{})
        dt=(m.get('DateTimeOriginal',{}).get('value') or m.get('DateTime',{}).get('value') or '');y=re.search(r'(20\d\d)',dt)
        if not y or int(y.group(1))<int(__import__('os').environ.get('Y0','2018')): continue
        fs.append({'t':p['title'],'y':int(y.group(1)),'w':ii.get('width'),'h':ii.get('height'),'th':ii.get('thumburl'),'url':ii.get('descriptionurl'),'a':re.sub('<[^>]+>','',m.get('Artist',{}).get('value',''))[:60].strip(),'l':m.get('LicenseShortName',{}).get('value','')})
    out[ad]=fs;print(ad,len(fs),flush=True);json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False);time.sleep(6)
