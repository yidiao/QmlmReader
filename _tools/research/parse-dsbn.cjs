#!/usr/bin/env node
/* 从「党史百年·天天读」抓回的日页 HTML 中抽事件，生成 _research/calendar-dsbn/entries.json
 * 用法：
 *   node _tools/research/parse-dsbn.cjs --years=1960-1979
 * 口径：
 *   - 只取年份区间（默认 1960–1979，补 1960s/1970s 稀段）；
 *   - 标题清洗：去日期区间前缀（"至11日，""—2月7日"）、去首标点、截到首个句读；
 *   - 分类按强关键词判定，默认 political（不再因正文出现"军/战"误判为 war）；
 *   - 丢弃：标题过短、纯"批示/起草"无具体对象、正文缺失；
 *   - 与 data/history-events.js 去重：同 (year, 月, 日, 标题前 10 字)。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const RAW = path.join(ROOT, '_research', 'raw');
const OUT_DIR = path.join(ROOT, '_research', 'calendar-dsbn');
const argv = process.argv.slice(2);
const yrsArg = (argv.find(a => a.startsWith('--years=')) || '').split('=')[1] || '1960-1979';
const [Y1, Y2] = yrsArg.split('-').map(Number);

const ENT = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', mdash: '—', ndash: '–', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', middot: '·', hellip: '…', times: '×', plus: '+', deg: '°', rarr: '→', larr: '←', emsp: ' ', ensp: ' ', thinsp: ' ' };
const decode = s => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&([a-z]+);/gi, (m, n) => (ENT[n.toLowerCase()] !== undefined ? ENT[n.toLowerCase()] : m));

const strip = s => decode(s.replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, '\n'))
  .replace(/\r/g, '');

function categorize(t) {
  if (/战争|战役|战斗|炮击|空袭|侵略|出兵|停战|军事冲突|边境冲突|自卫反击/.test(t)) return 'war';
  if (/革命|起义|夺权|暴动|罢工/.test(t)) return 'revolution';
  if (/逝世|诞辰|牺牲|追悼|就义|殉职/.test(t)) return 'person';
  if (/《|文艺|电影|歌曲|报刊|出版社|大学学报|科学院|文学|戏剧|美术/.test(t)) return 'culture';
  return 'political';
}

const cleanTitle = raw => {
  let t = raw.replace(/^[，。；：、,.;:—–\-\s]+/, '');
  t = t.replace(/^(至|到|—|–|-)\s*\d{1,2}\s*日[至到]?\s*\d{0,2}\s*日?[，,]?\s*/, '');
  t = t.replace(/^(至|到|—|–|-)\s*\d{1,2}\s*月\s*\d{1,2}\s*日[，,]?\s*/, '');
  t = t.replace(/^\d{1,2}\s*日[，,]\s*/, '');
  t = t.replace(/^\d{1,2}\s*月\s*\d{1,2}\s*日[至到—–-]\s*\d{1,2}\s*日[，,]?\s*/, '');
  const firstClause = t.split(/[。；]/)[0];
  let title = firstClause.split(/[，,]/)[0].trim();
  if (title.length < 8) title = firstClause.slice(0, 24).trim();
  if (title.length > 26) title = title.slice(0, 26);
  return title.replace(/[，。；：、,.;:]$/, '').trim();
};

const files = fs.readdirSync(RAW).filter(f => /^dsbn-\d+_\d+\.html$/.test(f));
if (!files.length) { console.error('没有 dsbn-*.html'); process.exit(1); }

const existing = require(path.join(ROOT, 'data', 'history-events.js'));
const seen = new Set();
for (const mo of Object.keys(existing)) for (const e of existing[mo]) {
  const d = /^(\d{1,2})月(\d{1,2})日$/.exec(e.date || '');
  if (d) seen.add(`${e.year}|${d[1]}|${d[2]}|${(e.title || '').slice(0, 10)}`);
}

const entries = [];
const skipped = { dup: 0, outOfYears: 0, noBody: 0, shortTitle: 0, vague: 0 };
for (const f of files) {
  const html = fs.readFileSync(path.join(RAW, f), 'utf8');
  const metaPath = path.join(RAW, f.replace(/\.html$/, '.meta.json'));
  const meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, 'utf8')) : {};
  const lines = strip(html).split('\n').map(s => s.trim()).filter(Boolean);
  for (let i = 0; i < lines.length; i++) {
    const m = /^(\d{4})年(\d{1,2})月(\d{1,2})日\s*(.*)$/.exec(lines[i]);
    if (!m) continue;
    const year = Number(m[1]), mo = Number(m[2]), day = Number(m[3]);
    if (year < Y1 || year > Y2) { skipped.outOfYears++; continue; }
    let body = m[4] || '';
    for (let j = i + 1; j < lines.length && body.length < 60; j++) {
      if (/^\d{4}年\d{1,2}月\d{1,2}日/.test(lines[j])) break;
      if (/^(【|共产党员网|京ICP|发布时间|来源|编辑|打印|分享)/.test(lines[j])) break;
      body += lines[j];
    }
    body = body.replace(/\s+/g, ' ').trim();
    if (body.length < 24) { skipped.noBody++; continue; }
    const title = cleanTitle(body);
    if (title.length < 8) { skipped.shortTitle++; continue; }
    if (/^(批示|批语|起草|指出|强调)/.test(title)) { skipped.vague++; continue; }
    const key = `${year}|${mo}|${day}|${title.slice(0, 10)}`;
    if (seen.has(key)) { skipped.dup++; continue; }
    seen.add(key);
    const desc = (body.split(/。/)[0] + '。').slice(0, 200);
    entries.push({
      date: `${mo}月${day}日`, year, title,
      desc, category: categorize(body), nature: 'neutral',
      src: meta.url || '', raw: 'raw/' + f
    });
  }
}

entries.sort((a, b) => (a.year - b.year) || (a.date < b.date ? -1 : 1));
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'entries.json'), JSON.stringify(entries, null, 1) + '\n');
console.log(`files ${files.length} | entries ${entries.length} | skipped`, skipped);
const byDecade = {}; for (const e of entries) { const d = Math.floor(e.year / 10) * 10; byDecade[d] = (byDecade[d] || 0) + 1; }
console.log('decades', byDecade);
entries.forEach(e => console.log(`${e.year} ${e.date} | ${e.title} | ${e.category}`));