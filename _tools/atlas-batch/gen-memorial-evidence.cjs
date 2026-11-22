#!/usr/bin/env node
/* 由 data/international/memorials.json + 本地 raw 生成 _research/memorial-m3/evidence.md
 * 证据卡：每条给 出处处 / 链接 / sha256 / 本地档 / 原文上下文（excerpt 前后各取 60 字） */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data', 'international', 'memorials.json'), 'utf8'));

function ctx(txt, needle, pad = 60) {
  const i = txt.indexOf(needle);
  if (i < 0) return needle;
  const s = Math.max(0, i - pad), e = Math.min(txt.length, i + needle.length + pad);
  return (s > 0 ? '…' : '') + txt.slice(s, e).replace(/\s+/g, ' ').trim() + (e < txt.length ? '…' : '');
}

const L = [];
L.push('# M3 纪念 · 证据卡（非敏感第一批）');
L.push('');
L.push(`生成时间：${new Date().toISOString().slice(0, 19).replace('T', ' ')}　条目数：${data.items.length}`);
L.push('');
L.push('来源体例：人民网·党史频道「为了民族复兴·英雄烈士谱」专栏（转载人民日报 / 新华社 / 光明日报 原发稿）。');
L.push('抓取口径：只收「普通人 / 无名群体 / 基层工作者」；将帅与知名人物不在此批。每条 excerpt 与 quote 已用脚本在本地 raw 中逐字校验。');
L.push('');
L.push('| # | 姓名 | 生卒 | 身份 | 出处处 | 版次 |');
L.push('|---|---|---|---|---|---|');
data.items.forEach((it, i) => {
  L.push(`| ${i + 1} | ${it.name} | ${it.years} | ${it.identity} | ${it.source.outlet} ${it.source.date} | ${it.source.page || '—'} |`);
});
L.push('');

data.items.forEach((it, i) => {
  const txt = fs.readFileSync(path.join(root, it.source.local), 'utf8');
  L.push(`## ${i + 1}. ${it.name}（${it.years}）`);
  L.push('');
  L.push(`- 原文标题：${(txt.split(/\r?\n/).find(l => l.includes('原标题')) || '').replace(/^原标题：/, '').replace(/（为了民族复兴·英雄烈士谱）/, '') || it.name + '：' + it.quote}`);
  L.push(`- 来源：${it.source.outlet}　${it.source.date}${it.source.page ? '　' + it.source.page : ''}`);
  L.push(`- URL：${it.source.url}`);
  L.push(`- SHA-256：\`${it.source.sha256}\``);
  L.push(`- 本地档：\`${it.source.local}\``);
  L.push(`- 字段 digest：desc=${it.desc.length}字 / quote=${it.quoteKind}`);
  L.push('');
  L.push('**原文上下文（事实句）**');
  L.push('');
  L.push('> ' + ctx(txt, it.excerpt));
  L.push('');
  L.push('**原文上下文（引文句）**');
  L.push('');
  L.push('> ' + (it.quoteKind === '标题概括' ? '（本条无原文引文，quote 采用该篇标题概括，已标 quoteKind=标题概括）' : ctx(txt, it.quote)));
  L.push('');
  L.push('**落库字段**');
  L.push('');
  L.push('```json');
  L.push(JSON.stringify({ name: it.name, alias: it.alias, years: it.years, place: it.place, identity: it.identity, desc: it.desc, quote: it.quote, quoteKind: it.quoteKind, quoteNote: it.quoteNote }, null, 1));
  L.push('```');
  L.push('');
});

const out = path.join(root, '_research', 'memorial-m3', 'evidence.md');
fs.writeFileSync(out, L.join('\n'));
console.log(`wrote ${data.items.length} evidence cards -> _research/memorial-m3/evidence.md (${L.join('\n').length} chars)`);