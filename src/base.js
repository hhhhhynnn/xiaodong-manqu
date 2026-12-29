// ===== 基础：坐标、图集、存档、像素文字 =====
const W = 660, H = 520, OX = 330, OY = 176, TAU = Math.PI * 2;
const proj = (x, y, z = 0) => [OX + x - y, OY + (x + y) / 2 - z];
const unproj = (nx, ny, z = 0) => { const a = nx - OX, b = ny - OY + z; return [b + a / 2, b - a / 2]; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const Q = new URLSearchParams(location.search), SPEED = +(Q.get('speed') || 1); // ?speed=60 仅供测试加速
let skew = 0; const T0 = Date.now(), NOW = () => skew + (SPEED === 1 ? Date.now() : T0 + (Date.now() - T0) * SPEED);
const MIN = 60e3, HOUR = 3600e3, DAY = 86400e3;
const dayKey = (t = NOW()) => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const dayNum = t => { const d = new Date(t); return Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / DAY - .5); };
const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: false }); g.imageSmoothingEnabled = false; return [c, g]; };
let ATLAS, AD, AW_;
const OBJ = META.obj, ITEM = META.item, UIR = META.ui, INFO = META.info, UINFO = META.uinfo;
const dr = (g, r, x, y, k = 1) => g.drawImage(ATLAS, r[0], r[1], r[2], r[3], x, y, r[2] * k, r[3] * k);
const alphaAt = (r, lx, ly) => { lx |= 0; ly |= 0; if (lx < 0 || ly < 0 || lx >= r[2] || ly >= r[3]) return 0; return AD[((r[1] + ly) * AW_ + r[0] + lx) * 4 + 3]; };
const hitR = (r, lx, ly, pad = 1) => { for (let j = -pad; j <= pad; j++) for (let i = -pad; i <= pad; i++) if (alphaAt(r, lx + i, ly + j) > 40) return true; return false; };
const loadAtlas = () => new Promise((ok, no) => { const im = new Image(); im.onload = () => { ATLAS = im; const [c, g] = mkc(im.width, im.height); g.drawImage(im, 0, 0); AD = g.getImageData(0, 0, im.width, im.height).data; AW_ = im.width; ok(); }; im.onerror = no; im.src = ATLAS_SRC; });

// 把图集里的"占位色"换成这只小冻的颜色
const tintCache = {}; const KEYC = [[1, 254], [2, 253], [3, 252], [4, 251], [5, 250]];
function tinted(name, pal) { const k = name + pal; if (tintCache[k]) return tintCache[k]; const r = UIR[name].r, [c, g] = mkc(r[2], r[3]); dr(g, r, 0, 0); const im = g.getImageData(0, 0, r[2], r[3]), d = im.data, R = PALS[pal].r.map(hexc); for (let i = 0; i < d.length; i += 4) if (d[i + 3] && d[i + 1] === 0 && d[i] < 6) { const q = R[d[i] - 1] || R[2]; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 238; } g.putImageData(im, 0, 0); return tintCache[k] = c; }

// 像素化文字：用系统字体小号绘制后去掉灰边
const txtCache = new Map();
/* Mac、手机上没有带点阵的宋体，小字会糊；包里带了像素字体（XDPixel）时就改用它：放大 4 倍画，再取每格中心，系统怎么平滑都不影响 */
let PXF = 0; async function loadFont() { try { const F = [...document.fonts].filter(f => /XDPixel/.test(f.family)); if (!F.length) return; const [c, g] = mkc(40, 16); g.font = '12px "SimSun","NSimSun"'; g.textBaseline = 'top'; g.fillText('满区冻', 1, 2); const d = g.getImageData(0, 0, 40, 16).data; let soft = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20 && d[i] < 235) soft++; if (soft < 3 && !Q.has('pxf')) return; await Promise.all(F.map(f => f.load())); PXF = 1; txtCache.clear(); } catch (e) { } }
function pixText4(str, size, color, bold) { const Z = 4, font = `${bold ? '700 ' : ''}${size * Z}px "XDPixel","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif`, [m, mg] = mkc(4, 4); mg.font = font; const w = Math.max(1, Math.ceil(mg.measureText(str).width / Z - .01) + 2), h = size + 4, [b, bg] = mkc(w * Z, h * Z); bg.font = font; bg.textBaseline = 'alphabetic'; bg.fillStyle = '#000'; bg.fillText(str, Z, size * Z); const s = bg.getImageData(0, 0, w * Z, h * Z).data, [cc, g] = mkc(w, h), im = g.createImageData(w, h), d = im.data, q = hexc(color); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * Z + 1) * w * Z + x * Z + 1, a = s[o * 4 + 3] + s[o * 4 + 7] + s[(o + w * Z) * 4 + 3] + s[(o + w * Z) * 4 + 7], i = (y * w + x) * 4; if (a > 510) { d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255; } } g.putImageData(im, 0, 0); return cc; }
function pixText(str, size = 12, color = '#6B4430', bold = false) { const k = str + '|' + size + color + bold; let c = txtCache.get(k); if (c) return c; if (PXF) { c = pixText4(str, size, color, bold); if (txtCache.size > 300) txtCache.clear(); txtCache.set(k, c); return c; } const font = `${bold ? '700 ' : ''}${size}px "SimSun","NSimSun","Songti SC","Microsoft YaHei","PingFang SC",sans-serif`; const [m, mg] = mkc(4, 4); mg.font = font; const w = Math.max(1, Math.ceil(mg.measureText(str).width) + 2); const [cc, g] = mkc(w, size + 4); g.font = font; g.textBaseline = 'top'; g.fillStyle = '#000'; g.fillText(str, 1, 2); const im = g.getImageData(0, 0, w, size + 4), d = im.data, q = hexc(color); for (let i = 0; i < d.length; i += 4) { const on = d[i + 3] > 70; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = on ? 255 : 0; } g.putImageData(im, 0, 0); if (txtCache.size > 300) txtCache.clear(); txtCache.set(k, cc); return cc; }
// 数字点阵
const DIG = { 0: '0110100110011001100110010110', 1: '0010011000100010001000100111', 2: '0110100100010010010010001111', 3: '1110000100010110000100011110', 4: '0010011010101010111100100010', 5: '1111100010001110000100011110', 6: '0110100010001110100110010110', 7: '1111000100010010001001000100', 8: '0110100110010110100110010110', 9: '0110100110010111000100010110' };
const SMALL = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001011001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111', ':': '000010000010000' };
const digits = (str, fn) => { let x = 0; for (const ch of String(str)) { const b = DIG[ch]; for (let i = 0; i < 28; i++) if (b[i] === '1') fn(x + i % 4, i / 4 | 0); x += 5; } return x - 1; };
const small = (g, str, x, y, col, k = 1) => { g.fillStyle = col; for (const ch of String(str)) { const b = SMALL[ch]; for (let i = 0; i < 15; i++) if (b[i] === '1') g.fillRect(x + i % 3 * k, y + (i / 3 | 0) * k, k, k); x += (ch === ':' ? 3 : 4) * k; } };

