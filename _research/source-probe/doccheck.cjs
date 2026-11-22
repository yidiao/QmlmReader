const fs = require('fs');
const f = process.argv[2] || 'doc/preparing/资料抓取-缺口与批次.md';
const t = fs.readFileSync(f, 'utf8');
const lines = t.split(/\r?\n/);
console.log('lines', lines.length, 'chars', t.length);
let bad = [], inTbl = false, cols = 0;
lines.forEach((l, i) => {
  const s = l.trim();
  if (s.startsWith('|')) {
    const n = s.replace(/\\\|/g, '').split('|').length - 2;
    if (!inTbl) { inTbl = true; cols = n; } else if (n !== cols) bad.push((i + 1) + ': ' + n + ' cols vs ' + cols);
  } else inTbl = false;
});
console.log('table col mismatches', bad.length); bad.slice(0, 10).forEach(x => console.log('  ', x));
const heads = lines.filter(l => /^#{1,3} /.test(l)).length;
console.log('headings', heads, '| external links', new Set([...t.matchAll(/\]\((http[^)]+)\)/g)].map(m => m[1])).size);
console.log('unclosed fences:', (t.match(/^```/gm) || []).length % 2 === 0 ? 'ok' : 'ODD');