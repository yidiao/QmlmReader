#!/usr/bin/env node
/**
 * 按年份（默认 1949–1978）从 chineseposters 抓详情 + 原图，落外部资料库并写登记表。
 * 依赖 _local/media/cp_index.json（build_cp_index.cjs 产出）。
 * 用法：node _tools/media/fetch_cp_years.cjs --years=1949-1978 --limit=50
 * 可断点续跑：已登记的 id 自动跳过。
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
const BASE = 'https://www.chineseposters.net';
const INDEX = args.index || '_local/media/cp_index.json';
const REG = args.reg || 'data/media-sources.json';
const LIB = args.lib || 'D:/AI Pj/金星与赤旗-资料集/短言语料-素材';
const SUB = args.sub || '宣传画-中国-chineseposters';
const IMG_DIR = `${LIB}/${SUB}/images`;
const MAN = `${LIB}/${SUB}/manifest.json`;
const [y0, y1] = (args.years || '1949-1978').split('-').map(Number);
const LIMIT = parseInt(args.limit || '50', 10);
const DELAY = 2500;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = 'QmlmCorpusResearch/1.0 (local research; polite 2.5s)';

function stripTags(h) {
  return h.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
}
async function get(url, { binary = false, retries = 3 } = {}) {
  let last;
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      return binary ? buf : buf.toString('utf8');
    } catch (e) { last = e; await sleep(1500 * (i + 1)); }
  }
  throw last;
}
function jpegSize(b) {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const mk = b[i + 1];
    if (mk >= 0xc0 && mk <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mk)) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}
function parseDetail(html, slug) {
  const text = stripTags(html);
  const pick = (re) => { const m = text.match(re); return m ? m[1].trim() : ''; };
  const title = (() => {
    const tm = html.match(/<title>([\s\S]*?)<\/title>/i);
    if (tm) { const f = stripTags(tm[1]).split('|')[0].trim(); if (f && f !== 'Chineseposters.net') return f; }
    return '';
  })();
  const titleZh = (() => {
    const m = html.match(/field--name-field-titlechinese[^>]*>([\s\S]*?)<\/div>/i);
    return m ? stripTags(m[1]) : '';
  })();
  const image = (() => {
    const og = html.match(/<meta[^>]+property="og:image"[^>]*>/i);
    if (og) { const c = og[0].match(/content="([^"]+)"/i); if (c) return c[1]; }
    const m = html.match(/<img[^>]+src="((?:https?:\/\/[^"]+)?\/sites\/default\/files\/(?!.*(?:css|js|sitepics|styles\/small))[^"]+\.(?:jpg|jpeg|png))"/i);
    return m ? m[1] : '';
  })();
  return {
    slug, title, titleZh,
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
  fs.mkdirSync(IMG_DIR, { recursive: true });
  const idx = JSON.parse(fs.readFileSync(INDEX, 'utf8'));
  let reg = { version: 1, updatedAt: '', schema: 'doc/materials/registration.md §1', libraryRoot: LIB, items: [] };
  if (fs.existsSync(REG)) { try { reg = { ...reg, ...JSON.parse(fs.readFileSync(REG, 'utf8')) }; } catch { /* ignore */ } }
  const done = new Set(reg.items.map((x) => String(x.id)));
  const SKIP = '_local/media/cp_skip.json';
  let skip = new Set();
  if (fs.existsSync(SKIP)) { try { skip = new Set(JSON.parse(fs.readFileSync(SKIP, 'utf8'))); } catch { /* ignore */ } }
  let queue = idx.items
    .filter((x) => x.year && +x.year >= y0 && +x.year <= y1)
    .filter((x) => !done.has('cp-' + x.slug) && !skip.has(x.slug))
    .sort((a, b) => (+a.year - +b.year) || a.slug.localeCompare(b.slug));
  console.log(`年份 ${y0}-${y1}: 命中 ${idx.items.filter(x => x.year && +x.year >= y0 && +x.year <= y1).length}，待采 ${queue.length}，本轮 ${Math.min(LIMIT, queue.length)}`);
  queue = queue.slice(0, LIMIT);

  let ok = 0, fail = 0;
  for (let i = 0; i < queue.length; i++) {
    const it = queue[i];
    const tag = `[${i + 1}/${queue.length}] ${it.year} ${it.slug}`;
    try {
      const html = await get(`${BASE}/posters/${it.slug}`);
      const d = parseDetail(html, it.slug);
      if (!d.image) throw new Error('no image');
      const imgUrl = /^https?:\/\//i.test(d.image) ? d.image : BASE + d.image;
      const buf = await get(imgUrl, { binary: true });
      const file = path.join(IMG_DIR, `${it.slug}.jpg`);
      fs.writeFileSync(file, buf);
      const dim = jpegSize(buf);
      const row = {
        id: 'cp-' + it.slug,
        category: 'poster-cn',
        source: 'chineseposters.net',
        title: d.title || it.title,
        titleZh: d.titleZh,
        designer: d.designer,
        date: d.date || it.yearRaw,
        publisher: d.publisher,
        size: d.size,
        collection: d.collection,
        callNr: d.callNr,
        pageUrl: `${BASE}/posters/${it.slug}`,
        imageUrl: imgUrl,
        libraryRel: `${SUB}/images/${it.slug}.jpg`,
        file,
        sha256: crypto.createHash('sha256').update(buf).digest('hex'),
        bytes: buf.length,
        width: dim ? dim.width : null,
        height: dim ? dim.height : null,
        license: 'unknown',
        licenseNote: '站点不持版权、用户自负；仅本地存档，未获 L1 发布许可',
        retrievedAt: new Date().toISOString().slice(0, 10),
      };
      reg.items.push(row);
      reg.updatedAt = new Date().toISOString().slice(0, 10);
      fs.writeFileSync(REG, JSON.stringify(reg, null, 2) + '\n');
      const man = { version: 1, generatedAt: new Date().toISOString(), generator: '_tools/media/fetch_cp_years.cjs', source: 'chineseposters.net', libraryRoot: LIB, licenseCaveat: '站点 FAQ 明示不持版权、用户自负；仅本地存档，未获 L1 发布许可。', count: reg.items.length, items: reg.items };
      fs.writeFileSync(MAN, JSON.stringify(man, null, 2) + '\n');
      ok++;
      console.log(`${tag} OK ${(buf.length / 1024).toFixed(0)}KB ${dim ? dim.width + 'x' + dim.height : ''} | ${row.title.slice(0, 46)}`);
    } catch (e) {
      fail++;
      if (/HTTP 404/.test(e.message)) {
        skip.add(it.slug);
        fs.writeFileSync(SKIP, JSON.stringify([...skip], null, 1) + '\n');
        console.log(`${tag} FAIL 404（已记入 skip，后续不再重试）`);
      } else {
        // 连续失败计数：同一 slug 累计 2 次仍失败 → 判永久坏页，记 skip
        const FC = '_local/media/cp_failcount.json';
        let fc = {};
        if (fs.existsSync(FC)) { try { fc = JSON.parse(fs.readFileSync(FC, 'utf8')); } catch { /* ignore */ } }
        fc[it.slug] = (fc[it.slug] || 0) + 1;
        if (fc[it.slug] >= 2) {
          skip.add(it.slug);
          fs.writeFileSync(SKIP, JSON.stringify([...skip], null, 1) + '\n');
          console.log(`${tag} FAIL ${e.message}（累计 ${fc[it.slug]} 次，已记入 skip）`);
        } else {
          console.log(`${tag} FAIL ${e.message}（第 ${fc[it.slug]} 次，下轮再试）`);
        }
        fs.writeFileSync(FC, JSON.stringify(fc, null, 1) + '\n');
      }
    }
    await sleep(DELAY);
  }
  console.log(`\n本轮 OK ${ok} / FAIL ${fail}；登记总数 ${reg.items.length}`);
}

main().catch((e) => { console.error('FATAL', e); process.exit(1); });