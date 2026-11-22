# 国际共运 · 来源地图（学习层·资料）

> **性质**：学习层·资料（[materials/](README.md)）。记录国际共运图房能用的外部来源、各自能支撑什么字段、怎么核。
> **缺口数字与批次**：[preparing/资料抓取-缺口与批次.md](../preparing/资料抓取-缺口与批次.md)（本文件只写来源知识，不写排期）。
> **登记口径**：见 [registration.md](registration.md) §1（事件/组织用 `sources`，截面/国家分期用 `camps.sources`，两套不混）。

## 0. 图房五个子模块（2026-11-20 结构校正）

`html/international/international.html` 不是"一个地图页"，而是**五个收集单元 + 一页待填充**：

| # | 子模块 | 页面/入口 | 资料属性 | 依赖的落点 |
|---|---|---|---|---|
| 1 | 历史日历 | `international-calendar.html` + `data/history-events.js` | 日史实（756 条） | 事件、日期、出处 |
| 2 | 深度专栏 | `international-column.html` + `international-column/*.html` | **所有者本人撰写**；资料岗只供「摘录级素材包」 | 原文引文 + 页码/段落定位 |
| 3 | 为了忘却的纪念 | `international-memorial.html` | **普通人/受不公者**（不是大人物）；当前只有 4 张名人卡 = 壳 | `data/international/memorials.json` |
| 4 | 时事档案 | `international-current.html` | 每条须"出处 + 观察立场" | `data/international/news.json` |
| 5 | 年代剪影 | 图房抽屉 + `atlas.json.silhouettes` | 6 则（1871/1886/1917/1936/1968/1989），与时间轴双向 | `atlas.json.silhouettes[]` |

