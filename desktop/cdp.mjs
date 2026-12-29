// 小工具：连上正在运行的程序，执行代码、模拟鼠标、截图
import fs from 'node:fs';
export const targets = async port => (await (await fetch(`http://127.0.0.1:${port}/json`)).json());
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function attach(url) { const ws = new WebSocket(url); await new Promise((a, b) => { ws.onopen = a; ws.onerror = b; }); let id = 0; const wait = new Map(), ev = []; ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const [a, b] = wait.get(d.id); wait.delete(d.id); d.error ? b(new Error(JSON.stringify(d.error))) : a(d.result); } else ev.push(d); };
  const send = (method, params = {}) => new Promise((a, b) => { wait.set(++id, [a, b]); ws.send(JSON.stringify({ id, method, params })); });
  return { send, ev, close: () => ws.close(), eval: async e => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; }, mouse: (type, x, y, o = {}) => send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' && !o.buttons ? 'none' : 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, ...o }), shot: async (f, o = {}) => fs.writeFileSync(f, Buffer.from((await send('Page.captureScreenshot', { format: 'png', ...o })).data, 'base64')) }; }
