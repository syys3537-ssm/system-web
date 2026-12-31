// 公開前の 機械チェックと 撮影。`npm run build` → `npx astro preview --port 4329` を 立ててから:
//   PW_PATH="$(ls -d ~/.npm/_npx/*/node_modules/playwright | head -1)" \
//   node scripts/verify-site.cjs http://localhost:4329/system-web/ docs/screenshots
// ブラウザは Playwright 専用の 画面の無い ブラウザ（窓を 出さない。起動は headless-browser.cjs の 1 か所。**Arc を 渡さない**。2026-12-20）。
// 見るもの（トップ・利用規約・プライバシーポリシー・サポートの ja / en。PAGES は site.ts の PagePath と そろえる）:
// 横に はみ出さない / 見出しの 文節が 窓から はみ出さない / 404 が無い / 外部への リクエストが 1 つも無い /
// 書体が 3 つとも 読み込まれる / JS なし・動きを減らす設定でも 窓が 全部 見える / canonical・hreflang・OGP がある。
// 文の中の リンクと span の 端に 余計な 空きが 無い（「利用規約 に」。Astro 7 で 改行が 空きとして 残った）。
// 公開前に 埋める値（site.ts の OPERATOR_NAME・CONTACT_EMAIL）が 空なら 警告（WARN）を出す。失敗には 数えない。
// 撮影: トップは 全画面（ja / en × 携帯 / 机上）と JS なし、ほかの ページは 携帯の 全画面。
const { chromium } = require(process.env.PW_PATH || 'playwright');
const { launchHeadless } = require('./headless-browser.cjs');
const fs = require('fs');

