/**
 * サイト全体の定数。**公開前に 持ち主が 埋める値は すべて ここ**（README「公開までに 持ち主が やること」）。
 * 文言（2 言語）は src/lib/copy.ts。
 */

/**
 * アプリの名前。**仮の名前**（正式名は 未定。決まったら ここだけ 替える）。
 * `APP_NAME` は 見出し・タイトル・OGP に、`APP_NAME_LONG` は 正式な 呼び方を 出す所（JSON-LD など）に使う。
 */
export const APP_NAME = 'SYSTEM';
export const APP_NAME_LONG = 'PROJECT SYSTEM';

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

/** プライバシーポリシーの URL。空のあいだは「準備中」の文字だけ出る */
export const PRIVACY_URL = '';

/** サポート（問い合わせ）の URL。空のあいだは「準備中」の文字だけ出る */
export const SUPPORT_URL = '';

/**
 * 著作権表示の名前。空なら「© 2026」だけ。
 * **持ち主が 自分で 決めて 入れる**（Claude は 名前を 入れない）。
 */
export const COPYRIGHT_HOLDER = '';
export const COPYRIGHT_YEAR = '2026';

/** base（サブパス配信）を考慮したURLを作る */
export const withBase = (path: string): string =>
  `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;

/** 空でない URL だけを 「ある」と みなす（空白だけの 入れ間違いも 空として 扱う） */
export const hasUrl = (url: string): boolean => url.trim().length > 0;
