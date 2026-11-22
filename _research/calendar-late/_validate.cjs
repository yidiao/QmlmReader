const fs = require('fs');
const path = require('path');
const dir = __dirname;

function loadExisting() {
  const src = fs.readFileSync(path.resolve(dir, '..', '..', 'data', 'history-events.js'), 'utf8');
  const titles = new Set();
  for (const m of src.matchAll(/title:\s*"([^"]+)"/g)) titles.add(m[1]);
  const years = [...src.matchAll(/year:\s*(\d{4})/g)].map(m => +m[1]);
  return { titles, years };
}

const files = process.argv.slice(2);
let all = [];
for (const f of files) {
  const p = path.resolve(dir, f);
  if (!fs.existsSync(p)) { console.log('MISSING', f); continue; }
  const arr = JSON.parse(fs.readFileSync(p, 'utf8'));
  console.log(f, 'n=', arr.length);
  all = all.concat(arr);
}

const CAT = new Set(['revolution', 'war', 'political', 'person', 'culture']);
const NAT = new Set(['positive', 'negative', 'neutral']);
const ex = loadExisting();
const seen = new Map();
const dupEx = [];
let bad = 0;

for (const e of all) {
  const errs = [];
  if (!/^\d{1,2}月\d{1,2}日$/.test(e.date || '')) errs.push('date:' + e.date);
  const mm = (e.date || '').match(/^(\d{1,2})月(\d{1,2})日$/);
  if (mm) {
    const mo = +mm[1], dd = +mm[2];
    if (mo < 1 || mo > 12) errs.push('month');
    const dim = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1];
    if (dd < 1 || dd > dim) errs.push('day');
  }
  if (typeof e.year !== 'number' || !Number.isInteger(e.year)) errs.push('year');
  if (e.year < 2006 || e.year > 2026) errs.push('year-range:' + e.year);
  if (!CAT.has(e.category)) errs.push('category:' + e.category);
  if (!NAT.has(e.nature)) errs.push('nature:' + e.nature);
  const L = (e.desc || '').length;
  if (L < 60 || L > 120) errs.push('desc-len:' + L);
  if (!e.title || e.title.length < 4) errs.push('title');
  const key = e.year + '|' + e.title;
  if (seen.has(key)) errs.push('dup-in-batch');
  seen.set(key, 1);
  if (ex.titles.has(e.title)) dupEx.push(e.year + ' ' + e.title);
  if (errs.length) { bad++; console.log('BAD', e.year, e.date, e.title, errs.join(',')); }
}

// month distribution
const months = {};
all.forEach(e => { const m = +e.date.split('月')[0]; months[m] = (months[m] || 0) + 1; });
console.log('\ntotal', all.length, 'bad', bad);
console.log('months', JSON.stringify(months));
const yrs = {};
all.forEach(e => yrs[e.year] = (yrs[e.year] || 0) + 1);
console.log('years', JSON.stringify(yrs));
console.log('already-in-site (expected if merged):', dupEx.length);
console.log('existing max year', Math.max(...ex.years), 'existing n', ex.years.length);
