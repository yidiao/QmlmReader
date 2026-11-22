# 事件条目批次报告（task-1）

- 负责人：`events-researcher`
- 交付时间：2026-11-15
- 交付物：`_research/events/entries.json`（26 条）、`_research/events/evidence.md`、本文件
- 写入范围：仅 `_research/events/`；另在 `_research/raw/` 新增抓取产物与 5 个 GBK 转码文本（`cpc_b.utf8.txt`、`cz_mil.utf8.txt`、`un_mfa.utf8.txt`、`emb_cctv.utf8.txt`、`zb_mfa.utf8.txt`），未改动 `data/`、`js/`、`css/`、`html/`

## 1. 完成情况

| 项 | 结果 |
| --- | --- |
| 条目数 | 26 / 26 |
| 每条含实际抓取来源页 | 是（26 条全部有 HTTP 200 的原文页，见 evidence.md） |
| 自校验 | `node -e "console.log(require('./_research/events/entries.json').length)"` → `26` |
| 字段完整性 | 26 条均含 id/year/date/title/country/category/era/summary/paragraphs/question/sources |
| 枚举校验 | category ∈ {ideas,organization,revolution,debate,transition,present}；era ∈ {origins,revolution,decolonization,turning,reorganization,present} |
| country 校验 | 全部 3 位大写代码，且全部命中当前 `atlas.countries`（现有 33 键） |
| summary 长度 | 全部 40—70 字 |
| paragraphs | 每条 2 段，全部 150—260 字 |
| 来源 id 唯一性 | 30 个 source id 无重复 |

分布：category = revolution 10 / transition 10 / debate 3 / organization 2 / ideas 1；era = decolonization 13 / revolution 6 / origins 4 / reorganization 2 / turning 1。

## 2. 条目一览

| id | 年 | country | category | era | 主来源性质 |
| --- | --- | --- | --- | --- | --- |
| erfurt-1891 | 1891 | DEU | ideas | origins | 历史原文（纲领） |
| chicago-1886 | 1886 | USA | revolution | origins | 历史文献档案 |
| bolsheviks-1903 | 1903 | RUS | organization | origins | 历史文献档案（会议记录） |
| first-international-dissolve-1876 | 1876 | USA | organization | origins | 历史原文（解散宣言） |
| german-revolution-1918 | 1918 | DEU | revolution | revolution | 历史文献档案 |
| hungary-1919 | 1919 | HUN | revolution | revolution | 历史文献档案 |
| kronstadt-nep-1921 | 1921 | RUS | debate | revolution | 历史文献档案（双方文本） |
| chinese-soviet-1931 | 1931 | CHN | revolution | revolution | 研究（官方党史，须对读） |
| long-march-1934 | 1934 | CHN | revolution | revolution | 研究（官方媒体党史，须对读） |
| yalta-potsdam-1945 | 1945 | RUS | transition | revolution | 政府档案机构公告 |
| yugoslav-split-1948 | 1948 | SRB | debate | decolonization | 当事组织文件（第四国际，须对读） |
| korean-war-1950 | 1950 | PRK | revolution | decolonization | 政府档案机构公告 |
| stalin-death-1953 | 1953 | RUS | transition | decolonization | 政府档案机构公告 |
| geneva-1954 | 1954 | VNM | transition | decolonization | 政府档案机构公告 |
| hungary-1956 | 1956 | HUN | revolution | decolonization | 历史文献档案（含官方调查卷） |
| berlin-wall-1961 | 1961 | DEU | transition | decolonization | 政府档案机构公告 |
| cuban-missile-1962 | 1962 | CUB | transition | decolonization | 政府档案机构公告 |
| khrushchev-1964 | 1964 | RUS | transition | decolonization | 政府档案（FRUS 卷） |
| china-bomb-1964 | 1964 | CHN | revolution | decolonization | 研究（档案馆简报书+解密文件） |
| zhenbao-1969 | 1969 | CHN | debate | decolonization | 政府档案（FRUS 卷）+ 维基（仅线索） |
| un-seat-1971 | 1971 | CHN | transition | decolonization | 政府文件（中方立场文件，须对读） |
| nixon-1972 | 1972 | CHN | transition | decolonization | 政府档案机构公告 |
| chile-1973 | 1973 | CHL | revolution | decolonization | 政府档案机构公告 |
| gorbachev-1985 | 1985 | RUS | transition | turning | 政府档案机构公告 |
| nato-yugoslavia-1999 | 1999 | SRB | revolution | reorganization | 组织自述（北约）+ 当时报道（央视） |
| nepal-republic-2008 | 2008 | NPL | transition | reorganization | 新闻（BBC + 加德满都邮报） |

