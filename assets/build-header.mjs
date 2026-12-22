/*
 * Renders header-dark.gif and header-light.gif.   node assets/build-header.mjs
 * Needs Node 20+, ffmpeg on PATH, and Chrome (set CHROME if it is not in the default place).
 *
 * The background is a port of the DitherField hero: fractal value noise stretched along x, drifting
 * left, quantised to four levels with a 4x4 Bayer matrix. The text is typeset by Chrome and laid on top.
 *
 * GitHub shows a profile README 846 CSS px wide. The GIF is exactly twice that and a dither cell is
 * exactly 6 px, so the cells stay square and even. Change W and that stops being true.
 */
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const TEXT = {
  kicker: 'Senior penetration tester',
  title: 'ischyr.',
  body: 'Adversary simulation, red team operations<br>and exploit development.',
  chips: ['OSCE³', 'OSEP', 'OSWE', 'OSED', 'OSCP', 'CRTO', 'CRTP', 'PNPT'],
};
const THEMES = {
  dark: { surface: '#0a0a0a', line: '#1f1f1f', strong: '#2e2e2e', fg: '#fafafa', muted: '#a3a3a3', subtle: '#878787', invert: '#000000', ink: 255, intensity: 1 },
  light: { surface: '#ffffff', line: '#e5e5e5', strong: '#d4d4d4', fg: '#0a0a0a', muted: '#525252', subtle: '#6b6b6b', invert: '#ffffff', ink: 10, intensity: 0.8 },
};

const W = 846, H = 324, CELL = 3, SCALE = 2;
const COLS = W / CELL, ROWS = H / CELL;
const FPS = 20, SECONDS = 10, FRAMES = FPS * SECONDS;
const SEED = 37;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const LEVELS = [0, 0.16, 0.42, 1];
const LATTICE = Float32Array.from({ length: 65536 }, (_, k) => {
  const v = Math.sin((k >> 8) * 127.1 + (k & 255) * 311.7) * 43758.5453;
  return v - Math.floor(v);
});
const hash = (i, j) => LATTICE[((i & 255) << 8) | (j & 255)];
const smooth = (t) => t * t * (3 - 2 * t);
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = smooth(x - xi), yf = smooth(y - yi);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
}
const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3) * 0.15;
const field = (x, y, s) => {
  const t = s * 0.12 + SEED;
  return fbm(x * 0.022 + t * 2.4, y * 0.11 + t * 0.35);
};
const ramp = (u, from, to) => Math.min(1, Math.max(0, (u - from) / (to - from)));
// The app fades the field out behind the text with a CSS gradient. Here the fade is part of the mask, so it is
// dithered too: a real gradient adds dozens of greys and takes the GIF from about 1 MB to 24 MB.
const mask = (u, v) => ramp(u, 0.32, 0.82) ** 1.3 * (0.7 + 0.3 * Math.sin(v * Math.PI)) * ramp(u, 0.3, 0.8);

/** One frame as greyscale cells. Two copies of the drift, one loop apart, are blended so the last frame meets the first. */
function frame(n, { surface, ink, intensity }) {
  const bg = parseInt(surface.slice(1, 3), 16);
  const s = (n / FRAMES) * SECONDS;
  const wb = n / FRAMES, wa = 1 - wb;
  const norm = Math.hypot(wa, wb); // keeps the contrast constant through the blend
  const out = Buffer.alloc(COLS * ROWS);
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++) {
      const w = mask(x / COLS, y / ROWS);
      let v = 0;
      if (w > 0.01) {
        const f = 0.5 + ((field(x, y, s) - 0.5) * wa + (field(x, y, s - SECONDS) - 0.5) * wb) / norm;
        v = Math.max(0, f - 0.38) * 2.6 * w * intensity;
      }
      const scaled = Math.min(0.999, v) * (LEVELS.length - 1);
      const lo = Math.floor(scaled);
      const level = scaled - lo > BAYER[(y & 3) * 4 + (x & 3)] ? LEVELS[lo + 1] : LEVELS[lo];
      out[y * COLS + x] = Math.round(bg + (ink - bg) * level);
    }
  return out;
}

