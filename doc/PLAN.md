# QmlmReader 编辑计划（PLAN）

> **性质**：产品层② 编辑计划。**只供项目所有者阅读与分派**；AI 接到任务后只负责执行并回来改状态格，不需要通读全表。
> 全局索引用 [README.md](README.md)；未竣工模块的进度在 [preparing/](preparing/)；过程知识与教训沉淀 [learnings.md](preparing/learnings.md)。
> 本文件是**干净表单**：完成 = 只改状态格；实施细节、踩坑记录一律不留在表内——出表进 learnings.md。

## 计划令牌（分类法）

**组判据**——每条任务必须归入且仅归入一个组：

| 组 | 判据 |
|---|---|
| A | 文档与事实同步（改文档本身、补索引、迁路径、知识提炼） |
| B | 令牌与约束治理（css 令牌体系、z-index、字体、断点） |
| C | 样式与页面收敛（页面/CSS 存量改造、内联治理） |
| D | 删除类决策（孤儿文件、遗留物处置） |
| E | 数据与方向性裁定（数据层、"做/不做"类决策） |
| F+ | 新域随时登记，登记后写入本表即为生效 |

**编号与状态规则**：
1. 编号只增不复用；新任务排入所属组的最小空号。
2. 状态机只有四种：⬜ 待办 ｜ 🔨 进行中 ｜ ✅ 完成（带日期）｜ 🔒 裁定结案（含"不做"决策，防重新讨论）。
3. 完成 = 只改状态格；备注格上限一句话。
4. 跨模块或涉公共层的任务入本表；模块私有小项写在模块 README，不入表。

## 当前任务

### A 文档与事实同步

| # | 事项 | 状态 | 备注 |
|---|---|---|---|
| A1 | 全库文档审计与权责矩阵成文 | ✅ 2026-11-06 | |
| A2 | 12 模块 README 补「权责边界」 | ✅ 2026-11-06 | |
| A3 | `_tools/check_docs.py` 事实快照脚本 | ✅ 2026-11-07 | 计数断言以脚本回填 |
| A4 | `lun-wo-guo-ge-ming` 补索引条目 | ✅ 2026-11-07 | |
| A5 | `soviet-socialist-economy` 迁 flat | ✅ 2026-11-07 | 精读层无层级例外 |
| A6 | `articleIndex` 整条复制全字段 | ✅ 2026-11-07 | |
| A7 | 马列体美术设计细拆，提炼 UI 技巧进学习层 | ⬜ | 素材：research/马列体/马列体生成器-美术设计.md |
| A8 | 文档三层结构落地（README/PLAN 拆分、preparing/、learnings.md） | ✅ 2026-11-07 | |
| A9 | 首页展厅内容映射与「还有哪些没做」登记成文 | ✅ 2026-11-19 | [preparing/home-hall-content-map.md](preparing/home-hall-content-map.md) |
| A10 | 学习层·资料目录落地：来源总账 / 可达性分档 / 三线来源地图 / 登记与许可 | ✅ 2026-11-20 | 知识进 [materials/](materials/README.md)（reachability/international/people/arts/registration）；缺口与批次留 [preparing/资料抓取-缺口与批次.md](preparing/资料抓取-缺口与批次.md)；B 档不阻塞主线 |
| A11 | 陈旧硬编码页面翻新：先修 P0（占位裸露/死链/漂移计数），再按清单推进 | 🟡 进行中 | 清单与判据见 [preparing/页面翻新-清单与计划.md](preparing/页面翻新-清单与计划.md)；扫描脚本 `_tools/research/audit-pages.cjs` |
| A12 | 红歌扩充到 235 首（+E 级泛红歌 87）+ 国外理论书单 80 种 + 本地音频归档管线 | 🔨 2026-11-27 | 清单 `data/red-songs.json`；[music.md](materials/music.md) §7 下载与归档；[foreign-marxism.md](materials/foreign-marxism.md) 80 种；被墙与人工清单 [blocked-sources.md](materials/blocked-sources.md)；批次见 [资料抓取-缺口与批次](preparing/资料抓取-缺口与批次.md) §7 |
| A13 | 更新日志补记（2026-08-11→12-14）并工具化：`_tools/changelog.py` + 审计账本 | ✅ 2026-12-14 | 见 [audit/README.md](audit/README.md)；补记 17 条、历史 5 条补详情；之后按「audit → add → check」维护 |

### B 令牌与约束治理

