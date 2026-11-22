#!/usr/bin/env node
/* 生成 data/international/news.json（M4 时事档案）
 * 结构：既有 4 条（迁移自 international-current.html，保留原链接）+ 新增 12 条（A 档可直连，均带原文页）。
 * 新增条目全部来自 In Defense of Communism（IDC）2026-11 转载的各党声明；每条的原文首句在生成时从本地 raw 抽取校验。 */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const rawDir = path.join(root, '_research', 'raw');

const legacy = [
  { id: 'fr-strike-2026', date: '2026-11-05', title: '法国全国罢工：数十万人抗议生活成本，要求提高工资与养老金', tag: '工人运动',
    desc: '工会发动全国性罢工与示威，反对政府 2027 年度预算、要求提高工资和养老金。内政部估计约 57.5 万人参加，巴黎、里昂等地出现警民冲突，埃菲尔铁塔当日关闭；政府随后加快上调最低工资以回应抗议。',
    stance: '综合媒体报道（半岛电视台），非某一党立场',
    source: { outlet: '半岛电视台', url: 'https://www.aljazeera.com/news/2026/11/5/workers-strike-across-france-hundreds-of-thousands-expected-to-protest', local: null },
    region: '西欧', legacy: true },
  { id: 'br-bolsa-2026', date: '2026-09-17', title: '巴西总统卢拉宣布「家庭补助金」上调 15%', tag: '左翼执政',
    desc: '卢拉政府颁布法令，将「家庭补助金」最低月补助从 600 雷亚尔提高至 691 雷亚尔（约 15%），10 月起惠及约 2000 万困难家庭。此举发生在 10 月总统大选前，随后政府推出财政一揽子计划以平衡福利支出。',
    stance: '综合媒体报道（路透社）',
    source: { outlet: '路透社', url: 'https://www.reuters.com/world/americas/brazils-lula-raises-welfare-benefit-ahead-october-election-2026-09-17', local: null },
    region: '拉美', legacy: true },
  { id: 'mayday-2026', date: '2026-05-01', title: '五一国际劳动节：全球工人联合示威', tag: '全球行动',
    desc: '从首尔到巴黎，从墨西哥城到约翰内斯堡，各地工人举行集会与游行，要求提高工资、改善工作条件，并呼吁和平——生活成本上涨成为今年多国五一动员的共同主题。',
    stance: '综合媒体报道（美联社）',
    source: { outlet: '美联社', url: 'https://apnews.com/article/may-day-international-workers-rallies-demonstrations-e681138b292048ef190e3cb9588649dc', local: null },
    region: '全球', legacy: true },
  { id: 'np-mao-2026', date: '2026-02-13', title: '尼泊尔共产党（毛主义中心）纪念人民战争三十周年', tag: '毛主义动态',
    desc: '人民战争爆发三十周年当日，尼共（毛中心）在鲁库姆东县举行纪念活动，普拉昌达与烈士家属一同出席。他在讲话中表示党如今处于「革命的和平战线」，呼吁这一代人反思人民战争为何而战、留下了什么。',
    stance: '综合媒体报道（Nepali Times）',
    source: { outlet: 'Nepali Times', url: 'https://nepalitimes.com/remembering-not-to-forget', local: null },
    region: '南亚', legacy: true }
];

