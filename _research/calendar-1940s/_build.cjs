// 生成 patches.json / evidence.md，并做自检
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = __dirname;

const SRC = {
  cpc: { url: 'https://www.12371.cn/2021/06/28/ARTI1624828749818652.shtml', raw: '_research/raw/cpc100.txt', label: '《中国共产党一百年大事记（1921年7月—2021年6月）》，中共中央党史和文献研究院编，共产党员网' },
  mao: { url: 'https://www.marxists.org/chinese/maozedong/marxist.org-chinese-mao-194001.htm', raw: '_research/raw/mao-194001.utf8.txt', label: '毛泽东《新民主主义论》原文及编者注，中文马克思主义文库' },
  lemo40: { url: 'https://www.dhm.de/lemo/jahreschronik/1940', raw: '_research/raw/lemo-1940.txt', label: '德国历史博物馆 LeMO 1940 年逐日大事记' },
  lemo41: { url: 'https://www.dhm.de/lemo/jahreschronik/1941', raw: '_research/raw/lemo-1941.txt', label: '德国历史博物馆 LeMO 1941 年逐日大事记' },
  lemo42: { url: 'https://www.dhm.de/lemo/jahreschronik/1942', raw: '_research/raw/lemo-1942.txt', label: '德国历史博物馆 LeMO 1942 年逐日大事记' },
  lemo43: { url: 'https://www.dhm.de/lemo/jahreschronik/1943', raw: '_research/raw/lemo-1943.txt', label: '德国历史博物馆 LeMO 1943 年逐日大事记' },
  lemo44: { url: 'https://www.dhm.de/lemo/jahreschronik/1944', raw: '_research/raw/lemo-1944.txt', label: '德国历史博物馆 LeMO 1944 年逐日大事记' },
  lemo45: { url: 'https://www.dhm.de/lemo/jahreschronik/1945', raw: '_research/raw/lemo-1945.txt', label: '德国历史博物馆 LeMO 1945 年逐日大事记' },
  hsgYalta: { url: 'https://history.state.gov/milestones/1937-1945/yalta-conf', raw: '_research/raw/hsg-yalta-conf.txt', label: '美国国务院历史文献办公室《美国外交关系里程碑：雅尔塔会议》' },
  hsgPotsdam: { url: 'https://history.state.gov/milestones/1937-1945/potsdam-conf', raw: '_research/raw/hsg-potsdam-conf.txt', label: '美国国务院历史文献办公室《美国外交关系里程碑：波茨坦会议》' },
  hsgUn: { url: 'https://history.state.gov/milestones/1937-1945/un', raw: '_research/raw/hsg-un.txt', label: '美国国务院历史文献办公室《美国外交关系里程碑：联合国的成立》' },
  hsgNuremberg: { url: 'https://history.state.gov/milestones/1945-1952/nuremberg', raw: '_research/raw/hsg-nuremberg.txt', label: '美国国务院历史文献办公室《美国外交关系里程碑：纽伦堡审判与东京审判》' },
  hsgBerlin: { url: 'https://history.state.gov/milestones/1945-1952/berlin-airlift', raw: '_research/raw/hsg-berlin-airlift.txt', label: '美国国务院历史文献办公室《美国外交关系里程碑：柏林空运》' },
  imtfe: { url: 'http://www.ibiblio.org/hyperwar/PTO/IMTFE/IMTFE-1.html', raw: '_research/raw/imtfe-1.txt', label: '《远东国际军事法庭判决书》第一章（HyperWar 全文电子版）' },
};

function norm(s) {
  return s.replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”').replace(/&lsquo;/g, '‘')
    .replace(/&rsquo;/g, '’').replace(/&mdash;/g, '—').replace(/&nbsp;/g, ' ')
    .replace(/[\s\u3000]+/g, '');
}

const rawCache = {};
function rawText(key) {
  if (rawCache[key] == null) {
    const p = path.join(ROOT, SRC[key].raw);
    rawCache[key] = fs.existsSync(p) ? norm(fs.readFileSync(p, 'utf8')) : null;
  }
  return rawCache[key];
}

// 引文校验：支持 "..." 与 "……" 省略号分段
function checkQuote(key, quote) {
  const txt = rawText(key);
  if (txt == null) return { ok: false, why: '原始文件缺失: ' + SRC[key].raw };
  const frags = norm(quote).split(/\.\.\.|……/).map(s => s.trim()).filter(s => s.length >= 6);
  if (!frags.length) return { ok: false, why: '引文过短' };
  for (const f of frags) if (!txt.includes(f)) return { ok: false, why: '未在原文中找到片段: ' + f.slice(0, 40) };
  return { ok: true };
}

// 载入数据
const patches = [].concat(
  require('./_p1940_44.cjs'),
  require('./_p1945.cjs'),
  require('./_p1946_49.cjs'),
);

