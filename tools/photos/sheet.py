import json,sys,os,subprocess,cv2,numpy as np,hashlib,time
UA="KharkivCityGame/0.1 (https://claude.ai; game-dev; contact via github owl-88)"
fs=json.load(open('sum_files.json'))[sys.argv[1]] if len(sys.argv)<3 else json.load(open(sys.argv[2]))[sys.argv[1]]
tiles=[]
S0=int(os.environ.get("S","0"))
for k,f in list(enumerate(fs))[S0:S0+int(os.environ.get("N","24"))]:
    u=f['th'].split('?')[0].replace('/1280px-','/330px-');fn='th/'+hashlib.md5(u.encode()).hexdigest()[:10]+'.jpg'
    if not os.path.exists(fn):
        subprocess.run(['curl','-s','-A',UA,'-o',fn,u]);time.sleep(1.5)
    im=cv2.imread(fn)
    if im is None: continue
    im=cv2.resize(im,(330,int(im.shape[0]*330/im.shape[1])))[:250];t=np.full((270,330,3),255,np.uint8);t[:im.shape[0]]=im
    cv2.putText(t,f"{k} {f['y']} {f['w']}x{f['h']}",(4,265),0,.45,(0,0,200),1);tiles.append(t)
while len(tiles)%4:tiles.append(np.full((270,330,3),255,np.uint8))
rows=[np.hstack(tiles[i:i+4]) for i in range(0,len(tiles),4)]
cv2.imwrite('sheet.jpg',np.vstack(rows));print(len(fs),'файлов')
