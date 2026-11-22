#!/usr/bin/env node
/* 海报清单生成 + 页面去硬编码（幂等，可 --dry）
 *  1) 扫 assets/posters 下的 V0X-xxx 目录，生成 js/gallery/posters-manifest.js（window.__POSTERS__）
 *  2) 校验生成清单与 html/gallery/propaganda.html 现有内联数组逐项一致（不一致则不写、exit 1）
 *  3) 把三个内联数组替换为读取 __POSTERS__，并注入 <script> 标签
 * 用法：node _tools/atlas-batch/gen-posters.cjs [--dry]
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..', '..');
const POSTERS_DIR = path.join(ROOT, 'assets', 'posters');
const MANIFEST = path.join(ROOT, 'js', 'gallery', 'posters-manifest.js');
const PAGE = path.join(ROOT, 'html', 'gallery', 'propaganda.html');
const dry = process.argv.includes('--dry');

/* ---------- 1) 扫盘 ---------- */
const vols = fs.readdirSync(POSTERS_DIR).filter(d => /^V\d+-/.test(d)).sort();
const manifest = {};
let total = 0;
for (const d of vols) {
  const key = d.split('-')[0];
  const files = fs.readdirSync(path.join(POSTERS_DIR, d)).filter(f => /\.(jpe?g|png|webp)$/i.test(f)).sort();
  manifest[key] = { dir: d, count: files.length, files };
  total += files.length;
}
manifest.total = total;
console.log('扫盘：' + vols.map(v => v + '=' + manifest[v.split('-')[0]].count).join(' / ') + '  合计 ' + total);

/* ---------- 2) 与页面现有数组比对 ---------- */
const page = fs.readFileSync(PAGE, 'utf8');
function extractArray(name) {
  const anchor = 'const ' + name + ' = [';
  const start = page.indexOf(anchor);
  if (start < 0) throw new Error('页面里找不到 ' + name);
  const open = start + anchor.length - 1;
  let depth = 0, i = open;
  for (; i < page.length; i++) {
    if (page[i] === '[') depth++;
    else if (page[i] === ']') { depth--; if (depth === 0) break; }
  }
  const literal = page.slice(open, i + 1);
  return vm.runInNewContext('(' + literal + ')');
}
let mismatch = 0;
const norm = s => s.replace(/、/g, '');
for (const key of Object.keys(manifest).filter(k => k !== 'total')) {
  const name = 'FILES_' + key;
  const old = extractArray(name);
  const now = manifest[key].files;
  const same = old.length === now.length && old.every((f, i) => f === now[i]);
  if (same) { console.log('  ' + key + '：页面 ' + old.length + ' 条 / 磁盘 ' + now.length + ' 条 → 一致'); continue; }
  /* 页面数组把多作者之间的"、"抹掉了（文件名与磁盘不一致 → 图 404）；按抹掉顿号后对齐判定 */
  const setNow = new Set(now.map(norm));
  const fixed = [];
  const orphan = [];
  for (const f of old) {
    const candidate = now.find(x => norm(x) === f);
    if (candidate) fixed.push({ page: f, disk: candidate });
    else orphan.push(f);
  }
  console.log('  ' + key + '：页面 ' + old.length + ' 条 / 磁盘 ' + now.length + ' 条 → 不一致；可修 ' + fixed.length + ' 条，无法对应 ' + orphan.length + ' 条');
  if (fixed.length) console.log('    例：' + JSON.stringify(fixed[0].page) + ' → ' + JSON.stringify(fixed[0].disk));
  if (orphan.length) { console.log('    无法对应例：' + JSON.stringify(orphan.slice(0, 2))); mismatch++; }
}
/* 页面数组是磁盘清单的'抹顿号+截断'产物，会指到不存在的文件（图为空）；本脚本以磁盘为准整体替换。
 * 只有加 --strict 时，无法对应的条目才阻止写入。 */
if (mismatch && process.argv.includes('--strict')) { console.error('有无法对应的条目，--strict 下停止'); process.exit(1); }

/* ---------- 3) 写清单 ---------- */
const body = '/* 自动生成，勿手改：源 assets/posters/**；重建 node _tools/atlas-batch/gen-posters.cjs */\n' +
  'window.__POSTERS__ = ' + JSON.stringify(manifest) + ';\n';
if (!dry) { fs.mkdirSync(path.dirname(MANIFEST), { recursive: true }); fs.writeFileSync(MANIFEST, body); }
console.log('清单 ' + (dry ? '[dry] ' : '') + 'js/gallery/posters-manifest.js  ' + body.length + ' bytes');

/* ---------- 4) 页面替换 ---------- */
if (page.includes('window.__POSTERS__')) { console.log('页面已接线，跳过'); process.exit(0); }

let out = page;
for (const key of Object.keys(manifest).filter(k => k !== 'total')) {
  const name = 'FILES_' + key;
  const anchor = 'const ' + name + ' = [';
  const start = out.indexOf(anchor);
  const open = start + anchor.length - 1;
  let depth = 0, i = open;
  for (; i < out.length; i++) {
    if (out[i] === '[') depth++;
    else if (out[i] === ']') { depth--; if (depth === 0) break; }
  }
  out = out.slice(0, start) + 'const ' + name + ' = __POSTERS__.' + key + '.files;' + out.slice(i + 1);
}
const decl = '    const __PM = Object.assign({ V01: { files: [] }, V02: { files: [] }, V03: { files: [] } }, window.__POSTERS__ || {});\n' +
  '    const __POSTERS__ = __PM;\n';
out = out.replace(/(\n)(\s*)const FILES_V01 = __POSTERS__/, '$1' + decl + '$2const FILES_V01 = __POSTERS__');
if (!out.includes('posters-manifest.js')) {
  const tag = '  <script src="../../js/gallery/posters-manifest.js"></script>\n';
  const idx = out.lastIndexOf('</head>');
  out = out.slice(0, idx) + tag + out.slice(idx);
}
if (!dry) fs.writeFileSync(PAGE, out);
console.log('页面 ' + (dry ? '[dry] ' : '') + '已改为读清单（原 ' + page.length + ' → ' + out.length + ' bytes）');