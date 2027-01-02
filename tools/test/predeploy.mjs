#!/usr/bin/env node
/* Автотести перед викладкою «Харків. Місто».
   node tools/test/predeploy.mjs [--repo .] [--baseline tools/test/known.json] [--out /tmp/predeploy] [--quick]
   Код виходу: 0 — можна викладати, 1 — знайдено порушення (викладку зупинити), 2 — тест не зміг запуститися.

   Що перевіряє:
     code_errors              синтаксис головного скрипта (node --check), помилки сторінки й консолі під час завантаження і гри
     floating_objects         предмети, що висять над землею/опорою (інстанси й окремі обʼєкти); будинки — legacy floating
     floating_far             те, що лишається видимим здалеку, але стоїть лише на дрібних частинах, які гра ховає за відстанню
     ground_holes             дірки в землі (знімок згори, крізь сцену видно фон)
     ground_layers            нижні шари землі (підкладка тротуару, бруківка, газони) не пробивають дорогу трикутниками (знімки згори всієї мапи)
     tree_solid               герой не проходить крізь стовбур, ялину чи плакуче дерево (кожне дерево мапи, за геометрією)
     decal_float              грудки снігу, калюжі й люки лежать по схилу, а не висять краєм (усі по мапі)
     wall_holes               дірки в стінах будинків (промінь з тротуару в стіну не влучає)
     metro_floor_holes        дірки в підлозі станцій метро
     metro_wall_holes         дірки в стінах метро (з прохідного місця у бік стіни — порожнеча)
    metro_pax                люди в метро не живуть: 5 хв на кожній станції — турнікети, ескалатор, посадка й вихід, ніхто не стоїть > 75 с
     metro_look               вигляд станції не як на фото owl: колійна стіна «Держпрому» — сірий граніт, світла плитка, білий верх (owl 29.12)
     metro_esc_gaps           щілини в ескалаторі, крізь які видно порожнечу; відкриті торці балюстрад; крізь балюстради й лампи можна пройти (owl 29.12)
     metro_text_back          надписи метро видно задом наперед (owl 29.12)
     metro_doors              з платформи двері вагона закриті зсередини (людину видно по пояс, owl 29.12)
     metro_train_seats        пасажири у вагоні стоять у лавках або за бортом (owl 29.12)
     metro_train_detail       вагон метро — плоский ящик замість детального кузова (owl 29.12: «картонні коробки»)
     metro_ride               вагон поїздки: менше 15 с, люди не на сидіннях або в лавках (owl 29.12)
     metro_minimap            у метро міні-карта або велика карта не показує схему метро зі станцією героя; смуги ліній на карті центру
     entrances_unreachable    входи (зони E), біля яких не можна стати або які замкнені
     paths_through_buildings  пішохідні доріжки OSM крізь суцільні стіни (під піднятими частинами — не рахуються)
     trees_in_buildings       дерева OSM і крони зі супутника усередині будинків
     player_stuck             гравець зʼявляється в перешкоді чи в замкненому просторі (старти, вихід із метро)
     islands_unfilled         (з check.js) острівці між дорогами без тегу OSM
     ped_crowds               понад 10 перехожих у колі 10 м після 2 хв гри (край карти й центр)
     ped_down                 збитий машиною «повзе» або не встає
     car_collision            машина зупиняється поруч із трамваєм чи автобусом у сусідній смузі (або проїжджає крізь кузов)
     ped_overlap              двоє перехожих стоять одне в одному (ближче 0,35 м)
     ped_sink                 лежачий перехожий провалюється під тротуар
     ped_on_road              маршрут перехожих іде бруківкою дороги, смугою дороги чи парковкою (не на переході)
     fountain_walk            герой чи перехожий заходить у чашу фонтану чи басейну (owl 29.12)
     sit_seats                сидячий сідає в спинку, мимо сидіння чи під кутом: лавки дворів, табуретки, вагони метро, трамваї (owl 29.12)
     car_wheels               колеса не крутяться на пройдений шлях або передні не повертають туди, куди їде машина (трафік і машина гравця)
     pause_menu               меню паузи: пункт зник, не працює, за краєм екрана, прокрутка, мала кнопка на телефоні, «Начать заново» без підтвердження
     dvory                    двори (07e-dvory.js): лавка, бабуся, прилавок, продавець чи кіт у будинку, на дорозі чи парковці; прилавок не на тротуарі або на лінії руху перехожих
     car_damage               удар не мне кузов біля місця удару, мне чужі машини, не б'є скло й фари або не шле подію kh:crash (Тесла)
     crash_sound              звук ДТП не запускається, має генератор тону, чистий тон > 50 мс або довший за 1,5 с
     car_sound                звук машин (07i): мотор не за обертами, Тесла з бензиновим гулом, нема стартера, у потоці > N голосів, сума понад межу або витік вузлів
     facade_flat              «пластикові» фасади: стіна будинку без карти фактури, з майже однотонною фактурою (розкид тону < 4 %) чи на ПК без рельєфу (normalMap)
     hero_sink                ноги героя нижче покриття дороги чи тротуару (> 3 см) — «провалився» в асфальт
     ground_sink              по всій карті (кожні 4 м) ноги героя чи перехожого нижче видимого покриття землі (газон, парковка, тротуар, ґрунт) більш ніж на 8 см
     face_flip                трикутники, у яких обхід не збігається з нормаллю (вивернуті): двобічний матеріал світить їх зі зворотного боку, фасад / вітрина / дах темніють; по всій сцені
     bridge_gaps              мости над річками: де герой може стати в руслі (крок 0,25 м біля кожного мосту), під ногами є настил чи дорога; і поза мостами в русло не зайти
     road_patches             суцільна площа-асфальт поза майданом Свободи (дорога не стрічками, як 19.12)
     sett_kept                вулиця з бруківкою (OSM surface=sett, майдан Свободи) посередині відрізків зверху не бруківка (< 70 % точок)
     alert_shelter            у метро під час тривоги знімають репутацію, біля входу метро не укриття, далеко від метро штрафу немає
     church_walls             храми з частин OSM (Успенський, Покровський, костел на Гоголя) мають стіни храму, не житловий фасад
     church_domes             бані храмів з частин OSM (Покровський собор, Озерянська церква): восьмерик із заломом і золота глава, не стовп-будинок з пласким верхом
     katol_sobor              костел Успіння Пресвятої Діви Марії (Гоголя, 4): цегляна вежа від землі ≥ 22 м зі шпилем ≥ 38 м, нава ≥ 11 м
     low_apartments           багатоквартирні з 6+ квартирами або > 300 м² не одноповерхові, ≥ 6 м (OSM building:levels=1)
     low_nonres               великі нежитлові (≥ 500 м², yes/office/retail/…) не в 1 поверх 3,3 м
     edge_windows             край стіни (кут будинку) посеред намальованого вікна: обрізане вікно (owl 29.12)
     relief_humps             горб чи яма рельєфу > 1 м на вулиці чи доріжці (крім справжніх спусків), owl 29.12
     street_sag               просідання вулиці > 2,5 м нижче за сусідні ділянки в межах ±250 м (яма супутникової моделі), owl 29.12
     spusk_drop               справжній спуск (29: узвози, в'їзди, вулиці до річки) втратив перепад > 1,5 м або зрушив низ > 1,5 м
     boarded_windows          дошки (OSB) на вікнах фасадів, удень жовті (owl 29.12)
      sumska_decor             Сумська: розтяжки над дорогою між стінами не нижче 7 м, маркізи кафе не над дорогою (образці owl 29.12)
     gf_steps                 перший поверх одного фасаду сходинками (сусідні ребра в одну лінію з різним рівнем < 1,5 м; Сковороди 3, 28.12)
     slope_buried             будинок ≥ 7 м на схилі: з верхнього боку видно ≥ 3,3 м стіни (дім у Лопані був у землі)
     founders_monument        памʼятник засновникам міста (проспект Науки): вершник на постаменті, верх ≥ 12 м, не висить і на своєму місці
     test_broken              сама перевірка впала або контрольний знімок не збігся — результат не можна вважати чистим
   buried (з check.js) — вітрини в землі: ґрунт біля стіни вищий за перший поверх САМЕ цього фасаду (04-build edgeGF) більш ніж на 1,2 м; допуск за місцями.
   bumps (з check.js) — ями/горби вздовж дороги й поперечний перепад полотна; допуск за місцями.
   Попередження (не зупиняють): legacy onroad з tools/test/check.js.

   Середовище: CHROME — шлях до Chrome/Chromium; THREE_JS — локальний three.min.js r128, якщо cdnjs недоступний;
   PLAYWRIGHT_CORE — шлях до playwright-core. Прапорці браузера: --use-gl=angle --use-angle=swiftshader. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { serve, openGame } from './lib.mjs';
import { checkPauseMenu } from './pause-menu.lib.mjs';
import { checkSumka } from './sumka.lib.mjs';
import { checkSohr } from './sohr.lib.mjs';
import { checkZabory } from './zabory.lib.mjs';
import { checkPamyat, texCount } from './pamyat.lib.mjs';
import { checkKvadraty } from './pamyat-kvadraty.lib.mjs';
import { checkZvuk } from './zvuk.lib.mjs';
import { checkTeleport, GPU_HOOK } from './pamyat-teleport.lib.mjs';
import { checkOsmBudynky } from './osm-budynky.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const flag = k => process.argv.includes(k);
/* --part checks — лише «перевірки 1–2» (і повтор затору); --part stream — лише частина (2)–(3): потоковий режим, «висять здалеку» й «Тормоза» (швидка перевірка своєї частини; для викладки — завжди весь прогін) */
const PART = arg('--part', 'all');
const repo = path.resolve(arg('--repo', path.join(here, '..', '..')));
const outDir = path.resolve(arg('--out', path.join(os.tmpdir(), 'predeploy')));
const baselineFile = arg('--baseline', null);
fs.mkdirSync(outDir, { recursive: true });

