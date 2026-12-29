import { ui, UI } from './ui.mjs'; import { items, ITEMS } from './items.mjs'; import { Surf, hex } from './core.mjs';
ui(); items(); const s = new Surf(420, 330); s.d.fill(hex('#8FA3A8')); let x = 4, y = 4, r = 0; for (const [n, i] of Object.entries(UI)) { if (n === 'note') continue; if (x + i.w > 416) { x = 4; y += r + 4; r = 0; } s.blit(i, x, y); x += i.w + 4; r = Math.max(r, i.h); }
for (const n of ['egg','mushroom','juice','apple_baked','bread_baked']) { const i = ITEMS[n]; s.blit(i.s, x, y); x += i.s.w + 4; } s.scale(3).png(process.argv[2]);