const overlay = (c) => `<!doctype html><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300..700&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:transparent}
body{font-family:Geist,sans-serif;font-feature-settings:'ss01','cv11';-webkit-font-smoothing:antialiased;color:${c.fg}}
.card{position:absolute;inset:0;border:1px solid ${c.line};border-radius:12px;padding:0 40px;display:flex;flex-direction:column;justify-content:center}
.kicker{font-size:14px;font-weight:500;color:${c.subtle}}
h1{margin-top:20px;font-size:68px;line-height:1;font-weight:500;letter-spacing:-.04em}
p{margin-top:16px;font-size:18px;line-height:1.5;color:${c.muted}}
.chips{margin-top:26px;display:flex;gap:7px}
.chips span{height:30px;padding:0 11px;display:grid;place-items:center;border:1px solid ${c.strong};border-radius:8px;background:${c.surface};font-size:13px;font-weight:500}
.chips span:first-child{background:${c.fg};border-color:${c.fg};color:${c.invert}}
</style>
<div class="card"><div class="kicker">${TEXT.kicker}</div><h1>${TEXT.title}</h1><p>${TEXT.body}</p>
<div class="chips">${TEXT.chips.map((t) => `<span>${t}</span>`).join('')}</div></div>`;

/** The four corners outside the card's radius, in a key colour with hard edges. */
const corners = `<!doctype html><style>*{margin:0}svg{display:block}</style><svg width="${W}" height="${H}" shape-rendering="crispEdges">
<path fill="#f0f" fill-rule="evenodd" d="M0 0H${W}V${H}H0ZM12 0H${W - 12}A12 12 0 0 1 ${W} 12V${H - 12}A12 12 0 0 1 ${W - 12} ${H}H12A12 12 0 0 1 0 ${H - 12}V12A12 12 0 0 1 12 0Z"/></svg>`;

/**
 * Makes the key colour transparent by patching the first frame's graphic control block. Later frames only
 * store what changed, so the corners stay clear. Giving ffmpeg real alpha turns that off and costs 10x the size.
 */
function clearCorners(path) {
  const gif = readFileSync(path);
  const colours = 2 << (gif[10] & 7);
  const key = Array.from({ length: colours }, (_, k) => 13 + k * 3).findIndex((o) => gif[o] > 250 && gif[o + 1] < 5 && gif[o + 2] > 250);
  const gce = gif.indexOf(Buffer.from([0x21, 0xf9, 0x04]), 13 + colours * 3);
  if (!(gif[10] & 0x80) || key < 0 || gce < 0) throw new Error('unexpected GIF layout: no key colour in the global palette');
  gif[gce + 3] |= 1;
  gif[gce + 6] = key;
  writeFileSync(path, gif);
}

const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const here = dirname(fileURLToPath(import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'header-'));

function shoot(name, html, scale) {
  const page = join(tmp, `${name}.html`), png = join(tmp, `${name}.png`);
  writeFileSync(page, html);
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${join(tmp, 'profile')}`,
    `--window-size=${W},${H}`, `--force-device-scale-factor=${scale}`, '--default-background-color=00000000',
    '--virtual-time-budget=10000', `--screenshot=${png}`, pathToFileURL(page).href], { stdio: 'ignore' });
  return png;
}

try {
  const key = shoot('corners', corners, SCALE);
  for (const [name, theme] of Object.entries(THEMES)) {
    const out = join(here, `header-${name}.gif`);
    // The text is shot at twice the size and scaled down: Chrome's own edges at 2x are uneven.
    const size = `${W * SCALE}:${H * SCALE}`;
    const ff = spawn('ffmpeg', ['-y', '-v', 'error',
      '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', `${COLS}x${ROWS}`, '-r', String(FPS), '-i', 'pipe:0',
      '-i', shoot(name, overlay(theme), SCALE * 2), '-i', key,
      '-filter_complex', `[0]scale=${size}:flags=neighbor,format=rgba[f];[1]format=rgba,premultiply=inplace=1,scale=${size}:flags=area,unpremultiply=inplace=1[t];[f][t]overlay=format=auto[c];[c][2]overlay=format=auto,split[a][b];` +
        '[a]palettegen=max_colors=32:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle',
      '-loop', '0', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((ok, fail) => ff.on('close', (code) => (code ? fail(new Error(`ffmpeg exited ${code}`)) : ok())));
    for (let n = 0; n < FRAMES; n++) ff.stdin.write(frame(n, theme));
    ff.stdin.end();
    await done;
    clearCorners(out);
    console.log(out);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
