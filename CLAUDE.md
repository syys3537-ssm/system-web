# system-web — LV1 紹介サイトの CLAUDE.md

iOS アプリ「LV1 - AI LV UPシステム」（ホーム画面の名前は LV1。アプリの中の AI の名前は SYSTEM の まま。本体は `../SYSTEM`。その CLAUDE.md と docs/HANDOVER.md が アプリの正）の 紹介サイト。
手順・素材・公開の段取りは `README.md`。

## 公開（いちばん大事）

- **`main` に push すると GitHub Actions が 即 公開する**（`.github/workflows/deploy.yml`）。**push は 毎回 持ち主の 合図を 待つ**。前の承認は 次に 持ち越さない
- GitHub の リポジトリ作成・remote の追加・Pages の設定は 持ち主が やる（Claude は しない）
- push の前に `npm run build`（0 errors）・`npm run fonts:check`・`scripts/verify-site.cjs`（OK: 問題なし）を 通し、diff を 見直す

## 文言

- **文言は `src/lib/copy.ts` に ja / en の 両方**。片方だけ 足さない（型が タプルなので `npm run build` が 落とす）。日本語が正、英語は 直訳でなく 自然な英語
- 名前・ひとこと・URL・著作権の名前は `src/lib/site.ts` の 定数だけ。ほかの場所に 直書きしない
- **アプリと 言葉を そろえる**: 宣言 / 鑑定 / 契約 / 試練 / 査定 / 昇格 / ランク、ランクの名前（`../SYSTEM/ProjectSystemKit/.../Basics.swift`・RANK ROADMAP）、規則（休止・中止は いつでも 等）。アプリの文言や 仕様が 変わったら ここも 合わせる
- **事実だけを 書く**: 価格・ダウンロード数・評価・公開日を 作らない。アプリが していないこと・確かめていないことを 書かない（例: ロック画面のウィジェットは 未検証なので 書いていない）。プライバシーの節は `../SYSTEM/docs/SECURITY.md` と 一致させる
- 持ち主の 名前・メールを 入れない（著作権表示の 名前は 持ち主が `COPYRIGHT_HOLDER`、規約・ポリシーの 運営者と 問い合わせ先は `OPERATOR_NAME`・`CONTACT_EMAIL` に 入れる。空のあいだは「（公開前に 記入）」）
- **利用規約・プライバシーポリシー・サポート**（`/terms/`・`/privacy/`・`/support/` と `/en/…`。`LegalPage.astro`・`copy.ts` の `legal`）は アプリの 事実だけを 書く。
  プライバシーポリシーは トップの プライバシーの節・`../SYSTEM/docs/SECURITY.md`・SYSTEM MENU の文言と 一致させる。文面を 変えたら `site.ts` の `LEGAL_UPDATED` を 替える。
  価格を 書かない。「暗号化」「GDPR 準拠」など 確かめていない主張を 足さない
- 文言を 変えたら `npm run fonts` → `npm run fonts:check`（字が 欠けると その字だけ 端末の書体に なる）

## 見た目

- アプリと 同じ ARCANE MINIMALISM（`../SYSTEM/docs/DESIGN_PHILOSOPHY.md`）。色は `Theme.swift` と同じ値（`src/styles/global.css` と `src/lib/tokens.ts` の 2 か所）
- 窓は `Window.astro`（面取り・細線・角の光・タイトルバー）。角を 丸めない。赤を 使わない（注意は 琥珀）。金は S 級だけ。絵文字・グラデーションの塊・汎用カードの 3 列 を 使わない
- 紋章は `src/lib/emblems.ts`（`Emblems.swift` の 移植）。既存作品の 意匠を 使わない
- **ロゴは アプリアイコンと 同じ「LV1」**（`Wordmark.astro`。画像は `prepare-assets.sh` が アプリの `BootLogo` から 作る）。見出しの左と ヒーロー・OGP に 置く。SYSTEM の紋章は 語り手の印として 終わりの窓に 残す
- **水色 `--signal`（`#10C8F5`。アイコンの「1」の色）は 大事な 1 点だけ**: ロゴの 1・ヒーローの `ONLINE` と その線・EXP の線の 先端（アプリの D-206 と 同じ決まり）。見出し・枠・本文・リンクは `aether` の まま。使う所を 足したら ここに 書く
- 飾りは 絞る（アプリの D-203）: タイトル帯の 中央の菱形は 主役の窓（`primary`）だけ・区切り線は 両端が 消える 1 本の線・背景に 動かない 粒状感（`body::after`。画像を 読み込まない）
- ヒーローの声の 最後の 1 文字は 点滅する（答えを 待つ印。アプリの 問いの窓と 同じ。動きを減らす設定では 止まる）
- 動きは 窓が 開く（main.ts + CSS）と 息をする光だけ。`prefers-reduced-motion` と JS なしで 全部 見えること

## 外部への リクエストを 出さない

- 解析・広告・CDN・Google Fonts などの 外部読み込みを 足さない。書体は `scripts/subset-fonts.sh` で 自己ホスト
- 実行時の 依存は astro だけ。新しい依存を 勝手に 足さない
- 確かめ方: `verify-site.cjs` が 外部への リクエストを 数える。`dist/` を grep しても 自分の URL と 名前空間・OFL の文中の URL だけ

## 素材

- 画像は `scripts/prepare-assets.sh` が `../SYSTEM/build/shots/review/` と アイコンから 作る（生成物は コミット）。**`public/media` に 手で 画像を 置かない**
- 画面の撮影は **仮**（アプリの UI が 公開前に 変わる。2026-12-12 に 撮り直した）。アイコン・ロゴ・OGP は アプリの「LV1」（D-204）
- `../SYSTEM` は 読むだけ。そこで make / xcodebuild を 走らせない・ファイルを 変えない
