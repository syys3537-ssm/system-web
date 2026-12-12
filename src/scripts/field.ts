/**
 * 背景の「場」（THE VOID）。画面いっぱいの 1 枚の シェーダーで、暗い空間・星・遠くの地平と 床の格子・空間の波を 描く。
 * アプリの 起動の演出（BootSplash + Effects.metal の riftRipple）と 背景（SystemBackground）の Web 版。
 *
 * - 外から 読み込むものは 無い（画像も ライブラリも 使わない。WebGL 1 だけ）
 * - WebGL が 無い端末では 何も しない（CSS の 背景と .dust が そのまま 見える）
 * - 動きを 減らす設定では 止まった 1 枚だけ 描く
 * - 画面に 出ていないとき（別のタブ）は 描かない
 */

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_reveal;   // 世界に 灯が 入った 半径（高さ = 1）。波と 一緒に 広がる
uniform float u_wave;     // 空間の波の 半径
uniform float u_waveAmp;  // 波の 強さ
uniform float u_rift;     // 裂け目（横の 光の線）の 強さ
uniform float u_riftW;    // 裂け目の 半分の 長さ
uniform float u_riftT;    // 裂け目の 太さ（こじ開ける ほど 太る）
uniform float u_flash;
uniform float u_pulse;    // 起動前の 鼓動
uniform vec2 u_ptr;       // 視差（-1..1）
uniform vec2 u_origin;    // 波と 裂け目の 中心（高さ = 1 の 座標）

const vec3 VOID = vec3(0.020, 0.031, 0.055);
const vec3 GLOW = vec3(0.055, 0.133, 0.235);
const vec3 LUM = vec3(0.776, 0.922, 1.0);
const vec3 AETHER = vec3(0.608, 0.788, 0.902);

