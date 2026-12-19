#!/bin/sh
# Render tools/og.html to assets/og.jpg (1200x630). Run from src/.
CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
OUT="$(cygpath -w "$PWD/tools/og-raw.png")"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --virtual-time-budget=8000 --allow-file-access-from-files \
  --screenshot="$OUT" "file:///$(cygpath -m "$PWD/tools/og.html")" 2>/dev/null
python -c "from PIL import Image; im=Image.open('tools/og-raw.png').convert('RGB'); print(im.size); im.save('assets/og.jpg', quality=86, optimize=True, progressive=True)"
ls -la assets/og.jpg
