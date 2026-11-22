#!/usr/bin/env node
/* 页面翻新 · 第一批（可复跑、幂等）：
 *  1) rectify/rectify.html —— 去掉 16 处面向用户的"占位符"前缀；把 href="#" 的"阅读全文"改为不可点的"筹备中"
 *  2) gallery/gallery.html —— 语录入口计数 33 条 → 444 条 / 33 章（与同页"33章444条"一致）
 *  3) 明显错字订正（防炫反炫 → 防修反修），其余存疑标题不动、记入翻新计划待核
 * 用法：node _tools/research/refresh-pages-1.cjs [--dry]
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const dry = process.argv.includes('--dry');

const RECTIFY = path.join(ROOT, 'html/rectify/rectify.html');
const GALLERY = path.join(ROOT, 'html/gallery/gallery.html');
const CSS = path.join(ROOT, 'css/rectify/rectify-index.css');

let changed = 0;
function report(label) { console.log('  ' + label); changed++; }

/* ---------- 1) rectify.html ---------- */
let rect = fs.readFileSync(RECTIFY, 'utf8');
const beforeH4 = (rect.match(/<h4>占位符/g) || []).length;
rect = rect.replace(/<h4>占位符/g, '<h4>');
if (beforeH4) report(`rectify: 去掉 ${beforeH4} 处 <h4>占位符</h4> 前缀`);

const beforeLink = (rect.match(/<a href="#">阅读全文 <\/a>/g) || []).length;
rect = rect.replace(/<a href="#">阅读全文 <\/a>/g, '<span class="soon-link">筹备中</span>');
if (beforeLink) report(`rectify: ${beforeLink} 处 href="#" 的"阅读全文"改为不可点"筹备中"`);

if (rect.includes('防炫反炫')) { rect = rect.replace(/防炫反炫/g, '防修反修'); report('rectify: 错字 防炫反炫 → 防修反修'); }
if (rect.includes('更多领导人正名文章待补充...')) {
  rect = rect.replace('更多领导人正名文章待补充...', '更多领导人正名文章筹备中——已完成篇目见上方"已完成"标记。');
  report('rectify: "更多领导人正名文章待补充..." 改为状态说明');
}
if (!dry) fs.writeFileSync(RECTIFY, rect);

/* ---------- 2) gallery.html ---------- */
let gal = fs.readFileSync(GALLERY, 'utf8');
if (gal.includes('查看全部（33条，含历史简析）')) {
  gal = gal.replace('查看全部（33条，含历史简析）', '查看全部（444 条 / 33 章，含历史简析）');
  report('gallery: 语录入口 33条 → 444 条 / 33 章');
}
if (!dry) fs.writeFileSync(GALLERY, gal);

/* ---------- 3) CSS：给"筹备中"一个不抢眼的样式 ---------- */
let css = fs.readFileSync(CSS, 'utf8');
if (!css.includes('.soon-link')) {
  css += `
/* 筹备中（不可点的"阅读全文"占位）：页面翻新脚本 _tools/research/refresh-pages-1.cjs 生成 */
.article-card .soon-link {
    display: inline-block;
    padding: 2px 8px;
    border: 1px dashed #c9b8ae;
    border-radius: 10px;
    color: #9b8b82;
    font-size: 0.78rem;
    cursor: default;
}
.dark-mode .article-card .soon-link { border-color: #555; color: #8a8a8a; }
`;
  if (!dry) fs.writeFileSync(CSS, css);
  report('css: 追加 .soon-link 样式');
}

console.log(dry ? `[dry] 共 ${changed} 处改动（未写入）` : `完成，共 ${changed} 处改动`);