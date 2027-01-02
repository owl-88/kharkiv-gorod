# Источники и авторы

Полный список фото и данных — в игре (меню «Источники и авторы», массив `CREDITS` в `src/js/08-ui-hero.js`).

## 3D-модели людей (`models/people/`)

- Тела, глаза, брови и причёски: Quaternius, «Universal Base Characters» — CC0 1.0 — https://quaternius.com/packs/universalbasecharacters.html
- Движения (ходьба, бег, стойка, сидение, разговор, удары, падение и др.): Quaternius, «Universal Animation Library» — CC0 1.0 — https://quaternius.com/packs/universalanimationlibrary.html

Модели упрощены (меньше треугольников), движения перенесены на скелет персонажей скриптом; одежда, шапки, телефоны и сумки сделаны в коде игры.

Файлы взяты из открытых копий этих наборов на GitHub (CC0 разрешает любое использование).

## Детали фасадов типовых домов (`src/js/03k-kit.js`)

- Карниз с модульонами, клинчатая перемычка окна с замковым камнем, портал входа, рама витрины: Quaternius, «Downtown City MegaKit» (Standard) — CC0 1.0 — https://quaternius.com/packs/downtowncitymegakit.html

Взята только форма деталей (без текстур и цветов набора), цвет — от штукатурки дома. Ставятся лишь на типовые дома без фото и данных; настоящие узнаваемые дома не тронуты. Файлы — из открытой копии набора на GitHub, перевод в данные игры — `tools/kit/`.

## 3D-модель легковой машины (`models/cars/`)

- Tesla Model 3 (кузов, детали, стёкла, фары, колёсный диск с шиной и их текстуры): Cyberbotics, симулятор Webots — CC BY 4.0 — https://github.com/cyberbotics/webots/tree/master/projects/vehicles/protos/tesla
- Tesla Model Y (упрощена до ~12,6 тыс. треугольников, колёса отделены): «2021 Tesla Model Y» by tonielpro520 (sketchfab.com/tonielpro520) — CC BY 4.0 — https://sketchfab.com/3d-models/2021-tesla-model-y-59e2ead369984b1a85c800ff6cf6789d
- Chevrolet Cruze (упрощена, колёса отделены): «Chevrolet Cruze 2011» by ALEX .STD (sketchfab.com/alexnazario63) — CC BY 4.0 — https://sketchfab.com/models/c532af3fb6c74b7bb4a85cec6cd48e33
- Toyota Corolla E180 (упрощена, без салона, колёса отделены): «2014 Toyota Corolla E180 EU (with interior)» by Armored Wave (sketchfab.com/armoredwave) — CC BY 4.0 — https://sketchfab.com/3d-models/2014-toyota-corolla-e180-eu-with-interior-36f95efb0585464cae43a25a3b3392e8
- Honda CR-V (упрощена, колёса отделены): «2025 Honda CR-V 1.5 VTEC Turbo CVT» by Palma123 JAAT (sketchfab.com/palma123.jaat) — CC BY 4.0 — https://sketchfab.com/3d-models/2025-honda-cr-v-15-vtec-turbo-cvt-91c6673859444597bf006a0ef8570005
- Toyota RAV4 (упрощена, колёса вырезаны и заменены цилиндрами по форме оригинала): «2023 Toyota RAV4 GR-S» by Nazh Design ✔ (sketchfab.com/NazhDesign) — CC BY 4.0 — https://sketchfab.com/3d-models/2023-toyota-rav4-gr-s-5d2b87c956a74a1cb9cd53f434e5f1ce
- Kia Sportage NQ5 (упрощена, колёса вырезаны из кузова): «Carro KIA Sportage Xnova360» by xnova360 (sketchfab.com/xnova360) — CC BY 4.0 — https://sketchfab.com/3d-models/carro-kia-sportage-xnova360-212016fe1b8b47fda3d0c30e1a22af2f
- Audi A5 (кузов, диск и шина; упрощена, без салона) и колёса фургона Sprinter: Project Chrono, data/vehicle/audi — BSD-3-Clause — https://github.com/projectchrono/chrono
- Mercedes-Benz Sprinter (фургон; упрощён, без салона): Cyberbotics, Webots, projects/vehicles/protos/mercedes_benz — Apache 2.0 — https://github.com/cyberbotics/webots/tree/master/projects/vehicles/protos/mercedes_benz

Изменения: модель переведена в данные игры скриптом `tools/cars/convert.py` (повёрнута под оси игры, нормали пересчитаны, текстуры уменьшены и совмещены с затенением, синие задние фонари перекрашены в красные). Цвет кузова задаёт игра. Пока модель грузится или если её отключить (`?nocar3`), показывается простая форма машины из кода игры.

## 3D-модель кота (`models/animals/`)

- Кот с анимациями (ходьба, бег, сидит, лежит, спит, ест, мяукает): Vuena, «Free Low Poly Animals» — CC0 1.0 — https://github.com/Vuena/free-low-poly-animals-cc0 (коммит 5193189)

Изменения: модель переведена в данные игры скриптом `tools/animals/convert.py` (две детальности: 7188 и 2452 треугольника, движения 15 кадров в секунду, текстура уменьшена). Окрасы (рыжий, серый, чёрный, белый, трёхцветный) нарисованы для игры. Котов, бабушек у подъездов, лавки, прилавки и ёлочные базары ставит `src/js/07e-dvory.js`; лавки и прилавки сделаны в коде игры. Отключить: `?nodvory`.

## Лиственные деревья, кора, листва и трава (`models/trees/`, `src/js/00a-eztree.js`, `src/js/06a-eztree.js`)

- Генератор деревьев EZ-Tree: Daniel Greenheck (dgreenheck/ez-tree, коммит dcf309b) — MIT — https://github.com/dgreenheck/ez-tree. Перенесён на three.js r128 без изменения формы деревьев; текст лицензии MIT — в начале `src/js/00a-eztree.js`.
- Кора: ambientCG, Bark001 — CC0 1.0 — https://ambientcg.com/view?id=Bark001
- Листва (липа, клён, тополь): ambientCG, LeafSet023, LeafSet024, LeafSet025 — CC0 1.0 — https://ambientcg.com/view?id=LeafSet023
- Трава газонов летом: ambientCG, Grass004 — CC0 1.0 — https://ambientcg.com/view?id=Grass004

Текстуры уменьшены до 512 px, листва — только альфа-атлас цвета.

## Объявления в транспорте и метро (`voice/ann/`)

- Голос: модель Piper «uk lada x-low» (Michael Hansen / Rhasspy) — Apache 2.0 — https://github.com/rhasspy/piper/releases/tag/v0.0.2 ; данные голоса lada — Yehor Smoliakov, ukrainian-tts-datasets — Apache 2.0.

Файлы записаны скриптом `tools/ann.mjs` из фраз игры (остановки по данным карты, станции метро).

- Кроны деревьев: Meta и World Resources Institute, High Resolution Canopy Height Maps v2 (снимки 2018–2020) — CC BY 4.0 — https://dataforgood-fb-data.s3.amazonaws.com/ , квадрат 1203122133
- Дворовые постройки, которых нет в OSM: Microsoft Global ML Building Footprints — CDLA Permissive 2.0 — https://github.com/microsoft/GlobalMLBuildingFootprints , квадрат 120312213
