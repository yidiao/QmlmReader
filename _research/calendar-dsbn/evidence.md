# 1960s–1970s 日历补条 · 取证（党史百年·天天读）

> 数据：2026-11-20，A 档直连；抓取 168 个「党史百年·天天读」日页（`_research/raw/dsbn-*.html`，每页含该日期各年条目），自动抽取 83 条 1960–1979 年候选，人工精选 **54 条**入日历。
> 流水线：`parse-dsbn.cjs`（抽+清洗+去重）→ `curate-dsbn.cjs`（人工选条/改标题/定分类）→ `patch-calendar-2026.cjs --src=...`（并入 `data/history-events.js`，写后自校验）。

## 1. 54 条与来源

| 年 | 日期 | 标题 | 类/性 | 来源（日页） |
|---|---|---|---|---|
| 1960 | 3月22日 | 毛泽东批示"鞍钢宪法" | political/positive | http://www.12371.cn/2021/03/18/ARTI1616049766102628.shtml |
| 1960 | 3月30日 | 中央起草反对官僚主义指示 | political/positive | http://www.12371.cn/2021/03/25/ARTI1616655645767306.shtml |
| 1960 | 5月27日 | 毛泽东提出"冷战共处"判断 | political/neutral | http://www.12371.cn/2021/05/24/ARTI1621843140335907.shtml |
| 1961 | 1月13日 | 毛泽东号召大兴调查研究之风 | political/positive | http://www.12371.cn/2021/01/11/ARTI1610336705797422.shtml |
| 1961 | 1月14日 | 中共八届九中全会召开 | political/neutral | http://www.12371.cn/2021/01/13/ARTI1610501701677821.shtml |
| 1962 | 1月30日 | 毛泽东在七千人大会讲民主集中制 | political/neutral | http://www.12371.cn/2021/01/28/ARTI1611798328242456.shtml |
| 1962 | 2月21日 | 刘少奇主持西楼会议 | political/neutral | http://www.12371.cn/2021/02/18/ARTI1613630036450690.shtml |
| 1962 | 2月3日 | 周恩来强调"要说真话，鼓真劲" | political/positive | http://www.12371.cn/2021/02/02/ARTI1612232138439452.shtml |
| 1962 | 2月8日 | 陈云讲"交换、比较、反复" | political/positive | http://www.12371.cn/2021/02/07/ARTI1612662989115361.shtml |
| 1962 | 3月28日 | 周恩来提出四个现代化任务 | political/positive | http://www.12371.cn/2021/03/25/ARTI1616654824214251.shtml |
| 1962 | 3月7日 | 陈云主持中央财经小组会议 | political/neutral | http://www.12371.cn/2021/03/04/ARTI1614842986330797.shtml |
| 1963 | 1月29日 | 周恩来强调科学技术现代化是关键 | political/positive | http://www.12371.cn/2021/01/28/ARTI1611797828755446.shtml |
| 1963 | 3月5日 | 毛泽东题词"向雷锋同志学习" | culture/positive | http://www.12371.cn/2021/03/01/ARTI1614565181474447.shtml |
| 1964 | 1月11日 | 邓小平提出政策要有利于发展生产力 | political/positive | http://www.12371.cn/2021/01/11/ARTI1610334160426401.shtml |
| 1964 | 1月17日 | 毛泽东接见斯特朗谈"科学是无限的" | culture/positive | http://www.12371.cn/2021/01/15/ARTI1610704753952639.shtml |
| 1964 | 1月27日 | 中法两国建立外交关系 | political/positive | http://www.12371.cn/2021/01/26/ARTI1611627271959727.shtml |
| 1964 | 1月5日 | 毛泽东再谈"两个中间地带" | political/neutral | http://www.12371.cn/2021/01/06/ARTI1609924036988117.shtml |
| 1964 | 2月26日 | 周恩来访锡兰签署中锡联合公报 | political/positive | http://www.12371.cn/2021/02/22/ARTI1613983157861428.shtml |
| 1965 | 6月16日 | 毛泽东提出三五计划要留有余地 | political/neutral | http://www.12371.cn/2021/06/09/ARTI1623220340547394.shtml |
| 1966 | 2月23日 | 周恩来强调"植树造林是百年大计" | political/positive | http://www.12371.cn/2021/02/20/ARTI1613807875554434.shtml |
| 1966 | 2月7日 | 《人民日报》刊发焦裕禄长篇通讯 | culture/positive | http://www.12371.cn/2021/02/05/ARTI1612489999447814.shtml |
| 1970 | 5月20日 | 毛泽东发表"五二〇"声明 | political/neutral | http://www.12371.cn/2021/05/17/ARTI1621234035537758.shtml |
| 1972 | 2月21日 | 尼克松访华，毛泽东与其会见 | political/neutral | http://www.12371.cn/2021/02/18/ARTI1613630036450690.shtml |
| 1973 | 2月17日 | 毛泽东会见基辛格 | political/neutral | http://www.12371.cn/2021/02/14/ARTI1613287061781422.shtml |
| 1974 | 2月22日 | 毛泽东阐述"三个世界"划分 | political/neutral | http://www.12371.cn/2021/02/20/ARTI1613807527977424.shtml |
| 1974 | 4月10日 | 邓小平联大阐述三个世界思想 | political/neutral | http://www.12371.cn/2021/04/08/ARTI1617874597813646.shtml |
| 1975 | 1月13日 | 周恩来四届人大重申四个现代化 | political/positive | http://www.12371.cn/2021/01/11/ARTI1610336705797422.shtml |
| 1975 | 2月22日 | 邓小平谈"别国经验只能做参考" | political/positive | http://www.12371.cn/2021/02/20/ARTI1613807527977424.shtml |
| 1975 | 2月2日 | 邓小平重申"不称霸"原则 | political/positive | http://www.12371.cn/2021/02/01/ARTI1612166983235462.shtml |
| 1976 | 1月12日 | 联合国安理会为周恩来逝世默哀 | person/neutral | http://www.12371.cn/2021/01/11/ARTI1610336088350415.shtml |
| 1976 | 1月8日 | 天津群众自发悼念周恩来 | person/neutral | http://www.12371.cn/2021/01/06/ARTI1609926298094251.shtml |
| 1978 | 1月21日 | 中法签署政府间科学技术协定 | political/positive | http://www.12371.cn/2021/01/19/ARTI1611039805644999.shtml |
| 1978 | 1月4日 | 邓小平谈中美关系关键在台湾问题 | political/neutral | http://www.12371.cn/2021/01/06/ARTI1609922971410102.shtml |
| 1978 | 2月26日 | 邓小平出席五届全国人大一次会议 | political/neutral | http://www.12371.cn/2021/02/22/ARTI1613983157861428.shtml |
| 1978 | 2月9日 | 邓小平主张提法"还是稳当一点好" | political/neutral | http://www.12371.cn/2021/02/07/ARTI1612679007688635.shtml |
| 1978 | 3月18日 | 邓小平提出四个现代化关键在科技 | culture/positive | http://www.12371.cn/2021/03/14/ARTI1615710735931635.shtml |
| 1978 | 3月28日 | 邓小平谈按劳分配的社会主义性质 | political/positive | http://www.12371.cn/2021/03/25/ARTI1616654824214251.shtml |
| 1978 | 4月13日 | 邓小平提出学校要整顿、多招学生 | culture/positive | http://www.12371.cn/2021/04/12/ARTI1618211231231871.shtml |
| 1978 | 4月22日 | 邓小平在全国教育工作会议讲话 | culture/positive | http://www.12371.cn/2021/04/19/ARTI1618814564044160.shtml |
| 1978 | 5月28日 | 邓小平谈技术引进与自主创造 | political/positive | http://www.12371.cn/2021/05/24/ARTI1621843315529916.shtml |
| 1978 | 5月7日 | 邓小平提出科学技术本身没有阶级性 | culture/positive | http://www.12371.cn/2021/04/29/ARTI1619705087267867.shtml |
| 1978 | 6月10日 | 邓小平谈对第三世界的责任 | political/neutral | http://www.12371.cn/2021/06/07/ARTI1623052712628969.shtml |
| 1978 | 6月17日 | 邓小平谈对外政策的依据 | political/neutral | http://www.12371.cn/2021/06/15/ARTI1623738270311884.shtml |
| 1979 | 1月1日 | 全国人大常委会发表《告台湾同胞书》 | political/positive | http://www.12371.cn/2021/01/05/ARTI1609815965392337.shtml |
| 1979 | 1月24日 | 邓小平重申毛泽东思想仍是指导思想 | political/neutral | http://www.12371.cn/2021/01/22/ARTI1611286978453513.shtml |
| 1979 | 1月29日 | 邓小平访问美国 | political/positive | http://www.12371.cn/2021/01/28/ARTI1611797828755446.shtml |
| 1979 | 1月5日 | 邓小平谈和平解决台湾问题 | political/neutral | http://www.12371.cn/2021/01/06/ARTI1609924036988117.shtml |
| 1979 | 3月19日 | 邓小平阐述对外开放政策 | political/positive | http://www.12371.cn/2021/03/14/ARTI1615710960397643.shtml |
| 1979 | 3月21日 | 邓小平提出"中国式的四个现代化" | political/positive | http://www.12371.cn/2021/03/18/ARTI1616050692472704.shtml |
| 1979 | 3月27日 | 邓小平提出坚持四项基本原则 | political/neutral | http://www.12371.cn/2021/03/25/ARTI1616653991001210.shtml |
| 1979 | 3月29日 | 邓小平谈香港主权与特殊地位 | political/neutral | http://www.12371.cn/2021/03/25/ARTI1616653599416200.shtml |
| 1979 | 3月30日 | 邓小平提出走中国式现代化道路 | political/positive | http://www.12371.cn/2021/03/25/ARTI1616655645767306.shtml |
| 1979 | 4月5日 | 中央工作会议确定"调整、改革、整顿、提高" | political/positive | http://www.12371.cn/2021/04/01/ARTI1617259538791218.shtml |
| 1979 | 6月15日 | 邓小平阐述新时期人民政协性质任务 | political/neutral | http://www.12371.cn/2021/06/09/ARTI1623220164710200.shtml |

## 2. 结果

- 日历总条数 768 → **822**（+54）；本轮 M1 合计 **+66**（含 2026 年时事 12 条）。
- 稀段改善：1960s 25 → **46**；1970s 25 → **67**；2020s 25 → **36**。
- 分类变化：`culture` 69 → **76**；`person` 49 → **51**（原计划补 person/culture）。
- `merge-calendar.cjs --check` → `IDENTICAL`。

## 3. 取舍口径

- 只留**具体事件**（通过文件、召开会议、发表文本、建立外交、访问、逝世），丢弃纯谈话指出而无可核对象的条目；
- 1978–1979 两年占 23 条（该段原为空白，且材料以邓小平讲话为主），如嫌偏重可整体回退（`git checkout data/history-events.js` 不可用，需重跑：删掉 curated 中 1978/1979 项后重跑 patch）。
- 未收：`至18日`类跨日条目在标题中已去日期前缀，desc 保留原句；跨月条目按开始日归位。
