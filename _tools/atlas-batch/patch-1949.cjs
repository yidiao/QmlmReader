/* 生成 1949 年日历补丁（patches2.json）
 * 依据：
 *  - _research/raw/cpc100.txt《中国共产党一百年大事记》1949 年段（逐日条目）
 *  - _research/raw/mfa-jianjiao-table.html 外交部《中华人民共和国与各国建立外交关系日期简表》
 *  - _research/raw/mao-19490615.utf8.txt / mao-19490830.utf8.txt / mao-19490814.utf8.txt / mao-19490114.utf8.txt
 *  - _research/raw/nato-members.txt（"NATO was created ... on 4 April 1949"）
 * 输出：_research/calendar-1949/patches2.json
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const data = require(path.join(ROOT, 'data', 'history-events.js'));

const y1949 = Object.values(data).flat().filter(e => e.year === 1949);
const patches = [];
const problems = [];

/* ---------- 1. 删除：机器生成的"中共中央发布《…》"条目（32 条） ---------- */
for (const e of y1949) {
  if (/^中共中央发布《/.test(e.title)) {
    patches.push({ op: 'delete', year: 1949, date: e.date, title: e.title, reason: '标题为模板化"中共中央发布《…》"，无具体文件名与发文日期可核，属批量填充条目。' });
  }
}

/* ---------- 2. 删除：日期错误或无法核实 ---------- */
const DEL = [
  ['3月7日', '华北人民政府迁北平', '华北人民政府驻地迁移日期未核到原文；同期另有"结束工作"条目亦无据。'],
  ['3月24日', '华北人民政府结束工作', '华北人民政府结束时间未核到原文（一说随中央人民政府成立而结束），日期存疑。'],
  ['4月7日', '渡江战役总前委成立', '渡江战役总前委成立日期未核到原文；《中国共产党一百年大事记》只记4月21日发起渡江战役。'],
  ['5月4日', '五四运动三十周年', '毛泽东《五四运动》一文作于1939年5月，非1949年纪念文章；本条日期与内容不符。'],
  ['5月10日', '武汉市军管会成立', '武汉三镇1949年5月中旬解放，5月10日尚未解放，军管会不可能成立。'],
  ['5月15日', '汉口解放', '汉口于1949年5月16日解放，5月15日不成立；确切日期未核到原文，暂删待补。'],
  ['5月23日', '毛泽东发表《南京政府往何处去？》', '该文题为《南京政府向何处去？》，作于1949年4月4日，非5月23日。'],
  ['5月29日', '毛泽东致电斯大林', '1949年5月29日致电斯大林一事未核到原文。'],
  ['5月31日', '《人民日报》发表社论《迎接新中国的诞生》', '该社论标题与日期未核到原文。'],
  ['6月5日', '华中军区成立', '华中军区成立日期未核到原文。'],
  ['6月9日', '华东军区成立', '华东军区1947年1月已成立，非1949年6月9日。'],
  ['6月13日', '新政协筹备会通过《参加新政治协商会议的单位及其代表名额的规定》', '新政治协商会议筹备会第一次全体会议于1949年6月15日至19日举行，6月13日尚未开会。'],
  ['7月4日', '刘少奇访苏', '《中国共产党一百年大事记》记为1949年6月至8月，非7月4日单日。'],
  ['7月5日', '新政协筹备会召开第二次会议', '筹备会第二次全体会议于1949年9月17日举行，7月5日不成立。'],
  ['7月12日', '中华全国自然科学工作者代表会议筹备会', '该筹备会日期未核到原文。'],
  ['7月19日', '中华全国民主妇女联合会成立', '中华全国民主妇女联合会成立于1949年3月中国妇女第一次全国代表大会，7月19日不成立。'],
  ['7月21日', '毛泽东发表《反对美国对台湾的侵略》', '1949年7月21日无此篇毛泽东文章。'],
  ['7月22日', '中华全国学生联合会成立', '中华全国学生联合会成立日期非1949年7月22日。'],
  ['7月25日', '毛泽东发表《我们一定要解放台湾》', '1949年7月25日无此篇毛泽东文章。'],
  ['7月26日', '中华全国总工会工作会议召开', '该会议日期未核到原文。'],
  ['8月1日', '中国人民解放军建军节', '"建军节"是纪念日而非1949年8月1日发生的事件。'],
  ['9月12日', '银川解放', '宁夏省会银川于1949年9月下旬解放，9月12日不成立；确切日期未核到原文，暂删待补。'],
  ['10月7日', '厦门解放', '厦门于1949年10月中旬解放，10月7日不成立；确切日期未核到原文，暂删待补。'],
  ['10月24日', '中国与德意志民主共和国建交', '外交部《建交国家一览表》未列民主德国1949年建交日期（德国项下为1972年10月11日），本条日期无据。'],
  ['11月7日', '中国青年团一大召开', '中国新民主主义青年团第一次全国代表大会于1949年4月召开，11月7日不成立。'],
  ['11月9日', '云南和平解放', '卢汉起义在1949年12月9日，11月9日不成立；确切日期未核到原文，暂删待补。'],
  ['11月10日', '中央人民政府委员会第八次会议', '该次会议日期与议题未核到原文。']
];
for (const [date, title, reason] of DEL) {
  const hit = y1949.filter(e => e.date === date && e.title === title);
  if (hit.length !== 1) problems.push('delete miss: ' + date + ' ' + title + ' n=' + hit.length);
  else patches.push({ op: 'delete', year: 1949, date, title, reason });
}