另：**人物星图是兄弟仓库** `..\国际共运群星荟萃\`（`data/index.json`：424 人 / 1449 源 / 12 类，但 `bySource` 全为 B 档），可顺带供料，重心仍在上面五个。

## 1. 来源地图（按能力分）

| 能力 | 来源 | 能支撑什么 | 档 |
|---|---|---|---|
| 中共党史与人物权威叙述 | 12371 党的历史、dswxyjy、党史资料库、中国政要资料库、人物长廊、先锋人物 | 事件、组织沿革、人物生平、任职履历、纪念文 | A |
| 世界史与国别官方叙述 | 新华网、中国政府网、求是网、外交部建交一览表 | 国家简介、事件背景、外交口径 | A |
| 苏俄人物与组织档案 | RGASPI 全宗清单（`rgaspi.info/fonds/`） | 个人全宗存在性、文档类别、传记文件（**目录级**） | A |
| 左翼运动档案目录 | IISG（`collecties/bladeren`）、Blinken OSA | 政党/运动档案存在性与类别 | A |
| 当事组织自述 | kprf、pcdob、cpim、sacp、pcp.pt、pce.es、rifondazione、dangcongsan、idcommunism、icmlpo | `asOf/status/history/position`，领导人与讣告 | A |
| 经典原文与代表大会文件 | marxists.org 中文/英文文库 | 共产国际历次代表大会、第一/第二国际文献、纲领文本 | **B** |
| 冷战外交档案 | history.state.gov / FRUS | 冷战事件一手文件 | **B** |
| 二手史实交叉 | reuters、bbc、aljazeera、dw | 只作交叉，不作唯一 | **B** |
| 存疑条目区域媒体 | news.un.org、tass.ru、ria.ru、dailymirror.lk、hellenicparliament.gr、ypes.gr、libyaherald.com | 尼泊尔/斯里兰卡/朝鲜/埃及/利比亚/希腊/委内瑞拉条目 | A |
| **普通人纪念一手** | 党史频道[「为了民族复兴·英雄烈士谱」](http://dangshi.people.com.cn/GB/151935/418811/index.html)（人民日报/新华社/光明日报 转载） | 姓名、生卒、籍贯、职业、牺牲经过、版次；**M3 首选** | A |
| 英模人物索引 | [12371 数风流人物](https://www.12371.cn/special/sflrw/) | 人物候选池（按"牺牲/殉职"筛） | A |
| 理论/国别研究 | [求是网](https://www.qstheory.cn/)、[中国社会科学网](https://www.cssn.cn/) | "深度专栏"素材的合规二手来源、国别评述 | A |
| 各党声明英译聚合 | [idcommunism.com](https://www.idcommunism.com/) | 时事条目、国别动态线索（**带原方立场**，便于写"观察立场"） | A |
| 古共机关报 / 国际会议 | [granma.cu](https://www.granma.cu/)、[solidnet.org](https://www.solidnet.org/) | 古巴口径、IMCWP 历届会议文件 | **A（已修正，此前记 B）** |
| 俄官方通讯社 / 联合国中文 | [tass.com](https://tass.com/)（**非 tass.ru**）、[news.un.org/zh](https://news.un.org/zh/) | 存疑条目定向补、国际劳工与不平等议题 | A |

**文献机构清单**（10 个，已登记）：见 [SOURCES.json](../../assets/international/SOURCES.json) 的 `literature.institutions`（含 name/url/kind/用途 与 5 条 policy），不要重复拷贝，新增机构直接追加并跑 `reconcile-sources.cjs`。

## 2. 组织官网表（`organizations[]` 首选证据）

| 组织键 | 官网 | 档 | 备注 |
|---|---|---|---|
| kprf | kprf.ru | A（4.4 s） | 俄共，新闻与党纲 |
| pcdob | pcdob.org.br | A（7.4 s） | 巴西共产党 |
| cpim | cpim.org | A（5.3 s） | 印共（马） |
| sacp | sacp.org.za | A（**不稳**，常连接超时） | 南非共产党；单条重试 1 次 |
| pcp-pt | pcp.pt | A | 葡萄牙共产党 |
| pce-es | pce.es | A | 西班牙共产党 |
| pcte-es | （无独立 A 档官网实测） | — | 西班牙劳动者共产党，声明经 idcommunism 转引 |
| （意） | rifondazione.it | A | 意大利重建共产党 |
| （越） | dangcongsan.vn | A（4.8 s） | 越共电子报，`asOf` 首选 |
| （国际会议） | solidnet.org | **A（已修正，此前 B）** | 共产党工人党国际会议，IMCWP 历届文件 |
| （希腊） | kke.gr | 未直连测（此前 B） | KKE 声明可经 idcommunism（A）转引 |
| （美） | cpusa.org | **B** | 美共 |
| （巴/古） | granma.cu、cubadebate.cu | **granma.cu A（已修正）；cubadebate 待测** | 古共机关报 |
| （墨/巴勒斯坦） | （无官网实测） | — | 墨西哥共、巴勒斯坦人民党声明经 idcommunism 转引 |
| （朝） | kcna.kp | **D** | DNS 失败，用转述 |
| （法） | pcf.fr | **C** | 403 |

尚未有条目但必须补的：中共（CCP）、苏共（CPSU 历史）、古巴（PCC）、越南（CPV）、朝鲜（WPK）、意共（PCI 历史）、印尼共（PKI 历史）、缅共（BCP）、马共（CPM）、泰共（CPT）、阿劳动党（PPSH）、FRELIMO、MPLA、FSLN 等——名单与批次见 plan §2。

## 3. 存疑 13 条的定向来源（2026-11-20 实测 A 档）

| 条目 | 首选 A 档 | 备注 |
|---|---|---|
| 尼泊尔 CPA 2006-11-21 / 废君主 2008-05-28 / 普拉昌达 2008-08-15 | news.un.org | 尼泊尔本地媒体（kathmandupost/thehimalayantimes）B 档超时 |
| 斯里兰卡内战结束 2009-05-18 | dailymirror.lk | 另可查斯里兰卡选举委员会（D 待测） |
| 金正恩入核心 2010-09-28 / 第一书记 2012-04-11 | tass.ru / ria.ru（转述） | kcna D；转述必须标注 |
| 穆巴拉克辞职 2011-02-11 | news.un.org | sis.gov.eg D |
| 卡扎菲身亡 2011-10-20 | libyaherald.com | 独立媒体，标"当地媒体报道" |
| 查韦斯逝世 2013-03-05 / 卡斯特罗逝世 2016-11-25 | tass.ru / ria.ru / news.un.org | granma.cu B，窗口期补原党报 |
| SYRIZA 胜选 2015-01-25 / 希腊公投 2015-07-05 | hellenicparliament.gr + ypes.gr | **官方选举数据，最优先** |
| 越共十三大 2021-01-25 | dangcongsan.vn | 一手 |

另：`zhenbao-1969`（FRUS+百科线索，日期已降级）、`long-march-1934`、`nepal-republic-2008`、`yugoslav-split-1948`、`lcp`（黎巴嫩共）——原审计见 [日历史实来源对照.md](../preparing/日历史实来源对照.md) §5。

## 4. 核验口径（写入数据前逐条过）

- `asOf` = 你实际核到的最新页面日期，不是"今天"。
- 成立年份：官网/党史资料库/档案三选二一致；有分歧就并列（先例：pcdob 1922 vs 1962、pcch 1912 vs 1922、kke 1918 vs 1924）。
- `position` 必须标"组织自述"；`limits` 写清哪些数字/主张不能当常量。
- 日期核不到日就退到年/月（`date: "1950年6月—1953年7月"`），不编日。
- 两套注册表不可混：事件/组织/专题 → `sources`；截面/国家分期 → `camps.sources`。
- 引文 ≤80–100 字；`kind` 六选一（历史原文/政府报告/新闻/研究/组织自述/百科线索）。

## 5. 已知数据边界（别当常量用）

- 1949 年日历有 13 类"删而不改"待补、10 条城市解放未逐条核原文（清单见 `日历史实来源对照.md` §5.4）。
- 苏联/东欧事件的数字（伤亡、参会人数）多数来自转述，写"据 X 报道"。
- 共产国际代表大会一手文件在 marxists（B 档），当前共产国际专题的 7 条来源均为可直连页，扩写需窗口期。
- RGASPI/IISG/OSA 只是**目录**：能证明"档案存在"，不能证明内容细节。

## 6. M3/M4 已建的专用数据与证据（2026-11-20 首批）

| 模块 | 数据文件 | 证据/工作记录 | 来源口径 |
|---|---|---|---|
| 纪念（M3） | `data/international/memorials.json`（11 条，`reviewStatus: draft`） | `_research/memorial-m3/evidence.md`（逐条原文上下文 + sha256）、`_research/memorial-m3/scope.md`（收口与敏感名单） | 党史频道「英雄烈士谱」；**只收普通人/无名群体/基层工作者**，将帅与名人另立体例 |
| 时事（M4） | `data/international/news.json`（16 条 = 既有 4 + 新增 12） | 各条 `source.local` 指向 `_research/raw/m4n-*.txt`，`quoteOriginal` 保留英文原文首段 | 既有 4 条为综合媒体（B 档）；新增 12 条为 2026-11 各党声明经 IDC 转载（A 档），每条带"观察立场" |

**引文完整性做法（可复用）**：`_tools/atlas-batch/build-memorials.cjs` 在构建时校验每条 `excerpt`/`quote` 都能在本地 raw 原文中**逐字命中**，不命中即 `exit 1`；`build-news.cjs` 同法抽原文导语。新增条目一律先落 `_research/raw/`，再进 JSON。

**抓 M3 的可复用入口**：栏目页 `http://dangshi.people.com.cn/GB/151935/418811/index.html` 用 `grep -o 'href="[^"]*c85037-[0-9]*\.html"'` 一次抽全部单篇链接（本轮抽到 29 条）；专题落地页 `.../418841/index.html` 是精选 10 条。列表页**无 `index_1.html` 分页**（实测 404），换栏目需重新抽链。

