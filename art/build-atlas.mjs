// 把所有素材排进一张大图，并输出坐标表
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { Surf, encodePNG } from './core.mjs'; import { drawShell } from './room.mjs'; import { decals, furniture, OBJ } from './furn.mjs'; import { furniture2, INFO } from './furn2.mjs'; import { items, ITEMS, dough } from './items.mjs'; import { ui, UI, UINFO } from './ui.mjs';
export function buildAtlas(skin = '') {
  const shell = drawShell(); decals(shell); furniture(); furniture2(); items(); if (skin === 'manqu') dough(); ui();
  const list = [['shell', shell, 0]]; const meta = { obj: {}, item: {}, ui: {}, info: INFO, uinfo: UINFO };
  for (const [n, o] of Object.entries(OBJ)) list.push([n, o.s, 'obj', { x: o.x, y: o.y, foot: o.foot }]); for (const [n, o] of Object.entries(ITEMS)) list.push([n, o.s, 'item', { ax: o.ax, ay: o.ay }]); for (const [n, s] of Object.entries(UI)) list.push([n, s, 'ui', {}]);
  list.sort((a, b) => b[1].h - a[1].h); const AW = 1024; let x = 0, y = 0, row = 0; const pos = [];
  for (const e of list) { const s = e[1]; if (x + s.w + 1 > AW) { x = 0; y += row + 1; row = 0; } pos.push([e, x, y]); x += s.w + 1; row = Math.max(row, s.h); }
  const A = new Surf(AW, y + row); for (const [[n, s, k, o], X, Y] of pos) { for (let j = 0; j < s.h; j++) A.d.set(s.d.subarray(j * s.w, (j + 1) * s.w), (Y + j) * AW + X); const r = [X, Y, s.w, s.h]; if (!k) meta.shell = r; else meta[k][n] = { r, ...o }; }
  return { png: encodePNG(A), meta, A };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const { png, meta } = buildAtlas(); fs.writeFileSync(process.argv[2], png); console.log(png.length, Object.keys(meta.obj).length, Object.keys(meta.item).length, Object.keys(meta.ui).length); }
