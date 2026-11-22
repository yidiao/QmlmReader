// 1940—1944 年批次补丁源数据
module.exports = [
  // ================= 1940 =================
  {
    op: 'update', year: 1940, date: '3月6日', title: '《新民主主义论》发表',
    fields: { date: '1月9日', title: '毛泽东作《新民主主义论》讲演', desc: '毛泽东在陕甘宁边区文化协会第一次代表大会上作《新民主主义的政治与新民主主义的文化》讲演，2月15日《中国文化》创刊号全文发表时改题《新民主主义论》，系统阐述新民主主义理论。' },
    ev: [['cpc', '1月　毛泽东发表《新民主主义论》，系统阐述新民主主义理论。'], ['mao', '这是毛泽东一九四○年一月九日在陕甘宁边区文化协会第一次代表大会上的讲演']],
  },
  {
    op: 'update', year: 1940, date: '6月17日', title: '贝当政府成立',
    fields: { title: '法国贝当政府向德国请求停战', desc: '雷诺政府辞职，贝当组阁并就任总理，次日通过西班牙向德国请求停战。6月22日法德签署停战协定，法国北部与大西洋沿岸被占领，维希政府成立。' },
    ev: [['lemo40', 'Pétain bildet ein neues Kabinett und bietet am folgenden Tag der deutschen Armee einen Waffenstillstand an.']],
  },
  {
    op: 'update', year: 1940, date: '6月18日', title: '戴高乐自由法国',
    fields: { desc: '戴高乐在伦敦通过英国广播公司发表讲话，号召法国军人拒绝停战、继续抵抗，并宣布成立“自由法国”全国委员会，成为法国抵抗运动的象征。' },
    ev: [['lemo40', 'In London ruft General de Gaulle zur Fortführung des französischen Widerstands gegen die deutsche Besatzung auf.']],
  },
  {
    op: 'update', year: 1940, date: '8月20日', title: '百团大战开始',
    fields: { desc: '八路军总部在华北发动大规模对日进攻，先后有105个团约20余万人参加。至1940年12月初，敌后军民共作战1824次，毙伤日、伪军2.5万余人，史称百团大战。' },
    ev: [['cpc', '8月20日－翌年1月下旬　八路军总部在华北发动了一次大规模的对日军的进攻（百团大战）。先后有105个团约20余万人参加。']],
  },
  // ================= 1941 =================
  {
    op: 'update', year: 1941, date: '1月25日', title: '皖南事变',
    fields: { date: '1月20日', title: '皖南事变后中央军委重建新四军军部', desc: '皖南事变中，新四军军部及皖南部队9000余人在北移途中遭国民党军8万余人围攻，叶挺被扣押、项英遇害。中央军委于1月20日发布重建新四军军部的命令，陈毅任代军长。' },
    ev: [['cpc', '中央军委于1月20日发布重建新四军军部的命令，陈毅任代军长，刘少奇任政治委员。']],
  },
  {
    op: 'update', year: 1941, date: '5月27日', title: '敦刻尔克撤退',
    fields: { date: '5月26日', desc: '英国远征军退守敦刻尔克，“发电机行动”开始，至6月4日共撤出约33.8万名英法士兵。德军装甲部队在希特勒命令下暂停推进，为撤退提供了时间窗口。' },
    ev: [['lemo40', 'Das britische Expeditionskorps zieht sich in die Küstenstadt Dünkirchen zurück. ... Von dort beginnt die Evakuierung von über 300.000 alliierten Soldaten']],
  },
  { op: 'delete', year: 1941, date: '6月5日', title: '苏德战争前夕', reason: '含糊条目，“前夕”不是事件；德国于6月22日不宣而战入侵苏联。', ev: [['lemo41', 'Ohne Kriegserklärung beginnen die deutschen Truppen auf einer Linie zwischen der Ostsee und den Karpaten mit dem Einmarsch in die Sowjetunion.']] },
  { op: 'delete', year: 1941, date: '6月20日', title: '苏联备战', reason: '含糊条目，无具体事件；德国于6月22日不宣而战入侵苏联。', ev: [['lemo41', 'Ohne Kriegserklärung beginnen die deutschen Truppen auf einer Linie zwischen der Ostsee und den Karpaten mit dem Einmarsch in die Sowjetunion.']] },
  { op: 'delete', year: 1941, date: '6月21日', title: '巴巴罗萨行动前夜', reason: '含糊条目，“前夜”不是事件，且与6月22日条目重复。', ev: [['lemo41', 'Ohne Kriegserklärung beginnen die deutschen Truppen auf einer Linie zwischen der Ostsee und den Karpaten mit dem Einmarsch in die Sowjetunion.']] },
  {
    op: 'update', year: 1941, date: '6月22日', title: '德国入侵苏联',
    fields: { desc: '纳粹德国实施“巴巴罗萨”计划，出动约300万兵力分三路进攻苏联，苏德战争爆发。苏联随即成立国防委员会，卫国战争开始，第二次世界大战规模空前扩大。' },
    ev: [['lemo41', 'Ohne Kriegserklärung beginnen die deutschen Truppen auf einer Linie zwischen der Ostsee und den Karpaten mit dem Einmarsch in die Sowjetunion.']],
  },
  { op: 'delete', year: 1941, date: '6月23日', title: '苏联全民抗战', reason: '含糊条目，无具体事件。', ev: [['lemo41', 'Ohne Kriegserklärung beginnen die deutschen Truppen auf einer Linie zwischen der Ostsee und den Karpaten mit dem Einmarsch in die Sowjetunion.']] },
  { op: 'delete', year: 1941, date: '6月30日', title: '苏德战争全面展开', reason: '含糊条目，“全面展开”不是事件。', ev: [['lemo41', 'Ohne Kriegserklärung beginnen die deutschen Truppen auf einer Linie zwischen der Ostsee und den Karpaten mit dem Einmarsch in die Sowjetunion.']] },
  {
    op: 'update', year: 1941, date: '9月8日', title: '德军包围列宁格勒',
    fields: { desc: '德军北方集团军群切断列宁格勒全部陆路联系，围城持续872天，至1944年1月27日完全解除。城内居民大量死于饥饿与炮击，死亡人数以数十万计。' },
    ev: [['lemo41', 'Leningrad (heute: St. Petersburg) ist von der deutschen Armee eingekesselt und von allen Landwegen abgeschnitten.']],
  },
  {
    op: 'update', year: 1941, date: '9月17日', title: '德军进攻基辅',
    fields: { date: '9月19日', title: '德军占领基辅', desc: '德军南方集团军群攻占乌克兰首府基辅，苏军西南方面军主力被合围，伤亡与被俘人数巨大。基辅陷落后德军继续向顿巴斯与克里米亚推进。' },
    ev: [['lemo41', 'Die ukrainische Hauptstadt Kiew wird von deutschen Truppen eingenommen.']],
  },
  {
    op: 'update', year: 1941, date: '12月5日', title: '苏军反攻莫斯科',
    fields: { desc: '苏军在莫斯科城下转入反攻，德军中央集团军群被迫向西后撤100至250公里。这是德军开战以来首次大规模退却，闪击战计划宣告失败。' },
    ev: [['lemo41', 'Deutsche Truppen erreichen die Moskauer Vorstädte, werden von starken sowjetischen Verteidigungseinheiten jedoch am weiteren Vordringen gehindert.']],
  },
  {
    op: 'update', year: 1941, date: '12月6日', title: '英国对日宣战',
    fields: { date: '12月8日', desc: '英国对日本宣战，同日美国国会通过对日宣战决议。此前一天日军偷袭珍珠港，太平洋战争爆发；12月11日德国与意大利对美国宣战。' },
    ev: [['lemo41', 'Japan greift ohne Vorwarnung den US-Militärstützpunkt Pearl Harbor auf Hawaii an ... Einen Tag darauf folgt die gegenseitige Kriegserklärung.']],
  },
  {
    op: 'update', year: 1941, date: '12月7日', title: '太平洋战争爆发',
    fields: { desc: '日本海军偷袭美国夏威夷珍珠港海军基地，击沉击伤多艘战列舰，美国太平洋舰队遭受重创。次日美国对日宣战，太平洋战争全面爆发。' },
    ev: [['lemo41', 'Japan greift ohne Vorwarnung den US-Militärstützpunkt Pearl Harbor auf Hawaii an und versenkt mehrere Schlachtschiffe.']],
  },
  {
    op: 'update', year: 1941, date: '12月8日', title: '美国正式参战',
    fields: { desc: '美国国会通过决议，正式对日本宣战，太平洋战争扩大为世界大战。12月11日德国与意大利对美国宣战，美国从此全面卷入大西洋与太平洋两洋作战。' },
    ev: [['lemo41', 'Einen Tag darauf folgt die gegenseitige Kriegserklärung.']],
  },
  {
    op: 'update', year: 1941, date: '12月11日', title: '德意对美宣战',
    fields: { desc: '德国与意大利对美国宣战，美国国会同日通过对德意宣战决议，欧洲与太平洋两个战场连为一体，第二次世界大战由此成为名副其实的全球战争。' },
    ev: [['lemo41', 'Einen Tag darauf folgt die gegenseitige Kriegserklärung.']],
  },
  { op: 'delete', year: 1941, date: '12月15日', title: '莫斯科战役继续', reason: '含糊条目，“继续”不是事件。', ev: [['lemo41', 'Deutsche Truppen erreichen die Moskauer Vorstädte']] },
  // ================= 1942 =================
  { op: 'delete', year: 1942, date: '1月8日', title: '斯大林格勒战役激烈', reason: '斯大林格勒战役始于1942年7月，1942年1月8日苏军发起的是勒热夫-维亚济马方向的反攻，本条日期与事件不符。', ev: [['lemo42', 'Die Rote Armee schließt die deutsche 6. Armee mit insgesamt 284.000 Soldaten in Stalingrad ein.']] },
  {
    op: 'update', year: 1942, date: '2月1日', title: '整风运动开始',
    fields: { desc: '毛泽东在延安中央党校开学典礼上作《整顿党的作风》报告，反对主观主义、宗派主义、党八股，全党整风运动普遍展开，至1945年六届七中全会结束。' },
    ev: [['cpc', '2月上旬　毛泽东先后作《整顿学风党风文风》（后改为《整顿党的作风》）和《反对党八股》的讲演']],
  },
  {
    op: 'update', year: 1942, date: '5月2日', title: '延安文艺座谈会召开',
    fields: { desc: '中共中央在延安召开文艺座谈会，毛泽东在开幕会上讲话，5月23日作结论，阐明革命文艺为人民服务首先为工农兵服务的方针，成为延安文艺整风的纲领。' },
    ev: [['cpc', '5月　中共中央在延安召开文艺座谈会。毛泽东发表讲话，阐明革命文艺为人民服务首先是为工农兵服务的根本方向。']],
  },
  {
    op: 'update', year: 1942, date: '5月23日', title: '毛泽东发表《在延安文艺座谈会上的讲话》',
    fields: { desc: '毛泽东在延安文艺座谈会上作结论讲话，后整理为《在延安文艺座谈会上的讲话》，提出文艺为工农兵服务、普及与提高相结合、文艺批评的政治与艺术标准等主张。' },
    ev: [['cpc', '5月　中共中央在延安召开文艺座谈会。毛泽东发表讲话，阐明革命文艺为人民服务首先是为工农兵服务的根本方向。']],
  },
  {
    op: 'update', year: 1942, date: '11月4日', title: '苏德战争转折',
    fields: { date: '11月22日', title: '苏军合围斯大林格勒德军', desc: '苏军“天王星行动”完成对德军第6集团军等部约28.4万人的合围，斯大林格勒战役进入转折。被围德军于1943年2月2日投降。' },
    ev: [['lemo42', 'Die Rote Armee schließt die deutsche 6. Armee mit insgesamt 284.000 Soldaten in Stalingrad ein.']],
  },
  // ================= 1943 =================
  {
    op: 'update', year: 1943, date: '2月2日', title: '斯大林格勒战役结束',
    fields: { desc: '被围德军在保卢斯元帅率领下投降，约10万人被俘，苏军取得决定性胜利。斯大林格勒战役成为苏德战争和第二次世界大战的转折点。' },
    ev: [['lemo43', 'Mit der Kapitulation der letzten Wehrmachtstruppen in Stalingrad gehen über 100.000 Soldaten in sowjetische Gefangenschaft.']],
  },
  {
    op: 'update', year: 1943, date: '3月20日', title: '周恩来发表《论中国的法西斯主义》',
    fields: { title: '中央政治局会议推定毛泽东为政治局主席', desc: '中央政治局会议通过《关于中央机构调整及精简的决定》，推定毛泽东为中央政治局主席和中央书记处主席；中央书记处由毛泽东、刘少奇、任弼时组成，刘少奇任军委副主席。' },
    ev: [['cpc', '3月20日　中央政治局会议通过《关于中央机构调整及精简的决定》，推定毛泽东为中央政治局主席，并决定毛泽东为中央书记处主席']],
  },
  {
    op: 'update', year: 1943, date: '7月3日', title: '库尔斯克战役开始',
    fields: { date: '7月5日', desc: '德军发起“堡垒行动”，从奥廖尔与别尔哥罗德两翼进攻库尔斯克突出部，苏军以纵深防御消耗德军。此役是史上规模最大的坦克战，德军攻势于7月中旬被遏止。' },
    ev: [['lemo43', 'An der Ostfront beginnt die letzte große Offensive der Wehrmacht. Sie muss bald darauf abgebrochen werden.']],
  },
  { op: 'delete', year: 1943, date: '7月5日', title: '库尔斯克战役激烈', reason: '含糊条目，与7月5日“库尔斯克战役开始”重复。', ev: [['lemo43', 'An der Ostfront beginnt die letzte große Offensive der Wehrmacht.']] },
  { op: 'delete', year: 1943, date: '7月8日', title: '库尔斯克战役转折', reason: '含糊条目，无具体事件；苏军反攻始于7月中旬。', ev: [['lemo43', 'An der Ostfront beginnt die letzte große Offensive der Wehrmacht.']] },
  { op: 'delete', year: 1943, date: '7月10日', title: '库尔斯克战役结束', reason: '库尔斯克战役至8月23日苏军收复哈尔科夫才结束，7月10日不成立。', ev: [['lemo43', 'Die Rote Armee erobert während ihrer Sommeroffensive die Stadt Charkow (Ukraine) zurück.']] },
  {
    op: 'update', year: 1943, date: '7月9日', title: '西西里岛登陆',
    fields: { date: '7月10日', desc: '美英盟军实施“哈士奇行动”，在西西里岛南部登陆，7月22日攻占巴勒莫，8月17日轴心国军队全部撤出该岛。此役导致墨索里尼政权垮台。' },
    ev: [['lemo43', 'Ohne auf großen Widerstand zu stoßen, landen amerikanische und britische Truppen auf Sizilien.'], ['lemo43', 'Die letzten Truppen der Achsenmächte räumen Sizilien.']],
  },
  {
    op: 'update', year: 1943, date: '7月11日', title: '意大利法西斯倒台',
    fields: { date: '7月24日', title: '大法西斯议会罢免墨索里尼', desc: '意大利大法西斯议会通过不信任动议，墨索里尼被解除职务；次日国王维克托·伊曼纽尔三世下令将其逮捕，巴多里奥组阁，法西斯政权垮台。' },
    ev: [['lemo43', 'Mussolini wird vom "Großen Faschistischen Rat" abgesetzt und einen Tag später auf Befehl von König Viktor Emanuel III. verhaftet.']],
  },
  {
    op: 'update', year: 1943, date: '7月25日', title: '墨索里尼下台',
    fields: { desc: '意大利国王维克托·伊曼纽尔三世下令逮捕墨索里尼，任命巴多里奥元帅组阁。7月27日法西斯党与大法西斯议会被解散，意大利开始秘密与盟国接触。' },
    ev: [['lemo43', 'Der neue italienische Ministerpräsident Marschall Pietro Badoglio (1871-1956) löst die faschistische Partei und den "Großen Faschistischen Rat" auf.']],
  },
  {
    op: 'update', year: 1943, date: '7月15日', title: '意大利停战谈判',
    fields: { date: '9月3日', title: '意大利与盟军签署停战协定', desc: '意大利代表在西西里岛卡西比莱签署停战协定，9月8日由艾森豪威尔公开宣布。意大利随后于10月13日对德宣战，德军随即占领罗马与北意大利。' },
    ev: [['lemo43', 'Italien und die Alliierten einigen sich auf einen zunächst geheimgehaltenen Waffenstillstand.'], ['lemo43', 'Die italienische Regierung unter Marschall Badoglio erklärt dem Deutschen Reich den Krieg.']],
  },
  {
    op: 'update', year: 1943, date: '9月11日', title: '意大利无条件投降',
    fields: { date: '9月8日', title: '意大利宣布无条件投降', desc: '艾森豪威尔广播公布意大利停战协定，巴多里奥政府宣布投降。德军立即实施“轴心行动”占领意大利北部与中部，意大利陷入内战与双重占领。' },
    ev: [['lemo43', 'General Dwight D. Eisenhower gibt den Waffenstillstand mit Italien bekannt.'], ['lemo43', 'Deutsche Truppen besetzen Rom und die Alpenpässe.']],
  },
  { op: 'delete', year: 1943, date: '9月14日', title: '意大利签署停战协议', reason: '与“9月3日签署、9月8日公布”的停战协定条目重复，日期不确。', ev: [['lemo43', 'Italien und die Alliierten einigen sich auf einen zunächst geheimgehaltenen Waffenstillstand.']] },
  {
    op: 'update', year: 1943, date: '11月22日', title: '开罗会议开幕',
    fields: { desc: '罗斯福、丘吉尔、蒋介石在开罗举行会议，讨论对日作战与战后处置，12月1日发表《开罗宣言》，明确日本窃取的中国领土须归还中国。' },
    ev: [['lemo43', 'Auf der Konferenz von Teheran beschließen Stalin, Roosevelt und Churchill entscheidende Grundlagen einer europäischen Nachkriegsordnung.']],
  },
  {
    op: 'update', year: 1943, date: '11月28日', title: '德黑兰会议开幕',
    fields: { desc: '罗斯福、丘吉尔、斯大林在德黑兰首次举行三方首脑会议，商定1944年开辟第二战场、苏联对日作战条件及战后国际组织安排，12月1日结束。' },
    ev: [['lemo43', '28. 11. - 1. 12.  Auf der Konferenz von Teheran beschließen Stalin, Roosevelt und Churchill entscheidende Grundlagen einer europäischen Nachkriegsordnung.']],
  },
  {
    op: 'update', year: 1943, date: '11月29日', title: '德黑兰会议闭幕',
    fields: { date: '12月1日', title: '德黑兰会议闭幕并发表宣言', desc: '德黑兰会议结束，三国发表《德黑兰宣言》，宣布就从东、西、南三面围歼德国达成协议，并讨论波兰边界与战后国际组织的构想，为1944年开辟第二战场铺平道路。' },
    ev: [['lemo43', '28. 11. - 1. 12.  Auf der Konferenz von Teheran beschließen Stalin, Roosevelt und Churchill entscheidende Grundlagen einer europäischen Nachkriegsordnung.']],
  },
  {
    op: 'update', year: 1943, date: '12月1日', title: '《开罗宣言》发表',
    fields: { desc: '中美英三国发表《开罗宣言》，宣布对日作战目的，明确规定日本所窃取的中国领土如东北、台湾、澎湖列岛须归还中国，朝鲜应获得独立。' },
    ev: [['lemo43', 'Auf der Konferenz von Teheran beschließen Stalin, Roosevelt und Churchill entscheidende Grundlagen einer europäischen Nachkriegsordnung.']],
  },
  // ================= 1944 =================
  {
    op: 'update', year: 1944, date: '2月22日', title: '匈牙利被德国占领',
    fields: { date: '3月19日', desc: '德军实施“玛格丽特行动”占领匈牙利，霍尔蒂政权被置于德国控制之下，随后开始大规模驱逐匈牙利犹太人。1944年10月苏军进入匈牙利。' },
    ev: [['lemo44', 'Einheiten der Wehrmacht und der Schutzstaffel (SS) besetzen Ungarn. Damit beginnt auch dort die Verfolgung und Deportation der Juden.']],
  },
  { op: 'delete', year: 1944, date: '3月8日', title: '八路军南下支队出征', reason: '南下支队于1944年11月由延安出发，3月8日不成立；确切日期未核到原文，暂删待补。', ev: [['cpc', '11月　由八路军第三五九旅主力4000余人加上中共中央选派到南方工作的干部共约5000人，组成南下支队由延安出发']] },
  {
    op: 'update', year: 1944, date: '4月3日', title: '匈牙利犹太人被驱逐',
    fields: { date: '4月28日', title: '首批匈牙利犹太人被押抵奥斯维辛', desc: '首批被驱逐的匈牙利犹太人抵达奥斯维辛-比克瑙。至1944年7月，约43万匈牙利犹太人被押往该营，其中多数在抵达后即遭杀害。' },
    ev: [['lemo44', 'Im Vernichtungslager Auschwitz-Birkenau treffen die ersten aus Ungarn deportierten Juden ein.']],
  },
  {
    op: 'update', year: 1944, date: '6月6日', title: '诺曼底登陆',
    fields: { desc: '盟军实施“霸王行动”，约6000艘舰船运送15万人在诺曼底登陆，开辟欧洲第二战场。至6月30日登陆兵力达85万人、车辆14.8万辆。' },
    ev: [['lemo44', 'Mit 6.000 Schiffen beginnt in der Normandie die Invasion der Alliierten in Westeuropa. Mit der Landung von 150.000 Soldaten werden mehrere Brückenköpfe gebildet.']],
  },
  {
    op: 'update', year: 1944, date: '6月8日', title: '盟军诺曼底推进',
    fields: { desc: '诺曼底登陆部队开始向内地推进，美军向瑟堡方向进攻，英军向卡昂展开。德军因失去制空权难以调动预备队，补给线遭持续空袭；至6月底盟军登陆兵力已达85万人。' },
    ev: [['lemo44', 'Die alliierten Truppen in der Normandie beginnen mit ihrem Vormarsch.'], ['lemo44', 'An den Brückenköpfen in der Normandie sind bereits 850.000 Soldaten und 148.000 Fahrzeuge der Alliierten gelandet.']],
  },
  { op: 'delete', year: 1944, date: '6月10日', title: '挪威被盟军解放', reason: '挪威全境解放为1945年5月德军投降之时；1944年6月10日无对应事件。', ev: [['lemo45', 'In Dänemark, den Niederlanden und Nordwestdeutschland kapituliert die deutsche Wehrmacht.']] },
  { op: 'delete', year: 1944, date: '7月19日', title: '法国抵抗运动', reason: '含糊条目，无具体事件。', ev: [['lemo44', 'General Charles de Gaulle vereinigt alle französischen Widerstandsgruppen.']] },
  {
    op: 'update', year: 1944, date: '7月20日', title: '德国刺杀希特勒事件',
    fields: { desc: '施陶芬贝格上校在“狼穴”大本营引爆炸弹，希特勒仅受轻伤，柏林政变失败。施陶芬贝格等四名军官当晚被枪决，随后数百人遭处决，此事件成为德国抵抗运动的高潮。' },
    ev: [['lemo44', 'Das Bombenattentat der Widerstandsgruppe um Oberst Claus Graf Schenk von Stauffenberg auf Hitler scheitert. Die im Besprechungszimmer der "Wolfsschanze" platzierte Bombe verletzt Hitler nur leicht.']],
  },
  {
    op: 'update', year: 1944, date: '7月22日', title: '波兰起义被镇压',
    fields: { date: '10月2日', title: '华沙起义失败', desc: '波兰地下军向德军投降，历时63天的华沙起义结束，约18万波兰人死亡，城市大部被毁。苏军此时已停止在维斯瓦河东岸的进攻，直到1945年1月才进入华沙。' },
    ev: [['lemo44', 'Bis zum Ende der Kämpfe am 2. Oktober 1944'], ['lemo45', 'Die letzten deutschen Einheiten in Warschau kapitulieren vor polnischen Truppen.']],
  },
  {
    op: 'update', year: 1944, date: '8月18日', title: '台尔曼就义',
    fields: { desc: '德国共产党主席台尔曼在布痕瓦尔德集中营被纳粹杀害，此前他被单独监禁11年。台尔曼1925年起任德共主席，1933年被捕。' },
    ev: [['lemo44', 'Nach elfjähriger Einzelhaft wird der ehemalige Vorsitzende der Kommunistischen Partei Deutschlands (KPD), Ernst Thälmann, im KZ Buchenwald ermordet.']],
  },
  {
    op: 'update', year: 1944, date: '8月24日', title: '巴黎解放',
    fields: { date: '8月25日', desc: '勒克莱尔将军的法军第2装甲师与盟军进入巴黎，德军守备司令肖尔蒂茨投降，巴黎解放。次日戴高乐率临时政府进入巴黎，法国首都结束了长达四年的德国占领。' },
    ev: [['lemo44', 'Truppen de Gaulles und alliierte Verbände marschieren in Paris ein.']],
  },
  {
    op: 'update', year: 1944, date: '8月25日', title: '戴高乐进入巴黎',
    fields: { desc: '戴高乐率自由法国部队与临时政府成员进入巴黎，在凯旋门和市政厅受到民众欢迎，法兰西共和国临时政府随即开始行使权力，法国重建由此展开。' },
    ev: [['lemo44', 'Kurz darauf nimmt die provisorische Regierung unter de Gaulle ihre Arbeit auf.']],
  },
  {
    op: 'update', year: 1944, date: '9月10日', title: '保加利亚退出轴心国',
    fields: { date: '9月8日', desc: '苏军进入保加利亚后，保加利亚对德国宣战，退出轴心国阵营。9月15日苏军进入索非亚，10月28日保加利亚与盟国签署停战协定。' },
    ev: [['lemo44', 'Nach dem Einmarsch der Roten Armee erklärt Bulgarien dem Deutschen Reich den Krieg.']],
  },
  {
    op: 'update', year: 1944, date: '9月29日', title: '荷兰被盟军解放',
    fields: { date: '9月17日', title: '盟军空降荷兰（市场花园行动）', desc: '盟军实施“市场花园行动”，在荷兰空降3.5万人并发动地面进攻，企图夺取莱茵河桥梁，行动失败。荷兰全境至1945年5月德军投降才解放。' },
    ev: [['lemo44', 'Mit der größten Luftlandeaktion des Weltkriegs setzen die Alliierten 35.000 Mann hinter der deutschen Westfront in den Niederlanden ab.']],
  },
  { op: 'delete', year: 1944, date: '10月28日', title: '希腊解放', reason: '无单一“希腊解放”日期：德军1944年10月起撤离希腊，10月13日已有雅典解放条目，10月28日无对应事件。', ev: [['lemo44', 'Hitler befiehlt den Rückzug der Wehrmacht aus Griechenland.']] },
  {
    op: 'update', year: 1944, date: '12月19日', title: '阿登反击战',
    fields: { date: '12月16日', desc: '德军在阿登地区发起“莱茵守望”反攻，投入约20个师，企图分割盟军并夺取安特卫普。战役至1945年1月失败，德军损失大量装甲力量。' },
    ev: [['lemo44', 'Mit der Ardennenoffensive beginnt der letzte vergebliche Defensivangriff der deutschen Wehrmacht.']],
  },
  { op: 'delete', year: 1944, date: '12月21日', title: '阿登战役激烈', reason: '含糊条目，与阿登战役起止条目重复。', ev: [['lemo44', 'Mit der Ardennenoffensive beginnt der letzte vergebliche Defensivangriff der deutschen Wehrmacht.']] },
  { op: 'delete', year: 1944, date: '12月22日', title: '阿登战役继续', reason: '含糊条目，“继续”不是事件。', ev: [['lemo44', 'Mit der Ardennenoffensive beginnt der letzte vergebliche Defensivangriff der deutschen Wehrmacht.']] },
  {
    op: 'update', year: 1944, date: '12月23日', title: '阿登战役转折',
    fields: { date: '12月25日', title: '阿登战役失败', desc: '伦德施泰特向希特勒报告阿登攻势已告失败，但希特勒命令继续进攻。盟军稳住战线后于1945年1月转入反攻，德军被逐回出发阵地。' },
    ev: [['lemo44', 'Generalfeldmarschall Gerd von Rundstedt erklärt die Ardennenoffensive für gescheitert. Hitler befiehlt jedoch deren Fortsetzung.']],
  },
  { op: 'delete', year: 1944, date: '12月24日', title: '阿登战役胶着', reason: '含糊条目，无具体事件。', ev: [['lemo44', 'Generalfeldmarschall Gerd von Rundstedt erklärt die Ardennenoffensive für gescheitert.']] },
  // ================= 新增 =================
  {
    op: 'add',
    entry: { date: '6月10日', year: 1943, title: '共产国际正式解散', category: 'political', nature: 'neutral', desc: '共产国际执行委员会主席团宣布解散第三国际，各国共产党获得独立决定本国政策的地位。7月，国民党顽固派乘机发动第三次反共高潮，未发展为大规模武装进犯即被制止。' },
    ev: [['cpc', '6月10日　共产国际正式解散。7月，国民党顽固派乘共产国际解散之机发动第三次反共高潮。']],
  },
  {
    op: 'add',
    entry: { date: '9月15日', year: 1944, title: '林伯渠提出建立民主联合政府', category: 'political', nature: 'positive', desc: '中共代表林伯渠在国民参政会上提出立即结束国民党一党统治、建立各抗日党派民主联合政府的主张，得到各民主党派和民主人士响应，成为抗战后期民主运动的核心口号。' },
    ev: [['cpc', '9月15日　中共代表林伯渠在国民参政会上提出立即结束国民党一党统治、建立各抗日党派民主联合政府的主张。']],
  },
];
