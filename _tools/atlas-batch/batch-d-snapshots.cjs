/* 批次D：新增截面 1974 / 1979 / 1980 / 1991 + 国家键 PRT/POL + 两个事件。
 * 核验：卫报档案（1974-04-25康乃馨革命）；history.state.gov/countries/iran（1979-11-04使馆事件）；
 * 波兰IPN（1980-08-31八月协定）；苏联解体沿用已注册 collapse（美国官方叙述，须对读）。
 * 幂等。 */
const fs = require('fs');
const path = 'data/international/atlas.json';
const a = JSON.parse(fs.readFileSync(path, 'utf8'));
const snap = id => a.camps.snapshots.find(s => s.id === id);
const drop = (obj, keys) => { const o = { ...obj }; keys.forEach(k => delete o[k]); return o; };

/* ---------- 1. camps.sources ---------- */
Object.assign(a.camps.sources, {
  guardian74: {
    title: '卫报档案专栏：葡萄牙康乃馨革命（1974年4月25日当时报刊报道）',
    url: 'https://www.theguardian.com/theguardian/2024/apr/24/portugal-carnation-revolution-archive-1974',
    kind: '当时报刊报道（档案专栏）',
    date: '1974-04-25'
  },
  iran79: {
    title: '美国国务院历史办公室：美伊外交关系沿革（含1979年11月4日使馆事件与1980年断交）',
    url: 'https://history.state.gov/countries/iran',
    kind: '美国官方历史叙述，须与当事方文献对读',
    date: '1979-11-04'
  },
  ipn80: {
    title: '波兰国家纪念研究院：1980年8月31日八月协定签署公告（格但斯克协定）',
    url: 'https://ipn.gov.pl/pl/dla-mediow/komunikaty/169610,31-sierpnia-1980-r-podpisane-zostaly-porozumienia-sierpniowe-miedzy-opozycja-dem.html',
    kind: '政府档案机构公告',
    date: '1980-08-31'
  }
});

/* ---------- 2. 顶层 sources ---------- */
a.sources.guardian74 = {
  title: '卫报档案专栏：葡萄牙康乃馨革命（1974年4月25日报道）',
  url: 'https://www.theguardian.com/theguardian/2024/apr/24/portugal-carnation-revolution-archive-1974',
  kind: '当时报刊报道（档案专栏）',
  date: '1974-04-25'
};
a.sources.ipn80 = {
  title: '波兰国家纪念研究院：1980年8月协定签署公告',
  url: 'https://ipn.gov.pl/pl/dla-mediow/komunikaty/169610,31-sierpnia-1980-r-podpisane-zostaly-porozumienia-sierpniowe-miedzy-opozycja-dem.html',
  kind: '政府档案机构公告',
  date: '1980-08-31'
};

/* ---------- 3. 新国家键（事件与地图标点用） ---------- */
if (!a.countries.PRT) a.countries.PRT = ['葡萄牙', '欧洲', [-8, 39.5]];
if (!a.countries.POL) a.countries.POL = ['波兰', '欧洲', [19, 52]];

