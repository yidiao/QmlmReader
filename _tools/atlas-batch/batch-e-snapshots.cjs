/* batch E：新增 8 个地图截面（1953 / 1962 / 1972 / 1998 / 2008 / 2011 / 2019 / 2023）
 * 幂等：按 id 覆盖并重新按年份插入。
 * 只改 data/international/atlas.json。
 */
const fs = require('fs');
const path = require('path');
const p = path.join(__dirname, '..', '..', 'data', 'international', 'atlas.json');
const a = JSON.parse(fs.readFileSync(p, 'utf8'));

/* ---------- 1. 新增 camps.sources ---------- */
const newCampSources = {
  koreanWar: {
    title: '朝鲜战争（1950—1953）与停战',
    url: 'https://history.state.gov/milestones/1945-1952/korean-war',
    kind: '美国官方历史叙述，须与当事方文献对读',
    date: '1950—1953'
  },
  eastGerman53: {
    title: '1953年6月17日东德起义',
    url: 'https://history.state.gov/milestones/1953-1960/east-german-uprising',
    kind: '美国官方历史叙述，须与当事方文献对读',
    date: '1953-06-17'
  },
  khrushchev56: {
    title: '赫鲁晓夫与苏共二十大（1956）',
    url: 'https://history.state.gov/milestones/1953-1960/khrushchev-20th-congress',
    kind: '美国官方历史叙述，须与当事方文献对读',
    date: '1956-02'
  },
  berlinCrises: {
    title: '柏林危机（1958—1961）与柏林墙',
    url: 'https://history.state.gov/milestones/1953-1960/berlin-crises',
    kind: '美国官方历史叙述，须与当事方文献对读',
    date: '1958—1961'
  },
  cubanMissile62: {
    title: '古巴导弹危机（1962年10月）',
    url: 'https://history.state.gov/milestones/1961-1968/cuban-missile-crisis',
    kind: '美国官方历史叙述，须与当事方文献对读',
    date: '1962-10'
  },
  algeria62: {
    title: '美国承认阿尔及利亚独立（1962）',
    url: 'https://history.state.gov/countries/algeria',
    kind: '美国官方历史叙述，须与当事方文献对读',
    date: '1962'
  },
  rapprochementChina: {
    title: '中美缓和与尼克松访华（1972）',
    url: 'https://history.state.gov/milestones/1969-1976/rapprochement-china',
    kind: '美国官方历史叙述，须与当事方文献对读',
    date: '1972-02-21'
  },
  detente: {
    title: '缓和与军备控制（1969—1979）',
    url: 'https://history.state.gov/milestones/1969-1976/detente',
    kind: '美国官方历史叙述，须与当事方文献对读',
    date: '1969—1979'
  },
  wbEastAsia98: {
    title: '世界银行《东亚复苏之路》（1998）',
    url: 'https://documents1.worldbank.org/curated/en/231531468770702699/txt/East-Asia-the-road-to-recovery.txt',
    kind: '国际机构研究报告',
    date: '1998-09'
  },
  fcic08: {
    title: '美国金融危机调查委员会最终报告',
    url: 'https://www.govinfo.gov/content/pkg/GPO-FCIC/pdf/GPO-FCIC.pdf',
    kind: '政府调查报告',
    date: '2011年1月发布，覆盖2007—2010'
  },
  natoLibya11: {
    title: '北约与利比亚（2011年2—10月）',
    url: 'https://www.nato.int/cps/en/natohq/topics_71652.htm',
    kind: '组织官方行动记录',
    date: '2011-02／10'
  },
  natoRussia: {
    title: '北约与俄罗斯关系',
    url: 'https://www.nato.int/cps/en/natohq/topics_37750.htm',
    kind: '组织官方文件',
    date: '2022—2026'
  },
  china20th: {
    title: '中共二十大报告（2022年10月16日）',
    url: 'https://www.gov.cn/xinwen/2022-10/25/content_5721685.htm',
    kind: '执政党官方文件',
    date: '2022-10-16'
  }
};
Object.assign(a.camps.sources, newCampSources);

/* ---------- 2. 基座与工具 ---------- */
const built = {};
const S = id => built[id] || a.camps.snapshots.find(s => s.id === id);
const clone = o => JSON.parse(JSON.stringify(o));
const ROUTE = '本站反修分期：苏联以1956年苏共二十大、中国以1976年政治转折与1978年改革为重要阅读节点，南斯拉夫另按1948年后路线争论展示。日期是事件节点，不表示国家阶级性质在一天之内自动改变；紫色属于本站政治判断，制度沿革和论争原文另列。其他国家未逐一给出同类判断时不套用紫色。';

