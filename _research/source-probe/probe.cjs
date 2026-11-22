#!/usr/bin/env node
/* 来源可达性探测（资料抓取账本专用，比 fetch.cjs 轻：不落原始证据，只测可达性）
 * 用法：
 *   node _research/source-probe/probe.cjs <url> [<url> ...]        # 命令行直测
 *   node _research/source-probe/probe.cjs --list=file.tsv          # 每行 name<TAB>url
 *   node _research/source-probe/probe.cjs --list=file.tsv --out=tag
 * 产物：
 *   _research/source-probe/probe-results.tsv（追加）字段：
 *   ts  name  status  bytes  ms  content-type  finalUrl  title
 * 说明：
 *   - 单 URL 9s 超时、不重试（可达性快测；内容抓取仍走 _tools/research/fetch.cjs）
 *   - 403/404/429 原样记录，不判定"不可用"，由人工判断是否换镜像/换入口
 *   - title 取 <title> 或正文首 80 字，用于确认页面身份而不是错误页
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const outDir = path.join(root, '_research', 'source-probe');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, process.argv.find(a => a.startsWith('--out=')) ? 'probe-' + process.argv.find(a => a.startsWith('--out=')).split('=')[1] + '.tsv' : 'probe-results.tsv');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36';

function textOf(html) {
  const t = html.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/\s+/g, ' ').trim();
  return t;
}

async function probe(name, url) {
  const t0 = Date.now();
  let status = 0, bytes = 0, ctype = '', finalUrl = '', title = '', note = '';
  try {
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 9000);
    const r = await fetch(url, { redirect: 'follow', signal: ctl.signal, headers: { 'User-Agent': UA, 'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8' } });
    clearTimeout(to);
    const buf = Buffer.from(await r.arrayBuffer());
    status = r.status; bytes = buf.length; ctype = (r.headers.get('content-type') || '').split(';')[0]; finalUrl = r.url;
    const body = buf.slice(0, 400000).toString('utf8');
    const m = body.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    title = (m ? m[1] : '').replace(/\s+/g, ' ').trim().slice(0, 60) || textOf(body).slice(0, 80);
  } catch (e) {
    note = String(e && e.message || e).slice(0, 50);
    status = 'ERR';
  }
  const ms = Date.now() - t0;
  const row = [new Date().toISOString(), name, status, bytes, ms + 'ms', ctype, finalUrl, (title || note).replace(/\t/g, ' ')].join('\t');
  fs.appendFileSync(outFile, row + '\n');
  console.log(row);
}

(async () => {
  const listArg = process.argv.find(a => a.startsWith('--list='));
  const pairs = [];
  if (listArg) {
    const lines = fs.readFileSync(path.resolve(root, listArg.split('=')[1]), 'utf8').split(/\r?\n/).filter(Boolean);
    for (const l of lines) {
      if (l.startsWith('#')) continue;
      const [name, url] = l.split('\t');
      if (name && url) pairs.push([name.trim(), url.trim()]);
    }
  } else {
    process.argv.slice(2).filter(a => !a.startsWith('--')).forEach((u, i) => pairs.push(['u' + i, u]));
  }
  if (!pairs.length) { console.error('no urls'); process.exit(2); }
  for (const [n, u] of pairs) await probe(n, u);
})();