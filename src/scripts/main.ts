/**
 * ページの ふるまい（これだけ）。
 * - [data-reveal] … 画面に入ったら .on を付ける（窓が 1 本の線から 開く。動きは CSS 側）
 * 動きを減らす設定・IntersectionObserver の無い環境では、最初から すべて 開いた状態にする。
 * 起動の演出（boot.ts。トップだけ）の 間は 待ち、終わってから 開き始める。
 * スクロールを 乗っ取らない。読むこと・止めることを 常に 優先する。
 */

function start() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const windows = document.querySelectorAll<HTMLElement>('[data-reveal]');

  if (reduced || !('IntersectionObserver' in window)) {
    windows.forEach((el) => el.classList.add('on'));
  } else {
    const io = new IntersectionObserver(
      (entries, obs) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('on');
            obs.unobserve(e.target);
          }
        }
      },
      // 窓の 上端が 画面の下から 1 割ほど 入ったら 開く
      { threshold: 0, rootMargin: '0px 0px -10% 0px' },
    );
    windows.forEach((el) => io.observe(el));
  }
}

if (document.documentElement.classList.contains('boot')) document.addEventListener('lv1:booted', start, { once: true });
else start();
