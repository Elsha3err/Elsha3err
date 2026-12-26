import { Card, ramp, rng, hash7, wrap, esc } from './core.mjs';
import { icon, pixelWord } from './icons.mjs';

const f2 = (n) => Math.round(n * 100) / 100;
const fmt = (n) => Number(n).toLocaleString('en-US');

/* ------------------------------------------------------------------ header */
export async function header(cfg, th, assets) {
  const c = new Card('header', 1280, 420, th, { T: 13, Dmax: 3.6 });
  c.alt = `${cfg.name} - ${cfg.role}`;
  const R = ramp(th, 7);

  // face: 40x40 grid
  const fx = 44, fy = 30, fp = 9, fs = 8;
  const pat = `<pattern id="fe" x="${fx}" y="${fy}" width="${fp}" height="${fp}" patternUnits="userSpaceOnUse"><rect width="${fs}" height="${fs}" rx="2" fill="${th.sq[0]}"/></pattern>`;
  c.add(`<rect x="${fx}" y="${fy}" width="${40 * fp}" height="${40 * fp}" fill="url(#fe)"/>`);
  assets.face.forEach((v, i) => {
    if (v === null) return;
    const gx = i % 40, gy = Math.floor(i / 40);
    const t = th.name === 'light' ? 1 - v : v;
    const idx = Math.max(0, Math.min(6, Math.round(t * 6)));
    c.rect(fx + gx * fp, fy + gy * fp, fs, fs, { rx: 2, fill: R[idx], kind: 'pop', d: (gx + gy) * 0.025 });
  });

  // name on a contribution grid
  const word = pixelWord(cfg.name);
  const cols = word.cols + 2, rows = 11;
  const gp = 16, gs = 13, gx0 = 450, gy0 = 38;
  const nameSet = new Map(word.cells.map(([cx, cy]) => [`${cx + 1},${cy + 2}`, true]));
  const rand = rng(7);
  for (let cx = 0; cx < cols; cx++) {
    for (let cy = 0; cy < rows; cy++) {
      const r = rand();
      const lvl = r < 0.5 ? 0 : r < 0.8 ? 1 : 2;
      c.rect(gx0 + cx * gp, gy0 + cy * gp, gs, gs, { rx: 3, fill: th.sq[lvl], kind: 'pop', d: cx * 0.03 + rand() * 0.15 });
    }
  }
  let mask = '';
  for (const key of nameSet.keys()) {
    const [cx, cy] = key.split(',').map(Number);
    const x = gx0 + cx * gp, y = gy0 + cy * gp;
    mask += `<rect x="${x}" y="${y}" width="${gs}" height="${gs}" rx="3" fill="#fff"/>`;
    c.rect(x, y, gs, gs, { rx: 3, fill: th.name === "dark" ? th.sq[4] : th.sq[3], kind: "pop", d: 1.3 + cx * 0.045 });
  }
  const nameW = cols * gp;
  c.add(`<g mask="url(#nm)"><rect class="sweep" x="${gx0 - 150}" y="${gy0}" width="150" height="${rows * gp}" fill="url(#sw)"/></g>`);
  const T = c.T, p = (s) => f2((s / T) * 100);
  c.extraCss = `@keyframes sweep{0%,${p(3.8)}%{transform:translateX(0)}${p(5.8)}%,100%{transform:translateX(${nameW + 160}px)}}.sweep{animation:sweep ${T}s ease-in-out infinite}`;

  c.text(gx0, 292, cfg.role, { size: 26, weight: 700, kind: 'fade', d: 3.0 });
  c.text(gx0, 330, cfg.location, { size: 18, fill: th.muted, kind: 'fade', d: 3.2 });
  c.text(gx0, 360, cfg.tagline, { size: 16, fill: th.muted, kind: 'fade', d: 3.4 });
  c.rect(gx0, 376, 10, 10, { rx: 2, fill: th.sq[3], kind: 'pop', d: 3.4 });
  c.rect(gx0 + 14, 376, 10, 10, { rx: 2, fill: th.sq[2], kind: 'pop', d: 3.5 });
  c.rect(gx0 + 28, 376, 10, 10, { rx: 2, fill: th.sq[1], kind: 'pop', d: 3.6 });

  const defs = `${pat}<mask id="nm">${mask}</mask><linearGradient id="sw" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  return c.svg(defs);
}

/* ------------------------------------------------------------------- about */
export async function about(cfg, th) {
  const n = cfg.about.length;
  const pitch = 62;
  const H = 108 + n * pitch;
  const c = new Card('about', 1280, H, th, { T: 13, Dmax: 2.6 });
  c.alt = 'About me as a git log';
  for (let i = 0; i < 3; i++) c.rect(34 + i * 20, 26, 12, 12, { rx: 3, fill: th.sq[i + 1] });
  c.text(116, 38, `~/${cfg.username} $ git log --graph`, { size: 16, fill: th.muted });
  const y0 = 100;
  const gx = 60;
  cfg.about.forEach((it, i) => {
    const y = y0 + i * pitch + 30;
    const d = 0.4 + i * 0.55;
    if (i < n - 1) c.rect(gx - 2, y + 2, 4, pitch - 4, { fill: th.sq[2], kind: 'growy', d: d + 0.3 });
    c.rect(gx - 8, y - 14, 16, 16, { rx: 4, fill: i === 0 ? th.sq[3] : th.sq[2], kind: 'pop', d });
    let x = 96;
    c.text(x, y, hash7(it.msg), { size: 18, fill: th.accent, weight: 700, kind: 'fade', d });
    x += 7 * 10.8 + 16;
    if (i === 0) {
      const label = '(HEAD -> main)';
      const w = label.length * 8.4 + 20;
      c.rect(x, y - 17, w, 26, { rx: 6, fill: th.sq[1], kind: 'fade', d });
      c.text(x + 10, y + 1, label, { size: 14, weight: 700, fill: th.text, kind: 'fade', d });
      x += w + 14;
    }
    c.text(x, y, it.msg, { size: 18, kind: 'fade', d: d + 0.1 });
    c.text(1240, y, it.date, { size: 15, fill: th.muted, anchor: 'end', kind: 'fade', d: d + 0.1 });
  });
  return c.svg();
}

/* ------------------------------------------------------------------- stack */
export async function stack(cfg, th) {
  const per = 8, tw = 136, tH = 118, gap = 16;
  const rowsN = Math.ceil(cfg.stack.length / per);
  const H = 84 + rowsN * tH + (rowsN - 1) * gap + 40;
  const c = new Card('stack', 1280, H, th, { T: 13, Dmax: 2.2 });
  c.alt = 'Tech stack: ' + cfg.stack.map((s) => s.name).join(', ');
  c.text(40, 50, 'stack', { size: 20, weight: 700 });
  c.text(112, 50, `${cfg.stack.length} tools I build with`, { size: 15, fill: th.muted });
  cfg.stack.forEach((s, i) => {
    const col = i % per, row = Math.floor(i / per);
    const x = 40 + col * (tw + gap), y = 84 + row * (tH + gap);
    c.open('flip', i * 0.12);
    c.rect(x, y, tw, tH, { rx: 10, fill: th.sq[0], stroke: th.border });
    c.add(icon(s.icon, x + tw / 2 - 22, y + 20, 44, th.text));
    c.text(x + tw / 2, y + tH - 20, s.name, { size: 15, anchor: 'middle', fill: th.text });
    c.close();
  });
  return c.svg();
}

/* ------------------------------------------------------------------- stats */
export async function stats(d, th, sample) {
  const c = new Card('stats', 630, 330, th, { T: 13, Dmax: 2, label: sample ? 'Sample data' : null });
  c.alt = `Stats: ${d.commits} commits, ${d.prs} pull requests, ${d.issues} issues, ${d.stars} stars, ${d.repos} repos`;
  const R = ramp(th, 7);
  c.text(30, 42, 'stats', { size: 20, weight: 700 });
  const items = [['commits', d.commits], ['PRs', d.prs], ['issues', d.issues], ['stars', d.stars], ['repos', d.repos]];
  const MAX = 11, bw = 44, bh = 14, bp = 17, base = 262;
  items.forEach(([label, n], i) => {
    const cx = 30 + 57 + i * 114;
    const lv = n <= 0 ? 0 : Math.min(MAX, Math.max(1, Math.round((Math.log2(n + 1) * MAX) / 11)));
    for (let k = 0; k < lv; k++) {
      const idx = Math.min(6, Math.round((k / Math.max(1, MAX - 1)) * 6));
      c.rect(cx - bw / 2, base - (k + 1) * bp, bw, bh, { rx: 3, fill: R[idx], kind: 'drop', d: i * 0.22 + k * 0.05 });
    }
    c.text(cx, base - lv * bp - 10, fmt(n), { size: 17, weight: 700, anchor: 'middle', kind: 'fade', d: i * 0.22 + lv * 0.05 });
    c.text(cx, base + 28, label, { size: 14, fill: th.muted, anchor: 'middle' });
  });
  c.rect(30, base + 2, 570, 2, { rx: 1, fill: th.border });
  return c.svg();
}

/* --------------------------------------------------------------- languages */
export function allocate(languages, total = 100, keep = 5) {
  const sum = languages.reduce((a, l) => a + l.size, 0) || 1;
  const top = languages.slice(0, keep);
  const rest = languages.slice(keep).reduce((a, l) => a + l.size, 0);
  const list = top.map((l) => ({ name: l.name, size: l.size }));
  if (rest > 0) list.push({ name: 'Other', size: rest });
  const raw = list.map((l) => (l.size / sum) * total);
  const cells = raw.map(Math.floor);
  let left = total - cells.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { cells[i]++; left--; } });
  return list.map((l, i) => ({ ...l, cells: cells[i], pct: (l.size / sum) * 100 }));
}

export async function languages(d, th, sample) {
  const c = new Card('languages', 630, 330, th, { T: 13, Dmax: 2.2, label: sample ? 'Sample data' : null });
  const list = allocate(d.languages);
  c.alt = 'Languages: ' + list.map((l) => `${l.name} ${Math.round(l.pct)}%`).join(', ');
  const R = ramp(th, 7);
  const colors = [R[6], R[5], R[4], R[2], R[1], th.sq[0]];
  c.text(30, 42, 'languages', { size: 20, weight: 700 });
  const gx = 30, gy = 66, pitch = 24, cs = 20;
  let k = 0;
  list.forEach((l, li) => {
    const color = l.name === 'Other' ? th.sq[1] : colors[Math.min(li, 4)];
    for (let j = 0; j < l.cells; j++, k++) {
      const x = gx + (k % 10) * pitch, y = gy + Math.floor(k / 10) * pitch;
      c.rect(x, y, cs, cs, { rx: 4, fill: color, kind: 'pop', d: k * 0.02 });
    }
    const ly = 100 + li * 36;
    c.open('fade', 0.5 + li * 0.25);
    c.rect(318, ly - 14, 16, 16, { rx: 4, fill: color });
    c.text(346, ly, l.name, { size: 17 });
    c.text(600, ly, l.pct < 1 ? '<1%' : `${Math.round(l.pct)}%`, { size: 17, weight: 700, anchor: 'end' });
    c.close();
  });
  c.text(318, 306, 'each square = 1% of my code', { size: 13, fill: th.muted });
  return c.svg();
}

/* ------------------------------------------------------------------ streak */
export function analyse(days) {
  let best = { len: 0, s: 0, e: -1 }, cur = null, run = null;
  days.forEach((dy, i) => {
    if (dy.count > 0) {
      if (!run) run = { s: i, e: i }; else run.e = i;
      const len = run.e - run.s + 1;
      if (len > best.len) best = { len, s: run.s, e: run.e };
    } else run = null;
  });
  // current streak: run that ends today, or yesterday if today is still empty
  let end = days.length - 1;
  if (end >= 0 && days[end].count === 0) end--;
  let s = end;
  while (s >= 0 && days[s].count > 0) s--;
  cur = end >= 0 && s < end ? { len: end - s, s: s + 1, e: end } : { len: 0, s: 0, e: -1 };
  return { best, cur };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dlabel = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${MONTHS[m - 1]} ${d}, ${y}`; };

