// 打包：画素材 → 拼图集 → 合成一个可以直接双击打开的网页。node build.mjs [xiaodong|manqu]，不写就两个都打
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { buildAtlas } from './art/build-atlas.mjs';
export const SKINS = { xiaodong: { name: '一颗小冻', body: 'jelly', test: 'test.html' }, manqu: { name: '一条满区', body: 'manqu', test: 'test-manqu.html' } };
const R = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8'), W = (f, s) => fs.writeFileSync(new URL(f, import.meta.url), s);
function build(k) {
  const q = SKINS[k], { png, meta } = buildAtlas(k), js = ['theme-' + k, q.body, ...(k === 'manqu' ? ['forms'] : []), 'base', 'audio', 'scene', 'pet', 'game', 'overlay', 'main'].map(n => R(`./src/${n}.js`)).join('\n'), data = `const META=${JSON.stringify(meta)},ATLAS_SRC="data:image/png;base64,${png.toString('base64')}";\n`;
  new Function(data + js); const html = R('./src/index.html').replace('/*TITLE*/', q.name), out = html.replace('/*GAME*/', () => `(()=>{'use strict';\n${data}${js}\n})();`); W(`./${q.name}.html`, out); if (fs.existsSync(new URL('./test/hooks.js', import.meta.url))) W(`./test/${q.test}`, html.replace('/*GAME*/', () => `const TESTING=1;(()=>{'use strict';\n${data}${js}\n})();\n${R('./test/hooks.js')}`)); console.log(q.name + '.html', (out.length / 1024 | 0) + ' KB');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const k = process.argv[2]; if (k) build(k); else for (const s of Object.keys(SKINS)) execFileSync('node', [fileURLToPath(import.meta.url), s], { stdio: 'inherit' }); }
