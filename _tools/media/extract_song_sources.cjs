#!/usr/bin/env node
/**
 * 从 html/gallery/music.html 抽取「页面已上架的 17 首」的 B 站链接，
 * 生成 data/red-songs-sources.json（byId/byTitle），供 fetch_songs.cjs 优先使用显式来源。
 * 只读页面，不修改 data/red-songs.json。
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const HTML = path.join(ROOT, 'html', 'gallery', 'music.html');
const SONGS = path.join(ROOT, 'data', 'red-songs.json');
const OUT = path.join(ROOT, 'data', 'red-songs-sources.json');

const html = fs.readFileSync(HTML, 'utf8');
const songs = JSON.parse(fs.readFileSync(SONGS, 'utf8')).songs;

const cards = html.split('<div class="music-detail-card">').slice(1);
const byTitle = {};
for (const raw of cards) {
  const card = raw.split('<div class="music-detail-card">')[0];
  const t = (card.match(/<h3>([^<]+)<\/h3>/) || [])[1];
  if (!t) continue;
  const links = [];
  const re = /href="(https:\/\/www\.bilibili\.com\/video\/(BV[0-9A-Za-z]+))"[^>]*>([^<]*)</g;
  let m;
  while ((m = re.exec(card))) links.push({ bvid: m[2], label: m[3].trim(), url: m[1] });
  if (links.length) byTitle[t.trim()] = links;
}

function findSong(title) {
  const n = s => String(s).replace(/\s+/g, '').toLowerCase();
  return songs.find(s => n(s.title) === n(title) || (s.alias || []).some(a => n(a) === n(title)));
}

const byId = {};
const unmatched = [];
for (const [title, links] of Object.entries(byTitle)) {
  const s = findSong(title);
  if (!s) { unmatched.push(title); continue; }
  byId[s.id] = links;
}

const out = {
  version: 1,
  note: '来源：html/gallery/music.html 已上架页面。显式 B 站版本优先于搜索解析；label 为页面上的版本名。',
  updatedAt: new Date().toISOString().slice(0, 10),
  byId,
  byTitle,
  unmatchedPageTitles: unmatched,
};
fs.writeFileSync(OUT, JSON.stringify(out, null, 1), 'utf8');
console.log('titles', Object.keys(byTitle).length, 'links', Object.values(byTitle).reduce((a, b) => a + b.length, 0), 'byId', Object.keys(byId).length, 'unmatched', unmatched.join('/'));