// 载入现有数据
const src = fs.readFileSync(path.join(ROOT, 'data/history-events.js'), 'utf8');
const _mod = { exports: {} };
new Function('module', src + '\nmodule.exports=historyData;')(_mod);
const historyData = _mod.exports;
const all = [];
for (const m of Object.keys(historyData)) {
  historyData[m].forEach((e, i) => all.push(Object.assign({ month: +m, idx: i }, e)));
}
const byYear = y => all.filter(e => e.year === y);

const errors = [];
const warns = [];
const enumCat = ['revolution', 'war', 'political', 'person', 'culture'];
const enumNat = ['positive', 'negative', 'neutral'];
const dateRe = /^\d{1,2}月\d{1,2}日$/;
const clen = s => [...s].length;

const seenLocator = new Set();
const addTitles = new Set(all.map(e => e.title));

for (const p of patches) {
  const tag = `${p.op} ${p.year || (p.entry && p.entry.year)} ${p.date || (p.entry && p.entry.date)} ${p.title || (p.entry && p.entry.title)}`;
  // 引文校验
  if (!p.ev || !p.ev.length) errors.push(`[无证据] ${tag}`);
  for (const [k, q] of (p.ev || [])) {
    if (!SRC[k]) { errors.push(`[未知源键 ${k}] ${tag}`); continue; }
    const r = checkQuote(k, q);
    if (!r.ok) errors.push(`[引文未命中 ${k}] ${tag} :: ${r.why}`);
  }

  if (p.op === 'update') {
    const hits = byYear(p.year).filter(e => e.date === p.date && e.title === p.title);
    if (hits.length === 0) errors.push(`[定位失败] ${tag}`);
    if (hits.length > 1) errors.push(`[定位不唯一 ${hits.length}] ${tag}`);
    const key = `${p.year}|${p.date}|${p.title}`;
    if (seenLocator.has(key)) errors.push(`[重复定位] ${tag}`);
    seenLocator.add(key);
    const f = p.fields || {};
    if (f.date && !dateRe.test(f.date)) errors.push(`[日期格式] ${tag} -> ${f.date}`);
    if (f.date && !f.date.startsWith(p.date.replace(/^(\d+)月/, (m, n) => n + '月'))) {
      // 仅提示，跨月改写允许
    }
    if (f.category && !enumCat.includes(f.category)) errors.push(`[category] ${tag}`);
    if (f.nature && !enumNat.includes(f.nature)) errors.push(`[nature] ${tag}`);
    if (f.desc) {
      const n = clen(f.desc);
      if (n < 60 || n > 120) errors.push(`[desc长度 ${n}] ${tag}`);
    }
    if (!f.desc && !f.title && !f.date) errors.push(`[空更新] ${tag}`);
    // 更新后的标题不能与其它条目撞车
    if (f.title) {
      const dup = all.filter(e => e.title === f.title && !(e.year === p.year && e.date === p.date && e.title === p.title));
      if (dup.length) warns.push(`[新标题与既有条目同名] ${tag} -> ${f.title} (${dup.map(d => d.year + d.date).join(',')})`);
    }
  } else if (p.op === 'delete') {
    const hits = byYear(p.year).filter(e => e.date === p.date && e.title === p.title);
    if (hits.length === 0) errors.push(`[定位失败] ${tag}`);
    if (hits.length > 1) errors.push(`[定位不唯一 ${hits.length}] ${tag}`);
    if (!p.reason || clen(p.reason) < 10) errors.push(`[缺删除理由] ${tag}`);
  } else if (p.op === 'add') {
    const e = p.entry || {};
    if (!dateRe.test(e.date || '')) errors.push(`[add日期格式] ${tag}`);
    if (!enumCat.includes(e.category)) errors.push(`[add category] ${tag}`);
    if (!enumNat.includes(e.nature)) errors.push(`[add nature] ${tag}`);
    const n = clen(e.desc || '');
    if (n < 60 || n > 120) errors.push(`[add desc长度 ${n}] ${tag}`);
    if (addTitles.has(e.title)) errors.push(`[add 标题重复] ${tag}`);
    addTitles.add(e.title);
    if (!(e.year >= 1940 && e.year <= 1949)) errors.push(`[add 年份越界] ${tag}`);
  } else {
    errors.push(`[未知 op] ${tag}`);
  }
}

// 输出 patches.json
const out = patches.map(p => {
  if (p.op === 'update') return { op: 'update', year: p.year, date: p.date, title: p.title, fields: p.fields };
  if (p.op === 'delete') return { op: 'delete', year: p.year, date: p.date, title: p.title, reason: p.reason };
  return { op: 'add', entry: p.entry };
});
fs.writeFileSync(path.join(OUT, 'patches.json'), JSON.stringify(out, null, 2) + '\n', 'utf8');

