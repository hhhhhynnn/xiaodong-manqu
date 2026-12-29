// 浴室、墙饰、书桌摆件、露台
import { Surf, hex, mix, mul, rnd, clamp, sd, M, render, bbOf, floorQuad, wallL, wallR, proj, W, H, pack, ascii } from './core.mjs';
import { MAT, L } from './room.mjs';
import { put, putFlat, OBJ } from './furn.mjs';
const C = hex, m = MAT;
export const INFO = {}; // 运行时需要的坐标

const wire = (s, a, b, sag, col, n = 40) => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + sag * 4 * t * (1 - t); pts.push([x, y]); } for (let i = 0; i < n; i++) s.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], col); return t => { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + sag * 4 * t * (1 - t); return [Math.round(x), Math.round(y)]; }; };
const BULB = ascii(['.gg.', '.LL.', 'LwwL', 'LwyL', 'LyyL', '.LL.'], { g: '#8A6A4A', L: '#C9A56A', w: '#FFFDF0', y: '#FBE7B0' });

export function furniture2() {
  const W1 = m.wood, WP = m.woodP;
  // ===== 浴缸 =====
  const rise = x => { const t = clamp((44 - x) / 26, 0, 1); return t * t * (3 - 2 * t) * 7; };
  const warp = f => (x, y, z) => f(x, y, z - rise(x) * clamp(z / 30, 0, 1));
  const X0 = 20, X1 = 106, cy = 240;
  const inner = warp(sd.stad(X0 + 4, X1 - 4, cy, 13, 60, 10, 17.5)), outer = warp(sd.stad(X0 + 2, X1 - 2, cy, 6, 37, 14, 20));
  const tubM = M(['#B4CFD0', '#CDE2E0', '#E2F0EC', '#F2FAF6', '#FFFFFF'], '#5A7E88', '#FFFFFF');
  const rim = warp((x, y, z) => { const xx = clamp(x, X0 + 21, X1 - 21), r = Math.hypot(x - xx, y - cy); return Math.hypot(r - 19.6, z - 37) - 2.7; });
  const tub = [{ f: sd.sub(outer, inner), m: tubM, id: 1, tex: (x, y, z, n, c) => inner(x, y, z) < .4 ? (n[2] > .6 ? C('#D6E7E6') : n[0] + n[1] > 0 ? C('#BCD3D5') : C('#CFE1E1')) : (Math.abs(x - 82) < 4 && n[1] > .5 ? C('#E6F2EF') : 0) },
    { f: rim, m: m.white, id: 2 },
    { f: sd.or(sd.ball(38, 251, 3.4, 3.4), sd.ball(86, 251, 3.4, 3.4), sd.ball(97, 240, 3.4, 3.4)), m: m.gold, id: 3 }];
  const bb = [14, 214, 0, 112, 266, 50];
  const pipe = sd.or(sd.cap(17, 240, 0, 17, 240, 94, 1.6), sd.cap(17, 240, 94, 20, 240, 101, 1.6), sd.cap(20, 240, 101, 27, 240, 103, 1.6), sd.cap(27, 240, 103, 33, 240, 99, 1.6), sd.cap(33, 240, 99, 34, 240, 94, 1.6));
  put('shower', [10, 230, 0, 46, 252, 108], [{ f: pipe, m: m.steel, id: 1 }, { f: sd.cone(34, 240, 88, 94, 7.5, 3.2), m: m.steel, id: 2 }, { f: sd.cyl(34, 240, 86, 88, 7.6), m: m.steelB, id: 3 }], { foot: [12, 236, 18, 244] });
  put('tub', bb, tub, { foot: [18, 218, 108, 262] });
  const water = (z, bub) => [...tub, { f: sd.and((x, y, zz) => { const xx = clamp(x, X0 + 21, X1 - 21); return Math.hypot(x - xx, y - cy) - 17; }, (x, y, zz) => Math.max(zz - z, z - 4 - zz)), m: M(['#7CC4DC', '#93D3E6', '#ACE0EE', '#C8EEF6'], '#6BB0CB'), id: 9, tex: (x, y, zz, n, c) => { const k = Math.sin(x * .5 + Math.sin(y * .4) * 2) + Math.sin(y * .7 + x * .13); return k > 1.3 ? C('#E6FAFD') : k < -1.35 ? C('#98D6E8') : C('#B3E3EF'); } }];
  put('tub_water', bb, water(33), { only: id => id === 9, foot: [18, 218, 108, 262] });
  put('tub_front', bb, tub, { only: (id, x, y, z) => (id === 2 && y - cy > -2 + (x < X0 + 21 ? 6 : 0) && y > cy) || (id === 1 && y > cy + 13.5) || (id === 1 && x > X1 - 10 && y > cy - 4 && inner(x, y, z) > .4) || (id === 2 && x > X1 - 21 && y > cy - 14), foot: [18, 240, 108, 262] });
  OBJ.duck = { s: ascii(['...YYYY.....', '..YyyyyY....', '..YykyyY....', '.OOyyyyY....', '.OOOyyyY..Y.', '...YyyYYYYyY', '..YyyyyyyyyY', '..YyyhhyyyyY', '..YyyyhhhyDY', '...YDyyyDDY.', '....YYYYYY..'], { Y: '#B07A2A', y: '#FBD35E', h: '#FFE99A', D: '#EDB23F', O: '#E8823C', k: '#4A3424' }), x: 0, y: 0 };
  // 毛巾杆（毛巾本体单独一张，可以拿走）
  put('towelrail', [0, 256, 70, 6, 292, 92], [{ f: sd.cap(3.5, 260, 88, 3.5, 289, 88, 1.2), m: W1, id: 1 }, { f: sd.or(sd.cap(0, 261, 88, 3.5, 261, 88, 1.3), sd.cap(0, 288, 88, 3.5, 288, 88, 1.3)), m: W1, id: 2 }]);
  putFlat('towel', s => wallL(s, 263, 274, 58, 90, (y, z) => y < 264 || y > 273 || z < 59 ? C('#A85E48') : z > 86 ? C('#F6C3A6') : (z > 64 && z < 66) || (z > 68 && z < 69) ? C('#FFF1DE') : y < 266.5 ? C('#F2AE90') : C('#E99678'), 5), [0, 260, 6, 275]);
  putFlat('towel2', s => wallL(s, 276, 286, 54, 90, (y, z) => y < 277 || y > 285 || z < 55 ? C('#7FA08E') : z > 86 ? C('#FFFFFF') : z > 60 && z < 62 ? C('#BFDCC8') : y < 279 ? C('#FFFDF2') : C('#F1F0DE'), 5), [0, 275, 6, 290]);
  // 洗漱搁板
  const bot = (y, h, r, mat, capm) => [{ f: sd.cyl(7, y, 77, 77 + h, r, 1), m: mat }, { f: sd.cyl(7, y, 77 + h, 80 + h, r * .55, .5), m: capm }];
  put('bathshelf', [0, 204, 70, 15, 250, 104], [{ f: sd.box(0, 206, 74, 13, 248, 77, .4), m: W1, id: 0 },
    ...bot(238, 9, 4.6, m.cream, W1).map((p, i) => ({ ...p, id: 1 + i })), ...bot(226, 11, 4.4, m.terra, m.gold).map((p, i) => ({ ...p, id: 3 + i })), ...bot(214, 13, 4.2, M(['#7FB7B8', '#95C9C6', '#AEDAD4', '#C8EAE2', '#E4F8F2'], '#4F7F86', '#FFFFFF'), W1).map((p, i) => ({ ...p, id: 5 + i })), { f: sd.cap(7, 214, 94, 11, 214, 94, 1.2), m: W1, id: 8 }]);

  // ===== 右墙：钟、昼夜滑杆、窗、日历、画框 =====
  const disc = (s, cx, cz, r, fn, y = 0) => wallR(s, cx - r - 1, cx + r + 1, cz - r - 1, cz + r + 1, (x, z) => { const d = Math.hypot(x - cx, z - cz); return d <= r ? fn(d, x - cx, z - cz) : 0; }, y);
  INFO.clock = { x: 44, z: 116 };
  putFlat('clock', s => {
    disc(s, 43, 115, 15.5, () => C('#7C5234'), 2); disc(s, 44, 116, 15.6, d => d > 14.6 ? C('#8A5A3A') : d > 11.6 ? C('#D9A768') : d > 10.8 ? C('#8A5A3A') : C('#FFFAEC'), 2.5);
    disc(s, 44, 116, 15.6, (d, x, z) => d < 14.4 && d > 12 && (z - x * .6) > 6 ? C('#F6D9A2') : 0, 2.5);
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, p = proj(44 + Math.sin(a) * 9, 2.5, 116 + Math.cos(a) * 9); s.over(p[0] | 0, p[1] | 0, C(k % 3 ? '#C9A978' : '#8A5A3A')); if (k % 3 === 0) { s.over((p[0] | 0) + 1, p[1] | 0, C('#8A5A3A')); } }
  }, [30, 0, 58, 3]);
  INFO.slider = { x: 88, z0: 92, z1: 126 };
  putFlat('slider', s => {
    wallR(s, 71, 97, 84, 135, (x, z) => { const e = x < 72.5 || x > 95.5 || z < 85.2 || z > 133.8; return e ? C('#8A5A3A') : x < 74 || z > 132.4 ? C('#FFF3D2') : x > 94 || z < 86.5 ? C('#D9B47E') : C('#F9ECCB'); }, 2);
    wallR(s, 86.6, 89.4, 90, 128, (x, z) => x < 87.3 ? C('#7C5234') : C('#A8764A'), 2.2);
    const ic = (x, z, rows, pal) => { const t = ascii(rows, pal), p = proj(x, 2, z); s.blit(t, (p[0] | 0) - (t.w >> 1), (p[1] | 0) - (t.h >> 1)); };
    ic(79, 125, ['o..o..o', '.o.o.o.', '..ooo..', 'ooyyyoo', '.oyyyo.', '..ooo..'], { o: '#EDA544', y: '#FFD56A' });
    ic(79, 109, ['..rrr..', '.roooR.', 'rooooRr', 'bbbbbbb', '.b.b.b.'], { r: '#E58A5C', o: '#F7B27A', R: '#D56E4A', b: '#C98F68' });
    ic(79, 94, ['..bbb..', '.bb....', 'bb...b.', 'bb.....', 'bbb..b.', '.bbbbb.', '..bbb..'], { b: '#6E7FB8' });
  }, [71, 0, 97, 3]);
  OBJ.sliderknob = { s: ascii(['.LLLLL.', 'LhhhhmL', 'LhmmmdL', 'LmmmddL', '.LLLLL.'], { L: '#8A5A3A', h: '#FFF3D2', m: '#F0C987', d: '#D9A768' }), x: 0, y: 0 };
  // 窗景：白天的山坡、傍晚、夜里的小镇
  const WX0 = 128, WX1 = 206, WZ0 = 62, WZ1 = 132;
  const view = mode => s => wallR(s, WX0, WX1, WZ0, WZ1, (x, z, i, j) => {
    const u = (x - WX0) / (WX1 - WX0), v = (z - WZ0) / (WZ1 - WZ0); const sky = { day: ['#DDF1F2', '#A9D9EC'], dusk: ['#FFDDAE', '#E9A08C'], night: ['#51588F', '#2E3565'] }[mode].map(c => C(c));
    let c = mix(sky[0], sky[1], Math.round(clamp((v - .25) / .75, 0, 1) * 6) / 6);
    const cloud = (cx, cz, r) => { const a = Math.hypot((x - cx) / 2.1, z - cz), b = Math.hypot((x - cx - r) / 1.8, z - cz + 1); return (a < r || b < r * .8) && z > cz - r * .55; };
    if (mode === 'night') { if (rnd(Math.floor(x), Math.floor(z), 91) > .985 && v > .4) c = C('#F4EDC4'); const mx = Math.hypot(x - 184, z - 118), mn = Math.hypot(x - 187, z - 120); if (mx < 6.5 && mn > 5.6) c = C('#FFF0B8'); }
    else if (cloud(150, 116, 4.5) || cloud(186, 108, 4)) c = mode === 'day' ? C('#FFFFFF') : C('#FFE9CF');
    const h1 = 80 + Math.sin(x * .07 + 1) * 7 + Math.sin(x * .19) * 2, h2 = 72 + Math.sin(x * .09 + 3.4) * 6, h3 = 67 + Math.sin(x * .13 + .5) * 4;
    const g = { day: ['#A6D3C0', '#8DC88F', '#6FB56C', '#FBE27A'], dusk: ['#C79A8C', '#A58A6E', '#7F7A58', '#FFD27A'], night: ['#3B4678', '#2F3A66', '#262F55', '#FFD977'] }[mode].map(c => C(c));
    if (z < h1) c = mode === 'night' && rnd(Math.floor(x / 2), Math.floor(z / 2), 7) > .9 && z > h2 ? g[3] : g[0]; if (z < h2) { c = g[1]; if (rnd(Math.floor(x / 1.5), Math.floor(z / 1.5), 3) > (mode === 'night' ? .93 : .86)) c = g[3]; else if (rnd(Math.floor(x / 3), Math.floor(z / 2), 4) > .7) c = mix(g[1], g[2], .5); } if (z < h3) { c = g[2]; if (rnd(Math.floor(x / 1.5), Math.floor(z / 1.5), 5) > .84) c = g[3]; }
    return c;
  });
  for (const k of ['day', 'dusk', 'night']) putFlat('view_' + k, view(k), [WX0, 0, WX1, 1]);
  putFlat('windowframe', s => {
    const F = (x0, x1, z0, z1, a, b, d, y = 1.5) => wallR(s, x0, x1, z0, z1, (x, z) => x < x0 + 1 || x > x1 - 1 || z < z0 + 1 || z > z1 - 1 ? C('#8A5A3A') : z > z1 - 2.2 || x < x0 + 2 ? C(a) : x > x1 - 2.2 || z < z0 + 2 ? C(d) : C(b), y);
    F(123, 129, 58, 136, '#FFEFC9', '#EBC68C', '#C99459'); F(204, 210, 58, 136, '#FFEFC9', '#EBC68C', '#C99459'); F(123, 210, 131, 137, '#FFEFC9', '#EBC68C', '#C99459');
    F(165, 169.5, 62, 132, '#FFEFC9', '#EBC68C', '#C99459'); F(128, 205, 97, 101, '#FFEFC9', '#EBC68C', '#C99459');
    wallR(s, 130, 164, 63, 97, (x, z) => { const k = x + z * .8; return k > 196 && k < 204 || k > 208 && k < 211 ? pack(255, 255, 255, 60) : 0; }); wallR(s, 170, 204, 101, 131, (x, z) => { const k = x + z * .8; return k > 270 && k < 279 || k > 284 && k < 287 ? pack(255, 255, 255, 60) : 0; });
  }, [123, 0, 210, 2]);
  put('sill', [118, 0, 52, 216, 12, 64], [{ f: sd.box(120, 0, 56, 213, 8, 60, .5), m: W1, id: 1 }]);
  const cur = M(['#86B69A', '#9CC9A8', '#B5DBBB', '#CCEACD', '#E4F6E1'], '#4F8070', '#F4FFF2');
  const curt = (x0, x1, tie, lean) => [{ f: (x, y, z) => { const t = clamp((z - 62) / 72, 0, 1), k = tie ? Math.abs(t - .45) * 1.25 + .34 : 1, w = (x1 - x0) * Math.min(1, k), a = lean < 0 ? x0 : x1 - w, b = a + w; const wav = Math.sin((x - x0) * (tie ? 1.5 / Math.max(k, .35) : .82)) * 1.1; return Math.max(a - x, x - b, 60 - z, z - 137, Math.abs(y - 4.6 - wav) - 1.8) * .62; }, m: { ...cur, crease: 99 }, id: 1, tex: (x, y, z, n, c, i) => { const X = i + .5 - 330 + 4.6, t = clamp((z - 62) / 72, 0, 1), kk = tie ? Math.min(1, Math.abs(t - .45) * 1.25 + .34) : 1, ax = lean < 0 ? x0 : x1; const k = Math.sin((X - ax) / kk * .95 + .6); return z < 63.5 ? C('#F4FFF2') : k > .55 ? C('#D9F0D6') : k < -.6 ? C('#96C5A4') : C('#B9DEBE'); } }];
  const rod = [{ f: sd.cap(118, 5, 139, 216, 5, 139, 1.5), m: W1, id: 5 }, { f: sd.or(sd.ball(118, 5, 139, 2.8), sd.ball(216, 5, 139, 2.8)), m: W1, id: 6 }];
  const daisy = (s, x, z) => { const p = proj(x, 7, z), t = ascii(['.ww.', 'wyyw', 'wyyw', '.ww.'], { w: '#FFFDF0', y: '#EDB84A' }); s.blit(t, (p[0] | 0) - 2, (p[1] | 0) - 2); };
  put('curtain_open', [114, 0, 56, 220, 10, 144], [...rod, ...curt(118, 144, 1, -1), ...curt(190, 216, 1, 1).map(p => ({ ...p, id: 2 }))], { post: s => { daisy(s, 123, 94); daisy(s, 211, 94); } });
  put('curtain_closed', [114, 0, 56, 220, 10, 144], [...rod, ...curt(118, 167, 0, -1), ...curt(167, 216, 0, 1).map(p => ({ ...p, id: 2 }))]);
  // 日历（数字运行时写）和画框
  INFO.calendar = { x: 240, z: 98 }; INFO.frame = { x0: 266, x1: 288, z0: 82, z1: 112 };
  putFlat('calendar', s => {
    wallR(s, 226, 254, 80, 119, (x, z) => { const e = x < 227.2 || x > 252.8 || z < 81 || z > 118; if (z < 80.8 || x > 253.4) return C('#C9A36C'); if (e) return C('#8A5A3A'); if (z > 108) return z > 116.5 ? C('#F5A88A') : C('#DE7258'); return z > 106.8 ? C('#B4553F') : x < 228.8 ? C('#FFFFFF') : C('#FFFAEA'); }, 2);
    for (let k = 0; k < 4; k++) { const p = proj(231 + k * 6, 3, 119); s.over(p[0] | 0, (p[1] | 0) - 2, C('#7C5234')); s.over(p[0] | 0, (p[1] | 0) - 1, C('#7C5234')); s.over(p[0] | 0, p[1] | 0, C('#5A3A26')); s.over(p[0] | 0, (p[1] | 0) + 1, C('#5A3A26')); }
  }, [226, 0, 254, 3]);
  putFlat('frame', s => wallR(s, 262, 292, 78, 116, (x, z) => { const a = Math.min(x - 262, 292 - x, z - 78, 116 - z); return a < 1 ? C('#8A5A3A') : a < 3 ? (x - 262 < 3 || 116 - z < 3 ? C('#FFEFC9') : C('#C99459')) : a < 4 ? C('#8A5A3A') : C('#FFFAEA'); }, 2), [262, 0, 292, 3]);

  // ===== 书桌摆件 =====
  const T = [142, 25];
  put('timer', [126, 8, 48, 160, 44, 86], [
    { f: sd.cyl(T[0], T[1], 50, 52.4, 11, .6), m: W1, id: 1 }, { f: (x, y, z) => { const a = Math.atan2(y - T[1], x - T[0]); return (Math.hypot((x - T[0]) / (12 + Math.cos(a * 6) * .5), (y - T[1]) / (12 + Math.cos(a * 6) * .5), (z - 61.5) / 10) - 1) * 9; }, m: m.red, id: 2 }], { foot: [130, 13, 154, 37], post: s => {
      const p = proj(T[0], T[1], 61), cx = p[0] | 0, cy = (p[1] | 0) + 2; for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const d = Math.hypot(i, j); if (d < 8.6) s.over(cx + i, cy + j, d > 7.4 ? C('#8A3A2C') : d > 6.4 ? C('#F2DDB8') : C('#FFFAEC')); }
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; s.over(Math.round(cx + Math.sin(a) * 5.4), Math.round(cy - Math.cos(a) * 5.4), C(k % 3 ? '#D9B98A' : '#7C4A30')); } INFO.timerDial = { x: cx, y: cy };
      s.blit(ascii(['......G.......', '..G...Gg..GG..', '.GggG.Gg.GggG.', '..GgggggggGG..', '...GGgggGG....', '..GggG.GggG...', '.GgG.....GgG..', '..G.......G...'], { G: '#3F7F52', g: '#7CC06A' }), cx - 7, cy - 19); s.over(cx - 8, cy - 6, C('#FFD9C4')); s.over(cx - 9, cy - 5, C('#FFD9C4')); s.over(cx - 9, cy - 4, C('#FFD9C4')); } });
  const bk = (x, w, h, d, mat) => ({ f: sd.box(x, 10, 50, x + w, 10 + d, 50 + h, .4), m: mat, tex: (X, y, z, n, c) => n[2] > .7 ? (X > x + 1 && X < x + w - 1 ? C('#FFF6DC') : 0) : n[1] > .5 && (Math.abs(z - 56) < .8 || Math.abs(z - (46 + h)) < .8) ? mix(c, C('#FFF2C8'), .7) : 0 });
  put('books', [158, 6, 48, 184, 30, 76], [bk(160, 4.6, 19, 15, m.leaf), bk(165, 6, 22, 16, m.red), bk(171.4, 4, 18, 14, m.gold), bk(175.8, 6, 21, 16, m.steelB)].map((p, i) => ({ ...p, id: i })));
  put('pencup', [174, 26, 48, 192, 44, 78], [{ f: sd.or(sd.cap(181, 34, 54, 179, 33, 72, .9)), m: m.orange, id: 1 }, { f: sd.cap(183, 34, 54, 186, 32, 73, .9), m: m.leaf, id: 2 }, { f: sd.cap(182, 36, 54, 183, 37, 70, .9), m: m.red, id: 3 }, { f: sd.sub(sd.cyl(182, 35, 50, 61, 5, .8), sd.cyl(182, 35, 53, 66, 3.8)), m: m.cream, id: 4, tex: (x, y, z, n) => Math.abs(z - 55) < .6 && n[2] < .5 ? C('#8FC2B0') : 0 }]);
  const lamp = lit => { const sh = lit ? M(['#F2B646', '#F8CB62', '#FDDD84', '#FFEDA8', '#FFF9D8'], '#9A6528', '#FFFDEB') : m.gold; return [{ f: sd.cyl(202, 22, 50, 52.4, 7, 1), m: m.gold, id: 1 }, { f: sd.cap(202, 22, 52, 202, 22, 72, 1.3), m: m.gold, id: 2 }, { f: sd.cone(202, 22, 70, 73, 11.6, 11.2), m: m.cream, id: 4 }, { f: sd.cone(202, 22, 73, 88, 11.2, 6.4), m: sh, id: 3 }, { f: sd.cap(209, 24, 68, 209, 24, 64, .7), m: m.gold, id: 5 }]; };
  put('lamp', [188, 8, 48, 216, 36, 92], lamp(0)); put('lamp_on', [188, 8, 48, 216, 36, 92], lamp(1)); INFO.lamp = proj(202, 22, 72);
  const rx = 232, ry = 19;
  put('radio', [214, 4, 38, 250, 36, 74], [
    { f: sd.box(rx - 13, ry - 7, 41.5, rx + 13, ry + 8, 60, 2.4), m: m.orange, id: 1, tex: (x, y, z, n, c) => { if (n[1] < .6) return 0; if (Math.abs(x - rx) > 11 || z < 43.6 || z > 57.6) return 0; if (x < rx + 3) { const e = x < rx - 10 || x > rx + 2 || z < 45 || z > 56; return e ? C('#F6D9A2') : Math.floor(z) % 3 === 0 ? C('#C9A06A') : C('#5B4030'); } const d = Math.hypot(x - rx - 7.4, z - 48.4); return d < 2.8 ? (d > 1.9 ? C('#7A4326') : C('#F6D9A2')) : z > 53 && z < 56.4 && x > rx + 4.4 && x < rx + 10.4 ? C('#FFE9A8') : 0; } },
    { f: sd.cap(rx - 8, ry, 63, rx + 8, ry, 63, 1.1), m: m.gold, id: 2 }, { f: sd.or(sd.cap(rx - 8, ry, 60, rx - 8, ry, 63, 1.1), sd.cap(rx + 8, ry, 60, rx + 8, ry, 63, 1.1)), m: m.gold, id: 3 }], { foot: [218, 10, 246, 28] });

  // ===== 露台围栏 =====
  const post = (x, y, h, id, r = 3.7) => ({ f: sd.cyl(x, y, 0, h, r, .9), m: W1, id });
  const rails = (x0, y0, x1, y1, h, id) => { const along = Math.abs(x1 - x0) > Math.abs(y1 - y0), n = Math.round((along ? x1 - x0 : y1 - y0) / 7), P = []; const bars = []; for (let k = 1; k < n; k++) { const t = k / n; bars.push(sd.box(x0 + (x1 - x0) * t - 1.3, y0 + (y1 - y0) * t - 1.3, 3, x0 + (x1 - x0) * t + 1.3, y0 + (y1 - y0) * t + 1.3, h - 3)); } P.push({ f: sd.or(...bars), m: { ...m.cream, line: C('#A98A66') }, id: id }); const g = z => along ? sd.box(x0, y0 - 1.8, z, x1, y0 + 1.8, z + 3, .4) : sd.box(x0 - 1.8, y0, z, x0 + 1.8, y1, z + 3, .4); P.push({ f: sd.or(g(h - 3), g(2.5)), m: W1, id: id + 1 }); return P; };
  const dx = L.deckX, dy = L.deckY, S = L.S;
  put('fence_a', [dx - 6, dy - 6, 0, dx + 26, dy + 6, 44], [post(dx, dy, 40, 0), post(dx + 20, dy, 34, 1), ...rails(dx, dy, dx + 20, dy, 27, 2)], { foot: [dx - 4, dy - 4, dx + 24, dy + 4] });
  put('fence_b', [dx - 6, dy, 0, dx + 6, dy + 28, 44], [post(dx, dy + 22, 34, 1), ...rails(dx, dy, dx, dy + 22, 27, 2)], { foot: [dx - 4, dy + 4, dx + 4, dy + 26] });
  put('fence_c', [dx + 74, dy - 6, 0, S + 4, dy + 6, 72], [post(dx + 80, dy, 34, 0), post(S - 6, dy, 67, 1), ...rails(dx + 80, dy, S - 6, dy, 27, 2)], { foot: [dx + 76, dy - 4, S - 2, dy + 4] });
  put('fence_d', [dx - 6, dy + 60, 0, dx + 6, S + 4, 44], [post(dx, dy + 66, 34, 0), ...rails(dx, dy + 66, dx, S - 6, 27, 2)], { foot: [dx - 4, dy + 62, dx + 4, S - 10] });
  put('fence_e', [dx - 6, S - 12, 0, S, S + 2, 60], [post(dx, S - 6, 36, 0), post(dx + 84, S - 6, 28, 5, 3), ...rails(dx, S - 6, S - 6, S - 6, 21, 2)], { foot: [dx - 4, S - 10, S - 4, S - 2] });
  put('fence_f', [S - 12, dy, 0, S + 2, S + 2, 66], [post(S - 6, S - 6, 59, 0), post(S - 6, dy + 74, 28, 5, 3), ...rails(S - 6, dy, S - 6, S - 6, 21, 2)], { foot: [S - 10, dy + 4, S - 2, S - 2] });
  // 露台灯串 + 风铃线（从高柱到前角）
  const A = proj(S - 6, dy, 64), B = proj(S - 6, S - 6, 56), Bs = [];
  { const s = new Surf(W, H), f = wire(s, A, B, 7, C('#8A6A4A'), 60); for (const t of [.09, .34, .48, .62, .76, .9]) { const p = f(t); s.blit(BULB, p[0] - 2, p[1]); Bs.push([p[0], p[1] + 3]); } INFO.chime = f(.2); const t = s.trim(); OBJ.string_deck = { s: t.s, x: t.x, y: t.y, foot: [S - 6, dy, S, S] }; }
  // 墙上灯串
  { const s = new Surf(W, H), pts = [[186, 128], [140, 132], [92, 134], [46, 134], [8, 138]]; for (let k = 0; k < 4; k++) { const a = proj(2, pts[k][0], pts[k][1]), b = proj(2, pts[k + 1][0], pts[k + 1][1]), f = wire(s, a, b, 7, C('#A08458'), 24); for (const t of [.12, .38, .64, .88]) { const p = f(t); s.blit(BULB, p[0] - 2, p[1]); Bs.push([p[0], p[1] + 3, 1]); } } const t = s.trim(); OBJ.string_wall = { s: t.s, x: t.x, y: t.y, foot: [0, 8, 3, 186] }; }
  INFO.bulbs = Bs;
  OBJ.chime = { s: ascii(['......g......', '......g......', '....BBBBB....', '...BhhbbbB...', '..BhhbbbbbB..', '..BhbbbbbdB..', '.BBbbbbbbdBB.', '.BddddddddDB.', '..BBBBBBBBB..', '.....g.......', '.....g.......', '.....g.......', '...LLLLL.....', '...LwwrL.....', '...LwwwL.....', '...LrwwL.....', '...LwwwL.....', '...LLLLL.....'], { g: '#8A6A4A', B: '#4C7E92', h: '#EFFBFD', b: '#A9D9E4', d: '#7FB9CB', D: '#5E9BB2', L: '#A5744A', w: '#FFF6DC', r: '#E8876A' }), x: 0, y: 0 };

  // ===== 植物、画本 =====
  const leafM = m.leaf, lv = (cx, cy, a, l, h) => { const ex = cx + Math.cos(a) * l, ey = cy + Math.sin(a) * l; return sd.or(sd.cap(cx, cy, 14, cx + Math.cos(a) * l * .5, cy + Math.sin(a) * l * .5, 14 + h * .8, 1.8), sd.cap(cx + Math.cos(a) * l * .5, cy + Math.sin(a) * l * .5, 14 + h * .8, ex, ey, 14 + h, 1.3)); };
  const PX = 146, PY = 276;
  put('plant', [PX - 22, PY - 22, 0, PX + 22, PY + 22, 44], [{ f: sd.cone(PX, PY, 0, 11, 6, 8), m: m.terra, id: 0 }, { f: sd.cyl(PX, PY, 10, 13.5, 8.6, .6), m: m.terra, id: 1 }, ...[0, .9, 1.7, 2.5, 3.4, 4.2, 5.1].map((a, i) => ({ f: lv(PX, PY, a, i % 2 ? 11 : 15, i % 2 ? 20 : 13), m: leafM, id: 2 + i })), { f: sd.cap(PX, PY, 13, PX, PY, 36, 1.8), m: leafM, id: 12 }], { foot: [PX - 9, PY - 9, PX + 9, PY + 9] });
  const FX = 266, FY = 178, potM = M(['#6FA6A8', '#86BABA', '#A2CFCC', '#BFE3DD', '#DFF5EF'], '#46737C', '#F3FFFB');
  const flower = (st) => [{ f: sd.cone(FX, FY, 0, 12, 6.4, 8.6), m: potM, id: 0 }, { f: sd.cyl(FX, FY, 11, 14.5, 9.2, .6), m: potM, id: 1 }, { f: sd.cyl(FX, FY, 13, 15, 7.4), m: M(['#6B452E', '#7F5438'], '#4A2E20'), id: 2 },
    ...(st === 0 ? [{ f: sd.cap(FX, FY, 14, FX, FY, 19, 1.1), m: leafM, id: 3 }, { f: sd.or(sd.ell(FX + 2.6, FY - 2.6, 20, 3.4, 1.6, 1.4), sd.ell(FX - 2.6, FY + 2.6, 20, 1.6, 3.4, 1.4)), m: leafM, id: 4 }] : [{ f: sd.cap(FX, FY, 14, FX, FY, st > 1 ? 30 : 26, 1.1), m: leafM, id: 3 }, { f: sd.or(sd.cap(FX, FY, 16, FX + 8, FY - 6, 21, 1.8), sd.cap(FX, FY, 16, FX - 7, FY + 7, 22, 1.8), sd.cap(FX, FY, 16, FX + 5, FY + 6, 19, 1.6)), m: leafM, id: 4 }])];
  const FL = ascii(['....www....', '.www.w.www.', '.wwwwwwwww.', '..wwyyyww..', 'wwwyyyyywww', 'wwwyyyoywww', 'wwwyyooywww', '..wwyyyww..', '.wwwwwwwww.', '.www.w.www.', '....www....'], { w: '#FFFDF2', y: '#F2BE4E', o: '#DE9A35' }).outline(C('#C9A987')), BUD = ascii(['..w..', '.wwW.', 'gwwWg', '.ggg.'], { w: '#FFFDF2', W: '#EADFC8', g: '#5E9E60' });
  for (const st of [0, 1, 2]) put('flower' + st, [FX - 18, FY - 18, 0, FX + 18, FY + 18, 46], flower(st), { foot: [FX - 9, FY - 9, FX + 9, FY + 9], post: s => { if (!st) return; const p = proj(FX, FY, st > 1 ? 32 : 27), t = st > 1 ? FL : BUD; s.blit(t, (p[0] | 0) - (t.w >> 1), (p[1] | 0) - (t.h >> 1)); } });
  // 画本：合上（绿色封面小花）/ 打开（白页，画由运行时贴上）
  const book = open => { const w = 34, h = 40, s = new Surf(w, h + 5), c1 = C('#8CC4AC'), c2 = C('#A9D8BF'), ln = C('#4C7E78'), hd = C('#6FA893'); for (let y = 0; y < h; y++) for (let x = 0; x < w - 4; x++) { const X = x + 2, Y = y + 5; if ((x === 0 || x === w - 5) && (y === 0 || y === h - 5 - 1)) continue; if (y > h - 6) continue; const e = x === 0 || y === 0 || x === w - 5 || y === h - 6; s.set(X, Y, e ? ln : open ? (y > h - 9 ? C('#E3D2AE') : x < 2 ? C('#FFFFFF') : C('#FFFCF0')) : x < 3 ? c2 : x > w - 8 ? hd : c1); } for (let y = 6; y < h - 1; y++) { s.set(w - 2, y + 1, ln); } for (let x = 3; x < w - 1; x++) { s.set(x, h, open ? C('#C9A36C') : hd); s.set(x, h + 1, ln); }
    for (let k = 0; k < 5; k++) { const x = 5 + k * 5.6 | 0; for (let y = 2; y < 9; y++) { s.set(x, y, C('#6B4A34')); if (y < 8) s.set(x + 1, y, C('#C9B08A')); } } if (!open) s.blit(ascii(['..www..', '.wwwww.', 'wwyyyww', 'wwyyyww', 'wwyyyww', '.wwwww.', '..www..'], { w: '#FFFDF2', y: '#F2BE4E' }), 13, 19); else { s.line(1, 16, 6, h, C('#7C5234')); s.line(2, 16, 7, h, C('#E8A968')); } return s; };
  const bp = proj(196, 268, 0); INFO.sketch = { x: Math.round(bp[0] - 17), y: Math.round(bp[1] - 38), w: 34, h: 42 };
  for (const [n, o] of [['sketch', 0], ['sketch_open', 1]]) OBJ[n] = { s: book(o), x: INFO.sketch.x, y: INFO.sketch.y, foot: [186, 260, 206, 276] };
  return OBJ;
}
