#!/bin/bash
# Build parts, test them in a browser and make contact sheets: try.sh SERIES SHOTDIR part [part …]
set -e; cd "$(dirname "$0")/../.."; name=$1; dir=$2; shift 2; mkdir -p "$dir"
python3 tools/series/part.py "$name" "$@" || bad=1
slugs=$(python3 -c "d={};exec(open('tools/series/$name/series.py').read(),d);print(*[d['slugs'][int(i)-1] for i in '$*'.split()])")
acts=; [ -f "tools/series/$name/acts.js" ] && acts="--acts tools/series/$name/acts.js"
node tools/series/smoke.js --shots "$dir" $acts $slugs || bad=1
for s in $slugs; do python3 tools/series/sheet.py "$dir" 1280 "$dir/desk-$s.png" $s; python3 tools/series/sheet.py "$dir" 390 "$dir/phone-$s.png" $s; done
exit ${bad:-0}
