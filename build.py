# Сборка одного файла для GitHub Pages: src/index.tpl.html + src/js/*.js (модулі) + src/city.json -> index.html
import subprocess,sys
subprocess.run([sys.executable,'tools/modules.py','join','src','/tmp/_joined.html'],check=True)
s=open('/tmp/_joined.html',encoding='utf-8').read()
d=open('src/city.json',encoding='utf-8').read().replace('</','<\\/')
open('index.html','w',encoding='utf-8').write(s.replace('<script src="https://cdnjs','<script type="application/json" id="cityData">'+d+'</script>\n<script src="https://cdnjs',1))