(async () => {
  const [base, outDir] = process.argv.slice(2);
  if (!base || !outDir) throw new Error('使い方: node scripts/verify-site.cjs <URL> <撮影の置き場>');
  fs.mkdirSync(outDir, { recursive: true });
  const origin = new URL(base).origin;
  const { browser, close } = await launchHeadless(chromium);
  const problems = [];
  const note = (m) => {
    problems.push(m);
    console.log('NG ' + m);
  };
  // 公開前に 埋める値 → それが 出ている ページ
  const unfilled = new Map();
  const PAGES = ['', 'terms/', 'privacy/', 'support/'];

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

  for (const lang of ['ja', 'en']) for (const path of PAGES) {
    const url = base + (lang === 'en' ? 'en/' : '') + path;
    const top = path === '';
    // 報告と 撮影の 名前（トップは ja / en だけ。ほかは ja-terms など）
    const tag = top ? lang : `${lang}-${path.replace(/\/$/, '')}`;
    for (const width of [320, 375, 390, 768, 1024, 1280, 1440]) {
      const mobile = width < 700;
      const { ctx, page } = await open(url, { viewport: { width, height: mobile ? 812 : 900 } });
      await scrollThrough(page);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 0) note(`${tag} ${width}px: 横に ${over}px はみ出している`);
      // 文節（.ph は 折り返さない）・ボタン・画面の撮影が 親の窓から はみ出していないか
      const cut = await page.evaluate(() =>
        [...document.querySelectorAll('.ph, .cta, .shot, .lbl, .declared__text, .rung__crit, .rich__link, .rich__unfilled')]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            const box = el.closest('.win__body, .flow__head, .top, .foot');
            if (!box || r.width === 0) return false;
            const b = box.getBoundingClientRect();
            return r.right > b.right + 1 || r.left < b.left - 1;
          })
          .map((el) => (el.textContent || el.className).trim().slice(0, 40)),
      );
      if (cut.length) note(`${tag} ${width}px: 枠から はみ出している: ${cut.join(' / ')}`);
      // 開いていない窓が 残っていないか
      const closed = await page.evaluate(() => [...document.querySelectorAll('[data-reveal]:not(.on)')].length);
      if (closed) note(`${tag} ${width}px: 開いていない窓が ${closed} 枚`);
      // 押せる所は 44px 以上（文の中の リンク .rich__link は 除く = WCAG 2.5.8 の 例外。リンクだけの 行は --solo で 数える）
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('a, button')]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            const inline = el.classList.contains('rich__link') && !el.classList.contains('rich__link--solo');
            return r.width > 0 && el.className !== 'skip-link' && !inline && (r.height < 44 || r.width < 44);
          })
          .map((el) => el.textContent.trim().slice(0, 30)),
      );
      if (small.length) note(`${tag} ${width}px: 44px 未満の 押せる所: ${small.join(' / ')}`);
      if (width === 390) {
        // 隣の 字に じかに 続く 行内の要素の 端に 空きが 無いか（あると「利用規約 に」と 見える）
        const gaps = await page.evaluate(() =>
          [...document.querySelectorAll('body a, body span')]
            .filter((el) => {
              if (getComputedStyle(el).display !== 'inline') return false;
              const text = el.textContent;
              const before = el.previousSibling?.nodeType === 3 ? el.previousSibling.data : '';
              const after = el.nextSibling?.nodeType === 3 ? el.nextSibling.data : '';
              return (/^\s/.test(text) && /\S$/.test(before)) || (/\s$/.test(text) && /^\S/.test(after));
            })
            .map((el) => el.textContent.trim().slice(0, 30)),
        );
        if (gaps.length) note(`${tag} ${width}px: 文の中の 要素の 端に 空きが ある: ${gaps.join(' / ')}`);
        const names = await page.evaluate(() =>
          [...new Set([...document.querySelectorAll('[data-unfilled]')].map((el) => el.dataset.unfilled))],
        );
        for (const n of names) unfilled.set(n, [...(unfilled.get(n) || []), tag]);
      }
      if (width === 390 || width === 1280) {
        const fonts = await page.evaluate(() =>
          [...document.fonts].map((f) => `${f.family}:${f.status}`).filter((s) => !s.endsWith(':loaded')),
        );
        if (fonts.length) note(`${tag} ${width}px: 読み込まれていない書体: ${fonts.join(' / ')}`);
        if (top || mobile) {
          const name = `${tag}-${mobile ? 'mobile' : 'desktop'}-full.jpg`;
          await page.screenshot({ path: `${outDir}/${name}`, fullPage: true, quality: 80 });
          if (top) await page.screenshot({ path: `${outDir}/${tag}-${mobile ? 'mobile' : 'desktop'}-first.jpg`, quality: 80 });
          console.log('shot ' + name);
        }
      }
      await ctx.close();
    }

    // JS なし: 窓が 最初から 全部 見える
    {
      const { ctx, page } = await open(url, { viewport: { width: 390, height: 812 }, javaScriptEnabled: false });
      const hidden = await page.evaluate(() =>
        [...document.querySelectorAll('[data-reveal]')].filter((el) => getComputedStyle(el).opacity !== '1').length,
      );
      if (hidden) note(`${tag} JS なし: 見えない窓が ${hidden} 枚`);
      if (top) await page.screenshot({ path: `${outDir}/${lang}-mobile-nojs.jpg`, fullPage: true, quality: 80 });
      await ctx.close();
    }
    // 動きを減らす設定: 最初から 開いている
    {
      const { ctx, page } = await open(url, { viewport: { width: 390, height: 812 }, reducedMotion: 'reduce' });
      const closed = await page.evaluate(() => [...document.querySelectorAll('[data-reveal]:not(.on)')].length);
      if (closed) note(`${tag} reduced motion: 開いていない窓が ${closed} 枚`);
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
        note(`${tag} head/構造: ${JSON.stringify(head)}`);
      // canonical は その ページ自身（公開先の URL なので path だけ 比べる）
      if (head.canonical && new URL(head.canonical).pathname !== new URL(url).pathname)
        note(`${tag} canonical が 別の ページ: ${head.canonical}`);
      console.log(`${tag} head: ${JSON.stringify(head)}`);
      await ctx.close();
    }
  }

  await close();
  // 公開前に 埋める値は 警告だけ（失敗に 数えない。README「公開までに 持ち主が やること」）
  for (const [n, tags] of unfilled) console.log(`WARN 公開前に 記入: ${n}（src/lib/site.ts）が 空 — ${tags.join(' ')}`);
  console.log(problems.length ? `\n${problems.length} 件の 問題` : '\nOK: 問題なし');
  process.exit(problems.length ? 1 : 0);
})();