## 3. 需要 Lead 处理的结构性问题

### 3.1 sources 结构与现有 atlas.json 不一致（重要）

- `_research/BRIEF.md` §3.1 要求：`sources: [{id, title, url, kind, date}]`，由 Lead 合并进 `atlas.sources`。
- 现有 `data/international/atlas.json` 的实际结构是：`atlas.sources` 为 **对象**（key = source id，45 条）；`events[].sources` 为 **字符串 id 数组**（如 `["manifesto"]`）。
- 本次按 BRIEF §3.1 输出完整对象数组，未做 id 引用化。合并时需二选一：
  1. 把 26 条里的 30 个 source 对象并入 `atlas.sources`，再把 `events[].sources` 改成 id 数组；或
  2. 保留对象数组，同步修改前端读取逻辑。
- 本次新增 source id 共 30 个，均未与现有 45 个 id 冲突（前缀式命名：`erfurt1891`、`iwma1876`、`kosovo1999`、`embassy1999` 等）。

### 3.2 国家键

- 无需新增。当前 `atlas.countries` 已扩到 33 键，本批用到的 `USA / HUN / SRB / PRK / CHL` 均已存在（`SRB` 的中文名现为“塞尔维亚／历史南斯拉夫”，与本批 1948、1999 两条历史条目相容）。
- 若后续要精确到“事件发生地”，`yalta-potsdam-1945` 的雅尔塔在克里米亚（现属乌克兰），本批按“苏联一侧”记 `RUS`；`atlas.countries` 已有 `UKR`，如需改地理归属请 Lead 定夺。

### 3.3 领土与涉台口径

- `un-seat-1971`：按第2758号决议原文与外交部立场文件，正文使用“蒋介石的代表”，**未**使用“台湾当局的代表”；摘要亦如此。立场文件本身标注为“政府文件（当事国政府立场，须对读）”，未当作中立史料。
- `zhenbao-1969`：只写乌苏里江珍宝岛（苏方称达曼斯基岛）与 1991/2004 年边界协定“逐步处理争议地段”，未对当前边界线作任何表述。
- 本批未涉及 1989 北京、2019 香港等敏感当代事件。

## 4. 证据强度分级（供 Lead 决定是否替换来源）

**A 级（当事方原文／档案，可直接引用）**：erfurt-1891、first-international-dissolve-1876、iwma 解散宣言、kronstadt-nep-1921、m_huhub（含 1957 年官方调查卷与参与者文本）、un-seat-1971（政府文件）、nato-yugoslavia-1999（北约自述 + 央视当时报道，双方对读）。

**B 级（政府档案机构编纂的二手叙述，事实可靠但为美方视角）**：yalta-potsdam-1945、korean-war-1950、stalin-death-1953、geneva-1954、berlin-wall-1961、cuban-missile-1962、khrushchev-1964、nixon-1972、chile-1973、gorbachev-1985。这批均来自 history.state.gov / FRUS，条目正文已注明“须对读”，但**缺中/苏/当事国一侧原文**，建议后续补。

**C 级（需补强，建议 Lead 优先处理）**：

1. **zhenbao-1969** — 26 条中最弱。中国一侧原文页全部不可达：`gov.cn/test/2008-06/05/content_1007054.htm`（404）、`cpc.people.com.cn/GB/85037/85039/7218846.html`（404）、`people.com.cn/GB/historic/0302/`（403）、`hlraohe.gov.cn/fgly/zbd.htm`（连接超时）。现用 FRUS 第 17 卷（只证明 1969 年中国危机被美方列为专题）+ 维基百科（仅线索）。**日期已降为“1969年3月”**，正文未写具体日。建议 Lead 用可访问的中国官方党史页或俄方档案替换/补强。
2. **long-march-1934** — 所引人民网《长征和北上抗日》只覆盖“北上抗日方针”与 1934 年 7 月、11 月两支先遣队，未逐条对应遵义会议、到达陕北等日期。已据此把 date 降为“1934年—1935年”，正文改写为来源可支撑的表述。若需保留“1934年10月出发／1935年10月到陕北”，须补一条含日期的原文页。
3. **nepal-republic-2008** — BBC 国别页只写“2008 - Nepal becomes a federal republic after abolition of monarchy”，无月日；加德满都邮报 2020 年报道只证明国名与国体。故 date 只写“2008年”，正文未写 5 月 28 日。若需精确日期须补尼泊尔制宪会议/选举委员会原文。
4. **yugoslav-split-1948** — 主源是第四国际倾向组织 1948-06-30 通告（当事组织文件，但属另一政治流派），**不是**共产党情报局决议原文，也不是南共文本。条目正文已注明三方立场差异，但建议补情报局《关于南斯拉夫共产党状况的决议》原文。

