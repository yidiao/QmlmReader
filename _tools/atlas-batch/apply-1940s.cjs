/* 应用 _research/calendar-1940s/patches.json 到 data/history-events.js
 * 用法：node _tools/atlas-batch/apply-1940s.cjs [--dry]
 * 规则：update 按 (year,date,title) 唯一定位；delete 同；add 追加。
 *       改 date 的条目按新日期重新归月，全表按月内日期稳定排序。
 */
const fs = require('fs');
const path = require('path');
const { serialize, dayOf, monthOf, loadExisting, TARGET } = require('./merge-calendar.cjs');

const ROOT = path.join(__dirname, '..', '..');
const DRY = process.argv.includes('--dry');
const PATCH_FILE = process.argv.slice(2).find(a => !a.startsWith('--')) || path.join(ROOT, '_research', 'calendar-1940s', 'patches.json');
const patches = JSON.parse(fs.readFileSync(PATCH_FILE, 'utf8'));
console.log('patches from', PATCH_FILE);
const data = loadExisting();

const CAT = ['revolution', 'war', 'political', 'person', 'culture'];
const NAT = ['positive', 'negative', 'neutral'];
const DATE_RE = /^\d{1,2}月\d{1,2}日$/;

const problems = [];
let nUpd = 0, nDel = 0, nAdd = 0, nSkip = 0;

function locate(year, date, title) {
  const hits = [];
  for (const m of Object.keys(data)) {
    for (const e of data[m]) if (e.year === year && e.date === date && e.title === title) hits.push({ m, e });
  }
  return hits;
}

for (const p of patches) {
  if (p.op === 'update') {
    const hits = locate(p.year, p.date, p.title);
    if (hits.length !== 1) { nSkip++; problems.push('skip update (not unique): ' + p.year + ' ' + p.date + ' ' + p.title); continue; }
    const f = p.fields || {};
    if (f.date && !DATE_RE.test(f.date)) { problems.push('bad date ' + p.title); continue; }
    if (f.category && !CAT.includes(f.category)) { problems.push('bad cat ' + p.title); continue; }
    if (f.nature && !NAT.includes(f.nature)) { problems.push('bad nature ' + p.title); continue; }
    if (f.desc && (f.desc.length < 40 || f.desc.length > 160)) { problems.push('desc len ' + f.desc.length + ' ' + p.title); continue; }
    const { m, e } = hits[0];
    const oldDate = e.date;
    Object.assign(e, f);
    if (e.date !== oldDate) {
      data[m] = data[m].filter(x => x !== e);
      const nm = monthOf(e.date);
      (data[nm] = data[nm] || []).push(e);
    }
    nUpd++;
  } else if (p.op === 'delete') {
    const hits = locate(p.year, p.date, p.title);
    if (hits.length !== 1) { nSkip++; problems.push('skip delete (not unique): ' + p.year + ' ' + p.date + ' ' + p.title); continue; }
    const { m, e } = hits[0];
    data[m] = data[m].filter(x => x !== e);
    nDel++;
  } else if (p.op === 'add') {
    const e = p.entry || {};
    if (!DATE_RE.test(e.date || '') || typeof e.year !== 'number') { problems.push('bad add ' + JSON.stringify(e).slice(0, 60)); continue; }
    if (!CAT.includes(e.category) || !NAT.includes(e.nature)) { problems.push('bad add enum ' + e.title); continue; }
    if (locate(e.year, e.date, e.title).length) { nSkip++; problems.push('skip add (exists): ' + e.title); continue; }
    const nm = monthOf(e.date);
    (data[nm] = data[nm] || []).push(e);
    nAdd++;
  } else problems.push('unknown op ' + p.op);
}

/* 月内按日稳定排序 */
for (const m of Object.keys(data)) {
  data[m] = data[m].map((e, i) => ({ e, i }))
    .sort((x, y) => (dayOf(x.e.date) - dayOf(y.e.date)) || (x.i - y.i))
    .map(x => x.e);
}

/* 去重校验 */
const seen = new Map();
for (const m of Object.keys(data)) for (const e of data[m]) {
  const k = e.year + '|' + e.title;
  seen.set(k, (seen.get(k) || 0) + 1);
}
const dups = [...seen].filter(([, v]) => v > 1);

const all = Object.values(data).flat();
console.log('update', nUpd, 'delete', nDel, 'add', nAdd, 'skip', nSkip, 'total', all.length);
console.log('months', JSON.stringify(Object.fromEntries(Object.keys(data).sort((a, b) => a - b).map(m => [m, data[m].length]))));
if (dups.length) console.log('DUPLICATE year+title:', dups.slice(0, 10).map(d => d[0]).join(' ; '));
if (problems.length) { console.log('problems', problems.length); problems.slice(0, 20).forEach(x => console.log('  -', x)); }

if (DRY) { console.log('dry, not written'); process.exit(0); }
fs.writeFileSync(TARGET, serialize(data));
console.log('written', TARGET, fs.statSync(TARGET).size, 'bytes');
