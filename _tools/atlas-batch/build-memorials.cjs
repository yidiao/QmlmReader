#!/usr/bin/env node
/* 生成 data/international/memorials.json（M3 纪念·非敏感批量）
 * 数据来源：_research/raw/hero-*.{txt,meta.json}（人民网党史频道「为了民族复兴·英雄烈士谱」转载人民日报/新华社/光明日报）
 * 每条的 excerpt 必须能在对应 raw .txt 中逐字命中，否则脚本报错退出（防止编造引文）。 */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const rawDir = path.join(root, '_research', 'raw');

/* 只收「普通人 / 无名的群体 / 基层工作者」；将帅与知名人物不收（另有名人列传体例）。 */
const ITEMS = [
  {
    id: 'li-min', name: '李敏', alias: '原名李雅琴', years: '1923—1944',
    place: '浙江镇海 / 浙东鄞江', identity: '纱厂童工 → 中共樟水区委书记',
    file: 'hero-30957549',
    desc: '12 岁在上海日资纱厂当童工，每天做工 12 小时，常遭日本工头打骂。1942 年入党，1944 年 2 月被国民党顽固派军队偷袭逮捕；敌人把她绑在木桩上逼问党员人数与武装，她用最后一口气喊出「中华民族解放」，被刺刀杀害。',
    excerpt: '12岁就在一家日本人开的纱厂当童工。她每天工作12小时，还经常遭到日本工头的打骂。',
    quote: '中华民族解放！', quoteKind: '遗言',
    quoteNote: '转引自 1944 年 4 月 20 日《新浙东报》悼诗',
    outlet: '光明日报（新华社稿）', date: '2019-03-05', page: ''
  },
  {
    id: 'ren-changlun', name: '任常伦', alias: '', years: '1921—1944',
    place: '山东黄县（今龙口）孙胡庄', identity: '贫苦农民 → 八路军山东纵队战士、副排长',
    file: 'hero-30981341',
    desc: '19 岁参加八路军，4 年参加战斗 120 余次、9 次负伤、身上 11 处伤。1944 年 8 月出席山东军区战斗英雄代表大会，会后赶回部队参加牙山反「扫荡」，在小高地阻击中头部中弹牺牲，年仅 23 岁。家乡孙胡庄改名「常伦庄」，所在连队命名为「常伦连」。',
    excerpt: '入伍4年多，任常伦先后参加战斗120余次，9次负伤，身上11处挂彩。',
    quote: '我只觉得想起毛主席，想起党，想起穷人受的苦，就什么也能豁上了。', quoteKind: '自述',
    quoteNote: '1944 年 8 月战斗英雄代表大会期间答记者',
    outlet: '人民日报', date: '2019-03-18', page: '06 版'
  },
  {
    id: 'cao-shifan', name: '曹世范', alias: '', years: '1924—1945',
    place: '山东寿光曹家辛庄', identity: '八路军鲁中军区一团侦察兵',
    file: 'hero-30990378',
    desc: '16 岁参加八路军；攻打北阴村时左手中弹致残，拒绝转后方，坚持当侦察兵，人称「单手战斗英雄」。1945 年 6 月攻打昌乐杏山子据点，战斗临近结束时负重伤牺牲，年仅 21 岁。杏山子被命名为「世范山」，寿光烈士陵园立「壮烈可嘉」碑。',
    excerpt: '1945年5月，在昌乐县攻打杏山子据点的战斗中，曹世范空手冲入溃退的伪军中，夺下一门迫击炮。',
    quote: '一个神八路', quoteKind: '群众称誉',
    quoteNote: '1944 年于家岭突围后当地群众传颂的称号',
    outlet: '人民日报', date: '2019-03-22', page: ''
  },
  {
    id: 'sun-xiaomei', name: '孙晓梅', alias: '', years: '1914—1943',
    place: '浙江富阳龙门镇', identity: '小学教师 → 新四军政治部调研员、政治交通员',
    file: 'hero-30980927',
    desc: '出身封建大家庭，主张男女平等，1930 年参加富阳「五一」农民武装暴动准备；1938 年步行到皖南参加新四军，1940 年入党。1943 年「清乡」中往返秘密交通线，护送干部渡江；4 月 27 日返程被捕，5 月初在南京龙潭老虎山坳被日军杀害，年仅 29 岁。',
    excerpt: '1943年5月初，恼羞成怒的日寇将她押至南京龙潭老虎山坳杀害。孙晓梅壮烈殉国，年仅29岁。',
    quote: '女中丈夫', quoteKind: '他人评价',
    quoteNote: '曾与她共事的同志对其作风的称誉',
    outlet: '人民日报', date: '2019-03-18', page: '06 版'
  },
  {
    id: 'zeng-renwen', name: '曾仁文', alias: '', years: '1906—1943',
    place: '江西吉水八都镇兰花村', identity: '农家子弟 → 八路军总部后勤部参谋主任',
    file: 'hero-30984842',
    desc: '1927 年投身农民运动，1932 年入党，参加中央苏区历次反「围剿」与长征。抗战后负责八路军兵站与后勤，1943 年 5 月在山西和顺阻击日军、掩护后勤机关转移，弹尽后与十几名战士跳崖牺牲，时年 37 岁。',
    excerpt: '因弹药耗尽，曾仁文和十几名战士跳下悬崖，英勇牺牲，时年37岁。',
    quote: '宁死不当俘虏', quoteKind: '标题概括',
    quoteNote: '人民日报该篇标题（述其最后选择）',
    outlet: '人民日报', date: '2019-03-20', page: '15 版'
  },
  {
    id: 'deng-zhenxun', name: '邓振询', alias: '', years: '1904—1943',
    place: '江西兴国', identity: '工人出身 → 全国手工业工会委员长、苏南行政公署负责人',
    file: 'hero-30991207',
    desc: '1929 年入党，1932 年当选闽赣两省工人代表大会主席团成员，历任江西省职工联合会委员长、全国手工业工会委员长。长征后任西北办事处劳动部长、陕甘宁边区政府民政厅长。1943 年 8 月在江宁布置检查工作时与敌遭遇，渡秦淮河时牺牲，年仅 39 岁。',
    excerpt: '1943年8月3日，邓振询在江苏省江宁县布置检查工作时与敌人遭遇，转移中过秦淮河时不幸牺牲，年仅39岁。',
    quote: '革命生死为大众', quoteKind: '标题概括',
    quoteNote: '人民日报该篇标题；其孙女邓春兰沿用此语',
    outlet: '人民日报', date: '2019-03-23', page: '07 版'
  },
  {
    id: 'liu-laozhuang', name: '刘老庄连', alias: '新四军第 3 师第 7 旅第 19 团第 4 连', years: '1943',
    place: '江苏淮阴刘老庄', identity: '连长白思才、指导员李云鹏与 82 名战士（多为贫苦农民）',
    file: 'hero-30980926',
    desc: '1943 年 3 月 18 日，为掩护淮海区党政机关与主力转移，4 连 82 人在刘老庄凭交通沟死守，连续打退日伪军 5 次进攻、毙伤百余人，苦战至黄昏全部牺牲。新四军第 3 师第 7 旅命名该连为「刘老庄连」。',
    excerpt: '4连官兵不惧牺牲，浴血奋战，连续打退日伪军5次进攻，毙伤日伪军百余人，苦战至黄昏，终因寡不敌众，全部壮烈牺牲。',
    quote: '生命不息 战斗不止', quoteKind: '标题概括',
    quoteNote: '人民日报该篇标题',
    outlet: '人民日报', date: '2019-03-18', page: '06 版'
  },
  {
    id: 'deng-huizhong', name: '邓惠中', alias: '原名张惠中、张若兰；人称「双枪老太婆」', years: '1904—1949',
    place: '四川岳池', identity: '小学教师、校长 → 华蓥山游击队组织者',
    file: 'hero-31215145',
    desc: '丈夫去延安后，她独自带三个孩子白天教书、晚上办农村夜校，组织妇女抗敌后援会。1939 年入党，1947 年学军事后组织华蓥山游击队。1948 年全家被捕，审讯半月受竹签钉指甲等酷刑不吐口；1949 年 11 月 27 日与次子邓诚同死于渣滓洞大屠杀，时年 45 岁。',
    excerpt: '敌人把她捆起来，用竹签从指甲钉进去，钉一下问一句。',
    quote: '双枪老太婆', quoteKind: '称谓',
    quoteNote: '华蓥山一带对其名号的称呼（文章原文）',
    outlet: '人民日报', date: '2019-07-05', page: '11 版'
  },
  {
    id: 'liu-guozhi', name: '刘国鋕', alias: '《红岩》刘思扬原型', years: '1921—1949',
    place: '四川泸州', identity: '西南联大学生 → 沙磁区学运特支书记',
    file: 'hero-31215146',
    desc: '出身泸州名门，1940 年在西南联大入党；以银行研究所职员身份作掩护，协助《挺进报》发行，领导「六一」大逮捕后的营救与抗暴游行。1948 年 4 月因叛徒出卖被捕，酷刑下不吐一字；1949 年 11 月 27 日在白公馆大屠杀中就义，年仅 28 岁。',
    excerpt: '1949年11月27日，刘国鋕在国民党特务的大屠杀中殉难。',
    quote: '社会主义一定胜利！革命一定成功！中国共产党万岁！', quoteKind: '遗言',
    quoteNote: '就义时高呼（文章原文）',
    outlet: '人民日报', date: '2019-07-05', page: '11 版'
  },
  {
    id: 'yang-bokai', name: '杨伯恺', alias: '', years: '1894—1949',
    place: '四川营山骆市', identity: '留法勤工俭学生 → 报人、《民众日报》主笔',
    file: 'hero-31215148',
    desc: '1919 年赴法勤工俭学，1923 年入党；回川创办中法大学、建立营山县第一个中共支部与四川第一个共产党领导的县农会。抗战后以笔为业，任《华西日报》主笔、《民众日报》总经理兼主笔。1947 年被捕，拒写悔过书；1949 年 12 月 7 日与 30 余位同狱战友被活埋于成都十二桥，时年 55 岁。',
    excerpt: '1949年12月7日深夜，55岁的杨伯恺同30余位同狱战友被国民党特务活埋于成都通惠门外十二桥。',
    quote: '文章就是我的武器，磨光了还有什么用？', quoteKind: '自述',
    quoteNote: '友人劝其笔锋勿太犀利时的回答（文章原文）',
    outlet: '人民日报', date: '2019-07-05', page: '11 版'
  },
  {
    id: 'lin-jie', name: '林杰', alias: '又名林学田', years: '1918—1950',
    place: '山东黄县 → 湖南武冈', identity: '农民子弟 → 武冈县公安局副局长',
    file: 'hero-31215147',
    desc: '1942 年辞别父母妻儿参加抗日，1944 年入党；1948 年带头南下支援新区，1949 年任武冈县公安局副局长。1950 年 2 月 8 日率队剿匪时，与另一支剿匪部队发生误战，他探身窗口高喊停火，被子弹击中胸部牺牲。武冈县烈士陵园立碑。',
    excerpt: '一颗子弹击中林杰胸部，在生命垂危的时刻，仍竭尽全力地说：“快吹联络号！”',
    quote: '不要打了，我们是自己人！', quoteKind: '遗言',
    quoteNote: '误战中探身窗口高喊（文章原文）',
    outlet: '人民日报', date: '2019-07-05', page: '11 版'
  }
];

