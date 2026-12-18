# 更新日志审计

> **性质**：事实账本（产品层①）。回答两件事：`data/updates.json` 里记的更新是否与仓库真实变更对得上；下次怎么用一条命令把它补齐。
> 页面入口见 [关于与更新日志](../pages/about/README.md)，数据源位置见 [数据源](../data/README.md)，写入口是 [`_tools/changelog.py`](../../_tools/changelog.py)。

## 一、维护流程（一条命令）

```sh
# 1) 看自上次更新以来还有哪些提交没进日志（默认取最新条目日期 +1 天起）
python -I _tools/changelog.py audit

# 2) 把审计表写回本文档「三、覆盖状态」（标记外文字与行尾不变）
python -I _tools/changelog.py audit --write

# 3) 追加一条更新：详情先写 markdown，工具负责转 HTML、排序、转义与校验
python -I _tools/changelog.py add --date 2026-12-20 --tag 新增 --id winter-update \
  --title "冬季更新" --desc "一句话说清访客能看到什么" \
  --detail-file _work/winter-update.md --commit abc1234 --commit def5678

# 4) 给已有条目补详情（不新增、不改标题与日期）
python -I _tools/changelog.py set-detail --id visual-upgrade --detail-file _work/visual-upgrade.md

# 5) 校验数据与页面契约
python -I _tools/changelog.py check
node _work/check-links.mjs
```

`add` / `set-detail` 是唯一的两条写入口：负责日期与 tag 校验、`detailId` 唯一性、同日同标题去重、详情 HTML 安全约束（禁 `<script>`、`on*=`、`javascript:`）、原子写与日期倒序。不要再手改 `data/updates.json` 的缩进与顺序，也不要往 `html/about/changelog-detail.html` 的 `getDetailedContent()` 里加新条目——那个对象只作为历史条目的回退。

## 二、审计口径

| 问题 | 口径 |
|---|---|
| 日期怎么定 | 优先取真实提交日期；无提交可挂的（基线入库、数据文件先于提交成形）取数据生成戳或文档落款，并在 §四 写明依据 |
| 什么算一条更新 | 访客能感知的变化优先。纯内部重构合并进它所服务的主题条目，不为每个 `refactor` 单开条目 |
| 内部工程提交放哪 | 挂到该主题条目的 `commits` 上。例：10-31 的 7 个 CSS/文档重构提交挂在「经典文库扩至 1288 篇」，导航文档同步挂在「导航可收起为悬浮球」 |
| 证据怎么留 | 每条日志用 `commits` 记录对应提交短 sha；无提交可挂的在 §四 写依据 |
| 未提交改动算不算 | 不算上线。工作区改动只在审计表末尾提示，等入库后再补日志并挂 sha |
| 历史条目改不改 | 不改。已发布的日期、数字、`detailId` 保留当时口径；后续变化另开新条目。只修坏标签、错误链接和给访客看的调试提示（见 §4.3） |
| `detail` 从哪来 | 新条目正文存进 `updates.json` 的 `detail` 字段；详情页优先渲染它，旧条目的手写 JS 详情继续保留作回退 |

## 三、覆盖状态

> 本节由 `python -I _tools/changelog.py audit --write` 生成，不要手改。下表是本次补记后的**全量对账**（2026-08-11 起）；日常维护直接跑默认 `audit`，只看最新条目之后的增量。

<!-- changelog:audit begin -->
> 生成于 2026-12-15 00:06 · 最新提交 b7e3ed1 · ✅ 已收录 / ⬜ 待收录

