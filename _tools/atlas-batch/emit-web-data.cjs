#!/usr/bin/env node
/* 把 data/international/{memorials,news}.json 输出为浏览器可直接 <script> 载入的 JS 包装
 * （避免 file:// 下 fetch 被 CORS 拦；站点是纯静态托管，JS 全局最稳）。
 * 用法：node _tools/atlas-batch/emit-web-data.cjs
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(ROOT, 'js', 'international');

function emit(jsonRel, jsName, globalName) {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, jsonRel), 'utf8'));
  const body = '/* 自动生成，勿手改：源 ' + jsonRel + '；重建 `node _tools/atlas-batch/emit-web-data.cjs` */\n' +
    'window.' + globalName + ' = ' + JSON.stringify(data) + ';\n';
  fs.writeFileSync(path.join(OUT, jsName), body);
  const n = (data.items || []).length;
  console.log(jsName, 'ok', n, 'items', body.length, 'bytes');
}

emit('data/international/memorials.json', 'memorials-data.js', '__MEMORIALS__');
emit('data/international/news.json', 'news-data.js', '__NEWS__');