const NEW = [
  { id: 'br-pcb-austerity', file: 'm4n-br-austerity', date: '2026-11-19',
    title: '巴西共产党批卢拉政府财政紧缩方案，呼吁工人动员', tag: '工人运动', region: '拉美',
    desc: '巴西共产党（PCB）中央委员会全国政治委员会发表声明，谴责政府新一轮财政调整方案「背叛了投票击败极右翼、拒绝新自由主义紧缩的数百万工人」，指其威胁公共投资与社会权利，号召大规模动员反对经济继续屈从于银行与投机资本。',
    stance: '巴西共产党（PCB）声明；经 In Defense of Communism 英译转载' },
  { id: 'es-general-strike', file: 'm4n-es-strike', date: '2026-11-12',
    title: '西班牙 14 年来首次全国总罢工，西共（工人）参与纠察', tag: '工人运动', region: '南欧',
    desc: '11 月 11 日西班牙爆发 14 年来首次全国总罢工，抗议生活成本飙升与不稳定就业。西班牙劳动者共产党（PCTE）成员在马德里、布尔戈斯、巴利亚多利德等地的工业区、公交与物流场站参加纠察，部分城市纠察线遭警方干预并发生冲突。',
    stance: '西班牙劳动者共产党（PCTE）自述；经 IDC 转载' },
  { id: 'za-sacp-seats', file: 'm4n-za-seats', date: '2026-11-09',
    title: '南非共首次独立参选，获约 226 个市议员席位', tag: '选举政治', region: '南部非洲',
    desc: '11 月 4 日南非地方政府选举，首次独立参选的南非共产党（SACP）据 SABC 11 月 7 日统计（约 3% 选票未计完）获约 226 个市议员席位，其中东开普省 89 席。此次独立参选源于与 ANC 领导层在民族团结政府等问题上的分歧。',
    stance: '南非共产党（SACP）选举结果；经 IDC 转载' },
  { id: 'imcwp-25', file: 'm4n-imcwp', date: '2026-11-14',
    title: '第 25 届共产党和工人党国际会议将于 2027 年在新德里举行', tag: '国际联合', region: '全球',
    desc: '印度共产党（马克思主义）将主办 2027 年第 25 届共产党和工人党国际会议（IMCWP）。总书记 M. A. Baby 向印度亚洲国际新闻社（IANS）确认此事；第 24 届于 2026 年在哈瓦那举行，印度上次主办为 2009 年（与印共合办），具体日期待公布。',
    stance: '印共（马）消息；经 IDC 转载' },
  { id: 'gr-polytechnic-53', file: 'm4n-gr-53', date: '2026-11-15',
    title: '希腊共纪念雅典理工起义 53 周年，号召反帝斗争', tag: '纪念活动', region: '南欧',
    desc: '希腊共产党（KKE）就 1973 年 11 月雅典理工学校起义 53 周年发表声明，致敬反独裁斗争的战士。声明指出 1967 年 4 月 21 日军政府以反共为官方意识形态、以镇压服务资本权力及其国际盟友，并强调起义口号「面包—自由」的当代意义。',
    stance: '希腊共产党（KKE）中央委员会新闻办声明；经 IDC 转载' },
  { id: 'gr-anti-eviction', file: 'm4n-gr-evict', date: '2026-11-03',
    title: '希腊共产党人与工会连续阻止两起老人驱逐', tag: '住房抗争', region: '南欧',
    desc: '10 月 30 日，150 余人阻止对一名 92 岁、残疾等级 87%、已居住 64 年的老妇执行驱逐；11 月 2 日，工会、学生与社区居民又在塞萨洛尼基东部阻止一对 77 岁与 75 岁夫妇被逐出住宅。文章将此与西班牙 Maricarmen Abascal 案并置，称其为反住房投机的象征。',
    stance: '希腊左翼与工会行动记述；经 IDC 转载' },
  { id: 'es-pcte-candidate', file: 'm4n-es-cand', date: '2026-11-08',
    title: '西班牙劳动者共产党推举 Ástor García 为首相候选人', tag: '选举政治', region: '南欧',
    desc: '西班牙劳动者共产党（PCTE）宣布总书记 Ástor García Suárez 将作为该党首相候选人参加 11 月 29 日大选。García 1978 年生于奥维耶多，教师、工会人士，2023 年曾参选，此次并领阿斯图里亚斯选区名单；政治局 10 月 7 日决定参选。',
    stance: '西班牙劳动者共产党（PCTE）公告；经 IDC 转载' },
  { id: 'pl-kpp-upa', file: 'm4n-pl-fasc', date: '2026-11-11',
    title: '波兰共谴责利沃夫将 2027 年定为纪念 UPA 之年', tag: '历史政治', region: '中东欧',
    desc: '波兰共产党（KPP）11 月 7 日声明，谴责乌克兰利沃夫地方当局将 2027 年定为纪念乌克兰起义军（UPA）之年，反对美化 UPA、OUN 及党卫军「加利西亚师」，并提及 1943—1944 年沃伦与东加利西亚对波兰平民的屠杀及遇难者遗骸发掘受阻问题。',
    stance: '波兰共产党（KPP）声明；经 IDC 转载' },
  { id: 'ps-ppp-settlers', file: 'm4n-ps-settler', date: '2026-11-20',
    title: '巴勒斯坦人民党谴责定居者暴力，要求国际干预', tag: '民族压迫', region: '西亚',
    desc: '巴勒斯坦人民党（PPP）11 月 17 日声明，谴责以色列定居者在约旦河西岸袭击巴勒斯坦平民。声明提到 al-Duyuk 地区武装定居者向手无寸铁的平民开火，造成 2 人死亡、10 人受伤，指此类袭击与占领军协同、属意在恐吓居民、夺取土地、扩张非法定居点的系统性政策。',
    stance: '巴勒斯坦人民党（PPP）声明；经 IDC 转载' },
  { id: 'id-pki-1926', file: 'm4n-id-1926', date: '2026-11-13',
    title: '印尼共领导的 1926 年反荷起义百年', tag: '历史纪念', region: '东南亚',
    desc: '1926 年 11 月 12 日，印度尼西亚共产党领导反抗荷兰殖民统治的起义，被视为东南亚最早的重大反帝革命对抗之一。文章回顾殖民统治下的经济剥削与政治镇压，以及印尼共在工人、农民中的组织工作。',
    stance: 'IDC 编辑部历史评述（非当事组织声明）' },
  { id: 'eca-oct-109', file: 'm4n-eca-oct', date: '2026-11-07',
    title: '欧洲共产主义行动纪念十月革命 109 周年', tag: '纪念活动', region: '欧洲',
    desc: '欧洲共产主义行动（ECA）就十月革命 109 周年发表声明，称十月革命开辟了人类从资本主义向社会主义过渡的时代，第一次废除了生产资料私有制、建立了新的社会制度；声明亦承认革命与随后社会主义建设并非易事，但工人政权的力量使其得以完成。',
    stance: '欧洲共产主义行动（ECA）声明；经 IDC 转载' },
  { id: 'mx-pcm-haiti', file: 'm4n-mx-haiti', date: '2026-11-03',
    title: '墨西哥共谴责萨尔瓦多扩大对海地军事部署', tag: '反帝', region: '拉美',
    desc: '墨西哥共产党（PCM）11 月 3 日声明，谴责萨尔瓦多政府扩大对海地的军事部署，指其再派 2000 名士兵及武装直升机、装甲车，意在掌控联合国授权、2025 年设立以接替多国安全支助团的「帮派镇压部队」，是又一次帝国主义干涉。',
    stance: '墨西哥共产党（PCM）声明；经 IDC 转载' }
];

