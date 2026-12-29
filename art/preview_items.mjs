import { items, ITEMS } from './items.mjs'; import { Surf, hex } from './core.mjs';
items(); const s = new Surf(250, 190); s.d.fill(hex('#F1DAAC')); let x = 4, y = 4; for (const [n, i] of Object.entries(ITEMS)) { if (x + i.s.w > 246) { x = 4; y += 25; } s.blit(i.s, x, y); x += i.s.w + 5; } s.scale(5).png(process.argv[2]);
