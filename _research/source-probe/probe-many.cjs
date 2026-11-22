#!/usr/bin/env node
/* 并发可达性探测（资料抓取账本用）
 * 用法：node _research/source-probe/probe-many.cjs --list=file.tsv [--out=tag] [--conc=6]
 * 列表行：name<TAB>url  （# 开头为注释）
 * 产物：_research/source-probe/probe-<tag>.tsv（ts name status bytes ms ctype finalUrl title|err）
 */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const outDir = path.join(root, '_research', 'source-probe');
const argOf = k => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=').slice(1).join('=') : ''; };
const listFile = argOf('list');
const tag = argOf('out') || 'many';
const conc = parseInt(argOf('conc') || '6', 10);
const outFile = path.join(outDir, 'probe-' + tag + '.tsv');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36';

function textOf(h) {
  return h.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim();
}

async function probe(name, url) {
  const t0 = Date.now();
  let status = 0, bytes = 0, ctype = '', finalUrl = '', title = '', note = '';
  try {
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 10000);
    const r = await fetch(url, { redirect: 'follow', signal: ctl.signal, headers: { 'User-Agent': UA, 'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8' } });
    clearTimeout(to);
    const buf = Buffer.from(await r.arrayBuffer());
    status = r.status; bytes = buf.length; ctype = (r.headers.get('content-type') || '').split(';')[0]; finalUrl = r.url;
    const body = buf.slice(0, 300000).toString('utf8');
    const m = body.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    title = (m ? m[1].replace(/\s+/g, ' ').trim() : '') || textOf(body).slice(0, 70);
  } catch (e) { status = 'ERR'; note = String(e && e.message || e).slice(0, 40); }
  return [new Date().toISOString(), name, status, bytes, (Date.now() - t0) + 'ms', ctype, finalUrl, (title || note).replace(/\t/g, ' ')].join('\t');
}

(async () => {
  const lines = fs.readFileSync(path.resolve(root, listFile), 'utf8').split(/\r?\n/).filter(l => l.trim() && !l.startsWith('#'));
  const pairs = lines.map(l => l.split('\t')).filter(p => p.length >= 2 && p[0].trim() && p[1].trim());
  let idx = 0;
  const results = new Array(pairs.length);
  async function worker() {
    while (idx < pairs.length) {
      const i = idx++;
      results[i] = await probe(pairs[i][0].trim(), pairs[i][1].trim());
      console.log(results[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(conc, pairs.length) }, worker));
  fs.writeFileSync(outFile, results.join('\n') + '\n');
  console.log('\n== wrote ' + outFile + ' (' + pairs.length + ' urls) ==');
})();