export async function streak(d, th, sample) {
  const c = new Card('streak', 1280, 330, th, { T: 14, Dmax: 5.4, label: sample ? 'Sample data' : null });
  const days = d.days;
  const { best, cur } = analyse(days);
  c.alt = `Contributions: ${d.totalContributions} in the last year, current streak ${cur.len} days, longest streak ${best.len} days`;
  c.text(40, 50, 'streak', { size: 20, weight: 700 });
  const max = Math.max(1, ...days.map((x) => x.count));
  const level = (n) => (n <= 0 ? 0 : Math.min(4, Math.ceil((n / max) * 4)));
  const cs = 13, pitch = 15, x0 = 40, y0 = 100;
  const first = new Date(days[0].date + 'T00:00:00Z').getUTCDay();
  let lastMonth = -1, lastLabelWeek = -9;
  const pos = (i) => { const idx = i + first; return [Math.floor(idx / 7), idx % 7]; };
  days.forEach((dy, i) => {
    const [w, r] = pos(i);
    const m = Number(dy.date.slice(5, 7)) - 1;
    if (r === 0 && m !== lastMonth && w < 51 && w - lastLabelWeek >= 3) { c.text(x0 + w * pitch, y0 - 12, MONTHS[m], { size: 12, fill: th.muted }); lastLabelWeek = w; }
    if (r === 0) lastMonth = m;
    c.rect(x0 + w * pitch, y0 + r * pitch, cs, cs, { rx: 3, fill: th.sq[level(dy.count)], kind: 'pop', d: w * 0.03 });
  });
  // longest streak lights up day by day
  const n = best.len;
  for (let i = 0; i < n; i++) {
    const [w, r] = pos(best.s + i);
    c.rect(x0 + w * pitch - 1, y0 + r * pitch - 1, cs + 2, cs + 2, { rx: 4, fill: th.sq[4], stroke: th.hi, sw: 1.2, kind: 'pop', d: 2.2 + (i * 3) / Math.max(1, n) });
  }
  // legend
  const ly = y0 + 7 * pitch + 28;
  c.text(x0, ly + 10, 'Less', { size: 12, fill: th.muted });
  th.sq.forEach((col, i) => c.rect(x0 + 40 + i * 18, ly, 13, 13, { rx: 3, fill: col }));
  c.text(x0 + 40 + 5 * 18 + 6, ly + 10, 'More', { size: 12, fill: th.muted });
  c.rect(x0 + 270, ly - 1, 15, 15, { rx: 4, fill: th.sq[4], stroke: th.hi, sw: 1.2 });
  c.text(x0 + 294, ly + 10, `longest streak: ${best.len} days`, { size: 12, fill: th.muted });

  // numbers
  const px = 920;
  const rows = [
    [fmt(d.totalContributions), 'contributions in the last year', `${dlabel(days[0].date)} - ${dlabel(days[days.length - 1].date)}`],
    [`${cur.len} days`, 'current streak', cur.len ? `${dlabel(days[cur.s].date)} - ${dlabel(days[cur.e].date)}` : 'start one today'],
    [`${best.len} days`, 'longest streak', best.len ? `${dlabel(days[best.s].date)} - ${dlabel(days[best.e].date)}` : '-']
  ];
  rows.forEach(([big, label, sub], i) => {
    const y = 104 + i * 86;
    c.text(px, y, big, { size: 38, weight: 700, fill: i === 2 ? th.accent : th.text, kind: 'fade', d: 0.5 + i * 0.3 });
    c.text(px, y + 24, label, { size: 15, kind: 'fade', d: 0.6 + i * 0.3 });
    c.text(px, y + 44, sub, { size: 13, fill: th.muted, kind: 'fade', d: 0.7 + i * 0.3 });
  });
  return c.svg();
}

