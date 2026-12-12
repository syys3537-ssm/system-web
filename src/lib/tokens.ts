/**
 * 色の値。アプリの `Shared/Theme.swift`（docs/DESIGN_SYSTEM.md §1）と 同じ 16 進。
 * CSS 側の 同じ値は `src/styles/global.css` の :root。どちらかを 変えたら 両方を 合わせる。
 * （SVG の紋章は ビルド時に 文字列で作るので、CSS 変数でなく ここの値を 使う）
 */
export const COLOR = {
  void: '#05080E',
  obsidian: '#080D15',
  voidGlow: '#0E223C',
  luminous: '#C6EBFF',
  panel: '#0B1621',
  frame: '#42657D',
  control: '#5A86A3',
  aether: '#9BC9E6',
  light: '#E7F5FF',
  muted: '#819AAF',
  caution: '#D9B37A',
  /** アイコンの「1」の水色。大事な 1 点だけ（global.css の --signal） */
  signal: '#10C8F5',
} as const;

export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

/** ランクの色。ランクを示す場所だけに使う（金は S 級だけ） */
export const RANK_COLOR: Record<Rank, string> = {
  E: '#8E98A4',
  D: '#7FC4A0',
  C: '#7DB4EA',
  B: '#AC98EC',
  A: '#EA8F6C',
  S: '#E8CB7A',
};
