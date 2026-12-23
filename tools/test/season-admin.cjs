/* Сезон перемикає лише адмін (owl 23.12: «Спрячь управление сезонами в админку»).
   Без браузера: справжній SEASON_PICK з 00-core, рядок «Сезон» немає в налаштуваннях гравця (07), є в адмін-меню (09). */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..','..','src','js');
const core=fs.readFileSync(path.join(R,'00-core.js'),'utf8'),set=fs.readFileSync(path.join(R,'07-people-vehicles.js'),'utf8'),adm=fs.readFileSync(path.join(R,'09-loop.js'),'utf8');
const src=core.match(/const SEASON_PICK=\(\(\)=>\{[\s\S]*?\}\)\(\);/)[0];
const pick=(search,store)=>new Function('location','localStorage',src+';return SEASON_PICK')({search},{getItem:k=>store[k]??null});
const bad=[];
for(const[q,s,e,n]of[['',{},'auto','новий гравець'],['',{'kh-season':'summer'},'auto','старий вибір без героя'],['',{'kh-season':'winter','kharkiv-hero':'{"name":"Петя"}'},'auto','звичайний гравець зі старим вибором'],['',{'kh-season':'summer','kharkiv-hero':'{"name":" Бог "}'},'summer','адмін'],['?season=winter',{},'winter','параметр для тестів']]){const r=pick(q,s);if(r!==e)bad.push(`${n}: ${r}, треба ${e}`)}
const sm=set.match(/function settingsMenu\(\)[\s\S]*?\n\/\*/);if(!sm)bad.push('settingsMenu не знайдено');else if(/kh-season|'Сезон: '/.test(sm[0]))bad.push('сезон усе ще в налаштуваннях гравця');
const at=adm.match(/function admTime\(\)[\s\S]*?\n(?=\S)/);if(!at||!/admSeason/.test(at[0]))bad.push('сезону немає в адмін-меню «Время и погода»');
if(!/function admSeason\(\)\{if\(!isAdmin\(\)\)return/.test(adm))bad.push('admSeason без перевірки адміна');
if(bad.length){console.log('season-admin: ПОМИЛКИ\n- '+bad.join('\n- '));process.exit(1)}console.log('season-admin: OK (5 випадків + меню)');
