/* 1946—1948 收尾补写（patches4.json）
 * 依据：_research/raw/cpc100.txt《中国共产党一百年大事记》1946—1948 年段逐日条目
 * 这三年原有条目仅 9/11/8 条，是 1940 年代除 1949 外最薄的一段。
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const data = require(path.join(ROOT, 'data', 'history-events.js'));
const existing = new Set(Object.values(data).flat().map(e => e.year + '|' + e.date));

const ADD = [
  { date: '1月5日', year: 1946, title: '国共达成停止军事冲突协定', category: 'political', nature: 'neutral', desc: '国共双方达成关于停止国内军事冲突的协定，1月10日双方下达停战令，抗战后的和平局面短暂维持。' },
  { date: '1月10日', year: 1946, title: '政治协商会议在重庆召开', category: 'political', nature: 'positive', desc: '政治协商会议在重庆召开，会期至1月31日，国民党、共产党、民主同盟、青年党和无党派人士代表参加，通过和平建国纲领等五项协议。' },
  { date: '8月6日', year: 1946, title: '毛泽东提出"一切反动派都是纸老虎"', category: 'political', nature: 'positive', desc: '毛泽东同美国记者安娜·路易斯·斯特朗谈话，提出"一切反动派都是纸老虎"的论断，指出反动派总有一天要失败。' },
  { date: '11月21日', year: 1946, title: '中共中央确定"打倒蒋介石"方针', category: 'political', nature: 'neutral', desc: '中共中央在延安召开会议，决定用"打倒蒋介石"作为最后解决国内问题的方针，解放战争进入新阶段。' },
  { date: '12月30日', year: 1946, title: '抗议驻华美军暴行运动掀起', category: 'revolution', nature: 'positive', desc: '为抗议驻华美军强暴北京大学先修班一女学生，北平学生举行示威游行，抗议驻华美军暴行的运动由此席卷全国。' },
  { date: '3月18日', year: 1947, title: '中央机关撤出延安，转战陕北', category: 'war', nature: 'neutral', desc: '中央机关和陕甘宁边区部队撤出延安，开始转战陕北；此前3月13日国民党军25万人自南、西、北三面进攻陕北解放区。' },
  { date: '5月1日', year: 1947, title: '内蒙古自治政府成立', category: 'political', nature: 'positive', desc: '内蒙古自治政府正式成立，乌兰夫任政府主席，这是中国共产党领导的第一个省级少数民族自治政府。' },
  { date: '12月25日', year: 1947, title: '中共中央十二月会议召开', category: 'political', nature: 'positive', desc: '中共中央在陕北米脂杨家沟召开扩大会议，会期至12月28日，通过毛泽东《目前形势和我们的任务》书面报告，阐明新民主主义革命的经济纲领。' },
  { date: '3月23日', year: 1948, title: '中央机关东渡黄河前往西柏坡', category: 'political', nature: 'neutral', desc: '毛泽东、周恩来、任弼时率中央机关和解放军总部东渡黄河，后到达西柏坡，与中央工作委员会会合。' },
  { date: '4月30日', year: 1948, title: '中共中央发布"五一口号"', category: 'political', nature: 'positive', desc: '中共中央发出纪念五一国际劳动节口号，号召召开新的政治协商会议、筹建民主联合政府，各民主党派和各界代表人士热烈响应。' },
  { date: '5月9日', year: 1948, title: '华北局与华北联合行政委员会组成', category: 'political', nature: 'neutral', desc: '中共中央决定将晋察冀和晋冀鲁豫两个解放区及其领导机构合并，组成华北局和华北联合行政委员会，9月26日华北人民政府正式成立。' },
  { date: '9月8日', year: 1948, title: '中央政治局扩大会议在西柏坡召开', category: 'political', nature: 'neutral', desc: '中央政治局扩大会议在西柏坡召开，会期至9月13日，提出建设500万解放军、用五年左右时间从根本上打倒国民党反动统治的战略任务。' },
  { date: '9月16日', year: 1948, title: '济南战役，解放济南', category: 'war', nature: 'positive', desc: '华东野战军进行济南战役，至9月24日解放济南，揭开战略决战的序幕。' },
  { date: '9月20日', year: 1948, title: '中共中央作出健全党委制的决定', category: 'political', nature: 'positive', desc: '中共中央作出关于健全党委制的决定，指出党委制是保证集体领导、防止个人包办的重要制度，要求建立健全的党委会议制度。' },
  { date: '12月30日', year: 1948, title: '毛泽东撰写《将革命进行到底》', category: 'political', nature: 'positive', desc: '毛泽东为新华社撰写《将革命进行到底》的新年献词，提出必须用革命的方法坚决彻底干净全部地消灭一切反动势力。' }
];

const patches = [], problems = [];
for (const e of ADD) {
  const k = e.year + '|' + e.date;
  if (existing.has(k)) { problems.push('dup: ' + k + ' ' + e.title); continue; }
  if (e.desc.length < 40 || e.desc.length > 160) problems.push('desc len ' + e.desc.length + ' ' + e.title);
  patches.push({ op: 'add', entry: e });
}
const out = path.join(ROOT, '_research', 'calendar-1949', 'patches4.json');
fs.writeFileSync(out, JSON.stringify(patches, null, 1));
console.log('adds', patches.length);
if (problems.length) { console.log('problems', problems.length); problems.forEach(p => console.log(' -', p)); }
