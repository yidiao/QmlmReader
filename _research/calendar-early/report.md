# 进度报告 · calendar-early（1980—2005 + 19 世纪补稀）

任务：`task-3`，目标 85 条，写入 `_research/calendar-early/entries.json`（合法 JSON 数组）。
工作目录 `D:\AI Pj\myProject\Qmlmreader`。

## 结论：已完成 85 条，自校验全部通过

| 批次 | 内容 | 条数 | 状态 |
|---|---|---|---|
| 批 1 | 19 世纪补稀 10 + 中国 1980—1985 共 18 | 28 | ✅ |
| 批 2 | 中国 1986—1993 共 20 + 国际 1989—1991 共 9 | 29 | ✅ |
| 批 3 | 中国 1994—2005 共 14 + 国际 1980—1999 共 14 | 28 | ✅ |
| **合计** | | **85** | ✅ |

### 自校验结果（`node _research/calendar-early/_validate.cjs`）

```
条数 = 85
月份分布 = {"1":7,"2":6,"3":6,"4":7,"5":5,"6":6,"7":4,"8":3,"9":11,"10":9,"11":8,"12":13}
校验通过 ✓
```

校验项：JSON 合法数组 / `date` 全部匹配 `/^\d{1,2}月\d{1,2}日$/` / `year` 为整数 /
`desc` 60—120 字 / `category` ∈ {revolution, war, political, person, culture} /
`nature` ∈ {positive, negative, neutral} / 字段无多余键 / 与既有 641 条按 `year+title` 无重复 /
同年同日无重复。

### 构成

- **中国 1980—2005：52 条**（1980:6、1981:4、1982:4、1983:2、1984:3、1985:2、1986:3、1987:3、
  1988:3、1989:3、1990:3、1991:1、1992:2、1993:2、1994:2、1995:1、1996:1、1997:2、1999:1、
  2000:1、2001:2、2002:1、2003:1、2005:2），主源 CPC100，全部日级精确。
- **国际 1980—1999：23 条**（东欧剧变主线 1989 年 9 条、1990—1996 年 11 条、1980/1981/1985 各 1 条、
  1999 西雅图 1 条），主源美国国务院 Milestones + WTO + SATP。
- **19 世纪补稀：10 条**（1865、1870×2、1871×2、1872、1876、1883、1889、1891），主源 Marxists
  Internet Archive 原始文献，日期取自文献自身的会议/写作日期。

### 类别与性质分布

- category：political 61、culture 13、person 5、war 5、revolution 1（合计 85）。
- nature：positive 56、neutral 23、negative 6。
- 说明：positive 占比偏高（56/85），原因是本批中国条目多为改革举措、科技突破、外交成果等
  成就型事件，按"事件性质"判为正面；国际条目中剧变/战争类判为 neutral 或 negative。
  若站点希望 nature 更中性化，建议只保留"明确进步/明确反动"的条目为 positive/negative，
  其余改 neutral——这是一次批量语义调整，需内容侧统一口径，本线未擅自改。

## 来源与口径

- **中国 1980—2005**：主源 `_research/raw/cpc100.txt`（《中国共产党一百年大事记（1921年7月—2021年6月）》，
  中共中央党史和文献研究院，共产党员网 `https://www.12371.cn/2021/06/28/ARTI1624828749818652.shtml`）。
  该文为官方编年体文献，`kind=历史文献档案`，属官方叙述口径，**须对读**；条目只转述事实，不整段抄录。
- **国际**：美国国务院历史文献办公室 Milestones（`kind=政府档案机构公告`，美方视角，须对读）；
  WTO 官方会议页（`kind=当事组织文件`）；SATP 南亚恐怖主义门户（`kind=研究机构数据库`）。
- **19 世纪**：Marxists Internet Archive 原始文献/档案转录（`kind=历史文献档案`）。

## 存疑项（请 Lead 复核）

