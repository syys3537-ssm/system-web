#!/bin/bash
# SYSTEM サイトの 素材を作る。
# 隣のリポジトリ ../SYSTEM の シミュレーターの撮影（build/shots/review/）と アプリアイコンから、
# Web 用の画像（AVIF + JPEG の予備）とアイコンを public/ に作り、寸法を src/lib/media.json に書く。
# 生成物はコミットする（ビルドに ffmpeg を要求しないため）。
#
# **画面の撮影は 仮のもの**（アプリは公開前で、UI はまだ変わる）。アイコンと ロゴは アプリの「LV1」（D-204）。
# アプリ側で `make shots` などで撮り直したら、この script を もう一度回せば 差し替わる（何度回しても同じ結果）。
#
# 必要: ffmpeg（libsvtav1 入り。AVIF を作る）・sips（macOS 標準。寸法を読む）
# 任意: exiftool（あれば 最後に メタデータが残っていないか 検査する）
set -euo pipefail

for tool in ffmpeg sips; do
  command -v "$tool" >/dev/null || { echo "$tool が必要です" >&2; exit 1; }
done
ffmpeg -hide_banner -encoders 2>/dev/null | grep -q libsvtav1 || { echo "ffmpeg に libsvtav1（AVIF の符号器）がありません" >&2; exit 1; }

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="$(cd "$ROOT/../SYSTEM" && pwd)"
SHOTS="${SHOTS_DIR:-$APP/build/shots/site_ja}"  # アプリの scripts/site_shots.sh <UDID> ja が 撮る（時計を 2026-12-18 9:41 に 固定）
# 英語のページの 画面（アプリの scripts/site_shots.sh <UDID> en が 撮る。名前は 同じ）。サイトでは 名前に -en を 付ける
SHOTS_EN="${SHOTS_EN_DIR:-$APP/build/shots/site_en}"
ICON="$APP/App/Assets.xcassets/AppIcon.appiconset/icon-1024.png"
# 「LV1」の ロゴ（起動の窓の ロゴ。ダークの アイコンから 文字を 切り出した 透過の画像。945×373）
LOGO="$APP/App/Assets.xcassets/BootLogo.imageset/BootLogo.png"
OUT="$ROOT/public/media"
PUB="$ROOT/public"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT"

export SVT_LOG=1 # 符号器の情報表示を 黙らせる（エラーだけ）
FF=(ffmpeg -y -hide_banner -loglevel error)
WIDTH=720 # 表示幅（最大 約 360px）の 2 倍
# アイコンの元の画像は EXIF（解像度・寸法）を 持つ。ffmpeg は それを PNG の中へ 写すので、フレームの 付随情報ごと 落とす
CLEAN="sidedata=mode=delete"

# $1=元の名前（拡張子なし） $2=サイトでの名前 $3=切り抜き（ffmpeg の crop=w:h:x:y）
# 上端の 170px（状態バー: 時刻・電波・電池）は 全部の画面で落とす。端末の枠は 付けない
shot() {
  local src="${SRC:-$SHOTS}/$1.png" name="$2$SUFFIX" crop="$3"
  [ -f "$src" ] || { echo "見つかりません: $src" >&2; exit 1; }
  "${FF[@]}" -i "$src" -vf "$crop,scale=$WIDTH:-2:flags=lanczos" -map_metadata -1 -frames:v 1 "$TMP/$name.png"
  "${FF[@]}" -i "$TMP/$name.png" -frames:v 1 -c:v libsvtav1 -crf 30 -preset 4 -pix_fmt yuv420p -map_metadata -1 "$OUT/$name.avif"
  "${FF[@]}" -i "$TMP/$name.png" -frames:v 1 -q:v 3 -pix_fmt yuvj420p -map_metadata -1 "$OUT/$name.jpg"
}

