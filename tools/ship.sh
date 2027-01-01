# сборка и выкладка: ship.sh "сообщение"
set -e
cd /home/claude/kharkiv-gorod
# лише з main (23.12: ship.sh запустили з гілки nyzki — тести пройшли, а push пішов не в main). Гілку спершу влий у main, потім ship.sh
BR=$(git rev-parse --abbrev-ref HEAD)
[ "$BR" = main ] || { echo "Викладку зупинено: ship.sh запущено з гілки «$BR», а не з main. Влий гілку в main (git checkout main && git merge $BR) і запусти ship.sh знову"; exit 1; }
# свіжий main перед збіркою й тестами: інакше push відхилять, якщо поки йшли тести, хтось виклав своє (23.12)
git pull -q --rebase --autostash origin main
# src/ — єдине джерело правок; стару копію /home/claude/proj/game/index.html більше не розкладаємо (вона затирала б src/ — 21.12)
python3 build.py
# автотести перед викладкою (tools/test/README.md): знайшли порушення або не змогли запуститися — нічого не комітимо й не викладаємо
for t in tools/test/touch-logic.cjs tools/test/car-collision.cjs tools/test/car-ev.cjs tools/test/crash-sound.cjs tools/test/car-sound.cjs tools/test/car-uturn.cjs tools/test/season-admin.cjs tools/test/hero-zapys.cjs tools/test/syuzhet.cjs tools/test/zagruzka.cjs tools/test/ped-razvod.cjs tools/test/ann-files.cjs; do node $t || { echo "Викладку зупинено тестом $t"; exit 1; }; done
BL=""; [ -f tools/test/known.json ] && BL="--baseline tools/test/known.json"
# повна перевірка (29.12, owl «Да, ускорить проверку»): частини predeploy і браузерні тести (sohr.mjs, start.mjs, interiors.mjs) йдуть ОДНОЧАСНО — кожна свій Chrome, скільки разом — за пам'яттю й ядрами;
# --fail-fast: перша знахідка понад допуск зупиняє решту (звіт каже, що не перевірено). Повний звіт без зупинки: PD_FULL=1 bash tools/ship.sh "…". По черзі, як раніше: PD_JOBS=1
# --job "назва@МБ@с=команда": МБ — пік пам'яті тесту (заміри 30.12), с — скільки йде; лог — /tmp/predeploy/job-*.log
export PLAYWRIGHT_CORE=${PLAYWRIGHT_CORE:-/tmp/pw/node_modules/playwright-core} THREE_JS=${THREE_JS:-/tmp/pw/node_modules/three/build/three.min.js}
FF="--fail-fast"; [ -n "$PD_FULL" ] && FF=""
# збереження гри (28.12): вийти й повернутися — гра з того ж місця; кілька перезавантажень сторінки (tools/test/sohr.mjs)
# начало истории и дом (29.12): камера после звонка за героем, старт у «Держпрома», «Где начать» без списка мест, подъезд дома по умолчанию, люди истории не пропадают, цель после поручений, жетоны не в фонтане, магазин поручения с вывеской; ПК и телефон (tools/test/start.mjs)
# квартира героя (30.12): відбиття шафи-купе й дзеркала ванної тільки поруч, вид з вікна з 4-го поверху з місця дому, квадрати біля дому не вивантажуються, світло вдень і ввечері різне, трикутники, кіт на дивані; ПК і телефон (tools/test/kvartira.mjs)
# перший запуск (31.12): новий гравець без збереження й зі старим kh-lang — без вибору мови, усе українською, назва «Харків. Незламне місто», 3D-модель героя вже в меню персонажа, квартира на iPad без втрати графіки (tools/test/perviy-zapusk.mjs)
# інтер'єри (29.12): у під'їзді й квартирі немає щілин у небо, двері з рамою й ручкою (не плоскі), немає двох поверхонь в одній площині (мерехтіння, як килим на підлозі), біля дверей дому — свій діалог, не магазин; вагон і станції метро — не більше відомих 25 (телефон 26); ПК і телефон (tools/test/interiors.mjs)
node tools/test/predeploy.mjs $BL $FF --out /tmp/predeploy \
  --job "сохранение (sohr.mjs)@3800@420=node tools/test/sohr.mjs" \
  --job "начало истории ПК (start.mjs)@3600@300=node tools/test/start.mjs" --job "начало истории телефон (start.mjs --mob)@2800@220=node tools/test/start.mjs --mob" \
  --job "интерьеры ПК (interiors.mjs)@3400@150=node tools/test/interiors.mjs" --job "интерьеры телефон (interiors.mjs --mob)@2500@120=node tools/test/interiors.mjs --mob" \
  --job "квартира героя ПК (kvartira.mjs)@3400@220=node tools/test/kvartira.mjs" --job "квартира героя телефон (kvartira.mjs --mob)@2600@180=node tools/test/kvartira.mjs --mob" \
  --job "первый запуск ПК (perviy-zapusk.mjs)@3600@260=node tools/test/perviy-zapusk.mjs" --job "первый запуск телефон (perviy-zapusk.mjs --mob)@2800@220=node tools/test/perviy-zapusk.mjs --mob" --job "первый запуск iPad (perviy-zapusk.mjs --ipad)@3000@240=node tools/test/perviy-zapusk.mjs --ipad" \
  || { echo "Викладку зупинено автотестами: звіт /tmp/predeploy/report.md"; grep -o '"browser_error":"[^"]*"' /tmp/predeploy/report.json 2>/dev/null | head -1; grep -A18 "Частини прогону" /tmp/predeploy/report.md 2>/dev/null; exit 1; }
# частини прогону: кожна — свій Chrome, коли почалась і скільки йшла; «Target crashed» — новий Chrome і повтор цієї частини один раз; пам'ять — у звіті
grep -A18 "Частини прогону" /tmp/predeploy/report.md 2>/dev/null
git add -A
git diff --cached --quiet || git -c user.name="owl-88" -c user.email="owl-88@users.noreply.github.com" commit -q -m "$1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013dyCczJGfgVQKySd8VTBVf"
git -c push.negotiate=true push -q || { echo "Не викладено: git push відхилено (на main нові коміти?) — зроби git pull --rebase і запусти ship.sh знову"; exit 1; }
git log --oneline | head -1
