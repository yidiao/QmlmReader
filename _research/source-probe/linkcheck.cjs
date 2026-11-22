const fs = require('fs');
const path = require('path');
const files = [];
(function walk(p) {
  const st = fs.statSync(p);
  if (st.isFile()) { if (p.endsWith('.md')) files.push(p); return; }
  for (const e of fs.readdirSync(p)) walk(path.join(p, e));
})('doc');
files.push('_research/BRIEF.md');
let bad = 0, total = 0, external = 0;
for (const f of files) {
  // 去掉行内代码与围栏代码块，避免把示例/说明里的括号当成链接
  const txt = fs.readFileSync(f, 'utf8')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`\n]*`/g, '');
  const dir = path.dirname(f);
  for (const m of txt.matchAll(/\]\(([^)\s]+?)\)/g)) {
    const href = m[1];
    if (/^(https?:|mailto:|\/\/|#)/.test(href)) { external++; continue; }
    total++;
    const clean = href.replace(/#.*$/, '');
    const p = path.resolve(dir, clean);
    if (!fs.existsSync(p)) { bad++; console.log('MISSING', f, '->', href); }
  }
}
console.log('md files:', files.length, '| internal links:', total, '| missing:', bad, '| external/http:', external);