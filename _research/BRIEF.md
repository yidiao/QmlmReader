# 数据层研究工作简报（所有研究线共用）

> 本文件由 Lead 维护。各研究线开工前通读本文件 + `doc/preparing/国际共运图房-数据层任务书.md`。
> 你只写自己名下的 `_research/` 子目录，**绝不改** `data/international/atlas.json`、`data/history-events.js`、`js/`、`css/`、`html/`。

## 0. 项目与目标

仓库根：`D:\AI Pj\myProject\Qmlmreader`。本站是"国际共运图房"：一张世界地图 + 一条时间轴，图志数据在 `data/international/atlas.json`，史实日历在 `data/history-events.js`。
本会话只做**数据层**：扩充截面、事件、组织、专题、日历史实，每条都要有可核出处。交互层代码一律不动。

先读任务书：`doc/preparing/国际共运图房-数据层任务书.md`（§3 爬取与核验纪律是硬约束）。

## 1. 硬纪律（违反即返工）

1. **核到原文页才写**。每条史实至少一个可访问的原始/权威页面；有争议的事实要两个独立来源交叉。百科条目（含维基百科、百度百科）**只能当线索**，不能当唯一出处；但可以用它定位原文页后再引原文页。
2. **立场可辨**：`kind` 必须写清来源性质，取值示例：`历史原文`、`历史文献档案`、`政府报告`、`政府档案机构公告`、`新闻`、`研究`、`当事组织文件`、`组织自述`、`当时报刊报道`。当事组织的自我定位、政府报告、新闻、研究**不混用**；官方叙述要注明"须对读"。
3. **日期精度**：核不到具体日就只写年份/月份，不编日期。旧资料不冒充今日现状。
4. **不整段转载版权文本**：转述事实 + 给出链接。引文只引短句（≤80 字）并加引号。
5. **不编造 URL**。每个 URL 必须实际抓取成功（HTTP 200）并在 `evidence` 里留下本地原始文件路径 + 原文片段。
6. **朋友工程**（`D:\AI Pj\international-communist-atlas-main`）只可当线索，不可当出处。
7. 领土/政权口径沿用现有：台湾在中国面内、藏南按官方底图、分治用斜纹不伪绘历史疆界、"历史共产党执政/人民民主/其他社会主义取向"分开列示。**不写敏感当代政治事件**（如 1989 年北京、2019 年香港等），不确定就跳过并在报告里说明。

## 2. 取数工具（网络不稳，必须用这个）

```bash
node _tools/research/fetch.cjs "<URL>" <outName> --chars=3000
```
- 自动重试 8 次；成功则写 `_research/raw/<outName>.html`（原始证据）、`.txt`（去标签文本）、`.meta.json`（状态/字节/sha256）。
- 失败退出码 1，可换镜像或换来源。**不要用 curl 直接抓**（没有统一落盘与重试）。
- 抓完用 `grep`/`node` 在 `.txt` 里检索关键词确认内容，再引用。
- 已知可达：marxists.org（时通时断，重试即可）、en.wikipedia.org、zh.m.wikipedia.org、baike.baidu.com、12371.cn、gov.cn、cpc.people.com.cn、xinhuanet.com、history.state.gov、theguardian.com、pcp.pt、cpusa.org、kprf.ru、pcdob.org.br、cpim.org、icmlpo.de、idcommunism.com、monthlyreview.org。
- 已知常不可达：archive.org（时通）、un.org、solidnet.party、kke.gr、pcf.fr、pflp.ps、jvpsrilanka.com。换镜像/换来源，别死磕。
- **2026-11-20 更新（以 [doc/materials/reachability.md](../doc/materials/reachability.md) 为准）**：上两行是 2026-11-19 的口径，已不可直接照用。当天两次实测显示"可达性随时刻变化"：不挂代理时 marxists/Commons/archive.org/维基/history.state.gov/solidnet/英美媒体系全部超时，而国内党政站与俄/欧/拉美/南亚站（dswxyjy、dangshi.people、rgaspi、iisg、osaarchivum、kprf、pcdob、cpim、sacp、dangcongsan、tass、ria、un-news 等）200 可用。**开工前先跑 `node _research/source-probe/probe-many.cjs` 复测，不要凭旧清单断言某站可用或不可用。**

## 3. 数据契约

