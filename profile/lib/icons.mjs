import * as si from 'simple-icons';

// 5x7 pixel font (A-Z, space)
const G = {
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110',
  C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110',
  E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01110 10001 10000 10111 10001 10001 01110', H: '10001 10001 10001 11111 10001 10001 10001',
  I: '01110 00100 00100 00100 00100 00100 01110', J: '00111 00010 00010 00010 00010 10010 01100',
  K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001',
  O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000',
  Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100',
  U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100',
  W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111'
};

/** returns {cols, cells:[[col,row]...]} for a word in the 5x7 font */
export function pixelWord(word) {
  const cells = [];
  let col = 0;
  for (const ch of word.toUpperCase()) {
    const g = G[ch];
    if (!g) { col += 3; continue; }
    g.split(' ').forEach((row, r) => [...row].forEach((v, c) => v === '1' && cells.push([col + c, r])));
    col += 6;
  }
  return { cols: col - 1, cells };
}

const L = (inner) => `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;
const CUSTOM = {
  csharp: L('<path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z"/><path d="M14.6 9.6a3.3 3.3 0 1 0 0 4.8"/><path d="M16.3 9.8l-.5 4.4M18.8 9.8l-.5 4.4M15.2 11.2h4.2M14.8 13h4.2" stroke-width="1.2"/>'),
  efcore: L('<rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="M6.5 8h4M6.5 8v8M6.5 12h3M6.5 16h4M13.5 8h4M13.5 8v8M13.5 12h3"/>'),
  sqlserver: L('<ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v13c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-13"/><path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>'),
  vscode: L('<path d="M17 2.8L8.5 10.6 4.6 7.6 2.8 8.7v6.6l1.8 1.1 3.9-3L17 21.2l4.2-2V4.8z"/><path d="M17 2.8v18.4M8.5 10.6v2.8"/>'),
  visualstudio: L('<path d="M17.2 2.5L9 10.2 4.7 6.9 2.8 7.9v8.2l1.9 1 4.3-3.3 8.2 7.7 4.1-2V4.5z"/><path d="M17.2 2.5v19M9 10.2v3.6"/>'),
  mail: L('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M3.5 7l8.5 6.5L20.5 7"/>'),
  linkedin: L('<rect x="2.5" y="2.5" width="19" height="19" rx="4"/><path d="M7.5 10.5V17M7.5 7.2v.1M11.5 17v-6.5M11.5 13.5c0-1.7 1-3 2.8-3s2.7 1.2 2.7 3V17"/>')
};

/** icon drawn in a size x size box at (x,y), coloured with `color` */
export function icon(name, x, y, size, color) {
  const s = size / 24;
  if (CUSTOM[name]) return `<g transform="translate(${x} ${y}) scale(${s})" color="${color}">${CUSTOM[name]}</g>`;
  const i = si[name];
  if (!i) throw new Error(`Unknown icon ${name}`);
  return `<path transform="translate(${x} ${y}) scale(${s})" fill="${color}" d="${i.path}"/>`;
}
