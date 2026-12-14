# 资料层 · 来源总账（学习层）

> **性质**：学习层（与 [design-tokens.md](../preparing/design-tokens.md)、[color-system.md](../preparing/color-system.md)、[learnings.md](../preparing/learnings.md) 同级），跨模块共享的**外部来源知识库**——记录"哪个机构/档案/媒体能提供什么、现在能不能直连、许可怎么判、抓回来怎么登记"。
> **给谁看**：所有者 + 接手 AI。**开工查、抓前查、登记时查**。
> **不负责**：缺口排期与批次（→ [preparing/资料抓取-缺口与批次.md](../preparing/资料抓取-缺口与批次.md)）；数据契约（→ 各模块任务书）；页面与视觉（→ 模块 README）。

## 1. 三步用法

1. **要补某条史实、某张图** → 先看本目录对应线的来源表（[international.md](international.md) / [people.md](people.md) / [arts.md](arts.md)），再到 [reachability.md](reachability.md) 查该站是 **A 直连**还是 **B 需挂代理**。
2. **抓到了** → 按 [registration.md](registration.md) 登记（五处登记口，各归其位，不互相替代）。
3. **判能不能发布** → [registration.md](registration.md) §3 许可四档；拿不准的只做 L0 外链。

## 2. 目录索引

| 文件 | 内容 | 何时读 |
|---|---|---|
| [reachability.md](reachability.md) | 2026-11-20 四窗口 + 2026-11-27 音视频下载窗口实测；A/B/C/D 四档定义、各档清单、复跑命令 | 任何抓取开工前 |
| [international.md](international.md) | 国际共运：党史机构、档案库、组织官网、文献机构、存疑条目定向源 | 补事件/组织/国家简介/日历条目 |
| [people.md](people.md) | 人物：传记入口、档案全宗、肖像、关系证据、字段映射 | 补人物档案与关系 |
| [arts.md](arts.md) | 文艺：宣传画/照片/肖像/音视频/书籍/纹理的来源与存量现状 | 补图、补媒体、排减重 |
| [music.md](music.md) | 红歌：**235 首**采集清单（A/B/C/D/E 五级，E 为泛红歌）+ 平台来源 + 检索校验登记 + **本地归档下载**（§7） | 补歌、排红歌批次、下载归档 |
| [reading.md](reading.md) | 阅读书单：原典/中国化/理论工作者/文艺音乐史/文学底本/拓展，86 种含版本与读法 | 补书、写文章找依据 |
| [foreign-marxism.md](foreign-marxism.md) | 国外马克思主义 80 种（阿尔都塞学派/西马/英美/苏俄/东欧日本/第三世界/文艺音乐）+ 中译可得性 + 三条路线 | 补理论深度、找对读文本 |
| [blocked-sources.md](blocked-sources.md) | 2026-11-27 被墙清单（Google/维基/zlib/libgen/sovmusic）+ 人工下载交接规范 | 下载失败、被墙时 |
| [registration.md](registration.md) | 五处登记口、L0/L1/L2 分层、许可四档、抓法工具与编码坑 | 抓取与落库时 |
| [../preparing/资料抓取-缺口与批次.md](../preparing/资料抓取-缺口与批次.md) | 三线缺口实测数字 + 批次表 + 验收 + 待拍板 | 排期时（会过期，非知识） |

## 3. 来源五类（判断一个新站该归哪类）

| 类型 | 代表 | 提供什么 | 引用口径 | 注意 |
|---|---|---|---|---|
| **党史/国史机构** | 共产党员网 12371、中央党史和文献研究院、人民网党史资料库/政要资料库/人物长廊、国家档案局 | 中共党史文献、人物生平、任职履历、档案展览 | 直接引页 + 版本日期 | 官方叙述，注明"官方党史口径" |
| **档案馆** | RGASPI（俄）、IISG（荷）、Blinken OSA（匈/美）、国家档案馆（美） | 全宗目录、档案条目、部分数字化件 | **目录级**引用（"存在该全宗"），不冒充全文 | 目录≠扫描；扫描需申请/到馆 |
| **当事组织官网** | kprf.ru、pcdob、cpim、sacp、pcp.pt、pce.es、dangcongsan、idcommunism、icmlpo | 组织现状、领导机构、党史自述、讣告 | 标 `kind: 组织自述` + `asOf` 页面日期 | 立场文本，不作中立结论 |
| **媒体/图片库** | 新华网、中国军网、央视/央视频、求是网、russiainphoto | 历史照片、新闻、纪录片、音视频 | 注明来源与日期；只存 web 版 | 官方媒体图 ≠ 公有领域 |
| **文本/工具平台** | marxists.org、中文维基文库、Commons、Internet Archive、B 站/网易云/QQ 音乐、ambientcg/Poly Haven | 经典原文、扫描本、PD/CC 图、音视频、CC0 纹理 | 原文短引 + 出处；媒体只外链 | 平台版权 ≠ 内容许可，逐个看许可字段 |

