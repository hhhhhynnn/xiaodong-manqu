import { drawShell } from './room.mjs';
import { decals, furniture, OBJ } from './furn.mjs';
import { furniture2, INFO } from './furn2.mjs';
const t = Date.now(); const s = drawShell(); decals(s); furniture(); furniture2();
const order = 'view_day windowframe curtain_open sill string_wall clock slider calendar frame shelf rail counter oven hob board pan faucet fridge eggtray partition bathshelf towelrail towel shower tub glasswall desk books timer pencup lamp sidetable radio bed pillow chair fence_a fence_b fence_c fence_d plant sketch flower2 fence_e fence_f string_deck'.split(' ');
for (const n of order) { const o = OBJ[n]; s.blit(o.s, o.x, o.y); }
s.blit(OBJ.duck.s, ...[OBJ.tub.x + 48, OBJ.tub.y + 28]); s.blit(OBJ.chime.s, INFO.chime[0] - 6, INFO.chime[1]);
const [f, k, x, y, w, h] = process.argv.slice(2);
(x ? s.crop(+x, +y, +w, +h) : s).scale(+k || 1).png(f); console.log('ms', Date.now() - t);
