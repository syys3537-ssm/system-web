/**
 * 紋章（SVG）。アプリの `Shared/Emblems.swift`（SwiftUI の Canvas で描いた 独自の幾何学図形）を
 * そのまま SVG に 移したもの。比率・線の重なり・ランクごとの 進み方は アプリと 同じ。
 * アプリ側の 紋章を 変えたら ここも 合わせる。既存作品の 意匠は 使わない（DESIGN_PHILOSOPHY §5）。
 *
 * ビルド時に 文字列で 作る（実行時の JS は 要らない）。
 */
import { COLOR, RANK_COLOR, type Rank } from './tokens';

const f = (n: number) => Number(n.toFixed(2));

function polygon(cx: number, cy: number, r: number, sides: number, rotation = -90): string {
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const a = ((rotation + (i * 360) / sides) * Math.PI) / 180;
    pts.push(`${f(cx + r * Math.cos(a))},${f(cy + r * Math.sin(a))}`);
  }
  return pts.join(' ');
}

function ray(cx: number, cy: number, from: number, to: number, deg: number): string {
  const a = (deg * Math.PI) / 180;
  return `M${f(cx + from * Math.cos(a))} ${f(cy + from * Math.sin(a))}L${f(cx + to * Math.cos(a))} ${f(cy + to * Math.sin(a))}`;
}

/**
 * SYSTEM の紋章。目盛りの環を 縦に 貫く 菱形と、その中央の 縦の瞳。
 * `size` は viewBox の一辺（表示の大きさは CSS で決める）。
 */
export function systemEmblemSvg(size = 120, color: string = COLOR.aether): string {
  const c = size / 2;
  const r = size / 2;
  const line = Math.max(0.6, r / 46);
  const ring = r * 0.76;
  const parts: string[] = [];

  parts.push(`<circle cx="${c}" cy="${c}" r="${f(ring)}" stroke="${COLOR.frame}" stroke-width="${f(line)}"/>`);
  const ticksLong: string[] = [];
  const ticksShort: string[] = [];
  for (let i = 0; i < 48; i++) {
    const long = i % 4 === 0;
    const cardinal = i % 12 === 0;
    if (cardinal) continue;
    const d = ray(c, c, ring, ring + r * (long ? 0.085 : 0.04), i * 7.5 - 90);
    (long ? ticksLong : ticksShort).push(d);
  }
  parts.push(`<path d="${ticksLong.join('')}" stroke="${color}" stroke-opacity="0.8" stroke-width="${f(line)}"/>`);
  parts.push(`<path d="${ticksShort.join('')}" stroke="${COLOR.frame}" stroke-width="${f(line)}"/>`);
  parts.push(
    `<polygon points="${polygon(c, c, ring * 0.86, 4, -45)}" stroke="${color}" stroke-opacity="0.42" stroke-width="${f(line)}"/>`,
  );
  parts.push(`<circle cx="${c}" cy="${c}" r="${f(r * 0.38)}" stroke="${COLOR.frame}" stroke-width="${f(line)}"/>`);
  // 環を 貫く 菱形
  const w = r * 0.5;
  const h = r * 0.98;
  parts.push(
    `<polygon points="${f(c)},${f(c - h)} ${f(c + w)},${f(c)} ${f(c)},${f(c + h)} ${f(c - w)},${f(c)}" stroke="${color}" stroke-width="${f(line * 1.25)}" stroke-linejoin="miter"/>`,
  );
  // 菱形の 左右の頂点の 節
  for (const sx of [-1, 1]) {
    const px = c + sx * r * 0.5;
    parts.push(
      `<polygon points="${polygon(px, c, r * 0.045, 4)}" fill="${COLOR.void}" stroke="${color}" stroke-width="${f(line)}"/>`,
    );
  }
  // 中央の瞳（縦のレンズ形）
  const eye = r * 0.3;
  parts.push(
    `<path class="eye" d="M${f(c)} ${f(c - eye)}Q${f(c + eye * 0.62)} ${f(c)} ${f(c)} ${f(c + eye)}Q${f(c - eye * 0.62)} ${f(c)} ${f(c)} ${f(c - eye)}Z" fill="${color}"/>`,
  );
  parts.push(`<polygon points="${polygon(c, c, eye * 0.24, 4)}" fill="${COLOR.void}"/>`);

  return `<svg viewBox="0 0 ${size} ${size}" fill="none" aria-hidden="true" focusable="false">${parts.join('')}</svg>`;
}

export const RANKS: readonly Rank[] = ['E', 'D', 'C', 'B', 'A', 'S'];

