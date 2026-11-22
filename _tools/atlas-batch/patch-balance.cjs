/* 生成"月内均衡补写"补丁（patches3.json）
 * 依据：_research/raw/cpc100.txt《中国共产党一百年大事记（1921.7—2021.6）》逐日条目
 * 目的：1949 年审计删除后 5—8 月、11 月偏薄，按原文补写革命史条目，恢复月内均衡。
 * 输出：_research/calendar-1949/patches3.json
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const data = require(path.join(ROOT, 'data', 'history-events.js'));
const existing = new Set(Object.values(data).flat().map(e => e.year + '|' + e.date));

const ADD = [
  /* ---- 5 月 ---- */
  { date: '5月5日', year: 1922, title: '中国社会主义青年团第一次全国代表大会召开', category: 'political', nature: 'positive', desc: '中国社会主义青年团第一次全国代表大会在广州召开，中国社会主义青年团成立，后改称中国共产主义青年团。' },
  { date: '5月8日', year: 1933, title: '中国工农红军总司令部成立', category: 'war', nature: 'positive', desc: '中国工农红军总司令部成立，朱德任总司令，周恩来任总政治委员，红军指挥体制趋于统一。' },
  { date: '5月19日', year: 1941, title: '毛泽东作《改造我们的学习》报告', category: 'political', nature: 'positive', desc: '毛泽东在延安干部会议上作《改造我们的学习》报告，反对主观主义，延安整风由此发端。' },
  { date: '5月21日', year: 1944, title: '中共扩大的六届七中全会在延安召开', category: 'political', nature: 'neutral', desc: '中共扩大的六届七中全会在延安召开，会期至1945年4月20日，原则通过《关于若干历史问题的决议》。' },
  { date: '5月4日', year: 1946, title: '中共中央发出"五四指示"', category: 'revolution', nature: 'positive', desc: '中共中央作出《关于土地问题的指示》，将抗战时期的减租减息改为"耕者有其田"，解放区土地改革全面展开。' },
  { date: '5月1日', year: 1950, title: '全党全军整风运动开始', category: 'political', nature: 'neutral', desc: '中共中央发出《关于在全党全军开展整风运动的指示》，针对执政后出现的官僚主义、命令主义作风开展整风。' },
  { date: '5月15日', year: 1953, title: '中苏签订苏联援建协定', category: 'political', nature: 'neutral', desc: '中苏两国政府签订协定，规定苏联援助中国建设一批工业项目，构成"一五"计划工业化的外部条件。' },
  { date: '5月10日', year: 1978, title: '《实践是检验真理的唯一标准》发表', category: 'political', nature: 'positive', desc: '中央党校内部刊物《理论动态》刊登《实践是检验真理的唯一标准》，次日《光明日报》公开发表，引发全国真理标准讨论。' },
  /* ---- 6 月 ---- */
  { date: '6月15日', year: 1922, title: '中共中央发表《对于时局的主张》', category: 'political', nature: 'positive', desc: '中共中央发表《中国共产党对于时局的主张》，提出以革命手段打倒帝国主义和封建军阀、建立民主政治。' },
  { date: '6月12日', year: 1923, title: '中国共产党第三次全国代表大会召开', category: 'political', nature: 'neutral', desc: '中共三大在广州举行，会期至6月20日，决定共产党员以个人身份加入国民党，推动国共合作。' },
  { date: '6月11日', year: 1930, title: '中央政治局通过"立三路线"决议', category: 'political', nature: 'negative', desc: '中央政治局会议通过李立三起草的决议，形成以城市暴动为中心的"左"倾冒险主张，随后给革命力量造成损失。' },
  { date: '6月1日', year: 1940, title: '毛泽东会见陈嘉庚', category: 'political', nature: 'positive', desc: '毛泽东在延安会见率南洋华侨回国慰劳视察团前来的陈嘉庚等人，华侨对中共抗战主张的了解由此加深。' },
  { date: '6月19日', year: 1945, title: '中共七届一中全会召开', category: 'political', nature: 'positive', desc: '中共七届一中全会选举毛泽东、朱德、刘少奇、周恩来、任弼时为中央书记处书记，毛泽东任中央委员会主席。' },
  { date: '6月28日', year: 1954, title: '和平共处五项原则发表', category: 'political', nature: 'positive', desc: '周恩来访问印度、缅甸期间与两国总理分别发表联合声明，共同倡导互相尊重主权和领土完整、互不侵犯、互不干涉内政、平等互利、和平共处五项原则。' },
  { date: '6月14日', year: 1963, title: '中共中央发表《关于国际共产主义运动总路线的建议》', category: 'political', nature: 'neutral', desc: '中共中央发表《关于国际共产主义运动总路线的建议》，中苏两党围绕国际共运总路线的公开论战进入高潮，此后又连续发表评苏共中央公开信的文章。' },
  { date: '6月15日', year: 1979, title: '邓小平谈新时期统一战线', category: 'political', nature: 'positive', desc: '邓小平在全国政协五届二次会议上讲话，指出新时期统一战线和人民政协的任务是调动一切积极因素，为社会主义现代化建设服务。' },
  /* ---- 7 月 ---- */
  { date: '7月3日', year: 1924, title: '广州农民运动讲习所开学', category: 'revolution', nature: 'positive', desc: '国共合作举办的农民运动讲习所在广州开学，彭湃、毛泽东等相继主持，为各地农民运动培养骨干。' },
  { date: '7月16日', year: 1922, title: '中国共产党第二次全国代表大会召开', category: 'political', nature: 'positive', desc: '中共二大在上海举行，会期至7月23日，第一次提出明确的反帝反封建民主革命纲领，通过党的第一个章程。' },
  { date: '7月1日', year: 1925, title: '中华民国国民政府在广州成立', category: 'political', nature: 'neutral', desc: '中华民国国民政府在广州成立，所属部队改编为国民革命军六个军，周恩来等共产党员在多个军中担任政治工作领导。' },
  { date: '7月19日', year: 1928, title: '中共六届一中全会召开', category: 'political', nature: 'neutral', desc: '中共六届一中全会选举产生中央政治局，20日政治局会议选举向忠发为中央政治局主席，周恩来任中央政治局常委。' },
  { date: '7月7日', year: 1939, title: '《中共中央为抗战两周年纪念对时局宣言》发表', category: 'political', nature: 'positive', desc: '中共中央发表抗战两周年纪念对时局宣言，提出"坚持抗战、反对投降，坚持团结、反对分裂，坚持进步、反对倒退"三大口号。' },
  { date: '7月20日', year: 1946, title: '中共中央发出《以自卫战争粉碎蒋介石的进攻》指示', category: 'war', nature: 'neutral', desc: '中共中央发出党内指示，指出必须以自卫战争粉碎国民党军的进攻，各解放区军民转入自卫作战，解放战争全面展开。' },
  { date: '7月17日', year: 1947, title: '全国土地会议在西柏坡召开', category: 'revolution', nature: 'positive', desc: '全国土地会议在河北建屏西柏坡召开，会期至9月13日，制定《中国土地法大纲》，解放区土改进入新阶段。' },
  { date: '7月21日', year: 1947, title: '中共中央小河村扩大会议召开', category: 'war', nature: 'neutral', desc: '中共中央在陕北靖边小河村召开扩大会议，讨论战略进攻部署与解放区土改、财政金融工作，决定转入战略进攻。' },
  { date: '7月2日', year: 1959, title: '中央政治局扩大会议在庐山召开', category: 'political', nature: 'negative', desc: '中央政治局扩大会议在江西庐山召开，会期至8月1日，原定纠正"左"的错误，会议后期转向对彭德怀等的错误批判。' },
  { date: '7月16日', year: 1977, title: '中共十届三中全会召开', category: 'political', nature: 'positive', desc: '中共十届三中全会召开，会期至7月21日，通过恢复邓小平领导职务等决议，为拨乱反正打开局面。' },
  { date: '7月1日', year: 1991, title: '庆祝中国共产党成立70周年大会', category: 'political', nature: 'positive', desc: '庆祝中国共产党成立70周年大会召开，江泽民讲话阐述建设有中国特色社会主义的经济、政治、文化的基本特征。' },
  { date: '7月1日', year: 2001, title: '庆祝中国共产党成立80周年大会', category: 'political', nature: 'positive', desc: '庆祝中国共产党成立80周年大会召开，江泽民讲话总结党80年奋斗业绩，阐述"三个代表"重要思想。' },
  { date: '7月1日', year: 2016, title: '庆祝中国共产党成立95周年大会', category: 'political', nature: 'positive', desc: '庆祝中国共产党成立95周年大会召开，习近平讲话强调"不忘初心、继续前进"，要求永远保持建党时的奋斗精神。' },
  /* ---- 8 月 ---- */
  { date: '8月1日', year: 1935, title: '中共驻共产国际代表团草拟《八一宣言》', category: 'political', nature: 'positive', desc: '中共驻共产国际代表团草拟《为抗日救国告全体同胞书》（八一宣言），主张停止内战、组织全中国统一的国防政府。' },
  { date: '8月7日', year: 1934, title: '红六军团突围西征', category: 'war', nature: 'neutral', desc: '红六军团从湘赣革命根据地突围西征，10月与红三军会师，红三军恢复红二军团番号，为长征先遣行动之一。' },
  { date: '8月23日', year: 1930, title: '红军第一方面军成立', category: 'war', nature: 'positive', desc: '红军第一方面军成立，朱德任总司令，毛泽东任总前委书记兼总政治委员，中央苏区主力红军实现统一指挥。' },
  { date: '8月17日', year: 1958, title: '中央政治局扩大会议在北戴河召开', category: 'political', nature: 'negative', desc: '中央政治局扩大会议在北戴河召开，会期至8月30日，会后全国掀起大炼钢铁和人民公社化运动高潮。' },
  { date: '8月24日', year: 1973, title: '中国共产党第十次全国代表大会举行', category: 'political', nature: 'neutral', desc: '中共十大举行，会期至8月28日，出席代表1249人，大会继续了九大的"左"倾错误。' },
  { date: '8月30日', year: 1973, title: '中共十届一中全会召开', category: 'political', nature: 'neutral', desc: '中共十届一中全会选举毛泽东为中央委员会主席，周恩来、王洪文、康生、叶剑英、李德生为副主席。' },
  { date: '8月12日', year: 1977, title: '中国共产党第十一次全国代表大会举行', category: 'political', nature: 'positive', desc: '中共十一大举行，会期至8月18日，宣告"文化大革命"结束，但未能纠正其错误理论。' },
  { date: '8月19日', year: 1977, title: '中共十一届一中全会召开', category: 'political', nature: 'neutral', desc: '中共十一届一中全会选举华国锋为中央委员会主席，叶剑英、邓小平、李先念、汪东兴为副主席，通过中央军委名单。' },
  { date: '8月22日', year: 2004, title: '纪念邓小平诞辰100周年大会', category: 'person', nature: 'positive', desc: '纪念邓小平诞辰100周年大会召开，胡锦涛讲话高度评价邓小平为民族独立、人民解放和国家富强建立的不朽功勋。' },
  /* ---- 11 月 ---- */
  { date: '11月9日', year: 1927, title: '中央临时政治局扩大会议召开', category: 'political', nature: 'negative', desc: '中央临时政治局在上海召开扩大会议，提出以城市为中心举行全国武装暴动的策略，在实际工作中造成损失。' },
  { date: '11月17日', year: 1940, title: '华中新四军八路军总指挥部成立', category: 'war', nature: 'positive', desc: '华中新四军八路军总指挥部在苏北海安成立，叶挺任总指挥，刘少奇任政治委员，统一华中抗日武装指挥。' },
  { date: '11月2日', year: 1957, title: '毛泽东率团参加十月革命40周年庆典', category: 'political', nature: 'positive', desc: '毛泽东率中国代表团赴莫斯科参加十月革命胜利40周年庆典，并出席社会主义国家共产党和工人党代表会议。' },
  { date: '11月8日', year: 1972, title: '联大决议将港澳从殖民地名单中删除', category: 'political', nature: 'positive', desc: '第二十七届联合国大会通过决议，将香港、澳门从反殖民主义宣言适用的殖民地名单中删除，明确港澳不具有殖民地地位。' },
  { date: '11月10日', year: 1978, title: '中央工作会议召开', category: 'political', nature: 'positive', desc: '中央工作会议召开，会期至12月15日，讨论把全党工作着重点转移到社会主义现代化建设上来，为十一届三中全会作准备。' },
  { date: '11月15日', year: 2002, title: '中共十六届一中全会召开', category: 'political', nature: 'positive', desc: '中共十六届一中全会选举胡锦涛为中央委员会总书记，决定江泽民为中央军委主席，批准吴官正为中央纪委书记。' },
  { date: '11月15日', year: 2012, title: '中共十八届一中全会召开', category: 'political', nature: 'positive', desc: '中共十八届一中全会选举习近平为中央委员会总书记，选举产生新一届中央政治局常委，决定习近平任中央军委主席。' }
];

const patches = [];
const problems = [];
for (const e of ADD) {
  const k = e.year + '|' + e.date;
  if (existing.has(k)) { problems.push('dup with existing: ' + k + ' ' + e.title); continue; }
  if (!/^\d{1,2}月\d{1,2}日$/.test(e.date)) problems.push('bad date ' + e.title);
  if (e.desc.length < 40 || e.desc.length > 160) problems.push('desc len ' + e.desc.length + ' ' + e.title);
  patches.push({ op: 'add', entry: e });
}
const out = path.join(ROOT, '_research', 'calendar-1949', 'patches3.json');
fs.writeFileSync(out, JSON.stringify(patches, null, 1));
const byM = {};
for (const p of patches) { const m = +p.entry.date.split('月')[0]; byM[m] = (byM[m] || 0) + 1; }
console.log('adds', patches.length, 'by month', JSON.stringify(byM));
if (problems.length) { console.log('problems', problems.length); problems.forEach(p => console.log(' -', p)); }
console.log('written', out);
