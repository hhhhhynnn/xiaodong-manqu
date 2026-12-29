// 房间外壳：地板、墙面、木梁
import { Surf, hex, mix, mul, rnd, clamp, sd, M, render, bbOf, floorQuad, wallL, wallR, shadow, proj, W, H, pack } from './core.mjs';

export const MAT = {
  wood: M(['#B07A48', '#C99459', '#DDAF72', '#EBC68C', '#F6DCA8'], '#8A5A3A', '#FFEFC9'),
  woodD: M(['#8E5C38', '#A87248', '#BE8A58', '#D0A06C', '#E0B684'], '#70452C', '#F0CFA0'),
  woodP: M(['#C79A62', '#DDB57C', '#EDCD96', '#F7E0B2', '#FDEFCD'], '#96683F', '#FFF8E2'),
  orange: M(['#A8602F', '#C47A3E', '#D99150', '#E8A968', '#F4C48A'], '#7A4326', '#FFDCAA'),
  mint: M(['#7FB3A2', '#93C6B0', '#ACD9BF', '#C3E8D0', '#DDF5E4'], '#4D7F75', '#F1FFF5'),
  mintD: M(['#5E958A', '#74AA9B', '#8ABDAB', '#A2CFBB', '#BBE0CB'], '#41706A', '#D6F2E2'),
  cream: M(['#D8C296', '#E8D6AC', '#F5E8C6', '#FBF2DA', '#FFFBEE'], '#A5824F', '#FFFFFF'),
  white: M(['#A9BFC2', '#C6D8D8', '#E2EEEB', '#F3FAF6', '#FFFFFF'], '#5F7F86', '#FFFFFF'),
  steel: M(['#7E9AA8', '#9BB4C0', '#B9CFD8', '#D6E6EB', '#F2FBFD'], '#4B6677', '#FFFFFF'),
  steelB: M(['#6E8CA2', '#8BA8BA', '#A9C3D1', '#C6DCE6', '#E4F3F8'], '#3E5A75', '#FFFFFF'),
  dark: M(['#2E3B4A', '#3A4A5B', '#4A5C6E', '#5E7284', '#8397A6'], '#222C3A', '#9FB3C0'),
  red: M(['#A33A2E', '#C24A38', '#D96047', '#E9795B', '#F59C7C'], '#7A2A27', '#FFD0B8'),
  gold: M(['#B07A32', '#CF9A44', '#E6B75C', '#F4CF7C', '#FFE7A6'], '#7F5426', '#FFF6D0'),
  leaf: M(['#4E8A52', '#64A35E', '#80BB6C', '#9FD080', '#C2E59C'], '#2F6048', '#E2F8C0'),
  terra: M(['#A85A3C', '#C27250', '#D68B66', '#E5A57F', '#F3C3A0'], '#7A3E2E', '#FFDCC0'),
  cloth: M(['#E6D3B4', '#F2E4CA', '#FAF1DE', '#FFFAEE', '#FFFFFF'], '#A98A66', '#FFFFFF'),
};
const C = hex;
export const L = { S: 300, WH: 150, div: 190, deckX: 126, deckY: 150, tileX: 126 };