1. **5 条国际条目的日级精度依赖维基百科作日期线索**（事件与年月另有权威页确认，已在 `evidence.md`
   逐条标注 ⚠️）：`1980-08-31 格但斯克协议`、`1981-12-13 波兰军管`、`1985-03-11 戈尔巴乔夫任总书记`、
   `1990-10-03 两德统一`、`1995-12-14 代顿协议巴黎签署`。
   原因：本机网络无法访问 `nato.int`、`icty.org`、`bundesregierung.de`、`bundestag.de`、`deutschland.de`、
   `granma.cu`、`cne.gov.ve`、`forumsocialmundial.org.br`、`idcommunism.com` 等站点，找不到非百科的日级出处。
   建议：若 Lead 侧网络可达上述站点，可替换为原文页；否则保留现状并在站点标注"综合报道"。
2. **`1989` 年条目偏多（15 条）**：东欧剧变集中在 1989 年，属史实本身的时间聚集；已按月份分散
   （2、4、6、8、10、11、12 月均有）。若要求年度更均衡，可下调 1989 年条目、上调 1990 年代条目，
   但后者可用的权威日级出处明显更少（见上条）。
3. **`12月` 13 条、`9月` 11 条偏多，`8月` 仅 3 条**：受史实分布与既有 641 条已占位影响，
   未强行摊平。若要求严格按月均衡，可把 1—2 条 12 月条目替换为 8 月条目（候选：`1986-08-?? 八六三`
   已用 3 月、`1990-08-?? 沈大高速`、`2004-08-22 邓小平百年诞辰`、`2003-08-28 科学发展观` 等，
   均可在 CPC100 找到日级依据）。

## 需 Lead 处理的事项

1. **既有数据异常（未改动，仅报告）**：`data/history-events.js` 按年代统计 1940 年代 308 条、
   1950 年代 65 条，而 1980 年代仅 3 条、1990 年代 6 条、2000 年后 0 条——本线补的正是这一段。
   另：既有条目中 `1871-03-07/03-17/03-18/03-22/03-25/03-26/03-28` 七条都写巴黎公社，
   日期彼此重叠且与史实次序不符（公社 3月18日起义、3月26日选举、3月28日宣告成立），
   建议复核；本线未改动既有数据。
2. **敏感红线**：按 BRIEF §1.7，**未写** 1989 年北京相关条目（CPC100 原文有该段，已跳过）；
   也未写 2019 年香港等当代敏感事件。1989 年只写国际部分。
3. **`links` 字段全部留空**：站点现有文章 slug 与这批 1980—2005 条目基本无对应关系，
   强行挂链会误导。若 Lead 希望挂"相关阅读"，建议由内容侧统一处理。
4. **`think` 字段全部留空**：BRIEF 允许可选，本批以事实为主，未写评述，避免与站点既有评述口径冲突。

## 交付物

- `_research/calendar-early/entries.json` — 85 条，合法 JSON 数组，已排序（按月、日、年）。
- `_research/calendar-early/evidence.md` — 逐条证据：来源 URL → 本地 raw 文件 → 原文关键句。
- `_research/calendar-early/report.md` — 本文件。
- 辅助（可删）：`_batch1.json`、`_batch2.json`、`_batch3.json`、`_merge.cjs`、`_validate.cjs`、
  `_existing.json`、`_probe.cjs`。
- 新增原始证据（`_research/raw/`，均以 `ce-` 前缀，不与队友冲突）：
  `ce-iwma-docs`、`ce-iwma-index`、`ce-iwma-dissolution`、`ce-commune-may30`、`ce-london-conf-1865`、
  `ce-marx-burial`、`ce-mayday`、`ce-erfurt`、`ce-capital1`、`ce-gotha`、`ce-iwma-hague`、
  `ce-hsg-*`（apartheid/breakup-yugoslavia/collapse-soviet-union/evolution-of-nato/fall-of-communism/
  clinton-yeltsin/two-koreas/8188/9300/hsg-index）、`ce-satp-nepal`、`ce-satp-india`、`ce-wto-min99`、
  `ce-gorbachev`、`ce-solidarnosc`、`ce-wiki-*`（gdansk/martiallaw/gorbachev/reunification/dayton/
  solidarity/seattle/cpimao/nepal）、`ce-icg-home`、`ce-malta`（404，废弃）。