const GATING = ['test_broken', 'ms_doma', 'mem_tp', 'ship_tests', 'relief_humps', 'street_sag', 'spusk_drop', 'edge_windows', 'boarded_windows', 'sumska_decor', 'metro_esc_gaps', 'metro_look', 'metro_text_back', 'metro_doors', 'metro_train_seats', 'metro_train_detail', 'metro_ride', 'metro_minimap', 'sohr', 'far_cut', 'stream_seams', 'mem_long', 'mem_tiles', 'osm_budynky', 'thin_parts', 'plain_wall', 'ground_layers', 'metro_entry', 'tree_solid', 'decal_float', 'trees_on_walk', 'fill_on_sidewalk', 'cut_windows', 'flat_upper', 'sumka', 'zabory', 'low_nonres', 'slope_buried', 'surface_dark', 'river_map', 'code_errors', 'floating_objects', 'floating_far', 'cam_in_person', 'floating_buildings', 'ground_holes', 'wall_holes', 'metro_floor_holes', 'metro_wall_holes', 'metro_pax', 'gf_steps', 'shader_webgl1',
  'entrances_unreachable', 'paths_through_buildings', 'trees_in_buildings', 'player_stuck', 'islands_unfilled', 'ped_crowds', 'ped_down', 'road_overlap', 'bridges', 'cars_off_road', 'car_collision', 'ped_overlap', 'ped_sink', 'ped_on_road', 'fountain_walk', 'sit_seats', 'car_wheels', 'car_damage', 'objects_on_road', 'car_overlap', 'car_jam', 'car_rules', 'ped_logic', 'water_not_grass', 'water_bodies', 'flagpoles', 'wires_thin', 'zebra', 'verge_on_road', 'sidewalk_gone', 'spruce_dense', 'crown_in_wall', 'wall_zfight', 'stop_shelters', 'venue_signs', 'metro_burs', 'metro_fore', 'metro_orient', 'fence_in_venue', 'flip_pairs', 'art_kind', 'signal_back', 'roof_inside', 'paving_not_grass', 'perf', 'maidan_cobble', 'maidan_floating_road', 'maidan_parking', 'derzh_grey_block', 'car_kinds', 'transport', 'crash_sound', 'car_sound', 'alert_shelter', 'trees_far', 'facade_flat', 'cap_visor', 'cam_in_wall', 'cam_wall_jump', 'hero_sink', 'ground_sink', 'face_flip', 'bridge_gaps', 'pole_cluster', 'metro_univ', 'road_patches', 'sett_kept', 'dvory', 'buried', 'bumps', 'shop_windows', 'pause_menu', 'church_walls', 'church_domes', 'katol_sobor', 'low_apartments', 'founders_monument', 'rozmovy', 'metro_box', 'plain_parts', 'red_facade', 'slope_band', 'curb_on_road', 'edge_on_road', 'wall_stretch'];
const NAMES = { announce: 'Оголошення транспорту й метро: немає запису або звучить голос системи (на iPhone глушить звук гри)', snd_recover: 'Перерваний звук гри сам не відновлюється', mem_tp: 'Пам\'ять гри на телефоні при телепортах по карті більша за межу (перезавантаження на iPhone)', ship_tests: 'Отдельные тесты выкладки в браузере (sohr.mjs и др., --job) упали', metro_look: 'Станция метро не похожа на фото owl (цвет стен)', car_sound: 'Звук машин: мотор по оборотам, стартер, поток без каши и без утечки', street_sag: 'Рельеф: улица проседает больше чем на 2,5 м ниже соседних участков (ложная яма, как Сумская у Жон Мироносиць)', relief_humps: 'Рельеф: горб или яма больше 1 м на улице или дорожке (ложный уклон, не настоящий спуск)', spusk_drop: 'Рельеф: настоящий спуск (узвоз, въезд, улица к реке) потерял перепад высоты', edge_windows: 'Окна: угол дома режет нарисованное окно (обрезок окна на краю стены)', boarded_windows: 'Окна: доски (OSB) на окнах фасадов, днём выглядят жёлтыми', sumska_decor: 'Сумская: растяжка над дорогой не между стенами, низко или сквозь дом; маркиза кафе над проезжей частью или низко', osm_budynky: 'Дома OSM: настоящий дом из OpenStreetMap не попал на карту игры (пустое место вместо дома)', mem_tiles: 'Память квадратов: подгруженный на ходу квадрат держит вторую копию вершин или полотен текстур, уже ушедших на видеокарту — iPhone перезагружает игру', crown_in_wall: 'Крона дерева в стене дома: пучки веток торчат из фасада', wall_zfight: 'Две стены домов в одной плоскости: фасад рябит точками и чужими прямоугольниками (Сумская, 14)', spruce_dense: 'Ель «рябит»: крона светится насквозь точками, снег отдельными белыми пятнами (майдан Свободы)', sidewalk_gone: 'Асфальт до стены дома: тротуара не осталось, герой идёт по проезжей части (Сумская у Грабовского)', verge_on_road: 'Плитка тротуара на асфальте: заливка от бордюра на проезжей части или островке', stop_shelters: 'Будка с жалюзи вместо навеса остановки', metro_burs: 'Вход в метро «Історичний музей» на Бурсацком спуске не как на фото (тёмная коробка, табличка на стойках)', metro_orient: 'Вход в метро повёрнут не по своей лестнице из данных карты (спуск боком или задом наперёд)', gf_steps: 'Первый этаж фасада идёт ступеньками на склоне (Сковороды, 3)', shader_webgl1: 'Шейдер не собирается на старых телефонах (WebGL1): земля или дома не рисуются',
  fence_in_venue: 'Забор из данных карты на летней террасе заведения или по её краю', metro_fore: 'Площадь перед входом в метро ниже улицы: чужие предметы внутри или слой плитки/снега натянут над ней (виден снизу «потолком»)', venue_signs: 'Заведение без вывески (одноэтажный дом или название только у здания OSM)', mem_long: 'Память растёт в долгой игре (телефон): убранный квадрат держит свои дома или после кругов по карте памяти больше, чем до них — iPhone перезагружает игру', stream_seams: 'Подгрузка на ходу: шов (рядом квадрат без домов), недостроенный квадрат виден или квадрат строится одним кадром (рывок)', far_cut: 'Даль обрезается: с открытого места (площадь, река, длинная улица) в пределах тумана нет дома или силуэта, лес обрывается раньше тумана, камера режет раньше тумана', metro_entry: 'Вход в метро замурован, без ступеней, тёмное пятно внизу или у «Держпрома» нет дверей вестибюля', ground_layers: 'Плитка/снег пробивают асфальт острыми треугольниками (нижние слои земли поверх дороги)', tree_solid: 'Герой проходит сквозь ствол, ели и плакучие деревья', decal_float: 'Комки снега, лужи и люки висят над асфальтом на склоне', curb_on_road: 'Бордюр на чужом асфальте', edge_on_road: 'Светлый край одной дороги на асфальте другой (не на перекрёстке)', wall_stretch: 'Фасад растянут по высоте полосами (дом на склоне)', metro_box: 'Вход в метро — чёрная глухая коробка выше парапетов', plain_parts: 'Мелкие части домов и будки без фактуры (однотонный «пластик»)', red_facade: 'Малиново-красные фасады вместо кирпича', slope_band: 'Дом на склоне: первый этаж не опущен к нижней улице (поясок поперёк окон)', surface_dark: 'Тёмные покрытия (грани вниз: площади, парковки, вода)', river_map: 'Русло Лопани обрывается (на карте или в 3D)', fill_on_sidewalk: 'Асфальтовая латка «между дорогами» на тротуаре', trees_on_walk: 'Деревья на тротуаре или дорожке (и на широком тротуаре без лунки)', rozmovy: 'Разговоры прохожих (фразы, повернуты друг к другу, жесты, тревога)', cut_windows: 'Обрезанные окна вверху стены (фасад не по сетке этажей)', flat_upper: 'Плоские верхние этажи: окна без подоконников и лиштв, стена без карниза', sumka: 'Сумка: покупки в руке, фонарик, самокат, еда, подарок, полка', sohr: 'Сохранение игры: уход со страницы, версия формата, доставка, метка GPS, битое сохранение, заполненная память', zabory: 'Заборы: не пропадают у метро, без лишних разрывов, герой перелезает низкие', low_nonres: 'Большие нежилые дома в 1 этаж (3,3 м)', slope_buried: 'Дом на склоне в земле (сверху меньше этажа стены)', car_out_of_lane: 'Машина вне своей полосы (колёса на тротуаре)', bus_off_road: 'Троллейбус или автобус заезжает на тротуар на развороте или повороте (предупр.)', paving_not_grass: 'Газон вместо плитки на площадях (у «Держпрома» и др.)', church_walls: 'Храмы со стенами жилого дома (сетка окон квартир)', church_domes: 'Бани храмов (Покровский собор, Озерянская церковь) нарисованы столбами-домами с плоским верхом, без заломов и глав', katol_sobor: 'Костёл на Гоголя, 4: нет башни со шпилем или неф-коробка', low_apartments: 'Многоквартирные дома в 1 этаж (OSM levels=1)', founders_monument: 'Памятник основателям города (проспект Науки): нет вершника на постаменте', water_not_grass: 'Вода выглядит как газон или земля (река, пруды)', water_bodies: 'Водоём из OSM без воды в игре или на карте (русло реки, пруд, фонтан)', flagpoles: 'Флагшток не на месте из OSM (101 м в сквере у Сергиевского майдана и остальные)', zebra: 'Зебра: нерівні смуги або асфальт крізь смуги', flip_pairs: 'Зворот двобічного напису чи прапора не на місці лиця (прапор у два боки від щогли)', art_kind: 'Пам\'ятники: дошка або мурал стоїть статуєю, дошка не на стіні', signal_back: 'Світлофор ззаду світлий (білий щит зі спини)', roof_inside: 'Скат даху за межами будинку (над вулицею чи двором)', wires_thin: 'Провода контактной сети толстые (1 пиксель без учёта расстояния)', pause_menu: 'Меню паузы: пункты, работа, без прокрутки на телефоне', shop_windows: 'Витрины: не выше первого этажа, не в проезде, не на дверях', sett_kept: 'Брусчатка заменена асфальтом', hero_sink: 'Герой проваливается в асфальт', ground_sink: 'Герой или прохожий по колено в земле, газоне, тротуаре', face_flip: 'Вывернутые грани: фасад, витрина или крыша тёмные (светятся с обратной стороны)', bridge_gaps: 'Мост: герой стоит над льдом без настила или заходит в русло', pole_cluster: 'Кучка столбов: две опоры (троллейбус, растяжка знака, трамвай, фонарь) ближе 5 м', metro_univ: 'Вход «Університет»: павильон с дверями вместо открытого спуска', road_patches: 'Дорога не как 19.12 (сплошная площадь-асфальт)', cap_visor: 'Кепка героя вблизи: нет козырька или «кирпич»', cam_in_wall: 'Камера в стене у входа в метро', cam_wall_jump: 'Камера у стены резко подскакивает или дрожит по высоте, либо заходит за стену (вся карта)', facade_flat: 'Пластиковые фасады (без фактуры и рельефа)', trees_far: 'Далёкие деревья: плоские вдали, объёмные вблизи, без дыр; тени только в карте теней', alert_shelter: 'Тревога: метро — укрытие (внутри и у каждого входа)', crash_sound: 'Звук аварии: запускается, без чистых тонов, до 1,5 с', maidan_cobble: 'Майдан: не брусчатка на проезжей части', maidan_floating_road: 'Майдан: висящий кусок дороги', maidan_parking: 'Майдан: разметка парковки', derzh_grey_block: 'Серый блок у портала «Держпрома»', perf: 'Тормоза: треугольники в кадре и детализация Тесл', car_overlap: 'Машины друг в друге', car_jam: 'Куча машин замерла (затор на перекрёстке)', objects_on_road: 'Предметы на проезжей части (остановки, знаки, растяжки, опоры троллейбусной сети, светофоры, киоски, лавки, урны, фонари, огорожи)', road_overlap: 'Нахлёст покрытий дорог (мерцание)', bridges: 'Мосты: стык с землёй и настил', cars_off_road: 'Машины вне дорог', test_broken: 'Проверка не сработала', code_errors: 'Ошибки кода', floating_objects: 'Висящие предметы', floating_far: 'Висят издали (опора прячется по расстоянию)', cam_in_person: 'Камера внутри человека (метро, вплотную)', floating_buildings: 'Висящие дома', ground_holes: 'Дыры в земле',
  wall_holes: 'Дыры в стенах домов', metro_floor_holes: 'Дыры в полу метро', metro_wall_holes: 'Дыры в стенах метро', metro_train_detail: 'Вагон метро — плоский ящик', metro_esc_gaps: 'Щели в эскалаторе метро', metro_text_back: 'Надписи в метро задом наперёд', metro_doors: 'Двери вагона метро закрыты изнутри (люди видны по пояс)', metro_train_seats: 'Пассажиры в лавках или за бортом вагона', metro_ride: 'Вагон поездки в метро', metro_minimap: 'Мини-карта в метро и полоски линий на карте', metro_pax: 'Люди в метро стоят без дела (не садятся в поезд, не идут через турникеты и эскалатор, стоят в пилонах или у края платформы без поезда)', entrances_unreachable: 'Недоступные входы',
  paths_through_buildings: 'Дорожки сквозь дома', trees_in_buildings: 'Деревья в домах', ms_doma: 'Дворовые постройки из контуров Microsoft на дороге, дорожке или больше сарая', player_stuck: 'Застревание игрока', islands_unfilled: 'Острова без асфальта', ped_crowds: 'Толпы прохожих', ped_down: 'Сбитые не встают', car_collision: 'Машины встают без столкновения', ped_overlap: 'Прохожие друг в друге', ped_sink: 'Лежачие под землёй', fountain_walk: 'Герой или прохожий в чаше фонтана', sit_seats: 'Сидят криво: в спинке, мимо сиденья или под углом', ped_on_road: 'Прохожие на дороге', car_rules: 'Машины нарушают правила (стоят на «зебре», едут на красный, по встречке, быстрее улицы, не пропускают людей на «зебре»)', ped_logic: 'Прохожие без логики движения (рывки, ходят туда-сюда, стоят без причины, мало кто идёт по делу)', car_rules: 'Машины нарушают правила (стоят на «зебре», едут на красный, по встречке, быстрее улицы, не пропускают людей на «зебре»)', ped_logic: 'Прохожие без логики движения (рывки, ходят туда-сюда, стоят без причины, мало кто идёт по делу)',
  car_wheels: 'Колёса машин не крутятся', car_kinds: 'Новые машины: загрузка, колёса, вес, фургоны, парковка', transport: 'Трамваи, троллейбусы, метро: число, маршруты, остановки, пассажиры, объявления, детальная модель вдали освобождается, вид вагонов метро по линиям', dvory: 'Дворы: лавки, прилавки, коты не на месте', car_damage: 'Повреждения машин при аварии', bumps: 'Ямы и горбы на дорогах', buried: 'Витрины в земле (фасад ниже своего тротуара)', onroad: 'Предметы на проезжей части (предупр.)' };

