// 自校验：JSON 合法 / date 正则 / year 数字 / desc 长度 / 枚举 / 查重
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const file = path.join(__dirname, 'entries.json');
const raw = fs.readFileSync(file, 'utf8');
let arr;
try { arr = JSON.parse(raw); } catch (e) { console.error('JSON 解析失败:', e.message); process.exit(1); }
if (!Array.isArray(arr)) { console.error('不是数组'); process.exit(1); }

const CAT = ['revolution', 'war', 'political', 'person', 'culture'];
const NAT = ['positive', 'negative', 'neutral'];
const DATE = /^\d{1,2}月\d{1,2}日$/;
const errs = [];
const seen = new Map();

// 既有 641 条
let existing = [];
try { existing = JSON.parse(fs.readFileSync(path.join(__dirname, '_existing.json'), 'utf8')); } catch (e) { errs.push('无法读取 _existing.json'); }
const existKey = new Set(existing.map(e => e.year + '|' + e.title));

arr.forEach((e, i) => {
  const at = `#${i} ${e.year || '?'} ${e.date || '?'} ${e.title || '?'}`;
  if (!DATE.test(e.date || '')) errs.push(at + ' -> date 格式错');
  if (typeof e.year !== 'number' || !Number.isInteger(e.year)) errs.push(at + ' -> year 非整数');
  if (!CAT.includes(e.category)) errs.push(at + ' -> category 非法: ' + e.category);
  if (!NAT.includes(e.nature)) errs.push(at + ' -> nature 非法: ' + e.nature);
  const n = (e.desc || '').length;
  if (n < 60 || n > 120) errs.push(at + ' -> desc 长度 ' + n);
  for (const k of Object.keys(e)) {
    if (!['date', 'year', 'title', 'category', 'nature', 'desc', 'think', 'links'].includes(k)) errs.push(at + ' -> 多余字段 ' + k);
  }
  const key = e.year + '|' + e.title;
  if (seen.has(key)) errs.push(at + ' -> 与本批重复');
  seen.set(key, 1);
  if (existKey.has(key)) errs.push(at + ' -> 与既有 641 条重复');
  // 同年同月同日重复
  const dk = e.year + '|' + e.date;
  if (seen.has('D' + dk)) errs.push(at + ' -> 同年同日重复');
  seen.set('D' + dk, 1);
});

// 月份分布
const byMonth = {};
const byYear = {};
arr.forEach(e => {
  const m = parseInt(e.date, 10);
  byMonth[m] = (byMonth[m] || 0) + 1;
  byYear[e.year] = (byYear[e.year] || 0) + 1;
});
console.log('条数 =', arr.length);
console.log('月份分布 =', JSON.stringify(byMonth));
console.log('年份分布 =', JSON.stringify(byYear));
if (errs.length) { console.error('\n校验失败 ' + errs.length + ' 项:'); errs.forEach(x => console.error(' - ' + x)); process.exit(1); }
console.log('校验通过 ✓');
