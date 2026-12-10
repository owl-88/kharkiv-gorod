# Сборка одного файла для GitHub Pages: src/index.html + src/city.json -> index.html
s=open('src/index.html',encoding='utf-8').read()
d=open('src/city.json',encoding='utf-8').read().replace('</','<\\/')
open('index.html','w',encoding='utf-8').write(s.replace('<script src="https://cdnjs','<script type="application/json" id="cityData">'+d+'</script>\n<script src="https://cdnjs',1))
