#!/usr/bin/env node
/* 把 _research/atlas-drafts/silhouettes-6.md 里的 6 则草稿并入 atlas.json.silhouettes（按 year 升序）
 * 用法：node _tools/atlas-batch/merge-silhouettes.cjs [--dry]
 * 规则：按 year 去重；新条目带 "draft": true，所有者定稿后删掉该字段即可。
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const ATLAS = path.join(ROOT, 'data', 'international', 'atlas.json');
const dry = process.argv.includes('--dry');

const NEW = [
  { year: 1848, title: '宣言与革命之年', draft: true, text: '《共产党宣言》在伦敦付印的同一年，巴黎、维也纳、柏林、米兰相继起火。宣言给这场席卷欧洲的起义提供了语言，起义却没能给它提供政权——思想可以先到，力量常常迟到。' },
  { year: 1905, title: '预演', draft: true, text: '一月九日，圣彼得堡的工人举着圣像和沙皇像走向冬宫，等来的是枪声。这一年没有推翻沙皇，却逼出了苏维埃这个新东西——十二年后，布尔什维克拿它当了政权的骨架。' },
  { year: 1921, title: '两种开端', draft: true, text: '这一年，共产国际的支部名册上添了一个只有五十几个人的党；同一年，俄共在饥荒与喀琅施塔得之后收紧了党内。一个刚刚开始，一个已经开始回答「革命之后怎么办」。' },
  { year: 1949, title: '一半地球', draft: true, text: '一个占世界人口四分之一的政权在这一年换了旗号，社会主义从「一国」变成「阵营」。胜利来得比预想快，治理的难题也来得比预想快——接管城市、恢复生产，没有一样是宣言里写过的。' },
  { year: 1975, title: '三国易帜', draft: true, text: '西贡陷落、万象易帜、罗安达在独立前夜就陷入内战——一九七五年把「民族解放」和「谁来执政」拆成了两个问题。有的地方答对了第一题，卡在第二题上很多年。' },
  { year: 1991, title: '名单作废', draft: true, text: '八一九的政变三天就散了，十二月的旗子降下来时没有人开枪。一个存在了六十九年的国家在文件上结束——它留下的问题不是「为什么垮」，而是「垮掉之前那二十年，普通人过的是什么日子」。' }
];

const atlas = JSON.parse(fs.readFileSync(ATLAS, 'utf8'));
const have = new Set((atlas.silhouettes || []).map(s => s.year));
const add = NEW.filter(s => !have.has(s.year));
if (!add.length) { console.log('无新增（全部年份已存在）'); process.exit(0); }
if (dry) { console.log(`[dry] 将新增 ${add.length} 则：` + add.map(s => s.year).join(', ')); process.exit(0); }

atlas.silhouettes = [...(atlas.silhouettes || []), ...add].sort((a, b) => a.year - b.year);
atlas.updatedAt = atlas.updatedAt || '2026-11-20';
fs.writeFileSync(ATLAS, JSON.stringify(atlas, null, 2) + '\n');

// 写后校验
const re = JSON.parse(fs.readFileSync(ATLAS, 'utf8'));
const ok = add.every(s => re.silhouettes.some(x => x.year === s.year && x.title === s.title));
console.log(`silhouettes ${have.size} -> ${re.silhouettes.length}；全部命中：${ok}`);
process.exit(ok ? 0 : 1);