const items = legacy.slice();
const problems = [];
for (const it of NEW) {
  const metaPath = path.join(rawDir, it.file + '.meta.json');
  const txtPath = path.join(rawDir, it.file + '.txt');
  if (!fs.existsSync(metaPath)) { problems.push(it.id + ': 缺 meta'); continue; }
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  const txt = fs.readFileSync(txtPath, 'utf8');
  // 原文首句：取第一段长度 > 120 的行（IDC 每篇首段即导语）
  const lead = txt.split(/\r?\n/).find(l => l.trim().length > 120) || '';
  if (!lead) problems.push(it.id + ': 未取到原文导语');
  items.push({
    id: it.id, date: it.date, title: it.title, tag: it.tag, region: it.region,
    desc: it.desc, stance: it.stance,
    source: { outlet: 'In Defense of Communism（转载各党声明）', url: meta.url, local: '_research/raw/' + it.file + '.txt', sha256: meta.sha256, fetchedAt: meta.fetchedAt },
    quoteOriginal: lead.trim().slice(0, 300),
    legacy: false
  });
}
if (problems.length) { console.error('FAILED:\n' + problems.join('\n')); process.exit(1); }

items.sort((a, b) => (a.date < b.date ? 1 : -1));
const out = {
  version: '1.0.0',
  updatedAt: '2026-11-20',
  title: '时事档案 · 条目',
  note: '档案口径：条目保留事件日期，不代表实时新闻；每条附来源链接与观察立场。既有 4 条为页面原有条目（来源为综合媒体），新增 12 条为 2026 年 11 月各党声明（经 IDC 转载，A 档可直连）。',
  counts: { items: items.length, legacy: legacy.length, added: NEW.length },
  items
};
const outPath = path.join(root, 'data', 'international', 'news.json');
fs.writeFileSync(outPath, JSON.stringify(out, null, 1) + '\n');
console.log(`wrote ${items.length} items (${legacy.length} legacy + ${NEW.length} new) -> data/international/news.json`);
for (const i of items) console.log(`${i.date}  ${i.tag.padEnd(5)}  ${i.title}`);