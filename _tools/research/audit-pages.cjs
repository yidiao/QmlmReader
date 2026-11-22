#!/usr/bin/env node
/* 陈旧硬编码页面审计：扫描非 articles 的页面，报告
 *  1) 是否引用数据源（data/*.json、js/site-data.js 等）
 *  2) 占位/未完成标记及行号
 *  3) 疑似写死的计数（N 条/N 篇/N 人/N 张/N 则/N 首/N 位）
 *  4) 页面内联大数组（>=6 项，疑似内容硬编码）
 * 用法：node _tools/research/audit-pages.cjs [--json]
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const HTML = path.join(ROOT, 'html');

const SKIP_DIRS = new Set(['articles']);           /* 1291 篇正文页由 data/articles 生成 */
const DATA_RE = /(data\/|\.\.\/\.\.\/data\/|js\/site-data\.js|site-data\.js|window\.__[A-Z_]+__|fetch\(['"][^'"]*\.json)/;
const PLACEHOLDER_RE = /(待补充|待完善|待定|敬请期待|开发中|施工中|即将上线|暂无数据|示例数据|占位|TODO|FIXME|未完待续|敬请关注)/;
const COUNT_RE = /([>\s（(])(\d{1,4})\s*(条|篇|人|张|则|首|位|种|部)(?=[\s<，。、）)])/g;

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (/\.(html|js)$/.test(name)) out.push(p);
  }
  return out;
}

const files = walk(HTML).filter(f => !SKIP_DIRS.has(path.relative(HTML, f).split(path.sep)[0]));
const rows = [];
for (const f of files) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  const src = fs.readFileSync(f, 'utf8');
  const lines = src.split('\n');
  const dataRefs = [...new Set((src.match(new RegExp(DATA_RE, 'g')) || []))].slice(0, 5);
  const placeholders = [];
  lines.forEach((l, i) => { if (PLACEHOLDER_RE.test(l)) placeholders.push({ line: i + 1, text: l.trim().slice(0, 90) }); });
  const counts = [];
  let m;
  COUNT_RE.lastIndex = 0;
  while ((m = COUNT_RE.exec(src)) !== null) {
    const before = src.slice(Math.max(0, m.index - 40), m.index).replace(/\s+/g, ' ');
    counts.push({ n: m[2] + m[3], ctx: before.slice(-32) });
    if (counts.length >= 8) break;
  }
  const bigArrays = (src.match(/\[\s*(['"][^'"]{2,40}['"]\s*,\s*){5,}/g) || []).length;
  rows.push({ rel, kb: +(Buffer.byteLength(src) / 1024).toFixed(1), dataRefs: dataRefs.length, dataRefsList: dataRefs, placeholders: placeholders.length, placeholderLines: placeholders.slice(0, 4), counts: counts.length, countSamples: counts.slice(0, 4), bigArrays });
}

if (process.argv.includes('--json')) { console.log(JSON.stringify(rows, null, 1)); process.exit(0); }

const html = rows.filter(r => r.rel.endsWith('.html'));
console.log('页面/脚本文件：' + html.length + '\n');
const byDir = {};
for (const r of html) { const d = r.rel.split('/')[1] || '(root)'; (byDir[d] = byDir[d] || []).push(r); }
for (const [d, list] of Object.entries(byDir)) {
  console.log('## ' + d + '  (' + list.length + ')');
  for (const r of list) {
    const flags = [];
    if (!r.dataRefs) flags.push('无数据源');
    if (r.placeholders) flags.push('占位×' + r.placeholders);
    if (r.counts) flags.push('写死计数×' + r.counts);
    if (r.bigArrays) flags.push('内联大数组×' + r.bigArrays);
    console.log('  ' + r.rel.replace('html/', '') + '  [' + r.kb + 'KB]  ' + (flags.join(' | ') || 'ok'));
  }
  console.log('');
}