// 输出 evidence.md
const L = [];
L.push('# 1940 年代日历条目核查证据');
L.push('');
L.push('本文件逐条记录改动依据：原条目 → 问题 → 来源（URL／本地原始文件／原文引文）→ 修正。');
L.push('引文均为抓取到的原文片段，省略处用“……”标示；`_research/raw/` 下保存了对应原始页面。');
L.push('');
L.push('## 来源清单');
L.push('');
L.push('| 键 | 来源 | URL | 本地原始文件 |');
L.push('| --- | --- | --- | --- |');
for (const k of Object.keys(SRC)) L.push(`| ${k} | ${SRC[k].label} | ${SRC[k].url} | \`${SRC[k].raw}\` |`);
L.push('');

const order = { update: 0, delete: 1, add: 2 };
const sorted = patches.slice().sort((a, b) => {
  const ya = a.year || a.entry.year, yb = b.year || b.entry.year;
  if (ya !== yb) return ya - yb;
  return order[a.op] - order[b.op];
});

let curYear = null;
for (const p of sorted) {
  const y = p.year || p.entry.year;
  if (y !== curYear) { L.push(`## ${y} 年`); L.push(''); curYear = y; }
  const old = p.op === 'add' ? null : byYear(p.year).find(e => e.date === p.date && e.title === p.title);
  if (p.op === 'update') {
    const f = p.fields;
    L.push(`### 改：${p.date} ${p.title}`);
    L.push('');
    L.push(`- 原条目：\`${p.date} ${p.title}\`（${old ? old.category + '/' + old.nature : '?'}）— ${old ? old.desc : ''}`);
    const probs = [];
    if (f.date && f.date !== p.date) probs.push(`日期错误：原记 ${p.date}，来源为 ${f.date}`);
    if (f.title && f.title !== p.title) probs.push(`标题不准确：原题“${p.title}”`);
    if (!probs.length) probs.push(`描述过简或表述不准确（原描述 ${old ? clen(old.desc) : '?'} 字）`);
    L.push(`- 问题：${probs.join('；')}`);
    L.push(`- 依据：`);
    for (const [k, q] of p.ev) L.push(`  - ${SRC[k].url}（本地 \`${SRC[k].raw}\`）：“${q}”`);
    L.push(`- 修正为：\`${f.date || p.date} ${f.title || p.title}\`${f.category ? ' ' + f.category + '/' + (f.nature || (old && old.nature)) : ''}`);
    L.push(`  - 描述（${clen(f.desc || '')} 字）：${f.desc || '（未改）'}`);
    L.push('');
  } else if (p.op === 'delete') {
    L.push(`### 删：${p.date} ${p.title}`);
    L.push('');
    L.push(`- 原条目：\`${p.date} ${p.title}\`（${old ? old.category + '/' + old.nature : '?'}）— ${old ? old.desc : ''}`);
    L.push(`- 问题：${p.reason}`);
    L.push(`- 依据：`);
    for (const [k, q] of p.ev) L.push(`  - ${SRC[k].url}（本地 \`${SRC[k].raw}\`）：“${q}”`);
    L.push('');
  } else {
    const e = p.entry;
    L.push(`### 增：${e.date} ${e.title}`);
    L.push('');
    L.push(`- 原数据：该日期无条目（重大遗漏）`);
    L.push(`- 依据：`);
    for (const [k, q] of p.ev) L.push(`  - ${SRC[k].url}（本地 \`${SRC[k].raw}\`）：“${q}”`);
    L.push(`- 新增内容：\`${e.date} ${e.title}\` ${e.category}/${e.nature}`);
    L.push(`  - 描述（${clen(e.desc)} 字）：${e.desc}`);
    L.push('');
  }
}
fs.writeFileSync(path.join(OUT, 'evidence.md'), L.join('\n') + '\n', 'utf8');

// 统计
const stat = { update: 0, delete: 0, add: 0 };
for (const p of patches) stat[p.op]++;
const perYear = {};
for (const p of patches) {
  const y = p.year || p.entry.year;
  perYear[y] = perYear[y] || { update: 0, delete: 0, add: 0, total: byYear(y).length };
  perYear[y][p.op]++;
}
console.log('=== 统计 ===');
console.log('条目总数:', all.length, ' 1940s:', all.filter(e => e.year >= 1940 && e.year <= 1949).length);
console.log(stat, '合计', patches.length);
for (const y of Object.keys(perYear).sort()) console.log(y, JSON.stringify(perYear[y]));
console.log('=== 错误', errors.length, '===');
errors.forEach(e => console.log('E', e));
console.log('=== 警告', warns.length, '===');
warns.forEach(w => console.log('W', w));
fs.writeFileSync(path.join(OUT, '_build_stat.json'), JSON.stringify({ stat, perYear, errors, warns }, null, 2));
process.exitCode = errors.length ? 1 : 0;
