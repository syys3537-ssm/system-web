# system-web — LV1 紹介サイトの CLAUDE.md

iOS アプリ「LV1 - AI LV UPシステム」（ホーム画面の名前は LV1。アプリの中の AI の名前は SYSTEM の まま。本体は `../SYSTEM`。その CLAUDE.md と docs/HANDOVER.md が アプリの正）の 紹介サイト。
手順・素材・公開の段取りは `README.md`。

## 公開（いちばん大事）

- **`main` に push すると GitHub Actions が 即 公開する**（`.github/workflows/deploy.yml`）。**push は 毎回 持ち主の 合図を 待つ**。前の承認は 次に 持ち越さない
- GitHub の リポジトリ作成・remote の追加・Pages の設定は 持ち主が やる（Claude は しない）
- push の前に `npm run build`（0 errors）・`npm run fonts:check`・`scripts/verify-site.cjs`（OK: 問題なし）を 通し、diff を 見直す
- **ブラウザを 使う スクリプト（`verify-site.cjs`・`make-ogp.cjs`）に `BROWSER_PATH` を 渡さない**（Playwright の 画面の無い ブラウザを 使う。Arc は 窓を 出し続けて 持ち主の 操作を 妨げた。2026-12-20）。起動は `scripts/headless-browser.cjs` の 1 か所で、画面なしで 動いていなければ 1 ページ目で 止まる

## 文言

- **文言は `src/lib/copy.ts` に ja / en の 両方**。片方だけ 足さない（型が タプルなので `npm run build` が 落とす）。日本語が正、英語は 直訳でなく 自然な英語
- 名前・ひとこと・URL・著作権の名前は `src/lib/site.ts` の 定数だけ。ほかの場所に 直書きしない
- **アプリと 言葉を そろえる**: 目標（宣言する） / 適性チェック / 契約 / クエスト / ランクアップクエスト / ランクアップ（自動。アプリ D-251） / Bランク（「B級」と 書かない）、ランクの名前（`../SYSTEM/ProjectSystemKit/.../Basics.swift`・RANK ROADMAP）、言葉の表（`../SYSTEM/docs/plans/GAME_WORDS_1225.md`。D-254。英語は Trial・Appraisal・Promotion の まま、課題の名前だけ Rank-Up Quest）、規則（休止・中止は いつでも 等）。アプリの文言や 仕様が 変わったら ここも 合わせる
- **スキルツリー**（`SkillTree.astro`。アプリの D-244）: クエストの達成で 上がるのは「スキルレベル」。**練習の数で「習得」すると 書かない**（習得は ランクアップクエストで 確かめる。アプリと 同じ 線引き）
- **画面の撮影は 日本語**（アプリ側の `scripts/shots.sh` が 毎回 `-AppleLanguages (ja)` を 渡す。シミュレーターに 英語の設定が 残っていても 変わらない。2026-12-14）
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
- 動きは 窓が 開く（main.ts + CSS）・息をする光・**起動の演出と 背景の 場**（トップだけ。2026-12-12 持ち主の 依頼）。`prefers-reduced-motion` と JS なしで 全部 見えること
- **起動の演出**（`Boot.astro`・`src/scripts/boot.ts`。アプリの BootSplash と 同じ段取り: 鼓動 → 光の線 → 2 回 引っかかって 窓が 開く → 空間の波で 世界に 灯が 入る → 1 行ずつ 立ち上がって ONLINE → 畳まれて ページの 窓が 開く。約 3 秒）
  - 出すか どうかは `Base.astro` の 先頭の script の 1 か所で 決める（`html.boot`）。出さない: JS なし・動きを 減らす設定・戻る / 進む・サイトの中からの 移動
  - 押す・スクロール・キーで すぐ 終わる。スクロールを 止めない。途中で JS が 止まっても 7 秒後に CSS だけで 本文が 出る（`boot-failsafe`）
  - 層は `aria-hidden`。本文は 最初から HTML に ある（検索・読み上げは 変わらない）。保存（Cookie・localStorage）は 使わない
  - 時刻は `boot.ts` の `T` の 1 か所。水色は 進みの線と ONLINE だけ（アプリの 起動の窓と 同じ）
- **背景の 場**（`src/scripts/field.ts`。WebGL 1 の シェーダー 1 枚: 星・遠くの地平と 床の格子・空間の波）。外から 何も 読み込まない。WebGL が 無ければ CSS の 背景の まま。動きを 減らす設定では 止まった 1 枚。別のタブでは 描かない。十数秒に 1 度 静かな 波が 広がる。規約などの ページには 置かない
  - 確かめ方: `verify-site.cjs`（JS なし・動きを 減らす設定・外部への リクエスト）に 加えて、ブラウザで トップを 開き直して 目で 見る。**実機の 携帯での 滑らかさと 電池は 未確認**

## 外部への リクエストを 出さない

- 解析・広告・CDN・Google Fonts などの 外部読み込みを 足さない。書体は `scripts/subset-fonts.sh` で 自己ホスト
- 実行時の 依存は astro だけ。新しい依存を 勝手に 足さない
- 確かめ方: `verify-site.cjs` が 外部への リクエストを 数える。`dist/` を grep しても 自分の URL と 名前空間・OFL の文中の URL だけ

## 素材

- 画像は `scripts/prepare-assets.sh` が `../SYSTEM/build/shots/site_ja/`（英語は `site_en/`。アプリの `scripts/site_shots.sh`）と アイコンから 作る（生成物は コミット）。**`public/media` に 手で 画像を 置かない**
- 画面の撮影は **仮**（アプリの UI が 公開前に 変わる。2026-12-12 に 撮り直した）。アイコン・ロゴ・OGP は アプリの「LV1」（D-204）
- `../SYSTEM` は 読むだけ。そこで make / xcodebuild を 走らせない・ファイルを 変えない
