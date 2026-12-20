# сборка и выкладка: ship.sh "сообщение"
set -e
cd /home/claude/kharkiv-gorod
python3 tools/modules.py split /home/claude/proj/game/index.html src; rm -f src/index.html; cp /home/claude/proj/game/city.json src/city.json; cp /home/claude/tools/check.js /home/claude/tools/check.py /home/claude/tools/views.py tools/test/ 2>/dev/null||true; cp /home/claude/proj/tools/osm2json.py /home/claude/proj/tools/routes.py tools/
python3 build.py; cp index.html /home/claude/Kharkiv-gorod.html
# автотести перед викладкою (tools/test/README.md): знайшли порушення або не змогли запуститися — нічого не комітимо й не викладаємо
for t in tools/test/touch-logic.cjs tools/test/car-collision.cjs; do node $t || { echo "Викладку зупинено тестом $t"; exit 1; }; done
BL=""; [ -f tools/test/known.json ] && BL="--baseline tools/test/known.json"
node tools/test/predeploy.mjs $BL --out /tmp/predeploy || { echo "Викладку зупинено автотестами: звіт /tmp/predeploy/report.md"; exit 1; }
git add -A
git -c user.name="owl-88" -c user.email="owl-88@users.noreply.github.com" commit -q -m "$1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013dyCczJGfgVQKySd8VTBVf"
git -c push.negotiate=true push -q 2>&1 | tail -1
git log --oneline | head -1
