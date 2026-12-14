#!/usr/bin/env bash
# Requires node with @napi-rs/canvas, ImageMagick, zip, unzip and Godot.
set -euo pipefail
cd "$(dirname "$0")/../../.."
src=experiments/w1_visual/farol
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
node "$src/stage.cjs"
node experiments/render-bay.cjs "$work" 1 --farol --zip
mkdir -p "$work/game/hero"
unzip -q "$work/m1_farol.zip" -d "$work/game"
cp "$src/godot/"{jogar.gd,jogar.tscn,project.godot} "$src/LEIA-ME.txt" "$work/game/"
node - "$work/game/hero" <<'JS'
const fs=require("fs"),skin=require("./playassets/protagonista.js"),dir=process.argv[2];
fs.writeFileSync(dir+"/protagonista.json", JSON.stringify(skin,null,2));
for(const id of new Set([...skin.run,skin.idle,skin.jump,skin.fall]))fs.copyFileSync("playassets/"+id+".webp",dir+"/"+id+".webp");
JS
(
 cd "$work/game"
 magick m1_farol/fundo/camada_00.png -quality 95 m1_farol/fundo/camada_00.webp
 rm m1_farol/fundo/camada_00.png
 sed -i 's/camada_00.png/camada_00.webp/g' m1_farol/fases/*.tscn
 zip -qr "$work/Farol_Godot.zip" .
)
cp "$src/godot/prova.gd" "$work/game/"
node "$src/test_level.cjs" "$work/game/routes.json"
(
 cd "$work/game"
 godot --headless --editor --import --quit
 godot --headless --fixed-fps 60 -s prova.gd
)
cp "$work/Farol_Godot.zip" enseada/
for i in {0..5};do
 cp "$work/farol-$i.webp" exemplos/
 magick "$work/farol-$i.webp" -resize 240x135 -quality 87 "exemplos/farol-$i-thumb.webp"
done