> 百科（含维基百科、百度百科）**不属于以上任何一类**：只作线索，不作唯一出处（沿用 `_research/BRIEF.md` §1 与研究纪律）。

## 4. 现在哪里还有来源知识（分散处，别重复造）

| 位置 | 内容 | 与本文档的关系 |
|---|---|---|
| [assets/international/SOURCES.json](../../assets/international/SOURCES.json) | 底图 + `literature.institutions`（10 个文献机构，含 kind/policy） | **登记实体**，本目录只解释用法 |
| [data/international/atlas.json](../../data/international/atlas.json) | `sources` 107 条 / `camps.sources` 50 条 | **登记实体**，两套不可混 |
| [preparing/日历史实来源对照.md](../preparing/日历史实来源对照.md) | 国际共运来源审计（48 截面/76 事件/24 组织/57 分期/756 日历的来源与存疑清单） | 同域审计记录；**建议后续迁入本目录**，涉及多处引用，暂不动 |
| [preparing/短言语料-迁移重构计划.md](../preparing/短言语料-迁移重构计划.md) §4 | 文艺线资料层规格、存储三层、配额、许可、管线 | 本目录 [arts.md](arts.md) 只引不抄 |
| `_research/BRIEF.md` §2 | 研究线可达性清单（2026-11-19 旧口径） | **已由 [reachability.md](reachability.md) 取代** |
| `_research/*/evidence.md` | 逐条 URL → 本地 raw → 原文句 | 最细的**证据层**，不迁入 doc（随研究线归档） |

## 5. 纪律（五条）

1. **可达性随时间变**：不凭任何文档断言"某站可用/不可用"，开工前按 [reachability.md](reachability.md) §6 复跑。
2. **每条事实一个可核原始页**；争议事实两个独立来源；日期核不到日就退到年月（`_research/BRIEF.md` §3）。
3. **B 档不排 P0**：需挂代理的源只做"代理窗口期批量"，且不得作为某条事实的唯一出处。
4. **登记先于入库**：未登记的来源不进 `sources`/manifest；引用完整性用脚本查（[registration.md](registration.md) §6）。
5. **不越权**：本目录只写来源知识，不改 `data/`、不改页面、不写批次（批次进 PLAN / preparing）。

## 6. 维护与待补（含平行会话槽位）

| 项 | 状态 | 需要谁 |
|---|---|---|
| 文艺线 gallery 重构文档（图位清单、来源映射、模块重构范围） | **已落盘** 2026-11-20 → [preparing/短言语料-迁移重构计划.md](../preparing/短言语料-迁移重构计划.md)（§4 资料层：存量盘点/规格/配额/管线/验收；M 线媒体 + T 线文本） | 已完成；[arts.md](arts.md) 只引不抄 |
| `doc/media/README.md` 媒体规范（manifest 字段、缩略图管线、`_tools/check_media.py`） | 计划 R3，未建 | ✅ 已拍板（2026-11-20）：manifest 归**资料账本**（`data/media-sources.json`，字段见 [registration.md](registration.md) §1）；本文件只写管线与校验 |
| 861 张海报（660 中国 + 201 苏联）逐张来源与许可 | 0 登记 | 批次 B0 |
| 人物线外部来源（现 14 条全是站内 href） | 空 | 批次 P1 + [people.md](people.md) |
| B 档代理窗口期清单 | 已列，未执行 | 批次 W1 |
| `preparing/日历史实来源对照.md` 是否迁入本目录 | 待定 | 所有者（迁则同步改引用） |

## 7. 本次梳理记录（2026-11-20）

- **问题**：此前把"抓取来源与建议"整份放在产品层③ `preparing/`，等于把**长期知识**（有哪些源、能不能连、许可怎么判）当成了**一次性计划**；学习层则只有规范与经验笔记，没有资料位。
- **处置**：新建本目录承载知识，`preparing/` 只留缺口与批次（[资料抓取-缺口与批次.md](../preparing/资料抓取-缺口与批次.md)）；`doc/README.md` 三层地图补"学习层·资料"一行。
- **发现的其它摆放问题（未擅自改动）**：① `preparing/日历史实来源对照.md` 是来源审计、不是筹备计划；② `短言语料` §4 里混着资料层规范，属"计划里装规范"——2026-11-20 已补"来源知识查 materials、本 §4 只留规格"的边界；③ 平行会话的 gallery 重构文档**已落盘**（→ §6 首行）；④ `doc/pages/home/3d-hall-roadmap.md` 等 3 行"已迁移"桩页本身是正常去重，不是缺陷。
- **顺手修掉的断链（全库 69 个 md、160 条内部链接已 0 缺失）**：`pages/experimental/research/README.md` 指向 `learnings.md` 多了一级；`青马`、`马列体` 两个桩页指向 `preparing/` 少了一级；`国际共运图房-数据层任务书.md` 的 `keywords[](可选)` 会渲染成空链接，已改全角括号。
- **复跑校验**：`node _research/source-probe/linkcheck.cjs`（全库内部链接）与 `doccheck.cjs`（表格列数/围栏配对）。