// 食物、餐具、道具（小图，透明底，锚点在底部中央）
import { Surf, hex, mix, mul, rnd, clamp, sd, M, render, pack, ascii } from './core.mjs';
import { MAT } from './room.mjs';
const C = hex, m = MAT;
export const ITEMS = {};
// 用同一套渲染器画小物件：局部坐标，原点在地面中心
function it(name, size, parts, o = {}) {
  const oy = Math.round(size * .7), s = new Surf(size, size); render(s, parts, { ox: size / 2, oy, zmax: size * .7, zmin: -3, ...o }); if (o.post) o.post(s, size / 2, oy);
  const t = s.trim(); ITEMS[name] = { s: t.s, ax: Math.round(size / 2 - t.x), ay: Math.round(oy - t.y) }; return ITEMS[name];
}
const recolor = (src, name, fn) => { const s = new Surf(src.s.w, src.s.h); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = src.s.d[y * s.w + x]; if (c >>> 24) s.d[y * s.w + x] = fn(c, x, y); } ITEMS[name] = { s, ax: src.ax, ay: src.ay }; };
const lum = c => ((c & 255) * .3 + (c >> 8 & 255) * .59 + (c >> 16 & 255) * .11) / 255;

export function items() {
  const G = { g: '#3F7F52', G: '#7CC06A' };
  const top = (rows, dx = 0, dy = 0, pal = G) => (s, ox, oy) => { const t = ascii(rows, pal); s.blit(t, Math.round(ox - t.w / 2 + dx), Math.round(oy + dy)); };
  // 番茄 / 苹果
  const tom = [{ f: sd.ell(0, 0, 6.4, 6.6, 6.6, 6.4), m: m.red }];
  it('tomato', 40, tom, { post: (s, ox, oy) => { top(['..g..G..', 'gGGgGGg.', '.gGgGg..', 'g..g..g.'], 0, -16)(s, ox, oy); s.rect(ox - 5, oy - 11, 2, 2, C('#FFE3D2')); s.over(ox - 6, oy - 8, C('#FFD0B8')); } });
  const ap = M(['#A8323A', '#C8404A', '#E05858', '#F07F70', '#FBAA8C'], '#7A2230', '#FFD6C4');
  it('apple', 40, [{ f: (x, y, z) => { const r = Math.hypot(x, y), dip = 2.4 * Math.exp(-r * r / 8); return (Math.hypot(x / 6.3, y / 6.3, (z - 6.6 + (z > 6.6 ? dip : -dip * .5)) / 6.4) - 1) * 6; }, m: ap }], { post: (s, ox, oy) => { top(['...GG.', '.gGGg.', 'bgg...', 'b.....'], 2, -18, { ...G, b: '#6B4A34' })(s, ox, oy); s.rect(ox - 5, oy - 11, 2, 3, C('#FFE3DA')); } });
  // 西葫芦
  const zu = M(['#3E7A48', '#54935A', '#6EAE68', '#8CC67C', '#B0DC96'], '#2A5638', '#DDF3BE', { tex: (x, y, z, n, c) => Math.abs(((x + y) * .35 + 40) % 3 - 1.5) < .4 ? mix(c, C('#D6EDAE'), .5) : 0 });
  it('zucchini', 44, [{ f: sd.cap(-6.5, 6.5, 3.6, 6, -6, 3.6, 3.5), m: zu }, { f: sd.cap(6.5, -6.5, 3.8, 8.8, -8.8, 4.4, 1.5), m: m.leaf }]);
  // 吐司
  const crust = M(['#B87840', '#CE9150', '#E0AA68', '#EDC285', '#F8D9A6'], '#80502E', '#FFEBC4');
  const loaf = (x, y, z) => { const u = (x - y) / 1.414, k = (x + y) / 1.414, h = z - 7; const body = Math.max(Math.abs(u) - 6.4, Math.abs(h) - 7), top = Math.min(Math.hypot(u - 3.8, z - 11.4), Math.hypot(u + 3.8, z - 11.4)) - 3.9; return Math.max(Math.min(body, top), Math.abs(k) - 2.2); };
  const crumb = c => (x, y, z, n) => { if (n[0] + n[1] < .8) return 0; const u = (x - y) / 1.414; const e = Math.min(6.4 - Math.abs(u), z); const t = Math.min(Math.hypot(u - 3.8, z - 11.4), Math.hypot(u + 3.8, z - 11.4)); if (z > 10.6 ? t < 2.6 || Math.abs(u) < 3 && z < 13.4 : e > 1.4) return rnd(Math.floor(u), Math.floor(z), 2) < .1 ? C(c[1]) : C(c[0]); };
  it('bread', 44, [{ f: loaf, m: { ...crust, tex: crumb(['#FFF0CC', '#F4DDAE']) } }]);
  it('bread_baked', 44, [{ f: loaf, m: { ...crust, tex: crumb(['#E8B46E', '#CF9450']) } }], { post: (s, ox, oy) => { s.blit(ascii(['yyyy.', 'yhhyy', '.yyyo', '...o.'], { y: '#FFE07A', h: '#FFF6C4', o: '#F2C04E' }), ox - 2, oy - 11); } });
  // 蘑菇
  it('mushroom', 40, [{ f: sd.or(sd.cone(0, 0, 0, 9, 3, 2.4)), m: m.cream, id: 1 }, { f: sd.and(sd.ell(0, 0, 7.4, 6.8, 6.8, 6.2), sd.box(-9, -9, 7, 9, 9, 24)), m: m.orange, id: 2, tex: (x, y, z, n) => { const a = Math.atan2(y, x), r = Math.hypot(x, y); return n[2] > .2 && (r < 1.7 || (Math.abs(Math.sin(a * 2 + .5)) < .33 && r > 3 && r < 5.2)) ? C('#FFF3D8') : 0; } }]);
  // 小鱼
  const fishA = [
    '........BBBBB...........',
    '......BBdddddBB......BB.',
    '....BBbbbbbbbbbBB...BdB.',
    '..BBhhhbbBbbbbbbbBBBddB.',
    '.BhhkhhbbdBbbdbbdbbdddB.',
    'BhhhhhhbbdBbbbdbbbdBdB..',
    'BwwhhhhbbdBbdbbbdbBBdB..',
    '.BwswwhbbBbbbbbbBB..BdB.',
    '..BwwwwwwwwwbbBB....BddB',
    '...BBwwwwwwBBB.......BBB',
    '.....BBBBBB.............'];
  const fish = p => { const s = ascii(fishA, p); return s; };
  const addS = (name, s) => { ITEMS[name] = { s, ax: s.w >> 1, ay: s.h - 2 }; return ITEMS[name]; };
  addS('fish', fish({ B: '#3E5F80', b: '#8DB6D2', h: '#D5EBF5', d: '#6F9ABB', k: '#22324A', w: '#EAF4F4', s: '#E8A090' }));
  addS('fish_fried', fish({ B: '#7A4A28', b: '#E0A25A', h: '#FFDFA0', d: '#9C6232', k: '#4A2C1C', w: '#F6D398', s: '#D98850' }));
  addS('fish_baked', fish({ B: '#7A4228', b: '#D98A4A', h: '#FFD08A', d: '#8CC26A', k: '#4A2C1C', w: '#F2C080', s: '#FFE27A' }));
  // 饮料
  const glass = M(['#A9CCD8', '#C3DEE6', '#DCEEF2', '#F0FAFB', '#FFFFFF'], '#6D93A5', '#FFFFFF');
  const cup = (name, liq, h, post) => it(name, 40, [{ f: sd.cone(0, 0, 0, 14, 4.2, 5), m: glass, id: 1, tex: (x, y, z, n, c, i, j) => { const u = (x - y); if (n[2] > .6) return z > 13 ? (Math.hypot(x, y) > 3.8 ? C('#FFFFFF') : h > 11 ? C(liq[2]) : C('#E6F3F5')) : 0; if (z < 1.4) return C('#E4F2F5'); if (z > h) return u < -4 ? C('#FFFFFF') : C('#DDEEF2'); return u < -4.6 ? C(liq[2]) : u > 4 ? C(liq[0]) : z > h - 1.2 ? C(liq[2]) : C(liq[1]); } }], { post });
  cup('milk', ['#E3E1D6', '#FBF8EE', '#FFFFFF'], 11.5);
  cup('juice', ['#E8923A', '#F8B34E', '#FFD98A'], 11, (s, ox, oy) => { s.blit(ascii(['.OOO.', 'OyyyO', 'OyhyO', 'OyyyO', '.OOO.'], { O: '#E8923A', y: '#FFD56A', h: '#FFF2B8' }), ox + 2, oy - 19); s.line(ox - 1, oy - 11, ox - 4, oy - 21, C('#5E9BB2')); s.line(ox, oy - 11, ox - 3, oy - 21, C('#BFE3DD')); });
  cup('water', ['#8CC8E0', '#ABDDED', '#D9F3FA'], 9); cup('glass', ['#DCEEF2', '#E9F5F7', '#FFFFFF'], 0); 
  // 鸡蛋
  // 鸡蛋：手点的圆润轮廓，上窄下宽，描边用浅棕，明暗只分三层
  addS('egg', ascii(['.....BBB.....', '...BBwwwBB...', '..BwwwwwwwB..', '..BwHHwwwwB..', '.BwHHwwwwwcB.', '.BwHwwwwwwcB.', 'BwwwwwwwwwccB', 'BwwwwwwwwwccB', 'BwwwwwwwwcccB', 'BcwwwwwwwccdB', 'bcwwwwwwcccdb', '.bcwwwwcccdb.', '.bcccccccddb.', '..bccccdddb..', '...bbdddbb...', '.....bbb.....'], { B: '#C49B7A', b: '#A97F60', w: '#FFF8EC', H: '#FFFFFF', c: '#F8E5CF', d: '#ECCDB0' }));
  addS('egg_fried', ascii(['....WWWWWW......', '..WWwwwwwwWWW...', '.WwwwwOOOwwwwWW.', 'WwwwwOyyyOwwwwwW', 'WwwwOyhyyyOwwwwW', '.WwwOyyyyyOwwwW.', '..WwwOyyyOwwwwW.', '..WWwwOOOwwwWW..', '....WWWWwwwW....', '........WWW.....'], { W: '#C99C62', w: '#FFFBEF', O: '#EBA23E', y: '#FFCB52', h: '#FFF0B4' }));
  it('egg_baked', 40, [{ f: sd.cone(0, 0, 0, 5, 7, 8), m: m.cream, id: 1, tex: (x, y, z, n) => n[2] > .6 ? 0 : z > 2 && z < 3.2 ? C('#8FC2B0') : 0 }, { f: sd.and(sd.ell(0, 0, 4.6, 7, 7, 5), sd.box(-9, -9, 4.6, 9, 9, 20)), m: m.gold, id: 2 }], { post: (s, ox, oy) => s.blit(ascii(['.rr.', 'rhrr', '.rr.'], { r: '#D9604A', h: '#FFC9B0' }), ox - 2, oy - 11) });
  // 切片：通用三片
  const slices = (name, rim, flesh, seed, r = 5) => { const s = new Surf(26, 18); const one = (cx, cy) => { for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const d = Math.hypot(x, (y) * 1.35), d2 = Math.hypot(x, (y - 2) * 1.35); if (d < r) s.set(cx + x, cy + y, d > r - 1.2 ? C(rim[1]) : d < r * .62 && seed && rnd(x + 9, y + 9, 4) < .26 ? C(seed) : d < r - 2 ? C(flesh[1]) : C(flesh[0])); else if (d2 < r) s.set(cx + x, cy + y, C(rim[0])); } }; one(18, 6); one(7, 7); one(13, 10); s.outline(C(rim[2])); const t = s.trim(); return addS(name, t.s); };
  slices('tomato_cut', ['#B23E30', '#D65A44', '#7A2A27'], ['#F28E70', '#FBB08E'], '#FFE6A0');
  slices('zucchini_cut', ['#4C8A52', '#6EAE68', '#2A5638'], ['#D9EDB4', '#EEF8D2'], '#B4D68E');
  slices('apple_cut', ['#B83A44', '#DC5458', '#7A2230'], ['#FFF3D4', '#FFFBEA'], '#E8D29A', 5.2);
  slices('mushroom_cut', ['#C07A44', '#DDA06A', '#7A4326'], ['#FFF6E2', '#FFFBF0'], '#EBD3AC', 4.8);
  { // 吐司切成三角
    const s = ascii(['.....BBBBBB....', '...BBccccccB...', '.BBccccccccB...', 'BccccccccccBBB.', 'BBcccccccccBccB', '.oBBcccccBBcccB', '..ooBBBBBccccoB', '....ooBcccccoo.', '......BBBoo....'], { B: '#C98A4A', c: '#FFF0CC', o: '#A86C38' }); addS('bread_cut', s); }
  const fry = c => { const l = lum(c); return l < .32 ? mix(c, C('#6A3A1A'), .5) : mix(mul(c, .99, .93, .74), C('#E09A44'), .24); };
  for (const n of ['tomato_cut', 'zucchini_cut', 'apple_cut', 'mushroom_cut', 'bread_cut']) recolor(ITEMS[n], n.replace('_cut', '_fried'), (c, x, y) => (x * 2 + y * 3) % 9 < 2 && lum(c) > .45 ? mix(fry(c), C('#A8622C'), .5) : fry(c));
  // 烤箱成品
  it('apple_baked', 44, [ // 苹果蛋糕
    { f: sd.cyl(0, 0, 0, 7, 8.6, 1), m: M(['#B87840', '#CE9150', '#E8BE80', '#F6D9A4', '#FFF0C8'], '#80502E', '#FFF6DC'), id: 1, tex: (x, y, z, n) => n[2] < .5 && z > 3 && z < 4.4 ? C('#FFF8E8') : 0 }, { f: sd.cyl(0, 0, 7, 9, 8.8, .9), m: m.cloth, id: 2 }], { post: (s, ox, oy) => { s.blit(ascii(['..rr.rr..', '.rhrrhrr.', '.rrrrrrr.', '..DDDDD..'], { r: '#E8655A', h: '#FFD3C6', D: '#B23E44' }), ox - 4, oy - 13); s.over(ox, oy - 14, C('#5E9E60')); s.over(ox + 1, oy - 15, C('#7CC06A')); } });
  const bowl = (name, cols, spk) => it(name, 40, [{ f: sd.cone(0, 0, 0, 5.4, 6, 8.6), m: M(['#6FA6A8', '#86BABA', '#A2CFCC', '#BFE3DD', '#DFF5EF'], '#46737C', '#F3FFFB'), id: 1 }, { f: sd.ell(0, 0, 5, 7.4, 7.4, 3.4), m: M(cols, '#8A5A3A', '#FFF3CF'), id: 2, tex: (x, y, z, n, c) => { const r = rnd(Math.floor(x * .8), Math.floor(y * .8), 5); return r < .2 ? C(spk[0]) : r < .36 ? C(spk[1]) : 0; } }]);
  bowl('tomato_baked', ['#D98A4A', '#EBAA58', '#F8CB72', '#FFE79C'], ['#D9604A', '#7CB868']); bowl('zucchini_baked', ['#D9A04A', '#EBBE62', '#F8DA82', '#FFF0AE'], ['#7CB868', '#4E9A58']); bowl('mushroom_baked', ['#C99A5A', '#E3BC7C', '#F6DCA6', '#FFF2D2'], ['#B8794A', '#8CC67C']);
  // 糊掉的东西
  it('burnt', 36, [{ f: (x, y, z) => sd.ell(0, 0, 3, 6.4, 6.4, 4.4)(x, y, z) + Math.sin(x * 1.3) * Math.sin(y * 1.1 + 1) * .7, m: M(['#241E22', '#352C30', '#483C3E', '#5E5050', '#7A6A66'], '#17131A', '#94827C') }]);
  // 盘子
  const pl = d => [{ f: sd.or(sd.cone(0, 0, 0, 2.6, 6.4, 9.8)), m: m.white, id: 1, tex: (x, y, z, n) => { const r = Math.hypot(x, y); if (n[2] < .7) return 0; if (d) { const k = rnd(Math.floor(x / 1.6), Math.floor(y / 1.6), 6); if (r < 7 && k < .24) return C('#C98A4A'); if (r < 7 && k > .82) return C('#D9604A'); } return r > 8.2 ? C('#FFFFFF') : r > 7.2 ? C('#8FC2D2') : r > 6.3 ? C('#CFE4E8') : C('#F3FAF9'); } }];
  it('plate', 40, pl(0)); it('plate_dirty', 40, pl(1));
  // 菜刀（平放 / 挂着）
  addS('knife', ascii(['......................HHHH.', '...................HHHhhhH.', '................HHHhhohhHH.', '..........SSSSSSHhhohhHH...', '......SSSSwwwwwSHhhHHH.....', '...SSSwwwwwwwwwwSHH........', '.SSwwwwwwwwwwwwssS.........', 'SwwwwwwwwwwwwsssS..........', 'SsssssssssssssSS...........', '.SSssssssssSSS.............', '...SSSSSSSS................'], { H: '#7A4326', h: '#D99150', o: '#FBE3B8', S: '#4B6677', w: '#EDF6F8', s: '#AFC7D2' }));
  addS('knife_v', ascii(['..HHHH...', '..HhhH...', '..HhoH...', '..HhhH...', '..HhhH...', '..HhoH...', '..HhhH...', '..HhhH...', '..HHHH...', '.SSSSSSS.', 'SwwwwssS.', 'SwwwwsssS', 'SwwwwsssS', 'SwwwwsssS', 'SwwwwsssS', 'SwwwwsssS', 'SwwwwsssS', 'SwwwwsssS', 'SwwwwsssS', 'SwwwsssS.', 'SwwwsssS.', 'SwwsssS..', 'SwwssS...', 'SwssS....', '.SSS.....'], { H: '#7A4326', h: '#D99150', o: '#FBE3B8', S: '#4B6677', w: '#EDF6F8', s: '#AFC7D2' }));
  // 球
  it('ball', 36, [{ f: sd.ball(0, 0, 6, 6), m: M(['#B85A3C', '#D07450', '#E39068', '#F2AE88', '#FFD0AE'], '#843C2C', '#FFE8D4'), tex: (x, y, z) => Math.abs((x - y) * .5 + (z - 6) * .9 + 1) < 1 ? C('#FFF3E0') : 0 }]);
  // 小书（看书时捧着）、信封、铅笔
  addS('openbook', ascii(['.BBBBBBB.BBBBBBB.', 'BwwwwwwwBwwwwwwwB', 'BwllllwwBwllllwwB', 'BwwwwwwwBwwwwwwwB', 'BwlllwwwBwlllllwB', 'BwwwwwwwBwwwwwwwB', 'BwllllwwBwlllwwwB', 'BwwwwwwwBwwwwwwwB', 'RBBBBBBBRBBBBBBBR', '.RRRRRRRRRRRRRRR.'], { B: '#A98A66', w: '#FFFDF2', l: '#CDBB98', R: '#C24A38' }));
  addS('envelope', ascii(['BBBBBBBBBBBBBBBBB', 'BwDwwwwwwwwwwwDwB', 'BwwDwwwwwwwwwDwwB', 'BwwwDwwwwwwwDwwwB', 'BwwwwDwrrrwDwwwwB', 'BwwwwwrrhrrwwwwwB', 'BwwwwDrrrrrDwwwwB', 'BwwwDwwrrrwwDwwwB', 'BwwDwwwwwwwwwDwwB', 'BwDwwwwwwwwwwwDwB', 'BBBBBBBBBBBBBBBBB'], { B: '#A98A66', w: '#FFFAEA', D: '#DCC8A0', r: '#D9604A', h: '#FFB49C' }));
  addS('pencil', ascii(['......BB', '.....BrB', '....ByB.', '...ByB..', '..ByB...', '.BcB....', '.kB.....'], { B: '#8A5A3A', r: '#E8876A', y: '#FBD35E', c: '#FFF0CC', k: '#4A3424' }));
  addS('towel', ascii(['....BBBBBBB.....', '..BBhhhhhhhBB...', '.BhhooooooohhB..', '.BhooooooooooB..', '.BhoooooooodoBB.', '.BwwwwwwwwwwwwdB', '.BhoooooooodoodB', 'BBwwwwwwwwwwwwdB', 'BhhoooooooodoodB', 'BhoooooodooodoDB', '.BooDoooDoooDDB.', '..BBBBBBBBBBBB..'], { B: '#A85E48', h: '#F9CDB4', o: '#EFA184', d: '#DE8A6C', D: '#CC7658', w: '#FFF1DE' }));
  addS('umbrella', ascii(['............b............', '........BBBBBBBBB........', '.....BBBggggGggggBBB.....', '...BBgggggggGggggggGBB...', '..BgggGgggggGgggggGgggB..', '.BggggGgggggGgggggGggggB.', 'BggggGggggggGggggggGggggB', 'BBBgBBBBggBBBBBggBBBBgBBB', '...B....BB..b..BB....B...', '............b............', '............b............', '............b............', '............b............', '............b............', '............b............', '............b............'], { B: '#3F7F52', g: '#9FD080', G: '#64A35E', b: '#7C5234' }));
  // 小特效
  addS('fx_heart', ascii(['.rr.rr.', 'rhrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], { r: '#EE7C7C', h: '#FFD6D0' })); addS('fx_note', ascii(['..nnnn', '..n..n', '..n..n', '..n..n', 'nnn.nnn', 'nnn.nn.'], { n: '#6FA893' })); addS('fx_z', ascii(['zzzz', '..z.', '.z..', 'zzzz'], { z: '#FFFFFF' })); addS('fx_drop', ascii(['.b.', '.b.', 'bwb', 'bbb', '.b.'], { b: '#7CC4DC', w: '#E6FAFD' })); addS('fx_star', ascii(['..w..', '..w..', 'wwyww', '..w..', '..w..'], { w: '#FFF6D0', y: '#FFFFFF' })); addS('fx_bubble', ascii(['.bbb.', 'bw..b', 'b...b', 'b...b', '.bbb.'], { b: '#CDEFF7', w: '#FFFFFF' }));
  addS('fx_smoke', ascii(['.sss.', 'sSSss', 'sSSSs', '.sss.'], { s: pack(200, 196, 196, 150), S: pack(230, 228, 228, 170) })); addS('fx_dark', ascii(['.sss.', 'sSSss', 'sSSSs', '.sss.'], { s: pack(90, 80, 86, 170), S: pack(120, 110, 114, 180) })); addS('fx_exc', ascii(['ww', 'ww', 'ww', 'ww', '..', 'ww'], { w: '#E8655A' })); addS('fx_snow', ascii(['..w..', 'w.w.w', '.www.', 'w.w.w', '..w..'], { w: '#EAF8FF' }));
  return ITEMS;
}
// 满区版专用：砧板上那条白白的面团，一节一节的，等着进烤箱
export function dough() {
  const w = 32, h = 15, s = new Surf(w, h), C = c => hex(c), seg = [[6.5, 8, 5.6, 5.2], [12.5, 7.6, 5.4, 5.8], [18.5, 8, 4.8, 5.3], [23.5, 8.7, 4.2, 4.6], [27.6, 9.6, 3.2, 3.6]], id = (x, y) => seg.findIndex(a => ((x + .5 - a[0]) / a[2]) ** 2 + ((y + .5 - a[1]) / a[3]) ** 2 < 1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = id(x, y); if (i < 0) continue; const v = (y + .5 - seg[i][1]) / seg[i][3], e = [id(x - 1, y), id(x + 1, y), id(x, y - 1), id(x, y + 1)]; s.set(x, y, e.some(k => k < 0) ? C('#A07850') : e[0] >= 0 && e[0] < i ? C('#D9C09A') : v < -.35 ? C('#FFFEF8') : v > .45 ? C('#EAD8B8') : C('#FBF2DE')); }
  for (const [x, y] of [[8, 4], [15, 9], [21, 6]]) s.set(x, y, C('#EAD8B8')); ITEMS.dough = { s, ax: w >> 1, ay: h - 2 };
}
