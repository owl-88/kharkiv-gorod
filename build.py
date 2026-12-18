# Сборка для GitHub Pages: src/index.tpl.html + src/js/*.js (модулі) -> index.html, src/city.json -> city.json (окремий файл)
# Карта більше не вбудовується в index.html: телефон качає її паралельно з кодом (preload), а після правок коду
# браузер бере карту з кешу, якщо вона не змінилася. Рельєф (hgt.d) пишемо різницями сусідніх значень (hgt.dd) —
# ті самі цілі числа, але файл удвічі менший; гра відновлює hgt.d при завантаженні (loadCity).
import subprocess,sys,json,time,hashlib
subprocess.run([sys.executable,'tools/modules.py','join','src','/tmp/_joined.html'],check=True)
s=open('/tmp/_joined.html',encoding='utf-8').read()
c=json.load(open('src/city.json',encoding='utf-8'))
h=c.get('hgt')
if h and 'd' in h:
    d=h.pop('d');h['dd']=[d[0]]+[d[i]-d[i-1] for i in range(1,len(d))] if d else []
cb=json.dumps(c,ensure_ascii=False,separators=(',',':')).encode('utf-8')
open('city.json','wb').write(cb)
CV=hashlib.sha1(cb).hexdigest()[:10]
V=time.strftime('%Y%m%d%H%M%S')
# версія збірки: гра порівнює себе з version.json і пропонує «Обновить» (Safari довго тримає стару вкладку)
s=s.replace('<head>','<head><script>window.__BUILD="'+V+'";window.__CITY="city.json?v='+CV+'";window.__CITYN='+str(len(cb))+'</script>'
 +'<link rel="preload" href="city.json?v='+CV+'" as="fetch" crossorigin="anonymous">',1)
json.dump({'v':V},open('version.json','w'))
open('index.html','w',encoding='utf-8').write(s)