### 3.1 atlas.json 事件（`events[]`）——图志检索室条目
```js
{
  id: "korean-war-1950",        // 小写连字符，全局唯一
  year: 1950,                    // 数字，用于时代归属与排序
  date: "1950年6月—1953年7月",   // 显示串；核不到日就写年月
  title: "朝鲜战争与冷战格局下的国际共运",
  country: "PRK",                // 必须是 atlas.countries 的键；需要新国家键时在报告里提出
  category: "revolution",        // ideas|organization|revolution|debate|transition|present
  era: "decolonization",         // origins(1848-1916)|revolution(1917-1945)|decolonization(1946-1976)|turning(1977-1991)|reorganization(1992-2010)|present(2011-2026)
  summary: "一句话（40—70 字，陈述事实，不喊口号）",
  paragraphs: ["背景段（150—260 字）", "争点/后果段（150—260 字）"],
  question: "继续思考：一句开放式问题",
  keywords: ["可选", "检索词"],
  sources: [ { id, title, url, kind, date } ]   // id 全局唯一，Lead 会并入 atlas.sources
}
```
写作口径：客观陈述 + 标明不同解释；不把某一流派评价写成定论；不出现"本站认为"以外的第一人称。

### 3.2 atlas.json 组织（`organizations[]`）
```js
{
  id: "kke", title: "希腊共产党", short: "KKE", country: "GRC",
  lineage: "communist",   // maoist | mao-origin | communist | legacy-maoist
  form: "public",         // armed（涉及武装冲突）| public（公开政治与理论）| transition（和平与组织转型）| uncertain（历史/资料待更新）
  asOf: "2026-11-01",     // 证据时点：你实际核到的最新资料日期
  status: "2026年党纲/官网可核",   // 一句话说明证据状态
  summary: "一句话定位（≤50 字）",
  history: "组织沿革（120—220 字，含成立时间、关键分裂/合并）",
  position: "思想与政治形式（120—220 字，说明其自我定位，标明是自述）",
  limits: "资料边界（60—120 字：哪些数字/主张不能当常量）",
  sources: [ { id, title, url, kind, date } ]
}
```

### 3.3 日历史实（`data/history-events.js` 的条目）
```js
{ date:"3月14日", year:1883, title:"马克思逝世", category:"person", nature:"neutral",
  desc:"60—120 字，客观陈述，含时间地点与关键事实。",
  think:"可选：一句开放式思考题（不要答案）",
  links:[{label:"《资本论》", href:"../articles/Marx/..."}]  // 可选，只能指向站内已有文章
}
```
- `category` ∈ revolution|war|political|person|culture；`nature` ∈ positive|negative|neutral（按历史作用判断，中性事实用 neutral）。
- `date` 必须是 `M月D日`（不补零），**必须真实可核**；核不到日就不要写这条。
- 站内文章只有这些 slug 可用：Marx: 1844-nian-jing-ji-xue-zhe-xue-shou-gao / de-yi-zhi-yi-xing-tai / ge-da-gang-ling / gongchan-dan-yuan / guan-yu-fei-er-ba-ha-de-ti-gang / hei-ge-er-fa-zhe-xue-pi-pan-dao-yan；Engels: fan-du-lin-lun / jia-ting-si-you-zhi-he-guo-jia-de-qi-yuan；Lenin: di-guo-zhu-yi-shi-zi-ben-zhu-yi-de-zui-gao-jie-duan / guo-jia-yu-ge-ming / lun-wo-guo-ge-ming / ma-ke-si-zhu-yi-de-san-ge-lai-yuan / wei-wu-zhu-yi-he-jing-yan-pi-pan-zhu-yi / zen-me-ban；Stalin: dao-lunen / lun-lunen-zhu-yi-ji-chu / lun-zhongguo-ge-ming-de-qiantu / soviet-socialist-economy。路径前缀 `../articles/<作者>/<slug>.html`。

## 4. 交付格式

每条研究线在自己的目录下产出：
- `_research/<线名>/entries.json`：**数组**，元素是上面 3.1/3.2/3.3 的对象（可分批追加，最后合并成一个合法 JSON 数组）。
- `_research/<线名>/evidence.md`：逐条列出 `id → 来源 URL → 本地 raw 文件 → 原文关键句（≤80 字）`，供 Lead 抽查。
- `_research/<线名>/report.md`：完成数、未完成/存疑项、需要 Lead 处理的事项（新国家键、新 camps.sources、口径问题）。

校验（必须自己跑通再报完成）：
```bash
node -e "const a=require('./_research/<线名>/entries.json');console.log('n=',a.length);a.forEach(e=>{if(!e.id||!e.title)throw new Error('bad '+JSON.stringify(e).slice(0,80))});console.log('ok')"
```
日历条目额外校验：`date` 匹配 `/^\d{1,2}月\d{1,2}日$/`、`year` 是数字、`desc` 长度 40—160、`category/nature` 在枚举内、`title` 不与既有 641 条重复（可用 `node -e` 载入 `data/history-events.js` 比对）。

## 5. 报告纪律

- 完成一批就更新 `report.md`，不要等全部做完。
- 拿不准的宁可不写，写进 report 的"存疑"节。
- 不修改别人的目录；不碰 `data/` 下任何文件。
