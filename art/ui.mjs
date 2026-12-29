// 界面素材：冰箱特写、模具、杯子、便笺、日历、按钮
import { Surf, hex, mix, mul, rnd, clamp, pack, ascii } from './core.mjs';
const C = hex; export const UI = {}; export const UINFO = {};
// 果冻液用"占位色"，运行时换成随机到的颜色：1 暗 → 5 亮
export const KEY = [1, 2, 3, 4, 5].map(k => pack(k, 0, 255 - k, 255));
const inR = (x, y, X, Y, w, h, r) => { if (x < X || y < Y || x >= X + w || y >= Y + h) return false; const dx = Math.max(X + r - x - .5, x + .5 - (X + w - r), 0), dy = Math.max(Y + r - y - .5, y + .5 - (Y + h - r), 0); return dx * dx + dy * dy <= r * r; };
const rr = (s, X, Y, w, h, r, fn) => { for (let y = Y; y < Y + h; y++) for (let x = X; x < X + w; x++) if (inR(x, y, X, Y, w, h, r)) { const c = typeof fn === 'function' ? fn(x - X, y - Y) : fn; if (c) s.over(x, y, c); } };
const poly = (s, p, fn) => { const xs = p.map(q => q[0]), ys = p.map(q => q[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y + .5) !== (yj > y + .5) && x + .5 < (xj - xi) * (y + .5 - yi) / (yj - yi) + xi) c = !c; } if (c) { const v = typeof fn === 'function' ? fn(x, y) : fn; if (v) s.over(x, y, v); } } };
const loop = (s, p, c) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s.line(a[0], a[1], b[0], b[1], c); });

// 猫耳轮廓（0..1 坐标），模具和运行时的小冻是同一个形状
export const catIn = (u, v) => { // u,v ∈ [-1,1]，v 向下
  const body = Math.abs(u) ** 3.4 + Math.abs((v - .22) / .78) ** 3.2 < 1; const ear = s => { const x = (u - s * .66) / .33, y = (v + .5) / .5; return Math.abs(x) ** 2.6 + Math.abs(y) ** 2.6 < 1; }; return body || ear(1) || ear(-1);
};

