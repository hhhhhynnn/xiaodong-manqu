// 家具：每件单独成图，记录位置和占地，方便运行时按前后排序
import { Surf, hex, mix, mul, rnd, clamp, sd, M, render, bbOf, floorQuad, wallL, wallR, shadow, proj, W, H, pack, ascii } from './core.mjs';
import { MAT, L } from './room.mjs';
const C = hex, m = MAT;
export const OBJ = {}; // name -> {s,x,y,foot,...}
export function put(name, bb, parts, o = {}) {
  const s = new Surf(W, H); const b = bbOf(...bb, 4);
  render(s, parts, { zmax: bb[5] + 2, zmin: bb[2] - 2, bb: b, ...o });
  if (o.post) o.post(s); const t = s.trim(); OBJ[name] = { s: t.s, x: t.x, y: t.y, foot: o.foot || [bb[0], bb[1], bb[3], bb[4]] }; return s;
}
export function putFlat(name, fn, foot) { const s = new Surf(W, H); fn(s); const t = s.trim(); OBJ[name] = { s: t.s, x: t.x, y: t.y, foot }; }
const px = (s, x, y, z, c) => { const p = proj(x, y, z); s.over(Math.floor(p[0]), Math.floor(p[1]), c); };

export function decals(s) { // 直接画进地板层：地毯、阴影
  // 圆地毯
  const rug = (cx, cy, R, cols) => floorQuad(s, cx - R - 4, cy - R - 4, cx + R + 4, cy + R + 4, 0, (x, y) => {
    const r = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx), sc = Math.abs(Math.sin(a * cols.n)) * 1.6; if (r > R + sc) return 0; if (r > R + sc - 1.3) return C('#C08F55');
    if (r > R - 4.5) return Math.sin(a * cols.n * 2) > .3 ? C('#FFF5DC') : C('#F6E2B6'); if (r > R - 6) return C('#D9AE68'); if (r > R - 11) return r > R - 9.5 && r < R - 7.5 && Math.sin(a * cols.n * .7) > .75 ? C('#FFF1C9') : cols.a; if (r > R - 12.3) return cols.line;
    return cols.in(x - cx, y - cy, r, a);
  });
  const Y = { a: C('#F2CE7E'), line: C('#E0B25F'), n: 34, in: (x, y, r, a) => { // 中间是一朵荷包蛋花
    const e = 17 + Math.sin(a * 5 + .6) * 2.6 + Math.sin(a * 3) * 1.4; if (r < 7) return x + y < -3 ? C('#FFD98A') : C('#F2B655'); if (r < 8.1) return C('#E5A648'); if (r < e) return x + y > e * .8 ? C('#F7E8C6') : C('#FFF8E4'); if (r < e + 1.4) return C('#E3BB6C');
    return rnd(Math.floor(x / 2), Math.floor(y / 2), 5) < .08 ? C('#F9DE9C') : C('#F6D68E'); } };
  rug(206, 98, 45, Y);
  rug(232, 238, 30, { a: C('#E7C08A'), line: C('#CD9E62'), n: 22, in: (x, y, r) => r < 9 ? C('#EBC893') : r < 10.4 ? C('#CFA068') : C('#E2B87E') });
  rug(112, 272, 15, { a: C('#F0DDB4'), line: C('#D8BC86'), n: 14, in: () => C('#F6E8C8') });
  // 阴影
  const bx = (x0, y0, x1, y1, k = 5) => (x, y) => { const d = Math.max(x0 - x, x - x1, y0 - y, y - y1); return clamp(1 - d / k, 0, 1); };
  const S = (x0, y0, x1, y1, f, k = 5) => shadow(s, bx(x0, y0, x1, y1, k), x0 - 8, y0 - 8, x1 + 8, y1 + 8, f);
  S(0, 0, 50, 147, .8, 6); S(2, 147, 47, 188, .78, 6); S(118, 4, 218, 50, .74, 6); S(214, 4, 250, 40, .78); S(4, 187, 52, 197, .85, 4); S(110, 0, 118, 68, .82, 4);
  const E = (cx, cy, r, f) => shadow(s, (x, y) => clamp((r - Math.hypot(x - cx, y - cy)) / 3, 0, 1), cx - r, cy - r, cx + r, cy + r, f);
  E(256, 44, 42, .78); E(163, 69, 20, .8); shadow(s, (x, y) => clamp(1 - (Math.hypot(x - clamp(x, 40, 86), y - 242) - 20) / 7, 0, 1), 8, 208, 120, 275, .84, [.94, .99, 1]);
}

