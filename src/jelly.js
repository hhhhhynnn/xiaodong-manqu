// ===== 小冻：逐像素实时生成的软弹身体 =====
const PALS = {
  orange: { zh: '橙', r: ['#C9673C', '#E08A58', '#F2A874', '#FBC596', '#FFE3C4'], l: '#8A3F2A', b: '#E8705A' },
  green: { zh: '绿', r: ['#4E9E62', '#6CBB78', '#8DD493', '#B2E8AE', '#DDF8D2'], l: '#2C6650', b: '#F09A8C' },
  blue: { zh: '蓝', r: ['#4A8CC4', '#6AAEDD', '#8CCBEF', '#B3E1F8', '#DFF5FE'], l: '#2C5384', b: '#F0A0B4' },
  pink: { zh: '粉', r: ['#D0698A', '#E58BA6', '#F5ABC0', '#FCCBD6', '#FFE8EC'], l: '#8C3A5C', b: '#EE6C8C' },
  purple: { zh: '紫', r: ['#956BC7', '#B088E0', '#CBA2F2', '#DCB3F6', '#FBDCEE'], l: '#5C4779', b: '#F090B8' },
  yellow: { zh: '黄', r: ['#D69A34', '#EDBB4C', '#FAD56E', '#FFE899', '#FFF7CE'], l: '#8E5F26', b: '#F29A6C' },
  mint: { zh: '青', r: ['#3FA39E', '#5FC0B6', '#86D8CB', '#B0EBDD', '#DDFAF1'], l: '#276468', b: '#F29C98' },
  red: { zh: '莓', r: ['#B73D4A', '#D45A62', '#E97C7E', '#F6A3A0', '#FFD2CC'], l: '#74233A', b: '#D43E5C' },
  cola: { zh: '可', r: ['#6E4434', '#8B5A42', '#A87456', '#C49476', '#E2BFA2'], l: '#44281F', b: '#D9805E' },
  milk: { zh: '白', r: ['#BFC4CC', '#D6DAE0', '#E9ECEF', '#F6F7F8', '#FFFFFF'], l: '#757E8E', b: '#F4A8A8' },
  star: { zh: '灰', r: ['#7E8496', '#9AA1B3', '#B8BECD', '#D5D9E3', '#F2F4F9'], l: '#474C60', b: '#F0909C', rare: 1 }, // 稀有：星星灰，耳边一颗樱桃
};
const hexc = s => { const n = parseInt(s.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const u32 = (c, a = 255) => ((a << 24) | ((c[2] | 0) << 16) | ((c[1] | 0) << 8) | (c[0] | 0)) >>> 0;
const JW = 84, JH = 76, JX = 42, JY = 66; // 画布大小与脚底位置

const catIn = (u, v) => {
  const bu = Math.abs(u) / (1 + .05 * v), bv = (v - .2) / .8; if (bu < 1.2 && bv > -1.2 && bu * bu * bu + Math.abs(bv * bv * bv) < 1) return true;
  if (v > .1) return false; const s = u < 0 ? -1 : 1, x = (u - s * (.62 + (v + .4) * .05)) / .35, y = (v + .5) / .54; return Math.abs(x) ** 3.4 + Math.abs(y) ** 3.4 < 1;
};
// o: {pal, sy, sx, lean, ear, eye, mouth, lx, ly, t, sear, dirty, sick, wet, cut, melt, blush, tint, hot}
function drawJelly(buf, o) {
  buf.fill(0);
  const P = PALS[o.pal] || PALS.orange; let R = P.r.map(hexc), ln = hexc(P.l), bl = hexc(P.b);
  if (o.dirty) { const m = [120, 98, 78], k = o.dirty * .38; R = R.map(c => mixc(c, m, k)); }
  if (o.sick) { const m = [176, 196, 150], k = o.sick * .42; R = R.map((c, i) => mixc(c, mixc(m, [255, 255, 255], i * .12), k)); }
  if (o.sear) { const m = [110, 62, 34], k = o.sear * .5; R = R.map(c => mixc(c, m, k)); }
  if (o.weak) { const k = o.weak * .4; R = R.map(c => { const g = (c[0] + c[1] + c[2]) / 3; return mixc(c, [g, g, g], k); }); }
  const T = o.t || 0, hw = 21.5 * (o.sx || 1), hh = 16.5 * (o.sy || 1), lean = o.lean || 0, ear = o.ear || 0, earD = o.earDrop || 0, cy = JY - hh, al = 255;
  const ins = new Uint8Array(JW * JH);
  for (let y = 0; y < JH; y++) for (let x = 0; x < JW; x++) {
    let v = (y + .5 - cy) / hh; if (v > 1.02 || v < -1.3) continue; const q = (1 - v) / 2; const sh = lean * q * q + (v < -.1 ? ear * (-.1 - v) : 0);
    let u = (x + .5 - JX - sh) / hw; if (v < 0 && earD) v -= earD * .35 * (Math.abs(u) - .2) * (v < -.35 ? 1 : .5); if (catIn(u, v)) ins[y * JW + x] = 1;
  }
  const I = (x, y) => x >= 0 && y >= 0 && x < JW && y < JH && ins[y * JW + x];
  const lnc = u32(ln), C = R.map(c => u32(c, al)), CB = u32(mixc(R[3], R[4], .28), al), W1 = u32([255, 254, 240]), W2 = u32(mixc(R[4], [255, 255, 255], .45));
  /* 每个点离上下左右边缘有多远，用来铺光边和暗边（画法照原作截图） */
  const dl = new Uint8Array(JW * JH), dt = new Uint8Array(JW * JH), dr = new Uint8Array(JW * JH), db = new Uint8Array(JW * JH); for (let y = 0; y < JH; y++) for (let x = 0; x < JW; x++) { const i = y * JW + x; if (ins[i]) { dl[i] = x ? dl[i - 1] + 1 : 1; dt[i] = y ? dt[i - JW] + 1 : 1; } } for (let y = JH - 1; y >= 0; y--) for (let x = JW - 1; x >= 0; x--) { const i = y * JW + x; if (ins[i]) { dr[i] = x < JW - 1 ? dr[i + 1] + 1 : 1; db[i] = y < JH - 1 ? db[i + JW] + 1 : 1; } }
  for (let y = 0; y < JH; y++) for (let x = 0; x < JW; x++) {
    const i = y * JW + x; if (!ins[i]) continue; const l = dl[i], r = dr[i], t = dt[i], b = db[i]; if (l === 1 || r === 1 || t === 1 || b === 1) { buf[i] = lnc; continue; }
    const v = (y + .5 - cy) / hh, q = (1 - v) / 2, u = (x + .5 - JX - lean * q * q - (v < -.1 ? ear * (-.1 - v) : 0)) / hw, a = Math.abs(u), top = v < -.44; let c = C[2];
    if (v > .1 && v < .6 && a < Math.min(.8, .36 + (v - .1) * 1.7)) c = C[3]; else if (v >= .6 && a < .82) c = CB; // 脸的亮面、肚子
    if (b === 3 || (b === 2 && a > .53)) c = C[0]; else if (b === 2) c = C[4]; // 底部一道暗、一道亮
    if (top) { if (t === 3 || t === 4) c = CB; if (u < 0 ? r === 2 : l === 2 || r === 2) c = C[0]; } else if (r === 2 || (v > -.25 && r < 5)) c = v > .5 && v < .62 && r > 2 ? CB : C[0]; // 耳朵内侧、右边的厚边
    if (t === 2) c = C[4];
    if (u < 0) { if (v < -.38) { if (l === 2 && t > 2) c = C[0]; else if (l > 2 && l < 6 && v < -.5) c = C[4]; } else if (v < -.06) { if (l === 2) c = C[4]; else if (l === 3) c = C[0]; } else if (v < .08) { if (l < 5) c = C[4]; } else if (v < .5) { if (l < 4) c = C[4]; else if (l === 4 && v < .36) c = C[0]; } else if (v < .74) { const k = (v - .5) * 26; if (l > 1 + k * .55 && l < 5 + k) c = C[4]; else if (l <= 1 + k * .55) c = C[0]; } } // 左边的光边
    buf[i] = c;
  }
  const px = (u, v) => { const q = (1 - v) / 2; return [Math.round(JX + u * hw + lean * q * q + (v < -.1 ? ear * (-.1 - v) : 0) - .5), Math.round(cy + v * hh - .5)]; };
  const put = (x, y, c) => { if (I(x, y)) buf[y * JW + x] = c; }, raw = (x, y, c) => { if (x >= 0 && y >= 0 && x < JW && y < JH) buf[y * JW + x] = c; };
  // 高光
  { const pat = (u, v, rows, c) => { const [a, b] = px(u, v); rows.forEach((r, j) => [...r].forEach((k, i) => { if (k === 'X') put(a + i, b + j, c); else if (k === 'o') put(a + i, b + j, W2); })); }; pat(-.58, -.72, ['XX', 'XX', 'XX', 'Xo'], W1); pat(.5, -.9, ['XXX..', '.XXXX', '.....', '...oo', '...oo'], W1); pat(.56, -.28, ['XXXX..', '.XXXX.', '.XXXX.', '...XXX', '.....X', '.....X'], W1); }
  // 身体里慢慢上浮的小气泡（不挡脸）
  if (!o.melt) for (let k = 0; k < 3; k++) { const p = (T * .05 + k * .37) % 1, v = .7 - p * .95, u = [-.62, .3, -.2][k] + Math.sin(T * .7 + k * 2) * .05; if (v > -.02 && v < .56 && Math.abs(u) < .56) continue; const [a, b] = px(u, v); put(a, b, W2); }
  if (P.rare) for (let k = 0; k < 5; k++) { const tw = Math.sin(T * 2 + k * 1.9); if (tw > .1) { const [a, b] = px(-.6 + k * .3, .55 - ((k * 37) % 10) * .08); put(a, b, W1); if (tw > .8) { put(a - 1, b, W2); put(a + 1, b, W2); put(a, b - 1, W2); put(a, b + 1, W2); } } }
  if (o.dirty > .2) for (const [u, v] of [[-.55, .5], [.3, -.05], [.62, .6], [-.2, .75], [.05, .62]]) { const [a, b] = px(u, v), c = u32(mixc(R[0], [70, 52, 40], .6), 220); put(a, b, c); put(a + 1, b, c); if (o.dirty > .6) { put(a, b + 1, c); put(a + 2, b - 1, c); } }
  if (o.sear > .15) { const c = u32([92, 50, 30], 210); for (const s of [-.42, -.05, .32]) for (let k = 0; k < 4; k++) { const [a, b] = px(s + k * .05, .84 - k * .07); if (k < 3) { const [e, f] = px(s + .05 + k * .05, -.2 - k * .07); put(e, f, c); } put(a, b, c); if (o.sear > .6) put(a + 1, b, c); } }
  if (o.cut) { const c = u32(ln), w = u32(mixc(R[4], [255, 255, 255], .6)); for (let n = 0; n < o.cut; n++) { const s = [-.45, .42, -.05, .68, -.7][n], d = n % 2 ? 1 : -1; for (let k = 0; k < 6; k++) { const [a, b] = px(s + d * k * .05, -.62 + k * .1 + (n > 2 ? .2 : 0)); put(a, b, c); put(a + 1, b, w); } } }
  // 五官
  if (!o.noface) {
    const F = u32(mixc(mixc(ln, R[0], o.sear > .15 ? 0 : .28), o.sear > .15 ? [30, 14, 10] : [70, 20, 60], o.sear > .15 ? .6 : .1)), lx = Math.round((o.lx || 0) * 3), ly = Math.round((o.ly || 0) * 2); const [ex1, ey] = px(-.345, .1), [mx, my] = px(0, .28), ex2 = 2 * mx - ex1; const E = (x, y) => {
      const D = a => a.forEach(([i, j]) => put(x + i, y + j, F));
      /* x 是眼睛中间那一列 */
      switch (o.eye) {
        case 'closed': D([[-2, 2], [-1, 2], [0, 2], [1, 2], [2, 2]]); break; case 'happy': D([[-2, 2], [-1, 1], [0, 1], [1, 1], [2, 2]]); break; case 'sleep': D([[-2, 2], [-1, 3], [0, 3], [1, 3], [2, 2]]); break;
        case 'wide': D([[-1, -1], [0, -1], [1, -1], [-2, 0], [2, 0], [-2, 1], [2, 1], [-2, 2], [2, 2], [-1, 3], [0, 3], [1, 3]]); for (const [i, j] of [[-1, 0], [0, 0], [1, 0], [-1, 1]]) put(x + i, y + j, W1); D([[0, 1], [1, 1], [-1, 2], [0, 2], [1, 2]]); break; case 'x': D([[-2, 0], [2, 0], [-1, 1], [1, 1], [0, 2], [-1, 3], [1, 3], [-2, 4], [2, 4]]); break;
        case 'half': D([[-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [-1, 2], [0, 2], [1, 2], [-1, 3], [0, 3], [1, 3]]); break;
        case 'sad': { const s = x < mx + lx ? 1 : -1; D([[0, 0], [s, 0], [-1, 1], [0, 1], [1, 1], [-1, 2], [0, 2], [1, 2], [-1, 3], [0, 3], [1, 3]]); put(x + 2 * s, y - 1, F); put(x - s, y + 1, W1); put(x - s, y + 4, u32([150, 215, 240])); put(x - s, y + 5, u32([190, 232, 250])); break; }
        default: D([-1, 0, 1].flatMap(i => [0, 1, 2, 3].map(j => [i, j]))); // 原作：两块实心的长方块
      }
    };
    E(ex1 + lx, ey + ly); E(ex2 + lx, ey + ly); const m = (a) => a.forEach(([i, j]) => put(mx + lx + i, my + ly + j, F)); const pk = u32(mixc(bl, [255, 220, 210], .2));
    switch (o.mouth) {
      case 'open': m([[-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [2, 1], [-1, 2], [2, 2], [0, 3], [1, 3]]); put(mx + lx, my + ly + 1, pk); put(mx + lx + 1, my + ly + 1, pk); put(mx + lx, my + ly + 2, pk); put(mx + lx + 1, my + ly + 2, pk); break;
      case 'o': m([[0, 0], [1, 0], [-1, 1], [2, 1], [0, 2], [1, 2]]); put(mx + lx, my + ly + 1, pk); put(mx + lx + 1, my + ly + 1, pk); break; case 'flat': m([[-1, 1], [0, 1], [1, 1], [2, 1]]); break; case 'sad': m([[-1, 2], [0, 1], [1, 1], [2, 2]]); break; case 'wavy': m([[-3, 1], [-2, 0], [-1, 0], [0, 1], [1, 1], [2, 0]]); break; case 'smile': m([[-2, 0], [-1, 1], [0, 1], [1, 1], [2, 1], [3, 0]]); break; case 'chew': m([[-1, 1], [0, 0], [1, 0], [2, 1], [0, 2], [1, 2]]); break;
      default: m([[0, 0], [0, 1], [-2, 2], [-1, 2], [1, 2], [2, 2]]); // 原作的“人”字嘴：一小竖，两撇平着伸开
    }
    if (o.blush) { const bb = u32(mixc(R[2], bl, .8)); for (const s of [-.6, .6]) { const [a, b] = px(s, .42); const X = a + lx + (s > 0 ? -1 : -1); put(X, b + ly, bb); put(X + 1, b + ly, bb); put(X + 2, b + ly, bb); put(X + 1, b + ly + 1, bb); put(X, b + ly + 1, bb); } }
  }
  if (P.rare) { const [a, b] = px(.92, -.5), rd = u32([206, 52, 66]), rk = u32([128, 26, 48]), gr = u32([84, 140, 88]); for (const [i, j, c] of [[0, 0, gr], [1, -1, gr], [2, -2, gr], [3, -1, gr], [-1, 1, rk], [0, 1, rd], [1, 1, rk], [-1, 2, rd], [0, 2, W1], [1, 2, rk], [-1, 3, rk], [0, 3, rk], [3, 0, rk], [4, 0, rk], [2, 1, rk], [3, 1, W1], [4, 1, rd], [5, 1, rk], [3, 2, rd], [4, 2, rk]]) raw(a + i, b + j, c); }
  if (o.wet > .1) for (let k = 0; k < 4; k++) { const p = (T * .5 + k * .31) % 1.2; if (p < 1) { const [a, b] = px([-.6, .5, -.1, .74][k], -.2 + p * 1.1); put(a, b, u32([222, 246, 255])); put(a, b - 1, u32([160, 218, 240])); } }
}
// 化掉之后的一滩
function drawPuddle(buf, pal, w = 1) {
  buf.fill(0); const P = PALS[pal] || PALS.orange, R = P.r.map(hexc), ln = u32(hexc(P.l)), B = [[42, 60, 17, 5.2], [30, 62, 9, 3.6], [55, 58, 9, 3.8], [46, 56, 8, 3]], S = [[23, 55, 3, 1.6], [63, 63, 2.6, 1.4]]; const ins = (x, y) => { for (const [a, b, r, s] of B) if (((x + .5 - a) / (r * w)) ** 2 + ((y + .5 - b) / s) ** 2 < 1) return 1; for (const [a, b, r, s] of S) if (((x + .5 - a) / r) ** 2 + ((y + .5 - b) / s) ** 2 < 1) return 1; return 0; };
  for (let y = 45; y < JH; y++) for (let x = 0; x < JW; x++) if (ins(x, y)) buf[y * JW + x] = !ins(x - 1, y) || !ins(x + 1, y) || !ins(x, y - 1) || !ins(x, y + 1) ? ln : u32(R[!ins(x, y - 2) ? 3 : !ins(x, y + 2) ? 1 : 2], 236);
  for (const [x, y, n] of [[34, 58, 5], [26, 60, 3], [51, 57, 3]]) for (let k = 0; k < n; k++) buf[y * JW + x + k] = u32([255, 255, 255], 240);
}
