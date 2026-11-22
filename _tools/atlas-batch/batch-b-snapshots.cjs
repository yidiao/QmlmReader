/* 批次B：新增截面 1921 / 1924 / 1927 / 1935 + ussr1935 联邦 + 1927 事件。
 * 核验：中共大事记(12371.cn，已有出处china)钉死1921/1927/1935中国日期；
 * 苏联结构以 soviet1925（斯大林论宪法草案，已注册）+ stateRegistry 交叉；
 * 1921蒙古/图瓦沿用 stateRegistry 二级交叉口径（与既有 tuva/mongolia state 条目一致）。
 * 幂等：同 id 先删后插，保持时间序。 */
const fs = require('fs');
const path = 'data/international/atlas.json';
const a = JSON.parse(fs.readFileSync(path, 'utf8'));

/* ---------- 1. ussr1935 联邦（1935年七个加盟共和国） ---------- */
a.camps.federations.ussr1935 = {
  title: '苏联（1935年七个加盟共和国）',
  members: ['RUS', 'UKR', 'BLR', 'GEO', 'UZB', 'TKM', 'TJK'],
  sources: ['soviet1925'],
  note: '1935年时点：俄罗斯、乌克兰、白俄罗斯、外高加索联邦（含格鲁吉亚、亚美尼亚、阿塞拜疆）、乌兹别克、土库曼、塔吉克七个加盟共和国；哈萨克与吉尔吉斯当时仍在俄罗斯联邦内。1936年12月宪法改为十一个加盟共和国并解散外高加索联邦。面板沿用现代国名标示位置，不复原1935年国境。'
};

/* ---------- 2. 快照 ---------- */
/* 1925/1936 截面的涂色惯例直接复制（同一国家集合同一颜色，路线判断沿用） */
const snap1925 = a.camps.snapshots.find(s => s.id === '1925');
const snap1936 = a.camps.snapshots.find(s => s.id === '1936');
const newSnaps = [
  {
    id: '1921',
    title: '中国共产党成立与蒙古人民革命',
    date: '1921-12-31',
    members: { RUS: 'mixed' },
    notes: '苏维埃俄国仍是唯一工人国家（斜纹示意现代俄罗斯几何，非当年国境）。这一年：7月中国共产党第一次全国代表大会在上海开幕（7月23日）；7月11日蒙古人民革命政府成立；8月14日图瓦人民共和国宣告成立；11月初吉兰苏维埃共和国瓦解。底图不是这一时期的历史疆界复原。',
    sources: ['china', 'stateRegistry'],
    federations: [],
    activeStates: ['soviet-russia', 'tuva'],
    uncertainStates: [],
    nature: { RUS: 'mixed' }
  },
  {
    id: '1924',
    title: '列宁逝世与苏联宪法',
    date: '1924-12-31',
    members: { ...snap1925.members },
    notes: '1月21日列宁逝世；1月底苏联苏维埃第二次代表大会通过第一部苏联宪法。10月27日中亚民族划界后乌兹别克、土库曼升为加盟共和国，本截面起苏联为六个加盟共和国（外高加索联邦为一员）——与1925年截面同一结构。11月26日蒙古人民共和国宣告成立。图瓦另列，不伪绘边界。底图不是这一时期的历史疆界复原。',
    sources: ['soviet1925', 'stateRegistry'],
    federations: ['ussr1925'],
    activeStates: ['ussr', 'mongolia', 'tuva'],
    uncertainStates: [],
    nature: { ...snap1925.nature }
  },
  {
    id: '1927',
    title: '大革命失败与武装反抗的开端',
    date: '1927-12-31',
    members: { ...snap1925.members },
    notes: '这一年国共合作破裂：4月12日四一二政变，7月15日武汉分共；8月1日南昌起义打响武装反抗第一枪，8月7日八七会议确定土地革命与武装起义方针，9月秋收起义后向井冈山进军，12月11日广州起义。苏联此年发生清除托洛茨基派系与十五大，一国社会主义论战白热化。底图不是这一时期的历史疆界复原。',
    sources: ['china', 'stateRegistry'],
    federations: ['ussr1925'],
    activeStates: ['ussr', 'mongolia', 'tuva'],
    uncertainStates: [],
    nature: { ...snap1925.nature }
  },
  {
    id: '1935',
    title: '共产国际七大与人民阵线',
    date: '1935-12-31',
    members: { ...snap1936.members },
    notes: '7—8月共产国际第七次代表大会在莫斯科召开，季米特洛夫报告转向反法西斯工人统一战线与人民阵线；中国：1月遵义会议，10月19日中央红军抵达陕北吴起镇，12月9日一二·九运动。中华苏维埃共和国名义延续至1937年，斜纹示意，不把现代中国全境当作其实际控制范围。苏联本年为七个加盟共和国。底图不是这一时期的历史疆界复原。',
    sources: ['dimitrov', 'china', 'soviet1925', 'stateRegistry'],
    federations: ['ussr1935'],
    activeStates: ['ussr', 'mongolia', 'tuva', 'chinese-soviet'],
    uncertainStates: [],
    nature: { ...snap1936.nature }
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

/* ---------- 3. 1927 事件（检索室） ---------- */
if (!a.events.some(e => e.id === 'china-1927')) {
  const ev = {
    id: 'china-1927',
    year: 1927,
    date: '1927年',
    title: '大革命失败与武装反抗的开端',
    country: 'CHN',
    category: 'revolution',
    summary: '国共合作破裂后，南昌起义、八七会议、秋收起义与广州起义把中国革命转入土地革命战争阶段。',
    paragraphs: [
      '4月12日蒋介石在上海发动政变，7月15日武汉"分共"，大革命失败。8月1日南昌起义打响武装反抗国民党反动派第一枪；8月7日八七会议确立土地革命和武装起义的方针；9月秋收起义受挫后，毛泽东率部向井冈山进军，开始建立农村革命根据地；12月11日广州起义爆发。',
      '从城市起义到农村根据地的转向，是"农村包围城市"道路的起点。同年联共（布）党内斗争激化，中国问题上的路线分歧与国际组织的干预方式，成为后来中苏争论的历史背景之一。'
    ],
    question: '为什么中国革命的重心从城市转向农村？这一转向在国际共运内部引起了怎样的争论？',
    sources: ['china'],
    era: 'revolution',
    keywords: ['南昌起义', '秋收起义', '广州起义', '井冈山']
  };
  let evPos = a.events.findIndex(e => e.year > 1927);
  if (evPos < 0) evPos = a.events.length;
  a.events.splice(evPos, 0, ev);
}

a.updatedAt = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path, JSON.stringify(a));
console.log('batch B done. snapshots:', a.camps.snapshots.length, 'events:', a.events.length, 'feds:', Object.keys(a.camps.federations).join(','));
console.log('order:', a.camps.snapshots.map(s => s.id).join(','));