export function drawShell() {
  const s = new Surf(W, H), S = L.S, WH = L.WH;
  // —— 地台侧边 ——
  render(s, [
    { f: sd.box(-8, -8, -7, S + 6, S + 6, 0), m: M(['#B98A55', '#C99A62', '#DDB37A', '#EBC88F', '#F3D7A2'], '#8A5E3C', '#FBE6BC', { tex: (x, y, z, n, c, i, j) => { const u = n[0] > .5 ? y : x; if (n[2] < .5 && rnd(Math.floor(u / 34), Math.floor(z / 2), 3) < .22 && rnd(Math.floor(u / 9), Math.floor(z), 5) < .5) return mul(c, .93); } }) },
    { f: sd.box(-8, -8, -15, S + 3, S + 3, -7), m: M(['#8D5C3C', '#9C6844', '#AD7850', '#BE8A60', '#CC9A70'], '#6B422E', '#D2A27A') },
  ], { zmax: 2, zmin: -18 });

  // —— 地板 ——
  const pal = ['#F3DDB0', '#EFD6A6', '#F6E3BA', '#EBD09E', '#F1DAAC'].map(c => C(c));
  const seam = C('#D8B585'), joint = C('#CDA676'), lite = C('#FCEFD2'), dk = C('#E0C293');
  floorQuad(s, 0, 0, S, S, 0, (x, y) => {
    const w = 16, p = Math.floor(x / w), lx = x - p * w, off = rnd(p, 0, 1) * 90, yy = y + off, seg = Math.floor(yy / 82), ly = yy - seg * 82;
    if (lx < 1) return seam; if (ly < 1) return joint;
    let c = pal[Math.floor(rnd(p, seg, 2) * 5)];
    if (lx < 2) return mix(c, lite, .55);
    const g = rnd(p * 16 + Math.floor(lx), Math.floor((yy + rnd(p, Math.floor(lx), 7) * 13) / 13), 4);
    if (g < .055) c = lite; else if (g < .11) c = dk;
    return c;
  });
  // —— 浴室瓷砖 ——
  const t0 = C('#E3F2EE'), t1 = C('#D2E9EA'), tg = C('#F6FCF9'), td = C('#9CC9D2'), td2 = C('#B9DCE0');
  floorQuad(s, 0, L.div, L.tileX, S, 0, (x, y) => {
    const g = 14, u = x / g, v = (y - L.div) / g, iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv;
    if (fu < .09 || fv < .09) return tg;
    const chk = (iu + iv) & 1, dd = Math.abs(fu - .54) + Math.abs(fv - .54);
    if (chk) { if (dd < .2) return td; if (dd < .34) return td2; }
    const c = chk ? t1 : t0; return fu + fv < .5 ? mix(c, tg, .5) : c;
  });
  // 瓷砖与木地板的收边条
  floorQuad(s, L.tileX - 2, L.div, L.tileX, S, 0, () => C('#C9A270')); floorQuad(s, 0, L.div - 2, L.tileX, L.div, 0, () => C('#D9B481'));
  // —— 露台 ——
  const dp = ['#D9A777', '#D19D6C', '#DFB083', '#CC9766', '#D6A372'].map(c => C(c)), ds = C('#A9714A'), dl = C('#EBC59B'), dd2 = C('#C08A5B');
  floorQuad(s, L.deckX, L.deckY, S, S, 0, (x, y) => {
    const w = 13, p = Math.floor((x - L.deckX) / w), lx = x - L.deckX - p * w, yy = y + rnd(p, 3, 1) * 60, seg = Math.floor(yy / 96), ly = yy - seg * 96;
    if (lx < 1) return ds; if (ly < 1) return dd2; let c = dp[Math.floor(rnd(p, seg, 9) * 5)]; if (lx < 2) return mix(c, dl, .6);
    const g = rnd(p * 13 + Math.floor(lx), Math.floor((yy + rnd(p, Math.floor(lx), 7) * 13) / 14), 6); if (g < .06) c = dl; else if (g < .12) c = dd2; return c;
  });
  floorQuad(s, L.deckX - 2, L.deckY, L.deckX, S, 0, () => C('#8F5E3E')); floorQuad(s, L.deckX - 2, L.deckY - 2, S, L.deckY, 0, () => C('#9C6844'));

  // —— 左墙 ——
  const strip = (u, a, b, c) => { const k = ((u % 14) + 14) % 14; return k < 1 ? a : k < 2.5 ? b : c; };
  wallL(s, 0, L.div, 0, WH, (y, z) => {
    if (z < 78 && z > 42) { // 操作台后面的薄荷小方砖
      const g = 9, u = y / g, v = z / g, fu = u - Math.floor(u), fv = v - Math.floor(v); if (fu < .13 || fv < .12) return C('#E6F3E2'); const r = rnd(Math.floor(u), Math.floor(v), 8); return r < .18 ? C('#C8E3CC') : r > .85 ? C('#AED2BA') : C('#BADAC3');
    }
    if (z >= 78 && z < 81) return z > 80 ? C('#FDF3D5') : C('#D9B47E');
    const c = strip(y, C('#F1E1B8'), C('#FBF1D4'), C('#F8EBC8')); return z > WH - 10 ? mix(c, C('#E2C592'), .35) : c;
  });
  wallL(s, L.div, S, 0, WH, (y, z) => {
    const g = 12, u = (y - L.div) / g, v = z / g, fu = u - Math.floor(u), fv = v - Math.floor(v);
    if (z < 5) return z > 4 ? C('#F2FBF7') : C('#A9D0D0'); if (fu < .1 || fv < .09) return C('#E6F6F1');
    const r = rnd(Math.floor(u), Math.floor(v), 11); let c = r < .16 ? C('#C9E8E2') : r > .86 ? C('#ABD6D3') : C('#BBE0DB'); if (fu < .28 && fv > .74) c = mix(c, C('#FFFFFF'), .5); return z > WH - 9 ? mix(c, C('#8FBFC0'), .35) : c;
  });
  // —— 右墙 ——
  wallR(s, 0, S, 0, WH, (x, z) => {
    if (z < 52) { const g = 11, u = x / g, v = z / g, fu = u - Math.floor(u), fv = v - Math.floor(v); if (z < 5) return z > 4 ? C('#EAF5E2') : C('#8DB9A2'); if (fu < .1 || fv < .1) return C('#D6EAD5'); const r = rnd(Math.floor(u), Math.floor(v), 21); return r < .16 ? C('#B5D6BE') : r > .86 ? C('#98C2A9') : C('#A6CDB3'); }
    if (z < 56) return z > 55 ? C('#FFF3CF') : z > 53 ? C('#E3BC84') : C('#B98A57');
    const c = strip(x, C('#EBD9AE'), C('#F8EDCF'), C('#F5E6C2')); return z > WH - 10 ? mix(c, C('#D9B985'), .35) : c;
  });
  // 墙角与踢脚的阴影
  wallL(s, 0, 7, 0, WH, (y) => pack(150, 100, 60, 34 - y * 4)); wallR(s, 0, 9, 0, WH, (x) => pack(150, 100, 60, 46 - x * 4 | 0));
  shadow(s, (x, y) => x < 0 || y < 0 ? 0 : clamp(1 - x / 9, 0, 1) * .8 + clamp(1 - y / 9, 0, 1) * .8, 0, 0, S, S, .86);
  // —— 木梁与立柱 ——
  const w = MAT.wood;
  render(s, [
    { f: sd.box(-9, -9, WH, 0, S + 1, WH + 7), m: w, id: 1 }, { f: sd.box(-9, -9, WH, S + 1, 0, WH + 7), m: w, id: 1 },
  ], { zmax: 162, zmin: 140, bb: [0, 0, W, H] });
  render(s, [{ f: sd.box(-9, S, -7, 1, S + 9, WH + 9, 1), m: w }], { zmax: 166, zmin: -10, bb: bbOf(-9, S, -8, 1, S + 9, WH + 9) });
  render(s, [{ f: sd.box(S, -9, -7, S + 9, 1, WH + 9, 1), m: w }], { zmax: 166, zmin: -10, bb: bbOf(S, -9, -8, S + 9, 1, WH + 9) });
  // 墙角立柱、右墙分隔柱、浴室分隔柱
  render(s, [{ f: sd.box(-1, -1, 0, 4, 4, WH), m: w }], { zmax: 160, zmin: -1, bb: bbOf(0, 0, 40, 4, 4, WH + 3) });
  render(s, [{ f: sd.box(108, -2, 0, 115, 4, WH), m: w }], { zmax: 160, zmin: -1, bb: bbOf(108, 0, 0, 115, 4, WH) });
  render(s, [{ f: sd.box(-2, L.div - 4, 0, 4, L.div + 3, WH), m: w }], { zmax: 160, zmin: -1, bb: bbOf(0, L.div - 4, 0, 4, L.div + 3, WH) });
  return s;
}
