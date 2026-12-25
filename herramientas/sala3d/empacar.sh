#!/bin/sh
# Arma los webp de los objetos de curso (repisa de Avance y modo plano): empacar.sh <carpeta de objetos.py>
set -e; D="$(cd "$(dirname "$0")/../.." && pwd)/app/sala/objetos"; mkdir -p "$D"
for f in "$1"/*-00.png; do convert "$f" -quality 82 -define webp:method=6 "$D/$(basename "$f" -00.png).webp"; done; du -sh "$D"
