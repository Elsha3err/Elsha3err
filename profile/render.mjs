// Draws every card twice (light + dark) into profile/cards/ and writes README.md.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { THEMES, rng, esc } from './lib/core.mjs';
import * as C from './lib/cards.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const outDir = resolve(process.env.CARDS_DIR || join(here, 'cards'));
const readmePath = process.env.README_PATH ? resolve(process.env.README_PATH) : join(root, 'README.md');
const cfg = JSON.parse(await readFile(join(here, 'config.json'), 'utf8'));

/* ---------------------------------------------------------------- data */
function sampleData() {
  const rand = rng(2026);
  const days = [];
  const end = new Date();
  end.setUTCHours(0, 0, 0, 0);
  for (let i = 364; i >= 0; i--) {
    const dt = new Date(end.getTime() - i * 86400000);
    const dow = dt.getUTCDay();
    const base = dow === 0 || dow === 6 ? 0.35 : 0.7;
    const r = rand();
    const count = r < 1 - base ? 0 : Math.floor(1 + rand() * rand() * 11);
    days.push({ date: dt.toISOString().slice(0, 10), count });
  }
  return {
    login: cfg.username, commits: 842, prs: 37, issues: 12, stars: 24, repos: 12,
    totalContributions: days.reduce((a, d) => a + d.count, 0),
    languages: [
      { name: 'C#', size: 38 }, { name: 'JavaScript', size: 31 }, { name: 'TypeScript', size: 14 },
      { name: 'CSS', size: 9 }, { name: 'HTML', size: 5 }, { name: 'Dart', size: 3 }
    ],
    days,
    timezone: cfg.timezone || 'UTC',
    hours: Array.from({ length: 7 }, (_, dow) =>
      Array.from({ length: 24 }, (_, h) => {
        const evening = Math.exp(-Math.pow((h - 22) / 3.2, 2)) * 9 + Math.exp(-Math.pow((h - 15) / 3, 2)) * 4;
        return Math.round(evening * (dow === 5 ? 0.5 : 1) * (0.6 + rand() * 0.8));
      })
    )
  };
}

let data, sample = false;
const dataPath = process.env.DATA_PATH || join(here, 'data', 'github.json');
if (existsSync(dataPath)) {
  data = JSON.parse(await readFile(dataPath, 'utf8'));
  console.log('Using real data from ' + dataPath + '');
} else {
  data = sampleData();
  sample = true;
  console.log('No fetched data found, using sample data (cards get a "Sample data" label).');
}

/* ---------------------------------------------------------------- face */
async function faceGrid() {
  const crop = cfg.avatarCrop;
  const { data: px } = await sharp(join(root, cfg.avatar))
    .extract(crop)
    .flatten({ background: '#ffffff' })
    .resize(40, 40, { fit: 'fill' })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const lum = Array.from(px);
  const fg = lum.filter((v) => v < 244).sort((a, b) => a - b);
  const lo = fg[Math.floor(fg.length * 0.04)] ?? 0;
  const hi = fg[Math.floor(fg.length * 0.96)] ?? 255;
  return lum.map((v) => (v >= 244 ? null : Math.max(0, Math.min(1, (v - lo) / Math.max(1, hi - lo)))));
}
const assets = { face: await faceGrid() };

/* ---------------------------------------------------------------- cards */
await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

/* ------------------------------------------------------- demo links */
const bare = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
const demos = cfg.projects.filter((p) => p.demo).map((p) => ({ label: `${p.name} live demo`, sub: bare(p.demo), url: p.demo }));
demos.push({ label: 'All repositories', sub: `github.com/${cfg.username}`, url: `https://github.com/${cfg.username}?tab=repositories` });

const names = [];
async function emit(name, build) {
  names.push(name);
  for (const th of Object.values(THEMES)) {
    const svg = await build(th);
    await writeFile(join(outDir, `${name}-${th.name}.svg`), svg);
  }
}

await emit('header', (th) => C.header(cfg, th, assets));
await emit('about', (th) => C.about(cfg, th));
await emit('stack', (th) => C.stack(cfg, th));
await emit('stats', (th) => C.stats(data, th, sample));
await emit('languages', (th) => C.languages(data, th, sample));
await emit('streak', (th) => C.streak(data, th, sample));
await emit('heatmap', (th) => C.heatmap(data.hours ? data : { ...data, hours: sampleData().hours, timezone: sampleData().timezone }, th, sample || !data.hours));
await emit('projects-heading', (th) => C.heading('projects-heading', 'projects', 'things I built, tap a card to open the live site', th));
for (let i = 0; i < cfg.projects.length; i++) await emit(`project-${i + 1}`, (th) => C.project(cfg.projects[i], i, th));
await emit('snake-heading', (th) => C.heading('snake-heading', 'contribution snake', 'it crawls over my contribution graph, all day long', th));
await emit('snake', (th) => C.snake(data, th, sample));
for (let i = 0; i < demos.length; i++) await emit(`demo-${i + 1}`, (th) => C.demo(demos[i], i, th));
for (let i = 0; i < cfg.links.length; i++) await emit(`link-${i + 1}`, (th) => C.link(cfg.links[i], i, th));
await emit('footer', (th) => C.footer(th));

/* --------------------------------------------------------------- README */
const base = 'https://raw.githubusercontent.com/Elsha3err/Elsha3err/main/profile/cards';
const pic = (name, alt, width = '100%') =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="${base}/${name}-dark.svg"><img src="${base}/${name}-light.svg" alt="${esc(alt)}" width="${width}"></picture>`;
const linked = (href, inner) => `<a href="${esc(href)}">${inner}</a>`;


const lines = [
  '<!-- Generated by profile/render.mjs. Edit profile/config.json instead. -->',
  '<div align="center">',
  '',
  pic('header', `${cfg.name}: ${cfg.role}`),
  pic('about', 'About me as a git log'),
  pic('stack', 'Tech stack'),
  pic('stats', 'GitHub stats', '49%') + pic('languages', 'Language breakdown', '49%'),
  pic('streak', 'Contribution streak'),
  pic('heatmap', 'When I commit, by weekday and hour'),
  '',
  pic('projects-heading', 'Projects'),
  '',
  cfg.projects.slice(0, 2).map((p, i) => linked(p.url, pic(`project-${i + 1}`, `${p.name}: ${p.desc}`, '49%'))).join('\n'),
  cfg.projects.slice(2, 4).map((p, i) => linked(p.url, pic(`project-${i + 3}`, `${p.name}: ${p.desc}`, '49%'))).join('\n'),
  '',
  demos.map((d, i) => linked(d.url, pic(`demo-${i + 1}`, `${d.label}: ${d.sub}`, '49%'))).join('\n'),
  '',
  pic('snake-heading', 'Contribution snake'),
  pic('snake', 'Contribution snake: it crawls across my contribution graph'),
  '',
  [0, 3].map((s) => cfg.links.slice(s, s + 3).map((l, i) => linked(l.url, pic(`link-${s + i + 1}`, `${l.label}: ${l.sub}`, '32%'))).join('\n')).join('\n'),
  pic('footer', 'git push origin main: Everything up-to-date'),
  '',
  '</div>',
  ''
];
await writeFile(readmePath, lines.join('\n'));
console.log(`Rendered ${names.length * 2} SVGs to ${outDir} and wrote ${readmePath}`);
