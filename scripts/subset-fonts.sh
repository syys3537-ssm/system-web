#!/bin/bash
# アプリと同じ 3 書体（すべて SIL OFL 1.1）を、サイトで使う字だけに 絞って 自己ホストする。
#   和文・本文   M PLUS 1  → public/fonts/mplus1-subset.woff2   （太さの軸 300〜600 を残す）
#   英字の小見出し Jura      → public/fonts/jura-subset.woff2     （400〜600）
#   数値          Oxanium   → public/fonts/oxanium-subset.woff2  （200〜400）
# 元の書体は 隣のリポジトリ ../SYSTEM/App/Fonts/（アプリに 同梱している 可変書体そのもの）。
# Google Fonts などからは 読み込まない（外部への リクエストを 出さない方針。CLAUDE.md）。
#
#   scripts/subset-fonts.sh           # 3 つの woff2 を 作り直す
#   scripts/subset-fonts.sh --check   # いまの文言の字が、コミット済みの woff2 に 全部あるかだけ見る
#
# **手元で回す道具**（CI では回さない）。文言（src/lib/copy.ts）を 変えたら 回して、woff2 をコミットする。
# 字が欠けると、その字だけ 端末の書体に 落ちる（豆腐にはならないが、書体が 混ざって見える）。
# 必要: python3（初回だけ ネットワーク: .cache/fontenv に FontTools と Brotli を入れる。.cache/ は gitignore）
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$(cd "$ROOT/../SYSTEM/App/Fonts" && pwd)"
CACHE="$ROOT/.cache"
ENV="$CACHE/fontenv"
OUT="$ROOT/public/fonts"

mkdir -p "$CACHE" "$OUT"
if [ ! -x "$ENV/bin/pyftsubset" ]; then
  python3 -m venv "$ENV"
  "$ENV/bin/pip" install --quiet fonttools brotli
fi

# 書体の 表: 名前 元のファイル 出力 太さの範囲 OFL
FONTS=(
  "mplus1 MPLUS1-Variable.ttf mplus1-subset.woff2 300:600 OFL-mplus1.txt"
  "jura Jura-Variable.ttf jura-subset.woff2 400:600 OFL-jura.txt"
  "oxanium Oxanium-Variable.ttf oxanium-subset.woff2 200:400 OFL-oxanium.txt"
)

# 使う字を集める: **ビルドした HTML**（dist/ の 全ページ）と OGP の型紙（scripts/ogp.html）から、
# 書体の役割ごとに 拾う（CSS の class で 役割が決まる。class を増やしたら 下の LABEL / NUMBER も 直す）。
#   mplus1  … 本文の すべての字（見出し・本文・ラベルの 日本語・記号）
#   jura    … 英字の小見出し（.lbl・.cta__main）
#   oxanium … 数値（.num・.win__value・.rung__letter）
# どれにも ASCII の 印字できる字を まるごと入れる（数字・記号の 小さな変更で 抜けないように）。
# 古い dist の字で 判定しないよう、毎回 ビルドし直す
(cd "$ROOT" && npx astro build >/dev/null)
"$ENV/bin/python" - "$ROOT" "$CACHE" <<'PY'
import pathlib, sys
from html.parser import HTMLParser

LABEL = {"lbl", "cta__main"}
NUMBER = {"num", "win__value", "rung__letter"}
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}
SKIP = {"script", "style", "title", "head"}

