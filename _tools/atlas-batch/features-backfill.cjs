/* 专题回填：features.comintern 扩写 + features.genealogy 增补
 * 依据：comintern（一大文献）、comintern2（二大记录，1920-07-19—08-07，列宁民族和殖民地问题报告、马林补充提纲）、
 *       dimitrov（七大报告 1935-08-02）、dissolution（1943-05 解散声明）、china（中共党史，共产国际代表出席一大）、
 *       cominform（1947 情报局）、debate（中苏论战文献）
 * 幂等：整体覆盖 features.comintern.paragraphs / sources，genealogy 按 label 去重追加。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const ATLAS = path.join(ROOT, 'data', 'international', 'atlas.json');
const a = JSON.parse(fs.readFileSync(ATLAS, 'utf8'));

/* 新增来源：共产国际二大记录 */
if (!a.sources.comintern2) {
  a.sources.comintern2 = {
    title: '共产国际第二次代表大会会议记录（1920年7月19日—8月7日，彼得格勒）',
    url: 'https://www.marxists.org/history/international/comintern/2nd-congress/index.htm',
    kind: '历史文献档案',
    date: '1920-07-19'
  };
}

a.features.comintern = {
  title: '共产国际：贡献、转折与需要具体研究的经验',
  paragraphs: [
    '共产国际1919年3月在莫斯科成立，是各国共产党按民主集中制组织起来的联合机构。二大通过加入条件与组织原则，把“世界党”式的集中领导制度化；这套体制既加快了建党，也埋下了远离各国实际的隐患。',
    '1920年二大把殖民地问题列入议程：列宁作《民族和殖民地问题报告》，马林提出补充提纲，主张殖民地半殖民地的革命力量可以同资产阶级民族运动作有条件联合。这一转向影响了中国共产党、印度共产党、越南共产党的早期纲领，但如何联合、由谁领导，后来在各国都发生过激烈争论。',
    '共产国际帮助各国党成长：干部教育、理论翻译、报刊与国际联系，把十月革命后的国际主义变成持续的组织网络。1935年七大讨论反法西斯工人统一战线与人民阵线，为各国党在反法西斯战争中扩大联合提供了策略资源；其贡献须以各国具体活动检验，不能只看机关决议。',
    '集中领导同各国实际不相适应的矛盾，也属于必须研究的历史经验。1920年代至1930年代，共产国际的决议多次要求各国党照搬俄国经验，给中国革命、德国工人运动等造成损失；这些判断需要按国别档案具体核对，不能笼统归因。',
    '1943年5月，共产国际主席团提议解散，声明明确承认各国发展道路与情况的差异，各国党的自主性随之提高。解散不等于国际联系终结：1947年成立共产党情报局，1956年以后中苏两党围绕和平过渡、斯大林评价等问题公开论战，国际共运进入多中心阶段。',
    '阅读共产国际史要区分三层：机关决议的自我表述、各国党的实际执行、以及后来研究者的评价。本站把三者分开列示，不把某一方的定性写成定论。'
  ],
  sources: ['comintern', 'comintern2', 'dimitrov', 'dissolution', 'china', 'cominform', 'debate']
};

/* 毛派谱系增补 */
const addRows = [
  ['秘鲁', '1960年代从秘共分裂出的“光辉道路”以毛主义为旗号，1980年起转入武装斗争；1992年领导人被捕后组织瓦解，余部分散。其暴力手段与平民伤亡须与理论主张分开评价，不能以“毛主义”一词代替具体历史判断。'],
  ['南亚', '印度之外，尼泊尔、斯里兰卡都有自称毛主义或受毛主义影响的组织；它们在议会政治、武装斗争与群众工作之间的选择差异很大，须按组织逐一核对，不套用同一模式。']
];
const existingLabels = new Set(a.features.genealogy.map(g => g[0]));
for (const row of addRows) {
  if (!existingLabels.has(row[0])) a.features.genealogy.push(row);
}

a.updatedAt = new Date().toISOString().slice(0, 10);
fs.writeFileSync(ATLAS, JSON.stringify(a));
console.log('features.comintern paragraphs:', a.features.comintern.paragraphs.length,
  'sources:', a.features.comintern.sources.length,
  'genealogy rows:', a.features.genealogy.length);
console.log('atlas size', fs.statSync(ATLAS).size);
