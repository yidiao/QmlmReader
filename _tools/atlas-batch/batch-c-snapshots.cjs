/* 批次C：新增截面 1943 / 1947 / 1960 / 1968 + 配套事件与出处。
 * 核验：斯大林第95号命令(1943-02-23, marxists.org 原文，含斯大林格勒表述)；
 * 杜鲁门主义/马歇尔计划(history.state.gov milestones 200)；
 * 联大1514决议(legal.un.org 国际法视听图书馆：1960-12-14，947次全会，89-0-9)；
 * 布拉格之春(美国国家安全档案馆解密文件集 200)；共产国际解散(已注册 dissolution)；
 * 情报局成立经 EROL 研究资料核对（立场归作者）。
 * 涂色惯例：由既有快照复制并按州沿革增删。幂等。 */
const fs = require('fs');
const path = 'data/international/atlas.json';
const a = JSON.parse(fs.readFileSync(path, 'utf8'));
const snap = id => a.camps.snapshots.find(s => s.id === id);

/* ---------- 1. camps.sources 登记 ---------- */
Object.assign(a.camps.sources, {
  cominternDissolution: {
    title: '共产国际解散声明（1943年5月主席团提议，6月10日确认）',
    url: 'https://www.marxists.org/history/international/comintern/dissolution.htm',
    kind: '当事组织文件',
    date: '1943-06'
  },
  stalin43: {
    title: '斯大林：国防人民委员第95号命令（1943年2月23日，含斯大林格勒战役表述）',
    url: 'https://www.marxists.org/reference/archive/stalin/works/1943/02/23.htm',
    kind: '历史原文',
    date: '1943-02-23'
  },
  cominform: {
    title: '共产党情报局成立经过与公报要点（反修在线文库研究资料）',
    url: 'https://www.marxists.org/history/erol/uk.postww2/bland-cominform.pdf',
    kind: '研究资料；政治立场归作者',
    date: '1947-09成立／PDF为后续研究'
  },
  truman: {
    title: '美国国务院历史办公室：杜鲁门主义',
    url: 'https://history.state.gov/milestones/1945-1952/truman-doctrine',
    kind: '美国官方历史叙述，须与当事方文献对读',
    date: '1947-03-12'
  },
  marshall: {
    title: '美国国务院历史办公室：马歇尔计划',
    url: 'https://history.state.gov/milestones/1945-1952/marshall-plan',
    kind: '美国官方历史叙述，须与当事方文献对读',
    date: '1947-06-05'
  },
  un1514: {
    title: '联合国国际法视听图书馆：联大1514(XV)决议《给予殖民地国家和人民独立宣言》程序史',
    url: 'https://legal.un.org/avl/ha/dicc/dicc.html',
    kind: '联合国机构档案',
    date: '1960-12-14（947次全会，89票赞成0票反对9票弃权）'
  },
  prague68: {
    title: '美国国家安全档案馆：布拉格之春1968解密文件集',
    url: 'https://nsarchive.gwu.edu/prague-spring-68',
    kind: '解密档案汇编；美方馆藏视角',
    date: '1968／汇编'
  }
});

/* ---------- 2. 顶层 sources（供事件引用） ---------- */
a.sources.cominform = {
  title: '共产党情报局成立经过与公报要点（EROL研究资料）',
  url: 'https://www.marxists.org/history/erol/uk.postww2/bland-cominform.pdf',
  kind: '研究资料；政治立场归作者',
  date: '1947-09'
};
a.sources.prague68 = {
  title: '美国国家安全档案馆：布拉格之春1968解密文件集',
  url: 'https://nsarchive.gwu.edu/prague-spring-68',
  kind: '解密档案汇编；美方馆藏视角',
  date: '1968'
};

/* ---------- 3. 快照 ---------- */
const s1940 = snap('1940'), s1957 = snap('1957'), s1965 = snap('1965'), s1970 = snap('1970'), s1949 = snap('1949');
const drop = (obj, keys) => { const o = { ...obj }; keys.forEach(k => delete o[k]); return o; };
const natoKeys = Object.keys(s1949.members).filter(k => s1949.members[k] === 'nato');

