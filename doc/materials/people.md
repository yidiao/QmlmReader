# 人物 · 来源地图（学习层·资料）

> **性质**：学习层·资料（[materials/](README.md)）。人物星图的**外部来源**地图与字段映射。
> **现状**：只有斯大林一个局部恒星系（[js/mentor/stalin/stellar-data.js](../../js/mentor/stalin/stellar-data.js)：56 实体 / 112 关系 / 14 条 source）；**14 条 source 全部指向站内文章**（biography/rectify），没有任何外部传记、档案或党官网出处——这是人物线最硬的缺口。
> **字段与等级定义**：[preparing/people-starmap-plan.md](../preparing/people-starmap-plan.md)（本文不重复）。

## 1. 来源地图

| 能力 | 来源 | 提供什么 | 档 |
|---|---|---|---|
| 中共人物生平 | [人物长廊](http://cpc.people.com.cn/GB/443712/443829/index.html) + [纪念回忆](http://cpc.people.com.cn/GB/443712/443830/index.html) | 生平叙述、纪念文、评价 | A |
| 领导人任职履历 | [中国政要资料库](http://cpc.people.com.cn/GB/64162/394696/index.html) | 任职时间线（结构化最好用） | A |
| 党史人物分类 | [党史资料库·人物](http://dangshi.people.com.cn/GB/234123/index.html) | 领袖/党和国家领导人/元帅等分类与条目 | A |
| 人物研究编研动态 | [中国中共党史人物研究会](https://www.dswxyjy.org.cn/GB/427219/219041/index.html) | 《中共党史人物传》书目与传主线索（**书目非全文**） | A |
| 苏俄人物档案 | [RGASPI 全宗清单](http://rgaspi.info/fonds/) | 个人全宗存在性、传记文件、照片文件类别（**目录级**） | A |
| 国际共运人物档案 | [IISG](https://iisg.amsterdam/nl/collecties/bladeren) / [Blinken OSA](https://www.osaarchivum.org/) | 运动档案目录 | A |
| 组织内人物 | 党官网（kprf/pcdob/cpim/sacp/pcp-pt/pce-es/rifondazione/dangcongsan/idcommunism） | 现任领导、讣告、纪念文（`asOf` 证据） | A |
| 人物事件时点 | tass.ru / ria.ru / news.un.org | 苏联/俄国人物事件、国际讣告 | A |
| 人物小传（外部） | marxists.org glossary / `archive/<name>/bio` | 各国领袖与理论家小传 | **B** |
| 基础字段 | Wikidata SPARQL、ru.wikipedia | 出生/逝世/任职（**不作立场出处**） | **B** |
| 原文与文集 | zh.wikisource、marxists 文库 | 自述、书信、演讲 | **B** |
| 肖像 | Commons（PD/CC）；官方媒体图（注明来源） | 头像/历史照片 | A（官方）/ **B**（Commons） |

## 2. 字段映射（贴现有数据结构，便于直接落库）

实体（`stellar-data.js` 已有，可直接复用）：
`id / name / kind / years / activeFrom / activeTo / group / celestialType / size / nebula / summary / organizations[] / events[] / sourceIds[] / lifecycle / legacyIds[] / reviewStatus / perspectiveNote`

关系：
`source / target / type / label / period / strength / controversy / sourceIds[] / reviewStatus / coneRole`

`sourceKinds` 三类（历史记录 / 作者判断 / 历史戏剧化）继续用；新增外部来源时在 `sourceIds` 里指向 `data/materials` 登记项或模块 sources 注册表，**不要再新增纯站内 href**。

## 3. 关系证据怎么来

- 同时代党决议、代表大会记录（marxists，B 档）。
- 回忆录、书信、档案（RGASPI 全宗目录可指认存在，内容需到馆）。
- 纪念文集与生平（人物长廊、纪念回忆）。
- **每条关系至少 1 条 `sourceIds`**；方向（谁影响谁）必须有文献明确表述，同框/同期不算。
- 争议关系标 `controversy: true`，`perspectiveNote` 写清双方说法（先例：托洛茨基—斯大林、毛—王明）。

## 4. 核验口径

- 生卒年：两个独立来源一致；农历/俄历换算要注明。
- 任职时间：以政要资料库/党官网为准；组织自述与官方叙述冲突时并列。
- 分组/等级（S/A/B/C/D）是**编辑判断**，不是史实：写进 `reviewStatus` 并说明依据（影响力、文献量、争议度）。
- 肖像：只用 PD/CC 或官方媒体图（注明来源）；不用来路不明图。

## 5. 已知边界

- 《中共党史人物传》全文不可在线获取（仅书目/编研动态），不要把书目当传记内容引用。
- RGASPI/IISG/OSA 是目录：只能证明档案存在，扫描件需申请或到馆。
- 人物线目前没有全局 `people.json`：落点是待所有者拍板的决策（见 plan §5），在定之前新增数据只能继续内联进 `stellar-data.js`。
- 首批 60 人（S 10 / A 25 / B 25）的名单与批次在 plan §2（P1）。