// ===== 存档 =====
const KEY_SAVE = typeof TESTING !== 'undefined' ? 'jelly-house-test' : THEME.save; let S; let _id = 1;
const rollColor = () => { if (THEME.oven) return 'milk'; if (Q.get('pal')) return Q.get('pal'); if (Math.random() < .035) return 'star'; return pick(['orange', 'green', 'blue', 'pink', 'purple', 'yellow', 'mint', 'red', 'cola', 'milk']); };
const FOODS = ['tomato', 'zucchini', 'apple', 'bread', 'milk', 'juice', 'mushroom', 'fish'], DRINK = { milk: 1, juice: 1, water: 1 };
const newItem = (t, loc, o = {}) => ({ id: _id++, t, st: '', loc, x: 0, y: 0, z: 0, vz: 0, ...o });
function fresh(old) {
  _id = 1; const s = { v: 1, phase: 'empty', liq: rollColor(), poured: 0, freezeAt: 0, pet: null, items: [], stockDay: 0, letterDay: 0, letter: null, reply: null, draws: [], frame: -1, forms: old && old.forms || [], flower: { st: 0, water: 0, day: 0 }, tub: 0, timer: null,
    set: old ? old.set : { music: 0, tune: 0, mute: 0, curtain: 1, lamp: 1, bulbs: 1, auto: 1, light: 0 } };
  s.items.push(newItem('knife', 'rail'), newItem('water', 'shelf'), newItem('towel', 'towelrail'), newItem('ball', 'floor', { x: 160, y: 106 }));
  if (THEME.oven) s.items.push(newItem('dough', 'board')); for (let i = 0; i < 3; i++) s.items.push(newItem('plate', 'drawer', { slot: i })); for (let i = 0; i < 3; i++) s.items.push(newItem('egg', 'eggs', { slot: i })); return s;
}
let saveOff = false; const save = () => { if (saveOff) return; try { localStorage.setItem(KEY_SAVE, JSON.stringify({ ...S, _id, savedAt: NOW() })); } catch (e) { } };
function load() { try { const s = JSON.parse(localStorage.getItem(KEY_SAVE)); if (s && s.v === 1 && !Q.has('new')) { _id = s._id; S = s; for (const i of S.items) { i.z = i.vz = 0; if (i.loc === 'held') i.loc = 'floor'; } return; } } catch (e) { } S = fresh(); }
const itemsAt = loc => S.items.filter(i => i.loc === loc), itemOf = t => S.items.find(i => i.t === t);
const isFood = i => i.t === 'egg' || FOODS.includes(i.t) || i.t === 'burnt'; const spriteOf = i => i.t === 'burnt' || i.st === 'burnt' ? 'burnt' : i.t === 'plate' ? (i.dirty ? 'plate_dirty' : 'plate') : i.t === 'water' && i.empty ? 'glass' : i.st ? i.t + '_' + i.st : i.t;
const dead = () => S.phase === 'dead', alive = () => S.phase === 'alive';
// 每天换一批食材
function restock() { const k = dayKey(); if (S.stockDay === k) return; S.stockDay = k; if (!alive()) return; S.items = S.items.filter(i => !(i.loc === 'fridge' || i.loc === 'eggs')); const pool = FOODS.slice(); for (let i = 0; i < 5; i++) { const t = i === 4 && !S.items.some(q => q.loc === 'fridge' && DRINK[q.t]) ? pick(['milk', 'juice']) : pool.splice(Math.random() * pool.length | 0, 1)[0]; S.items.push(newItem(t, 'fridge', { slot: i })); } for (let i = 0; i < 3; i++) S.items.push(newItem('egg', 'eggs', { slot: i })); }