**抓 M1 日历史实的可复用入口**：`https://www.12371.cn/special/dsbn/index.shtml`（党史百年·天天读）——索引页 168 个日页链接，每页按"日期 → 各年条目"排列，含 1921–2021 全部年份。流水线：

```bash
# 1) 抽日页链接（记为 月-日 \t URL）
# 2) 4 并发抓 168 个日页 -> _research/raw/dsbn-<月>_<日>.{html,txt,meta.json}
# 3) 抽条 + 清洗 + 去重 -> _research/calendar-dsbn/entries.json
node _tools/research/parse-dsbn.cjs --years=1960-1979
# 4) 人工精选（改标题/定分类）-> _research/calendar-dsbn/curated.json
node _tools/research/curate-dsbn.cjs
# 5) 并入日历（去重、按月内日期插入、写后自校验）
node _tools/atlas-batch/patch-calendar-2026.cjs --src=_research/calendar-dsbn/curated.json
```

本轮实测：168 日页 → 自动候选 83 条（1960–1979）→ 精选 **54 条**入历；年月分布见 [_research/calendar-dsbn/evidence.md](../../_research/calendar-dsbn/evidence.md)。**注意**：日页条目是"讲话/批示/会见"体，标题必须人工改写成事件名，不能直接照抄首句。

**M2 深度专栏素材包（9 份骨架）**：`_research/column-m2/`——`01-柬埔寨.md`、`02-阿尔巴尼亚.md`、`03-南斯拉夫.md`（深入阅读）+ `04-国别六题.md`（朝/罗/缅/埃塞/古/越）。每份含：可写角度、时间线（**全部锚到 `atlas.json` → `camps.states` 的 L 级分期**）、关键事实、争点（正反两方 + 现状标记）、原文引文栏（B 档目标位置与定位方式，**留空待窗口期**）、可引文献、配图线索。分级规则见 `_research/column-m2/README.md`（L/A/B/U 四级，U 不得写成断言）。

**M5 年代剪影**：`atlas.json.silhouettes` **6 → 12**（新增 1848 宣言与革命之年 / 1905 预演 / 1921 两种开端 / 1949 一半地球 / 1975 三国易帜 / 1991 名单作废，均带 `draft: true` 待所有者润色）；合并脚本 `_tools/atlas-batch/merge-silhouettes.cjs`，按年份去重、写后校验。