float hash(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float stars(vec2 uv, float scale, float radius, float t){
  vec2 g = uv * scale;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  float h = hash(id);
  vec2 o = (vec2(hash(id + 1.7), hash(id + 9.2)) - 0.5) * 0.7;
  float d = length(f - o);
  float tw = 0.55 + 0.45 * sin(t * (0.5 + h * 1.7) + h * 40.0);
  return smoothstep(radius, 0.0, d) * tw * step(0.84, h);
}

void main(){
  vec2 uv01 = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec2 c = p - u_origin;
  float dist = length(c);
  vec2 dir = dist > 0.0001 ? c / dist : vec2(0.0);

  // 空間の波: 輪の所で 空間が 外へ 押される
  float ring = exp(-pow((dist - u_wave) / 0.075, 2.0)) * u_waveAmp;
  vec2 q = p + dir * ring * 0.055;
  float lit = smoothstep(u_reveal, u_reveal - 0.4, length(q - u_origin));
  float t = u_time;

  vec3 col = VOID;

  // 左上と 右下から にじむ 濃紺（CSS の 背景と 同じ構成）
  float n1 = exp(-pow(length((uv01 - vec2(0.18, 1.0)) * vec2(1.25, 1.8)), 2.0) * 2.2);
  float n2 = exp(-pow(length((uv01 - vec2(0.9, 0.0)) * vec2(1.4, 2.0)), 2.0) * 2.6);
  float breath = 0.92 + 0.08 * sin(t * 0.5);
  col += GLOW * (0.78 * n1 + 0.36 * n2) * breath * (0.12 + 0.88 * lit);

  // 星（3 層。奥ほど 細かく 遅い。ゆっくり 上へ 流れる）
  float s = 0.0;
  s += stars(q + u_ptr * 0.012 + vec2(0.0, t * 0.006), 9.0, 0.020, t) * 0.95;
  s += stars(q + u_ptr * 0.007 + vec2(3.1, t * 0.004), 17.0, 0.030, t) * 0.6;
  s += stars(q + u_ptr * 0.003 + vec2(7.7, t * 0.002), 31.0, 0.050, t) * 0.34;
  col += LUM * s * lit * 0.85;

  // 遠くの地平と 床の格子
  float h = -0.17 + u_ptr.y * 0.008;
  float below = h - q.y;
  if (below > 0.0) {
    float z = 1.0 / max(below, 0.0008);
    float wx = (q.x + u_ptr.x * 0.01) * z * 0.62;
    float wz = z * 0.62 + t * 0.085;
    float px = z * 0.62 / u_res.y;
    float lx = abs(fract(wx) - 0.5);
    float lz = abs(fract(wz) - 0.5);
    float gx = smoothstep(px * 1.6 + 0.004, 0.0, lx);
    float gz = smoothstep(px * z * 1.6 + 0.004, 0.0, lz);
    float fade = smoothstep(0.0, 0.05, below) * exp(-z * 0.075);
    float grid = max(gx, gz) * fade;
    col += AETHER * grid * 0.2 * lit;
    // 格子の線を 奥から 手前へ 走る 光（生きている 印）
    float lane = floor(wx);
    float packet = smoothstep(0.93, 1.0, fract(z * 0.05 + t * 0.11 + hash(vec2(lane, 3.0)))) * step(0.72, hash(vec2(lane, 8.0)));
    col += LUM * packet * gx * fade * 0.55 * lit;
  }
  float hx = smoothstep(1.0, 0.15, abs(q.x) / (aspect * 0.5));
  float hl = exp(-pow((q.y - h) / 0.0035, 2.0));
  col += AETHER * hl * hx * (0.3 + 0.1 * sin(t * 0.9)) * lit;
  col += GLOW * exp(-max(q.y - h, 0.0) / 0.09) * step(h, q.y) * 0.55 * hx * lit;

  // 波の 輪（細い 光 + 広い にじみ）
  col += LUM * ring * 0.42;
  col += AETHER * exp(-pow((dist - u_wave) / 0.22, 2.0)) * u_waveAmp * 0.07;

  // 裂け目（虚空に 走る 1 本の 光の線）
  float rx = smoothstep(u_riftW, u_riftW - 0.18, abs(c.x));
  float core = exp(-pow(c.y / (0.0022 + u_riftT * 0.004), 2.0));
  float halo = exp(-pow(c.y / (0.03 + u_riftT * 0.05), 2.0));
  col += LUM * (core + halo * 0.3) * rx * u_rift;

  // 鼓動（起動の前に 1 点が 脈を 打つ）
  col += AETHER * u_pulse * (exp(-dist * dist / 0.00045) * 1.4 + exp(-dist * dist / 0.018) * 0.22);

  col += LUM * u_flash * (0.55 + 0.45 * exp(-dist * 2.2));

  // 四隅の 暗転と、帯に ならない ための 細かい むら
  col *= 1.0 - 0.38 * smoothstep(0.45, 1.05, length((uv01 - 0.5) * vec2(1.0, 1.15)) * 1.35);
  col += (hash(gl_FragCoord.xy + fract(t) * 61.0) - 0.5) * (1.6 / 255.0);
  gl_FragColor = vec4(col, 1.0);
}`;

export interface Field {
  /** シェーダーに 渡す値。起動の演出（boot.ts）が 書き換える */
  params: {
    reveal: number;
    wave: number;
    waveAmp: number;
    rift: number;
    riftW: number;
    riftT: number;
    flash: number;
    pulse: number;
    originX: number;
    originY: number;
  };
  /** 待機中の 波（ときどき 静かに 1 つ 広がる）を 出すか。起動の演出の 間は 止める */
  ambient: boolean;
}

/** 最初から 灯が 入っている 状態（起動の演出を 出さないとき） */
const SETTLED = { reveal: 9, wave: 0, waveAmp: 0, rift: 0, riftW: 0, riftT: 0, flash: 0, pulse: 0, originX: 0, originY: 0 };

export function createField(canvas: HTMLCanvasElement, opts: { reduced: boolean; dark: boolean }): Field | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(prog, name);
  const U = {
    res: u('u_res'),
    time: u('u_time'),
    reveal: u('u_reveal'),
    wave: u('u_wave'),
    waveAmp: u('u_waveAmp'),
    rift: u('u_rift'),
    riftW: u('u_riftW'),
    riftT: u('u_riftT'),
    flash: u('u_flash'),
    pulse: u('u_pulse'),
    ptr: u('u_ptr'),
    origin: u('u_origin'),
  };

  const field: Field = {
    params: opts.dark ? { ...SETTLED, reveal: 0 } : { ...SETTLED },
    ambient: !opts.dark,
  };

  // 画素の数を 抑える（全画面の シェーダーなので、細かさより 滑らかさと 電池）
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };

  let ptrX = 0;
  let ptrY = 0;
  let tx = 0;
  let ty = 0;
  if (!opts.reduced && matchMedia('(pointer: fine)').matches) {
    window.addEventListener(
      'pointermove',
      (e) => {
        tx = (e.clientX / innerWidth) * 2 - 1;
        ty = -((e.clientY / innerHeight) * 2 - 1);
      },
      { passive: true },
    );
  }

  const start = performance.now();
  let ambientAt = 9; // 最初の 待機中の 波（秒）
  let ambientFrom = -1;

  const draw = (now: number) => {
    resize();
    const t = (now - start) / 1000;
    const p = field.params;
    let wave = p.wave;
    let amp = p.waveAmp;
    if (field.ambient && !opts.reduced) {
      // 待機中: 十数秒に 1 度、静かな 波が 1 つ 広がる（システムの 脈）
      if (ambientFrom < 0 && t > ambientAt) ambientFrom = t;
      if (ambientFrom >= 0) {
        const k = (t - ambientFrom) / 3.2;
        if (k >= 1) {
          ambientFrom = -1;
          ambientAt = t + 11 + Math.random() * 6;
        } else {
          wave = (1 - Math.pow(1 - k, 2.2)) * 1.9;
          amp = 0.2 * (1 - k);
        }
      }
    }
    ptrX += (tx - ptrX) * 0.04;
    ptrY += (ty - ptrY) * 0.04;
    gl.uniform2f(U.res, canvas.width, canvas.height);
    gl.uniform1f(U.time, opts.reduced ? 0 : t);
    gl.uniform1f(U.reveal, p.reveal);
    gl.uniform1f(U.wave, wave);
    gl.uniform1f(U.waveAmp, amp);
    gl.uniform1f(U.rift, p.rift);
    gl.uniform1f(U.riftW, p.riftW);
    gl.uniform1f(U.riftT, p.riftT);
    gl.uniform1f(U.flash, p.flash);
    gl.uniform1f(U.pulse, p.pulse);
    gl.uniform2f(U.ptr, ptrX, ptrY);
    gl.uniform2f(U.origin, p.originX, p.originY);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  if (opts.reduced) {
    draw(start);
    window.addEventListener('resize', () => draw(start));
  } else {
    let raf = 0;
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    document.addEventListener('visibilitychange', () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(loop);
    });
  }
  canvas.classList.add('on');
  return field;
}
