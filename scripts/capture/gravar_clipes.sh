#!/usr/bin/env bash
# Grava os clipes do site no workspace isolado (revisoes/ws-capturas: git archive do commit, importado, com
# revisoes/ws-capturas/godot.sh usando o ambiente de build — sem a config nem os saves reais) (Movie Maker da Godot, 30 qps fixos) e converte cada um em MP4 H.264
# pelo Blender. Os quadros brutos (≈400 MB por clipe) são apagados logo depois da conversão. Nada toca o projeto
# principal nem os saves reais. Uso: scripts/capture/gravar_clipes.sh [clipe ...]
set -uo pipefail
WEB="$(cd "$(dirname "$0")/../.." && pwd)"
ILHA="$(cd "$WEB/.." && pwd)"
R="$ILHA/revisoes/ws-capturas"
C="$ILHA/revisoes/capturas-web"
CLIPS=("${@:-obra coleta habilidade aprender nado kraken barcos tempestade}")
mkdir -p "$C/videos" "$R/src/capturas_site"
: > "$C/.trackerignore"
cp "$WEB/scripts/capture/capturar_site.gd" "$WEB/scripts/capture/captura.tscn" "$R/src/capturas_site/"
for clip in ${CLIPS[@]}; do
  dir="$C/clips/$clip"
  rm -rf "$dir"; mkdir -p "$dir"
  (timeout 1500 "$R/godot.sh" --path "$R/src" --write-movie "$dir/q.png" --fixed-fps 30 \
      res://capturas_site/captura.tscn -- "$clip" "$dir" > "$C/clips/$clip.log" 2>&1)
  ini=$(grep -oE "CLIPE_INICIO [0-9]+" "$C/clips/$clip.log" | awk '{print $2}')
  fim=$(grep -oE "CLIPE_FIM [0-9]+" "$C/clips/$clip.log" | awk '{print $2}')
  if [ -z "$ini" ] || [ -z "$fim" ]; then echo "FALHOU $clip (sem marcas)"; continue; fi
  ini=$((ini + 3)); fim=$((fim - 2))
  meio=$(printf "q%08d.png" $(( (ini + fim) / 2 )))
  cp "$dir/$meio" "$C/videos/$clip-capa.png"
  flatpak run org.blender.Blender -b --factory-startup --python "$WEB/scripts/capture/quadros_para_video.py" -- \
      "$dir" "$ini" "$fim" "$C/videos/$clip.mp4" 960 > "$C/clips/$clip-video.log" 2>&1
  if grep -q VIDEO_OK "$C/clips/$clip-video.log"; then
    echo "OK $clip quadros $ini-$fim $(du -h "$C/videos/$clip.mp4" | cut -f1)"
    rm -rf "$dir"
  else
    echo "FALHOU conversão $clip (quadros mantidos em $dir)"
  fi
done
