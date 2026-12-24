#!/bin/sh
# Arma los webp de app/sala/ con lo renderizado: empacar.sh <carpeta de cuartos> <carpeta de giros>
set -e; D="$(cd "$(dirname "$0")/../.." && pwd)/app/sala"; mkdir -p "$D/cuartos" "$D/objetos"
for f in "$1"/*.png; do [ -e "$f" ] && convert "$f" -quality 70 -define webp:method=6 "$D/cuartos/$(basename "$f" .png).webp"; done
for f in "$2"/*-00.png; do c="$(basename "$f" -00.png)"; convert "$f" -quality 82 -define webp:method=6 "$D/objetos/$c.webp"
  [ "$(ls "$2/$c"-[0-9][0-9].png | wc -l)" = 24 ] && montage "$2/$c"-[0-9][0-9].png -background none -geometry +0+0 -tile 6x4 "$2/$c.miff" && convert "$2/$c.miff" -quality 62 -define webp:method=6 "$D/objetos/$c-giro.webp" && rm "$2/$c.miff"; done; du -sh "$D"