export function ui() {
  // ===== 冰箱特写 =====
  {
    const s = new Surf(186, 172), ln = C('#4D7F75'), side = C('#8FC2AE');
    rr(s, 6, 1, 112, 130, 9, ln); rr(s, 7, 2, 110, 128, 8, side); // 侧面厚度
    rr(s, 11, 0, 110, 132, 10, ln); rr(s, 12, 1, 108, 130, 9, (x, y) => y < 2 || x < 2 ? C('#FFFFFF') : x > 104 || y > 126 ? C('#BFE3CF') : C('#E4F9EC'));
    rr(s, 18, 6, 96, 119, 6, ln); rr(s, 19, 7, 94, 117, 5, (x, y) => x < 4 ? C('#8FC2AE') : x > 90 ? C('#B9DECE') : y < 4 ? C('#86B8A6') : C('#A5D2C2'));
    rr(s, 23, 11, 86, 110, 3, (x, y) => { const k = y < 36 ? 0 : y < 70 ? 1 : 2; const base = [C('#E3F3F2'), C('#D8EEE4'), C('#C6E3D8')][k]; if (x < 4) return mul(base, .93, .97, .97); if (x > 81) return mul(base, .96, .98, .98); return k === 0 && y > 26 ? mix(base, C('#FFFFFF'), .35) : base; });
    for (let k = 0; k < 9; k++) for (let y = 0; y < 5; y++) s.over(48 + k * 4, 17 + y, C('#BFDAD8'));
    rr(s, 50, 11, 30, 3, 1, C('#FFF6D2')); rr(s, 52, 11, 26, 1, 0, C('#FFFFFF'));
    for (let y = 12; y < 46; y++) for (let x = 24; x < 108; x++) { const d = Math.hypot((x - 65) / 40, (y - 12) / 26); if (d < 1) s.over(x, y, pack(255, 252, 222, (1 - d) * 90 | 0)); }
    const shelf = (y) => { poly(s, [[25, y - 5], [107, y - 5], [112, y], [20, y]], C('#F2FCF8')); for (let x = 20; x < 112; x++) { s.over(x, y, C('#FFFFFF')); s.over(x, y + 1, C('#DDF1EA')); s.over(x, y + 2, C('#A9CFC4')); s.over(x, y + 3, pack(80, 130, 120, 50)); } s.line(25, y - 5, 107, y - 5, C('#C6E0D8')); };
    shelf(48); shelf(84); shelf(117);
    rr(s, 25, 90, 82, 21, 2, (x, y) => pack(230, 250, 244, y < 1 ? 255 : 90)); rr(s, 50, 94, 32, 2, 1, C('#8FBAAE'));
    UINFO.fridge = { shelves: [46, 82, 115], x0: 28, x1: 104, board: { x: 66, y: 152, x0: 14, x1: 120, y0: 134, y1: 164 }, door: { x: 118 } };
    // 门
    const D = [[121, 6], [168, 17], [176, 21], [176, 141], [170, 145], [121, 131]]; poly(s, D, C('#8FC2AE')); loop(s, D, ln);
    poly(s, [[123, 9], [168, 20], [171, 22], [171, 139], [168, 140], [123, 128]], C('#E4F9EC')); poly(s, [[127, 16], [165, 25], [165, 133], [127, 122]], (x, y) => C((x + y) % 40 < 6 ? '#DDF3E8' : '#CFEADF')); loop(s, [[127, 16], [165, 25], [165, 133], [127, 122]], C('#A5CDBF'));
    for (const y of [42, 72, 101]) { poly(s, [[125, y], [163, y + 9], [163, y + 17], [125, y + 8]], C('#B5DACB')); s.line(125, y, 163, y + 9, C('#F4FFFA')); s.line(125, y + 1, 163, y + 10, C('#DFF5EA')); s.line(125, y + 8, 163, y + 17, C('#7FAF9F')); poly(s, [[163, y + 9], [166, y + 7], [166, y + 15], [163, y + 17]], C('#93C0B0')); }
    for (const y of [14, 111]) { rr(s, 118, y, 6, 9, 1, C('#8A7A54')); rr(s, 119, y + 1, 4, 7, 0, C('#F3EBC8')); }
    rr(s, 175, 50, 5, 32, 2, C('#96683F')); rr(s, 176, 51, 3, 30, 1, (x) => C(x ? '#EDC285' : '#FFF0CC'));
    // 前面的木板
    const B = [[12, 133], [122, 133], [134, 166], [0, 166]]; poly(s, B, (x, y) => (y === 144 || y === 155) ? C('#E8C88E') : rnd(Math.floor(x / 14), y, 5) < .06 ? C('#FBEBC4') : C('#F6DFAE')); s.line(12, 133, 122, 133, C('#A5774A')); s.line(12, 134, 122, 134, C('#FFF3D2')); s.line(12, 133, 0, 166, C('#A5774A')); s.line(122, 133, 134, 166, C('#A5774A'));
    for (let y = 166; y < 171; y++) for (let x = 0; x < 135; x++) s.over(x, y, y === 166 ? C('#FFF3D2') : y === 170 ? C('#8A5A3A') : C('#D0965A'));
    UI.fridge = s;
  }
  // ===== 模具 =====
  {
    const W0 = 42, H0 = 34, empty = new Surf(W0, H0), liq = new Surf(W0, H0), full = [];
    const at = (x, y, k, cy) => catIn((x + .5 - W0 / 2) / (19 * k), (y + .5 - cy) / (12.5 * k)), cy = 13.5;
    const ln = C('#6A9FB2');
    for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) {
      let c = 0; for (let d = 9; d >= 1 && !c; d--) if (at(x, y, 1 - d * .012, cy + d)) c = d > 7 ? C('#8FC0D2') : x < 12 ? C('#D8EFF5') : x > 31 ? C('#A9D2E0') : C('#BFE0EA');
      if (at(x, y, 1, cy)) c = C('#F6FCFD'); if (at(x, y, .86, cy + .4)) { c = y < 12 ? C('#A9CFDD') : C('#C9E4EC'); liq.set(x, y, at(x, y, .78, cy + 1.6) ? (y < 9 ? KEY[2] : (x + y * 2) % 23 < 3 && y < 20 ? KEY[4] : KEY[3]) : KEY[1]); }
      if (at(x, y, .8, cy + 3) && !liq.get(x, y)) 0; if (c) empty.set(x, y, c);
    }
    const o = empty.d.slice(); for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) { const n = (X, Y) => X >= 0 && Y >= 0 && X < W0 && Y < H0 && o[Y * W0 + X]; if (o[y * W0 + x] && !(n(x - 1, y) && n(x + 1, y) && n(x, y - 1) && n(x, y + 1))) empty.set(x, y, ln); else if (o[y * W0 + x] && liq.get(x, y) && !(liq.get(x, y - 1) && liq.get(x - 1, y) && liq.get(x + 1, y))) { empty.set(x, y, C('#8DB9CB')); } }
    UI.mold = empty; UI.mold_liq = liq;
  }
  // ===== 装果冻液的玻璃杯 =====
  {
    const w = 24, h = 32, g = new Surf(w, h), q = new Surf(w, h); const ln = C('#6A9FB2');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const e = (cy, rx, ry) => Math.hypot((x + .5 - 12) / rx, (y + .5 - cy) / ry) < 1; const col = x > 1 && x < 22 && y >= 4 && y <= 27, bot = e(27.5, 10, 3.6), top = e(4, 10, 3.4);
      if (!(col || bot || top)) continue; g.set(x, y, top ? (e(4, 8.6, 2.3) ? C('#D3E9EF') : C('#FFFFFF')) : x < 5 ? pack(240, 251, 253, 220) : x > 19 ? pack(178, 212, 224, 220) : pack(214, 236, 242, 150)); if (x > 2 && x < 21 && y > 8 && (y < 27 || e(27, 9, 3))) q.set(x, y, e(10, 9, 2.6) ? KEY[4] : x < 6 ? KEY[3] : x > 17 ? KEY[1] : KEY[2]);
    }
    const o = g.d.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = (X, Y) => X >= 0 && Y >= 0 && X < w && Y < h && o[Y * w + X]; if (o[y * w + x] && !(n(x - 1, y) && n(x + 1, y) && n(x, y - 1) && n(x, y + 1))) { g.set(x, y, ln); q.set(x, y, 0); } } 
    UI.cup = g; UI.cup_liq = q; const hl = new Surf(w, h); hl.rect(4, 11, 2, 10, pack(255, 255, 255, 190)); hl.rect(4, 23, 2, 2, pack(255, 255, 255, 190)); hl.rect(18, 9, 1, 14, pack(255, 255, 255, 90)); UI.cup_hl = hl;
  }
  // ===== 便笺纸（信、名片、说明都用它） =====
  const paper = (w, h, lines) => { const s = new Surf(w + 3, h + 3); rr(s, 2, 2, w, h, 3, C('#8F7448')); rr(s, 0, 0, w, h, 3, C('#B0905C')); rr(s, 1, 1, w - 2, h - 2, 2, (x, y) => y < 1 || x < 1 ? C('#FFFFFF') : lines && y > 14 && y < h - 10 && (y - 14) % 12 === 0 && x > 8 && x < w - 12 ? C('#EBDDB4') : C('#FFF9DF')); const f = 9; for (let y = 0; y < f; y++) for (let x = 0; x < f; x++) { const X = w - f + x - 1, Y = h - f + y - 1; if (x + y >= f) s.set(X, Y, C('#B0905C')); else s.set(X, Y, x + y === f - 1 ? C('#8F7448') : C('#E8CE92')); } for (let y = 0; y < f; y++) for (let x = 0; x < f; x++) if (x + y > f - 1) { s.set(w - f + x - 1, h - f + y - 1, 0); s.set(w - f + x, h - f + y, 0); s.set(w - f + x + 1, h - f + y + 1, 0); } return s; };
  UI.letter = paper(176, 116, 1); UI.card = paper(78, 80, 0); UI.note = paper(230, 172, 0);
  // 日历大图
  { const s = new Surf(74, 78); rr(s, 2, 8, 70, 68, 3, C('#8F7448')); rr(s, 0, 6, 70, 68, 3, C('#9A6A48')); rr(s, 1, 7, 68, 66, 2, (x, y) => y < 16 ? (y < 1 ? C('#F8B49A') : y > 14 ? C('#C9614A') : C('#E8826A')) : x < 1 ? C('#FFFFFF') : C('#FFF9E2')); for (let k = 0; k < 5; k++) { const x = 9 + k * 12; rr(s, x, 1, 4, 11, 1, C('#5A3A26')); rr(s, x + 1, 2, 2, 9, 0, C('#C9A36C')); s.rect(x, 12, 4, 1, C('#A8482F')); } for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) if (x + y >= 9) s.set(59 + x, 63 + y, x + y === 9 ? C('#8F7448') : C('#E8CE92')); UI.calendar = s; }
  // 按钮
  const btn = (bg, hi, rows, pal, r = 9) => { const n = r * 2 + 1, s = new Surf(n, n + 1); for (let y = 0; y < n + 1; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - r, y - r), d2 = Math.hypot(x - r, y - r - 1); if (d < r + .3) s.set(x, y, d > r - 1 ? C('#8A5A3A') : d > r - 2.2 && y < r ? C(hi) : C(bg)); else if (d2 < r + .3) s.set(x, y, C('#6B422E')); } const t = ascii(rows, pal); s.blit(t, r - (t.w >> 1), r - (t.h >> 1)); return s; };
  UI.btn_undo = btn('#FFF3CF', '#FFFFFF', ['...b.....', '..bb.....', '.bbbbbb..', '..bb...b.', '...b....b', '........b', '.......bb', '...bbbb..'], { b: '#7C5234' });
  UI.btn_send = btn('#E8826A', '#F8B49A', ['bbbbbbbbbbb', 'bwbwwwwwbwb', 'bwwbwwwbwwb', 'bwwwbwbwwwb', 'bwwwwbwwwwb', 'bwwwwwwwwwb', 'bbbbbbbbbbb'], { b: '#7C3A2C', w: '#FFF9E2' });
  UI.btn_send0 = btn('#D8CDB0', '#EDE5CC', ['bbbbbbbbbbb', 'bwbwwwwwbwb', 'bwwbwwwbwwb', 'bwwwbwbwwwb', 'bwwwwbwwwwb', 'bwwwwwwwwwb', 'bbbbbbbbbbb'], { b: '#9A8C6C', w: '#F2EBD4' });
  UI.btn_x = btn('#FFF3CF', '#FFFFFF', ['b...b', '.b.b.', '..b..', '.b.b.', 'b...b'], { b: '#7C5234' }, 7);
  UI.btn_prev = btn('#FFF3CF', '#FFFFFF', ['...b', '..bb', '.bbb', '..bb', '...b'], { b: '#7C5234' }, 7); UI.btn_next = btn('#FFF3CF', '#FFFFFF', ['b...', 'bb..', 'bbb.', 'bb..', 'b...'], { b: '#7C5234' }, 7);
  UI.btn_help = btn('#FFF3CF', '#FFFFFF', ['.bbb.', 'b...b', '...bb', '..b..', '.....', '..b..'], { b: '#7C5234' }, 8); UI.btn_snd = btn('#FFF3CF', '#FFFFFF', ['...b...b', '..bb.b.b', 'bbbb..bb', 'bbbb..bb', '..bb.b.b', '...b...b'], { b: '#7C5234' }, 8); UI.btn_mute = btn('#E3D8BC', '#F4ECD6', ['...b.....', '..bb.r.r.', 'bbbb..r..', 'bbbb..r..', '..bb.r.r.', '...b.....'], { b: '#8A7A5C', r: '#C9614A' }, 8);
  const sq = (bg, hi, ln, rows, pal, w = 21, h = 16) => { const s = new Surf(w, h + 1); rr(s, 0, 1, w, h, 3, C('#6B422E')); rr(s, 0, 0, w, h, 3, C(ln)); rr(s, 1, 1, w - 2, h - 2, 2, (x, y) => y < 1 ? C(hi) : C(bg)); const t = ascii(rows, pal); s.blit(t, (w >> 1) - (t.w >> 1), (h >> 1) - (t.h >> 1)); return s; };
  const male = ['....bbb', '.....bb', '.bbb.bb', 'b..bb..', 'b...b..', 'b...b..', '.bbb...'], fem = ['.bbb.', 'b...b', 'b...b', '.bbb.', '..b..', '.bbb.', '..b..'], ok = ['.......b', '......bb', 'b....bb.', 'bb..bb..', '.bbbb...', '..bb....'];
  UI.male = sq('#F6E9C6', '#FFFFFF', '#B0905C', male, { b: '#9A8260' }); UI.male_on = sq('#9CCBEA', '#D3ECFA', '#5B87A8', male, { b: '#2F5B80' }); UI.fem = sq('#F6E9C6', '#FFFFFF', '#B0905C', fem, { b: '#9A8260' }); UI.fem_on = sq('#F2A6A8', '#FBD6D4', '#B05F66', fem, { b: '#8E3A48' }); UI.ok0 = sq('#D3D5B8', '#E9EAD6', '#A5A888', ok, { b: '#F4F4E8' }); UI.ok = sq('#6FA976', '#A8D6A4', '#3F6B4A', ok, { b: '#FFFFFF' });
  // 云
  const cloud = (w, h, bl) => { const s = new Surf(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let d = 9; for (const [cx, cy, r] of bl) d = Math.min(d, Math.hypot((x - cx) / 1.5, y - cy) / r); if (d < 1 && y < h - 2) s.set(x, y, y > h - 5 ? pack(232, 244, 246, 235) : pack(255, 255, 255, 245)); } for (let x = 5; x < w - 9; x++) if (rnd(x >> 3, 1, w) > .4) s.set(x + 3, h - 1, pack(255, 255, 255, 150)); return s; };
  UI.cloud1 = cloud(52, 15, [[18, 11, 6], [28, 8, 8], [38, 12, 5], [9, 14, 5]]); UI.cloud2 = cloud(36, 10, [[12, 8, 4], [20, 6, 5.5], [27, 9, 4]]); UI.cloud3 = cloud(74, 18, [[20, 14, 7], [34, 10, 10], [50, 13, 8], [62, 16, 5], [9, 17, 5]]);
  return UI;
}
