#!/usr/bin/env node
/**
 * chineseposters.net 限速抓取（试采/批量）
 * - 列表页 → 详情页 → 原图，全部限速 2.5s/请求，失败重试 3 次
 * - 图片落 _local/media/raw/chineseposters/（gitignore，不发布）
 * - 元数据落 data/media-sources.json（资料账本登记口，见 doc/materials/registration.md §1）
 * 用法：node _tools/media/fetch_chineseposters.cjs --limit=20 [--pages=1]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const args = {};
for (const a of process.argv.slice(2)) {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  if (m) args[m[1]] = m[2] === undefined ? true : m[2];
}
const LIMIT = parseInt(args.limit || '20', 10);
const PAGES = parseInt(args.pages || '1', 10);
const OUT_DIR = args.out || '_local/media/raw/chineseposters';
const MANIFEST = args.manifest || '_local/media/manifest.chineseposters.json';
const DATA = args.data || 'data/media-sources.json';
const BASE = 'https://www.chineseposters.net';
const UA = 'QmlmCorpusResearch/1.0 (local research; polite 2.5s; contact: owner)';
const DELAY = 2500;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function stripTags(h) {
  return h
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#0?39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

async function get(url, { binary = false, retries = 3 } = {}) {
  let lastErr;
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      return binary ? buf : buf.toString('utf8');
    } catch (e) {
      lastErr = e;
      await sleep(1500 * (i + 1));
    }
  }
  throw lastErr;
}

function jpegSize(b) {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const marker = b[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    }
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}

function parseDetail(html, slug) {
  const text = stripTags(html);
  const pick = (re) => { const m = text.match(re); return m ? m[1].trim() : ''; };
  const title = (() => {
    const tm = html.match(/<title>([\s\S]*?)<\/title>/i);
    if (tm) {
      const first = stripTags(tm[1]).split('|')[0].trim();
      if (first && first !== 'Chineseposters.net') return first;
    }
    const hm = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)]
      .map((m) => stripTags(m[1]))
      .find((s) => s && s !== 'Chineseposters.net');
    return hm || '';
  })();
  const titleZh = (() => {
    const m = html.match(/field--name-field-titlechinese[^>]*>([\s\S]*?)<\/div>/i);
    return m ? stripTags(m[1]) : '';
  })();
  const image = (() => {
    const og = html.match(/<meta[^>]+property="og:image"[^>]*>/i);
    if (og) {
      const c = og[0].match(/content="([^"]+)"/i);
      if (c) return c[1];
    }
    const m = html.match(/<img[^>]+src="((?:https?:\/\/[^"]+)?\/sites\/default\/files\/(?!.*(?:css|js|sitepics|styles\/small))[^"]+\.(?:jpg|jpeg|png))"/i);
    return m ? m[1] : '';
  })();
  return {
    slug,
    title,
    titleZh,
    designer: pick(/Designer\s+(.*?)\s+Date\b/s),
    date: pick(/Date\s+(.*?)\s+Publisher\b/s),
    publisher: pick(/Publisher\s+(.*?)\s+(?:Size|Technique|Call nr|Collection)\b/s),
    size: pick(/Size\s+(.*?)\s+(?:Call nr|Collection|Designer|Publisher)\b/s),
    callNr: pick(/Call nr\.?\s*([A-Za-z0-9-]+)/i),
    collection: pick(/Collection\s+(.*?)\s*(?:Designer|Publisher|Size|Call nr|$)/),
    image,
  };
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  let slugs = [];
  if (args.sitemap) {
    console.log('[1/4] 读 sitemap…');
    const idx = await get(`${BASE}/sitemap.xml`);
    const kids = [...idx.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    for (const u of kids) {
      const xml = await get(u.replace(/^http:\/\//, 'https://'));
      for (const m of xml.matchAll(/\/posters\/([a-z0-9][a-z0-9-]*[a-z0-9])(?:["<])/g)) {
        if (m[1] !== 'posters' && !slugs.includes(m[1])) slugs.push(m[1]);
      }
      console.log(`      ${u} → 累计 ${slugs.length} 条`);
      await sleep(DELAY);
    }
  } else {
    console.log(`[1/4] 拉列表页 ${PAGES} 页…`);
    for (let p = 0; p < PAGES; p++) {
      const url = `${BASE}/posters/posters?page=${p}`;
      const html = await get(url);
      for (const m of html.matchAll(/href="\/posters\/([a-z0-9][a-z0-9-]*[a-z0-9])"/g)) {
        const s = m[1];
        if (s !== 'posters' && !slugs.includes(s)) slugs.push(s);
      }
      await sleep(DELAY);
    }
  }
  if (args['skip-existing'] && fs.existsSync(DATA)) {
    try {
      const prev = JSON.parse(fs.readFileSync(DATA, 'utf8'));
      const done = new Set((prev.items || []).map((x) => String(x.id).replace(/^cp-/, '')));
      const before = slugs.length;
      slugs = slugs.filter((s) => !done.has(s));
      console.log(`      跳过已采 ${before - slugs.length} 条`);
    } catch { /* ignore */ }
  }
  console.log(`      候选 ${slugs.length} 条，取前 ${LIMIT} 条`);
  const picked = slugs.slice(0, LIMIT);

  console.log('[2/4] 抓详情…');
  const items = [];
  for (let i = 0; i < picked.length; i++) {
    const slug = picked[i];
    try {
      const html = await get(`${BASE}/posters/${slug}`);
      const d = parseDetail(html, slug);
      if (!d.image) throw new Error('no image');
      items.push(d);
      console.log(`  ${i + 1}/${picked.length} ${slug}  ${d.title.slice(0, 50)}`);
    } catch (e) {
      console.log(`  ${i + 1}/${picked.length} ${slug}  FAIL ${e.message}`);
    }
    await sleep(DELAY);
  }

  console.log('[3/4] 下载原图…');
  const rows = [];
  for (let i = 0; i < items.length; i++) {
    const d = items[i];
    try {
      const imgUrl = /^https?:\/\//i.test(d.image) ? d.image : BASE + d.image;
      const buf = await get(imgUrl, { binary: true });
      const file = path.join(OUT_DIR, `${d.slug}.jpg`);
      fs.writeFileSync(file, buf);
      const dim = jpegSize(buf);
      rows.push({
        id: `cp-${d.slug}`,
        category: 'poster',
        source: 'chineseposters.net',
        title: d.title,
        titleZh: d.titleZh,
        designer: d.designer,
        date: d.date,
        publisher: d.publisher,
        size: d.size,
        collection: d.collection,
        callNr: d.callNr,
        pageUrl: `${BASE}/posters/${d.slug}`,
        imageUrl: imgUrl,
        file: file.replace(/\\/g, '/'),
        sha256: crypto.createHash('sha256').update(buf).digest('hex'),
        bytes: buf.length,
        width: dim ? dim.width : null,
        height: dim ? dim.height : null,
        license: 'unknown',
        licenseNote: '站点不持版权、用户自负；仅 L2 本地存档，未获 L1 发布许可',
        retrievedAt: new Date().toISOString().slice(0, 10),
      });
      console.log(`  ${i + 1}/${items.length} ${d.slug}.jpg ${(buf.length / 1024).toFixed(1)} KB ${dim ? dim.width + 'x' + dim.height : ''}`);
    } catch (e) {
      console.log(`  ${i + 1}/${items.length} ${d.slug} FAIL ${e.message}`);
    }
    await sleep(1500);
  }

  console.log('[4/4] 写 manifest…');
  let manifest = { version: 1, generatedAt: '', generator: '_tools/media/fetch_chineseposters.cjs', source: 'chineseposters.net', licenseCaveat: '站点 FAQ 明示不持版权、用户自负；本批只做 L2 本地存档，未定 L1。', count: 0, items: [] };
  if (fs.existsSync(MANIFEST)) {
    try {
      const prev = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
      manifest = { ...manifest, ...prev, items: Array.isArray(prev.items) ? prev.items : [] };
    } catch { /* keep default */ }
  }
  const mById = new Map(manifest.items.map((x) => [x.id, x]));
  for (const r of rows) mById.set(r.id, r);
  manifest.items = [...mById.values()];
  manifest.count = manifest.items.length;
  manifest.generatedAt = new Date().toISOString();
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  let data = { version: 1, updatedAt: '', schema: 'doc/materials/registration.md §1', items: [] };
  if (fs.existsSync(DATA)) {
    try { data = JSON.parse(fs.readFileSync(DATA, 'utf8')); if (!Array.isArray(data.items)) data.items = []; } catch { /* keep default */ }
  }
  const byId = new Map(data.items.map((x) => [x.id, x]));
  for (const r of rows) byId.set(r.id, r);
  data.items = [...byId.values()];
  data.updatedAt = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(DATA, JSON.stringify(data, null, 2) + '\n', 'utf8');

  const total = rows.reduce((s, r) => s + r.bytes, 0);
  console.log(`\n完成：${rows.length} 张 / ${(total / 1048576).toFixed(2)} MB`);
  console.log(`本地：${OUT_DIR}/`);
  console.log(`清单：${MANIFEST}（${rows.length} 条）+ ${DATA}（共 ${data.items.length} 条）`);
}

main().catch((e) => { console.error('FATAL', e); process.exit(1); });