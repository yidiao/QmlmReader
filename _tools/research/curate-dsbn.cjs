#!/usr/bin/env node
/* 人工精选：从 _research/calendar-dsbn/entries.json（自动抽取 83 条）中挑出可入日历的条目，
 * 重写标题/分类/性质，生成 _research/calendar-dsbn/curated.json。
 * 保留的每条仍带 src（日页 URL）与 raw（本地文件名），供 evidence.md 追溯。
 * 用法：node _tools/research/curate-dsbn.cjs
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const IN = path.join(ROOT, '_research', 'calendar-dsbn', 'entries.json');
const OUT = path.join(ROOT, '_research', 'calendar-dsbn', 'curated.json');

const parsed = JSON.parse(fs.readFileSync(IN, 'utf8'));

/* idx（1 基，对应 entries.json 顺序）→ [标题, 类, 性] */
const PICKS = {
  2: ['毛泽东批示"鞍钢宪法"', 'political', 'positive'],
  3: ['中央起草反对官僚主义指示', 'political', 'positive'],
  4: ['毛泽东提出"冷战共处"判断', 'political', 'neutral'],
  6: ['毛泽东号召大兴调查研究之风', 'political', 'positive'],
  7: ['中共八届九中全会召开', 'political', 'neutral'],
  12: ['毛泽东在七千人大会讲民主集中制', 'political', 'neutral'],
  14: ['刘少奇主持西楼会议', 'political', 'neutral'],
  15: ['周恩来强调"要说真话，鼓真劲"', 'political', 'positive'],
  16: ['陈云讲"交换、比较、反复"', 'political', 'positive'],
  17: ['周恩来提出四个现代化任务', 'political', 'positive'],
  18: ['陈云主持中央财经小组会议', 'political', 'neutral'],
  19: ['周恩来强调科学技术现代化是关键', 'political', 'positive'],
  20: ['毛泽东题词"向雷锋同志学习"', 'culture', 'positive'],
  22: ['邓小平提出政策要有利于发展生产力', 'political', 'positive'],
  23: ['毛泽东接见斯特朗谈"科学是无限的"', 'culture', 'positive'],
  24: ['中法两国建立外交关系', 'political', 'positive'],
  25: ['毛泽东再谈"两个中间地带"', 'political', 'neutral'],
  26: ['周恩来访锡兰签署中锡联合公报', 'political', 'positive'],
  28: ['毛泽东提出三五计划要留有余地', 'political', 'neutral'],
  29: ['周恩来强调"植树造林是百年大计"', 'political', 'positive'],
  30: ['《人民日报》刊发焦裕禄长篇通讯', 'culture', 'positive'],
  31: ['毛泽东发表"五二〇"声明', 'political', 'neutral'],
  32: ['尼克松访华，毛泽东与其会见', 'political', 'neutral'],
  33: ['毛泽东会见基辛格', 'political', 'neutral'],
  34: ['毛泽东阐述"三个世界"划分', 'political', 'neutral'],
  35: ['邓小平联大阐述三个世界思想', 'political', 'neutral'],
  36: ['周恩来四届人大重申四个现代化', 'political', 'positive'],
  37: ['邓小平谈"别国经验只能做参考"', 'political', 'positive'],
  38: ['邓小平重申"不称霸"原则', 'political', 'positive'],
  40: ['联合国安理会为周恩来逝世默哀', 'person', 'neutral'],
  41: ['天津群众自发悼念周恩来', 'person', 'neutral'],
  42: ['中法签署政府间科学技术协定', 'political', 'positive'],
  43: ['邓小平谈中美关系关键在台湾问题', 'political', 'neutral'],
  44: ['邓小平出席五届全国人大一次会议', 'political', 'neutral'],
  45: ['邓小平主张提法"还是稳当一点好"', 'political', 'neutral'],
  48: ['邓小平提出四个现代化关键在科技', 'culture', 'positive'],
  49: ['邓小平谈按劳分配的社会主义性质', 'political', 'positive'],
  52: ['邓小平提出学校要整顿、多招学生', 'culture', 'positive'],
  54: ['邓小平在全国教育工作会议讲话', 'culture', 'positive'],
  55: ['邓小平谈技术引进与自主创造', 'political', 'positive'],
  56: ['邓小平提出科学技术本身没有阶级性', 'culture', 'positive'],
  58: ['邓小平谈对第三世界的责任', 'political', 'neutral'],
  59: ['邓小平谈对外政策的依据', 'political', 'neutral'],
  62: ['全国人大常委会发表《告台湾同胞书》', 'political', 'positive'],
  64: ['邓小平重申毛泽东思想仍是指导思想', 'political', 'neutral'],
  65: ['邓小平访问美国', 'political', 'positive'],
  71: ['邓小平谈和平解决台湾问题', 'political', 'neutral'],
  74: ['邓小平阐述对外开放政策', 'political', 'positive'],
  75: ['邓小平提出"中国式的四个现代化"', 'political', 'positive'],
  76: ['邓小平提出坚持四项基本原则', 'political', 'neutral'],
  77: ['邓小平谈香港主权与特殊地位', 'political', 'neutral'],
  78: ['邓小平提出走中国式现代化道路', 'political', 'positive'],
  80: ['中央工作会议确定"调整、改革、整顿、提高"', 'political', 'positive'],
  83: ['邓小平阐述新时期人民政协性质任务', 'political', 'neutral']
};

const cleanDesc = s => {
  let d = s.replace(/\s+/g, ' ').trim();
  d = d.replace(/^(至|到|—|–|-)?\s*\d{1,2}\s*日[，,]?\s*/, '').replace(/^[，。；：、,.;:]\s*/, '');
  const cut = d.indexOf('。');
  if (cut > 12) d = d.slice(0, cut + 1);
  if (d.length > 132) {
    const head = d.slice(0, 128);
    const lastPunct = Math.max(head.lastIndexOf('，'), head.lastIndexOf('、'), head.lastIndexOf('；'));
    d = (lastPunct > 60 ? head.slice(0, lastPunct) : head).replace(/[，、；]$/, '') + '。';
  }
  return d;
};

const out = [];
for (const [idxStr, [title, category, nature]] of Object.entries(PICKS)) {
  const e = parsed[Number(idxStr) - 1];
  if (!e) { console.error('缺索引 ' + idxStr); process.exit(1); }
  out.push({
    date: e.date, year: e.year, title, category, nature,
    desc: cleanDesc(e.desc), src: e.src, raw: e.raw
  });
}
out.sort((a, b) => (a.year - b.year) || (a.date < b.date ? -1 : 1));
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log('curated', out.length, '| 年份分布', JSON.stringify(out.reduce((m, e) => (m[e.year] = (m[e.year] || 0) + 1, m), {})));
console.log('分类', JSON.stringify(out.reduce((m, e) => (m[e.category] = (m[e.category] || 0) + 1, m), {})));