/* ---------- 3. 修正 ---------- */
const UPD = [
  ['6月4日', '毛泽东发表《在新政治协商会议筹备会上的讲话》', {
    date: '6月15日',
    title: '毛泽东在新政治协商会议筹备会开幕式上讲话',
    desc: '新政治协商会议筹备会第一次全体会议在北平开幕，毛泽东讲话指出筹备会的任务是迅速召开新的政治协商会议、成立民主联合政府。'
  }, 'marxists.org《在新政治协商会议筹备会上的讲话》标注"一九四九年六月十五日"；原条目误记为6月4日。'],
  ['7月13日', /友谊.{0,3}还是侵略/, {
    date: '8月30日',
    title: '毛泽东发表《"友谊"，还是侵略？》',
    desc: '毛泽东为新华社撰写《"友谊"，还是侵略？》，以美国对华"友谊"说辞与其侵略史实对举，批驳白皮书。'
  }, 'marxists.org 该文标注"一九四九年八月三十日"；原条目误记为7月13日。'],  ['10月6日', '中国与保加利亚建交', { date: '10月4日' }, '外交部《建交国家一览表》：保加利亚 1949.10.4。'],
  ['10月8日', '中国与罗马尼亚建交', { date: '10月5日' }, '外交部《建交国家一览表》：罗马尼亚 1949.10.5。'],
  ['10月10日', '中国与匈牙利建交', { date: '10月6日' }, '外交部《建交国家一览表》：匈牙利 1949.10.6。'],
  ['10月11日', '中国与捷克斯洛伐克建交', { date: '10月6日' }, '外交部《建交国家一览表》：捷克、斯洛伐克 1949.10.6。'],
  ['10月12日', '中国与波兰建交', { date: '10月7日' }, '外交部《建交国家一览表》：波兰 1949.10.7。'],
  ['12月16日', '毛泽东访苏', {
    desc: '毛泽东率中国代表团抵达莫斯科，开始对苏联的访问；《中苏友好同盟互助条约》于1950年2月14日签订，不在本次访问启程日。'
  }, '《中苏友好同盟互助条约》签订于1950年2月14日，原条目把结果写在1949年12月16日。']
];
for (const [date, matcher, fields, reason] of UPD) {
  const hit = y1949.filter(e => e.date === date && (matcher instanceof RegExp ? matcher.test(e.title) : e.title === matcher));
  if (hit.length !== 1) problems.push('update miss: ' + date + ' ' + matcher + ' n=' + hit.length);
  else patches.push({ op: 'update', year: 1949, date, title: hit[0].title, fields, reason });
}

/* ---------- 4. 新增 ---------- */
const ADD = [
  { date: '1月15日', year: 1949, title: '中央军委统一全军番号', category: 'war', nature: 'positive', desc: '中央军委作出关于全军组织编制、番号的决定，西北、中原、华东、东北野战军依次改称第一、第二、第三、第四野战军。' },
  { date: '1月31日', year: 1949, title: '米高扬访问西柏坡', category: 'political', nature: 'neutral', desc: '联共（布）中央政治局委员米高扬抵达西柏坡，与毛泽东等多次会谈，听取中国革命形势与新中国内政外交政策的说明。' },
  { date: '4月1日', year: 1949, title: '北平和平谈判开始', category: 'political', nature: 'neutral', desc: '以周恩来为首的中共代表团同国民党政府代表团在北平开始和平谈判，4月15日提出《国内和平协定》最后修正案。' },
  { date: '4月4日', year: 1949, title: '北大西洋公约签署，北约成立', category: 'political', nature: 'negative', desc: '美国等12个国家在华盛顿签署《北大西洋公约》，北大西洋公约组织成立，欧洲正式分裂为两大军事集团。' },
  { date: '10月6日', year: 1949, title: '中国与朝鲜建交', category: 'political', nature: 'positive', desc: '中华人民共和国与朝鲜民主主义人民共和国建立外交关系，是新中国最早建交的国家之一。' },
  { date: '10月25日', year: 1949, title: '中央人民政府海关总署成立', category: 'political', nature: 'positive', desc: '中央人民政府海关总署成立，新中国收回关税自主权，随后各地收回被外国控制的海关管理权。' },
  { date: '11月21日', year: 1949, title: '北京市通过封闭妓院决议', category: 'political', nature: 'positive', desc: '北京市第二届各界人民代表会议通过封闭妓院的决议，随后全国各地相继采取行动，禁绝娼妓制度。' },
  { date: '11月23日', year: 1949, title: '中国与阿尔巴尼亚建交', category: 'political', nature: 'positive', desc: '中华人民共和国与阿尔巴尼亚人民共和国建立外交关系，是新中国在巴尔干地区最早建交的国家。' },
  { date: '12月6日', year: 1949, title: '办理留学生回国事务委员会成立', category: 'culture', nature: 'positive', desc: '政务院文化教育委员会成立办理留学生回国事务委员会；1949年8月至1955年11月，李四光、华罗庚、钱学森等1536名高级知识分子从海外回国。' },
  { date: '12月23日', year: 1949, title: '第一次全国教育工作会议召开', category: 'culture', nature: 'positive', desc: '第一次全国教育工作会议在北京召开，会期至12月31日，提出教育必须为国家建设服务、学校必须为工农开门。' }
];
for (const e of ADD) {
  if (y1949.some(x => x.date === e.date && x.title === e.title)) problems.push('add dup: ' + e.title);
  patches.push({ op: 'add', entry: e });
}

const out = path.join(ROOT, '_research', 'calendar-1949', 'patches2.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(patches, null, 1));
const byOp = {};
for (const p of patches) byOp[p.op] = (byOp[p.op] || 0) + 1;
console.log('patches', patches.length, JSON.stringify(byOp));
console.log('1949 before', y1949.length, '-> after', y1949.length - byOp.delete + byOp.add);
if (problems.length) { console.log('problems', problems.length); problems.forEach(p => console.log(' -', p)); }
console.log('written', out);
