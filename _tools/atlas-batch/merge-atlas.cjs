/* 合并 _research/events/entries.json 与 _research/orgs/entries.json 进 atlas.json
 * 用法：
 *   node _tools/atlas-batch/merge-atlas.cjs --dry     # 只校验与统计
 *   node _tools/atlas-batch/merge-atlas.cjs           # 实际写入
 * 兼容两种 sources 写法：字符串键（引用 atlas.sources）或完整对象 {id,title,url,kind,date}（自动登记）。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const ATLAS = path.join(ROOT, 'data', 'international', 'atlas.json');
const a = JSON.parse(fs.readFileSync(ATLAS, 'utf8'));
const args = process.argv.slice(2);
const DRY = args.includes('--dry');

const EV_CATS = ['ideas', 'organization', 'revolution', 'debate', 'transition', 'present'];
const ERAS = a.eras.map(e => e.id);
const LINEAGES = ['maoist', 'mao-origin', 'communist', 'legacy-maoist'];
const FORMS = ['armed', 'public', 'transition', 'uncertain'];

const problems = [];
const registered = [];

function normalizeSources(list, where) {
  const out = [];
  for (const s of list || []) {
    if (typeof s === 'string') {
      if (!a.sources[s]) problems.push(where + ': source key missing -> ' + s);
      out.push(s);
      continue;
    }
    if (s && typeof s === 'object') {
      if (!s.id || !s.title || !s.url || !s.kind) { problems.push(where + ': bad source object ' + JSON.stringify(s).slice(0, 80)); continue; }
      if (!a.sources[s.id]) { a.sources[s.id] = { title: s.title, url: s.url, kind: s.kind, date: s.date || '' }; registered.push(s.id); }
      out.push(s.id);
      continue;
    }
    problems.push(where + ': bad source entry ' + JSON.stringify(s).slice(0, 60));
  }
  return out;
}

/* ---------- events ---------- */
let evAdded = 0, evUpdated = 0;
const evFile = path.join(ROOT, '_research', 'events', 'entries.json');
if (fs.existsSync(evFile)) {
  const list = JSON.parse(fs.readFileSync(evFile, 'utf8'));
  console.log('events entries:', list.length);
  for (const e of list) {
    const w = 'event ' + (e.id || '?');
    if (!e.id || !/^[a-z0-9-]+$/.test(e.id)) problems.push(w + ': bad id');
    if (typeof e.year !== 'number') problems.push(w + ': year not number');
    if (!e.title) problems.push(w + ': no title');
    if (!e.date) problems.push(w + ': no date');
    if (!EV_CATS.includes(e.category)) problems.push(w + ': bad category ' + e.category);
    if (!ERAS.includes(e.era)) problems.push(w + ': bad era ' + e.era);
    if (!e.summary) problems.push(w + ': no summary');
    if (!Array.isArray(e.paragraphs) || !e.paragraphs.length) problems.push(w + ': no paragraphs');
    if (!e.question) problems.push(w + ': no question');
    if (!a.countries[e.country]) problems.push(w + ': country key missing -> ' + e.country);
    const srcs = normalizeSources(e.sources, w);
    const rec = {
      id: e.id, year: e.year, date: e.date, title: e.title, country: e.country,
      category: e.category, summary: e.summary, paragraphs: e.paragraphs,
      question: e.question, sources: srcs, era: e.era
    };
    if (e.keywords && e.keywords.length) rec.keywords = e.keywords;
    const i = a.events.findIndex(x => x.id === e.id);
    if (i >= 0) { a.events[i] = rec; evUpdated++; }
    else { a.events.push(rec); evAdded++; }
  }
  a.events.sort((x, y) => x.year - y.year);
} else console.log('events: 未找到 entries.json');

/* ---------- organizations ---------- */
let ogAdded = 0, ogUpdated = 0;
const ogFile = path.join(ROOT, '_research', 'orgs', 'entries.json');
if (fs.existsSync(ogFile)) {
  const list = JSON.parse(fs.readFileSync(ogFile, 'utf8'));
  console.log('orgs entries:', list.length);
  for (const o of list) {
    const w = 'org ' + (o.id || '?');
    if (!o.id || !/^[a-z0-9-]+$/.test(o.id)) problems.push(w + ': bad id');
    if (!o.title) problems.push(w + ': no title');
    if (!o.short) problems.push(w + ': no short');
    if (!a.countries[o.country]) problems.push(w + ': country key missing -> ' + o.country);
    if (!LINEAGES.includes(o.lineage)) problems.push(w + ': bad lineage ' + o.lineage);
    if (!FORMS.includes(o.form)) problems.push(w + ': bad form ' + o.form);
    if (!o.asOf) problems.push(w + ': no asOf');
    if (!o.status) problems.push(w + ': no status');
    if (!o.summary) problems.push(w + ': no summary');
    if (!o.history) problems.push(w + ': no history');
    if (!o.position) problems.push(w + ': no position');
    if (!o.limits) problems.push(w + ': no limits');
    const srcs = normalizeSources(o.sources, w);
    const rec = {
      id: o.id, title: o.title, short: o.short, country: o.country,
      lineage: o.lineage, form: o.form, asOf: o.asOf, status: o.status,
      summary: o.summary, history: o.history, position: o.position, limits: o.limits, sources: srcs
    };
    const i = a.organizations.findIndex(x => x.id === o.id);
    if (i >= 0) { a.organizations[i] = rec; ogUpdated++; }
    else { a.organizations.push(rec); ogAdded++; }
  }
} else console.log('orgs: 未找到 entries.json');

/* ---------- 去重检查 ---------- */
const evIds = new Set(), dupEv = [];
for (const e of a.events) { if (evIds.has(e.id)) dupEv.push(e.id); evIds.add(e.id); }
const ogIds = new Set(), dupOg = [];
for (const o of a.organizations) { if (ogIds.has(o.id)) dupOg.push(o.id); ogIds.add(o.id); }
if (dupEv.length) problems.push('duplicate event ids: ' + dupEv.join(','));
if (dupOg.length) problems.push('duplicate org ids: ' + dupOg.join(','));

console.log('events +' + evAdded + ' ~' + evUpdated, 'total', a.events.length);
console.log('orgs   +' + ogAdded + ' ~' + ogUpdated, 'total', a.organizations.length);
console.log('sources registered:', registered.length, registered.join(',') || '(none)');
if (problems.length) {
  console.log('PROBLEMS (' + problems.length + '):');
  problems.slice(0, 40).forEach(p => console.log('  -', p));
} else console.log('validation: OK');

if (DRY) { console.log('dry run, not written'); process.exit(0); }
if (problems.length) { console.log('存在校验问题，未写入。先修 entries.json 或补国家键/来源键。'); process.exit(1); }

a.updatedAt = new Date().toISOString().slice(0, 10);
fs.writeFileSync(ATLAS, JSON.stringify(a));
console.log('written', ATLAS, fs.statSync(ATLAS).size, 'bytes');
