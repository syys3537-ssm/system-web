# LV1 公式サイト

iOS アプリ「LV1 - AI LV UPシステム」（ホーム画面の名前は LV1。アプリの中の AI の名前は SYSTEM。リポジトリ `../SYSTEM`）の 紹介サイト。
現実世界の 自己成長 RPG ── 目標を宣言 → 適性チェック → 30 日の契約 → 毎日のクエスト → ランクアップクエスト → 自動のランクアップ ── を、
**ページそのものが SYSTEM WINDOW が 1 枚ずつ 開いていく 流れ**として 見せる 1 ページ構成。

- 日本語（`/`）と 英語（`/en/`）の 2 言語。文言は `src/lib/copy.ts` に 集約（日本語が正。英語は 自然な英語で 書く）
- ほかに 利用規約（`/terms/`・`/en/terms/`）・プライバシーポリシー（`/privacy/`・`/en/privacy/`）・サポート（`/support/`・`/en/support/`）の
  ページ（`src/components/LegalPage.astro`。文言は `copy.ts` の `legal`、最終更新日は `site.ts` の `LEGAL_UPDATED`）
- 見た目は アプリと 同じ「ARCANE MINIMALISM」: 深い濃紺・水色の細い罫線・角を 切り落とした窓・英字の小見出し・細い数字・独自の紋章。
  色は `../SYSTEM/Shared/Theme.swift` と同じ値、紋章は `../SYSTEM/Shared/Emblems.swift` を SVG に 移したもの
- **アプリは 公開前**。名前・価格・公開日は 未定で、サイトには 書いていない。入口は「COMING SOON」（押せない表示）

最終の 撮影は [docs/screenshots/](docs/screenshots/)。

## 技術構成

