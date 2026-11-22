/* SOURCES.json 与 atlas.json sources 对账
 * 在 assets/international/SOURCES.json 追加 literature / reconciliation 两个区块，
 * 说明文献来源（不只是底图来源），并把计数与 atlas.json / history-events.js 对齐。
 * 幂等：每次重算计数、覆盖 literature 区块。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const SOURCES = path.join(ROOT, 'assets', 'international', 'SOURCES.json');
const ATLAS = path.join(ROOT, 'data', 'international', 'atlas.json');
const HISTORY = path.join(ROOT, 'data', 'history-events.js');

const s = JSON.parse(fs.readFileSync(SOURCES, 'utf8'));
const a = JSON.parse(fs.readFileSync(ATLAS, 'utf8'));
delete require.cache[require.resolve(HISTORY)];
const h = require(HISTORY);
const calEntries = Object.values(h).reduce((n, arr) => n + arr.length, 0);

/* 文献来源机构：只列真实使用过的 */
const institutions = [
  {
    name: '中共中央党史和文献研究院／共产党员网',
    url: 'https://www.12371.cn/2021/06/28/ARTI1624828749818652.shtml',
    kind: '官方党史文献',
    role: '《中国共产党一百年大事记（1921年7月—2021年6月）》全文；日历中国部分 1921—2021 事件的主源',
    retrievedAt: '2026-11-15',
    note: '官方叙述，涉及争议事件须与当事方文献对读；本站不采用未经官方确认的伤亡数字。'
  },
  {
    name: '马克思主义文库（Marxists Internet Archive）',
    url: 'https://www.marxists.org/',
    kind: '历史原文',
    role: '第一国际、第二国际、巴黎公社、共产国际、各国党历史文件原文；含《Timeline of the Paris Commune》等年表',
    retrievedAt: '2026-11-15',
    note: '原始文献与年表，按文献自身会议/写作日期标注；译文以文库中文版为准。'
  },
  {
    name: '中华人民共和国外交部《建交国家一览表》',
    url: 'https://www.mfa.gov.cn/web/ziliao_674904/2193_674977/200812/t20081221_9284708.shtml',
    kind: '政府报告',
    role: '1949 年以来中国与各国建交日期（含 1949 年同苏联、保加利亚、罗马尼亚、匈牙利、捷克斯洛伐克、波兰、朝鲜、蒙古、阿尔巴尼亚建交日期）',
    retrievedAt: '2026-11-15',
    note: '外交部官方表格；“德国”项下为 1972 年 10 月 11 日（联邦德国），未单列 1949 年民主德国，故不据以推断中德（东德）建交日。'
  },
  {
    name: '美国国务院历史文献办公室 Milestones',
    url: 'https://history.state.gov/milestones',
    kind: '研究（官方历史叙述）',
    role: '冷战国际事件的时间线骨架（朝鲜战争、柏林危机、古巴导弹危机、对华缓和、阿富汗、南斯拉夫解体等）',
    retrievedAt: '2026-11-15',
    note: '美国官方立场，须与当事方文献对读；页面标注已停止维护（retired），只作时间线核对用。'
  },
  {
    name: '北大西洋公约组织',
    url: 'https://www.nato.int/cps/en/natohq/topics_52044.htm',
    kind: '当事组织文件',
    role: '成员与加入日期（1949—2024 各轮扩大）、利比亚行动、对俄关系',
    retrievedAt: '2026-11-15',
    note: '组织自述，仅据以说明其自身主张与成员名单。'
  },
  {
    name: '中华人民共和国中央人民政府网',
    url: 'https://www.gov.cn/',
    kind: '政府报告',
    role: '中共二十大报告等官方文本（2022 年以后节点）',
    retrievedAt: '2026-11-15',
    note: '执政党/政府官方文件，按原文转述。'
  },
  {
    name: '美国金融危机调查委员会（FCIC）最终报告',
    url: 'https://www.govinfo.gov/content/pkg/GPO-FCIC/pdf/GPO-FCIC.pdf',
    kind: '政府调查报告',
    role: '2008 年金融危机的时间线与成因（政府调查报告）',
    retrievedAt: '2026-11-15',
    note: '美国政府调查报告；PDF 字体编码导致部分日期数字丢失，日期另据其他来源核对。'
  },
  {
    name: '世界银行《东亚：复苏之路》（1998）',
    url: 'https://documents1.worldbank.org/curated/en/231531468770702699/txt/East-Asia-the-road-to-recovery.txt',
    kind: '国际机构研究报告',
    role: '1997—1998 亚洲金融危机的区域影响与应对',
    retrievedAt: '2026-11-15',
    note: '国际机构报告；中文本为机译/OCR，个别表述质量有限，只取时间与政策事实。'
  },
  {
    name: '联合国 peacemaker 和平协定数据库',
    url: 'https://peacemaker.un.org/',
    kind: '政府报告',
    role: '尼泊尔 2006 年《全面和平协定》等协定原文',
    retrievedAt: '2026-11-15',
    note: '协定文本；站点改版后部分深层链接失效，引用落盘文件路径。'
  },
  {
    name: '自然资源部标准地图服务系统',
    url: 'https://bzdt.ch.mnr.gov.cn/',
    kind: '政府报告',
    role: '世界底图（1∶1亿自助底图）与南海诸岛伴随底图',
    retrievedAt: '2026-10-25',
    note: '底图来源见本文件顶层字段；历史专题叠加为本地示意，未冒用审图号。'
  }
];

