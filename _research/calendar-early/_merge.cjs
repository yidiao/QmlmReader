// 合并批次文件到 entries.json（按 date 月、日排序）
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const files = process.argv.slice(2);
let all = [];
for (const f of files) {
  const p = path.join(dir, f);
  if (!fs.existsSync(p)) { console.error('缺少文件', f); process.exit(1); }
  const a = JSON.parse(fs.readFileSync(p, 'utf8'));
  all = all.concat(a);
  console.log(f, '->', a.length);
}
all.sort((x, y) => {
  const mx = parseInt(x.date, 10), dx = parseInt(x.date.split('月')[1], 10);
  const my = parseInt(y.date, 10), dy = parseInt(y.date.split('月')[1], 10);
  return mx - my || dx - dy || x.year - y.year;
});
fs.writeFileSync(path.join(dir, 'entries.json'), JSON.stringify(all, null, 2) + '\n');
console.log('合并后 =', all.length);