export function furniture() {
  const W1 = m.wood, WP = m.woodP;
  // ===== 浴室矮隔断 =====
  const aqua = M(['#8DBCC6', '#9ECBD2', '#B3DADD', '#C6E6E7', '#DDF3F1'], '#5C8B98', '#F0FBFA');
  put('partition', [0, 186, 0, 55, 196, 76], [
    { f: sd.box(3, 189.5, 0, 47, 192, 60), m: aqua }, { f: sd.box(3, 188, 60, 49, 194, 65), m: W1 }, { f: sd.box(3, 188.5, 0, 49, 193.5, 5), m: W1 },
    { f: sd.cyl(50, 191, 0, 73, 4.4, 1), m: W1 }], { foot: [0, 188, 55, 194] });

  // ===== 冰箱 =====
  const fr = [
    { f: sd.box(3, 148, 3, 33, 186, 104, 3), m: m.mintD, id: 1 },
    { f: sd.box(32, 148.5, 5, 42, 185.5, 66, 2.6), m: m.mint, id: 2 }, { f: sd.box(32, 148.5, 68, 42, 185.5, 103, 2.6), m: m.mint, id: 3 },
    { f: sd.box(5, 151, 0, 38, 183, 4), m: m.dark, id: 4 },
    { f: sd.cap(44.5, 179, 76, 44.5, 179, 92, 1.9), m: m.woodP, id: 5 }, { f: sd.cap(44.5, 179, 38, 44.5, 179, 58, 1.9), m: m.woodP, id: 6 },
  ];
  put('fridge', [2, 146, 0, 50, 188, 106], fr, { foot: [2, 147, 46, 187], post: s => {
    // 冰箱贴：番茄 & 小花
    const t = ascii(['....gg.G...', '..gGGgGg...', '.RrgGgrgR..', 'RrrrgrrrrR.', 'RhhrrrrrrD.', 'RhrrrrrrrD.', 'RrrrrrrrDD.', '.RrrrrrDD..', '..DDDDDD...'], { g: '#4E9A58', G: '#8CCB74', R: '#C8503C', r: '#E8745A', h: '#FFC9B0', D: '#B24232' });
    const p = proj(42, 159, 89); s.blit(t, p[0] - 5 | 0, p[1] - 5 | 0);
    const f = ascii(['..www..', '.wwwww.', 'wwwyyww', 'wwyyyww', 'wwyyoww', '.wwwww.', '..www..'], { w: '#FFFDF2', y: '#F2BE4E', o: '#DE9A35' }); const q = proj(42, 171, 61); s.blit(f, q[0] - 3 | 0, q[1] - 3 | 0);
  } });
  const tray = [{ f: sd.sub(sd.box(8, 150, 104, 26, 184, 108, .8), sd.or(sd.cyl(17, 157, 107, 112, 4.4), sd.cyl(17, 167, 107, 112, 4.4), sd.cyl(17, 177, 107, 112, 4.4))), m: W1 }];
  put('eggtray', [8, 150, 103, 26, 184, 110], tray);

  // ===== 橱柜操作台 =====
  const top = M(['#C99D68', '#DDB781', '#EFD3A2', '#F9E6C2', '#FFF3DA'], '#8F6240', '#FFFBEF');
  const inox = m.steelB;
  const sinkCut = sd.box(9, 74, 36, 37, 108, 60, 2);
  const counter = [
    { f: sd.sub(sd.box(2, 2, 5, 40, 146, 41), sd.box(8, 73, 30, 38, 109, 60)), m: W1, id: 1, tex: (x, y, z, n, c) => n[0] > .5 && Math.abs(y - 69) < 1 ? C('#A87248') : 0 },
    { f: sd.box(2, 2, 0, 36, 145, 5), m: m.woodD, id: 2 },
    { f: sd.sub(sd.box(1, 0, 41, 45, 147, 46, .8), sd.box(7, 72, 30, 39, 110, 60)), m: top, id: 3 },
    { f: sd.sub(sd.box(6, 71, 45, 40, 111, 47, 1), sinkCut), m: inox, id: 4 },
    { f: sd.sub(sd.box(7, 72, 32, 39, 110, 46), sinkCut), m: M(['#7F9DB0', '#8FAEBF', '#A5C1CE', '#B7D0DA', '#C8DEE6'], '#3E5A75', '#E4F3F8'), id: 5, tex: (x, y, z, n, c) => { if (n[2] < .5) return 0; const r = Math.hypot(x - 23, y - 91); return r < 2.2 ? C('#5B7588') : r < 3.4 ? C('#D7E8EE') : (x + y * .5) % 17 < 2 ? mix(c, C('#FFFFFF'), .25) : 0; } },
    { f: sd.box(40, 75, 9, 42.2, 142, 38, .6), m: m.cream, id: 6, tex: (x, y, z, n, c) => n[0] > .5 && (Math.abs(y - 78.5) < .6 || Math.abs(y - 138.5) < .6 || Math.abs(z - 12.5) < .6 || Math.abs(z - 34.5) < .6) ? C('#DFCB9C') : 0 },
    { f: sd.cap(45, 99, 24, 45, 118, 24, 1.3), m: m.orange, id: 7 }, { f: sd.or(sd.ball(43.5, 99, 24, 1.7), sd.ball(43.5, 118, 24, 1.7)), m: m.orange, id: 8 },
    { f: sd.box(40, 66, 7, 41.6, 72, 40, .3), m: W1, id: 9 },
  ];
  put('counter', [0, 0, 0, 48, 148, 48], counter, { foot: [0, 0, 46, 147] });
  // 抽屉拉开
  const dr = [
    { f: sd.sub(sd.box(40, 77, 10, 66, 140, 32, .5), sd.box(41.6, 80, 14, 63, 137, 40)), m: WP, id: 1 },
    { f: sd.box(40, 80, 13, 63, 137, 14.5), m: m.woodD, id: 4 },
    { f: sd.box(66, 75, 9, 68.5, 142, 38, .6), m: m.cream, id: 2 }, { f: sd.cap(71.4, 99, 24, 71.4, 118, 24, 1.3), m: m.orange, id: 3 }];
  put('drawer_open', [38, 73, 6, 74, 144, 40], [{ f: sd.box(40, 75, 10, 41, 142, 39), m: M(['#5B3826', '#5B3826', '#6A432C'], '#4A2C1E'), id: 9 }, ...dr], { foot: [40, 75, 72, 142] });
  put('drawer_front', [38, 73, 6, 74, 144, 40], dr, { only: (id, x) => id === 2 || id === 3 || x > 63, foot: [40, 75, 72, 142] });
  // 灶台与烤箱
  const cop = m.orange;
  const ovenBase = (glow) => [
    { f: sd.box(40, 10, 7, 42.6, 65, 40, .5), m: cop, id: 1 },
    { f: sd.box(42, 14, 9, 43.6, 61, 30, .5), m: M(['#22303E', '#2B3B4B', '#33475A', '#3F566B', '#54708A'], '#1D2835', '#7FA0B5'), id: 2, tex: (x, y, z, n, c) => { if (n[0] < .5) return 0; if (glow) { const d = Math.hypot((y - 37) / 24, (z - 16) / 12); return d < .5 ? C('#FFD27A') : d < .8 ? C('#F6A34E') : d < 1.05 ? C('#D97337') : C('#A44A2C'); } const k = (y - z * .9 + 200) % 46; return k < 5 ? C('#6A8AA0') : k > 8 && k < 10 ? C('#587890') : 0; } },
    { f: sd.cap(46, 22, 32.5, 46, 53, 32.5, 1.3), m: m.gold, id: 3 },
    { f: sd.or(sd.ball(43.4, 15.5, 36.6, 1.8), sd.ball(43.4, 21.5, 36.6, 1.8)), m: m.cream, id: 4 }, { f: sd.ball(43.4, 59, 36.4, 1.9), m: m.red, id: 5 }];
  for (const [n, g] of [['oven', 0], ['oven_on', 1]]) put(n, [38, 8, 5, 49, 67, 41], ovenBase(g), { foot: [40, 10, 48, 66] });
  put('oven_open', [38, 8, 2, 70, 67, 41], [
    { f: sd.sub(sd.box(40, 10, 7, 42.6, 65, 40, .5), sd.box(10, 14, 9, 50, 61, 30)), m: cop, id: 1 },
    { f: sd.sub(sd.box(14, 12, 8, 41, 63, 31), sd.box(15.5, 14, 9, 50, 61, 30)), m: M(['#1D2430', '#27303D', '#313C4B', '#3B4858'], '#151B24'), id: 2 },
    { f: sd.box(17, 14.5, 15, 41, 60.5, 16), m: m.steel, id: 6, tex: (x, y) => Math.floor(y) % 5 < 2 ? 0 : C('#46566A') },
    { f: sd.box(43, 14, 7, 63, 61, 8.6, .4), m: M(['#22303E', '#2B3B4B', '#33475A', '#48627A', '#54708A'], '#1D2835', '#7FA0B5'), id: 3 }, { f: sd.cap(64.5, 22, 9, 64.5, 53, 9, 1.2), m: m.gold, id: 5 },
    { f: sd.or(sd.ball(43.4, 15.5, 36.6, 1.8), sd.ball(43.4, 21.5, 36.6, 1.8)), m: m.cream, id: 4 }, { f: sd.ball(43.4, 59, 36.4, 1.9), m: m.red, id: 7 }], { foot: [40, 10, 64, 66], only: (id, x, y, z) => { if (id !== 2 && id !== 6) return true; const t = 43.4 - x; return y + t > 13.6 && y + t < 61.4 && z + t > 8.6 && z + t < 30.4; } });
  // 灶面 + 平底锅 + 砧板
  put('hob', [4, 6, 45, 42, 46, 49], [{ f: sd.box(6, 8, 46, 40, 44, 47.6, .5), m: m.steelB, tex: (x, y, z, n) => { const r = Math.hypot(x - 23, y - 26); return n[2] > .5 && r > 13 && r < 14.5 ? C('#8BA8BA') : 0; } }]);
  put('pan', [5, 8, 46, 66, 42, 58], [
    { f: sd.sub(sd.cone(23, 26, 48, 54.5, 12, 14), sd.cone(23, 26, 49.5, 56, 10.6, 12.8)), m: m.dark, id: 1 },
    { f: sd.cap(37, 26, 53, 46, 26, 54.5, 1.7), m: m.dark, id: 2 }, { f: sd.cap(46, 26, 54.5, 60, 26, 56, 2.2), m: m.orange, id: 3 }], { foot: [8, 12, 46, 40] });
  put('board', [8, 44, 45, 42, 71, 51], [{ f: sd.sub(sd.box(8, 46, 46, 41, 69.4, 49, 1), sd.cyl(12, 65.6, 40, 60, 1.7)), m: m.orange, tex: (x, y, z, n, c) => n[2] > .5 ? (Math.floor(x / 5) % 2 ? mix(c, C('#E3A768'), .5) : rnd(Math.floor(x), Math.floor(y / 6), 3) < .12 ? C('#D99A5C') : 0) : 0 }]);
  // 水龙头
  const pipe = sd.or(sd.cap(5, 91, 46, 5, 91, 62, 1.7), sd.cap(5, 91, 62, 7.6, 91, 66.5, 1.7), sd.cap(7.6, 91, 66.5, 14, 91, 67, 1.7), sd.cap(14, 91, 67, 17.5, 91, 63, 1.7), sd.cap(17.5, 91, 63, 17.8, 91, 60, 1.9));
  put('faucet', [2, 82, 46, 22, 102, 72], [{ f: pipe, m: m.steel, id: 1 }, { f: sd.cyl(5, 91, 46, 49, 3), m: m.steel, id: 2 }, { f: sd.cap(5, 98, 47, 5, 98, 51.5, 1.4), m: m.steel, id: 3 }, { f: sd.ball(5, 98, 53, 2), m: m.red, id: 4 }], { foot: [3, 85, 8, 101] });

  // ===== 墙上搁板、挂杆 =====
  const jar = (cy, mat, h, r = 4.6) => [{ f: sd.cyl(7, cy, 107, 107 + h, r, .8), m: mat }, { f: sd.cyl(7, cy, 107 + h, 109.5 + h, r - .6, .6), m: m.wood }];
  put('shelf', [0, 26, 95, 16, 106, 125], [
    { f: sd.box(0, 30, 104, 14, 102, 107, .4), m: W1, id: 0 }, { f: sd.or(sd.box(0, 40, 97, 3, 43, 104), sd.box(0, 88, 97, 3, 91, 104)), m: W1, id: 1 },
    ...jar(38, m.woodP, 9).map((p, i) => ({ ...p, id: 2 + i })), ...jar(51, M(['#B98C4C', '#CFA35E', '#E3BC78', '#F0D298', '#FBE8BE'], '#8A5F35', '#FFF7DC'), 11).map((p, i) => ({ ...p, id: 4 + i })), ...jar(64, m.terra, 7, 4.2).map((p, i) => ({ ...p, id: 6 + i })),
  ]);
  put('rail', [0, 50, 78, 8, 112, 94], [
    { f: sd.cap(3, 52, 90, 3, 110, 90, 1), m: m.gold, id: 0 },
    { f: sd.cap(4, 58, 88, 4, 58, 76, .9), m: m.wood, id: 1 }, { f: sd.ell(4, 58, 73, 1.4, 3.2, 3.8), m: m.wood, id: 2 },
    { f: sd.cap(4, 67, 88, 4, 67, 77, .9), m: m.steel, id: 3 }, { f: sd.ell(4, 67, 74.5, 1.6, 3.6, 3), m: m.steel, id: 4 }]);

  // ===== 书桌区 =====
  put('glasswall', [108, 0, 0, 120, 70, 72], [
    { f: sd.box(111, 3, 5, 113, 60, 56), m: M(['#B9D8C4', '#C6E3CF', '#D5EEDB', '#E3F6E6', '#F2FCF2'], '#7FA892', '#FFFFFF', { tex: (x, y, z, n) => { if (n[0] < .5) return 0; const k = (y * .5 + z + 60) % 21; return k < 7 ? C('#EEF9EC') : k < 9 ? C('#E2F3E2') : 0; } }), id: 1 },
    { f: sd.box(109.5, 3, 56, 114.5, 62, 60.5, .4), m: W1, id: 2 }, { f: sd.box(109.5, 3, 0, 114.5, 62, 5, .4), m: W1, id: 3 }, { f: sd.cyl(112, 63, 0, 68, 4.4, 1), m: W1, id: 4 }], { foot: [109, 2, 116, 67] });
  const deskTop = M(['#D9AE74', '#E6C188', '#F1D49F', '#F9E4B8', '#FDEEC9'], '#8F6240', '#FFF9E3');
  put('desk', [118, 2, 0, 218, 50, 52], [
    { f: sd.box(119, 3, 46, 215, 47, 50, .7), m: deskTop, id: 1, tex: (x, y, z, n, c) => n[2] > .5 && rnd(Math.floor(x / 11), Math.floor(y), 4) < .07 ? C('#F2D8A2') : 0 },
    { f: sd.box(122, 5, 0, 145, 44, 46), m: W1, id: 2, tex: (x, y, z, n) => n[1] > .5 && (Math.abs(z - 24) < .7) ? C('#A9764A') : 0 },
    { f: sd.or(sd.ball(133.5, 45, 35, 1.6), sd.ball(133.5, 45, 13, 1.6)), m: m.gold, id: 6 },
    { f: sd.box(145, 5, 33, 190, 43.5, 46), m: W1, id: 3, tex: (x, y, z, n) => n[1] > .5 && Math.abs(x - 168) < .6 ? C('#A9764A') : 0 },
    { f: sd.box(145, 5, 0, 190, 8, 33), m: M(['#8E6540', '#9C7048', '#A97C52', '#B4875C'], '#6F4B30'), id: 4 },
    { f: sd.box(190, 5, 0, 212, 44, 46), m: W1, id: 5, tex: (x, y, z, n) => n[1] > .5 && (Math.abs(z - 16) < .7 || Math.abs(z - 31) < .7) ? C('#A9764A') : 0 },
    { f: sd.or(sd.ball(201, 45, 38, 1.5), sd.ball(201, 45, 23, 1.5), sd.ball(201, 45, 8, 1.5)), m: m.gold, id: 7 }], { foot: [118, 2, 216, 48] });
  put('sidetable', [216, 2, 0, 250, 38, 44], [{ f: sd.box(217, 3, 38, 248, 34, 41.5, .6), m: deskTop, id: 1 }, { f: sd.or(sd.box(219, 5, 0, 223, 9, 38), sd.box(219, 28, 0, 223, 32, 38), sd.box(242, 28, 0, 246, 32, 38), sd.box(242, 5, 0, 246, 9, 38)), m: W1, id: 2 }, { f: sd.box(220, 6, 11, 245, 31, 13.5), m: W1, id: 3 }, { f: sd.box(222, 27, 31, 243, 31, 38), m: W1, id: 4 }], { foot: [216, 2, 249, 35] });
  // 椅子：靠背在后，坐垫八角形，小冻坐上去正对镜头
  const cx = 163, cy = 68, oct = (r, z0, z1) => (x, y, z) => { const a = Math.abs(x - cx), b = Math.abs(y - cy); return Math.max(a - r, b - r, (a + b) * .7071 - r * 1.12, z - z1, z0 - z); };
  const dg = (k, d) => [cx - k / 2 + d, cy + k / 2 + d]; const [lxx, lyy] = dg(17, -11), [rx, ry] = dg(-17, -11);
  put('chair', [140, 45, 0, 186, 92, 66], [
    { f: sd.or(sd.cap(lxx, lyy, 2, lxx, lyy, 54, 2.1), sd.cap(rx, ry, 2, rx, ry, 54, 2.1)), m: W1, id: 1 },
    { f: sd.or(sd.cap((lxx * 2 + rx) / 3, (lyy * 2 + ry) / 3, 26, (lxx * 2 + rx) / 3, (lyy * 2 + ry) / 3, 54, 1.2), sd.cap((lxx + 2 * rx) / 3, (lyy + 2 * ry) / 3, 26, (lxx + 2 * rx) / 3, (lyy + 2 * ry) / 3, 54, 1.2)), m: W1, id: 2 },
    { f: sd.or(sd.cap(lxx - 1.6, lyy + 1.6, 55, rx + 1.6, ry - 1.6, 55, 3), sd.cap(lxx - 1.6, lyy + 1.6, 51.5, rx + 1.6, ry - 1.6, 51.5, 3)), m: W1, id: 3 },
    { f: sd.or(sd.cap(cx + 12, cy + 10, 1, cx + 12, cy + 10, 24, 2.2), sd.cap(...dg(24, 1), 1, ...dg(24, 1), 24, 2.1), sd.cap(...dg(-24, 1), 1, ...dg(-24, 1), 24, 2.1)), m: W1, id: 4 },
    { f: oct(16.5, 22, 26), m: W1, id: 5 }, { f: oct(14.6, 26, 29.5), m: m.mint, id: 6, tex: (x, y, z, n) => { const a = Math.abs(x - cx), b = Math.abs(y - cy), k = Math.max(a, b, (a + b) * .7071 / 1.12); return n[2] > .5 && k > 10.4 && k < 11.6 ? C('#A5D6B5') : n[2] > .5 && k <= 10.4 ? C('#B5DFC0') : 0; } }], { foot: [cx - 16, cy - 16, cx + 14, cy + 12] });

  // ===== 小床 =====
  const bx = 256, by = 42, bm = M(['#79AEA0', '#8FC2B0', '#A9D6C0', '#C2E8D0', '#DCF6E2'], '#4C7E78', '#F2FFF6');
  const wallF = sd.sub(sd.cyl(bx, by, 0, 25, 37.5, 5), sd.cyl(bx, by, 6, 40, 29.5, 0));
  const bed = [
    { f: wallF, m: bm, id: 1, tex: (x, y, z, n, c) => { const r = Math.hypot(x - bx, y - by), a = Math.atan2(y - by, x - bx); if (r > 36 && Math.abs(z - 17) < .55 && Math.sin(a * 26) > 0) return C('#E9FBEF'); if (n[2] > .8 && Math.abs((a * 7) % 1) < .09) return C('#8FC2B0'); return 0; } },
    { f: sd.cyl(bx, by, 3, 11, 30, 2), m: M(['#E8D79C', '#F1E3AE', '#F8EEC2', '#FDF7D6'], '#B59A5C', '', { soft: 1 }), id: 2, tex: (x, y, z, n) => { if (n[2] < .5) return 0; const u = Math.floor(x / 6) & 1, v = Math.floor(y / 6) & 1; return u && v ? C('#F3D27C') : u || v ? C('#FAE8AE') : C('#FFFBE8'); } },
    { f: sd.box(0, 0, 0, .1, .1, .1), m: bm, id: 3 }];
  const tag = s => { const p = proj(bx + 27, by + 27, 12); const t = ascii(['.LLLLLLLL.', 'LWWWWWWWWL', 'LWRRWWRRWL', 'LWRRRRRRWL', 'LWWRRRRWWL', 'LWWWRRWWWL', '.LLLLLLLL.'], { L: '#8A6A4A', W: '#FFF7E0', R: '#E08A6A' }); s.blit(t, p[0] - 5 | 0, p[1] - 4 | 0); };
  put('bed', [214, 0, 0, 298, 84, 27], bed, { foot: [218, 4, 294, 80], post: tag });
  put('bed_front', [214, 0, 0, 298, 84, 27], bed, { foot: [bx, by, 294, 80], only: (id, x, y) => id === 1 && (x - bx) + (y - by) > 8, post: tag });
  const pil = (dz, tilt) => [{ f: sd.rotZ((x, y, z) => { const u = (x - 268) / 12, v = (y - 20) / 18, k = 1 - .3 * (u * u) - .3 * (v * v); return sd.box(256, 2, 23 + dz, 280, 38, 23 + dz + 13 * k, 4)(x, y, z - tilt * (y - 20)); }, 268, 20, .35), m: m.cloth, tex: (x, y, z, n) => { const d = Math.abs(x - 266) + Math.abs(y - 22); return d < 2 ? C('#EBC26A') : 0; } }];
  put('pillow', [250, -2, 18, 288, 44, 40], pil(-1, 0), { foot: [250, 2, 286, 40] });
  put('pillow_up', [250, -2, 18, 288, 44, 58], pil(13, .12), { foot: [250, 2, 286, 40] });
  return OBJ;
}
