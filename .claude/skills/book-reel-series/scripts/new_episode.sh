#!/bin/bash
# From the series folder: bash .claude/skills/book-reel-series/scripts/new_episode.sh <book-slug>/<NN-episode-slug>
set -e
K="$(cd "$(dirname "$0")/.." && pwd)"; D="$1"
[ -n "$D" ] || { echo "usage: new_episode.sh <book-slug>/<NN-episode-slug>"; exit 1; }
[ ! -e "$D" ] || { echo "$D already exists, not touching it"; exit 1; }
mkdir -p "$D/tools" "$D/assets/lib" "$D/assets/fonts" "$D/renders"
cp "$K"/scripts/{voice,check_voice,sync}.py "$K"/template/{script.json,phonemes.json,index.template.html} "$D/tools/"
cp "$K"/template/assets/scenes.js "$D/assets/"
cp "$K"/template/lib/* "$D/assets/lib/"; cp "$K"/template/fonts/* "$D/assets/fonts/"
cat > "$D/package.json" <<'J'
{"name":"book-reel","private":true,"type":"module","scripts":{"check":"npx --yes hyperframes@0.10.84 check","render":"npx --yes hyperframes@0.10.84 render"}}
J
echo "created $D"
