// 等距像素画渲染核心：把用数学描述的立体零件（SDF）渲染成带描边、分色阶的像素图。
import zlib from 'node:zlib';
import fs from 'node:fs';

export const pack = (r, g, b, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
export const hex = (s, a = 255) => { s = s.replace('#', ''); return pack(parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16), a); };
const cl = v => v < 0 ? 0 : v > 255 ? 255 : v | 0;
export const mix = (a, b, t) => pack(cl((a & 255) * (1 - t) + (b & 255) * t), cl((a >> 8 & 255) * (1 - t) + (b >> 8 & 255) * t), cl((a >> 16 & 255) * (1 - t) + (b >> 16 & 255) * t), a >>> 24);
export const mul = (a, f, g = f, h = f) => pack(cl((a & 255) * f), cl((a >> 8 & 255) * g), cl((a >> 16 & 255) * h), a >>> 24);
export const rnd = (x, y = 0, s = 0) => { let h = (Math.floor(x) * 374761393 + Math.floor(y) * 668265263 + s * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export class Surf {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
  set(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
  over(x, y, c) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const a = (c >>> 24) / 255; if (a >= 1) { this.d[y * this.w + x] = c; return; } const i = y * this.w + x, b = this.d[i]; if (!(b >>> 24)) { this.d[i] = c; return; } const m = mix(b, c, a); this.d[i] = ((m & 0xffffff) | (Math.max(b >>> 24, c >>> 24) << 24)) >>> 0; }
  blit(s, dx, dy, a = 1) { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { let c = s.d[y * s.w + x]; if (c >>> 24) { if (a < 1) c = ((c & 0xffffff) | (((c >>> 24) * a | 0) << 24)) >>> 0; this.over(x + dx, y + dy, c); } } return this; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  line(x0, y0, x1, y1, c) { x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (; ;) { this.over(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } return this; }
  crop(x, y, w, h) { const s = new Surf(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) s.d[j * w + i] = this.get(x + i, y + j); return s; }
  trim() { let x0 = this.w, y0 = this.h, x1 = -1, y1 = -1; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.d[y * this.w + x] >>> 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) return { s: new Surf(1, 1), x: 0, y: 0 }; return { s: this.crop(x0, y0, x1 - x0 + 1, y1 - y0 + 1), x: x0, y: y0 }; }
  flipX() { const s = new Surf(this.w, this.h); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) s.d[y * this.w + x] = this.d[y * this.w + this.w - 1 - x]; return s; }
  scale(k) { const s = new Surf(this.w * k, this.h * k); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.d[y * s.w + x] = this.d[(y / k | 0) * this.w + (x / k | 0)]; return s; }
  // 给已有图形补一圈外描边
  outline(c) { const o = this.d.slice(); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const i = y * this.w + x; if (o[i] >>> 24) continue; const n = (X, Y) => X >= 0 && Y >= 0 && X < this.w && Y < this.h && (o[Y * this.w + X] >>> 24) > 100; if (n(x - 1, y) || n(x + 1, y) || n(x, y - 1) || n(x, y + 1)) this.d[i] = c; } return this; }
  png(file) { fs.writeFileSync(file, encodePNG(this)); return this; }
}
const crcT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = b => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function encodePNG(s) {
  const raw = Buffer.alloc((s.w * 4 + 1) * s.h); const src = Buffer.from(s.d.buffer, s.d.byteOffset, s.d.byteLength);
  for (let y = 0; y < s.h; y++) src.copy(raw, y * (s.w * 4 + 1) + 1, y * s.w * 4, (y + 1) * s.w * 4);
  const ch = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(s.w, 0); ih.writeUInt32BE(s.h, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', ih), ch('IDAT', zlib.deflateSync(raw, { level: 9 })), ch('IEND', Buffer.alloc(0))]);
}

// ===== 场景投影 =====
// x 轴：沿右墙向右下；y 轴：沿左墙向左下；z 轴向上
export const W = 660, H = 520, OX = 330, OY = 176;
export const proj = (x, y, z = 0) => [OX + x - y, OY + (x + y) / 2 - z];

// ===== SDF 零件 =====
const len = Math.hypot;
export const sd = {
  box: (x0, y0, z0, x1, y1, z1, r = 0) => { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2 - r, hy = (y1 - y0) / 2 - r, hz = (z1 - z0) / 2 - r; return (x, y, z) => { const a = Math.abs(x - cx) - hx, b = Math.abs(y - cy) - hy, c = Math.abs(z - cz) - hz; return len(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - r; }; },
  cyl: (cx, cy, z0, z1, r, rr = 0) => (x, y, z) => { const a = len(x - cx, y - cy) - r + rr, b = Math.abs(z - (z0 + z1) / 2) - (z1 - z0) / 2 + rr; return len(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - rr; },
  cone: (cx, cy, z0, z1, r0, r1) => (x, y, z) => { const t = clamp((z - z0) / (z1 - z0), 0, 1), r = r0 + (r1 - r0) * t; return Math.max((len(x - cx, y - cy) - r) * .86, z - z1, z0 - z); },
  cylX: (x0, x1, cy, cz, r) => (x, y, z) => Math.max(len(y - cy, z - cz) - r, x0 - x, x - x1),
  cylY: (y0, y1, cx, cz, r) => (x, y, z) => Math.max(len(x - cx, z - cz) - r, y0 - y, y - y1),
  ball: (cx, cy, cz, r) => (x, y, z) => len(x - cx, y - cy, z - cz) - r,
  ell: (cx, cy, cz, rx, ry, rz) => { const m = Math.min(rx, ry, rz); return (x, y, z) => (len((x - cx) / rx, (y - cy) / ry, (z - cz) / rz) - 1) * m; },
  cap: (ax, ay, az, bx, by, bz, r) => { const dx = bx - ax, dy = by - ay, dz = bz - az, L = dx * dx + dy * dy + dz * dz; return (x, y, z) => { const t = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / L, 0, 1); return len(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - r; }; },
  torus: (cx, cy, cz, R, r) => (x, y, z) => len(len(x - cx, y - cy) - R, z - cz) - r,
  // 胶囊形截面（跑道形）向上拉伸，可上下收放
  stad: (x0, x1, cy, z0, z1, r0, r1) => (x, y, z) => { const t = clamp((z - z0) / (z1 - z0), 0, 1), r = r0 + (r1 - r0) * t, k = r1 - r; const xx = clamp(x, x0 + r1, x1 - r1); return Math.max((len(x - xx, y - cy) - r) * .9, z - z1, z0 - z); },
  sub: (a, b) => (x, y, z) => Math.max(a(x, y, z), -b(x, y, z)),
  and: (a, b) => (x, y, z) => Math.max(a(x, y, z), b(x, y, z)),
  or: (...f) => (x, y, z) => { let m = 1e9; for (const g of f) { const v = g(x, y, z); if (v < m) m = v; } return m; },
  rotZ: (f, cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (x, y, z) => { const u = x - cx, v = y - cy; return f(cx + u * c + v * s, cy - u * s + v * c, z); }; },
};
// 材质：色阶从暗到亮 + 描边色 + 高光色
export const M = (ramp, line, hi, o = {}) => ({ ramp: ramp.map(c => typeof c === 'string' ? hex(c) : c), line: hex(line), hi: hi ? hex(hi) : 0, ...o });
const LX = .56, LY = .26, LZ = .82;
const LL = len(LX, LY, LZ), lx = LX / LL, ly = LY / LL, lz = LZ / LL;

// parts: [{f, m, id?, tex?}]；渲染到 surf（绝对场景坐标）
export function render(surf, parts, o = {}) {
  const { zmax = 160, zmin = -16, bb = [0, 0, surf.w, surf.h], ox = OX, oy = OY, lineless = false } = o;
  const [bx0, by0, bx1, by1] = bb.map(Math.round), w = bx1 - bx0, h = by1 - by0;
  const col = new Uint32Array(w * h), ids = new Int16Array(w * h).fill(-1), dep = new Float32Array(w * h), nz = new Float32Array(w * h), zz = new Float32Array(w * h);
  const n = parts.length;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const a = i + bx0 + .5 - ox, b = j + by0 + .5 - oy; let z = zmax, hit = -1, x = 0, y = 0;
    for (let k = 0; k < 220; k++) {
      x = a / 2 + b + z; y = -a / 2 + b + z; let m = 1e9, mi = -1;
      for (let q = 0; q < n; q++) { const v = parts[q].f(x, y, z); if (v < m) { m = v; mi = q; } }
      if (m < .06) { hit = mi; break; }
      z -= Math.max(m * .57, .05); if (z < zmin) break;
    }
    if (hit < 0) continue;
    const P = parts[hit], f = P.f, e = .35;
    let nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nzz = f(x, y, z + e) - f(x, y, z - e); const L = len(nx, ny, nzz) || 1; nx /= L; ny /= L; nzz /= L;
    const q = j * w + i; ids[q] = P.id ?? hit; dep[q] = x + y + z; nz[q] = nzz; zz[q] = z;
    let v = nx * lx + ny * ly + nzz * lz; const m = P.m, R = m.ramp;
    let t = clamp((v + .12) / 1.02, 0, .999) * R.length; let c = R[t | 0];
    const tx = P.tex || m.tex; if (tx) { const r = tx(x, y, z, [nx, ny, nzz], c, i + bx0, j + by0, v); if (r) c = r; }
    col[q] = c;
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const q = j * w + i; if (ids[q] < 0) continue; const P = parts.find((p, k) => (p.id ?? k) === ids[q]), m = P.m;
    const nb = (dx, dy) => { const X = i + dx, Y = j + dy; return X < 0 || Y < 0 || X >= w || Y >= h ? -1 : ids[Y * w + X]; };
    const D = (dx, dy) => { const X = i + dx, Y = j + dy; return X < 0 || Y < 0 || X >= w || Y >= h ? 1e9 : dep[Y * w + X]; };
    let c = col[q]; const L = nb(-1, 0), R = nb(1, 0), U = nb(0, -1), B = nb(0, 1), d = dep[q];
    if (!lineless && !m.noline) {
      if (L < 0 || R < 0 || U < 0 || B < 0) c = m.line;
      else {
        // 不同零件之间：被压在后面的那一侧画线
        const far = (id, dd) => id !== ids[q] ? dd > d + .8 || (Math.abs(dd - d) <= .8 && id > ids[q]) : dd > d + (m.crease || 5);
        if (far(L, D(-1, 0)) || far(R, D(1, 0)) || far(U, D(0, -1)) || far(B, D(0, 1))) c = m.soft ? mix(c, m.line, .55) : m.line;
        else if (m.hi) {
          const up = nz[q] < .5 && j > 0 && ids[q - w] === ids[q] && nz[q - w] > .7;
          const top2 = nz[q] > .7 && j > 0 && U >= 0 && ids[q - w] !== ids[q];
          if (up) c = m.hi; else if (j > 0 && ids[q - w] === ids[q] && (j < 2 || (q - 2 * w >= 0 && ids[q - 2 * w] < 0)) && nz[q] > .3) c = m.hi;
        }
      }
    }
    if (o.only) { const a = i + bx0 + .5 - ox, b = j + by0 + .5 - oy, z = zz[q]; if (!o.only(ids[q], a / 2 + b + z, -a / 2 + b + z, z)) continue; }
    surf.over(i + bx0, j + by0, c);
  }
  return surf;
}
export const bbOf = (x0, y0, z0, x1, y1, z1, pad = 3) => { const xs = [], ys = []; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) { const p = proj(x, y, z); xs.push(p[0]); ys.push(p[1]); } return [Math.max(0, Math.min(...xs) - pad), Math.max(0, Math.min(...ys) - pad), Math.min(W, Math.max(...xs) + pad), Math.min(H, Math.max(...ys) + pad)].map(Math.round); };

// ===== 平面贴图 =====
export function floorQuad(s, x0, y0, x1, y1, z, fn) { const [a0, b0, a1, b1] = bbOf(x0, y0, z, x1, y1, z, 1); for (let j = b0; j < b1; j++) for (let i = a0; i < a1; i++) { const a = i + .5 - OX, b = j + .5 - OY + z, x = a / 2 + b, y = -a / 2 + b; if (x >= x0 && x < x1 && y >= y0 && y < y1) { const c = fn(x, y, i, j); if (c) s.over(i, j, c); } } }
export function wallL(s, y0, y1, z0, z1, fn, x = 0) { const [a0, b0, a1, b1] = bbOf(x, y0, z0, x, y1, z1, 1); for (let j = b0; j < b1; j++) for (let i = a0; i < a1; i++) { const a = i + .5 - OX, y = x - a, z = (x + y) / 2 - (j + .5 - OY); if (y >= y0 && y < y1 && z >= z0 && z < z1) { const c = fn(y, z, i, j); if (c) s.over(i, j, c); } } }
export function wallR(s, x0, x1, z0, z1, fn, y = 0) { const [a0, b0, a1, b1] = bbOf(x0, y, z0, x1, y, z1, 1); for (let j = b0; j < b1; j++) for (let i = a0; i < a1; i++) { const a = i + .5 - OX, x = y + a, z = (x + y) / 2 - (j + .5 - OY); if (x >= x0 && x < x1 && z >= z0 && z < z1) { const c = fn(x, z, i, j); if (c) s.over(i, j, c); } } }
// 地面阴影：把已有像素压暗
export function shadow(s, inside, x0, y0, x1, y1, f = .84, tint = [1, .97, .95]) { const [a0, b0, a1, b1] = bbOf(x0, y0, 0, x1, y1, 0, 1); for (let j = b0; j < b1; j++) for (let i = a0; i < a1; i++) { const a = i + .5 - OX, b = j + .5 - OY, x = a / 2 + b, y = -a / 2 + b, k = inside(x, y); if (k > 0) { const c = s.get(i, j); if (c >>> 24) { const g = 1 - (1 - f) * Math.min(1, k); s.set(i, j, mul(c, g * (1 - (1 - tint[0]) * k), g * (1 - (1 - tint[1]) * k), g * (1 - (1 - tint[2]) * k))); } } } }

// 字符画小图
export function ascii(rows, pal) { const h = rows.length, w = Math.max(...rows.map(r => r.length)), s = new Surf(w, h); rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) s.d[y * w + x] = typeof pal[ch] === 'string' ? hex(pal[ch]) : pal[ch]; })); return s; }