const checks = {}; const info = { repo, started: new Date().toISOString() };
const PERF = { pc: 2000000, mob: 1500000 }; /* пороги трикутників у кадрі (власник 21.12) */
const put = (k, item) => { (checks[k] = checks[k] || { n: 0, items: [] }); checks[k].n++; checks[k].items.push(item); };

/* ---------- 1. Статика: збірка і синтаксис ---------- */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-pd-'));
try {
  const cityJ = JSON.parse(fs.readFileSync(path.join(repo, 'src/city.json'), 'utf8'));
  /* osm_budynky (28.12, owl: «Тут вообще дом пропал», Григорія Сковороди, 5): будинок-мультиполігон з кількох ліній OSM губився в osm2json.py.
     Кожен будинок OSM у межах карти (tools/test/osm-budynky.json) має бути на ≥30 % накритий будинками city.json. */
  { const ob = checkOsmBudynky(cityJ); info.osm_budynky = ob.n; for (const it of ob.items) put('osm_budynky', it); }
} catch (e) { put('code_errors', { where: 'src/city.json', error: 'JSON не читається: ' + e.message }); }
let built = path.join(tmp, 'index.html');
try {
  // збираємо в тимчасову копію, щоб не чіпати index.html і version.json у репозиторії
  for (const f of ['build.py']) fs.copyFileSync(path.join(repo, f), path.join(tmp, f));
  fs.mkdirSync(path.join(tmp, 'tools'), { recursive: true }); fs.copyFileSync(path.join(repo, 'tools/modules.py'), path.join(tmp, 'tools/modules.py'));
  fs.cpSync(path.join(repo, 'src'), path.join(tmp, 'src'), { recursive: true });
  execFileSync('python3', ['build.py'], { cwd: tmp, stdio: 'pipe' });
  const html = fs.readFileSync(built, 'utf8');
  const scripts = [...html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)].filter(m => !/\bsrc=|application\/json/.test(m[1] || ''));
  scripts.forEach((m, i) => {
    const f = path.join(tmp, `script${i}.js`); fs.writeFileSync(f, m[2]);
    try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
    catch (e) { put('code_errors', { where: `скрипт №${i} (${m[2].length} симв.)`, error: String(e.stderr || e.message).split('\n').slice(0, 5).join(' | ') }); }
  });
  info.scripts_checked = scripts.length;
} catch (e) { put('code_errors', { where: 'збірка build.py', error: String(e.stderr || e.message).slice(0, 500) }); }

