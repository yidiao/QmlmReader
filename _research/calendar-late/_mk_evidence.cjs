const fs = require('fs');
const path = require('path');
const dir = __dirname;
const raw = path.resolve(dir, '..', 'raw');
const entries = JSON.parse(fs.readFileSync(path.join(dir, 'entries.json'), 'utf8'));

const SRC = {
  cpc: { name: '《中国共产党一百年大事记（1921年7月—2021年6月）》', url: 'https://www.12371.cn/2021/06/28/ARTI1624828749818652.shtml', raw: '_research/raw/cpc100.txt', kind: '官方党史文献（中共中央党史和文献研究院，共产党员网转载）', note: '官方叙述，须对读' },
  jd100: { name: '庆祝中国共产党成立100周年大会（共产党员网）', url: 'https://www.12371.cn/2021/07/01/VIDA1625106071544847.shtml', raw: '_research/raw/jd100.txt', kind: '官方媒体（共产党员网）' },
  ershida: { name: '习近平在中共二十大上的报告（共产党员网）', url: 'https://www.12371.cn/2022/10/25/ARTI1666705047474465.shtml', raw: '_research/raw/ershida.txt', kind: '官方文献（党代会报告）' },
  npc2023: { name: '十四届全国人大一次会议选举产生新一届国家领导人（共产党员网/新华社）', url: 'https://www.12371.cn/2023/03/10/ARTI1678458182937838.shtml', raw: '_research/raw/npc2023b.txt', kind: '官方媒体（新华社）' },
  sanbao: { name: '二十届三中全会公报要点速览（共产党员网）', url: 'https://www.12371.cn/2024/07/19/ARTI1721345156225795.shtml', raw: '_research/raw/sanbao.txt', kind: '官方文献（全会公报）' },
  sibao: { name: '中国共产党第二十届中央委员会第四次全体会议公报（共产党员网）', url: 'https://www.12371.cn/2025/10/23/ARTI1761209942911315.shtml', raw: '_research/raw/sibao.txt', kind: '官方文献（全会公报）' },
  jd105: { name: '庆祝中国共产党成立105周年大会（共产党员网）', url: 'https://www.12371.cn/2026/07/01/VIDE1782912000835537.shtml', raw: '_research/raw/jd105.txt', kind: '官方媒体（共产党员网）' },
  wubao: { name: '中国共产党第二十届中央委员会第五次全体会议公报（共产党员网）', url: 'https://www.12371.cn/2026/10/29/ARTI1793267034443539.shtml', raw: '_research/raw/wubao2.txt', kind: '官方文献（全会公报）' },
  oly2022: { name: '一起向未来——北京冬奥会开幕式侧记（共产党员网/新华社）', url: 'https://www.12371.cn/2022/02/05/ARTI1644022743218100.shtml', raw: '_research/raw/oly2022.txt', kind: '官方媒体（新华社）' },
  p1_2022: { name: '领航新时代新征程新辉煌的坚强领导集体——党的新一届中央领导机构产生纪实（共产党员网）', url: 'https://www.12371.cn/2022/10/24/ARTI1666614008977785.shtml', raw: '_research/raw/p1_2022.txt', kind: '官方媒体（新华社）' },
  npcclose: { name: '习近平在十四届全国人大一次会议上的讲话（文字实录，共产党员网）', url: 'https://www.12371.cn/2023/03/13/ARTI1678693210135327.shtml', raw: '_research/raw/npcclose.txt', kind: '官方媒体（新华社）' },
  brf10: { name: '习近平在第三届“一带一路”国际合作高峰论坛开幕式上的主旨演讲（全文，共产党员网）', url: 'https://www.12371.cn/2023/10/18/ARTI1697603969233732.shtml', raw: '_research/raw/brf10.txt', kind: '官方文献（讲话全文）' },
  ce6: { name: '习近平祝贺探月工程嫦娥六号任务取得圆满成功的贺电（共产党员网）', url: 'https://www.12371.cn/2024/06/25/ARTI1719297810796616.shtml', raw: '_research/raw/ce6.txt', kind: '官方文献（贺电）' },
  medal24: { name: '习近平在国家勋章和国家荣誉称号颁授仪式上的讲话（共产党员网）', url: 'https://www.12371.cn/2024/09/29/ARTI1727589182601217.shtml', raw: '_research/raw/medal24.txt', kind: '官方文献（讲话全文）' },
  macau25b: { name: '习近平在庆祝澳门回归祖国25周年大会暨澳门特别行政区第六届政府就职典礼上的讲话（全文，共产党员网）', url: 'https://www.12371.cn/2024/12/20/ARTI1734686807265355.shtml', raw: '_research/raw/macau25b.txt', kind: '官方文献（讲话全文）' },
  y80: { name: '中央军委主席习近平签署通令 嘉奖参加纪念抗战胜利80周年阅兵全体人员（共产党员网）', url: 'https://www.12371.cn/2025/09/03/ARTI1756895650287810.shtml', raw: '_research/raw/y80.txt', kind: '官方媒体（新华社）' },
  fcic: { name: 'The Financial Crisis Inquiry Report（美国金融危机调查委员会最终报告，govinfo.gov）', url: 'https://www.govinfo.gov/content/pkg/GPO-FCIC/pdf/GPO-FCIC.pdf', raw: '_research/raw/fcic.html（PDF 原件）+ fcic_pdf_full.txt（pdftotext 抽取）', kind: '一手（美国国会授权的官方调查报告）' },
  nato_libya: { name: 'NATO — NATO and Libya', url: 'https://www.nato.int/cps/en/natohq/topics_71652.htm', raw: '_research/raw/nato_libya.txt', kind: '权威官方（北大西洋公约组织）' },
  nato_russia: { name: 'NATO — Relations with Russia', url: 'https://www.nato.int/cps/en/natohq/topics_37750.htm', raw: '_research/raw/nato_russia.txt', kind: '权威官方（北大西洋公约组织）' },
  cuba_const: { name: "Constitute Project — Cuba's Constitution of 2019", url: 'https://www.constituteproject.org/constitution/Cuba_2019.pdf?lang=en', raw: '_research/raw/cuba_const.html（PDF 原件）+ cuba_const_pdf.txt', kind: '权威汇编（Comparative Constitutions Project）' },
  ncnk_wpk7: { name: "NCNK — Documents from the 7th Workers' Party Congress, May 6-9, 2016", url: 'https://www.ncnk.org/sites/default/files/content/resources/publications/KJU_Speeches_7th_Congress.pdf', raw: '_research/raw/ncnk_wpk7.html（PDF）+ ncnk_wpk7_pdf.txt', kind: '研究机构（编译 KCNA 原文）' },
  bbc_tunisia: { name: 'BBC News — Tunisia suicide protester Mohammed Bouazizi dies', url: 'https://www.bbc.co.uk/news/world-africa-12120228', raw: '_research/raw/bbc_tunisia.txt', kind: '新闻（权威二手）' },
  bbc_occupy: { name: 'BBC News — Hundreds of Occupy Wall Street protesters arrested', url: 'https://www.bbc.co.uk/news/world-us-canada-15140671', raw: '_research/raw/bbc_occupy.txt', kind: '新闻（权威二手）' },
  kcna_kjil: { name: 'KCNA — 金正日逝世讣告（2011年12月19日播发）', url: 'http://www.kcna.co.jp/item/2011/201112/news19/20111219-04ee.html', raw: '_research/raw/kcna_kjil.txt', kind: '一手（朝鲜中央通讯社）' },
  granma_pcc8: { name: 'Granma — Central Report to the Eighth Congress of the Communist Party of Cuba', url: 'http://en.granma.cu/cuba/2021-09-27/central-report-to-the-eighth-congress-of-the-communist-party-of-cuba', raw: '_research/raw/granma_pcc8.txt', kind: '一手（古巴共产党中央机关报）' },
  lehman: { name: 'Lehman Brothers', url: 'https://en.wikipedia.org/wiki/Lehman_Brothers', raw: '_research/raw/lehman.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  nepalwar: { name: 'Nepalese Civil War', url: 'https://en.wikipedia.org/wiki/Nepalese_Civil_War', raw: '_research/raw/nepalwar.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  nepal: { name: 'Nepal', url: 'https://en.wikipedia.org/wiki/Nepal', raw: '_research/raw/nepal.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  prachanda: { name: 'Pushpa Kamal Dahal', url: 'https://en.wikipedia.org/wiki/Pushpa_Kamal_Dahal', raw: '_research/raw/prachanda.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  srilanka: { name: 'Sri Lankan Civil War', url: 'https://en.wikipedia.org/wiki/Sri_Lankan_Civil_War', raw: '_research/raw/srilanka.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  kimjongun: { name: 'Kim Jong Un', url: 'https://en.wikipedia.org/wiki/Kim_Jong_Un', raw: '_research/raw/kimjongun.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  kimjongil: { name: 'Kim Jong Il', url: 'https://en.wikipedia.org/wiki/Kim_Jong_Il', raw: '_research/raw/kimjongil.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  arabspring: { name: 'Arab Spring', url: 'https://en.wikipedia.org/wiki/Arab_Spring', raw: '_research/raw/arabspring.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  libya2011: { name: '2011 military intervention in Libya', url: 'https://en.wikipedia.org/wiki/2011_military_intervention_in_Libya', raw: '_research/raw/libya2011.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  occupy: { name: 'Occupy Wall Street', url: 'https://en.wikipedia.org/wiki/Occupy_Wall_Street', raw: '_research/raw/occupy.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  gaddafi: { name: 'Muammar Gaddafi', url: 'https://en.wikipedia.org/wiki/Muammar_Gaddafi', raw: '_research/raw/gaddafi.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  chavez: { name: 'Hugo Chávez', url: 'https://en.wikipedia.org/wiki/Hugo_Ch%C3%A1vez', raw: '_research/raw/chavez.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  crimea: { name: 'Annexation of Crimea by the Russian Federation', url: 'https://en.wikipedia.org/wiki/Annexation_of_Crimea_by_the_Russian_Federation', raw: '_research/raw/crimea.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  syriza: { name: 'Syriza', url: 'https://en.wikipedia.org/wiki/Syriza', raw: '_research/raw/syriza.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  greekref: { name: '2015 Greek bailout referendum', url: 'https://en.wikipedia.org/wiki/2015_Greek_bailout_referendum', raw: '_research/raw/greekref.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  wpk7: { name: "7th Congress of the Workers' Party of Korea", url: "https://en.wikipedia.org/wiki/7th_Congress_of_the_Workers%27_Party_of_Korea", raw: '_research/raw/wpk7.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  fidel: { name: 'Fidel Castro', url: 'https://en.wikipedia.org/wiki/Fidel_Castro', raw: '_research/raw/fidel.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  cubaref: { name: '2019 Cuban constitutional referendum', url: 'https://en.wikipedia.org/wiki/2019_Cuban_constitutional_referendum', raw: '_research/raw/cubaref.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  vcp13: { name: '13th National Congress of the Communist Party of Vietnam', url: 'https://en.wikipedia.org/wiki/13th_National_Congress_of_the_Communist_Party_of_Vietnam', raw: '_research/raw/vcp13.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  pcc: { name: 'Communist Party of Cuba', url: 'https://en.wikipedia.org/wiki/Communist_Party_of_Cuba', raw: '_research/raw/pcc.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' },
  ukraine2022: { name: 'Russian invasion of Ukraine', url: 'https://en.wikipedia.org/wiki/Russian_invasion_of_Ukraine', raw: '_research/raw/ukraine2022.txt', kind: '百科（仅线索）', note: '仅百科，待补一手' }
};

const INT = {
  '雷曼兄弟破产与国际金融危机全面爆发': { p: 'fcic', pq: 'September 15, 2008, LBI borrowed $28 billion from PDCF against $31 billion in collateral', w: 'lehman', wq: 'September 15, 2008, was the climax of the subprime mortgage crisis' },
  '多国部队对利比亚发起军事行动': { p: 'nato_libya', pq: '31 October 2011 at midnight Libyan time, a NATO AWACS concluded the last sortie（行动自 19 March 2011 起）', w: 'libya2011', wq: '19 March 2011 – 31 October 2011' },
  '克里米亚并入俄罗斯': { p: 'nato_russia', pq: 'March 2014, Russia invades the Crimean Peninsula, part of Ukraine', w: 'crimea', wq: '18 March 2014' },
  '俄罗斯对乌克兰发起特别军事行动': { p: 'nato_russia', pq: '24 February 2022 – Russia launches its full-scale invasion of Ukraine', w: 'ukraine2022', wq: '24 February 2022' },
  '古巴全民公投通过新宪法': { p: 'cuba_const', pq: 'approved by the public in a national referendum on February 24, 2019', w: 'cubaref', wq: '24 February 2019' },
  '朝鲜劳动党第七次全国代表大会': { p: 'ncnk_wpk7', pq: "Documents from the 7th Workers' Party Congress, May 6-9, 2016 ... first Party Congress since 1980", w: 'wpk7', wq: '6 May 2016, April 25 House of Culture in Pyongyang' },
  '突尼斯本·阿里政权倒台': { p: 'bbc_tunisia', pq: 'Tunisia suicide protester Mohammed Bouazizi dies（引发全国抗议的起点报道）', w: 'arabspring', wq: '14 January 2011 following the Tunisian Revolution protests' },
  '“占领华尔街”运动开始': { p: 'bbc_occupy', pq: 'Hundreds of Occupy Wall Street protesters arrested（运动现场报道）', w: 'occupy', wq: 'September 17, 2011, Zuccotti Park occupied by protesters' },
  '金正日逝世': { p: 'kcna_kjil', pq: 'passed away of a sudden illness at 08:30 on December 17, Juche 100 (2011)', w: 'kimjongil', wq: '17 December 2011' },
  '古巴共产党八大与最高领导层交接': { p: 'granma_pcc8', pq: 'Eighth Congress of the Communist Party of Cuba', w: 'pcc', wq: '19 April 2021, Díaz-Canel elected First Secretary' },
  // 仍仅百科线索（13 条）
  '尼泊尔签署《全面和平协议》': { w: 'nepalwar', wq: '21 November 2006, Comprehensive Peace Accord signed' },
  '尼泊尔废除君主制、成立联邦民主共和国': { w: 'nepal', wq: '28 May 2008, the monarchy was abolished' },
  '普拉昌达当选尼泊尔首任共和国总理': { w: 'prachanda', wq: '15 August 2008, elected Prime Minister' },
  '斯里兰卡内战结束': { w: 'srilanka', wq: '18 May 2009, the LTTE conceded defeat' },
  '金正恩进入朝鲜领导核心': { w: 'kimjongun', wq: '27 September 2010, appointed vice chairman of the Central Military Commission' },
  '埃及穆巴拉克辞职': { w: 'arabspring', wq: '11 February 2011, Mubarak resigned' },
  '卡扎菲身亡': { w: 'gaddafi', wq: '20 October 2011, killed near Sirte' },
  '金正恩出任朝鲜劳动党第一书记': { w: 'kimjongun', wq: '11 April 2012, elected First Secretary' },
  '委内瑞拉总统查韦斯逝世': { w: 'chavez', wq: '5 March 2013, died in Caracas' },
  '希腊激进左翼联盟赢得大选': { w: 'syriza', wq: '25 January 2015, won 149 of 300 seats' },
  '希腊公投否决债权人紧缩方案': { w: 'greekref', wq: '5 July 2015, 61.31% voted No' },
  '菲德尔·卡斯特罗逝世': { w: 'fidel', wq: '25 November 2016, died in Havana' },
  '越南共产党第十三次全国代表大会': { w: 'vcp13', wq: '25 January – 1 February 2021' }
};

const OFFICIAL = {
  '庆祝中国共产党成立100周年大会': 'jd100',
  '中共二十大召开': 'ershida',
  '习近平当选国家主席、中央军委主席': 'npc2023',
  '中共二十届三中全会部署进一步全面深化改革': 'sanbao',
  '中共二十届四中全会研究“十五五”规划建议': 'sibao',
  '庆祝中国共产党成立105周年大会': 'jd105',
  '中共二十届五中全会召开': 'wubao',
  '第24届冬季奥林匹克运动会在北京开幕': 'oly2022',
  '中共二十届一中全会选举新一届中央领导机构': 'p1_2022',
  '十四届全国人大一次会议闭幕': 'npcclose',
  '第三届“一带一路”国际合作高峰论坛举行': 'brf10',
  '嫦娥六号实现世界首次月球背面采样返回': 'ce6',
  '国家勋章和国家荣誉称号颁授仪式': 'medal24',
  '庆祝澳门回归祖国25周年大会': 'macau25b',
  '纪念抗战胜利80周年大会与阅兵': 'y80'
};

const cpcLines = fs.readFileSync(path.join(raw, 'cpc100.txt'), 'utf8').split('\n').map(s => s.trim());
let curYear = 0;
const cpcIdx = {};
for (const l of cpcLines) {
  const ym = l.match(/^(20\d{2})年$/);
  if (ym) { curYear = +ym[1]; continue; }
  const dm = l.match(/^(\d{1,2}月\d{1,2}日)\s*(.*)$/);
  if (dm && curYear >= 2006) (cpcIdx[curYear + '|' + dm[1]] = cpcIdx[curYear + '|' + dm[1]] || []).push(l.replace(/\s+/g, ' '));
}

function clip(s, n = 78) {
  s = s.replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”').replace(/&mdash;/g, '—').replace(/&middot;/g, '·').replace(/\s+/g, ' ').trim();
  return s.length > n ? s.slice(0, n) + '…' : s;
}

const groups = {};
let noQuote = [];
entries.forEach((e, i) => {
  let key, quote;
  if (OFFICIAL[e.title]) { key = OFFICIAL[e.title]; quote = ''; }
  else if (INT[e.title]) { const it = INT[e.title]; key = it.p || it.w; quote = it.p ? it.pq : it.wq; }
  else { key = 'cpc'; quote = ''; }
  if (key === 'cpc') {
    const cand = cpcIdx[e.year + '|' + e.date];
    if (cand && cand.length) quote = clip(cand[0]);
    else { noQuote.push(e.year + ' ' + e.date + ' ' + e.title); quote = '（原文按年分条，见该年段落）'; }
  }
  (groups[key] = groups[key] || []).push({ i: i + 1, e, quote });
});

const primaryKeys = Object.keys(groups).filter(k => !SRC[k].kind.startsWith('百科'));
const wikiKeys = Object.keys(groups).filter(k => SRC[k].kind.startsWith('百科'));
const nPrimary = primaryKeys.reduce((a, k) => a + groups[k].length, 0);
const nWiki = wikiKeys.reduce((a, k) => a + groups[k].length, 0);

let md = '# evidence.md — 日历史实 2006—2026（' + entries.length + ' 条）\n\n';
md += '> 每条史实至少一个已实际抓取成功（HTTP 200）的页面，原始响应与去标签文本落盘于 `_research/raw/`。\n';
md += '> 引文为原文短句（≤80 字），正文 desc 为转述。官方叙述标注“须对读”。\n';
md += '> 第二轮：23 条国际条目中已为 10 条补到一手/权威来源；其余 13 条仍仅百科线索（见第二节）。\n\n';

md += '## 一、一手/权威来源条目（' + nPrimary + ' 条）\n\n';
md += '| key | 来源 | 性质 | 条数 |\n|---|---|---|---|\n';
primaryKeys.slice().sort((a, b) => groups[b].length - groups[a].length).forEach(k => {
  const s = SRC[k];
  md += `| ${k} | [${s.name}](${s.url}) | ${s.kind} | ${groups[k].length} |\n`;
});
md += '\n';
primaryKeys.slice().sort((a, b) => groups[b].length - groups[a].length).forEach(k => {
  const s = SRC[k];
  md += `### ${s.name}\n\n- URL: ${s.url}\n- 本地原始文件: \`${s.raw}\`\n- 来源性质: ${s.kind}${s.note ? '（' + s.note + '）' : ''}\n\n`;
  md += '| # | 日期 | 标题 | 原文关键句 |\n|---|---|---|---|\n';
  groups[k].forEach(g => {
    const it = INT[g.e.title];
    const extra = it ? `（另见百科线索 \`${it.w}\`）` : '';
    md += `| ${g.i} | ${g.e.year}年${g.e.date} | ${g.e.title} | ${g.quote.replace(/\|/g, '\\|')}${extra} |\n`;
  });
  md += '\n';
});

md += '## 二、仅百科（线索），待补一手（' + nWiki + ' 条）\n\n';
md += '> 以下条目日期已用抓取文本逐条核对，但**尚无一手/权威出处**，按 BRIEF §1 仍需补。\n\n';
md += '| key | 来源 | 条数 |\n|---|---|---|\n';
wikiKeys.forEach(k => { md += `| ${k} | [${SRC[k].name}](${SRC[k].url}) | ${groups[k].length} |\n`; });
md += '\n';
wikiKeys.forEach(k => {
  const s = SRC[k];
  md += `### ${s.name}\n\n- URL: ${s.url}\n- 本地原始文件: \`${s.raw}\`\n- 来源性质: ${s.kind}（${s.note}）\n\n`;
  md += '| # | 日期 | 标题 | 原文关键句 |\n|---|---|---|---|\n';
  groups[k].forEach(g => { md += `| ${g.i} | ${g.e.year}年${g.e.date} | ${g.e.title} | ${g.quote.replace(/\|/g, '\\|')} |\n`; });
  md += '\n';
});

fs.writeFileSync(path.join(dir, 'evidence.md'), md, 'utf8');
console.log('evidence.md written');
console.log('primary:', nPrimary, primaryKeys.map(k => k + ':' + groups[k].length).join(', '));
console.log('wiki-only:', nWiki, wikiKeys.map(k => k + ':' + groups[k].length).join(', '));
if (noQuote.length) console.log('NO QUOTE:', noQuote);