const newSnaps = [
  {
    id: '1943',
    title: '战争转折与共产国际解散',
    date: '1943-12-31',
    members: { ...s1940.members },
    notes: '2月斯大林格勒战役结束（斯大林第95号命令称"敌军已被开始大批逐出苏联国土"），库尔斯克、第聂伯河会战后战场主动权转入苏方；5—6月共产国际解散，声明强调各国道路的差异。意大利9月投降，德黑兰会议11月底举行。苏联本年十一个加盟共和国。底图不是战时国境复原。',
    sources: ['stalin43', 'cominternDissolution', 'soviet1936', 'stateRegistry'],
    federations: ['ussr1936'],
    activeStates: ['ussr', 'mongolia', 'tuva'],
    uncertainStates: [],
    nature: { ...s1940.nature }
  },
  {
    id: '1947',
    title: '两大阵营宣言与人民民主国家',
    date: '1947-12-31',
    members: drop(s1949.members, [...natoKeys, 'DEU', 'HUN', 'CZE', 'SVK', 'PRK', 'CHN']),
    notes: '3月杜鲁门主义、6月马歇尔计划相继提出；9月欧洲九国共产党情报局在波兰成立，日丹诺夫提出"两大阵营"报告。此时北约尚未成立，波、保、罗（12月30日人民共和国宣告）、阿、南等人民民主政权与越南民主共和国已在图上，匈、捷的转折尚未发生，两德与朝鲜半岛分治也未开始。南斯拉夫此年仍按共产党执政着色（1948年分歧之后另按路线争论展示）。底图不是这一时期的历史疆界复原。',
    sources: ['cominform', 'truman', 'marshall', 'stateRegistry'],
    federations: ['ussr', 'yugoslavia'],
    activeStates: ['ussr', 'mongolia', 'yugoslavia', 'albania', 'bulgaria', 'romania', 'poland', 'north-vietnam'],
    uncertainStates: [],
    nature: (() => { const n = drop(s1949.nature, [...natoKeys, 'DEU', 'HUN', 'CZE', 'SVK', 'PRK', 'CHN']); ['SRB', 'MNE', 'BIH', 'HRV', 'SVN', 'MKD'].forEach(k => n[k] = 'communist'); return n; })()
  },
  {
    id: '1960',
    title: '非洲独立年与中苏分歧公开化',
    date: '1960-12-31',
    members: { ...s1957.members, CUB: 'socialist', GIN: 'orientation', MLI: 'orientation', GHA: 'orientation' },
    notes: '17个非洲国家在本年独立，12月14日联大通过1514(XV)决议《给予殖民地国家和人民独立宣言》（89票赞成0票反对9票弃权）。中苏分歧公开化：4月纪念列宁诞辰文章、6月布加勒斯特会谈、11—12月莫斯科会议；5月U-2事件使美苏关系再降。古巴（1959）与几内亚、马里、加纳以"其他社会主义取向"另列，不与马列主义国家混算。底图不是这一时期的历史疆界复原。',
    sources: ['un1514', 'debate', 'africa', 'stateRegistry'],
    federations: ['ussr', 'yugoslavia'],
    activeStates: [...s1957.activeStates, 'cuba', 'guinea', 'mali', 'ghana'],
    uncertainStates: [],
    nature: { ...s1957.nature, CUB: 'communist', GIN: 'orientation', MLI: 'orientation', GHA: 'orientation' }
  },
  {
    id: '1968',
    title: '布拉格之春与全球造反之年',
    date: '1968-12-31',
    members: (() => { const m = drop(s1970.members, ['COG', 'SOM', 'LBY', 'SDN', 'GUY']); m.EGY = 'orientation'; return m; })(),
    notes: '8月20日夜华约军队进入捷克斯洛伐克，布拉格之春被终止；法国五月风暴出现千万人罢工；越南春节攻势年初展开；伊拉克7月复兴党再度执政。刚果（布）、索马里、利比亚、苏丹、圭亚那的取向阶段此年尚未开始，故未着色。埃及按"其他社会主义取向"另列。底图不是这一时期的历史疆界复原。',
    sources: ['prague68', 'debate', 'vietnam', 'stateRegistry'],
    federations: ['ussr', 'yugoslavia'],
    activeStates: s1970.activeStates.filter(x => !['congo', 'somalia', 'libya', 'sudan', 'guyana'].includes(x)),
    uncertainStates: [],
    nature: (() => { const n = drop(s1970.nature, ['COG', 'SOM', 'LBY', 'SDN', 'GUY']); n.EGY = 'orientation'; return n; })()
  }
];
for (const s of newSnaps) {
  const i = a.camps.snapshots.findIndex(x => x.id === s.id);
  if (i >= 0) a.camps.snapshots.splice(i, 1);
  const y = parseInt(s.date, 10);
  let insertAt = a.camps.snapshots.findIndex(x => parseInt(x.date, 10) > y);
  if (insertAt < 0) insertAt = a.camps.snapshots.length;
  a.camps.snapshots.splice(insertAt, 0, s);
}