function norm(s) { return s.replace(/\s+/g, '').replace(/[“”‘’"']/g, ''); }

const items = [];
const problems = [];
for (const it of ITEMS) {
  const metaPath = path.join(rawDir, it.file + '.meta.json');
  const txtPath = path.join(rawDir, it.file + '.txt');
  if (!fs.existsSync(metaPath) || !fs.existsSync(txtPath)) { problems.push(it.id + ': 缺少 raw 文件'); continue; }
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  const txt = fs.readFileSync(txtPath, 'utf8');
  if (!norm(txt).includes(norm(it.excerpt))) { problems.push(it.id + ': excerpt 不能在原文逐字命中'); continue; }
  if (it.quoteKind !== '标题概括' && !norm(txt).includes(norm(it.quote))) { problems.push(it.id + ': quote 不能在原文逐字命中'); continue; }
  items.push({
    id: it.id, name: it.name, alias: it.alias, years: it.years, place: it.place,
    identity: it.identity, desc: it.desc,
    quote: it.quote, quoteKind: it.quoteKind, quoteNote: it.quoteNote,
    excerpt: it.excerpt,
    source: {
      outlet: it.outlet, date: it.date, page: it.page, url: meta.url,
      sha256: meta.sha256, fetchedAt: meta.fetchedAt, local: '_research/raw/' + it.file + '.txt'
    },
    sensitivity: 'low',
    reviewStatus: 'draft'
  });
}

if (problems.length) { console.error('FAILED:\n' + problems.join('\n')); process.exit(1); }

const out = {
  version: '1.0.0',
  updatedAt: '2026-11-20',
  title: '为了忘却的纪念 · 普通人纪念条目',
  note: '只收有正式发表出处、可逐字核对原文的普通人/无名者/基层工作者条目；只陈述纪念事实，不作政治定性。每条 excerpt 都能在本地 raw 原文中逐字命中（构建校验）。',
  counts: { items: items.length },
  items
};
const outPath = path.join(root, 'data', 'international', 'memorials.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(out, null, 1) + '\n');
console.log(`wrote ${items.length} items -> data/international/memorials.json`);
for (const i of items) console.log(`- ${i.name} ${i.years} | ${i.quoteKind} | ${i.source.outlet} ${i.source.date}`);