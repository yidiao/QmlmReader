#!/usr/bin/env node
/* 把 _research/calendar-2026/entries.json 并入 data/history-events.js（只增，不改既有条目）
 * 用法：
 *   node _tools/atlas-batch/patch-calendar-2026.cjs --dry
 *   node _tools/atlas-batch/patch-calendar-2026.cjs
 * 规则：
 *   1) 按 (date,year,title) 去重，已存在则跳过；
 *   2) 插入位置按"月内日期顺序"：放在第一条日期大于它的既有条目之前，不动既有相对次序；
 *   3) 写入后重新 require 校验条数与新增条目，失败即 exit 1。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const TARGET = path.join(ROOT, 'data', 'history-events.js');
const SRC = path.join(ROOT, (process.argv.find(x => x.startsWith('--src=')) || '').split('=')[1] || '_research/calendar-2026/entries.json');
const dry = process.argv.includes('--dry');

const entries = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const before = require(TARGET);
const countBefore = Object.values(before).reduce((n, a) => n + a.length, 0);

const existing = new Set();
for (const mo of Object.keys(before)) for (const e of before[mo]) existing.add(`${e.date}|${e.year}|${e.title}`);
const add = entries.filter(e => !existing.has(`${e.date}|${e.year}|${e.title}`));
if (!add.length) { console.log('没有新增条目（全部已存在）'); process.exit(0); }

const dayOf = d => Number((d.match(/月(\d+)日/) || [0, 0])[1]);
const esc = s => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
const ser = e => `        {date:"${esc(e.date)}",year:${e.year},title:"${esc(e.title)}",category:"${e.category}",nature:"${e.nature}",desc:"${esc(e.desc)}"},`;

let text = fs.readFileSync(TARGET, 'utf8');
const byMonth = new Map();
for (const e of add) {
  const m = Number(e.date.match(/^(\d+)月/)[1]);
  if (!byMonth.has(m)) byMonth.set(m, []);
  byMonth.get(m).push(e);
}

for (const [m, list] of byMonth) {
  const blockRe = new RegExp(`(\\n    ${m}: \\[\\n)([\\s\\S]*?)(\\n    \\],)`);
  const mt = text.match(blockRe);
  if (!mt) { console.error(`找不到 ${m} 月块`); process.exit(1); }
  let lines = mt[2].split('\n');
  for (const e of list.sort((a, b) => dayOf(a.date) - dayOf(b.date))) {
    const line = ser(e);
    const d = dayOf(e.date);
    let idx = lines.findIndex(l => {
      const mm = l.match(/\{date:"(\d+)月(\d+)日"/);
      return mm && Number(mm[2]) > d;
    });
    if (idx < 0) idx = lines.length;
    lines.splice(idx, 0, line);
    console.log(`+ ${m}月 ${e.date} ${e.year} ${e.title}`);
  }
  text = text.replace(blockRe, `${mt[1]}${lines.join('\n')}${mt[3]}`);
}

if (dry) { console.log(`[dry] 将新增 ${add.length} 条（现有 ${countBefore} 条）`); process.exit(0); }
fs.writeFileSync(TARGET, text);

// 校验：新进程重新加载
delete require.cache[require.resolve(TARGET)];
const after = require(TARGET);
const countAfter = Object.values(after).reduce((n, a) => n + a.length, 0);
if (countAfter !== countBefore + add.length) { console.error(`条数不符：${countBefore} + ${add.length} != ${countAfter}`); process.exit(1); }
for (const e of add) {
  if (!after[String(Number(e.date.match(/^(\d+)月/)[1]))].some(x => x.title === e.title && x.year === e.year)) {
    console.error('新增条目未落盘：' + e.title); process.exit(1);
  }
}
console.log(`OK：${countBefore} -> ${countAfter}（+${add.length}）`);