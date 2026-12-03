#!/usr/bin/env bash
# Takes the screenshots: headless Chrome opens game/index.html?shot=<scene>, then the 1280x720 canvas
# is cut out and saved as JPEG. Usage: bash tools/shoot.sh <outdir> scene:file ...
set -eu
OUT="$1"; shift
HERE="$(cd "$(dirname "$0")/.." && pwd -W 2>/dev/null || pwd)"
CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
PROFILE="${TEMP:-/tmp}/longbend-chrome"
mkdir -p "$OUT"
for pair in "$@"; do
  scene="${pair%%:*}"; file="${pair#*:}"
  png="$(cd "$OUT" && pwd -W)/$file.png"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$PROFILE" --allow-file-access-from-files \
    --window-size=1280,900 --virtual-time-budget=8000 --screenshot="$png" "file:///$HERE/game/index.html?shot=$scene" 2>/dev/null
  python -c "
from PIL import Image
im = Image.open(r'$png').convert('RGB').crop((0, 0, 1280, 720))
im.save(r'$(cd "$OUT" && pwd -W)/$file.jpg', quality=86, optimize=True)
" && rm -f "$png"
  ls -la "$OUT/$file.jpg"
done
