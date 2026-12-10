// OGP 画像（1200×630）を 作り直す: scripts/ogp.html に 名前・ひとこと・紋章を 差し込んで 撮り、public/ogp.png に置く（生成物はコミットする）。
// 名前とひとことは src/lib/site.ts（APP_NAME・TAGLINE）、紋章は ビルドした dist/index.html から 取る（サイトと同じ SVG）。
// 先に `npm run build` と `npm run fonts` を済ませておく。
//
// ブラウザは 新しく入れない。手元の Playwright（npx の キャッシュ）と、手元にある Chromium 系の ブラウザを使う:
//   PW_PATH="$(ls -d ~/.npm/_npx/*/node_modules/playwright | head -1)" \
//   BROWSER_PATH="/Applications/Arc.app/Contents/MacOS/Arc" node scripts/make-ogp.cjs
// （BROWSER_PATH を省くと Playwright 自身の ブラウザを探す。入っていなければ 失敗する）
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PW_PATH || 'playwright');

const root = path.resolve(__dirname, '..');
const site = fs.readFileSync(path.join(root, 'src/lib/site.ts'), 'utf8');
const pick = (re, what) => {
  const m = site.match(re);
  if (!m) throw new Error(`site.ts から ${what} を 読めません`);
  return m[1];
};
const appName = pick(/export const APP_NAME = '([^']*)'/, 'APP_NAME');
const tagJa = pick(/ja: '([^']*)'/, 'TAGLINE.ja');
const tagEn = pick(/en: '([^']*)'/, 'TAGLINE.en');

const dist = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
const emblem = dist.match(/class="hero__emblem[^"]*"[^>]*>(<svg[\s\S]*?<\/svg>)/);
if (!emblem) throw new Error('dist/index.html に 紋章が 見つかりません（先に npm run build）');
const ranks = [...dist.matchAll(/class="rung__emblem[^"]*"[^>]*>\s*(<svg[\s\S]*?<\/svg>)/g)].map((m) => m[1]).reverse();

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = fs
  .readFileSync(path.join(root, 'scripts/ogp.html'), 'utf8')
  .replace('<!--EMBLEM-->', emblem[1])
  .replace('<!--APP_NAME-->', esc(appName))
  .replace('<!--TAGLINE_JA-->', esc(tagJa))
  .replace('<!--TAGLINE_EN-->', esc(tagEn))
  .replace('<!--RANKS-->', ranks.map((s) => `<span>${s}</span>`).join(''));
// 相対パス（../public/fonts）が 効くよう、型紙と同じ場所に 書いて 開く
const tmp = path.join(root, 'scripts/.ogp.rendered.html');
fs.writeFileSync(tmp, html);

(async () => {
  const browser = await chromium.launch(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : {});
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    await page.goto('file://' + tmp);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(root, 'public/ogp.png') });
    console.log('done → public/ogp.png');
  } finally {
    await browser.close();
    fs.rmSync(tmp, { force: true });
  }
})();