/**
 * ランクの紋章。六角形を 核に、ランクが上がるたびに 構造が 1 つずつ 足される
 * （E 六角形 → D 内側の六角形 → C 環と頂点の節 → B 重ねた六角形と目盛り → A 光条と塗った節 → S 二重の環・24 本の光条・頂の飾り）。
 * 文字（E〜S）は 紋章の中に 置く（読み上げは 呼ぶ側で 付ける）。
 */
export function rankEmblemSvg(rank: Rank, size = 100): string {
  const color = RANK_COLOR[rank];
  const tier = RANKS.indexOf(rank);
  const c = size / 2;
  const r = size / 2;
  const line = Math.max(0.7, r / 36);
  const core = r * (tier >= 4 ? 0.62 : 0.7);
  const parts: string[] = [];
  const id = `rg-${rank}`;

  if (tier >= 5) {
    parts.push(
      `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="0.34"/><stop offset="1" stop-color="${color}" stop-opacity="0.06"/></radialGradient></defs>`,
    );
    parts.push(`<polygon points="${polygon(c, c, core, 6)}" fill="url(#${id})"/>`);
  } else if (tier >= 3) {
    parts.push(`<polygon points="${polygon(c, c, core, 6)}" fill="${color}" fill-opacity="0.08"/>`);
  }
  if (tier >= 4) {
    const count = tier >= 5 ? 24 : 12;
    const long: string[] = [];
    const short: string[] = [];
    for (let i = 0; i < count; i++) {
      const isLong = i % 2 === 0;
      (isLong ? long : short).push(ray(c, c, r * 0.8, r * (isLong ? 0.99 : 0.9), (i * 360) / count - 90));
    }
    parts.push(`<path d="${long.join('')}" stroke="${color}" stroke-opacity="0.95" stroke-width="${f(line)}"/>`);
    parts.push(`<path d="${short.join('')}" stroke="${color}" stroke-opacity="0.55" stroke-width="${f(line)}"/>`);
  }
  if (tier >= 3) {
    const ring = r * (tier >= 4 ? 0.76 : 0.92);
    const count = tier >= 5 ? 48 : 24;
    const ticks: string[] = [];
    for (let i = 0; i < count; i++) {
      if (i % (count / 6) === 0) continue;
      ticks.push(ray(c, c, ring * 0.955, ring, (i * 360) / count - 90));
    }
    parts.push(`<path d="${ticks.join('')}" stroke="${color}" stroke-opacity="0.45" stroke-width="${f(line * 0.6)}"/>`);
  }
  if (tier >= 2) {
    const ring = r * (tier >= 4 ? 0.76 : 0.92);
    parts.push(
      `<circle cx="${c}" cy="${c}" r="${f(ring)}" stroke="${color}" stroke-opacity="0.55" stroke-width="${f(line * 0.8)}"/>`,
    );
    if (tier >= 5) {
      parts.push(
        `<circle cx="${c}" cy="${c}" r="${f(ring * 0.93)}" stroke="${color}" stroke-opacity="0.35" stroke-width="${f(line * 0.6)}"/>`,
      );
    }
  }
  if (tier >= 3) {
    parts.push(
      `<polygon points="${polygon(c, c, core, 6, 0)}" stroke="${color}" stroke-opacity="0.6" stroke-width="${f(line)}"/>`,
    );
  }
  parts.push(
    `<polygon points="${polygon(c, c, core, 6)}" stroke="${color}" stroke-width="${f(line * (tier >= 4 ? 1.4 : 1.1))}"/>`,
  );
  if (tier >= 1) {
    parts.push(
      `<polygon points="${polygon(c, c, core * 0.74, 6, tier >= 3 ? -90 : -60)}" stroke="${color}" stroke-opacity="0.5" stroke-width="${f(line * 0.8)}"/>`,
    );
  }
  if (tier >= 2) {
    for (let i = 0; i < 6; i++) {
      const a = ((i * 60 - 90) * Math.PI) / 180;
      const px = c + core * Math.cos(a);
      const py = c + core * Math.sin(a);
      parts.push(
        `<polygon points="${polygon(px, py, r * 0.045 * 1.6, 4)}" fill="${tier >= 4 ? color : COLOR.void}" stroke="${color}" stroke-width="${f(line * 0.7)}"/>`,
      );
    }
  }
  if (tier >= 5) {
    for (const sy of [-1, 1]) {
      const py = c + sy * r * 0.8;
      parts.push(
        `<polygon points="${polygon(c, py, r * 0.085, 4)}" fill="${COLOR.void}" stroke="${color}" stroke-width="${f(line)}"/>`,
      );
      parts.push(`<polygon points="${polygon(c, py, r * 0.035, 4)}" fill="${color}"/>`);
    }
  }
  return `<svg viewBox="0 0 ${size} ${size}" fill="none" aria-hidden="true" focusable="false">${parts.join('')}</svg>`;
}