| # | 事项 | 状态 | 备注 |
|---|---|---|---|
| B1 | 排版/z-index 令牌落地 | ✅ 2026-11-06 | |
| B2 | theme-colors 暗色段全 var() 化 | ✅ 2026-11-06 | |
| B3 | style.css 旧别名淘汰标注 | ✅ 2026-11-06 | |
| B4 | 常规层等值色迁移 37 处 | ✅ 2026-11-07 | |
| B5 | 七门户大标题激活 | ✅ 2026-11-07 | 亮色显色统一留逐页设计 |
| B6 | z-index 常规层令牌化 | ✅ 2026-11-07 | |
| B7 | 字体栈收敛 19 处 | ✅ 2026-11-07 | |
| B8 | 断点收敛（存量） | 🔒 2026-11-07 | 裁定：不批量迁移，规则对新代码生效 |
| B9 | 表外色值归类 275 处 | ✅ 2026-11-07 | 待对齐 8 组留档 color-system.md §12 |

### C 样式与页面收敛

| # | 事项 | 状态 | 备注 |
|---|---|---|---|
| C1 | gallery 七页内联外置 | ✅ 2026-11-07 | |
| C2 | masters/downloads/about 内联外置 | ✅ 2026-11-07 | |
| C3 | articles 索引收敛至 SITE_DATA | ✅ 2026-11-07 | |
| C4 | main/search 公共兜底收敛 | ✅ 2026-11-07 | |
| C5 | conn-card 分类色归一 | ✅ 2026-11-07 | |
| C6 | 行内样式转类 661 处 | ✅ 2026-11-07 | 残余 408 处在范围外（articles 详情页为主） |

### D 删除类决策

| # | 事项 | 状态 | 备注 |
|---|---|---|---|
| D1 | 删除孤儿目录 `css/mentor/` | ✅ 2026-11-07 | |
| D2 | 删除孤儿数据 `data/masters/stalin/relations.json` | ✅ 2026-11-07 | |
| D3 | 删除顶级 `data/rectify-*.txt` ×7 | ✅ 2026-11-07 | |
| D4 | 删除 `.bak` 遗留物 ×4 | ✅ 2026-11-07 | |

### E 数据与方向性裁定

| # | 事项 | 状态 | 备注 |
|---|---|---|---|
| E1 | data/ 全量归属表入数据层 README | ✅ 2026-11-07 | |
| E2 | 双 manifest 保留 | 🔒 2026-11-07 保留 | 供导入/重建管线 6 脚本使用 |
| E3 | 阅读历史恢复：本地记录 + 可取消自动跳转 | ⬜ | 章节导航暂不调整 |
| E4 | 首页展厅：3D 烘焙方案作废，改「矢量骨架 + 栅格内容窗口」正立面 | 🔨 2026-11-19 | 试点在仓库外 `hall-pilot/`；内容映射与待办见 [preparing/home-hall-content-map.md](preparing/home-hall-content-map.md) |
| E5 | 马列体收尾推进：马/恩导师 → Vercel 代理试点 → 外部蒸馏落地 → 小件收尾 | 🔨 2026-11-13 | 五导师齐备；共享护栏/语气光谱/服务端同源已落地；五导师张力与底料已按本地原典语料考证；C1 片段要点（146/146）、溯源「去读原文」、78 篇论敌库、179 条议题库已落地（337+16+26+26 项校验通过）；Vercel 暂缓，改本地 `_tools/local_server.cjs` 调试（静态 + 本地 /api/translate，Key 走 env/`_local/deepseek.key`/页面个人 Key）；[preparing/马列体生成器-开发进度.md](preparing/马列体生成器-开发进度.md) |
| E6 | 小册子推进：直冲阶段 3 AI 装帧师，风格谱系三派先行 | ⬜ | 立意/产品层已定案 2026-11-08；[preparing/小册子-开发进度.md](preparing/小册子-开发进度.md) |
| E7 | 赛博样板戏推进：Prompt 禁则重写 + 骨架库等三批升级 | ⬜ | 立意已定案 2026-11-08；[preparing/赛博样板戏-开发进度.md](preparing/赛博样板戏-开发进度.md) |
| E8 | 万物皆可红立项：一键相机 + 劳动者显形，图像 API 选型实测后动工 | ⬜ | 立意/产品/技术层已定案 2026-11-08；[preparing/万物皆可红-开发进度.md](preparing/万物皆可红-开发进度.md) |
| E9 | 站点模块边界盘点：页面 → 模块 → 唯一入口 → 别名黑名单 | ⬜ | 先行文档、不动代码；耦合证据与建议顺序见 [preparing/home-hall-content-map.md](preparing/home-hall-content-map.md) §6 |
