#!/usr/bin/env node
/**
 * 抓 chineseposters 全量列表索引（slug + 标题 + 年代），供本地按年份筛选。
 * 列表页每行标题形如 "An order ... (1925)" / "... (ca. 1955)" / "... (n.a.)"。
 * 用法：node _tools/media/build_cp_index.cjs [--from=0] [--per=120]
 * 输出：_local/media/cp_index.json（可断点续跑，按 slug 去重合并）
 */
'use strict';
const fs = require('fs');
const path = require('path');

const args = {};
for (const a of process.argv.slice(2)) {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  if (m) args[m[1]] = m[2] === undefined ? true : m[2];
}
const BASE = 'https://www.chineseposters.net';
const PER = parseInt(args.per || '120', 10);
const OUT = args.out || '_local/media/cp_index.json';
const UA = 'QmlmCorpusResearch/1.0 (local research; polite 2.5s)';
const DELAY = 2500;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function stripTags(h) {
  return h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').replace(/\.\.\.|…/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

async function get(url, retries = 3) {
  let last;
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return Buffer.from(await res.arrayBuffer()).toString('utf8');
    } catch (e) { last = e; await sleep(2000 * (i + 1)); }
  }
  throw last;
}

function parseRows(html) {
  const rows = [];
  const re = /<div class="views-field views-field-title">[\s\S]*?<a href="\/posters\/([a-z0-9][a-z0-9-]*[a-z0-9])"[^>]*>([\s\S]*?)<\/a>/g;
  for (const m of html.matchAll(re)) {
    const slug = m[1];
    if (slug === 'posters') continue;
    let title = stripTags(m[2]);
    let year = '', yearRaw = '';
    const ym = title.match(/\(([^()]*)\)\s*$/);
    if (ym) { yearRaw = ym[1].trim(); title = title.slice(0, ym.index).trim(); }
    const digits = yearRaw.match(/(1[89]\d{2}|20\d{2})/);
    if (digits) year = digits[1];
    else if (/^n\.?a\.?$/i.test(yearRaw)) year = '';
    else year = '';
    rows.push({ slug, title, year, yearRaw });
  }
  return rows;
}

async function main() {
  let idx = { generator: '_tools/media/build_cp_index.cjs', per: PER, lastPage: -1, updatedAt: '', items: [] };
  if (fs.existsSync(OUT)) {
    try { idx = { ...idx, ...JSON.parse(fs.readFileSync(OUT, 'utf8')) }; } catch { /* ignore */ }
  }
  const bySlug = new Map((idx.items || []).map((x) => [x.slug, x]));
  let p = args.from !== undefined ? parseInt(args.from, 10) : idx.lastPage + 1;
  let emptyStreak = 0;
  for (;;) {
    const url = `${BASE}/posters/posters?items_per_page=${PER}&page=${p}`;
    let html;
    try { html = await get(url); } catch (e) {
      console.log(`page ${p} FAIL ${e.message} — 停止`);
      break;
    }
    const rows = parseRows(html);
    if (rows.length === 0) {
      emptyStreak++;
      console.log(`page ${p}: 0 rows (emptyStreak=${emptyStreak})`);
      if (emptyStreak >= 2) break;
    } else {
      emptyStreak = 0;
      for (const r of rows) bySlug.set(r.slug, r);
      idx.items = [...bySlug.values()];
      idx.lastPage = p;
      idx.updatedAt = new Date().toISOString();
      idx.pagesParsed = idx.lastPage + 1;
      fs.writeFileSync(OUT, JSON.stringify(idx));
      console.log(`page ${p}: +${rows.length} rows, total ${idx.items.length}, years ${idx.items.filter(x => x.year).length}`);
    }
    p++;
    if (p > 200) break;
    await sleep(DELAY);
  }
  idx.items = [...bySlug.values()];
  fs.writeFileSync(OUT, JSON.stringify(idx));
  const y = idx.items.filter((x) => x.year);
  console.log(`\nDONE pages=${idx.lastPage + 1} items=${idx.items.length} withYear=${y.length}`);
}

main().catch((e) => { console.error('FATAL', e); process.exit(1); });