/* 极简 CDP 客户端（Node 22+ 内置 WebSocket）
 * 用法：
 *   node _tools/research/cdp.cjs eval "<js expression>" [--target=<id>] [--port=9222]
 *   node _tools/research/cdp.cjs shot <out.png> [--target=<id>] [--full]
 *   node _tools/research/cdp.cjs errors [--target=<id>]        # 打印 console/log 错误
 *   node _tools/research/cdp.cjs nav <url> [--target=<id>]     # 导航并等待加载
 * 注意：eval 的表达式在页面上下文执行，返回值以 JSON 打印（需可序列化）。
 */
const fs = require('fs');

const argv = process.argv.slice(2);
const cmd = argv[0];
const opt = k => {
  const hit = argv.find(a => a.startsWith('--' + k + '='));
  return hit ? hit.split('=').slice(1).join('=') : undefined;
};
const flag = k => argv.includes('--' + k);
const PORT = opt('port') || '9222';
const TARGET = opt('target');

async function listTargets() {
  const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
  return r.json();
}

async function pickTarget() {
  const list = await listTargets();
  const pages = list.filter(t => t.type === 'page' && /^https?:/.test(t.url));
  if (TARGET) {
    const t = pages.find(p => p.id === TARGET);
    if (!t) throw new Error('target not found: ' + TARGET);
    return t;
  }
  const t = pages.find(p => p.url.includes('international')) || pages[0];
  if (!t) throw new Error('no page target');
  return t;
}

function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let id = 0;
    const pending = new Map();
    const events = [];
    ws.addEventListener('open', () => resolve({ ws, send, events }));
    ws.addEventListener('error', e => reject(new Error('ws error')));
    ws.addEventListener('message', ev => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result);
      } else if (msg.method) {
        events.push(msg);
      }
    });
    function send(method, params) {
      const mid = ++id;
      return new Promise((res, rej) => {
        pending.set(mid, { res, rej });
        ws.send(JSON.stringify({ id: mid, method, params: params || {} }));
        setTimeout(() => { if (pending.has(mid)) { pending.delete(mid); rej(new Error('timeout ' + method)); } }, 30000);
      });
    }
  });
}

(async () => {
  const t = await pickTarget();
  const { ws, send, events } = await connect(t.webSocketDebuggerUrl);
  try {
    if (cmd === 'eval') {
      const expr = argv[1];
      await send('Runtime.enable');
      const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true });
      if (r.exceptionDetails) {
        console.error('EXCEPTION:', JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
        process.exitCode = 2;
      } else {
        console.log(JSON.stringify(r.result.value === undefined ? r.result.description : r.result.value, null, 1));
      }
    } else if (cmd === 'errors') {
      await send('Runtime.enable');
      await send('Log.enable');
      await send('Page.enable');
      if (flag('reload')) {
        await send('Page.reload', { ignoreCache: true });
      }
      await new Promise(r => setTimeout(r, 6000));
      const bad = events.filter(e =>
        (e.method === 'Log.entryAdded' && ['error', 'warning'].includes(e.params.entry.level)) ||
        (e.method === 'Runtime.exceptionThrown') ||
        (e.method === 'Network.loadingFailed')
      );
      if (!bad.length) console.log('no console errors/warnings observed');
      bad.forEach(e => console.log(e.method + ' ' + JSON.stringify(e.params).slice(0, 400)));
    } else if (cmd === 'shot') {
      const out = argv[1];
      await send('Page.enable');
      const params = { format: 'png', captureBeyondViewport: !!flag('full') };
      if (flag('full')) {
        const m = await send('Page.getLayoutMetrics');
        const cs = m.cssContentSize || m.contentSize;
        params.clip = { x: 0, y: 0, width: cs.width, height: cs.height, scale: 1 };
      }
      const r = await send('Page.captureScreenshot', params);
      fs.writeFileSync(out, Buffer.from(r.data, 'base64'));
      console.log('saved', out);
    } else if (cmd === 'probe') {
      /* probe WxH "<expr>" —— 同一连接内设置视口后求值（Emulation 覆盖按会话生效，不能跨进程） */
      const [w, h] = (argv[1] || '1440x900').split('x').map(Number);
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
      await new Promise(r => setTimeout(r, 1500));
      const r3 = await send('Runtime.evaluate', { expression: argv[2] || 'JSON.stringify({w:innerWidth,h:innerHeight})', returnByValue: true, awaitPromise: true });
      console.log(JSON.stringify(r3.result.value, null, 1));
    } else if (cmd === 'viewport') {
      const [w, h] = (argv[1] || '1440x900').split('x').map(Number);
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
      await new Promise(r => setTimeout(r, 1200));
      const r2 = await send('Runtime.evaluate', { expression: 'JSON.stringify({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight})', returnByValue: true });
      console.log(r2.result.value);
    } else if (cmd === 'reset') {
      await send('Emulation.clearDeviceMetricsOverride');
      console.log('viewport reset');
    } else if (cmd === 'nav') {
      const url = argv[1];
      await send('Page.enable');
      await send('Page.navigate', { url });
      await new Promise(r => setTimeout(r, 4000));
      const r2 = await send('Runtime.evaluate', { expression: 'document.title + " | " + location.href', returnByValue: true });
      console.log(r2.result.value);
    } else {
      console.error('unknown cmd', cmd);
      process.exitCode = 1;
    }
  } finally {
    ws.close();
  }
})().catch(e => { console.error('ERR', e.message); process.exitCode = 1; });