function build(baseId, spec) {
  const base = S(baseId);
  if (!base) throw new Error('base snapshot missing: ' + baseId);
  const members = clone(base.members);
  const nature = clone(base.nature);
  (spec.set || []).forEach(([k, v, n]) => {
    members[k] = v;
    nature[k] = n || v;
  });
  (spec.del || []).forEach(k => { delete members[k]; delete nature[k]; });
  const snap = {
    id: spec.id,
    title: spec.title,
    date: spec.date,
    members,
    notes: spec.notes,
    sources: spec.sources,
    federations: spec.federations,
    activeStates: spec.activeStates,
    uncertainStates: [],
    nature,
    routeNote: ROUTE
  };
  built[spec.id] = snap;
  return snap;
}

const newSnaps = [
  build('1949', {
    id: '1953',
    title: '斯大林逝世与朝鲜停战',
    date: '1953-12-31',
    set: [['GRC', 'nato'], ['TUR', 'nato']],
    activeStates: clone(S('1949').activeStates),
    federations: ['ussr', 'yugoslavia'],
    sources: ['nato', 'koreanWar', 'eastGerman53', 'khrushchev56', 'china', 'stateRegistry'],
    notes: '1953年斯大林逝世，苏共领导层进入集体领导与权力重组；6月17日东德工人起义被苏军镇压；朝鲜停战协定于本年签署，朝鲜半岛沿军事分界线分治固化；1952年希腊、土耳其加入北约，本截面起北约由12国增至14国。中国自1953年起执行第一个五年计划，12月周恩来在接见印度代表团时首次提出和平共处五项原则。两德、南北越仍以斜纹示意，不把现代国家全境当作同一阵营。底图不是这一时期的历史疆界复原。'
  }),
  build('1960', {
    id: '1962',
    title: '古巴导弹危机与阵营分化',
    date: '1962-12-31',
    set: [['ALB', 'socialist', 'communist'], ['MMR', 'orientation'], ['EGY', 'orientation']],
    activeStates: clone(S('1960').activeStates).concat(['burma', 'egypt']),
    federations: ['ussr', 'yugoslavia'],
    sources: ['nato', 'cubanMissile62', 'berlinCrises', 'algeria62', 'china', 'stateRegistry', 'orientations'],
    notes: '1962年10月古巴导弹危机，美苏在加勒比海对峙后达成撤除导弹的谅解；1961年8月柏林墙修建，欧洲分界线固化；1962年7月阿尔及利亚独立（其社会主义取向阶段自1963年宪法起计入，本截面尚未激活）；1962年10—11月中印边界武装冲突，中国边防部队自卫反击后撤回1959年11月7日实际控制线；1962年3月缅甸政变后推行“缅甸式社会主义”。本截面起阿尔巴尼亚按独立路线计，不再列入苏联阵营；埃及、缅甸列入其他社会主义取向（另列，不与共产党执政国家混算）。底图不是这一时期的历史疆界复原。'
  }),
  build('1970', {
    id: '1972',
    title: '中美缓和与联合国席位更替',
    date: '1972-12-31',
    del: ['EGY', 'SDN'],
    activeStates: clone(S('1970').activeStates).filter(x => x !== 'egypt' && x !== 'sudan'),
    federations: ['ussr', 'yugoslavia'],
    sources: ['nato', 'rapprochementChina', 'detente', 'china', 'stateRegistry'],
    notes: '1972年2月尼克松访华，中美发表《上海公报》；1971年10月联合国大会通过2758号决议，中华人民共和国取得中国在联合国的席位；1972年5月美苏签署《第一阶段限制战略武器条约》与《反导条约》；埃及纳赛尔时期（1961—1970）与苏丹左翼取向阶段（1969—1971）均已结束，本截面起不再计入。中国处于“文化大革命”后期。底图不是这一时期的历史疆界复原。'
  }),
  build('1992', {
    id: '1998',
    title: '亚洲金融危机与冷战后秩序调整',
    date: '1998-12-31',
    del: ['KHM', 'MDG', 'GUY'],
    activeStates: clone(S('1992').activeStates).filter(x => !['cambodia', 'madagascar', 'guyana'].includes(x)),
    federations: [],
    sources: ['nato', 'china', 'wbEastAsia98', 'stateRegistry', 'orientations'],
    notes: '1997年7月1日香港回归；1997年7月亚洲金融危机爆发并延续至1998年，中国坚持人民币不贬值并应对1998年夏季特大洪水；1998年东亚经济体普遍陷入衰退（世界银行当年报告）。柬埔寨（1993年恢复君主立宪）、马达加斯加（1992年第三共和国）、圭亚那（1992年）先后结束原有社会主义取向阶段，本截面起不再计入。北约1999年3月启动冷战后首轮东扩（本截面后）。底图不是这一时期的历史疆界复原。'
  }),
  build('1998', {
    id: '2008',
    title: '全球金融危机与东扩后的欧洲',
    date: '2008-12-31',
    set: [['CZE', 'nato'], ['HUN', 'nato'], ['POL', 'nato'], ['BGR', 'nato'], ['EST', 'nato'], ['LVA', 'nato'], ['LTU', 'nato'], ['ROU', 'nato'], ['SVK', 'nato'], ['SVN', 'nato']],
    del: ['IRQ'],
    activeStates: clone(S('1992').activeStates).filter(x => !['cambodia', 'madagascar', 'guyana', 'iraq'].includes(x)),
    federations: [],
    sources: ['nato', 'fcic08', 'china', 'stateRegistry'],
    notes: '2008年9月雷曼兄弟破产，全球金融危机全面爆发；2008年5月12日四川汶川发生8.0级特大地震，8月8—24日北京举办第29届夏季奥运会；北约2004年完成最大一轮东扩（保加利亚、爱沙尼亚、拉脱维亚、立陶宛、罗马尼亚、斯洛伐克、斯洛文尼亚），2009年阿尔巴尼亚、克罗地亚加入（本截面后）；伊拉克复兴党政权2003年终结，本截面起不再计入。底图不是这一时期的历史疆界复原。'
  }),
  build('2008', {
    id: '2011',
    title: '西亚北非动荡与利比亚战争',
    date: '2011-12-31',
    set: [['ALB', 'nato'], ['HRV', 'nato']],
    del: ['LBY'],
    activeStates: clone(S('1992').activeStates).filter(x => !['cambodia', 'madagascar', 'guyana', 'iraq', 'libya'].includes(x)),
    federations: [],
    sources: ['nato', 'natoLibya11', 'china', 'stateRegistry'],
    notes: '2011年3—10月北约执行联合国安理会第1973号决议，对利比亚实施武器禁运、禁飞区与平民保护行动（“统一保护者”行动），10月卡扎菲身亡，利比亚卡扎菲时期（1969—2011）终结，本截面起不再计入；北约2009年4月完成阿尔巴尼亚、克罗地亚入盟；2011年7月1日庆祝中国共产党成立90周年，10月15—18日中共十七届六中全会通过深化文化体制改革决定。叙利亚阿拉伯社会主义制度阶段延续至2012年。底图不是这一时期的历史疆界复原。'
  }),
  build('2011', {
    id: '2019',
    title: '新中国成立70周年与格局稳定',
    date: '2019-12-31',
    set: [['MNE', 'nato']],
    del: ['SYR'],
    activeStates: ['china', 'dprk', 'vietnam', 'cuba', 'laos'],
    federations: [],
    sources: ['nato', 'china', 'stateRegistry'],
    notes: '2019年10月1日中华人民共和国成立70周年，4月30日纪念五四运动100周年；北约2017年6月黑山入盟，2020年3月北马其顿入盟（本截面后）；叙利亚2012年新宪法后原有阿拉伯社会主义制度阶段结束，本截面起不再计入。古巴、越南、老挝、朝鲜的共产党执政制度延续。底图不是这一时期的历史疆界复原。'
  }),
  build('2019', {
    id: '2023',
    title: '俄乌冲突升级与北约北扩',
    date: '2023-12-31',
    set: [['MKD', 'nato'], ['FIN', 'nato']],
    activeStates: ['china', 'dprk', 'vietnam', 'cuba', 'laos'],
    federations: [],
    sources: ['nato', 'natoRussia', 'china20th', 'stateRegistry'],
    notes: '2022年2月俄乌冲突全面升级；2022年10月16日中共二十大召开；2023年4月4日芬兰加入北约，北约成员国增至31国；北约2024年3月瑞典入盟（本截面后）。社会主义国家阵营构成与2024年截面相同。底图不是这一时期的历史疆界复原。'
  })
];

/* ---------- 3. 覆盖式插入（按年份排序） ---------- */
for (const s of newSnaps) {
  const i = a.camps.snapshots.findIndex(x => x.id === s.id);
  if (i >= 0) a.camps.snapshots.splice(i, 1);
  const y = parseInt(s.date, 10);
  let at = a.camps.snapshots.findIndex(x => parseInt(x.date, 10) > y);
  if (at < 0) at = a.camps.snapshots.length;
  a.camps.snapshots.splice(at, 0, s);
}

a.updatedAt = new Date().toISOString().slice(0, 10);
fs.writeFileSync(p, JSON.stringify(a));
console.log('batch E done. snapshots:', a.camps.snapshots.length, 'events:', a.events.length, 'campSources:', Object.keys(a.camps.sources).length);
console.log('order:', a.camps.snapshots.map(s => s.id).join(','));
