// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages（プロジェクトページ）用の既定値。
// 独自ドメインへ移すときは SITE_URL / BASE_PATH を環境変数で上書きするだけでよい。
const site = process.env.SITE_URL ?? 'https://syys3537-ssm.github.io';
const base = process.env.BASE_PATH ?? '/system-web';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  compressHTML: true,
  // CSS は HTML に埋めて、描画を止めるリクエストを無くす
  build: { inlineStylesheets: 'always' },
});
