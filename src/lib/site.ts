/**
 * サイト全体の定数。**公開前に 持ち主が 埋める値は すべて ここ**（README「公開までに 持ち主が やること」）:
 * APP_STORE_URL・COPYRIGHT_HOLDER・OPERATOR_NAME・CONTACT_EMAIL。
 * 文言（2 言語）は src/lib/copy.ts。
 */

/**
 * アプリの名前（2026-12-11 に 確定。アプリ側の DECISIONS D-200）。
 * `APP_NAME` は ホーム画面の名前（見出し・タイトル・OGP）、`APP_NAME_LONG` は App Store の名前
 * （規約・ポリシー・サポートの 書き出しと JSON-LD）。アプリの中の AI（語り手）の名前は「SYSTEM」の まま。
 */
export const APP_NAME = 'LV1';
export const APP_NAME_LONG_JA = 'LV1 - AI LV UPシステム';
export const APP_NAME_LONG_EN = 'LV1 - AI Level Up System';
export const APP_NAME_LONG = { ja: APP_NAME_LONG_JA, en: APP_NAME_LONG_EN } as const;

/** ひとことの説明（タイトルの後ろ・OGP）。名前と 一緒に 差し替えられるよう ここに置く */
export const TAGLINE = {
  ja: '現実世界の、自己成長 RPG',
  en: 'A self-growth RPG for the real world',
} as const;

/**
 * App Store の URL。**空のあいだは「COMING SOON」（押せない表示）になる**。
 * 公開されたら `https://apps.apple.com/app/<名前>/id<数字>` を入れる（国の指定 /jp/ は 入れない:
 * 訪問者の国の App Store へ 振り分けられる）。
 */
export const APP_STORE_URL = '';

/**
 * 著作権表示の名前。空なら「© 2026」だけ。
 * **持ち主が 自分で 決めて 入れる**（Claude は 名前を 入れない）。
 */
export const COPYRIGHT_HOLDER = 'Susumu Yamane';
export const COPYRIGHT_YEAR = '2026';

/**
 * 運営者（開発者）の名前。利用規約・プライバシーポリシーに 出る。
 * **持ち主が 自分で 入れる**（Claude は 名前を 入れない）。空のあいだは
 * 「（公開前に 記入）」と はっきり 出る（verify-site.cjs が 警告する）。
 */
export const OPERATOR_NAME = 'Susumu Yamane';

/**
 * 問い合わせの メールアドレス。規約・ポリシー・サポートに 出る（入れると mailto: の リンクになる）。
 * **持ち主が 自分で 入れる**。空のあいだは「（公開前に 記入）」（verify-site.cjs が 警告する）。
 */
export const CONTACT_EMAIL = 'ayu3.app@gmail.com';

/** 規約・ポリシー・サポートの 最終更新日（文面を 変えたら ここを 替える） */
export const LEGAL_UPDATED = '2026-12-12';

/** プライバシーポリシーから 案内する 外部の方針（ふつうの リンク。ページが 読み込むものではない） */
export const OPENAI_POLICIES_URL = 'https://openai.com/policies/';
export const APPLE_PRIVACY_URL = 'https://www.apple.com/legal/privacy/';

/** base（サブパス配信）を考慮したURLを作る */
export const withBase = (path: string): string =>
  `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;

/**
 * サイトの ページ。`''` が トップ。日本語は `/<path>`、英語は `/en/<path>`
 * （sitemap.xml と verify-site.cjs の 一覧も これと そろえる）。
 */
export type PagePath = '' | 'terms/' | 'privacy/' | 'support/';

/** ページの URL（base 込み）。言語の 切り替えは 同じ path の もう片方 */
export const pageHref = (lang: 'ja' | 'en', path: PagePath = ''): string =>
  withBase(`${lang === 'en' ? 'en/' : ''}${path}`);

/** 空でない値だけを 「ある」と みなす（空白だけの 入れ間違いも 空として 扱う） */
export const isFilled = (value: string): boolean => value.trim().length > 0;
/** 空でない URL だけを 「ある」と みなす */
export const hasUrl = isFilled;
