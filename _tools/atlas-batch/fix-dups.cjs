/* 清理客观缺陷条目（重复标题 / 同日自相矛盾 / 与史实明显冲突），并补 1 条已核条目。
 * 依据：
 *  - 纽伦堡国际军事法庭 1945-11-20 开庭（伦敦协定 1945-08-08 设立）
 *  - 柏林城防部队 1945-05-02 向苏军投降
 *  - 开罗会议 1943-11-22 开幕；德黑兰会议 1943-11-28 开幕
 *  - 易北河会师 1945-04-25（该日已有条目）
 * 幂等。
 */
const fs = require('fs');
const { serialize, dayOf, monthOf, loadExisting, TARGET } = require('./merge-calendar.cjs');

const data = loadExisting();

/* 需要删除的 (year,title,date) 精确三元组 */
const DEL = [
  [1945, '柏林德军投降', '4月23日'],
  [1945, '纽伦堡审判开始', '4月25日'],
  [1945, '纽伦堡审判继续', '9月25日'],
  [1945, '纽伦堡审判继续', '10月11日'],
  [1945, '纽伦堡审判继续', '11月19日'],
  [1943, '德黑兰会议开幕', '11月22日']
];

/* 改写：柏林城防部队投降 */
const PATCH = [
  { year: 1945, date: '5月2日', title: '柏林德军投降', to: { title: '柏林城防部队投降', desc: '柏林城防司令魏德林率残部向苏军投降，柏林战役结束；希特勒已于4月30日自杀，德国无条件投降于5月8日深夜在柏林正式签署。' } }
];

/* 新增 */
const ADD = [
  {
    date: '11月20日', year: 1945, title: '纽伦堡国际军事法庭开庭', category: 'political', nature: 'positive',
    desc: '依据1945年8月8日伦敦协定设立的国际军事法庭在纽伦堡开庭，审判纳粹德国主要战犯；起诉书列共谋罪、反和平罪、战争罪、反人类罪四项，1946年10月1日宣判。'
  }
];

let removed = 0;
for (const m of Object.keys(data)) {
  const before = data[m].length;
  data[m] = data[m].filter(e => !DEL.some(([y, t, d]) => e.year === y && e.title === t && e.date === d));
  removed += before - data[m].length;
}

let patched = 0;
for (const m of Object.keys(data)) {
  for (const e of data[m]) {
    for (const p of PATCH) {
      if (e.year === p.year && e.date === p.date && e.title === p.title) {
        Object.assign(e, p.to);
        patched++;
      }
    }
  }
}

const existing = new Set(Object.values(data).flat().map(e => e.year + '|' + e.title));
let added = 0;
for (const e of ADD) {
  if (existing.has(e.year + '|' + e.title)) continue;
  const mo = monthOf(e.date);
  (data[mo] = data[mo] || []).push(e);
  existing.add(e.year + '|' + e.title);
  added++;
}

for (const m of Object.keys(data)) {
  data[m] = data[m].map((e, i) => ({ e, i }))
    .sort((x, y) => (dayOf(x.e.date) - dayOf(y.e.date)) || (x.i - y.i))
    .map(x => x.e);
}

fs.writeFileSync(TARGET, serialize(data));
const all = Object.values(data).flat();
const byTitle = {};
for (const e of all) (byTitle[e.title] = byTitle[e.title] || []).push(e);
const dups = Object.entries(byTitle).filter(([, v]) => v.length > 1);
console.log('removed', removed, 'patched', patched, 'added', added, 'total', all.length, 'dupTitles', dups.length);
dups.forEach(([t, v]) => console.log('  still dup:', t, v.map(e => e.year + ' ' + e.date).join(' ; ')));