/* ---------- 4. 快照 ---------- */
const s1970 = snap('1970'), s1978 = snap('1978');
const newSnaps = [
  {
    id: '1974',
    title: '康乃馨革命与德尔格上台',
    date: '1974-12-31',
    members: { ...drop(s1970.members, ['EGY', 'SDN']), ETH: 'socialist', GNB: 'orientation' },
    notes: '4月25日康乃馨革命结束葡萄牙四十余年独裁，葡萄牙的非殖民化进程直接引出1975年安哥拉、莫桑比克等国的独立；9月12日埃塞俄比亚德尔格上台（年末着色）；几内亚比绍本年获承认。埃及（1970年结束）与苏丹（1971年结束）的取向阶段已止，本图不再着色。底图不是这一时期的历史疆界复原。',
    sources: ['guardian74', 'stateRegistry', 'orientations'],
    federations: ['ussr', 'yugoslavia'],
    activeStates: s1970.activeStates.filter(x => !['sudan', 'egypt'].includes(x)).concat(['ethiopia', 'guinea-bissau']),
    uncertainStates: [],
    nature: { ...drop(s1970.nature, ['EGY', 'SDN']), ETH: 'communist', GNB: 'orientation' }
  },
  {
    id: '1979',
    title: '革命之年与阿富汗转折',
    date: '1979-12-31',
    members: { ...s1978.members, GRD: 'orientation', NIC: 'orientation' },
    notes: '1月中美建交；2月伊朗革命（11月4日发生占领美使馆事件，1980年两国断交）；3月13日格林纳达新宝石运动执政，7月19日桑地诺进入马那瓜；2—3月中越边境战争；12月苏军进入阿富汗。中国已按1976年转折后的路线另作判断；索马里虽已与苏方决裂，其国家实体沿既有分期口径继续列示。底图不是这一时期的历史疆界复原。',
    sources: ['iran79', 'afghanistan', 'china', 'stateRegistry'],
    federations: ['ussr', 'yugoslavia', 'czechoslovakia'],
    activeStates: [...s1978.activeStates, 'grenada', 'nicaragua'],
    uncertainStates: [],
    nature: { ...s1978.nature, GRD: 'orientation', NIC: 'orientation' }
  },
  {
    id: '1980',
    title: '格但斯克协定与团结工会',
    date: '1980-12-31',
    members: { ...s1978.members, GRD: 'orientation', NIC: 'orientation' },
    notes: '8月31日格但斯克协定签署，团结工会成为华约国家内第一个获得承认的独立工会（波兰国家纪念研究院档案）；9月两伊战争爆发；中国8月设立深圳等经济特区，11月最高法院特别法庭开庭；津巴布韦4月独立。地图涂色与1979年截面一致——变化在制度内部，不在阵营表上。底图不是这一时期的历史疆界复原。',
    sources: ['ipn80', 'china', 'stateRegistry'],
    federations: ['ussr', 'yugoslavia', 'czechoslovakia'],
    activeStates: [...s1978.activeStates, 'grenada', 'nicaragua'],
    uncertainStates: [],
    nature: { ...s1978.nature, GRD: 'orientation', NIC: 'orientation' }
  },
  {
    id: '1991',
    title: '苏联解体',
    date: '1991-12-31',
    members: { CHN: 'socialist', PRK: 'socialist', VNM: 'socialist', CUB: 'socialist', LAO: 'socialist', KHM: 'socialist', MNG: 'socialist', AFG: 'socialist', MDG: 'mixed', IRQ: 'orientation', SYR: 'orientation', LBY: 'orientation', GUY: 'mixed' },
    notes: '6月28日经互会解散，7月1日华约解散；12月8日别洛韦日协定、21日阿拉木图宣言，25—26日苏联解体（美国国务院历史办公室叙述，须与当事方文献对读）。蒙古人民共和国名义延续至1992年2月；阿富汗纳吉布拉政府尚在，翌年4月倒台；南斯拉夫1990年多党选举后本图自本截面起不再按共产党执政处理。底图不是这一时期的历史疆界复原。',
    sources: ['collapse', 'warsaw', 'soviet', 'stateRegistry'],
    federations: [],
    activeStates: ['mongolia', 'china', 'dprk', 'vietnam', 'cuba', 'laos', 'cambodia', 'afghanistan', 'madagascar', 'iraq', 'syria', 'libya', 'guyana'],
    uncertainStates: [],
    nature: { CHN: 'revision', PRK: 'communist', VNM: 'communist', CUB: 'communist', LAO: 'communist', KHM: 'communist', MNG: 'communist', AFG: 'communist', MDG: 'mixed', IRQ: 'orientation', SYR: 'orientation', LBY: 'orientation', GUY: 'mixed' }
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

/* ---------- 5. 事件 ---------- */
if (!a.events.some(e => e.id === 'carnation-1974')) {
  const ev = {
    id: 'carnation-1974',
    year: 1974,
    date: '1974年4月',
    title: '葡萄牙康乃馨革命',
    country: 'PRT',
    category: 'revolution',
    summary: '武装部队运动以近于无流血的方式推翻独裁政权，葡萄牙开启民主化与葡属非洲的非殖民化进程。',
    paragraphs: [
      '1974年4月25日，武装部队运动（MFA）在里斯本推翻政权，当年报纸描述这场"几乎不流血的政变"终结了四十余年独裁与欧洲最长的威权统治。',
      '其后葡属非洲走向独立：1975年安哥拉、莫桑比克等人民共和国相继成立，本站的国家分期与联合国安哥拉核查团档案分别记录其沿革。康乃馨革命也是欧洲反法西斯战争之后西欧最重要的社会转型之一。'
    ],
    question: '帝国战争何以变成士兵与工人要求本国变革的动力？非殖民化与民主化如何相互推动？',
    sources: ['guardian74', 'angola'],
    era: 'decolonization',
    keywords: ['康乃馨革命', '武装部队运动', '非殖民化']
  };
  let evPos = a.events.findIndex(e => e.year > 1974);
  if (evPos < 0) evPos = a.events.length;
  a.events.splice(evPos, 0, ev);
}
if (!a.events.some(e => e.id === 'solidarity-1980')) {
  const ev = {
    id: 'solidarity-1980',
    year: 1980,
    date: '1980年8月',
    title: '格但斯克协定与团结工会',
    country: 'POL',
    category: 'organization',
    summary: '波罗的海沿岸大罢工以格但斯克协定收场，团结工会成为华约国家内第一个获得承认的独立工会。',
    paragraphs: [
      '1980年8月，格但斯克造船厂罢工波及全国；8月31日政府与厂际罢工委员会签署协定，同意建立不依附官方工会的独立自治工会。团结工会在一年余内发展到约千万成员。',
      '1981年12月军管后转入地下，至1989年圆桌会议与选举重新登上政治舞台——那一过程与东欧剧变互为表里。把工人的经济诉求、民族宗教因素与国际集团的干预放在一起看，才能避免单一原因的叙述。'
    ],
    question: '工人阶级的独立组织权为什么是判断国家性质的一条硬标准？',
    sources: ['ipn80', 'east89'],
    era: 'turning',
    keywords: ['团结工会', '格但斯克', '圆桌会议']
  };
  let evPos = a.events.findIndex(e => e.year > 1980);
  if (evPos < 0) evPos = a.events.length;
  a.events.splice(evPos, 0, ev);
}

a.updatedAt = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path, JSON.stringify(a));
console.log('batch D done. snapshots:', a.camps.snapshots.length, 'events:', a.events.length, 'countries:', Object.keys(a.countries).length);
console.log('order:', a.camps.snapshots.map(s => s.id).join(','));