- [Astro 7](https://astro.build)（静的出力・実行時の依存は astro だけ。開発依存に 型検査の `@astrojs/check` `typescript`）。版は `../ayu3/ayu3-web` と 同じ
- 素の CSS（デザイントークンは `src/styles/global.css` の CSS 変数。CSS は HTML に 埋め込む）
- 最小限の vanilla JS（`src/scripts/main.ts` — 窓が 開く 出現だけ。動きを減らす設定・JS なしでも 全部 読める）
- 書体は 3 つとも SIL OFL（M PLUS 1・Jura・Oxanium）。サイトで使う字だけの サブセットを 自己ホスト（`public/fonts/`。OFL の全文も 同じ場所）
- **外部への リクエストは 無い**（解析・CDN・Web フォント配信を 使わない）
- GitHub Pages + GitHub Actions（`.github/workflows/deploy.yml`。`main` への push で 公開）

## コマンド

Node 22.23.4 以上が 要る（Astro 7。公開の GitHub Actions は 24）。

```bash
npm install
npm run dev          # http://localhost:4321/system-web/
npm run build        # astro check（型検査）→ dist/
npm run preview
npm run assets       # ../SYSTEM の撮影とアイコンから 画像を 作り直す（要 ffmpeg〔libsvtav1〕・sips）
npm run fonts        # 文言を 変えたら: 書体の サブセットを 作り直す（中で build する）
npm run fonts:check  # いまの文言の字が サブセットに 全部あるか
```

OGP 画像と 公開前の 機械チェック（ブラウザは 新しく 入れない。手元の Playwright と、その **画面の無い ブラウザ**〔`~/Library/Caches/ms-playwright/chromium_headless_shell-*`〕を使う）:

```bash
PW="$(ls -d ~/.npm/_npx/*/node_modules/playwright | head -1)"
npm run build && PW_PATH="$PW" node scripts/make-ogp.cjs        # → public/ogp.png
npx astro preview --port 4329 &
PW_PATH="$PW" node scripts/verify-site.cjs http://localhost:4329/system-web/ docs/screenshots
kill %1   # 立てた preview を 止める
```

**`BROWSER_PATH` に Arc を 渡さない**（2026-12-20。Arc は 画面なしの 指定を 守らず、ページごとに 空の窓を 出し続けて 操作が できなくなった）。
起動は `scripts/headless-browser.cjs` の 1 か所: 最初の 1 ページで 画面なしで 動いているかを 確かめ、違えば すぐ 閉じて 止まる。全体は 5 分（`BROWSER_LIMIT_SEC`）で 打ち切る。

`verify-site.cjs` が 見るもの（トップ・規約・ポリシー・サポートの ja / en の 8 ページ）: 7 つの幅で 横に はみ出さない・文節や画面が 窓から はみ出さない・404 と JS のエラーが 無い・
外部への リクエストが 無い・3 書体が 読み込まれる・押せる所が 44px 以上（文の中の リンクは 除く）・JS なしと 動きを減らす設定で 全部の窓が 見える・canonical / hreflang / OGP。
`OPERATOR_NAME`・`CONTACT_EMAIL` が 空なら `WARN` を 出す（失敗には 数えない）。

## 素材（すべて 仮）

画像は `scripts/prepare-assets.sh` が `../SYSTEM` から 作り、**生成物はコミット済み**（ビルドに ffmpeg は 要らない）。
AVIF（ffmpeg の libsvtav1）と JPEG の予備。寸法は `src/lib/media.json`。

| サイトでの用途 | 元（../SYSTEM/build/shots/site_ja/・英語は site_en/。`scripts/site_shots.sh <iPhone 17 Pro の UDID> ja\|en` が 時計を 2026-12-18 9:41 に 固定して 撮る） |
|---|---|
| ヒーロー（メインの SYSTEM WINDOW。ゴールつきの見本 V2・観測の知らせを 下げた状態） | `10_main_quiet.png` |
| 02 適性チェック | `60_intel_question.png` |
| 03 契約 | `55_v2_contract.png` |
| 04 クエスト | `11_quest.png` |
| 05 ランクアップクエスト（ホームの 札だけ 切り抜き） | `24_rankup_quest_home.png` |
| 06 ランクアップ（紋章のまわりだけ 切り抜き） | `21_rankup.png` |
| ランクの道のり（ランクの窓。アプリ D-252） | `51_v2_roadmap.png` |
| スキルツリー（ランクの窓の SKILL TREE の 見出しから 木の 下端まで 切り抜き） | `51b_v2_skilltree.png`（`-UITestShowcaseV2 -UITestOpen roadmap -UITestScrollEnd`） |
| ウィジェット | `40_widgets.png` |
| favicon・apple-touch-icon・アイコン | `../SYSTEM/App/Assets.xcassets/AppIcon.appiconset/icon-1024.png` |
| 「LV1」の ロゴ（見出し・ヒーロー・OGP。`media/wordmark.png`） | `../SYSTEM/App/Assets.xcassets/BootLogo.imageset/BootLogo.png` |

**画面の撮影・アイコンは 仮のもの**。アプリの UI は 公開前に 変わる。アプリ側で 撮り直したら `npm run assets` を 回して コミットする
（撮影の置き場を 変えるときは `SHOTS_DIR=... npm run assets`）。画面を 差し替えたら `src/lib/copy.ts` の `alt`（代替テキスト）も 中身に 合わせる。
OGP 画像（`public/ogp.png`）は 名前・ひとこと（`src/lib/site.ts`）を 変えたら 作り直す。

## 公開までに 持ち主が やること

1. **済（2026-12-11）**: 正式な アプリ名（`src/lib/site.ts` の `APP_NAME` / `APP_NAME_LONG`）。ひとこと（`TAGLINE`）は 変えていない
2. **著作権表示の 名前**: `COPYRIGHT_HOLDER`（いまは 空 =「© 2026」だけ。Claude は 名前を 入れていない）
3. **URL を 入れる**: `APP_STORE_URL` — 公開後の App Store の URL（空のあいだは「COMING SOON」。入れると 入口が 本物のリンクに なる）
4. **運営者の 名前と 問い合わせ先を 入れる**（Claude は 名前・メールを 入れていない）:
   - `OPERATOR_NAME` — 利用規約・プライバシーポリシーに 出る 運営者（開発者）の名前
   - `CONTACT_EMAIL` — 規約・ポリシー・サポートに 出る 問い合わせの メールアドレス
   - 空のあいだは ページに「（公開前に 記入）」が 琥珀で 出て、`verify-site.cjs` が `WARN 公開前に 記入` を 出す（失敗には 数えない）
   - App Store Connect の プライバシーポリシーの URL・サポートの URL には `https://<公開先>/privacy/`・`/support/` を 入れる
5. **アプリ側の 事実と 合っているか 確かめる**: トップの プライバシーの 節と プライバシーポリシー・利用規約（`copy.ts` の `privacy`・`legal`）が
   アプリの 実装（`../SYSTEM/docs/SECURITY.md`・SYSTEM MENU の文言）と 一致していること。とくに 外部の AI に 送る内容・最初の起動での 選択・
   LV1 PRO（課金を 有効に した版だけ）。違えば `copy.ts` を 直し、`LEGAL_UPDATED` を 替える
6. **画面を 最終版に**: UI が 固まったら アプリ側で 撮り直し → `npm run assets` → `npm run build` → `verify-site.cjs` で 撮影
7. **GitHub に 出す**:
   1. GitHub に `system-web` という名前で リポジトリを 作る（名前を 変えるなら `astro.config.mjs` の `base` 既定値か workflow の `BASE_PATH` を 合わせる）
   2. **Settings → Pages → Source** を **GitHub Actions** に する
   3. `main` を push する → `.github/workflows/deploy.yml` が ビルドして 公開（公開 URL: `https://<ユーザー名>.github.io/system-web/`）
   4. 公開後、OGP の カード表示（X・LINE など）を 確かめる
8. 独自ドメインへ 移すときは、workflow の env で `SITE_URL`（例 `https://example.app`）と `BASE_PATH=''` を 渡し、
   `public/robots.txt` と `public/sitemap.xml` の URL を 差し替える（ページを 足したら sitemap.xml と `verify-site.cjs` の `PAGES` にも 足す）

## アクセシビリティ

- 見出しは h1（ヒーローの声）→ h2（各節）→ h3（段階）。画面の撮影には 中身を 説明する 代替テキスト（ja / en）
- 本文の 文字色は 背景（#0B1621）に対して 13:1 以上、補足の文字（#819AAF）は 6.2:1（計算値）
- フォーカスは 水色の 2px の枠。押せる所は 44px 以上（`verify-site.cjs` が 確かめる）
- `prefers-reduced-motion` では 窓の開く動き・息をする光を 止め、最初から 全部 開いた状態
- JS なしでも 全部の窓が 開いた状態で 読める