class Collect(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack = []  # (skip, label, number)
        self.all, self.label, self.number = [], [], []
    def handle_starttag(self, tag, attrs):
        if tag in VOID:
            return
        top = self.stack[-1] if self.stack else (False, False, False)
        classes = set((dict(attrs).get("class") or "").split())
        self.stack.append((top[0] or tag in SKIP, top[1] or bool(classes & LABEL), top[2] or bool(classes & NUMBER)))
    def handle_endtag(self, tag):
        if tag not in VOID and self.stack:
            self.stack.pop()
    def handle_data(self, data):
        if not self.stack or self.stack[-1][0]:
            return
        self.all.append(data)
        if self.stack[-1][1]: self.label.append(data)
        if self.stack[-1][2]: self.number.append(data)

root, cache = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
c = Collect()
# 全ページ（トップ・規約・ポリシー・サポートの ja / en）
for page in sorted((root / "dist").glob("**/*.html")):
    c.feed(page.read_text(encoding="utf-8"))
ogp = root / "scripts/ogp.html"
if ogp.exists():
    o = Collect(); o.feed(ogp.read_text(encoding="utf-8"))
    c.all += o.all; c.label += o.label; c.number += o.number
# 名前・ひとこと（OGP に 差し込む）と 文言の辞書の 文字列は、ページに 出ていなくても 本文の書体に 入れる
# （OGP・代替テキストの 字を 落とさない。注釈の字は 入れない = 文字列の 中だけ 拾う）
import re
for src in ("src/lib/site.ts", "src/lib/copy.ts"):
    text = (root / src).read_text(encoding="utf-8")
    text = re.sub(r"^\s*(//|/\*|\*).*$", "", text, flags=re.M)
    c.all += re.findall(r"'((?:[^'\\]|\\.)*)'", text) + re.findall(r"`([^`]*)`", text)
ascii_ = "".join(chr(i) for i in range(0x20, 0x7F))
# 英文の 約物（引用符・ダッシュ・省略）と 矢印・中黒は 本文で使うので 常に入れる
extra = "“”‘’—–…·©→"
def chars(parts):
    return "".join(sorted({ch for ch in "".join(parts) + ascii_ + extra if not ch.isspace()}))
(cache / "chars-mplus1.txt").write_text(chars(c.all), encoding="utf-8")
(cache / "chars-jura.txt").write_text(chars(c.label), encoding="utf-8")
(cache / "chars-oxanium.txt").write_text(chars(c.number), encoding="utf-8")
PY

if [ "${1:-}" = "--check" ]; then
  status=0
  for row in "${FONTS[@]}"; do
    read -r name src out _range _ofl <<<"$row"
    "$ENV/bin/python" - "$OUT/$out" "$CACHE/chars-$name.txt" "$SRC/$src" "$name" <<'PY' || status=1
import sys
from fontTools.ttLib import TTFont
subset = set(TTFont(sys.argv[1]).getBestCmap())
source = set(TTFont(sys.argv[3]).getBestCmap())
chars = open(sys.argv[2], encoding="utf-8").read()
name = sys.argv[4]
# 元の書体に 無い字は、もともと 次の書体（CSS の 並び）で出るので 欠けとは 数えない
missing = [c for c in chars if ord(c) in source and ord(c) not in subset]
absent = [c for c in chars if ord(c) not in source]
if missing:
    print(f"NG {name}: サブセットに無い字があります（npm run fonts を回してコミットしてください）: " + "".join(missing))
    sys.exit(1)
note = f"（元の書体に無く 次の書体で出る字: {''.join(absent)}）" if absent and name == "mplus1" else ""
print(f"OK {name}: {len(chars)} 字のうち、元の書体にある字は すべて サブセットに入っています{note}")
PY
  done
  exit $status
fi

for row in "${FONTS[@]}"; do
  read -r name src out range ofl <<<"$row"
  # 太さの軸を 使う範囲だけに 縮める（軸は 残す = 可変書体のまま）→ 使う字だけに 絞る
  "$ENV/bin/fonttools" varLib.instancer "$SRC/$src" "wght=$range" -o "$CACHE/$name-limited.ttf" -q
  "$ENV/bin/pyftsubset" "$CACHE/$name-limited.ttf" --text-file="$CACHE/chars-$name.txt" --flavor=woff2 \
    --output-file="$OUT/$out" --layout-features='kern,liga,calt,palt,vert,locl,tnum,ccmp,mark,mkmk' \
    --no-hinting --desubroutinize --name-IDs='*' --name-languages='*'
  cp "$SRC/$ofl" "$OUT/$ofl"
  echo "done: $out $(wc -c <"$OUT/$out" | tr -d ' ') bytes（$(wc -m <"$CACHE/chars-${name}.txt" | tr -d ' ') 字・太さ ${range}）"
done
