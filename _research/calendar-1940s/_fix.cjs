// 一次性修订：替换引文与描述（每处断言恰好命中一次）
const fs = require('fs');
const path = require('path');
const dir = __dirname;

const edits = {
  '_p1940_44.cjs': [
    // —— 1941 苏德战争前后 ——
    [`{ op: 'delete', year: 1941, date: '6月5日', title: '苏德战争前夕', reason: '含糊条目，“前夕”不是事件。', ev: [['lemo41', 'Ohne Kriegserklärung marschiert die deutsche Wehrmacht in Dänemark und Norwegen ein.']] }`,
     `{ op: 'delete', year: 1941, date: '6月5日', title: '苏德战争前夕', reason: '含糊条目，“前夕”不是事件；德国于6月22日不宣而战入侵苏联。', ev: [['lemo41', 'Ohne Kriegserklärung beginnen die deutschen Truppen auf einer Linie zwischen der Ostsee und den Karpaten mit dem Einmarsch in die Sowjetunion.']] }`],
    [`{ op: 'delete', year: 1941, date: '6月20日', title: '苏联备战', reason: '含糊条目，无具体事件。', ev: [['lemo41', 'Die Offensive der Wehrmacht gegen Moskau beginnt.']] }`,
     `{ op: 'delete', year: 1941, date: '6月20日', title: '苏联备战', reason: '含糊条目，无具体事件；德国于6月22日不宣而战入侵苏联。', ev: [['lemo41', 'Ohne Kriegserklärung beginnen die deutschen Truppen auf einer Linie zwischen der Ostsee und den Karpaten mit dem Einmarsch in die Sowjetunion.']] }`],
    [`{ op: 'delete', year: 1941, date: '6月21日', title: '巴巴罗萨行动前夜', reason: '含糊条目，“前夜”不是事件，且与6月22日条目重复。', ev: [['lemo41', 'Die Offensive der Wehrmacht gegen Moskau beginnt.']] }`,
     `{ op: 'delete', year: 1941, date: '6月21日', title: '巴巴罗萨行动前夜', reason: '含糊条目，“前夜”不是事件，且与6月22日条目重复。', ev: [['lemo41', 'Ohne Kriegserklärung beginnen die deutschen Truppen auf einer Linie zwischen der Ostsee und den Karpaten mit dem Einmarsch in die Sowjetunion.']] }`],
    [`desc: '纳粹德国实施“巴巴罗萨”计划，出动约300万兵力分三路进攻苏联，苏德战争爆发。苏联随即成立国防委员会，卫国战争开始。' },
    ev: [['lemo41', 'Die Offensive der Wehrmacht gegen Moskau beginnt.']],`,
     `desc: '纳粹德国实施“巴巴罗萨”计划，出动约300万兵力分三路进攻苏联，苏德战争爆发。苏联随即成立国防委员会，卫国战争开始，第二次世界大战规模空前扩大。' },
    ev: [['lemo41', 'Ohne Kriegserklärung beginnen die deutschen Truppen auf einer Linie zwischen der Ostsee und den Karpaten mit dem Einmarsch in die Sowjetunion.']],`],
    [`{ op: 'delete', year: 1941, date: '6月23日', title: '苏联全民抗战', reason: '含糊条目，无具体事件。', ev: [['lemo41', 'Die Offensive der Wehrmacht gegen Moskau beginnt.']] }`,
     `{ op: 'delete', year: 1941, date: '6月23日', title: '苏联全民抗战', reason: '含糊条目，无具体事件。', ev: [['lemo41', 'Ohne Kriegserklärung beginnen die deutschen Truppen auf einer Linie zwischen der Ostsee und den Karpaten mit dem Einmarsch in die Sowjetunion.']] }`],
    [`{ op: 'delete', year: 1941, date: '6月30日', title: '苏德战争全面展开', reason: '含糊条目，“全面展开”不是事件。', ev: [['lemo41', 'Die Offensive der Wehrmacht gegen Moskau beginnt.']] }`,
     `{ op: 'delete', year: 1941, date: '6月30日', title: '苏德战争全面展开', reason: '含糊条目，“全面展开”不是事件。', ev: [['lemo41', 'Ohne Kriegserklärung beginnen die deutschen Truppen auf einer Linie zwischen der Ostsee und den Karpaten mit dem Einmarsch in die Sowjetunion.']] }`],
    // —— 1941 12月 ——
    [`desc: '美国国会通过决议，正式对日本宣战，太平洋战争扩大为世界大战。12月11日德国与意大利对美国宣战，美国全面卷入两洋战争。'`,
     `desc: '美国国会通过决议，正式对日本宣战，太平洋战争扩大为世界大战。12月11日德国与意大利对美国宣战，美国从此全面卷入大西洋与太平洋两洋作战。'`],
    [`desc: '德国与意大利对美国宣战，美国国会同日通过对德意宣战决议，欧洲与太平洋两个战场连为一体，第二次世界大战成为全球战争。'`,
     `desc: '德国与意大利对美国宣战，美国国会同日通过对德意宣战决议，欧洲与太平洋两个战场连为一体，第二次世界大战由此成为名副其实的全球战争。'`],
    // —— 1943 德黑兰 ——
    [`desc: '德黑兰会议结束，三国发表《德黑兰宣言》，宣布就从东、西、南三面围歼德国达成协议，并讨论波兰边界与战后国际组织的构想。'`,
     `desc: '德黑兰会议结束，三国发表《德黑兰宣言》，宣布就从东、西、南三面围歼德国达成协议，并讨论波兰边界与战后国际组织的构想，为1944年开辟第二战场铺平道路。'`],
    // —— 1944 ——
    [`ev: [['lemo44', 'Die Wehrmacht besetzt Ungarn.']],`,
     `ev: [['lemo44', 'Einheiten der Wehrmacht und der Schutzstaffel (SS) besetzen Ungarn. Damit beginnt auch dort die Verfolgung und Deportation der Juden.']],`],
    [`ev: [['lemo44', 'Die ersten Transporte ungarischer Juden erreichen Auschwitz.']],`,
     `ev: [['lemo44', 'Im Vernichtungslager Auschwitz-Birkenau treffen die ersten aus Ungarn deportierten Juden ein.']],`],
    [`ev: [['lemo44', 'Die Alliierten landen in der Normandie.']],`,
     `ev: [['lemo44', 'Mit 6.000 Schiffen beginnt in der Normandie die Invasion der Alliierten in Westeuropa. Mit der Landung von 150.000 Soldaten werden mehrere Brückenköpfe gebildet.']],`],
    [`desc: '诺曼底登陆部队开始向内地推进，美军向瑟堡方向进攻，英军向卡昂展开。德军因失去制空权难以调动预备队，补给线遭持续空袭。' },
    ev: [['lemo44', 'Die Alliierten beginnen mit der Ausweitung ihres Brückenkopfes in der Normandie.']],`,
     `desc: '诺曼底登陆部队开始向内地推进，美军向瑟堡方向进攻，英军向卡昂展开。德军因失去制空权难以调动预备队，补给线遭持续空袭；至6月底盟军登陆兵力已达85万人。' },
    ev: [['lemo44', 'Die alliierten Truppen in der Normandie beginnen mit ihrem Vormarsch.'], ['lemo44', 'An den Brückenköpfen in der Normandie sind bereits 850.000 Soldaten und 148.000 Fahrzeuge der Alliierten gelandet.']],`],
    [`reason: '挪威全境解放为1945年5月8日德军投降；1944年6月10日无对应事件。', ev: [['lemo45', 'Die deutschen Streitkräfte in Norwegen kapitulieren.']] }`,
     `reason: '挪威全境解放为1945年5月德军投降之时；1944年6月10日无对应事件。', ev: [['lemo45', 'In Dänemark, den Niederlanden und Nordwestdeutschland kapituliert die deutsche Wehrmacht.']] }`],
    [`desc: '施陶芬贝格上校在“狼穴”大本营引爆炸弹，希特勒仅受轻伤，政变失败。施陶芬贝格等四名军官当晚被枪决，随后数百人遭处决。' },
    ev: [['lemo44', 'Attentat auf Adolf Hitler im Führerhauptquartier "Wolfsschanze" durch Oberst Claus Graf Schenk von Stauffenberg.']],`,
     `desc: '施陶芬贝格上校在“狼穴”大本营引爆炸弹，希特勒仅受轻伤，柏林政变失败。施陶芬贝格等四名军官当晚被枪决，随后数百人遭处决，此事件成为德国抵抗运动的高潮。' },
    ev: [['lemo44', 'Das Bombenattentat der Widerstandsgruppe um Oberst Claus Graf Schenk von Stauffenberg auf Hitler scheitert. Die im Besprechungszimmer der "Wolfsschanze" platzierte Bombe verletzt Hitler nur leicht.']],`],
    [`desc: '波兰地下军向德军投降，历时63天的华沙起义结束，约18万波兰人死亡，城市大部被毁。苏军此时已停止在维斯瓦河东岸的进攻。' },
    ev: [['lemo44', 'Bis zum Ende der Kämpfe am 2. Oktober 1944']],`,
     `desc: '波兰地下军向德军投降，历时63天的华沙起义结束，约18万波兰人死亡，城市大部被毁。苏军此时已停止在维斯瓦河东岸的进攻，直到1945年1月才进入华沙。' },
    ev: [['lemo44', 'Bis zum Ende der Kämpfe am 2. Oktober 1944'], ['lemo45', 'Die letzten deutschen Einheiten in Warschau kapitulieren vor polnischen Truppen.']],`],
    [`desc: '勒克莱尔将军的法军第2装甲师与盟军进入巴黎，德军守备司令肖尔蒂茨投降，巴黎解放。次日戴高乐率临时政府进入巴黎。'`,
     `desc: '勒克莱尔将军的法军第2装甲师与盟军进入巴黎，德军守备司令肖尔蒂茨投降，巴黎解放。次日戴高乐率临时政府进入巴黎，法国首都结束了长达四年的德国占领。'`],
  ],
  '_p1945.cjs': [
    [`['lemo45', 'Stalin, Churchill und Roosevelt treffen sich auf der Konferenz von Jalta']`,
     `['lemo45', 'treffen sich auf der Konferenz von Jalta']`, 4],
    [`desc: '美军第一集团军与苏军乌克兰第一方面军所属部队在易北河畔托尔高附近会师，东西两线战场连成一片，德国被分割为南北两部分。'`,
     `desc: '美军第一集团军与苏军乌克兰第一方面军所属部队在易北河畔托尔高附近会师，东西两线战场连成一片，纳粹德国的残余兵力被分割在南北两个互不相连的战场上。'`],
    [`desc: '苏军攻入柏林市中心，希特勒在总理府地下室开枪自杀，前一天与爱娃·布劳恩结婚。遗嘱指定邓尼茨继任总统，戈培尔于次日自杀。'`,
     `desc: '苏军攻入柏林市中心，希特勒在总理府地下室开枪自杀，前一天与爱娃·布劳恩结婚。遗嘱指定邓尼茨继任总统，戈培尔于次日自杀，5月2日柏林守军投降。'`],
    [`['hsgNuremberg', 'Japan surrendered on August 14, 1945']`,
     `['hsgNuremberg', 'Japan surrendered six days later, on August 14, 1945.']`],
  ],
  '_p1946_49.cjs': [
    [`ev: [['cpc', '4月15日，中共代表团提出《国内和平协定》（最后修正案），并宣布4月20日为最后签字时间。']],`,
     `ev: [['cpc', '中共代表团于15日提出《国内和平协定》（最后修正案），并宣布4月20日为最后签字时间。国民党政府拒绝接受。解放军遂发起渡江战役']],`],
    [`desc: '中共代表团提出《国内和平协定》（最后修正案），宣布4月20日为最后签字时间。国民党政府拒绝接受，解放军遂发起渡江战役。'`,
     `desc: '中共代表团提出《国内和平协定》（最后修正案），宣布4月20日为最后签字时间。国民党政府拒绝接受，解放军遂发起渡江战役，“划江而治”的图谋破产。'`],
    [`{ op: 'delete', year: 1949, date: '4月15日', title: '渡江战役准备就绪', reason: '含糊条目，“准备就绪”不是事件；4月15日已有和平协定条目。', ev: [['cpc', '4月15日，中共代表团提出《国内和平协定》（最后修正案）']] }`,
     `{ op: 'delete', year: 1949, date: '4月15日', title: '渡江战役准备就绪', reason: '含糊条目，“准备就绪”不是事件；4月15日已有和平协定条目。', ev: [['cpc', '中共代表团于15日提出《国内和平协定》（最后修正案）']] }`],
    [`{ op: 'delete', year: 1949, date: '4月19日', title: '国民党代总统李宗仁', reason: '含糊条目，无具体事件。', ev: [['cpc', '4月15日，中共代表团提出《国内和平协定》（最后修正案）']] }`,
     `{ op: 'delete', year: 1949, date: '4月19日', title: '国民党代总统李宗仁', reason: '含糊条目，无具体事件。', ev: [['cpc', '中共代表团于15日提出《国内和平协定》（最后修正案）']] }`],
    [`ev: [['cpc', '4月21日　毛泽东、朱德发布《向全国进军的命令》，……发起渡江战役。']],`,
     `ev: [['cpc', '4月21日　毛泽东、朱德发布《向全国进军的命令》。20日夜至21日，由刘伯承、陈毅、邓小平、粟裕、谭震林组成的总前敌委员会']],`],
    [`{ op: 'delete', year: 1949, date: '5月17日', title: '武汉三镇解放庆祝', reason: '含糊条目，“庆祝”不是事件，且与武汉解放条目重复。', ev: [['cpc', '5月解放武汉三镇。']] }`,
     `{ op: 'delete', year: 1949, date: '5月17日', title: '武汉三镇解放庆祝', reason: '含糊条目，“庆祝”不是事件，且与武汉解放条目重复。', ev: [['cpc', '第四野战军先遣兵团于5月横渡长江，解放武汉三镇。']] }`],
    [`{ op: 'delete', year: 1949, date: '5月26日', title: '青岛解放', reason: '青岛于1949年6月2日解放，6月2日已有条目，5月26日不成立。', ev: [['cpc', '5月27日解放上海。']] }`,
     `{ op: 'delete', year: 1949, date: '5月26日', title: '青岛解放', reason: '青岛于1949年6月2日解放，6月2日已有条目，5月26日不成立。', ev: [['cpc', '5月27日解放上海。']] }`],
    [`desc: '人民解放军解放青岛，山东全境至此解放。青岛是国民党军在山东据守的最后一个重要城市，其解放使华北与华东解放区连成一片。'`,
     `desc: '人民解放军解放青岛，山东全境至此解放。青岛是国民党军在山东据守的最后一个重要城市，其解放使华北与华东两大解放区的海上联系得以贯通。'`],
    [`title: '毛泽东发表《“友谊”还是侵略？》'`,
     `title: '毛泽东发表《‘友谊’还是侵略？》'`],
    [`{ op: 'delete', year: 1949, date: '7月3日', title: '毛泽东接见文艺界代表', reason: '含糊条目，无具体事件。', ev: [['cpc', '7月2日　中华全国文学艺术工作者代表大会在北平开幕。']] }`,
     `{ op: 'delete', year: 1949, date: '7月3日', title: '毛泽东接见文艺界代表', reason: '含糊条目，无具体事件。', ev: [['cpc', '6月30日　毛泽东发表《论人民民主专政》一文']] }`],
    [`ev: [['cpc', '6月30日　毛泽东发表《论人民民主专政》。']]`,
     `ev: [['cpc', '6月30日　毛泽东发表《论人民民主专政》一文']]`],
    [`desc: '中国人民解放军空军领导机构成立，在此前后海军、炮兵等军兵种领导机构相继成立。11月11日后被定为空军建军节。'`,
     `desc: '中国人民解放军空军领导机构成立，在此前后海军、炮兵等军兵种领导机构相继成立，人民解放军开始由单一陆军向诸军兵种合成军队转变。11月11日后被定为空军建军节。'`],
  ],
};

for (const [file, pairs] of Object.entries(edits)) {
  const p = path.join(dir, file);
  let s = fs.readFileSync(p, 'utf8');
  for (const [a, b] of pairs) {
    const n = s.split(a).length - 1;
    if (n !== 1) throw new Error(`${file}: 期望命中1次，实际 ${n} 次 :: ${a.slice(0, 60)}`);
    s = s.replace(a, b);
  }
  fs.writeFileSync(p, s, 'utf8');
  console.log('ok', file, pairs.length, 'edits');
}
