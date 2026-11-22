#!/usr/bin/env node
/* 枢纽页取回 + 链接抽取：用于发现真实可用入口（例：marxists 中文文库的栏目真实路径）
 * 用法：node _research/source-probe/hub.cjs <name> <url> [filterRegex]
 * 产物：_research/source-probe/hubs/<name>.html / .txt；stdout 打印匹配链接（href | text）
 */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const dir = path.join(root, '_research', 'source-probe', 'hubs');
fs.mkdirSync(dir, { recursive: true });
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36';

function textOf(h) {
  return h.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim();
}

(async () => {
  const [, , name, url, filter] = process.argv;
  const ctl = new AbortController();
  const to = setTimeout(() => ctl.abort(), 15000);
  const r = await fetch(url, { redirect: 'follow', signal: ctl.signal, headers: { 'User-Agent': UA, 'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8' } });
  clearTimeout(to);
  const buf = Buffer.from(await r.arrayBuffer());
  const html = buf.toString('utf8');
  fs.writeFileSync(path.join(dir, name + '.html'), buf);
  const txt = textOf(html);
  fs.writeFileSync(path.join(dir, name + '.txt'), txt);
  console.log('[hub] ' + r.status + ' ' + buf.length + 'B ' + r.url);
  console.log('[hub] text head: ' + txt.slice(0, 400));
  const re = /<a\b[^>]*href\s*=\s*["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  const seen = new Set(); const out = [];
  let m;
  while ((m = re.exec(html)) !== null) {
    const href = m[1]; const label = textOf(m[2]);
    if (!filter || new RegExp(filter).test(href + ' ' + label)) {
      const key = href + '|' + label;
      if (!seen.has(key)) { seen.add(key); out.push(href + ' | ' + label.slice(0, 60)); }
    }
  }
  console.log('[links] ' + out.length);
  console.log(out.slice(0, 120).join('\n'));
})();