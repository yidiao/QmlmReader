#!/usr/bin/env node
/**
 * 把 _local/media 的媒体文件迁到外部资料库，并改写登记表路径。
 * 库根：D:/AI Pj/金星与赤旗-资料集/短言语料-素材（不随 git）
 */
'use strict';
const fs = require('fs');
const path = require('path');

const LIB = 'D:/AI Pj/金星与赤旗-资料集/短言语料-素材';
const SUB = '宣传画-中国-chineseposters';
const REG = 'data/media-sources.json';
const MAN = '_local/media/manifest.chineseposters.json';

const reg = JSON.parse(fs.readFileSync(REG, 'utf8'));
reg.libraryRoot = LIB;
reg.libraryNote = '图片存外部资料库（不随 git）；本文件只保留登记字段。';
for (const it of reg.items) {
  const name = path.basename(String(it.file).replace(/\\/g, '/'));
  it.libraryRel = `${SUB}/images/${name}`;
  it.file = `${LIB}/${SUB}/images/${name}`;
}
fs.writeFileSync(REG, JSON.stringify(reg, null, 2) + '\n');

fs.mkdirSync(`${LIB}/${SUB}/images`, { recursive: true });
const man = {
  version: 1,
  generatedAt: new Date().toISOString(),
  generator: '_tools/media/fetch_chineseposters.cjs',
  source: 'chineseposters.net',
  libraryRoot: LIB,
  licenseCaveat: '站点 FAQ 明示不持版权、用户自负；本批只做本地存档，未获 L1 发布许可。',
  count: reg.items.length,
  items: reg.items,
};
fs.writeFileSync(`${LIB}/${SUB}/manifest.json`, JSON.stringify(man, null, 2) + '\n');
fs.writeFileSync(MAN, JSON.stringify(man, null, 2) + '\n');
console.log('registry items', reg.items.length, '| lib', LIB);
console.log('sample', reg.items[0].file);
