// 機械チェック（verify-site.cjs）と OGP（make-ogp.cjs）が 使う ブラウザの 起動。**画面に 窓を 出さない**ことを ここ 1 か所で 守る。
//
// 2026-12-20: BROWSER_PATH に Arc を 渡していたら、Arc が 画面なしの 指定を 守らず、ページを 開くたびに 空の窓（about:blank）を
// 出し続け、持ち主の 操作が できなくなった。→ 既定は Playwright 専用の 画面の無い ブラウザ（chrome-headless-shell。
// ~/Library/Caches/ms-playwright に 入っている。Playwright の 版と 同じ revision）。
//
// 守っていること:
// 1. BROWSER_PATH を 渡さなければ 画面の無い ブラウザだけを 使う
// 2. 渡されても、最初の 1 ページで 画面なしで 動いているか（User-Agent に Headless が あるか）を 確かめ、違えば すぐ 閉じて 止まる（くり返さない）
// 3. 全体の 時間の上限（既定 5 分。BROWSER_LIMIT_SEC）を 超えたら ブラウザを 閉じて 止まる
const LIMIT_SEC = Number(process.env.BROWSER_LIMIT_SEC || 300);

async function launchHeadless(chromium) {
  const opts = { headless: true };
  if (process.env.BROWSER_PATH) opts.executablePath = process.env.BROWSER_PATH;
  const browser = await chromium.launch(opts);
  const watchdog = setTimeout(async () => {
    console.error(`NG ${LIMIT_SEC} 秒を 超えたので ブラウザを 閉じて 止めます（BROWSER_LIMIT_SEC で 変えられる）`);
    await browser.close().catch(() => {});
    process.exit(2);
  }, LIMIT_SEC * 1000);
  try {
    const probe = await browser.newPage();
    const ua = await probe.evaluate(() => navigator.userAgent);
    await probe.close();
    if (!/Headless/i.test(ua)) {
      throw new Error(
        `このブラウザは 画面なしで 動いていません（User-Agent: ${ua}）。窓が 出続けるので 止めました。BROWSER_PATH を 外して Playwright の 画面の無い ブラウザを 使ってください`,
      );
    }
  } catch (e) {
    clearTimeout(watchdog);
    await browser.close().catch(() => {});
    throw e;
  }
  const close = async () => {
    clearTimeout(watchdog);
    await browser.close().catch(() => {});
  };
  return { browser, close };
}

module.exports = { launchHeadless };