/* ---------- 4. 事件（检索室） ---------- */
if (!a.events.some(e => e.id === 'cominform-1947')) {
  const ev = {
    id: 'cominform-1947',
    year: 1947,
    date: '1947年9月',
    title: '欧洲九国共产党情报局成立',
    country: 'RUS',
    category: 'organization',
    summary: '苏、波、捷、匈、罗、保、南、法、意九国党在波兰什克拉尔斯卡—波伦巴开会，成立共产党情报局。',
    paragraphs: [
      '3月杜鲁门主义与6月马歇尔计划相继出台后，欧洲九国工人党、共产党于9月下旬在波兰举行会议，宣布成立情报局并发表公报；日丹诺夫在会上提出"两大阵营"的分析。情报局1956年解散。',
      '南斯拉夫1948年被情报局除名是战后国际共运的第一次大分裂，其档案与双方文件至今仍是研究战后路线分歧的核心材料。'
    ],
    question: '情报局的"协调"机制与共产国际的"集中领导"有哪些继承与区别？',
    sources: ['cominform', 'east89'],
    era: 'decolonization',
    keywords: ['情报局', '日丹诺夫', '两大阵营']
  };
  let evPos = a.events.findIndex(e => e.year > 1947);
  if (evPos < 0) evPos = a.events.length;
  a.events.splice(evPos, 0, ev);
}
if (!a.events.some(e => e.id === 'prague-1968')) {
  const ev = {
    id: 'prague-1968',
    year: 1968,
    date: '1968年8月',
    title: '布拉格之春与华约出兵',
    country: 'CZE',
    category: 'revolution',
    summary: '捷共"行动纲领"改革被8月20日夜华约五国出兵终止，成为战后国际共运路线争论的标志性事件。',
    paragraphs: [
      '1968年初捷共中央通过"行动纲领"，提出党内民主、经济改革与国家关系调整；8月20日夜，苏联、波兰、匈牙利、保加利亚、民主德国军队进入捷克斯洛伐克。苏联方面的文件称之为"兄弟援助"，捷共党内与各国共产党的抗议声明并存。',
      '这一事件促使西欧多国共产党公开与莫斯科拉开距离（"欧洲共产主义"的起点之一），也使中苏论战多了一条"社会帝国主义"批判的战场。解密档案集已公布双方决策记录。'
    ],
    question: '改革的边界由谁决定？一国党的自主性与集团军事干预的关系说明了什么？',
    sources: ['prague68', 'debate'],
    era: 'decolonization',
    keywords: ['布拉格之春', '行动纲领', '欧洲共产主义']
  };
  let evPos = a.events.findIndex(e => e.year > 1968);
  if (evPos < 0) evPos = a.events.length;
  a.events.splice(evPos, 0, ev);
}

a.updatedAt = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path, JSON.stringify(a));
console.log('batch C done. snapshots:', a.camps.snapshots.length, 'events:', a.events.length, 'camps.sources:', Object.keys(a.camps.sources).length);
console.log('order:', a.camps.snapshots.map(s => s.id).join(','));
