# Код игры для чтения по частям

`src/index.html` разрезан на части по ~30 КБ: убраны картинки base64 и встроенные модули (они лежат в `lib/`). Ссылки на сырой текст:

- https://raw.githubusercontent.com/owl-88/kharkiv-gorod/main/for-gemini/part01.js.txt
- https://raw.githubusercontent.com/owl-88/kharkiv-gorod/main/for-gemini/part02.js.txt
- https://raw.githubusercontent.com/owl-88/kharkiv-gorod/main/for-gemini/part03.js.txt
- https://raw.githubusercontent.com/owl-88/kharkiv-gorod/main/for-gemini/part04.js.txt
- https://raw.githubusercontent.com/owl-88/kharkiv-gorod/main/for-gemini/part05.js.txt
- https://raw.githubusercontent.com/owl-88/kharkiv-gorod/main/for-gemini/part06.js.txt
- https://raw.githubusercontent.com/owl-88/kharkiv-gorod/main/for-gemini/part07.js.txt
- https://raw.githubusercontent.com/owl-88/kharkiv-gorod/main/for-gemini/part08.js.txt

## Где важные функции

- `missionTick` — part07.js.txt
- `startMission` — part07.js.txt
- `aiCar` — part06.js.txt
- `nextSeg` — part05.js.txt
- `policeTick` — part07.js.txt
- `ensurePolice` — part07.js.txt
- `copSees` — part06.js.txt
- `addWanted` — part06.js.txt
- `kwInit` — part08.js.txt
- `kwTick` — part08.js.txt
- `kwXZ` — part08.js.txt
- `kwLL` — part08.js.txt
- `kwMergeExt` — part08.js.txt
- `kwLandmarkMenu` — part08.js.txt
- `kwQuestMenu` — part08.js.txt
- `interact` — part06.js.txt
- `save` — part06.js.txt
- `begin` — part08.js.txt
- `step` — part07.js.txt
- `build` — part02.js.txt

## Важно

- Координаты: `kwXZ(lat,lng)` → `{x,z}` (опора 50.0035 / 36.229, KX=111320·cos(lat0), KZ=110540 — как в tools/osm2json.py). Своя формула не нужна.
- `lib/kharkiv-world-ext.js` уже встроен; `kwMergeExt()` объединяет дубли с паком. Новые точки/задания не добавлять повторно.
- `|| true` в `aiCar` намеренный: машины выбирают поворот на каждой точке дороги (перекрёстки посреди OSM-линий).
- Репутацию менять через `KWst.reputation` (потом `kwSyncOut()`), не через `S.rep` напрямую.

## Все функции по частям

**part01.js.txt**: TH, THmax, THmin, baseH, canvasTex, extrude, facadeMat, floorTex, gospromMat, hexA, initH, kulFascia, kulWall, mesh, mulberry, photoMat, resize, sign
**part02.js.txt**: addPoly, blocked, build, buildTerrain, curb3D, drapeGeo, extrude0, fences, flat, housePhotoMat, houseWithPhoto, inArch, junctions, loadCity, pip, ribbon, segD
**part03.js.txt**: chunkInstanced, church, collectSmall, cullChunks, cullSmall, groundH, metroSquare, mirrorStream, odaCrown
**part04.js.txt**: arches, bareTree, benches, buildRoadPts, busStop, cylSeg, doorSpot, dryFountain, geoFrom, hipRoof, hotelKharkiv, inst, liftScene, offsetLine, opera, placeDoors, plantTrees, roadDist, scaleP, shevchenko, spruceGeo, statue, streetLife, twigCards
**part05.js.txt**: alertTick, animWalk, car, carGeo, clipY, decal, ensureAudio, extrudeR, extrudeSide, graph, hideParked, mergeG, mergeGroups, nextSeg, person, pgeo, placeOn, placeVenues, quadGeo, sirenOff, sirenOn, today
**part06.js.txt**: addWanted, aiCar, bagMenu, big, callTaxi, closeMenu, copPerson, copSees, gain, gameWeekday, interact, invAdd, loadSave, nearNode, nearRoadPt, nearest, nodeXY, ohOpen, openMenu, orderTaxi, pause, pedPlace, pedTick, punch, roadRoute, save, skip, spawnCops, spawnPeds, spawnTraffic, spawnTrams, sub, taxiFare, toggleCar, tramTick
**part07.js.txt**: arriveTaxi, bakeMap, boardTaxi, busted, carPhys, closeMap, creditsMenu, drawBig, drawMini, end, endTaxi, ensurePolice, loop, missionTick, moveCar, openMap, policeTick, setWp, skipTaxi, startMission, step, streetAt, taxiTick
**part08.js.txt**: begin, drawJlog, freeSpot, gradTick, gradusnyk, jlog, kwGps, kwHud, kwInMap, kwInit, kwJournal, kwLL, kwLandmarkMenu, kwMergeExt, kwQuestMenu, kwQuestNote, kwQuestOk, kwSyncIn, kwSyncOut, kwTarget, kwTick, kwXZ, simplifyPoly
