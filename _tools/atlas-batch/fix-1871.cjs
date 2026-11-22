/* 修正 1871 年巴黎公社条目：删除与史实不符/重复的 9 条，改写 3 条，新增 9 条。
 * 依据：Marxists.org《Timeline of the Paris Commune》
 *   https://www.marxists.org/history/france/paris-commune/timeline.htm
 *   本地证据：_research/raw/marx-commune-timeline.txt
 * 幂等：按 (year,title) 删除与插入。
 */
const fs = require('fs');
const { serialize, dayOf, monthOf, loadExisting, TARGET } = require('./merge-calendar.cjs');

const data = loadExisting();

const DEL_TITLES = [
  '普法战争巴黎围城',
  '巴黎公社选举前夜',
  '巴黎人民武装起义',
  '巴黎公社正式运行',
  '巴黎公社改革措施',
  '巴黎公社节节败退',
  '巴黎公社失败后清算',
  '梯也尔政府镇压',
  '巴黎公社烈士'
];

/* 改写既有条目 */
const PATCH = {
  '巴黎公社成立': {
    title: '巴黎工人起义，内战开始',
    desc: '梯也尔政府派兵夺取蒙马特尔高地的国民自卫军大炮，士兵与巴黎群众联欢并拒绝开枪，勒孔特、托马两名将军被士兵处死；起义当晚成立国民自卫军中央委员会，凡尔赛政府迁往凡尔赛。'
  },
  '巴黎公社委员会选举': {
    title: '巴黎公社委员会选举',
    desc: '巴黎市民投票选举公社委员会，当选者以工人为主，其中包括第一国际会员以及蒲鲁东派、布朗基派的活动家；这是公社政权的直接授权来源。'
  },
  '巴黎公社宣告成立': {
    title: '巴黎公社宣告成立',
    desc: '国民自卫军中央委员会向公社委员会移交权力，公社在市政厅宣告成立，并宣布废除“风纪警察”；此后公社陆续颁布废除常备军、政教分离等法令。'
  },
  '凡尔赛军攻入巴黎': {
    title: '凡尔赛军攻入巴黎，“血腥周”开始',
    desc: '凡尔赛军队从圣克卢门进入巴黎西城，普鲁士军放任其通过北部阵地；西城抵抗微弱，东部工人区巷战激烈，公社社员筑起街垒逐区防守。'
  }
};

/* 新增条目 */
const ADD = [
  {
    date: '1月22日', year: 1871, title: '巴黎无产阶级革命示威', category: 'revolution', nature: 'positive',
    desc: '布朗基派发动巴黎工人与国民自卫军示威，要求推翻国防政府、建立公社；政府调布列塔尼别动队向手无寸铁的示威者开枪，随后加紧准备向德军投降。'
  },
  {
    date: '1月28日', year: 1871, title: '巴黎向普鲁士投降', category: 'war', nature: 'negative',
    desc: '围城四个月后巴黎向普鲁士投降并签订停战协定；正规军被解除武装，国民自卫军获准保留武器，巴黎群众仍武装在手，德军只占领城市一小部分。'
  },
  {
    date: '2月26日', year: 1871, title: '凡尔赛初步和约签署', category: 'war', nature: 'negative',
    desc: '梯也尔、法夫尔与俾斯麦在凡尔赛签署初步和约：法国割让阿尔萨斯与东洛林，赔款50亿法郎，德军分期撤离；最终和约5月10日在法兰克福签订。'
  },
  {
    date: '3月1日', year: 1871, title: '德军进入巴黎，国民自卫军中央委员会成立', category: 'political', nature: 'neutral',
    desc: '德军按和约短暂进入巴黎，巴黎工人愤怒抗议；国民自卫军脱离政府控制并组织中央委员会，成为此后两周巴黎的实际权力机构。'
  },
  {
    date: '3月30日', year: 1871, title: '公社废除常备军与征兵制', category: 'political', nature: 'positive',
    desc: '公社颁布法令废除征兵制与常备军，规定凡能持械的公民都编入国民自卫军，使其成为唯一武装力量；同日豁免1870年10月至1871年4月的房租欠款。'
  },
  {
    date: '4月2日', year: 1871, title: '公社宣布政教分离', category: 'political', nature: 'positive',
    desc: '公社颁布政教分离法令，取消国家宗教开支，将教会财产收归国有，宣布宗教纯属私人事务；同日凡尔赛军队在俾斯麦默许下补充战俘兵员，开始围攻巴黎。'
  },
  {
    date: '4月16日', year: 1871, title: '公社宣布延期债务并计划接管停工工厂', category: 'political', nature: 'positive',
    desc: '公社宣布债务义务延期三年并取消利息，同时命令统计被厂主弃置的工厂，拟由原职工组成合作社继续生产，并把各合作社联合为一个总联盟。'
  },
  {
    date: '4月20日', year: 1871, title: '公社废除面包房夜工', category: 'political', nature: 'positive',
    desc: '公社废除面包工人夜班，并取消由警察指定人员垄断发放的工人登记证，改由巴黎20个区的区长发放；这是公社劳动立法的具体一例。'
  },
  {
    date: '5月16日', year: 1871, title: '旺多姆圆柱被推倒', category: 'political', nature: 'neutral',
    desc: '公社执行4月12日法令，推倒旺多姆广场上以缴获敌炮铸成的拿破仑纪功柱，认为它是沙文主义与民族仇恨的象征；这一举动在当时即引起争议。'
  }
];

/* 执行删除 */
let removed = 0;
for (const m of Object.keys(data)) {
  const before = data[m].length;
  data[m] = data[m].filter(e => !(e.year === 1871 && DEL_TITLES.includes(e.title)));
  removed += before - data[m].length;
}

/* 执行改写 */
let patched = 0;
for (const m of Object.keys(data)) {
  for (const e of data[m]) {
    if (e.year === 1871 && PATCH[e.title]) {
      const p = PATCH[e.title];
      if (p.title) e.title = p.title;
      if (p.desc) e.desc = p.desc;
      if (p.category) e.category = p.category;
      if (p.nature) e.nature = p.nature;
      patched++;
    }
  }
}

/* 执行新增（按 title 幂等） */
const existing = new Set(Object.values(data).flat().filter(e => e.year === 1871).map(e => e.title));
let added = 0;
for (const e of ADD) {
  if (existing.has(e.title)) continue;
  const mo = monthOf(e.date);
  if (!data[mo]) data[mo] = [];
  data[mo].push(e);
  existing.add(e.title);
  added++;
}

/* 重新排序 */
for (const m of Object.keys(data)) {
  data[m] = data[m].map((e, i) => ({ e, i }))
    .sort((x, y) => (dayOf(x.e.date) - dayOf(y.e.date)) || (x.i - y.i))
    .map(x => x.e);
}

fs.writeFileSync(TARGET, serialize(data));
const y1871 = Object.values(data).flat().filter(e => e.year === 1871);
console.log('removed', removed, 'patched', patched, 'added', added, 'total 1871 =', y1871.length);
console.log(y1871.sort((a, b) => monthOf(a.date) - monthOf(b.date) || dayOf(a.date) - dayOf(b.date)).map(e => e.date + ' ' + e.title).join('\n'));
