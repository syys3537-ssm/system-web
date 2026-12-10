// 公開前の 機械チェックと 撮影。`npm run build` → `npx astro preview --port 4329` を 立ててから:
//   PW_PATH="$(ls -d ~/.npm/_npx/*/node_modules/playwright | head -1)" \
//   BROWSER_PATH="/Applications/Arc.app/Contents/MacOS/Arc" \
//   node scripts/verify-site.cjs http://localhost:4329/system-web/ docs/screenshots
// ブラウザは 新しく入れない（手元の Chromium 系を BROWSER_PATH で渡す。make-ogp.cjs と同じ）。
// 見るもの: 横に はみ出さない / 見出しの 文節が 窓から はみ出さない / 404 が無い / 外部への リクエストが 1 つも無い /
// 書体が 3 つとも 読み込まれる / JS なし・動きを減らす設定でも 窓が 全部 見える / canonical・hreflang・OGP がある。
// 全画面（ja / en × 携帯 / 机上）と JS なしを 撮る。
const { chromium } = require(process.env.PW_PATH || 'playwright');
const fs = require('fs');

(async () => {
  const [base, outDir] = process.argv.slice(2);
  if (!base || !outDir) throw new Error('使い方: node scripts/verify-site.cjs <URL> <撮影の置き場>');
  fs.mkdirSync(outDir, { recursive: true });
  const origin = new URL(base).origin;
  const browser = await chromium.launch(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : {});
  const problems = [];
  const note = (m) => {
    problems.push(m);
    console.log('NG ' + m);
  };

  async function open(url, opts) {
    // 全画面の撮影は 縦に長いので 等倍（2 倍だと 撮影の上限を 超える）
    const ctx = await browser.newContext({ deviceScaleFactor: 1, ...opts });
    const page = await ctx.newPage();
    page.on('request', (r) => {
      const u = r.url();
      if (!u.startsWith(origin) && !u.startsWith('data:')) note(`外部への リクエスト: ${u}`);
    });
    page.on('response', (r) => {
      if (r.status() >= 400) note(`${r.status()} ${r.url()}`);
    });
    page.on('requestfailed', (r) => note(`failed ${r.url()}`));
    page.on('pageerror', (e) => note(`JS のエラー: ${e.message}`));
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    return { ctx, page };
  }
  // 窓を 全部 開かせる（スクロールで 視界に入れる）
  const scrollThrough = (page) =>
    page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.5) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      scrollTo(0, document.body.scrollHeight);
      await new Promise((r) => setTimeout(r, 300));
      scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 900));
    });

  for (const lang of ['ja', 'en']) {
    const url = base + (lang === 'en' ? 'en/' : '');
    for (const width of [320, 375, 390, 768, 1024, 1280, 1440]) {
      const mobile = width < 700;
      const { ctx, page } = await open(url, { viewport: { width, height: mobile ? 812 : 900 } });
      await scrollThrough(page);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 0) note(`${lang} ${width}px: 横に ${over}px はみ出している`);
      // 文節（.ph は 折り返さない）・ボタン・画面の撮影が 親の窓から はみ出していないか
      const cut = await page.evaluate(() =>
        [...document.querySelectorAll('.ph, .cta, .shot, .lbl, .declared__text, .rung__crit')]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            const box = el.closest('.win__body, .flow__head, .top, .foot');
            if (!box || r.width === 0) return false;
            const b = box.getBoundingClientRect();
            return r.right > b.right + 1 || r.left < b.left - 1;
          })
          .map((el) => (el.textContent || el.className).trim().slice(0, 40)),
      );
      if (cut.length) note(`${lang} ${width}px: 枠から はみ出している: ${cut.join(' / ')}`);
      // 開いていない窓が 残っていないか
      const closed = await page.evaluate(() => [...document.querySelectorAll('[data-reveal]:not(.on)')].length);
      if (closed) note(`${lang} ${width}px: 開いていない窓が ${closed} 枚`);
      // 押せる所は 44px 以上
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('a, button')]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && el.className !== 'skip-link' && (r.height < 44 || r.width < 44);
          })
          .map((el) => el.textContent.trim().slice(0, 30)),
      );
      if (small.length) note(`${lang} ${width}px: 44px 未満の 押せる所: ${small.join(' / ')}`);
      if (width === 390 || width === 1280) {
        const fonts = await page.evaluate(() =>
          [...document.fonts].map((f) => `${f.family}:${f.status}`).filter((s) => !s.endsWith(':loaded')),
        );
        if (fonts.length) note(`${lang} ${width}px: 読み込まれていない書体: ${fonts.join(' / ')}`);
        const name = `${lang}-${mobile ? 'mobile' : 'desktop'}-full.jpg`;
        await page.screenshot({ path: `${outDir}/${name}`, fullPage: true, quality: 80 });
        await page.screenshot({ path: `${outDir}/${lang}-${mobile ? 'mobile' : 'desktop'}-first.jpg`, quality: 80 });
        console.log('shot ' + name);
      }
      await ctx.close();
    }

    // JS なし: 窓が 最初から 全部 見える
    {
      const { ctx, page } = await open(url, { viewport: { width: 390, height: 812 }, javaScriptEnabled: false });
      const hidden = await page.evaluate(() =>
        [...document.querySelectorAll('[data-reveal]')].filter((el) => getComputedStyle(el).opacity !== '1').length,
      );
      if (hidden) note(`${lang} JS なし: 見えない窓が ${hidden} 枚`);
      await page.screenshot({ path: `${outDir}/${lang}-mobile-nojs.jpg`, fullPage: true, quality: 80 });
      await ctx.close();
    }
    // 動きを減らす設定: 最初から 開いている
    {
      const { ctx, page } = await open(url, { viewport: { width: 390, height: 812 }, reducedMotion: 'reduce' });
      const closed = await page.evaluate(() => [...document.querySelectorAll('[data-reveal]:not(.on)')].length);
      if (closed) note(`${lang} reduced motion: 開いていない窓が ${closed} 枚`);
      await ctx.close();
    }
    // head の 決まりもの
    {
      const { ctx, page } = await open(url, { viewport: { width: 1280, height: 900 } });
      const head = await page.evaluate(() => ({
        canonical: document.querySelector('link[rel=canonical]')?.href,
        hreflang: document.querySelectorAll('link[hreflang]').length,
        og: document.querySelector('meta[property="og:image"]')?.content,
        h1: document.querySelectorAll('h1').length,
        imgsNoAlt: [...document.querySelectorAll('img')].filter((i) => !i.alt).length,
      }));
      if (!head.canonical || head.hreflang !== 3 || !head.og || head.h1 !== 1 || head.imgsNoAlt)
        note(`${lang} head/構造: ${JSON.stringify(head)}`);
      console.log(`${lang} head: ${JSON.stringify(head)}`);
      await ctx.close();
    }
  }

  await browser.close();
  console.log(problems.length ? `\n${problems.length} 件の 問題` : '\nOK: 問題なし');
  process.exit(problems.length ? 1 : 0);
})();