/* допуск (known.json): allow — скільки знахідок кожного виду дозволено, places — відомі місця */
let base = {}, places = {};
if (baselineFile) { try { const kj = JSON.parse(fs.readFileSync(path.resolve(baselineFile), 'utf8')); base = kj.allow || {}; places = kj.places || {}; } catch (e) { console.error('Не прочитано baseline:', e.message); } }
/* ---------- 2. Гра в браузері ---------- */
let browserOk = false;
if (!checks.code_errors) {
  const { srv, url } = await serve(repo, { '/index.html': built, '/city.json': path.join(tmp, 'city.json') }) /* карта — свіжа збірка з src/city.json, не стара копія в корені */;
  /* Частини прогону — кожна зі своїм Chrome і своєю грою. З 29.12 (owl «Да, ускорить проверку») вони йдуть ОДНОЧАСНО, а не по черзі (було ≈50 хв на викладку):
     скільки разом — за вільною пам'яттю (оцінка піку кожної частини, mem) і ядрами (PD_JOBS, за замовчуванням — число ядер мінус 1: 30.12 чотири Chrome на 4 ядрах — WebGL1 телефон не завантажився за 10 хв, сам — 68 с). PD_JOBS=1 — по черзі, як раніше.
     Знахідки частини збираються окремо й додаються до звіту, лише коли частина дійшла до кінця. Упав Chrome («Target crashed» — зазвичай брак пам'яті) —
     частину повторюємо один раз на новому Chrome, знахідки першої спроби відкидаємо (власник 23.12); упала вдруге — у звіті назва частини, викладку зупинено.
     --fail-fast (у ship.sh): щойно знахідки вже точно понад допуск — нових частин не починаємо, ті, що йдуть, зупиняємо; у звіті — що знайдено й що не перевірено.
     Пам'ять: пік усіх Chrome разом і пік за час кожної частини — у звіті. */
  const CRASH = /Target crashed|Target closed|has been closed|Page crashed|browser has disconnected/i;
  info.parts = {}; info.retries = [];
  const memNow = () => { try { return Math.round(parseInt(execSync("ps -eo rss,comm | awk '/chrom/{s+=$1} END{print s+0}'").toString()) / 1024); } catch (e) { return 0; } };
  const memAvail = () => { try { const m = fs.readFileSync('/proc/meminfo', 'utf8').match(/MemAvailable:\s+(\d+)/); if (m) return Math.round(+m[1] / 1024); } catch (e) {} return Math.round(os.freemem() / 1048576); };
  const T00 = Date.now(); let memPeakAll = 0; const memAllT = setInterval(() => { memPeakAll = Math.max(memPeakAll, memNow()); }, 1500);
  const FAILFAST = flag('--fail-fast'); let stopAll = null; const live = new Set();
  const part = async (name, fn) => { for (let a = 1; a <= 2; a++) {
      const loc = {}; const c = { g: null, child: null, name, put: (k, item) => { (loc[k] = loc[k] || { n: 0, items: [] }); loc[k].n++; loc[k].items.push(item); } };
      live.add(c); let peak = 0; const tm = setInterval(() => { peak = Math.max(peak, memNow()); }, 1500); const t0 = Date.now(), at = Math.round((t0 - T00) / 1000);
      const close = async () => { clearInterval(tm); live.delete(c); try { c.g && await c.g.browser.close(); } catch (_) {} c.g = null; try { c.child && process.kill(-c.child.pid, 'SIGKILL'); } catch (_) {} c.child = null; };
      try { if (stopAll) throw new Error('STOP'); if (process.env.PD_FAKE_CRASH === name && (a === 1 || process.env.PD_FAKE_TWICE)) throw new Error('Target crashed (PD_FAKE_CRASH — перевірка повтору)');
        await fn(c); await close();
        /* помилки сторінки при завантаженні однакові в усіх частинах — одна знахідка на текст (як було при частинах по черзі) */
        for (const k in loc) for (const it of loc[k].items) { if (k === 'code_errors' && (it.where === 'сторінка' || it.where === 'консоль') && (checks.code_errors || { items: [] }).items.some(q => q.where === it.where && q.error === it.error)) continue; put(k, it); }
        info.parts[name] = { attempt: a, at, s: Math.round((Date.now() - t0) / 1000), mem_peak_mb: peak }; console.error(`Частина «${name}»: ${info.parts[name].s} с`); return; }
      catch (e) { await close(); const m = String(e && e.message || e);
        if (stopAll) { info.parts[name] = { at, s: Math.round((Date.now() - t0) / 1000), stopped: stopAll }; return; }
        info.parts[name] = { attempt: a, at, s: Math.round((Date.now() - t0) / 1000), mem_peak_mb: peak, error: m.slice(0, 300) };
        if (CRASH.test(m) && a === 1) { info.retries.push({ part: name, error: m.slice(0, 200), mem_peak_mb: peak }); console.error(`Частина «${name}»: Chrome упав (${m.slice(0, 60)}), пам'ять до ${peak} МБ — новий Chrome і повтор`); continue; }
        info.parts[name].error = `${CRASH.test(m) ? 'Chrome упав удруге' : 'помилка'} (пам'ять Chrome до ${peak} МБ) — ${m.slice(0, 300)}`; console.error(`Частина «${name}»: ${info.parts[name].error}`); return; } } };
  /* допуск: знахідок понад allow або нове місце (не з known.json → places) */
  const overAllow = k => { const it = (checks[k] || { items: [] }).items, L = places[k]; return it.length > (base[k] || 0) || (L && it.some(q => !(typeof q.x === 'number' && L.some(p => Math.abs(p[0] - q.x) <= 1 && Math.abs(p[1] - q.z) <= 1)))); };
  /* --fail-fast: знахідки лише додаються, тож «понад допуск» після будь-якої частини вже не зникне. Затор (car_jam) — виняток: його спершу повторюють */
  const failFastCheck = () => { if (!FAILFAST || stopAll) return; const over = GATING.filter(k => k !== 'car_jam' && overAllow(k)).concat(Object.entries(info.parts).filter(([, q]) => q.error).map(([n]) => 'частина «' + n + '»'));
    if (!over.length) return; stopAll = 'зупинено після першої помилки: ' + over.join(', '); console.error(`Fail-fast: ${over.join(', ')} — решту частин зупиняю`);
    for (const c of live) { try { c.g && c.g.browser.close().catch(() => {}); } catch (_) {} try { c.child && process.kill(-c.child.pid, 'SIGKILL'); } catch (_) {} } };
  /* черга частин: найдовші першими; нову починаємо, коли є вільне «ядро» (PD_JOBS) і вистачає пам'яті на її пік (mem, МБ) */
  const JOBS = Math.max(1, +process.env.PD_JOBS || os.cpus().length - 1);
  /* окрім бюджету на старті — ще й вільна пам'ять зараз (інша програма на машині теж її бере; 29.12 сохранение впало, коли поруч ішов другий прогін).
     FILL — частку піку нова частина набирає не одразу, тож вільного має бути не менше mem × (1 − FILL) */
  const FILL = 0.25;
  const pool = list => new Promise(done => { const BUDGET = memAvail() - 1200; let used = 0; const run = new Set(), q = list.slice();
    info.pool = { jobs: JOBS, mem_budget_mb: BUDGET, order: q.map(j => j.name) };
    const tick = () => {
      /* перша з черги, що вміщається в пам'ять (довша чекає — коротка йде вперед); коли нічого не працює — перша будь-яка */
      for (let i; q.length && !stopAll && run.size < JOBS && (i = run.size ? q.findIndex(j => used + j.mem <= BUDGET && memAvail() - 1200 >= j.mem * (1 - FILL)) : 0) >= 0;) { const j = q.splice(i, 1)[0]; used += j.mem;
        const p = part(j.name, j.fn).catch(e => { info.parts[j.name] = { error: String(e && e.message || e).slice(0, 300) }; }).finally(() => { used -= j.mem; run.delete(p); failFastCheck(); tick(); }); run.add(p); }
      if (stopAll) for (const j of q.splice(0)) info.parts[j.name] = { stopped: stopAll, not_started: true };
      if (!run.size && !q.length) done(); };
    const again = setInterval(() => { if (!q.length || stopAll) clearInterval(again); else tick(); }, 15000); tick(); });
  try {
    info.part = PART;
    /* «Перевірки» — дві частини, у кожної свій Chrome і своє завантаження гри (?check&nostream): одна частина брала до 6,3 ГБ на ПК з 8 ГБ і падала (власник 23.12).
       Частина 2 — кроки CHECKS2 з predeploy.page.js (+ index, коли серед них є промені anyHit); частина 1 — усі інші кроки й стара check.js.
       Новий крок, якого тут немає, іде в частину 1. Крок, що не виконався в жодній частині, — test_broken. */
    /* «Дыры в земле» — знімки всієї мапи згори (≈2/3 часу «перевірок», відеопам'ять); решта — промені й симуляції в JS */
    const CHECKS2 = ['ground_holes'];
    /* Частина 3 — найдовші кроки-симуляції (метро ≈9 хв, ноги героя ≈3 хв, спуск у метро ≈2 хв): окремий Chrome паралельно з частиною 1 (29.12) */
    const CHECKS3 = ['metro', 'hero_sink', 'metro_spusk'];
    /* PD_ONLY=крок,крок — лише ці кроки (швидка перевірка самого прогону, напр. повтору затору); такий звіт завжди «Выкладка остановлена» */
    const ONLY = process.env.PD_ONLY ? process.env.PD_ONLY.split(',') : null;
    const RAYS = ['float_obj', 'wall_holes']; /* кроки, яким потрібен індекс мешів (крок index) */
    const stepsSeen = new Set(), stepsRan = new Set();
    const checksPart = async (n, c) => {
      c.g = await openGame(url, { query: '?check&nostream&nofree&noao', lowMem: true });
      info[n === 1 ? 'load_s' : 'load_s_' + n] = c.g.loadSec;
      const own = { 2: CHECKS2, 3: CHECKS3 }; const withIdx = L => L.concat(L.some(k => RAYS.includes(k)) ? ['index'] : []);
      let sel = n === 1 ? { __skip: CHECKS2.concat(CHECKS3) } : own[n] ? { __only: withIdx(own[n]) } : { __only: ['car_jam'] };
      if (ONLY && n !== 'jam') sel = { __only: n === 1 ? ONLY.filter(k => !CHECKS2.includes(k) && !CHECKS3.includes(k)) : ONLY.filter(k => own[n].includes(k)) };
      await c.g.page.evaluate(sel => { document.querySelectorAll('[data-lp]').forEach(e => e.remove()); begin(null, 'derzh'); Object.assign(window, sel); }, sel);
      await c.g.page.waitForTimeout(flag('--quick') ? 5000 : 20000); // гра йде: трафік, пішоходи, lifeTick (fixZones)
      if (n === 1) {
        const legacy = JSON.parse(await c.g.page.evaluate(fs.readFileSync(path.join(here, 'check.js'), 'utf8')));
        info.legacy_summary = legacy.summary;
        for (const q of legacy.floating) c.put('floating_buildings', { building: q[0], gap_m: q[1], x: q[2], z: q[3] });
        for (const q of legacy.islandsOpen) c.put('islands_unfilled', { area_m2: q[0], x: q[1], z: q[2] });
        /* вітрини в землі й ями/горби — об'єктами з x, z (допуск за місцями в known.json, власник 22.12) */
        for (const q of legacy.buried) c.put('buried', { building: q[0], depth_m: q[1], x: q[2], z: q[3] });
        for (const q of legacy.bumps) c.put('bumps', { road: q[0], kind: q[1], m: q[2], x: q[3], z: q[4] });
        for (const q of legacy.onroad) c.put('onroad', q);
      }
      // 3D-тіла перехожих (models/people) вантажаться після старту — чекаємо їх для перевірки лежачих (ped_sink)
      await c.g.page.waitForFunction('!window.__P3||!__P3.on||__P3.ready', null, { timeout: 120000, polling: 1000 }).catch(() => {});
      // справжні моделі машин (models/cars) теж вантажаться після старту — потрібні для перевірки пошкоджень (car_damage)
      await c.g.page.waitForFunction('!window.__C3||!__C3.on||__C3.ready&&__C3.all!==false', null, { timeout: 120000, polling: 1000 }).catch(() => {});
      const nErr = c.g.errors.length, nCon = c.g.consoleErrors.length; // помилки гри до початку перевірок
      await c.g.page.evaluate(src => { window.__spuskSrc = src }, fs.readFileSync(path.join(here, 'spusk.page.js'), 'utf8')); // спуск у метро (крок metro_spusk)
      const res = JSON.parse(await c.g.page.evaluate(fs.readFileSync(path.join(here, 'predeploy.page.js'), 'utf8')));
      /* PD_FAKE_JAM=1 — штучний затор у першому прогоні (перевірка повтору), PD_FAKE_JAM=2 — ще й у повторі */
      if (process.env.PD_FAKE_JAM && res.info.steps_ran.includes('car_jam') && (n !== 'jam' || process.env.PD_FAKE_JAM === '2')) (res.checks.car_jam = res.checks.car_jam || { n: 0, items: [] }).items.push({ case: 'PD_FAKE_JAM — перевірка повтору', what: 'машина', x: 0, z: 0 });
      const errs = c.g.errors.slice(nErr).concat(c.g.consoleErrors.slice(nCon)).slice(0, 5); if (errs.length) info.errors_during_checks = (info.errors_during_checks || []).concat(errs).slice(0, 5);
      /* помилки сторінки при завантаженні однакові в обох частинах — одна знахідка на текст */
      const haveErr = new Set((checks.code_errors || { items: [] }).items.map(it => it.error));
      for (const e of c.g.errors.slice(0, nErr)) { const t = e.slice(0, 400); if (!haveErr.has(t)) { haveErr.add(t); c.put('code_errors', { where: 'сторінка', error: t }); } }
      for (const e of c.g.consoleErrors.slice(0, nCon)) if (!/net::ERR_|Failed to load resource/.test(e) && !haveErr.has(e)) { haveErr.add(e); c.put('code_errors', { where: 'консоль', error: e }); }
      if (n === 'jam') return res;
      for (const k in res.checks) for (const it of res.checks[k].items) c.put(k, it);
      for (const [k, v] of Object.entries(res.info)) { if (k === 'ms' || k === 'heap_mb') info[k] = Object.assign(info[k] || {}, v); else if (k === 'total_s') (info.total_s_parts = info.total_s_parts || {})[n] = v; else if (k !== 'steps_seen' && k !== 'steps_ran') info[k] = v; }
      for (const k of res.info.steps_seen) stepsSeen.add(k); for (const k of res.info.steps_ran) stepsRan.add(k);
      return res;
    };
    const IPH = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
    const perfOne = async (c, dev, vp, ua, lim) => {
      const t0p = Date.now();
      if (!ua && c.g) { /* ПК — та сама гра, що й потоковий прогін: лише вікно 1600×900 і герой назад на старт біля «Держпрому» */
        await c.g.page.setViewportSize(vp);
        await c.g.page.evaluate(() => { const s = window.__perfStart; if (s) __game.P.position.set(s[0], __TH(s[0], s[1]), s[1]); __q.set('high'); window.dispatchEvent(new Event('resize')); });
      } else {
        if (c.g) { await c.g.browser.close(); c.g = null; }
        c.g = await openGame(url, { query: '?check&nofree&noao', viewport: vp, userAgent: ua, isMobile: !!ua });
        if (dev === 'телефон') await texCount(c.g.page); /* до begin(): лічильник mem_long бачить і фасади, намальовані наперед під час stream_seams */
        await c.g.page.evaluate(() => { document.querySelectorAll('[data-lp]').forEach(e => e.remove()); begin(null, 'derzh'); __q.set('high'); });
      }
      await c.g.page.waitForFunction('!window.__C3||!__C3.on||__C3.ready&&__C3.all!==false', null, { timeout: 120000, polling: 1000 }).catch(() => {});
      await c.g.page.waitForTimeout(5000);
      const pr = await c.g.page.evaluate(() => new Promise(res => { const G = __game, R = G.R; /* трикутники проходу тіней (у R.info їх не видно — лічильник скидається перед основним проходом) */let shT = 0; const SMr = R.shadowMap.render.bind(R.shadowMap); R.shadowMap.render = function () { const t0 = R.info.render.triangles; SMr(...arguments); shT = Math.max(shT, R.info.render.triangles - t0) }; const views = [['старт біля «Держпрому»', null], ['камера на центр карти (0,0)', [60, 0, 60]]]; const out = { views: {} }; let k = 0;
        const next = () => { if (k >= views.length) { const PK = window.__PK && __PK(), cp = G.cam.position, Rr = window.__MOB ? 90 : 160; out.R = Rr; out.mob = !!window.__MOB; const bad = [];
            /* усі види на парковках (08b: Тесли, Model Y, Cruze, Corolla, CR-V, RAV4, Sportage, Audi) */const KK = PK ? Object.keys(PK).filter(k => PK[k] && PK[k].c3) : []; out.near = 0; out.near_max = 0; out.parked = 0;
            for (const k of KK) { const P = PK[k], n = P.m0.length / 16; let near = 0; for (let i = 0; i < n; i++) { if (P.hid && P.hid.has(i)) continue; const dx = P.m0[i * 16 + 12] - cp.x, dz = P.m0[i * 16 + 14] - cp.z; if (dx * dx + dz * dz < (Rr + 10) * (Rr + 10)) near++; } out.near += P.N.body.count; out.near_max += near; out.parked += n; if (P.N.body.count > near) bad.push('детальних припаркованих ' + k + ' ' + P.N.body.count + ', а ближче ' + Rr + ' м лише ' + near); for (const m of Object.values(P.F)) if (m.castShadow) bad.push('далекі (прості) ' + k + ' кидають тінь'); }
            if (!KK.length) bad.push('не знайдено припаркованих машин з рівнями деталізації (__PK)');
            for (const c of G.CARS) { if (!c.c3m || c.c3n === undefined) continue; const d = Math.hypot(c.g.position.x - cp.x, c.g.position.z - cp.z); if (c.c3n && d > Rr + 15) bad.push('Тесла в русі на ' + Math.round(d) + ' м — у повній деталізації'); }
            out.bad = bad; res(JSON.stringify(out)); return; }
          const [n, v] = views[k++]; __q.set('high'); if (v) { G.P.position.set(v[0], __TH(v[0], v[2]), v[2]); }
          setTimeout(() => { const a = []; let f = 0; const tk = () => { a.push(R.info.render.triangles); if (++f < 10) requestAnimationFrame(tk); else { out.views[n] = Math.max(...a); (out.shadow = out.shadow || {})[n] = shT; shT = 0; (out.trees = out.trees || {})[n] = window.__treeLod ? __treeLod() : null; out.q = __q.Q.cur; out.lv = __q.Q.lv; next(); } }; requestAnimationFrame(tk); }, 2500); };
        next(); }));
      const r = JSON.parse(pr); r.s = Math.round((Date.now() - t0p) / 1000); info['perf_' + dev] = r;
      for (const [n, t] of Object.entries(r.views)) if (t > lim) c.put('perf', { device: dev, view: n, triangles: t, limit: lim });
      for (const b of r.bad) c.put('perf', { device: dev, why: b });
      /* trees_far (22.12): далі ~150 м (телефон 130) дерево — площина-знімок, ближче — об'ємне; жодної клітинки без дерев у кадрі; тінь кидають лише шматки в межах карти тіней сонця;
         знімок кожного виду дерева не порожній і не суцільний */
      for (const [n, t] of Object.entries(r.trees || {})) { if (!t) { c.put('trees_far', { device: dev, view: n, why: 'немає __treeLod — далекі дерева не перевірено' }); continue; }
        for (const k of ['d3far', 'impNear', 'holes', 'shadowOut', 'shadowFar', 'unchunked', 'd0far']) if (t[k]) c.put('trees_far', { device: dev, view: n, why: { d3far: 'об\'ємні дерева далі порогу', impNear: 'площини ближче порогу', holes: 'клітинки без жодних дерев у кадрі', shadowOut: 'тінь поза картою тіней', shadowFar: 'тінь далі 260 м', unchunked: 'вид дерев поза клітинками: повні дерева по всій карті, без площин (26.12)', d0far: 'повна деталізація дерева далі порогу ' + t.N + ' м (26.12)' }[k], n: t[k], at: t.holeAt });
        t.cov.forEach((cv, i) => { if (cv !== null && (cv < 0.05 || cv > 0.95)) c.put('trees_far', { device: dev, view: n, why: 'знімок дерева виду ' + i + (cv < 0.05 ? ' порожній' : ' суцільний'), cov: cv }); });
        if (t.d0 === undefined) c.put('trees_far', { device: dev, view: n, why: '__treeLod без d0 — повні дерева за відстанню не перевірено' });
        if (!t.imp) c.put('trees_far', { device: dev, view: n, why: 'у кадрі немає жодної площини-дерева (далекі дерева зникли?)' }); }
      /* far_cut (26.12, owl: «Самое главное, что бы на открытых местах прогружалось все равно в дали, а не так что карта будет обрезаться»): з відкритих місць карти
         (площі й сквери від 3000 м², вода, довгі вулиці — з даних міста, не точками) усе в межах туману видно повним видом чи силуетом; дерева не зникають раніше туману */
      { const fc = JSON.parse(await c.g.page.evaluate(() => new Promise(res => { const G = __game, D = G.D, S = [], ar = p => Math.abs(p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1] }, 0)) / 2, cen = p => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
          for (const a of D.areas || []) if (/^(plaza|square|park|water)$/.test(a.t) && a.p && a.p.length > 2 && ar(a.p) > 3000) S.push([a.t + (a.n ? ' ' + a.n : ''), ...cen(a.p), ar(a.p)]);
          for (const r of D.roads || []) { if (!/primary|secondary|trunk|tertiary/.test(r.t || '') || !r.p || r.p.length < 2) continue; let L = 0; for (let i = 1; i < r.p.length; i++) L += Math.hypot(r.p[i][0] - r.p[i - 1][0], r.p[i][1] - r.p[i - 1][1]); if (L > 400) { const q = r.p[Math.floor(r.p.length / 2)]; S.push(['вулиця' + (r.n ? ' ' + r.n : ''), q[0], q[1], L]) } }
          S.sort((a, b) => b[3] - a[3]); const pick = []; for (const s of S) { if (pick.some(q => Math.hypot(q[1] - s[1], q[2] - s[2]) < 250)) continue; pick.push(s); if (pick.length >= 14) break }
          const out = { spots: pick.length, res: [] }; if (!window.__farCut) { out.broken = 'немає __farCut — обрізання дальнього плану не перевірено'; res(JSON.stringify(out)); return }
          let k = 0; const nx = () => { if (k >= pick.length) { res(JSON.stringify(out)); return } const [n, x, z] = pick[k++]; __q.set('high'); G.P.position.set(x, __TH(x, z), z); let f = 0; const w = () => { if (++f < 4) { requestAnimationFrame(w); return } const r = __farCut(x, z); r.spot = n; r.x = Math.round(x); r.z = Math.round(z); out.res.push(r); nx() }; requestAnimationFrame(w) }; nx() })));
        info['far_cut_' + dev] = { spots: fc.spots, checked: fc.res.map(r => [r.spot, r.n, r.R, r.trees]) };
        if (fc.broken) c.put('test_broken', { step: 'far_cut', error: dev + ': ' + fc.broken }); else if (fc.spots < 5) c.put('test_broken', { step: 'far_cut', error: dev + ': знайдено лише ' + fc.spots + ' відкритих місць' });
        for (const r of fc.res || []) { if (!r.n) c.put('test_broken', { step: 'far_cut', error: dev + ': з місця «' + r.spot + '» не перевірено жодного будинку' }); for (const h of r.holes) c.put('far_cut', Object.assign({ device: dev, spot: r.spot }, h)); } }
      /* stream_seams (26.12, квадрати, крок 3 «підвантаження на ходу без швів і екранів завантаження»): герой їде машиною (25 м/с, кадри ПК 60/с, телефон 30/с) колом і діагоналями через усю карту (межі — з будинків міста, не точками).
         Квадрат будується порціями за кадр (недобудований прихований, видно його прості коробки); біля героя не лишається квадратів без повних домів; квадрат не будується суцільним шматком (новий будинок не починається, коли порція кадру вичерпана) */
      { const ss = JSON.parse(await c.g.page.evaluate((mob) => new Promise(res => { const G = __game, D = G.D, T = window.__tiles, out = { frames: 0, built0: 0, built: 0, gaps: [], partial: [], one: [], sl: null };
          if (!T) { out.broken = 'немає __tiles — підвантаження квадратів не перевірено'; res(JSON.stringify(out)); return }
          let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const b of D.b) { if (b.part || !b.p || !b.p.length) continue; const [x, z] = b.p[0]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
          const ix = (x1 - x0) * .12, iz = (z1 - z0) * .12; const A = [x0 + ix, z0 + iz], B = [x1 - ix, z0 + iz], C = [x1 - ix, z1 - iz], E = [x0 + ix, z1 - iz], route = [A, C, B, E, A, B, C, E, A];
          const fps = mob ? 30 : 60, step = 25 / fps, SEAM = mob ? 180 : 250, sv = G.P.position.clone(); T.TLS.one.length = 0; const sl0 = T.TLS.sl.length; out.built0 = T.TLS.n;
          G.P.position.set(A[0], __TH(A[0], A[1]), A[1]); T.tick(true); const nb = T.TLS.n; let seg = 0, s = 0, n = 0;
          const run = () => { const t1 = performance.now(); while (performance.now() - t1 < 40) { if (seg + 1 >= route.length) { const a = T.TLS.sl.slice(sl0).sort((p, q) => q - p); out.sl = { n: a.length, max: Math.round(a[0] || 0), p99: Math.round(a[Math.floor(a.length * .01)] || 0), p90: Math.round(a[Math.floor(a.length * .1)] || 0), bud: T.bud() }; out.built = T.TLS.n - nb; out.one = T.TLS.one.slice(0, 10);
                G.P.position.copy(sv); T.tick(true); res(JSON.stringify(out)); return }
              const [ax, az] = route[seg], [bx, bz] = route[seg + 1], L = Math.hypot(bx - ax, bz - az), k = Math.min(1, s / L), x = ax + (bx - ax) * k, z = az + (bz - az) * k; G.P.position.set(x, __TH(x, z), z); T.tick(); out.frames++; n++; s += step; if (s > L) { seg++; s = 0; }
              const tb = T.cur(); if (tb && tb.bs) { if (tb.bs.parts.some(o => o.visible)) out.partial.length < 10 && out.partial.push({ tile: tb.k, why: 'недобудований квадрат уже видно (частини без решти)' }); if (tb.lm && !tb.lm.visible) out.partial.length < 10 && out.partial.push({ tile: tb.k, why: 'поки квадрат будується, його прості коробки сховані — дірка' }); }
              if (n % 15 === 0) for (const t of T.TLQ.values()) { if (!t.fns.length || t.objs) continue; const d = Math.hypot(t.cx - x, t.cz - z); if (d < SEAM && out.gaps.length < 20) out.gaps.push({ tile: t.k, x: Math.round(x), z: Math.round(z), d: Math.round(d) }); } }
            setTimeout(run, 0) }; run() }), dev !== 'ПК'));
        info['stream_seams_' + dev] = { frames: ss.frames, built: ss.built, slices: ss.sl };
        if (ss.broken) c.put('test_broken', { step: 'stream_seams', error: dev + ': ' + ss.broken }); else if (ss.built < 20) c.put('test_broken', { step: 'stream_seams', error: dev + ': на маршруті побудовано лише ' + ss.built + ' квадратів' });
        for (const q of ss.gaps || []) c.put('stream_seams', { device: dev, why: 'квадрат ' + q.tile + ' за ' + q.d + ' м від героя ще без повних домів (лише коробки)', x: q.x, z: q.z });
        for (const q of ss.partial || []) c.put('stream_seams', Object.assign({ device: dev }, q));
        for (const q of ss.one || []) c.put('stream_seams', { device: dev, why: 'квадрат ' + q[0] + ': ' + q[2] + ' будинків за один кадр (' + q[1] + ' мс), не порціями' });
        if (ss.sl && ss.sl.p90 > 60) c.put('stream_seams', { device: dev, why: '90% порцій побудови довші за 60 мс (' + ss.sl.p90 + ' мс) — ривки на ходу' }); }
      /* mem_long (26.12, owl: «почему-то происходит перезагрузка во время игры», «Шел по карте»): телефон, два кола через усю карту — прибраний квадрат не тримає
         своїх обʼєктів поза сценою (раніше t.fine: +170 МБ масивів вершин за відрізок, 210 → 1025 МБ, Safari вбивав вкладку); пам'ять після кіл не більша, ніж до них — tools/test/pamyat.lib.mjs */
      if (dev === 'телефон') { const pm = await checkPamyat(c.g.page, 'телефон'); info.mem_long = pm.info.loops;
        for (const it of pm.items) if (it.broken) c.put('test_broken', { step: 'mem_long', error: it.broken }); else c.put('mem_long', Object.assign({ device: dev }, it)); }
      /* pause_menu (22.12, owl «Наведи порядок в меню»): усі пункти на місці й працюють, без прокрутки, під палець — tools/test/pause-menu.lib.mjs */
      for (const it of await checkPauseMenu(c.g.page, dev === 'ПК' ? 'pc' : 'mob')) c.put('pause_menu', Object.assign({ device: dev }, it));
      /* sumka (23.12, owl «Делай всё»): покупки из сумки — в руке не в теле, фонарик не сквозь стену, самокат не по проезжей части, еда, одежда, подарок, урна, сдача, полка, телефон, карта, снимок — tools/test/sumka.lib.mjs */
      for (const it of await checkSumka(c.g.page, dev === 'ПК' ? 'pc' : 'mob')) c.put('sumka', Object.assign({ device: dev }, it));
      /* sohr (28.12, owl «Сохранение игры»): уход со страницы пишет сразу, версия формата, доставка и метка GPS, битое сохранение, поля новой версии, заполненная память — tools/test/sohr.lib.mjs (перезагрузки — sohr.mjs в ship.sh) */
      for (const it of await checkSohr(c.g.page, dev === 'ПК' ? 'pc' : 'mob')) c.put('sohr', Object.assign({ device: dev }, it));
      /* zabory (23.12, owl: «забор по щиколотку, а перепрыгнуть нет возможности», «в некоторых местах его вообще нету») — блокує виклад */
      for (const it of await checkZabory(c.g.page, dev === 'ПК' ? 'pc' : 'mob')) c.put('zabory', Object.assign({ device: dev }, it));
      /* free_late (26.12, «проверь как это будет в работе»): у грі (без ?nofree) після завантаження копії текстур звільняються, на їх місці заглушка {width,height}.
         Фото фасадів і трави домальовуються пізніше — тоді заглушка не має йти на відеокарту (texImage2D падав, глуха стіна аттика лишалась порожньою). Тут: звільнити, домалювати всі пізні текстури ще раз, 3 кадри */
      { const nE = c.g.errors.length, nC = c.g.consoleErrors.length; const fl = await c.g.page.evaluate(() => new Promise(res => { if (!window.__free || !window.__lateTex) { res({ broken: 'немає __free або __lateTex' }); return } __free(); let f = 0; const k = () => { if (++f === 3) for (const fn of __lateTex) fn(); if (f < 7) requestAnimationFrame(k); else res({ late: __lateTex.length, freed: window.__freed }) }; requestAnimationFrame(k) }));
        info['free_late_' + dev] = fl; if (fl.broken) c.put('test_broken', { step: 'free_late', error: dev + ': ' + fl.broken });
        for (const e of c.g.errors.slice(nE).concat(c.g.consoleErrors.slice(nC))) if (!/net::ERR_|Failed to load resource/.test(e)) c.put('code_errors', { where: 'після звільнення пам\'яті й пізніх текстур (' + dev + ')', error: e.slice(0, 400) }); }
      /* mem_tiles (28.12, owl: «почему-то перезагружается игра», телефон біля «Нікольського»): після звільнення пам'яті (__free, як у грі) квадрати, підвантажені на ходу,
         не тримають копій вершин і полотен текстур, що вже на відеокарті (раніше лише місто з завантаження — +110 МБ біля «Нікольського») — tools/test/pamyat-kvadraty.lib.mjs */
      { const kv = await checkKvadraty(c.g.page); info['mem_tiles_' + dev] = kv.info;
        for (const it of kv.items) if (it.broken) c.put('test_broken', { step: 'mem_tiles', error: dev + ': ' + it.broken }); else c.put('mem_tiles', Object.assign({ device: dev }, it)); }
      /* announce, snd_recover (01.01, owl 30.12 «Звук все равно пропадает», «Нету озвучки станций») — tools/test/zvuk.lib.mjs */
      if (!process.env.PD_ONLY || /announce|snd_recover/.test(process.env.PD_ONLY)) { const zv = await checkZvuk(c.g.page, dev); info['zvuk_' + dev] = zv.info;
        if (zv.broken) c.put('test_broken', { step: 'announce', error: dev + ': ' + zv.broken }); for (const it of zv.items) c.put(it.kind, Object.assign({ device: dev }, it)); }
      if (r.q !== 'high') c.put('test_broken', { step: 'perf', error: dev + ': якість не «висока» (' + r.q + ') — замір не найгірший' });
      if (dev === 'телефон' && r.mob !== true) c.put('test_broken', { step: 'perf', error: 'телефон не визначився (MOB=false) — порог телефону не перевірено' });
    };
    const streamPart = async c => {
    // потоковий режим (як у грі): будівлі не злиті, дрібні частини ховаються за відстанню — «висять здалеку» перевіряємо ще й тут
    c.g = await openGame(url, { query: '?check&nofree&noao' });
    await c.g.page.evaluate(() => { document.querySelectorAll('[data-lp]').forEach(e => e.remove()); begin(null, 'derzh'); window.__perfStart = [__game.P.position.x, __game.P.position.z]; window.__only = ['float_far']; });
    await c.g.page.waitForTimeout(5000);
    const rs = JSON.parse(await c.g.page.evaluate(fs.readFileSync(path.join(here, 'predeploy.page.js'), 'utf8')));
    for (const it of (rs.checks.floating_far || { items: [] }).items) c.put('floating_far', Object.assign({ mode: 'потоковий' }, it));
    for (const it of (rs.checks.test_broken || { items: [] }).items) c.put('test_broken', it);
    info.far_checked_stream = rs.info.far_checked;
    /* ---- perf: тормоза на ПК 21.12 (347 повних Тесл з тінями, ~6 млн трикутників). Трикутники в кадрі (максимум за 10 кадрів) біля «Держпрому»
       і з камерою на центр карти — ПК 1600×900 до 2,0 млн, телефон 390×844 (UA iPhone) до 1,5 млн (пороги — власник 21.12); детальних припаркованих
       Тесл не більше, ніж їх ближче 160 м; якість примусово «висока» (тіні, повний масштаб) — авто-якість у безголовому Chrome сама падає до «низької» і ховала тіні (22.12: було 1,68 млн замість 2,42) (телефон 90 м); далекі Тесли без тіней; Тесла в русі далі порогу — проста ---- */
    /* частини прогону йдуть по черзі, одна гра в пам'яті за раз: (1) перевірки (без потоку) → (2) потоковий режим: «висять здалеку» + «Тормоза» ПК на тій самій
       завантаженій грі (вікно 1600×900, без перезавантаження) → (3) «Тормоза» телефон (окреме завантаження: інший браузер-ідентифікатор). Було 4 завантаження гри, стало 3 (власник 22.12) */
      await perfOne(c, 'ПК', { width: 1600, height: 900 }, null, PERF.pc);
    };
    const phonePart = async c => { await perfOne(c, 'телефон', { width: 390, height: 844 }, IPH, PERF.mob); };
    /* shader_webgl1 (28.12, найдено при работе над картинкой): на WebGL1 (старые телефоны) шейдер земли не собирался — индекс массива nkP[j] не счётчиком цикла
       (GLSL ES 1.0 так нельзя), и гра малювала лише 3 програми. Тепер кожна викладка вантажить гру на телефоні з вимкненим WebGL2: будь-яка помилка шейдера — блокує */
    const webgl1Part = async c => {
      c.g = await openGame(url, { query: '?check&nofree', viewport: { width: 390, height: 844 }, userAgent: IPH, isMobile: true, webgl1: true, lowMem: true });
      await c.g.page.evaluate(() => { document.querySelectorAll('[data-lp]').forEach(e => e.remove()); begin(null, 'derzh'); });
      await c.g.page.waitForTimeout(8000);
      /* ніч і сніг (28.12): нічні шейдери — конуси світла під ліхтарями, світло у вікнах, туман із сяйвом сонця — збираються лише коли видно, тож вмикаємо ніч у тому ж старому телефоні */
      await c.g.page.evaluate(() => { try { __game.S.t = 20 * 60; window.__wx && __wx.set && __wx.set('snow'); } catch (e) { } });
      await c.g.page.waitForTimeout(5000);
      const st = await c.g.page.evaluate(() => ({ gl2: __game.R.capabilities.isWebGL2, progs: __game.R.info.programs.length, kao: window.__kao ? !!window.__kao.done : null, cones: window.__noch ? __noch().cones : null }));
      info.webgl1 = st;
      if (st.gl2) c.put('test_broken', { step: 'webgl1', error: 'WebGL2 не вимкнувся — WebGL1 не перевірено' });
      for (const e of c.g.consoleErrors) if (/shader error|not compiled|ERROR: \d/i.test(e)) c.put('shader_webgl1', { error: e.slice(0, 300) });
      for (const e of c.g.errors) if (!/net::ERR_|Failed to load resource/.test(e)) c.put('code_errors', { where: 'WebGL1 (старий телефон)', error: String(e).slice(0, 300) });
    };
    /* mem_tp (30.12, owl: «перезагрузилась игры, когда телепорт дал на бекетова», «проверь почему она все время возвращается»): телефон, гра як у гравця
       (без ?nofree), телепорт по сітці всієї карти й на «Архітектора Бекетова»; абсолютні межі пам'яті гри (JS + відеокарта) — BUDGET у pamyat-teleport.lib.mjs.
       Блокує: перевищення межі, тест не дійшов до кінця, помилки коду під час телепортів. */
    const memTpPart = async c => {
      c.g = await openGame(url, { query: '?check&noao', viewport: { width: 390, height: 844 }, userAgent: IPH, isMobile: true, init: [GPU_HOOK] });
      await c.g.page.evaluate(() => { document.querySelectorAll('[data-lp]').forEach(e => e.remove()); begin(null, 'derzh'); });
      await c.g.page.waitForTimeout(8000);
      const r = await checkTeleport(c.g.page);
      info.mem_tp = { start: r.info.start, end: r.info.end, peak: r.info.peak, live: r.info.live, notDone: r.info.pts.filter(p => p.notDone).length, pts: r.info.pts.length };
      for (const it of r.items) if (it.broken) c.put('test_broken', { step: 'mem_tp', error: it.broken }); else c.put('mem_tp', { device: 'телефон', why: it.why });
      for (const e of c.g.errors) if (!/net::ERR_|Failed to load resource/.test(e)) c.put('code_errors', { where: 'телепорти по карті (телефон)', error: String(e).slice(0, 300) });
    };
    /* усі частини разом (черга pool вище). Окремі тести ship.sh у браузері (--job "назва=команда", напр. sohr.mjs) — у тій самій черзі: свій процес, лог у теці звіту */
    const extJob = (nm, cmd) => async c => { const { spawn } = await import('node:child_process'); const log = path.join(outDir, 'job-' + nm.replace(/[^\w.-]+/g, '_') + '.log');
      const code = await new Promise(r => { const fd = fs.openSync(log, 'w'); c.child = spawn('bash', ['-c', cmd], { cwd: repo, stdio: ['ignore', fd, fd], detached: true, env: process.env }); c.child.on('exit', (cd, sig) => { fs.closeSync(fd); r(sig ? 'signal ' + sig : cd); }); });
      c.child = null; const tail = fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).slice(-8).join(' | ').slice(-700);
      if (code !== 0) { if (CRASH.test(tail)) throw new Error('Target crashed — ' + tail.slice(-200)); c.put('ship_tests', { test: nm, exit: code, log, tail }); } };
    const JOBLIST = []; for (let i = 0; i < process.argv.length; i++) if (process.argv[i] === '--job') { const v = process.argv[i + 1] || '', e = v.indexOf('='); if (e > 0) JOBLIST.push([v.slice(0, e), v.slice(e + 1)]); }
    /* mem — пік частини в МБ (заміри 29.12: «перевірки» до 6,3 ГБ, потік + ПК до 5,0, телефон до 3,8, WebGL1 2,3) */
    const L = [];
    if (PART !== 'stream' && PART !== 'webgl1' && PART !== 'memtp') { L.push({ name: 'перевірки 1', mem: 6400, s: 1000, fn: c => checksPart(1, c) }); L.push({ name: 'перевірки 3 (метро, ноги героя)', mem: 6400, s: 900, fn: c => checksPart(3, c) }); L.push({ name: 'перевірки 2 (дірки в землі)', mem: 5400, s: 340, fn: c => checksPart(2, c) }); }
    if (PART !== 'checks' && PART !== 'webgl1' && PART !== 'memtp') { L.push({ name: 'потік + «Тормоза» ПК', mem: 5100, s: 880, fn: streamPart }); L.push({ name: '«Тормоза» телефон', mem: 3900, s: 500, fn: phonePart }); }
    if (PART === 'all' || PART === 'webgl1') L.push({ name: 'WebGL1 телефон', mem: 2300, s: 100, fn: webgl1Part });
    /* пам'ять при телепорті — окремо, після всіх частин (нижче): 30.12 поруч із 2 іншими Chrome на 4 ядрах квадрати будувались у рази повільніше,
       28 з 31 точок не довантажились за 60 с; добудова силоміць завищувала пік (1483 МБ). Сам Chrome — як на телефоні гравця */
    /* --job "назва@МБ=команда" або "назва@МБ@с=команда": МБ — пік пам'яті тесту (sohr.mjs з перезавантаженнями — до 7,2 ГБ), без @ — 2500; с — скільки йде (черговість), без — 890 */
    for (const [raw, cmd] of JOBLIST) { const m = raw.match(/^(.*?)@(\d+)(?:@(\d+))?$/), nm = m ? m[1] : raw; L.push({ name: nm, mem: m ? +m[2] : 2500, s: m && m[3] ? +m[3] : 890, fn: extJob(nm, cmd) }); }
    /* s — черговість: «перевірки 1» першою (найбільше видів перевірок — з --fail-fast найшвидше зупиняє на помилці, 7 хв), далі найдовші
       (метро 15 хв, sohr.mjs 14 хв, потік 15 хв), щоб наприкінці не лишалась одна довга частина: 29.12 sohr.mjs ішов останнім сам — прогін 57 хв */
    L.sort((a, b) => b.s - a.s);
    await pool(L);
    if ((PART === 'all' || PART === 'memtp') && !stopAll) await part('пам\'ять при телепорті (телефон, окремо)', memTpPart);
    if (L.some(j => j.name.startsWith('перевірки')) && !ONLY && !stopAll) for (const k of stepsSeen) if (!stepsRan.has(k)) put('test_broken', { step: k, error: 'крок не виконався в жодній частині «перевірок»' });
    info.steps_part2 = CHECKS2; info.steps_part3 = CHECKS3;
    browserOk = !Object.values(info.parts).some(q => q.error); if (!browserOk) info.browser_error = Object.entries(info.parts).filter(([, q]) => q.error).map(([n, q]) => `Частина «${n}»: ${q.error}`).join('; ');
    /* car_jam (затор): машини міста ганяються 150 с після всіх інших кроків, і затор буває випадковим (23.12 зупинив дві готові викладки — Corolla, тролейбус).
       Знайшовся понад допуск — повтор один раз на новому Chrome з новим завантаженням гри, лише крок car_jam. Затор повторився — викладку зупиняє (знахідки обох
       прогонів у звіті, attempt 1 і 2); повтор чистий — не зупиняє, перший затор лишається у звіті (info.car_jam_first). Перевірку не послаблено: той самий крок, той самий поріг */
    if ((PART === 'all' || ONLY) && !stopAll && overAllow('car_jam')) {
      const first = checks.car_jam; delete checks.car_jam;
      info.car_jam_first = { items: first.items.map(it => Object.assign({ attempt: 1 }, it)), info: info.car_jam };
      console.error(`Затор (car_jam): ${first.n} — повтор на новому Chrome`);
      await part('затор, повтор', async c => {
        const res = await checksPart('jam', c);
        info.car_jam_retry = res.info.car_jam || null;
        for (const it of (res.checks.test_broken || { items: [] }).items) c.put('test_broken', Object.assign({ attempt: 2 }, it));
        if (!res.info.steps_ran.includes('car_jam')) c.put('test_broken', { step: 'car_jam', error: 'повтор затору не виконав крок car_jam' });
        const again = (res.checks.car_jam || { items: [] }).items;
        if (again.length) { for (const it of info.car_jam_first.items) c.put('car_jam', it); for (const it of again) c.put('car_jam', Object.assign({ attempt: 2 }, it)); }
        info.car_jam_repeated = again.length > 0;
      });
    }
  } catch (e) {
    info.browser_error = String(e && e.message || e).slice(0, 800);
  } finally { clearInterval(memAllT); info.mem_peak_all_mb = memPeakAll; info.wall_s = Math.round((Date.now() - T00) / 1000); for (const c of live) { try { c.g && await c.g.browser.close(); } catch (e) {} } srv.close(); }
}
fs.rmSync(tmp, { recursive: true, force: true });