s.literature = {
  note: '本页的历史内容不只依赖底图，还依赖下列文献来源。每条事实在 atlas.json 的 sources 字段、或 _research/ 下的 evidence.md 中留有出处。',
  policy: [
    '百科（含维基百科）只作日期线索，不作为唯一出处；仅存线索的条目在 evidence 中标注。',
    '每条来源标注 kind：历史原文 / 政府报告 / 新闻 / 研究 / 当事组织文件；立场差异在 kind 与 note 中写明。',
    '日期精度不足时只写年份或年月，并在来源 note 中说明，不臆造日级日期。',
    '不整段抄录受版权保护的文本，只作事实转述与短引（≤80 字）。',
    '收录不是认同；组织条目只说明其自身主张与可核事实，不表示势力范围或武装控制区。'
  ],
  institutions,
  calendar: {
    file: 'data/history-events.js',
    entries: calEntries,
    grouping: '按月份分组，月内按日排序',
    evidenceDir: '_research/calendar-early|calendar-late|calendar-1940s|calendar-1949/evidence.md',
    note: '日历条目本身不带 sources 字段（交互层契约固定），出处集中在 evidence.md；本文件登记主源机构与政策。'
  }
};

s.reconciliation = {
  checkedAt: new Date().toISOString().slice(0, 10),
  atlasFile: 'data/international/atlas.json',
  atlasSources: Object.keys(a.sources).length,
  campsSources: Object.keys(a.camps.sources).length,
  events: a.events.length,
  organizations: a.organizations.length,
  snapshots: a.camps.snapshots.length,
  states: a.camps.states.length,
  countries: Object.keys(a.countries).length,
  calendarEntries: calEntries,
  note: 'atlas.json 的顶层 sources 供事件/组织/专题使用，camps.sources 供截面与国家分期使用；两者互不替代。'
};

fs.writeFileSync(SOURCES, JSON.stringify(s));
console.log('SOURCES.json updated:', fs.statSync(SOURCES).size, 'bytes');
console.log('atlasSources', s.reconciliation.atlasSources, 'campsSources', s.reconciliation.campsSources,
  'events', s.reconciliation.events, 'orgs', s.reconciliation.organizations,
  'snapshots', s.reconciliation.snapshots, 'calendar', s.reconciliation.calendarEntries);
