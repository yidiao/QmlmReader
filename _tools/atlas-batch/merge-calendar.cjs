/* 合并日历史实：_research/calendar-early|later/entries.json -> data/history-events.js
 * 用法：
 *   node _tools/atlas-batch/merge-calendar.cjs --check          # 只验证序列化是否与原文件一致
 *   node _tools/atlas-batch/merge-calendar.cjs --dry            # 打印将要新增的条数与分布，不写盘
 *   node _tools/atlas-batch/merge-calendar.cjs                  # 实际合并写盘
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const TARGET = path.join(ROOT, 'data', 'history-events.js');
const SRC_DIRS = ['calendar-early', 'calendar-late'];

const HEADER = `/**
 * 国际共运历史事件数据库
 * 事件性质: positive(正面), negative(负面), neutral(中性)
 * 事件类型: revolution(革命), war(战争), political(政治), person(人物), culture(文化)
 * 扩展字段(可选): img(史料图路径, 空串=待补占位) / think(想一想思考题) / links([{label,href}] 站内文献串联)
 * 范围：国际共产主义运动史 + 中国近现代革命史（1789年以后）
 * 2026-11-01 扩充：新增事件、修正史实错误、归一分类、增补扩展字段。
 * 2026-11-15 扩充：补 1850s—1890s、1980—2005、2006—2026 三个薄弱段，按日核源。
 * 2026-11-15 审计：1940—1949 段分两轮复核。第一轮按《中国共产党一百年大事记》逐条核
 *   （删 82 条含糊/日期不成立条目、改 93 条、补 8 条）；第二轮专审 1949 年，另据外交部
 *   《建交国家一览表》、中文马克思主义文库、北约官网（删 59 改 8 补 10）。
 *   随后从大事记逐日条目补写 45 条革命史条目，恢复 5—8 月、11 月的月内均衡。
 *   取证见 _research/calendar-1940s/ 与 _research/calendar-1949/。
 */`;

const FIELD_ORDER = ['date', 'year', 'title', 'category', 'nature', 'desc', 'img', 'think', 'links'];

function jsonVal(v) {
  return JSON.stringify(v);
}

function serializeEntry(e) {
  const parts = [];
  for (const k of FIELD_ORDER) {
    if (!(k in e)) continue;
    if (k === 'img' && !e.img) continue; // 空串占位不输出
    if (k === 'links') {
      if (!Array.isArray(e.links) || !e.links.length) continue;
      parts.push('links:' + JSON.stringify(e.links));
      continue;
    }
    parts.push(k + ':' + jsonVal(e[k]));
  }
  return '        {' + parts.join(',') + '}';
}

function serialize(data) {
  const months = Object.keys(data).map(Number).sort((a, b) => a - b);
  const blocks = months.map(m => {
    const rows = data[m].map(serializeEntry);
    return '    ' + m + ': [\n' + rows.join(',\n') + '\n    ]';
  });
  return HEADER + '\nconst historyData = {\n' + blocks.join(',\n') + '\n};\n\n' +
    "// 如果在 Node.js 环境中使用\n" +
    "if (typeof module !== 'undefined' && module.exports) {\n" +
    '    module.exports = historyData;\n' +
    '}\n';
}

function loadExisting() {
  delete require.cache[require.resolve(TARGET)];
  return require(TARGET);
}

function dayOf(date) {
  const m = /^(\d{1,2})月(\d{1,2})日$/.exec(date || '');
  return m ? parseInt(m[2], 10) : 0;
}

function monthOf(date) {
  const m = /^(\d{1,2})月(\d{1,2})日$/.exec(date || '');
  return m ? parseInt(m[1], 10) : 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const data = loadExisting();

  if (args.includes('--check')) {
    const orig = fs.readFileSync(TARGET, 'utf8');
    const mine = serialize(data);
    if (orig === mine) {
      console.log('IDENTICAL: 序列化与原文件逐字节一致');
    } else {
      const a = orig.split('\n'), b = mine.split('\n');
      let first = -1;
      for (let i = 0; i < Math.max(a.length, b.length); i++) {
        if (a[i] !== b[i]) { first = i; break; }
      }
      console.log('DIFF at line', first + 1);
      console.log('orig:', JSON.stringify(a[first]));
      console.log('mine:', JSON.stringify(b[first]));
      console.log('orig lines', a.length, 'mine lines', b.length);
    }
    process.exit(0);
  }

  /* 收集新条目 */
  const incoming = [];
  for (const d of SRC_DIRS) {
    const f = path.join(ROOT, '_research', d, 'entries.json');
    if (!fs.existsSync(f)) { console.log('skip (missing):', d); continue; }
    const arr = JSON.parse(fs.readFileSync(f, 'utf8'));
    arr.forEach(e => incoming.push({ src: d, e }));
    console.log(d, '->', arr.length);
  }

  /* 去重：既有 year+title；新条目之间也去重 */
  const seen = new Set();
  for (const m of Object.keys(data)) for (const e of data[m]) seen.add(e.year + '|' + e.title);
  const accepted = [], rejected = [];
  for (const { src, e } of incoming) {
    const key = e.year + '|' + e.title;
    if (seen.has(key)) { rejected.push({ src, e, why: 'duplicate' }); continue; }
    const mo = monthOf(e.date), dy = dayOf(e.date);
    if (!mo || !dy) { rejected.push({ src, e, why: 'bad date' }); continue; }
    if (!['revolution', 'war', 'political', 'person', 'culture'].includes(e.category)) { rejected.push({ src, e, why: 'bad category' }); continue; }
    if (!['positive', 'negative', 'neutral'].includes(e.nature)) { rejected.push({ src, e, why: 'bad nature' }); continue; }
    seen.add(key);
    accepted.push(e);
  }
  console.log('incoming', incoming.length, 'accepted', accepted.length, 'rejected', rejected.length);
  rejected.slice(0, 10).forEach(r => console.log('  REJECT', r.why, r.src, r.e.year, r.e.title));

  /* 按月份归组并插入 */
  const byMonth = {};
  for (const e of accepted) {
    const mo = monthOf(e.date);
    (byMonth[mo] = byMonth[mo] || []).push(e);
  }
  for (const mo of Object.keys(byMonth)) {
    const m = Number(mo);
    if (!data[m]) data[m] = [];
    data[m].push(...byMonth[mo]);
  }
  /* 每月内按日排序（稳定：同日保持原序，新条目排在既有同日条目之后） */
  for (const m of Object.keys(data)) {
    data[m] = data[m]
      .map((e, i) => ({ e, i }))
      .sort((x, y) => (dayOf(x.e.date) - dayOf(y.e.date)) || (x.i - y.i))
      .map(x => x.e);
  }

  const counts = {};
  for (const m of Object.keys(data)) counts[m] = data[m].length;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  console.log('after merge total', total, 'months', JSON.stringify(counts));
  const years = data && Object.values(data).flat().map(e => e.year);
  console.log('minYear', Math.min(...years), 'maxYear', Math.max(...years));

  if (args.includes('--dry')) { console.log('dry run, not written'); process.exit(0); }

  fs.writeFileSync(TARGET, serialize(data));
  console.log('written', TARGET);
}



module.exports = { serialize, dayOf, monthOf, loadExisting, HEADER, TARGET };