/* ---------- 3. Висновок ---------- */
/* допуск за МІСЦЯМИ (known.json → places): відома знахідка — та, що в межах 1 м від записаного місця; нова (не з переліку) зупиняє викладку, навіть якщо загальне число не зросло */
const newAt = {}; for (const k in places) { const L = places[k] || []; const items = (checks[k] || { items: [] }).items; newAt[k] = items.filter(it => !(typeof it.x === 'number' && L.some(q => Math.abs(q[0] - it.x) <= 1 && Math.abs(q[1] - it.z) <= 1))); }
const rows = []; let fail = false;
for (const k of [...GATING, ...['bumps', 'buried', 'onroad'].filter(k => !GATING.includes(k))]) {
  const n = checks[k] ? checks[k].n : 0, allow = base[k] || 0, gate = GATING.includes(k);
  const nNew = newAt[k] ? newAt[k].length : 0; const bad = gate && (n > allow || nNew > 0); if (bad) fail = true;
  rows.push({ k, name: NAMES[k] || k, n, allow: newAt[k] ? allow + ' (місця)' : allow, status: !gate ? (n ? 'warn' : 'ok') : bad ? 'FAIL' : 'ok', new_places: nNew || undefined });
}
if (!browserOk && !checks.code_errors) fail = true;
/* частина прогону впала й не відновилась (23.12: «Тормоза» телефон упала на тесті заборів, а звіт казав «Можно выкладывать» — перевірки телефону не дійшли) */
/* --fail-fast зупинив частини: звіт неповний, викладку зупинено (знахідка, що зупинила, — у таблиці) */
if (Object.values(info.parts || {}).some(q => q && q.stopped)) fail = true;
for (const [n, q] of Object.entries(info.parts || {})) if (q && q.error) { fail = true; (checks.test_broken = checks.test_broken || { n: 0, items: [] }); checks.test_broken.items.push({ step: n, error: q.error }); checks.test_broken.n++; }
if (PART !== 'all' || process.env.PD_ONLY) fail = true; /* часткова перевірка — не дозвіл на викладку */
const report = { ok: !fail && browserOk, rows, info, checks };
fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 1));
let md = `# Автотесты перед выкладкой\n\n${report.ok ? 'Можно выкладывать.' : 'Выкладка остановлена.'}${Object.values(info.parts || {}).some(q => q && q.stopped) ? ' Остановлено на первой ошибке: проверено не всё (не проверенные части — ниже).' : ''}\n\n| Проверка | Найдено | Допуск | Итог |\n|---|---|---|---|\n`;
for (const r of rows) md += `| ${r.name} | ${r.n}${r.new_places ? ' (нових місць: ' + r.new_places + ')' : ''} | ${r.allow} | ${r.status} |\n`;
if (info.parts && Object.keys(info.parts).length) { md += `\n## Частини прогону (кожна — свій Chrome; разом ${info.wall_s ?? '?'} с, одночасно до ${info.pool ? info.pool.jobs : 1}, пам'ять усіх Chrome до ${info.mem_peak_all_mb ?? '?'} МБ)\n`; for (const [n, q] of Object.entries(info.parts)) md += `- ${n}: ${q.not_started ? 'не починалась' : (q.s ?? '?') + ' с' + (q.at != null ? ' (з ' + q.at + ' с)' : '') + (q.mem_peak_mb != null ? `, пам'ять усіх Chrome за цей час до ${q.mem_peak_mb} МБ` : '')}${q.attempt > 1 ? ', з другої спроби' : ''}${q.error ? ' — ' + q.error : ''}${q.stopped ? ' — ' + q.stopped : ''}\n`; for (const r of info.retries || []) md += `- повтор «${r.part}»: ${r.error}\n`; }
if (info.car_jam_first) { md += `\n## Затор машин: повтор на новому Chrome\n`; md += info.car_jam_repeated ? `Затор повторився — викладку зупинено (знахідки обох прогонів нижче, attempt 1 і 2).\n` : `У першому прогоні ${info.car_jam_first.items.length}, у повторі 0 — випадковий, викладку не зупиняє. Перший прогін:\n`; if (!info.car_jam_repeated) for (const it of info.car_jam_first.items.slice(0, 10)) md += '- ' + JSON.stringify(it) + '\n'; }
for (const k in newAt) if (newAt[k].length) { md += `\n## Нові місця, яких немає в known.json → places.${k} (${newAt[k].length})\n`; for (const it of newAt[k].slice(0, 20)) md += '- ' + JSON.stringify(it) + '\n'; }
if (!browserOk) md += `\nБраузерная часть не выполнена: ${info.browser_error || 'из-за ошибок кода выше'}\n`;
for (const r of rows) if (r.n) { md += `\n## ${r.name} (${r.n})\n`; for (const it of checks[r.k].items.slice(0, 15)) md += '- ' + JSON.stringify(it) + '\n'; if (r.n > 15) md += `- … ещё ${r.n - 15}, все в report.json\n`; }
fs.writeFileSync(path.join(outDir, 'report.md'), md);
console.log(rows.map(r => `${r.status.padEnd(4)} ${String(r.n).padStart(5)}  ${r.name}`).join('\n'));
console.log(`Звіт: ${path.join(outDir, 'report.md')} · ${report.ok ? 'OK' : 'ЗУПИНЕНО'}`);
process.exit(report.ok ? 0 : browserOk || checks.code_errors ? 1 : 2);