## 5. 抓取失败与替换记录

| 目标 | 失败 | 替换 |
| --- | --- | --- |
| 匈牙利 1956（Wilson Center `digitalarchive.wilsoncenter.org`） | 两次 `status 0` 网络失败 | marxists.org 匈牙利专题 |
| 第一国际 1876（steklov 书稿 ch33/ch34、libcom、`iwma/documents/1876/index.htm`） | 无 1876 内容 / 404 / MIA “File Not Found” | 经 `iwma/documents/index.htm` 索引定位 `documents/1876/dissolution.htm`（200） |
| 珍宝岛（见 §4） | 404 / 403 / 超时 | FRUS 第 17 卷 + 维基（线索） |
| 长征（`dangshi.people.com.cn/GB/18016385.html`） | 404（返回人民网 404 页） | 人民网军事《长征和北上抗日》 |
| 一苏大（`cpc.people.com.cn/GB/...`） | 403 | `cpc.people.com.cn/n1/2022/0517/...`（200，GB2312） |
| 中国恢复联合国席位（`un.org/zh/ga/26/res/2758.html`） | 404 | 中国外交部 2025-09-30 立场文件（200） |
| 使馆被炸（`fpag.fmprc.gov.cn/.../t720083.htm`） | 200 但正文与事件无关 | 央视 1999-05-09 专题（200，GBK） |
| 柏林危机（`history.state.gov/.../berlin-crisis`） | 404（正确为 `berlin-crises`） | 已修正 |
| 智利（`.../1969-1976/chile`） | 404（正确为 `allende`） | 已修正 |
| 中美缓和（`.../nixons-foreign-policy`） | 404（正确为 `rapprochement-china`） | 已修正 |
| 科索沃（`nato.int/.../topics_52121.htm`） | 该页为北马其顿专题 | 改用 `topics_48818.htm` |
| 珍宝岛（`cs.mfa.gov.cn/.../t20180419_961828.shtml`） | 200 但为“系统维护／页面不存在” | 弃用 |

## 6. 编码处理说明

`_tools/research/fetch.cjs` 固定按 UTF-8 解码，GB2312/GBK 中文页会乱码。本批对 5 个中文页另存转码文本（`TextDecoder('gbk')` 重解码 + 去标签）：

- `_research/raw/cpc_b.utf8.txt`（GB2312，中国共产党新闻网）
- `_research/raw/cz_mil.utf8.txt`（GBK，人民网军事）
- `_research/raw/un_mfa.utf8.txt`（UTF-8，外交部，留作纯文本便于引用）
- `_research/raw/emb_cctv.utf8.txt`（GBK，央视 1999 专题）
- `_research/raw/zb_mfa.utf8.txt`（弃用页，仅留档）

原始字节仍保留在对应 `.html` 中，evidence.md 同时给出两者路径。

## 7. 未采用但已确认可用的线索（供后续批次）

- `https://www.marxists.org/history/international/iwma/documents/index.htm`：第一国际文献总索引，含 1864—1876 各年文件，可继续挖掘。
- `https://www.marxists.org/history/international/social-democracy/`：第二国际/各国社会民主党文献索引。
- `https://history.state.gov/milestones` 与 `https://history.state.gov/historicaldocuments`：美方档案，条目页命名有规律（如 `berlin-crises`、`allende`、`rapprochement-china`），适合批量取用。
- `https://www.dswxyjy.org.cn/`（中央党史和文献研究院）：首页可访问，含 2026 年长征胜利 90 周年讲话等，适合补长征条目原文（本次时间不足未展开）。
