#!/usr/bin/env node
/* 研究取数助手：带重试的抓取 + 原文落盘 + 纯文本提取。
 * 用法：
 *   node _tools/research/fetch.cjs <url> <outName> [--chars=3000]
 * 产物：
 *   _research/raw/<outName>.html  原始响应（证据）
 *   _research/raw/<outName>.txt   去标签纯文本（便于检索/引用）
 *   _research/raw/<outName>.meta.json  {url, status, bytes, fetchedAt, sha256}
 * 说明：本机网络不稳定，默认重试 8 次、间隔 2s；失败也把最后一次状态写入 meta，退出码 1。
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const [, , url, outName, ...rest] = process.argv;
if (!url || !outName) {
  console.error('usage: node _tools/research/fetch.cjs <url> <outName> [--chars=N] [--post=file]');
  process.exit(2);
}
const charsArg = (rest.find(a => a.startsWith('--chars=')) || '--chars=3000').split('=')[1];
const postArg = (rest.find(a => a.startsWith('--post=')) || '').split('=')[1];

const root = path.resolve(__dirname, '..', '..');
const rawDir = path.join(root, '_research', 'raw');
fs.mkdirSync(rawDir, { recursive: true });

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36';

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/* 编码嗅探：人民网党史频道等老页面是 GBK/GB2312，按 UTF-8 解码会乱码 */
function sniffCharset(buf) {
  const head = buf.slice(0, 4096).toString('latin1');
  const m = /charset\s*=\s*["']?([\w-]+)/i.exec(head);
  return (m && m[1] ? m[1] : 'utf-8').toLowerCase();
}
function decodeBody(buf) {
  const cs = sniffCharset(buf);
  const label = (cs === 'gb2312' || cs === 'gbk' || cs === 'gb18030') ? 'gbk' : cs;
  try { return new TextDecoder(label).decode(buf); } catch (e) { return buf.toString('utf8'); }
}

async function once() {
  const opts = { headers: { 'User-Agent': UA, 'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8' }, redirect: 'follow' };
  if (postArg) {
    opts.method = 'POST';
    opts.body = fs.readFileSync(path.resolve(root, postArg));
    opts.headers['Content-Type'] = 'application/x-www-form-urlencoded';
  }
  const res = await fetch(url, opts);
  const buf = Buffer.from(await res.arrayBuffer());
  return { status: res.status, buf };
}

function htmlToText(h) {
  h = h.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  h = h.replace(/<\/(p|div|li|tr|h[1-6]|br|section|article|blockquote|td)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '');
  const ent = { '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&ldquo;': '“', '&rdquo;': '”', '&mdash;': '—', '&hellip;': '…', '&middot;': '·' };
  Object.entries(ent).forEach(([k, v]) => { h = h.split(k).join(v); });
  h = h.replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&#x([0-9a-f]+);/gi, (_, d) => String.fromCodePoint(parseInt(d, 16)));
  return h.split('\n').map(s => s.replace(/[ \t\u00a0]+/g, ' ').trim()).filter(Boolean).join('\n');
}

(async () => {
  let last = null;
  for (let i = 1; i <= 8; i++) {
    try {
      const r = await once();
      last = r;
      if (r.status >= 200 && r.status < 300) break;
      if (r.status === 403 || r.status === 404 || r.status === 410) break; // 明确状态不重试
    } catch (e) {
      last = { status: 0, err: String(e && e.message || e) };
    }
    await sleep(1500 + i * 500);
  }
  const meta = { url, status: last && last.status, fetchedAt: new Date().toISOString() };
  if (last && last.buf) {
    const html = decodeBody(last.buf);
    const txt = htmlToText(html);
    fs.writeFileSync(path.join(rawDir, outName + '.html'), last.buf);
    fs.writeFileSync(path.join(rawDir, outName + '.txt'), txt);
    meta.bytes = last.buf.length;
    meta.sha256 = crypto.createHash('sha256').update(last.buf).digest('hex');
    meta.textChars = txt.length;
    fs.writeFileSync(path.join(rawDir, outName + '.meta.json'), JSON.stringify(meta, null, 1));
    console.log(`[fetch] ${meta.status} ${meta.bytes}B text=${txt.length} -> _research/raw/${outName}.{html,txt}`);
    const n = parseInt(charsArg, 10) || 3000;
    console.log('----- TEXT HEAD -----');
    console.log(txt.slice(0, n));
  } else {
    fs.writeFileSync(path.join(rawDir, outName + '.meta.json'), JSON.stringify(meta, null, 1));
    console.error(`[fetch] FAILED ${JSON.stringify(meta)}`);
    process.exit(1);
  }
})();
