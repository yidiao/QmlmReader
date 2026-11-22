#!/usr/bin/env node
/* 从 _research/raw/hero-*.txt（人民网党史频道「为了民族复兴·英雄烈士谱」）抽取结构化草稿。
 * 输出：_research/memorial-m3/heroes.json
 * 只做机械抽取，不做判断；人工/AI 复核后写入 data/international/memorials.json。 */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const rawDir = path.join(root, '_research', 'raw');
const outDir = path.join(root, '_research', 'memorial-m3');
fs.mkdirSync(outDir, { recursive: true });

const files = fs.readdirSync(rawDir).filter(f => /^hero-\d+\.txt$/.test(f)).sort();
const rows = [];

for (const f of files) {
  const id = f.replace(/^hero-|\.txt$/g, '');
  const metaPath = path.join(rawDir, `hero-${id}.meta.json`);
  const meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, 'utf8')) : {};
  const lines = fs.readFileSync(path.join(rawDir, f), 'utf8').split(/\r?\n/).map(s => s.trim());
  const iHead = lines.findIndex(l => l.includes('为了民族复兴'));
  const iSrc = lines.findIndex((l, i) => i > iHead && /来源：人民网/.test(l));
  const iEnd = lines.findIndex((l, i) => i > iSrc && (/（据新华社电|（新华社|《 人民日报 》/.test(l)));
  const title = iHead >= 0 ? (lines[iHead + 1] || '') : '';
  const body = (iSrc > 0 && iEnd > iSrc) ? lines.slice(iSrc + 1, iEnd).filter(Boolean) : [];
  const tail = iEnd > 0 ? lines[iEnd] : '';
  const paperLine = (lines.find(l => /《 人民日报 》/.test(l)) || '').match(/《 人民日报 》（([^）]+)）/);
  rows.push({
    id,
    url: meta.url,
    sha256: meta.sha256,
    fetchedAt: meta.fetchedAt,
    title,
    name: (title.split('：')[0] || '').trim(),
    subtitle: (title.split('：')[1] || '').trim(),
    dateLine: iSrc >= 0 ? lines[iSrc] : '',
    paragraphs: body,
    tail,
    paperIssue: paperLine ? paperLine[1].trim() : '',
    chars: body.join('').length
  });
}

fs.writeFileSync(path.join(outDir, 'heroes.json'), JSON.stringify(rows, null, 1));
console.log(`extracted ${rows.length} rows -> _research/memorial-m3/heroes.json`);
for (const r of rows) console.log(`${r.id}\t${r.name}\t${r.subtitle}\t${r.chars}字\t${r.paperIssue}`);