/* ----------------------------------------------------------------- heatmap */
const DAY_ORDER = [6, 0, 1, 2, 3, 4, 5]; // Saturday first, like the Egyptian week
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hour12 = (h) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? 'AM' : 'PM'}`;

export async function heatmap(d, th, sample) {
  const c = new Card('heatmap', 1280, 372, th, { T: 14, Dmax: 3.2, label: sample ? 'Sample data' : null });
  const grid = d.hours;
  const total = grid.flat().reduce((a, b) => a + b, 0);
  const byHour = Array.from({ length: 24 }, (_, h) => grid.reduce((a, row) => a + row[h], 0));
  const byDay = grid.map((row) => row.reduce((a, b) => a + b, 0));
  const peakHour = byHour.indexOf(Math.max(...byHour));
  const peakDay = byDay.indexOf(Math.max(...byDay));
  const night = byHour.reduce((a, n, h) => a + (h >= 22 || h < 5 ? n : 0), 0);
  const pct = total ? Math.round((night / total) * 100) : 0;
  c.alt = `When I commit: busiest hour ${hour12(peakHour)}, busiest day ${DAY_LONG[peakDay]}, ${pct}% of commits at night`;
  const tzName = (d.timezone || 'UTC').split('/').pop().replace(/_/g, ' ');
  c.text(40, 50, 'week', { size: 20, weight: 700 });
  c.text(108, 50, `when I commit, ${tzName} time`, { size: 15, fill: th.muted });

  const max = Math.max(1, ...grid.flat());
  const level = (n) => (n <= 0 ? 0 : Math.min(4, Math.ceil((n / max) * 4)));
  const cs = 28, pitch = 34, x0 = 88, y0 = 92;
  for (let h = 0; h < 24; h += 3) c.text(x0 + h * pitch, y0 - 12, hour12(h).replace(' ', '').toLowerCase(), { size: 12, fill: th.muted });
  let peak = null;
  DAY_ORDER.forEach((dow, row) => {
    c.text(40, y0 + row * pitch + 19, DAY_SHORT[dow], { size: 13, fill: th.muted });
    for (let h = 0; h < 24; h++) {
      const n = grid[dow][h];
      c.rect(x0 + h * pitch, y0 + row * pitch, cs, cs, { rx: 5, fill: th.sq[level(n)], kind: 'pop', d: h * 0.04 + row * 0.08 });
      if (n === max) peak = peak || [h, row];
    }
  });
  if (peak) c.rect(x0 + peak[0] * pitch - 2, y0 + peak[1] * pitch - 2, cs + 4, cs + 4, { rx: 6, fill: th.sq[4], stroke: th.hi, sw: 1.4, kind: 'pop', d: 2.4 });

  const px = 960;
  const rows = [
    [hour12(peakHour), 'busiest hour', `${fmt(byHour[peakHour])} commits`],
    [DAY_LONG[peakDay], 'busiest day', `${fmt(byDay[peakDay])} commits`],
    [`${pct}%`, 'of commits at night', '10 PM to 5 AM']
  ];
  rows.forEach(([big, label, sub], i) => {
    const y = 104 + i * 86;
    c.text(px, y, big, { size: 34, weight: 700, fill: i === 2 ? th.accent : th.text, kind: 'fade', d: 0.5 + i * 0.3 });
    c.text(px, y + 24, label, { size: 15, kind: 'fade', d: 0.6 + i * 0.3 });
    c.text(px, y + 44, sub, { size: 13, fill: th.muted, kind: 'fade', d: 0.7 + i * 0.3 });
  });
  return c.svg();
}

/* --------------------------------------------------------- heading + projects */
export async function heading(id, title, sub, th) {
  const c = new Card(id, 1280, 110, th, { T: 12, Dmax: 1.6 });
  c.alt = `${title} - ${sub}`;
  const rand = rng(title.length * 31 + 5);
  for (let i = 0; i < 24; i++) {
    const lvl = 1 + Math.floor(rand() * 4);
    c.rect(1240 - (23 - i) * 18 - 13, 48, 13, 13, { rx: 3, fill: th.sq[lvl], kind: 'pop', d: i * 0.05 });
    c.rect(1240 - (23 - i) * 18 - 13, 66, 13, 13, { rx: 3, fill: th.sq[Math.floor(rand() * 3)], kind: 'pop', d: 0.3 + i * 0.05 });
  }
  c.text(40, 56, title, { size: 28, weight: 700, kind: 'fade', d: 0.1 });
  c.text(40, 84, sub, { size: 16, fill: th.muted, kind: 'fade', d: 0.3 });
  return c.svg();
}

export async function project(p, i, th) {
  const c = new Card(`project-${i + 1}`, 630, 220, th, { T: 12, Dmax: 1.8 });
  c.alt = `${p.name}: ${p.desc}`;
  const rand = rng(i * 97 + 3);
  for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) {
    c.rect(566 + q * 17, 26 + r * 17, 13, 13, { rx: 3, fill: th.sq[Math.floor(rand() * 5)], kind: 'pop', d: 0.1 + (r + q) * 0.12 });
  }
  c.text(30, 52, p.name, { size: 26, weight: 700, kind: 'fade', d: 0.1 });
  wrap(p.desc, 54).slice(0, 3).forEach((ln, k) => c.text(30, 90 + k * 24, ln, { size: 16, fill: th.muted, kind: 'fade', d: 0.3 + k * 0.15 }));
  c.rect(30, 164 - 12, 12, 12, { rx: 3, fill: th.accent, kind: 'pop', d: 0.9 });
  c.text(50, 164, p.lang, { size: 15, kind: 'fade', d: 0.9 });
  let x = 30;
  for (const t of p.tags) {
    const w = t.length * 7.8 + 22;
    c.rect(x, 182, w, 26, { rx: 6, fill: th.sq[0], stroke: th.border, kind: 'pop', d: 1.1 });
    c.text(x + 11, 200, t, { size: 13, kind: 'fade', d: 1.2 });
    x += w + 8;
  }
  c.text(600, 164, p.linkLabel || 'view repo >', { size: 14, fill: th.accent, weight: 700, anchor: 'end', kind: 'fade', d: 1.2 });
  return c.svg();
}

/* ------------------------------------------------------------------- snake */
export async function snake(d, th, sample) {
  const pitch = 23, cs = 21, x0 = 30, y0 = 24, cols = 53, rows = 7;
  const days = (d.days || []).slice(-371);
  const H = y0 + rows * pitch + 20;
  const c = new Card('snake', 1280, H, th, { T: 24, Dmax: 1 });
  c.alt = 'Contribution snake: an animated snake crawling across my contribution graph';
  const max = Math.max(1, ...days.map((x) => x.count));
  const level = (n) => (n <= 0 ? 0 : Math.min(4, Math.ceil((n / max) * 4)));
  const first = new Date(days[0].date + 'T00:00:00Z').getUTCDay();
  days.forEach((dy, i) => {
    const idx = i + first;
    const w = Math.floor(idx / 7), r = idx % 7;
    if (w >= cols) return;
    c.rect(x0 + w * pitch, y0 + r * pitch, cs, cs, { rx: 4, fill: th.sq[level(dy.count)] });
  });
  // serpentine route: down one column, up the next
  let path = '';
  for (let col = 0; col < cols; col++) {
    const x = x0 + col * pitch;
    const order = col % 2 === 0 ? [0, 1, 2, 3, 4, 5, 6] : [6, 5, 4, 3, 2, 1, 0];
    for (const r of order) path += (path ? 'L' : 'M') + `${x},${y0 + r * pitch} `;
  }
  // the snake: one head plus a body that trails behind it along the same route
  const SEG = 9, DUR = 40;
  for (let i = SEG - 1; i >= 0; i--) {
    const head = i === 0;
    const begin = head ? '0s' : `-${(i * 0.108).toFixed(3)}s`;
    const fill = head ? th.sq[4] : th.sq[3];
    const op = head ? 1 : Math.max(0.35, 0.9 - i * 0.07).toFixed(2);
    c.add(`<rect x="0" y="0" width="${cs}" height="${cs}" rx="4" fill="${fill}" opacity="${op}"><animateMotion path="${path}" dur="${DUR}s" begin="${begin}" repeatCount="indefinite" calcMode="linear"/></rect>`);
  }
  const defs = `<clipPath id="snkc"><rect x="8" y="8" width="${1280 - 16}" height="${H - 16}" rx="12"/></clipPath>`;
  return c.svg(defs);
}

/* ------------------------------------------------------------------- demos */
export async function demo(d, i, th) {
  const c = new Card(`demo-${i + 1}`, 630, 76, th, { T: 12, Dmax: 1.4 });
  c.alt = `${d.label}: ${d.sub}`;
  c.rect(24, 22, 12, 12, { rx: 3, fill: th.accent, kind: 'pop', d: 0.1 + i * 0.08 });
  c.text(48, 34, d.label, { size: 20, weight: 700, kind: 'fade', d: 0.25 + i * 0.08 });
  c.text(48, 56, d.sub, { size: 13, fill: th.muted, kind: 'fade', d: 0.4 + i * 0.08 });
  c.text(606, 42, 'open >', { size: 14, weight: 700, fill: th.accent, anchor: 'end', kind: 'fade', d: 0.55 + i * 0.08 });
  return c.svg();
}

/* ------------------------------------------------------------------- links */
export async function link(l, i, th) {
  const c = new Card(`link-${i + 1}`, 240, 100, th, { T: 12, Dmax: 1.2 });
  c.alt = `${l.label}: ${l.sub}`;
  c.open('pop', 0.1 + i * 0.08);
  c.rect(18, 24, 52, 52, { rx: 10, fill: th.sq[0], stroke: th.border });
  c.add(icon(l.icon, 30, 36, 28, th.text));
  c.close();
  c.text(84, 50, l.label, { size: 20, weight: 700, kind: 'fade', d: 0.4 });
  c.text(84, 72, l.sub, { size: 13, fill: th.muted, kind: 'fade', d: 0.55 });
  for (let k = 0; k < 3; k++) c.rect(200 + k * 12 - 6, 14, 8, 8, { rx: 2, fill: th.sq[k + 1], kind: 'pop', d: 0.6 + k * 0.1 });
  return c.svg();
}

/* ------------------------------------------------------------------ footer */
export async function footer(th) {
  const c = new Card('footer', 1280, 180, th, { T: 12, Dmax: 4.2 });
  c.alt = 'git push origin main - Everything up-to-date';
  const cmd = '$ git push origin main';
  c.wipeSteps = cmd.length;
  c.text(40, 60, cmd, { size: 22, weight: 700 });
  c.rect(36, 36, cmd.length * 13.2 + 12, 34, { fill: th.card, kind: 'wipe', d: 0.3 });
  const N = 50, bs = 16, bp = 22;
  for (let i = 0; i < N; i++) {
    c.rect(40 + i * bp, 92, bs, bs, { rx: 4, fill: th.sq[0] });
    c.rect(40 + i * bp, 92, bs, bs, { rx: 4, fill: i % 7 === 6 ? th.sq[4] : th.sq[3], kind: 'pop', d: 1.6 + i * 0.05 });
  }
  c.text(1240, 126, '100%', { size: 14, fill: th.muted, anchor: 'end', kind: 'fade', d: 4.1 });
  c.open('fade', 4.0);
  c.add(`<path d="M42 146l6 6 12-13" fill="none" stroke="${th.accent}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`);
  c.close();
  c.text(76, 154, 'Everything up-to-date', { size: 20, weight: 700, fill: th.accent, kind: 'fade', d: 4.0 });
  return c.svg();
}
