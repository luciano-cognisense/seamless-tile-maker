#!/usr/bin/env bash
# From the editor sources, package and replay both standalone Godot games.
# Dependencies: node, @napi-rs/canvas, ImageMagick, zip, unzip, Godot 4.
set -euo pipefail
cd "$(dirname "$0")/../.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
for stage in enseada farol; do
 src="experiments/w1_visual/$stage"
 name=Travessia;slug=m1_travessia;flag=--stage;prefix=w1-setor
 if [ "$stage" = farol ];then name=Farol;slug=m1_farol;flag=--farol;prefix=farol-;fi
 node "$src/stage.cjs"
 node experiments/render-bay.cjs "$work" 1 "$flag" --zip
 game="$work/$stage"
 mkdir -p "$game/hero"
 unzip -q "$work/$slug.zip" -d "$game"
 cp "$src/godot/"{jogar.gd,jogar.tscn,project.godot} "$src/LEIA-ME.txt" "$game/"
 node - "$game/hero" <<'JS'
const fs=require("fs"),skin=require("./playassets/protagonista.js"),dir=process.argv[2];
fs.writeFileSync(dir+"/protagonista.json", JSON.stringify(skin,null,2));
for(const id of Object.values(skin).flat())if(typeof id==="string")fs.copyFileSync("playassets/"+id+".webp",dir+"/"+id+".webp");
JS
 (
  cd "$game"
  magick "$slug/fundo/camada_00.png" -quality 95 "$slug/fundo/camada_00.webp"
  rm "$slug/fundo/camada_00.png"
  sed -i 's/camada_00.png/camada_00.webp/g' "$slug"/fases/*.tscn
  zip -qr "$work/${name}_Godot.zip" .
 )
 cp "$src/godot/prova.gd" "$game/"
 node "$src/test_level.cjs" "$game/routes.json"
 (
  cd "$game"
  godot --headless --editor --import --quit
  timeout 55 godot --headless --fixed-fps 60 -s prova.gd
 )
 cp "$work/${name}_Godot.zip" enseada/
 for i in {0..5};do
  cp "$work/$prefix$i.webp" exemplos/
  magick "$work/$prefix$i.webp" -resize 240x135 -quality 87 "exemplos/$prefix$i-thumb.webp"
 done
done
