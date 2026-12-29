#!/bin/bash
# 最初の画面の 動画（レベルアップ → 目標 → AI の計画 → 達成と EXP → ランクアップ → 道のり → 締め）を 作る。
# 元は 隣のリポジトリ ../SYSTEM の App Preview（build/demo/promo/<言語>/app_preview_promo.mp4。scripts/store/compose_promo.py。App Store と 同じ動画）。
# テロップは 動画に 入っている。上端の 状態表示と 下端の 空きを 落とし、幅 720（画像と 同じ）・音なし・H.264 にする。
# 動画を 止めて 見る人（動きを 減らす設定・再生できない環境）には レベルアップの 場面の 静止画を 出す（AVIF + JPEG。App Store の ポスターと 同じ 2.0 秒）。
# 生成物は コミットする（ビルドに ffmpeg を 要求しないため）。何度 回しても 同じ結果。
set -euo pipefail
command -v ffmpeg >/dev/null || { echo "ffmpeg が必要です" >&2; exit 1; }
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="$(cd "$ROOT/../SYSTEM" && pwd)"
OUT="$ROOT/public/media"
FF=(ffmpeg -y -hide_banner -loglevel error)
export SVT_LOG=1
CROP="crop=iw:1740:0:112,scale=720:-2:flags=lanczos"

for LANG_DEMO in ja en; do
  SRC="$APP/build/demo/promo/$LANG_DEMO/app_preview_promo.mp4"
  [ -f "$SRC" ] || { echo "$SRC が ありません（SYSTEM で scripts/store/compose_promo.py --lang ${LANG_DEMO}）" >&2; exit 1; }
  "${FF[@]}" -i "$SRC" -vf "$CROP" -r 30 -an -c:v libx264 -profile:v high -preset slow -crf 25 -pix_fmt yuv420p \
    -movflags +faststart -map_metadata -1 "$OUT/demo-$LANG_DEMO.mp4"
  "${FF[@]}" -ss 2 -i "$SRC" -frames:v 1 -vf "$CROP" "$OUT/demo-$LANG_DEMO.png"
  "${FF[@]}" -i "$OUT/demo-$LANG_DEMO.png" -c:v libsvtav1 -crf 28 -pix_fmt yuv420p -frames:v 1 -map_metadata -1 "$OUT/demo-$LANG_DEMO.avif"
  "${FF[@]}" -i "$OUT/demo-$LANG_DEMO.png" -q:v 3 -map_metadata -1 "$OUT/demo-$LANG_DEMO.jpg"
  rm "$OUT/demo-$LANG_DEMO.png"
done
SIZE=$(ffprobe -v error -select_streams v -show_entries stream=width,height -of csv=p=0:s=, "$OUT/demo-ja.mp4")
echo "{ \"demo\": [${SIZE}] }" > "$ROOT/src/lib/demo.json"
ls -la "$OUT"/demo-* && cat "$ROOT/src/lib/demo.json"