| 日期 | 提交 | 摘要 | 收录 |
|---|---|---|---|
| 2026-12-14 | b7e3ed1 | fix: 全站死链清零，修复苏联海报图库脚本语法错误 | ✅ |
| 2026-12-14 | a244b27 | fix: 修复导师页交互与图表依赖，清理列宁页死链 | ✅ |
| 2026-12-14 | db52897 | 更新内容：首页一屏改版、工具集与红歌资料、文档同步 | ✅ |
| 2026-11-22 | 0697773 | 更新内容（_research/raw 证据原文不入库；统一 LF 行尾） | ✅ |
| 2026-11-15 | 4567a83 | 更新内容 | ✅ |
| 2026-11-14 | fd7995f | 更新内容 | ✅ |
| 2026-11-08 | f78722c | 更新内容 | ✅ |
| 2026-11-07 | a3c2c96 | 更新内容 | ✅ |
| 2026-11-07 | 7653af8 | 更新内容 | ✅ |
| 2026-11-02 | 2eaaa32 | 更新内容 | ✅ |
| 2026-11-01 | 4bd52a9 | feat(puzzle): 资本主义与社会主义展览接入（soviet-jokes 模式） | ✅ |
| 2026-11-01 | 56614a2 | refactor(puzzle): 模块升级——新建 hub 门户，泳道图迁 theory-map 并清债 | ✅ |
| 2026-11-01 | f26dc40 | feat(gallery): 苏联笑话档案馆接入，趣闻拆分独立页 | ✅ |
| 2026-11-01 | bad7950 | 更新内容 | ✅ |
| 2026-10-31 | 369ebf2 | fix(nav): 拖拽悬浮球时自定义光标冻结 | ✅ |
| 2026-10-31 | dc2ec29 | fix(nav): 悬浮球只在收起态出现,并加弹出/离场动画 | ✅ |
| 2026-10-31 | bb6ce20 | fix(nav): stalin 星图适配导航收起态 | ✅ |
| 2026-10-31 | f9a3a02 | docs(nav): 同步导航收起/悬浮球与 ui 域持久化白名单说明 | ✅ |
| 2026-10-31 | f3f424a | chore: .zcode/ 工具状态目录加入 gitignore 并移出索引 | ✅ |
| 2026-10-31 | 4442952 | feat(nav): 导航栏可收起为可拖拽悬浮球 | ✅ |
| 2026-10-31 | 891075a | refactor(phase3补): mao-dun-lun.html 两个内联<style>合并下沉到 css/articles/mao-dun-lun.css(规则级等价验证通过) | ✅ |
| 2026-10-31 | f9e288c | docs(phase5a): 同步架构/色彩/模块文档至新的 CSS 目录约定与抽取结果 | ✅ |
| 2026-10-31 | 17ca877 | refactor(phase4): 模块 CSS 迁移到 css/<module>/ 子目录与 js/ 约定对齐(marxist/qingma/xiaocezi/yangbanxi/redify/gallery/masters),删除零引用的 booklet-style.css,更新 8 页引用 | ✅ |
| 2026-10-31 | 6dc6f76 | refactor(phase3): 12个>10KB页面的内联<style>原样下沉到 css/<module>/ 模块文件(toolkit/home/international/preferences/gallery/puzzle/rectify/experimental),纯搬运零样式改动 | ✅ |
| 2026-10-31 | 39188da | refactor(phase2.3): articles-detail.css/articles-index.css 裸 hex 接入 color-tokens 原子令牌(28处,值恒等替换) | ✅ |
| 2026-10-31 | ce7a323 | refactor(phase2.2): rectify 十页抽取公共样式 css/rectify/rectify-common.css(下载按钮10条全同+27条多数派版式规则),主题红接入 color-tokens;gorky-lenin/finland-war 的 article-meta 对齐多数派(+1rem),gorky 暗色 blockquote 获得样式(原缺失) | ✅ |
| 2026-10-31 | 3969102 | refactor(phase2.1): 导师五页内联样式抽取为 css/masters/masters-common.css,body[data-master] 变量取色,消除约60KB重复;重建比对验证零样式丢失 | ✅ |
| 2026-10-31 | 6ae9e49 | fix(phase1): 修复模板断链、移除文章页死脚本与死canvas、标记独立页与废弃模板 | ✅ |
| 2026-10-31 | f13f9ab | 基线:目录重构完成态快照(html/模块化+数据三层+css令牌体系),作为本轮修复的回退锚点,不推送 | ✅ |

未收录 0 / 共 29 条（自 2026-08-11 起）

工作区另有 92 个未提交改动，尚未进更新日志。
<!-- changelog:audit end -->

## 四、回填记录（2026-08-11 → 2026-12-14）

此前日志停在 2026-08-10，其后整段缺失。本次按提交、数据生成戳与文档记录补记 17 条，全部挂上 `commits`；2026-08-11 起的 29 个提交已全部有归属（见 §三）。

### 4.1 补记条目

| 日期 | `detailId` | 标题 | commits |
|---|---|---|---|
| 2026-08-20 | `tools-arsenal` | 武器库五工具成形 | `f13f9ab`（基线） |
| 2026-08-27 | `poetry-full` | 诗词全编 105 条上线 | `f13f9ab` |
| 2026-09-02 | `quotes-444` | 毛主席语录 33 章 444 条 | `f13f9ab` |
| 2026-10-31 | `articles-corpus-restructure` | 经典文库扩至 1288 篇 | `f13f9ab` 及 10-31 结构治理 8 个提交 |
| 2026-10-31 | `nav-collapse-ball` | 导航可收起为悬浮球 | `4442952` `dc2ec29` `bb6ce20` `369ebf2` `6ae9e49` `f9a3a02` |
| 2026-11-01 | `stalin-starmap-relations` | 斯大林星图：关系探索 | `bad7950` |
| 2026-11-01 | `soviet-jokes-archive` | 苏联笑话档案馆与趣闻独立页 | `f26dc40` |
| 2026-11-01 | `puzzle-hub-exhibit` | 理论拼图改门户，展览接入 | `56614a2` `4bd52a9` |
| 2026-11-02 | `site-icon-rectify` | 全站图标上线，正名正文数据化 | `2eaaa32` |
| 2026-11-08 | `dark-first-frame` | 暗色跳页不再白闪 | `a3c2c96` `7653af8` `f78722c` |
| 2026-11-14 | `marxist-five-mentors` | 马列体生成器大版本：五导师与溯源 | `fd7995f` |
| 2026-11-16 | `international-atlas-room` | 国际共运图房重制 | `4567a83` |
| 2026-11-22 | `page-refresh-p0` | 页面翻新：清掉占位与死链 | `0697773` |
| 2026-12-03 | `calendar-audit-624` | 日历整库过审：805 条净得 624 | `db52897` |
| 2026-12-14 | `home-one-screen` | 首页一屏改版：桌面端零滚动 | `db52897` |
| 2026-12-14 | `reading-music-materials` | 工具集资料包：书单 166 种与红歌 235 首 | `db52897` |
| 2026-12-14 | `dead-links-chart-poster` | 死链清零、图表自托管、海报页复活 | `a244b27` `b7e3ed1` |

