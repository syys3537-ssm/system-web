/**
 * 起動の演出の 段取り（トップだけ。見た目は Boot.astro、背景は field.ts）。
 *
 * - `html.boot` が 付いているとき（Base.astro の 先頭の script が 決める）だけ 演出を 出す。付いていなければ 背景の 場だけ 動かす
 * - 終わり方は 1 つ（`finish`）: 最後まで 進んだ・押した・スクロールした・キーを 押した の どれでも 同じ所を 通る
 * - 終わると `html.boot` を 外して `booted` を 付け、`lv1:booted` を 出す（main.ts が 窓を 開き始める）
 */
import { createField } from './field';

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const plays = root.classList.contains('boot') && !reduced;
const canvas = document.querySelector<HTMLCanvasElement>('canvas.field');
const field = canvas ? createField(canvas, { reduced, dark: plays }) : null;
const layer = document.querySelector<HTMLElement>('.boot-layer');

/** 各段に 入る 時刻（ミリ秒）。アプリの BootSequence の 並びに、前の 鼓動と 後ろの 立ち上げの 行を 足した */
const T = {
  pulse: 240,
  line: 800,
  jolt1: 985,
  recoil: 1040,
  jolt2: 1095,
  open: 1150,
  logs: [1340, 1530, 1720, 1910],
  online: 2190,
  fold: 2760,
  done: 2950,
} as const;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number, p = 3) => 1 - Math.pow(1 - clamp01(x), p);
/** t0 で 立ち上がり、decay ミリ秒で 消えていく 山 */
const spike = (t: number, t0: number, decay: number) => (t < t0 ? 0 : Math.exp(-(t - t0) / decay));
const beat = (t: number, t0: number) => (t < t0 ? 0 : Math.min(1, (t - t0) / 40) * Math.exp(-(t - t0) / 120));

/** 時刻 t の 場の 値（裂け目・空間の波・灯の 広がり） */
function fieldAt(t: number) {
  if (!field) return;
  const p = field.params;
  const aspect = innerWidth / Math.max(1, innerHeight);
  // 鼓動: 2 拍（ドッ・ドッ）。線が 走ったら 消える
  p.pulse = (beat(t, T.pulse) + beat(t, T.pulse + 250) * 1.15) * (t < T.line ? 1 : Math.exp(-(t - T.line) / 50));
  // 裂け目
  p.rift = t < T.line ? 0 : t < T.open ? clamp01((t - T.line) / 50) : Math.exp(-(t - T.open) / 170);
  p.riftW = 0.02 + easeOut((t - T.line) / 170) * (aspect / 2 + 0.25);
  p.riftT = t < T.jolt1 ? 0 : t < T.recoil ? 0.55 : t < T.jolt2 ? 0.22 : t < T.open ? 1 : Math.exp(-(t - T.open) / 130);
  p.flash = 0.09 * spike(t, T.jolt1, 60) + 0.2 * spike(t, T.jolt2, 95) + 0.06 * spike(t, T.online, 170);
  // 空間の波: 2 回目の 引っかかりで 放たれ、通り過ぎた 所から 世界に 灯が 入る。ONLINE で 静かな 波が もう 1 つ
  const reach = Math.hypot(aspect, 1) / 2 + 0.6;
  if (t < T.jolt2) {
    p.wave = 0;
    p.waveAmp = 0;
    p.reveal = 0;
  } else if (t < T.online) {
    const k = clamp01((t - T.jolt2) / (T.online - T.jolt2));
    p.wave = easeOut(k, 2.4) * reach;
    p.waveAmp = Math.pow(1 - k, 1.15);
    p.reveal = p.wave + 0.2;
  } else {
    const k = clamp01((t - T.online) / 1500);
    p.wave = easeOut(k, 2.2) * reach;
    p.waveAmp = 0.42 * (1 - k);
    p.reveal = 9;
  }
}

function settle() {
  if (!field) return;
  Object.assign(field.params, { reveal: 9, rift: 0, riftW: 0, riftT: 0, flash: 0, pulse: 0 });
}

let finished = false;
function finish() {
  if (finished) return;
  finished = true;
  root.classList.remove('boot');
  root.classList.add('booted', 'boot-out');
  setTimeout(() => root.classList.remove('boot-out'), 420);
  document.dispatchEvent(new Event('lv1:booted'));
}

if (plays && layer) {
  const status = layer.querySelector<HTMLElement>('.boot__status');
  const logs = layer.querySelectorAll<HTMLElement>('.boot__log li');
  // 声の 文節を 1 つずつ 打つ ための 順番（終わった後に CSS が 使う）
  document.querySelectorAll<HTMLElement>('.hero__voice .ph').forEach((el, i) => el.style.setProperty('--i', String(i)));

  const marks: [number, string][] = [
    [T.pulse, 'is-pulse'],
    [T.line, 'is-line'],
    [T.jolt1, 'is-jolt1'],
    [T.recoil, 'is-recoil'],
    [T.jolt2, 'is-jolt2'],
    [T.open, 'is-open'],
    [T.online, 'is-online'],
    [T.fold, 'is-fold'],
  ];
  let mark = 0;
  let log = 0;
  let skipped = false;
  const start = performance.now();

  const skip = () => {
    if (finished || skipped) return;
    skipped = true;
    settle();
    if (field) {
      // 途中で 止めても 世界は 灯る: 残りの 波を 1 つ 流す
      field.params.wave = 0;
      field.params.waveAmp = 0;
      field.ambient = true;
    }
    finish();
  };
  layer.addEventListener('pointerdown', skip);
  addEventListener('keydown', skip, { once: true });
  addEventListener('wheel', skip, { once: true, passive: true });
  addEventListener('touchmove', skip, { once: true, passive: true });
  addEventListener('scroll', skip, { once: true, passive: true });

  const tick = (now: number) => {
    if (skipped) return;
    const t = now - start;
    while (mark < marks.length && t >= marks[mark]![0]) {
      layer.classList.add(marks[mark]![1]);
      mark += 1;
    }
    while (log < logs.length && t >= T.logs[log]!) {
      logs[log]!.classList.add('on');
      log += 1;
    }
    // 進みの線: 立ち上がる 行に 合わせて 4 段で 進み、ONLINE で 満ちる
    const span = T.online - T.open;
    const smooth = clamp01((t - T.open) / span);
    const stepped = log / logs.length;
    layer.style.setProperty('--boot-p', String(t >= T.online ? 1 : Math.min(0.97, smooth * 0.45 + stepped * 0.55)));
    if (status && t >= T.online && status.textContent !== status.dataset.online) status.textContent = status.dataset.online ?? 'ONLINE';
    fieldAt(t);
    if (t >= T.done) {
      finish();
      // ONLINE の 波が 消えるまで 場だけ 進めてから、待機に 移る
      const tail = (n: number) => {
        const tt = n - start;
        fieldAt(tt);
        if (tt < T.online + 1500) requestAnimationFrame(tail);
        else if (field) {
          settle();
          field.params.waveAmp = 0;
          field.ambient = true;
        }
      };
      requestAnimationFrame(tail);
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
} else {
  // 演出を 出さない: 何も 待たせない
  root.classList.remove('boot');
  document.dispatchEvent(new Event('lv1:booted'));
}