TOP="crop=iw:ih-170:0:170"
screens() {
  shot 10_main_quiet    main      "$TOP"                    # ヒーロー: メインの SYSTEM WINDOW（ゴールつきの見本 V2・観測の知らせを 下げた状態。-UITestQuiet）
  shot 60_intel_question appraisal "$TOP"                   # 02 適性チェック: 問いの窓（答えた窓が 後ろに重なる）
  shot 55_v2_contract   contract  "$TOP"                    # 03 契約: 契約済みの契約（30 日・週の日数・規則）
  shot 11_quest         trial     "$TOP"                    # 04 クエスト: クエストの詳細（タイマー・達成を報告する）
  shot 24_rankup_quest_home rankupquest "crop=iw:890:0:800"  # 05 ランクアップクエスト: ホームの DAILY QUEST に 出る 札（アプリ D-254）
  shot 21_rankup        rankup    "crop=iw:1260:0:700"      # 06 ランクアップ: ランクアップの演出（紋章のまわりだけ）
  shot 51_v2_roadmap    roadmap   "$TOP"                    # ランク: ランクの窓（条件・道のり。アプリ D-252）
  shot 51b_v2_skilltree skilltree "crop=iw:$SKILL_H:0:$SKILL_Y"  # スキルツリー: SKILL TREE の画面（枠の 上端から 木の 下端まで。アプリ D-253 で 独立した 画面に なった）
  shot 40_widgets       widgets   "$TOP"                    # ウィジェット（ホーム画面）
}
# 日本語（名前は そのまま）と 英語（名前に -en。英語の ページが 使う。Shot.astro）
SRC="$SHOTS" SUFFIX="" SKILL_Y=200 SKILL_H=1040 screens
SRC="$SHOTS_EN" SUFFIX="-en" SKILL_Y=200 SKILL_H=1040 screens

# ---- アイコンと ロゴ（アプリの アイコン「LV1」。D-204）----
# ロゴは 透過の PNG の まま 縮める（見出しで 約 176px・その 2 倍強。寸法 480×190 は Wordmark.astro と OGP の型紙が 前提に している）
"${FF[@]}" -i "$LOGO" -vf "scale=480:190:flags=lanczos,$CLEAN" -map_metadata -1 -frames:v 1 "$OUT/wordmark.png"
"${FF[@]}" -i "$ICON" -vf "scale=64:64:flags=lanczos,$CLEAN" -map_metadata -1 "$PUB/favicon.png"
"${FF[@]}" -i "$ICON" -vf "scale=180:180:flags=lanczos,$CLEAN" -map_metadata -1 "$PUB/apple-touch-icon.png"
"${FF[@]}" -i "$ICON" -vf "scale=512:512:flags=lanczos,$CLEAN" -map_metadata -1 "$OUT/app-icon-512.png"
"${FF[@]}" -i "$ICON" -vf "scale=192:192:flags=lanczos,$CLEAN" -map_metadata -1 "$OUT/app-icon-192.png"

# ---- 寸法の表（<img> の width/height に使う = 読み込み中に 段がずれない）----
{
  echo "{"
  first=1
  for f in "$OUT"/*.jpg; do
    name="$(basename "$f" .jpg)"
    w="$(sips -g pixelWidth "$f" | awk '/pixelWidth/ {print $2}')"
    h="$(sips -g pixelHeight "$f" | awk '/pixelHeight/ {print $2}')"
    [ $first -eq 1 ] || echo ","
    first=0
    printf '  "%s": [%s, %s]' "$name" "$w" "$h"
  done
  echo ""
  echo "}"
} > "$ROOT/src/lib/media.json"

if command -v exiftool >/dev/null; then
  left="$(exiftool -q -q -if '$EXIF:all or $XMP:all or $GPS:all' -p '$FileName' "$OUT" "$PUB/favicon.png" "$PUB/apple-touch-icon.png" 2>/dev/null || true)"
  [ -z "$left" ] || { echo "メタデータが残っています: $left" >&2; exit 1; }
fi

echo "done → public/media/（$(ls "$OUT" | wc -l | tr -d ' ') ファイル・$(du -sh "$OUT" | cut -f1)）と src/lib/media.json"