8–10 月的条目没有对应提交（工作随 10-31 基线 `f13f9ab` 一次性入库），日期依据为：设计文档落款（8-15/8-16/8-20）、数据文件 `generatedAt`（8-27、9-02）、页面与目录规模对比（9—10 月只能给到月份，统一记在 10-31）。

### 4.2 历史详情补齐

以下 5 条此前没有详情，访客会看到空模板；现已用 `set-detail` 按各自 `desc` 与 PLAN 记录补齐，只整理既有事实，不改历史口径：

| `detailId` | 条目 | 补法 |
|---|---|---|
| `visual-upgrade` | 视觉交互全面升级 | 原有 desc 拆成分条 |
| `vercel-deploy` | 马列体生成器 Vercel 后端部署 | 保留原记录，追加「补记（2026-11-14）：线上代理未启用」 |
| `mao-lenin` | 列宁 / 毛泽东 Mentor 模块上线 | 原有 desc 拆成分条 + 入口 |
| `stalin` | 斯大林 Mentor 模块 + 架构重构 | 原有 desc 拆成分条 + 入口 |
| `articles-normalize` | 全站 29 篇经典文章规范化 | 原有 desc 拆成分条，并注明「29 篇」是当时口径 |

### 4.3 已处置的既有缺陷

| 缺陷 | 位置 | 处置 |
|---|---|---|
| 详情正文手写在页面 JS 里，新增条目必须改 HTML | `html/about/changelog-detail.html` 的 `getDetailedContent()` | 新增 `detail` 字段，页面优先读数据；旧条目保留回退 |
| 历史详情列表闭合标签写成 `<\li>`（浏览器渲染出多余字符） | 旧详情 5 处 | 更正为 `</li>` |
| `poetry` 详情链接指向不存在的相对路径 | 旧详情 1 处 | 改为 `../gallery/poetry.html` |
| 没有详情的条目显示「请在 getDetailedContent() 中添加详细内容」 | 兜底模板 | 改为中性访客文案，不再提示改源码 |

## 五、已知限制与待裁定

1. **8–10 月没有中间提交**：那段时间的工作随 10-31 基线一次性入库，条目日期只能按文档落款或数据生成戳定；`articles-corpus-restructure` 的「9—10 月」也只能笼统记到 10-31。
2. **日历对外数字**：数据文件经历过 631 → 641 → 822 → 624，文档里还出现过 756、805 等中间值。日志与详情统一写 **624 条**（2026-12-03 整库过审后），过程数「删 249 / 修 56 / 补 68」保留在详情里。
3. **08-10「Vercel 后端部署」与现状相反**：Vercel 实际未部署成功，`/api/translate` 无线上入口。旧条目的 `desc` 按「不改历史口径」保留，详情里追加了补记，2026-11-14 条目也说明了当前以本地/自建代理为准。`html/experimental/marxist-style.html` 仍硬编码休眠域名，是否改为同源或留空待所有者裁定。
4. **红歌 235 首是采集清单，不是可播放曲库**：页面上现有 17 首，`data/red-songs.json` 是采集与归档底账；条目详情已写明这一点，避免读成「站上能听 235 首」。
5. **约 90 项未提交改版尚未记入**（实时数见 §三 末尾）：文章库「档案馆」版式、海报页数据驱动重写、`js/site-data.js` 从 6 万余行改为按需加载、导师图表外置等仍在工作区（`git status`）。按口径不算上线，入库后再补一条并挂 sha。
6. **首页「武器库」瓦片仍是旧文案**：写作「Excel 生成 / 笔记整理 / 进度追踪 / 三项工具开发中」，与实际的五个工具不一致（`html/index.html`）。属于页面内容，未在本次改动，待所有者确认后改。
7. **文章库 `meta description` 仍写「30 篇正式译稿」**，而运行时统计按 1287 条目录计算（`html/articles/articles.html`、`js/articles-index.js`）；两个数字口径不同，属待修。
8. **详情安全依赖工具写入**：`add` / `set-detail` / `check` 会拦脚本注入，但手改 `data/updates.json` 可绕过。若仓库接 CI，建议把 `changelog.py check` 与 `node _work/check-links.mjs` 加进发布前门禁。
9. **markdown 子集有限**：只支持 `#/##/###`、空行分段、`- ` 列表、`**粗体**`、`` `代码` ``，以及指向站内相对路径或 http(s) 地址的链接；表格、引用块、原始 HTML 一律按文本转义。
