import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import subsetFont from 'subset-font';

const require = createRequire(import.meta.url);

export const THEMES = {
  light: {
    name: 'light',
    card: '#FBF3EC', border: '#EAD3CC', text: '#1E0B0C', muted: '#7A5E5A',
    sq: ['#F1E2DD', '#F7C6BF', '#F08A80', '#E1141A', '#9A0B10'],
    accent: '#E1141A', hi: '#1E0B0C'
  },
  dark: {
    name: 'dark',
    card: '#140A0B', border: '#2E1A1C', text: '#FBF3EC', muted: '#A98F8B',
    sq: ['#24100F', '#5A0D12', '#9A1218', '#E1141A', '#FF5A5E'],
    accent: '#E1141A', hi: '#FBF3EC'
  }
};

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));

/** n shades from faint to full, interpolated along the 4 filled colours of the theme. */
export function ramp(th, n = 7) {
  const base = th.sq.slice(1);
  return Array.from({ length: n }, (_, i) => {
    const pos = (i / (n - 1)) * (base.length - 1);
    const lo = Math.floor(pos);
    const hi = Math.min(base.length - 1, lo + 1);
    return mix(base[lo], base[hi], pos - lo);
  });
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash7(s) {
  let h = 2166136261;
  for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  let out = '';
  let x = h;
  for (let i = 0; i < 7; i++) { out += (x & 15).toString(16); x = (Math.imul(x, 1103515245) + 12345) >>> 0; x ^= x >>> 7; }
  return out;
}

export function wrap(text, max) {
  const lines = [];
  let line = '';
  for (const w of text.split(' ')) {
    if ((line + ' ' + w).trim().length > max) { lines.push(line); line = w; } else line = (line + ' ' + w).trim();
  }
  if (line) lines.push(line);
  return lines;
}

let fonts;
async function loadFonts() {
  if (fonts) return fonts;
  const dir = require.resolve('@fontsource/jetbrains-mono/package.json').replace('package.json', 'files/');
  fonts = {
    400: await readFile(dir + 'jetbrains-mono-latin-400-normal.woff2'),
    700: await readFile(dir + 'jetbrains-mono-latin-700-normal.woff2')
  };
  return fonts;
}

const f2 = (n) => (Math.round(n * 100) / 100).toString();

export class Card {
  /** T = loop length in seconds, Dmax = largest build delay used inside the card. */
  constructor(id, w, h, th, { T = 13, Dmax = 2, label = null } = {}) {
    Object.assign(this, { id, w, h, th, T, Dmax });
    this.parts = [];
    this.chars = new Set('0123456789abcdefABCDEF .,:-');
    this.used = new Set();
    this.label = label;
  }

  /** class for an element that builds d seconds into the loop (delays are snapped to 0.1s) */
  a(kind, d = 0) {
    const q = Math.round(d * 10);
    this.used.add(`${kind}|${q}`);
    return `class="${kind} ${kind}${q}"`;
  }

  add(s) { this.parts.push(s); return this; }

  rect(x, y, w, h, { fill, rx = 0, stroke, sw = 1, kind, d = 0, extra = '' } = {}) {
    const anim = kind ? ' ' + this.a(kind, d) : '';
    return this.add(`<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${anim}${extra ? ' ' + extra : ''}/>`);
  }

  text(x, y, s, { size = 16, weight = 400, fill = this.th.text, anchor = 'start', kind, d = 0, opacity } = {}) {
    for (const ch of String(s)) this.chars.add(ch);
    if (weight === 700) this.bold = true;
    const anim = kind ? ' ' + this.a(kind, d) : '';
    return this.add(`<text x="${f2(x)}" y="${f2(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}"${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}${opacity ? ` opacity="${opacity}"` : ''}${anim}>${esc(s)}</text>`);
  }

  css() {
    const { T } = this;
    const pct = (s) => f2((s / T) * 100);
    const clearAt = T - 1.3, clearEnd = T - 0.7;
    // [hidden state, finished state, overshoot, build seconds, base css]
    const defs = {
      pop: ['opacity:0;transform:scale(0)', 'opacity:1;transform:scale(1)', 'opacity:1;transform:scale(1.25)', 0.6, 'transform-box:fill-box;transform-origin:center'],
      fade: ['opacity:0;transform:translateY(8px)', 'opacity:1;transform:translateY(0)', null, 0.6, ''],
      drop: ['opacity:0;transform:translateY(-26px)', 'opacity:1;transform:translateY(0)', null, 0.6, ''],
      flip: ['opacity:0;transform:scaleX(0)', 'opacity:1;transform:scaleX(1)', null, 0.6, 'transform-box:fill-box;transform-origin:center'],
      growy: ['transform:scaleY(0)', 'transform:scaleY(1)', null, 0.6, 'transform-box:fill-box;transform-origin:50% 0'],
      wipe: ['transform:scaleX(1)', 'transform:scaleX(0)', null, 1.2, 'transform-box:fill-box;transform-origin:100% 50%']
    };
    let out = '';
    const kinds = new Set();
    for (const key of [...this.used].sort()) {
      const [kind, qs] = key.split('|');
      const q = Number(qs), d = q / 10;
      const [from, to, over, dur] = defs[kind];
      kinds.add(kind);
      const name = `${kind}${q}`;
      out += `@keyframes ${name}{0%,${pct(d)}%{${from}}${over ? `${pct(d + dur * 0.6)}%{${over}}` : ''}${pct(d + dur)}%,${pct(clearAt)}%{${to}}${pct(clearEnd)}%,100%{${from}}}`;
      const timing = kind === 'wipe' ? `steps(${this.wipeSteps || 24},end)` : 'cubic-bezier(.2,.8,.2,1)';
      out += `.${name}{animation:${name} ${T}s ${timing} infinite}`;
    }
    for (const k of kinds) if (defs[k][4]) out += `.${k}{${defs[k][4]}}`;
    if (this.extraCss) out += this.extraCss;
    out += '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';
    return out;
  }

  open(kind, d = 0) { return this.add(`<g ${this.a(kind, d)}>`); }
  close() { return this.add('</g>'); }

  async svg(extraDefs = '') {
    const th = this.th;
    const { 400: r, 700: b } = await loadFonts();
    if (this.label) for (const ch of 'Sample data') this.chars.add(ch);
    const text = [...this.chars].join('');
    const f4 = (await subsetFont(r, text, { targetFormat: 'woff2' })).toString('base64');
    let fontCss = `@font-face{font-family:JB;font-weight:400;src:url(data:font/woff2;base64,${f4}) format('woff2')}`;
    if (this.bold) {
      const f7 = (await subsetFont(b, text, { targetFormat: 'woff2' })).toString('base64');
      fontCss += `@font-face{font-family:JB;font-weight:700;src:url(data:font/woff2;base64,${f7}) format('woff2')}`;
    }
    const label = this.label
      ? `<g><rect x="${this.w - 118}" y="12" width="104" height="20" rx="5" fill="${th.sq[1]}" opacity=".9"/><text x="${this.w - 66}" y="26" font-size="11" text-anchor="middle" fill="${th.text}">Sample data</text></g>`
      : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}" role="img" aria-label="${esc(this.alt || this.id)}" font-family="JB,'JetBrains Mono',ui-monospace,monospace">
<title>${esc(this.alt || this.id)}</title>
<defs><style>${fontCss}${this.css()}</style>${extraDefs}</defs>
<rect x=".5" y=".5" width="${this.w - 1}" height="${this.h - 1}" rx="14" fill="${th.card}" stroke="${th.border}"/>
<g>${this.parts.join('')}</g>
${label}
</svg>`;
  }
}
