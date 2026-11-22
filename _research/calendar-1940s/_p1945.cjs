// 1945 年批次补丁源数据（含证据引用）
// ev: [源键, 原文引文(<=80字), 备注?]
module.exports = [
  // ---------- 一月 ----------
  {
    op: 'update', year: 1945, date: '1月17日', title: '苏军解放华沙',
    fields: { desc: '苏联红军白俄罗斯第一方面军与波兰人民军第一集团军攻入华沙，城内德军守备部队投降。自1939年9月被德军占领的波兰首都至此光复，维斯瓦河一线战局随之改观。' },
    ev: [['lemo45', 'Die letzten deutschen Einheiten in Warschau kapitulieren vor polnischen Truppen.']],
  },
  {
    op: 'update', year: 1945, date: '1月26日', title: '苏军进攻东普鲁士',
    fields: { date: '1月23日', title: '德军开始从东普鲁士海上撤离', desc: '苏军推进至东普鲁士，德国海军开始经波罗的海撤离当地平民与部队，约200万至300万人由海路撤往德国西部，是战争末期规模最大的海上撤退行动之一。' },
    ev: [['lemo45', 'Die Kriegsmarine beginnt die Evakuierung der deutschen Bevölkerung aus Ostpreußen auf dem Seeweg.']],
  },
  {
    op: 'update', year: 1945, date: '1月27日', title: '苏军解放奥斯维辛集中营',
    fields: { desc: '苏联红军进入奥斯维辛-比克瑙，解救出约7600名幸存囚徒。该营是纳粹最大的灭绝营，逾百万人在此遇害；1月27日后被定为国际大屠杀纪念日。' },
    ev: [['lemo45', 'Die Rote Armee befreit das Vernichtungslager Auschwitz, in dem noch 7.600 Häftlinge sind.']],
  },
  // ---------- 二月 ----------
  {
    op: 'update', year: 1945, date: '2月3日', title: '雅尔塔会议举行',
    fields: { date: '2月4日', title: '雅尔塔会议开幕', desc: '罗斯福、丘吉尔、斯大林在克里米亚雅尔塔举行首脑会议，会期自2月4日至11日，讨论德国占领与赔偿、波兰边界、联合国表决权及苏联对日作战条件等问题。' },
    ev: [['lemo45', 'Stalin, Churchill und Roosevelt treffen sich auf der Konferenz von Jalta'], ['hsgYalta', 'February 4–11, 1945']],
  },
  { op: 'delete', year: 1945, date: '2月4日', title: '雅尔塔会议进行中', reason: '与2月4日“雅尔塔会议开幕”条目重复，且“进行中”不是具体事件。', ev: [['lemo45', 'Stalin, Churchill und Roosevelt treffen sich auf der Konferenz von Jalta']] },
  {
    op: 'update', year: 1945, date: '2月8日', title: '雅尔塔会议闭幕',
    fields: { date: '2月11日', title: '雅尔塔会议闭幕并签署协定', desc: '会议于2月11日结束，三国签署《雅尔塔协定》，确定分区占领德国、联合国安理会否决权规则，并约定苏联在欧洲战事结束后两至三个月内对日作战。' },
    ev: [['lemo45', 'Stalin, Churchill und Roosevelt treffen sich auf der Konferenz von Jalta'], ['hsgYalta', 'February 4–11, 1945']],
  },
  { op: 'delete', year: 1945, date: '2月10日', title: '苏军进攻布达佩斯', reason: '布达佩斯围城自1944年12月开始，1945年2月10日德军守备队已经投降，“开始进攻”不成立。', ev: [['lemo45', 'Die deutsche Besatzung in Budapest kapituliert vor der Roten Armee.']] },
  { op: 'delete', year: 1945, date: '2月12日', title: '丘吉尔雅尔塔返程', reason: '非事件条目，无独立史实内容。', ev: [['lemo45', 'Stalin, Churchill und Roosevelt treffen sich auf der Konferenz von Jalta']] },
  { op: 'delete', year: 1945, date: '2月23日', title: '苏军进攻匈牙利', reason: '1945年2月23日西线是盟军发动莱茵河方向攻势，苏军在匈牙利的大规模攻势在3月，本条日期与事件不符。', ev: [['lemo45', 'Die britischen Einheiten beginnen an der Westfront eine Offensive']] },
  // ---------- 三月 ----------
  { op: 'delete', year: 1945, date: '3月20日', title: '苏军包围柏林', reason: '苏军合围柏林在1945年4月25日，3月20日并无对柏林的包围。', ev: [['lemo45', 'Die Rote Armee dringt in das Stadtgebiet von Berlin ein.']] },
  { op: 'delete', year: 1945, date: '3月28日', title: '美军占领莱特岛', reason: '莱特岛登陆在1944年10月，1945年3月28日无对应事件。', ev: [['lemo45', 'Die Rote Armee dringt in das Stadtgebiet von Berlin ein.']] },
  { op: 'delete', year: 1945, date: '3月29日', title: '苏军进攻国会大厦', reason: '苏军进攻国会大厦在1945年4月30日至5月1日，3月29日不成立。', ev: [['lemo45', 'Sowjetische Soldaten erobern die "Neue Reichskanzlei" und den im Garten gelegenen Führerbunker.']] },
  // ---------- 四月 ----------
  {
    op: 'update', year: 1945, date: '4月1日', title: '苏军猛攻柏林',
    fields: { date: '4月16日', title: '苏军发起柏林战役', desc: '苏军白俄罗斯第一方面军与乌克兰第一方面军自奥得河、尼斯河一线发起总攻，当日突破德军主要防御地带。柏林战役持续至5月2日，苏军伤亡逾30万人。' },
    ev: [['lemo45', 'Sowjetischen Einheiten gelingt der Durchbruch durch die deutsche Verteidigungslinie an der Oder.']],
  },
  { op: 'delete', year: 1945, date: '4月7日', title: '墨索里尼被捕', reason: '墨索里尼于4月28日被游击队处决（1945年4月28日条），本条“被捕”日期无据，且与4月28日处决条目重复。', ev: [['lemo45', 'Nach seiner Gefangennahme durch die Partisanen wird Mussolini in Giuliano di Mezzegra am Comer See erschossen.']] },
  {
    op: 'update', year: 1945, date: '4月8日', title: '意大利解放',
    fields: { date: '4月25日', title: '意大利北部解放', desc: '北意大利民族解放委员会发动总起义，米兰、都灵等城市相继被游击队控制，德军在意大利的抵抗瓦解。4月25日后来被定为意大利解放纪念日。' },
    ev: [['lemo45', 'In Mailand scheitern Benito Mussolinis Verhandlungen mit Partisanenführern über eine Machtübergabe.'], ['lemo45', 'Die Amerikaner erobern das oberitalienische Bologna.']],
  },
  { op: 'delete', year: 1945, date: '4月10日', title: '苏军攻克维也纳', reason: '维也纳于4月13日完成攻克，4月13日已有条目，本条日期有误且重复。', ev: [['lemo45', 'Die Rote Armee schließt die Eroberung von Wien ab.']] },
  {
    op: 'update', year: 1945, date: '4月11日', title: '布痕瓦尔德集中营解放',
    fields: { desc: '美军部队进入布痕瓦尔德集中营，解救大批囚徒。该营1937年建立，关押过约25万人，德国共产党主席台尔曼1944年在此遇害。' },
    ev: [['lemo45', 'Amerikanische Einheiten befreien das KZ Buchenwald.']],
  },
  {
    op: 'update', year: 1945, date: '4月13日', title: '苏军完全占领维也纳',
    fields: { desc: '苏军乌克兰第三方面军经巷战完成对维也纳的占领。维也纳攻势自4月2日开始，历时约两周；4月27日伦纳在维也纳成立奥地利临时政府。' },
    ev: [['lemo45', 'Die Rote Armee schließt die Eroberung von Wien ab.'], ['lemo45', 'Der Sozialdemokrat Karl Renner (1870-1950) bildet in Wien eine provisorische österreichische Regierung.']],
  },
  {
    op: 'update', year: 1945, date: '4月15日', title: '苏军进攻柏林中心',
    fields: { date: '4月22日', title: '苏军突入柏林市区', desc: '苏军近卫坦克集团军突入柏林城区，与德军展开逐街逐屋的巷战。此前4月16日苏军突破奥得河防线，4月25日完成对柏林城的合围。' },
    ev: [['lemo45', 'Die Rote Armee dringt in das Stadtgebiet von Berlin ein.']],
  },
  { op: 'delete', year: 1945, date: '4月16日', title: '苏军攻克柏林外围', reason: '与4月16日“苏军发起柏林战役”条目重复；苏军4月16日突破的是奥得河防线，“攻克外围”表述不确。', ev: [['lemo45', 'Sowjetischen Einheiten gelingt der Durchbruch durch die deutsche Verteidigungslinie an der Oder.']] },
  { op: 'delete', year: 1945, date: '4月20日', title: '希特勒生日', reason: '非事件条目；希特勒生日不构成历史事件，条目本身也承认“未举行公开庆祝”。', ev: [['lemo45', 'Deutsche Besatzungstruppen sprengen Nordseedeiche in den Niederlanden']] },
  {
    op: 'update', year: 1945, date: '4月25日', title: '美苏军队易北河会师',
    fields: { desc: '美军第一集团军与苏军乌克兰第一方面军所属部队在易北河畔托尔高附近会师，东西两线战场连成一片，德国被分割为南北两部分。' },
    ev: [['lemo45', 'Bei Torgau an der Elbe treffen sich erstmals sowjetische und amerikanische Einheiten in Deutschland.']],
  },
  {
    op: 'update', year: 1945, date: '4月26日', title: '意大利法西斯被处决',
    fields: { date: '4月28日', title: '墨索里尼被游击队处决', desc: '墨索里尼与情妇克拉拉·贝塔西等在科莫湖畔朱利亚诺-迪梅泽格拉被意大利游击队枪决，尸体随后运至米兰洛雷托广场示众，法西斯政权终结。' },
    ev: [['lemo45', 'Nach seiner Gefangennahme durch die Partisanen wird Mussolini in Giuliano di Mezzegra am Comer See erschossen.']],
  },
  {
    op: 'update', year: 1945, date: '4月30日', title: '希特勒自杀',
    fields: { desc: '苏军攻入柏林市中心，希特勒在总理府地下室开枪自杀，前一天与爱娃·布劳恩结婚。遗嘱指定邓尼茨继任总统，戈培尔于次日自杀。' },
    ev: [['lemo45', 'Hitler begeht in seinem Berliner Führerbunker Selbstmord.']],
  },
  // ---------- 五月 ----------
  {
    op: 'update', year: 1945, date: '5月3日', title: '德国投降后混乱',
    fields: { title: '英军占领汉堡', desc: '英军第二集团军进入已宣布为不设防城市的汉堡，德国西北部军事抵抗基本停止。同日，载有约7000名集中营囚徒的“卡普阿科纳”号等船只在吕贝克湾被英军轰炸机击沉，仅约200人获救。' },
    ev: [['lemo45', 'Britische Einheiten besetzen das zur "offenen Stadt" erklärte Hamburg.'], ['lemo45', 'Von den 7.000 Häftlingen können sich nur 200 retten.']],
  },
  {
    op: 'update', year: 1945, date: '5月7日', title: '德国签署投降文件',
    fields: { desc: '德军最高统帅部代表约德尔在法国兰斯盟军总部签署无条件投降书，投降于5月9日零时01分生效。苏方要求再在柏林举行一次投降仪式，故5月8日至9日夜间在柏林卡尔斯霍斯特重签。' },
    ev: [['lemo45', 'In Reims (Frankreich) unterzeichnen Generaloberst Alfred Jodl ... die bedingungslose Kapitulation aller deutschen Streitkräfte.']],
  },
  {
    op: 'update', year: 1945, date: '5月8日', title: '欧洲胜利日',
    fields: { desc: '纳粹德国无条件投降生效，欧洲战事结束。美英法等国以5月8日为欧洲胜利日，苏联因时差以5月9日为胜利日。盟国随后于6月5日发表柏林宣言，接管德国最高权力。' },
    ev: [['lemo45', 'Wiederholung des Kapitulationsaktes durch ... Wilhelm Keitel ... in Berlin-Karlshorst.'], ['hsgPotsdam', 'surrendered on May 8, 1945']],
  },
  {
    op: 'update', year: 1945, date: '5月9日', title: '苏联庆祝胜利',
    fields: { desc: '斯大林发表广播讲话，宣布卫国战争取得胜利，并公开表示不打算“分割或毁灭德国”，与他在雅尔塔的立场有所区别。莫斯科举行盛大庆祝，5月9日后成为俄罗斯胜利日。' },
    ev: [['lemo45', 'In seiner Siegesrede versichert Stalin, er beabsichtige nicht, "Deutschland zu zerstückeln oder zu vernichten".']],
  },
  { op: 'delete', year: 1945, date: '5月12日', title: '波茨坦会议筹备', reason: '含糊条目，“筹备”不是具体事件，也无日期依据。', ev: [['hsgPotsdam', 'from July 17 to August 2, 1945']] },
  { op: 'delete', year: 1945, date: '5月16日', title: '纽伦堡审判进行中', reason: '纽伦堡国际军事法庭1945年11月20日才开庭，5月16日并无审判。', ev: [['lemo45', 'Das Internationale Militärgericht beginnt in Berlin mit dem Prozess gegen 24 Hauptkriegsverbrecher (ab 20. November 1945 nach Nürnberg verlegt).']] },
  // ---------- 六月 ----------
  {
    op: 'update', year: 1945, date: '6月27日', title: '波茨坦会议开始',
    fields: { date: '7月17日', title: '波茨坦会议开幕', desc: '杜鲁门、斯大林、丘吉尔（7月28日起为艾德礼）在波茨坦举行首脑会议，会期至8月2日，讨论对德管制、赔偿、波兰西部边界与对日作战等问题。' },
    ev: [['hsgPotsdam', 'from July 17 to August 2, 1945'], ['lemo45', 'Attlee löst Churchill ... auf der Potsdamer Konferenz ab.']],
  },
  { op: 'delete', year: 1945, date: '6月29日', title: '波茨坦会议进行中', reason: '含糊条目，与会议起止日期条目重复。', ev: [['hsgPotsdam', 'from July 17 to August 2, 1945']] },
  // ---------- 七月 ----------
  { op: 'delete', year: 1945, date: '7月16日', title: '波茨坦会议进行', reason: '波茨坦会议7月17日开幕，7月16日并无会议；表述亦含糊。', ev: [['hsgPotsdam', 'from July 17 to August 2, 1945']] },
  { op: 'delete', year: 1945, date: '7月17日', title: '波茨坦宣言', reason: '《波茨坦公告》于1945年7月26日发表，非7月17日；确切日期未核到原文，暂删待补。', ev: [['hsgNuremberg', 'In July 1945, China, the United Kingdom, and the United States signed the Potsdam Declaration']] },
  { op: 'delete', year: 1945, date: '7月24日', title: '波茨坦会议结束', reason: '波茨坦会议于8月2日结束，8月2日已有条目。', ev: [['hsgPotsdam', 'from July 17 to August 2, 1945']] },
  // ---------- 八月 ----------
  {
    op: 'update', year: 1945, date: '8月2日', title: '波茨坦会议最后一天',
    fields: { title: '波茨坦会议闭幕', desc: '波茨坦会议结束，美英苏发表会议公报，确定对德非军事化、民主化、去纳粹化与赔偿原则，划定波兰西部边界至奥得-尼斯河线，并以中美英名义发布对日投降条款。' },
    ev: [['hsgPotsdam', 'from July 17 to August 2, 1945'], ['lemo45', 'Das sogenannte Potsdamer Abkommen regelt die künftige Politik der Alliierten für das Deutsche Reich.']],
  },
  {
    op: 'update', year: 1945, date: '8月6日', title: '广岛原子弹爆炸',
    fields: { desc: '美军B-29轰炸机“埃诺拉·盖伊”号在广岛投下铀弹“小男孩”，城市大部被毁，当年年底前死亡人数估计约14万。这是人类首次在战争中使用核武器。' },
    ev: [['lemo45', 'Abwurf US-amerikanischer Atombomben auf Hiroshima und Nagasaki in Japan.']],
  },
  { op: 'delete', year: 1945, date: '8月7日', title: '苏联对日宣战', reason: '苏联于8月8日（莫斯科时间）对日宣战、8月9日零时起进入战争状态；美国国务院年表记为与长崎原子弹同日，8月7日不成立。', ev: [['hsgNuremberg', 'it did not declare war on Japan until ... the same day that the United States dropped the second atomic bomb at Nagasaki']] },
  {
    op: 'update', year: 1945, date: '8月8日', title: '苏联进攻关东军',
    fields: { date: '8月9日', title: '苏联对日宣战并出兵中国东北', desc: '苏联对日进入战争状态，后贝加尔方面军、远东第一、第二方面军及太平洋舰队越过边境，向日本关东军发起进攻。美国国务院年表将宣战记为长崎原子弹同日。' },
    ev: [['hsgNuremberg', 'it did not declare war on Japan until ... the same day that the United States dropped the second atomic bomb at Nagasaki']],
  },
  {
    op: 'update', year: 1945, date: '8月9日', title: '长崎原子弹爆炸',
    fields: { desc: '美军B-29轰炸机“博克之车”号在长崎投下钚弹“胖子”，城市约四成建筑被毁，当年年底前死亡人数估计约7万。日本最高战争指导会议同日讨论投降。' },
    ev: [['lemo45', 'Abwurf US-amerikanischer Atombomben auf Hiroshima und Nagasaki in Japan.']],
  },
  {
    op: 'update', year: 1945, date: '8月9日', title: '毛泽东发表《对日寇的最后一战》声明',
    fields: { desc: '毛泽东就苏联对日宣战发表声明，号召中国人民的一切抗日力量举行全国规模的反攻。随后朱德连发七道全面反攻命令，中国抗日战争进入全面反攻阶段。' },
    ev: [['cpc', '8月9日　毛泽东发表《对日寇的最后一战》的声明。随后，朱德发布七道全面反攻命令。']],
  },
  { op: 'delete', year: 1945, date: '8月11日', title: '苏军进军中国东北', reason: '与8月9日“苏联对日宣战并出兵中国东北”条目重复。', ev: [['hsgNuremberg', 'it did not declare war on Japan until ... the same day that the United States dropped the second atomic bomb at Nagasaki']] },
  { op: 'delete', year: 1945, date: '8月13日', title: '朝鲜半岛光复', reason: '朝鲜半岛光复以1945年8月15日日本投降为标志，8月13日无对应事件。', ev: [['cpc', '8月15日　日本天皇裕仁以广播形式发布《终战诏书》。日本无条件投降。']] },
  { op: 'delete', year: 1945, date: '8月13日', title: '八路军解放张家口', reason: '张家口于1945年8月23日被八路军解放，8月13日不成立；确切日期未核到原文，暂删待补。', ev: [['cpc', '8月15日　日本天皇裕仁以广播形式发布《终战诏书》。日本无条件投降。']] },
  {
    op: 'update', year: 1945, date: '8月14日', title: '日本正式投降',
    fields: { title: '日本政府照会盟国接受《波茨坦公告》', desc: '日本政府通过瑞士、瑞典照会中美英苏四国，表示接受《波茨坦公告》，以不损害天皇统治权为前提。美国国务院年表将8月14日记为日本投降日，正式签署在9月2日。' },
    ev: [['hsgNuremberg', 'Japan surrendered on August 14, 1945']],
  },
  {
    op: 'update', year: 1945, date: '8月15日', title: '日本宣布投降',
    fields: { desc: '日本天皇裕仁以广播《终战诏书》形式宣布接受《波茨坦公告》，中国等地民众庆祝抗战胜利。日军投降签字仪式于9月2日在东京湾密苏里号战列舰上举行。' },
    ev: [['cpc', '8月15日　日本天皇裕仁以广播形式发布《终战诏书》。日本无条件投降。']],
  },
  { op: 'delete', year: 1945, date: '8月16日', title: '东南亚各国独立', reason: '含糊且与史实不符：东南亚各国独立时间各异（印尼8月17日、越南9月2日等），8月16日无对应事件。', ev: [['cpc', '8月15日　日本天皇裕仁以广播形式发布《终战诏书》。日本无条件投降。']] },
  { op: 'delete', year: 1945, date: '8月19日', title: '胡志明宣布独立', reason: '胡志明于1945年9月2日在河内巴亭广场宣读《独立宣言》，8月19日是河内起义，“宣布独立”日期错误。', ev: [['cpc', '8月15日　日本天皇裕仁以广播形式发布《终战诏书》。日本无条件投降。']] },
  // ---------- 九月 ----------
  {
    op: 'update', year: 1945, date: '9月2日', title: '日本正式签署投降书',
    fields: { desc: '日本外相重光葵、参谋总长梅津美治郎在东京湾美国战列舰密苏里号上签署投降书，中、美、英、苏等九国代表签字，第二次世界大战结束。' },
    ev: [['cpc', '9月2日　日本代表在投降书上签字。侵华日军128万人向中国投降。']],
  },
  {
    op: 'update', year: 1945, date: '9月3日', title: '抗日战争胜利纪念日',
    fields: { desc: '中国人民抗日战争胜利纪念日。侵华日军128万人向中国投降；被日本占领50年之久的台湾及澎湖列岛于10月25日重归中国主权管辖。' },
    ev: [['cpc', '9月3日成为中国人民抗日战争胜利纪念日。10月25日，中国政府在台湾举行受降仪式。']],
  },
  { op: 'delete', year: 1945, date: '9月4日', title: '日本开始移交权力', reason: '含糊条目，“移交权力”无具体事件与日期依据。', ev: [['cpc', '9月2日　日本代表在投降书上签字。']] },
  { op: 'delete', year: 1945, date: '9月9日', title: '朝鲜半岛分裂', reason: '含糊且不确：朝鲜半岛以北纬38度线划分受降区在1945年8月即已确定，9月9日无对应事件。', ev: [['cpc', '9月2日　日本代表在投降书上签字。']] },
  { op: 'delete', year: 1945, date: '9月15日', title: '越南抗法战争开始', reason: '越南抗法战争以1945年9月23日法军占领西贡为起点、1946年12月全面爆发，9月15日无据。', ev: [['cpc', '9月2日　日本代表在投降书上签字。']] },
  { op: 'delete', year: 1945, date: '9月16日', title: '胡志明发出号召', reason: '含糊条目，无具体文献与日期。', ev: [['cpc', '9月2日　日本代表在投降书上签字。']] },
  { op: 'delete', year: 1945, date: '9月20日', title: '东南亚民族解放', reason: '含糊条目，无具体事件。', ev: [['cpc', '9月2日　日本代表在投降书上签字。']] },
  { op: 'delete', year: 1945, date: '9月23日', title: '盟军占领日本', reason: '含糊条目：盟军8月28日起进驻日本本土，9月2日举行投降签字，9月23日无对应事件。', ev: [['cpc', '9月2日　日本代表在投降书上签字。']] },
  { op: 'delete', year: 1945, date: '9月30日', title: '东南亚民族独立运动', reason: '含糊条目，无具体事件。', ev: [['cpc', '9月2日　日本代表在投降书上签字。']] },
  // ---------- 十月 ----------
  { op: 'delete', year: 1945, date: '10月6日', title: '朝鲜半岛局势', reason: '含糊条目，无具体事件。', ev: [['cpc', '9月2日　日本代表在投降书上签字。']] },
  { op: 'delete', year: 1945, date: '10月12日', title: '美国占领日本', reason: '含糊条目，与盟军占领日本条目重复。', ev: [['cpc', '9月2日　日本代表在投降书上签字。']] },
  { op: 'delete', year: 1945, date: '10月17日', title: '越南抗法战争继续', reason: '含糊条目，“继续”不是事件。', ev: [['cpc', '9月2日　日本代表在投降书上签字。']] },
  {
    op: 'update', year: 1945, date: '10月18日', title: '东京审判开始',
    fields: { title: '纽伦堡国际军事法庭在柏林首次开庭', desc: '国际军事法庭在柏林开庭，对24名纳粹主要战犯宣读起诉书，11月20日起移至纽伦堡继续审理。东京的远东国际军事法庭则于1946年5月3日开庭。' },
    ev: [['lemo45', 'Das Internationale Militärgericht beginnt in Berlin mit dem Prozess gegen 24 Hauptkriegsverbrecher (ab 20. November 1945 nach Nürnberg verlegt).'], ['imtfe', 'On the 3rd and 4th of May the Indictment was read in open court']],
  },
  { op: 'delete', year: 1945, date: '10月20日', title: '阿根廷庇隆政府', reason: '含糊且日期不确：庇隆1946年6月4日就任阿根廷总统，1945年10月20日无对应事件。', ev: [['lemo45', 'Das Internationale Militärgericht beginnt in Berlin']] },
  { op: 'delete', year: 1945, date: '10月21日', title: '法国通过宪法', reason: '1945年10月21日法国举行制宪议会选举与公投，决定是否另订宪法；第四共和国宪法1946年10月才通过，本条表述与日期均不确。', ev: [['lemo45', 'Das Internationale Militärgericht beginnt in Berlin']] },
  { op: 'delete', year: 1945, date: '10月22日', title: '越南临时政府', reason: '含糊条目，无具体事件。', ev: [['cpc', '9月2日　日本代表在投降书上签字。']] },
  {
    op: 'update', year: 1945, date: '10月24日', title: '联合国成立',
    fields: { desc: '《联合国宪章》生效，联合国正式成立，总部设于纽约。中国为创始会员国与安理会常任理事国；《宪章》于6月26日在旧金山由50国代表签署。' },
    ev: [['hsgUn', 'Nations came into existence on October 24, 1945, after 29 nations had ratified']],
  },
  {
    op: 'update', year: 1945, date: '10月25日', title: '台湾光复',
    fields: { desc: '中国政府在台北举行受降仪式，日本第十方面军投降，被日本占领50年之久的台湾及澎湖列岛重归中国主权管辖，台湾光复节由此而来。' },
    ev: [['cpc', '10月25日，中国政府在台湾举行受降仪式。被日本占领50年之久的台湾以及澎湖列岛，重归中国主权管辖之下。']],
  },
  { op: 'delete', year: 1945, date: '10月29日', title: '东京审判进行', reason: '远东国际军事法庭1946年5月3日才开庭，1945年10月29日并无审判。', ev: [['imtfe', 'On the 3rd and 4th of May the Indictment was read in open court']] },
  // ---------- 十一月 ----------
  { op: 'delete', year: 1945, date: '11月16日', title: '日本战俘处理', reason: '含糊条目，无具体事件。', ev: [['cpc', '9月2日　日本代表在投降书上签字。']] },
  { op: 'delete', year: 1945, date: '11月20日', title: '纽伦堡审判', reason: '与同日“纽伦堡国际军事法庭开庭”条目重复。', ev: [['lemo45', 'Beginn der Nürnberger Prozesse gegen 24 Hauptkriegsverbrecher.']] },
  { op: 'delete', year: 1945, date: '11月26日', title: '越南抗法战争', reason: '含糊条目，“开始全面抗法战争”与9月条目重复且无据。', ev: [['cpc', '9月2日　日本代表在投降书上签字。']] },
  { op: 'delete', year: 1945, date: '11月27日', title: '法越冲突', reason: '含糊条目，无具体事件。', ev: [['cpc', '9月2日　日本代表在投降书上签字。']] },
  // ---------- 十二月 ----------
  { op: 'delete', year: 1945, date: '12月29日', title: '战后重建开始', reason: '含糊条目，“战后重建开始”不是具体事件。', ev: [['lemo45', 'Mit der Kapitulation der Wehrmachtstruppen enden die Kämpfe in Berlin.']] },
  // ---------- 新增 ----------
  {
    op: 'add',
    entry: { date: '4月23日', year: 1945, title: '中共七大在延安开幕', category: 'political', nature: 'positive', desc: '中国共产党第七次全国代表大会在延安开幕，出席正式代表547人、候补代表208人，代表全国121万党员。大会确立毛泽东思想为全党指导思想并写入党章，6月11日闭幕。' },
    ev: [['cpc', '4月23日－6月11日　中国共产党第七次全国代表大会在延安举行。出席大会的正式代表547人，候补代表208人']],
  },
  {
    op: 'add',
    entry: { date: '4月25日', year: 1945, title: '中国代表团出席联合国制宪会议', category: 'political', nature: 'positive', desc: '包括董必武在内的中国代表团出席在美国旧金山召开的联合国制宪会议，6月26日签署《联合国宪章》。中国成为联合国创始会员国和安理会五个常任理事国之一。' },
    ev: [['cpc', '4月25日－6月26日　包括中共代表董必武在内的中国代表团出席在美国旧金山召开的联合国制宪会议']],
  },
  {
    op: 'add',
    entry: { date: '8月28日', year: 1945, title: '毛泽东赴重庆谈判', category: 'political', nature: 'positive', desc: '毛泽东、周恩来、王若飞赴重庆与国民党代表进行和平谈判。10月10日双方签署《政府与中共代表会谈纪要》（双十协定），军队与解放区问题未达成一致。' },
    ev: [['cpc', '8月28日　毛泽东、周恩来、王若飞赴重庆与国民党代表进行和平谈判（重庆谈判）。10月10日，国共双方签署']],
  },
];
