#!/bin/bash
# 最初の画面の 動画（起動 → 最初の問い → 目標 → 適性チェック → クエストの生成）を 作る。
# 元は 隣のリポジトリ ../SYSTEM の `make demo-edit VIDEO=… LANG_DEMO=ja|en` が 書き出す build/demo/<言語>/master.mp4
# （iPhone の 画面収録を 等速で 切り出した 1 本。早送りなし。D-241）。
# 上端の 170px（状態表示・収録中の 赤い点）と 下端の ホームバーの 空き（2,500px より下）を 落とし、幅 720（画像と 同じ）・音なし・H.264 にする。
# 動画を 止めて 見る人（動きを 減らす設定・再生できない環境）には 最後の画面（クエストの一覧）の 静止画を 出す（AVIF + JPEG）。
# 生成物は コミットする（ビルドに ffmpeg を 要求しないため）。何度 回しても 同じ結果。
set -euo pipefail
command -v ffmpeg >/dev/null || { echo "ffmpeg が必要です" >&2; exit 1; }
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="$(cd "$ROOT/../SYSTEM" && pwd)"
OUT="$ROOT/public/media"
FF=(ffmpeg -y -hide_banner -loglevel error)
export SVT_LOG=1
CROP="crop=iw:2330:0:170,scale=720:-2:flags=lanczos"

for LANG_DEMO in ja en; do
  SRC="$APP/build/demo/$LANG_DEMO/master.mp4"
  [ -f "$SRC" ] || { echo "$SRC が ありません（SYSTEM で make demo-edit VIDEO=… LANG_DEMO=${LANG_DEMO}）" >&2; exit 1; }
  "${FF[@]}" -i "$SRC" -vf "$CROP" -r 30 -an -c:v libx264 -profile:v high -preset slow -crf 27 -pix_fmt yuv420p \
    -movflags +faststart -map_metadata -1 "$OUT/demo-$LANG_DEMO.mp4"
  # 静止画: 終わりの 1 秒前（契約の確認で クエストの一覧が 見えている）
  "${FF[@]}" -sseof -1 -i "$SRC" -frames:v 1 -vf "$CROP" "$OUT/demo-$LANG_DEMO.png"
  "${FF[@]}" -i "$OUT/demo-$LANG_DEMO.png" -c:v libsvtav1 -crf 32 -pix_fmt yuv420p -frames:v 1 -map_metadata -1 "$OUT/demo-$LANG_DEMO.avif"
  "${FF[@]}" -i "$OUT/demo-$LANG_DEMO.png" -q:v 3 -map_metadata -1 "$OUT/demo-$LANG_DEMO.jpg"
  rm "$OUT/demo-$LANG_DEMO.png"
done
SIZE=$(ffprobe -v error -select_streams v -show_entries stream=width,height -of csv=p=0:s=, "$OUT/demo-ja.mp4")
# 場面の 始まり（秒。01 最初の問い／02 宣言・適性チェック・構築／03 契約の確認）。説明の文を この時刻で 切り替える
# （../SYSTEM の scripts/demo_edit.py が 記録から 書く master_scenes.json）
SCENES_JA=$(cat "$APP/build/demo/ja/master_scenes.json")
SCENES_EN=$(cat "$APP/build/demo/en/master_scenes.json")
echo "{ \"demo\": [${SIZE}], \"scenes\": { \"ja\": ${SCENES_JA}, \"en\": ${SCENES_EN} } }" > "$ROOT/src/lib/demo.json"
ls -la "$OUT"/demo-* && cat "$ROOT/src/lib/demo.json"
