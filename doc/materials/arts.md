# 文艺 · 来源地图（学习层·资料）

> **性质**：学习层·资料（[materials/](README.md)）。文艺展厅（海报/照片/肖像/音视频/书籍/纹理）的来源与存量现状。
> **规格、配额、管线**：[preparing/短言语料-迁移重构计划.md](../preparing/短言语料-迁移重构计划.md) §4.3–4.8（本文只引不抄）。
> **许可判定**：[registration.md](registration.md) §3；分层 L0/L1/L2 见同文 §2。

## 1. 存量与索引现状（2026-11-20 实测）

| 类别 | 现有文件 | 目标 | 索引/登记状态 |
|---|---|---|---|
| 中国宣传画 | 660 张（V01 100 + V02 514 + V03 46），`assets/posters` ≈1.2 GB | 660（不新增） | 无逐张来源/许可登记 |
| 苏联海报 | 201 张（10 类），`assets/soviet-posters` 66 MB | 201（可选 250） | 无逐张登记 |
| 照片页 | **0**（`PHOTO_FILES` 仅注释示例，`assets/photos/` 不存在） | 96（首批 48） | 页内代码，无 manifest |
| 人物肖像 | 0 | 40 | 无 |
| 音乐 | **17 首（页面）/ 9 条（索引）/ 34 链接** | 40（首批，见 [music.md](music.md)） | 页面有、索引无 8 首；清单已列 **235 首**（含 E 级泛红歌 87），本地归档见 music.md §7 |
| 视频 | 13 | 30 | `gallery.json` 仅 13 |
| 索引 | `data/gallery.json` 24 条 | 与页面一致 | **索引与真实消费量脱节**（页面另有 660 海报/444 语录/105 诗词/672 笑话） |
| 语料 | 语录 444（33 章）/ 诗词 105 / 笑话 672 / 趣闻 5 | 迁移至 corpus | 文本层归短言语料计划 |

体积硬约束：发布产物 ≈1.42 GB 已超 GitHub Pages 1 GB（`3d-hall-roadmap.md` P-1「阻断上线」），**先减重再新增**。

## 2. 来源地图（按类别）

| 类别 | A 档首选（今日实测） | B 档备选（代理窗口期） | 抓取单元 | 许可要点 |
|---|---|---|---|---|
| 中国宣传画（存量） | 站内已有 660 张 | chineseposters.net（结构化元数据：设计师/年代/出版社；版权需判）、中国美术馆/国博数字馆藏（只外链） | 张 | 现有口径沿用；新增优先 PD/CC；chineseposters 默认只 L0/研究引用 |
| 苏联海报（存量） | 站内已有 201 张 | Commons（`Soviet propaganda poster` 651 命中；分类 `Posters of the Soviet Union` 17 文件+8 子类）、chineseposters.net、plakaty.ru（**D 档**） | 张 | PD-RU 逐张判 |
| 历史照片 | [新华网图片](http://www.xinhuanet.com/photo/)、[中国军网](http://www.81.cn/)（图片/英模/军史）、[国家档案局](https://www.saac.gov.cn/)、[求是网](https://www.qstheory.cn/) | Commons、Internet Archive PD 影片图 | 张 | 官方媒体图注明来源；不下载原件 |
| 人物肖像 | 人民网人物长廊/政要库、国博藏品页（外链）、[russiainphoto.ru](https://russiainphoto.ru/) | Commons 肖像（PD/CC） | 张 | PD/CC 或官方媒体图 |
| 音乐 | [B 站](https://search.bilibili.com/all?keyword=)、[央视频](https://www.yangshipin.cn/)、[央视网](https://www.cctv.com/) | 网易云/QQ 音乐（**只外链**） | 链接 | 平台版权，不下载不托管 |
| 视频 | B 站、央视频、[CCTV 节目官网](https://tv.cctv.com/) | YouTube/Mosfilm（B/D）、IA PD 影片 | 链接 | 同上；失效记标题/UP 主/搜索词 |
| 书籍/画册 | 本地资料集（毛选 784 篇/马恩 80/列 173/斯 181，见短言语料 §4.8） | marxists、中文维基文库（B） | 篇 | 短引+出处；大 PDF 只本地 |
| 纹理/纸面 | [ambientCG API](https://ambientcg.com/api/v2/full_json?type=Material&limit=5)、[Poly Haven API](https://api.polyhaven.com/assets?t=textures) | Commons（B） | 张 | CC0 |

### 2.6 B 档实测库存（2026-11-20 代理窗口）

| 源 | 实测 | 可用量 | 许可/限制 |
|---|---|---|---|
| Wikimedia Commons | 文件搜索 `Chinese propaganda poster` **731**、`Soviet propaganda poster` **651**、`Mao Zedong portrait` **214**；分类 `Chinese propaganda posters` 40 文件+4 子类、`Cultural Revolution` 118+19、`Posters of the Soviet Union` 17+8 | 约 600–900 张可筛（含非海报杂项，需人工过） | `extmetadata` 自带 License/Artist/Date；只收 PD/CC；`upload.wikimedia.org` 429 限流 |
| Internet Archive | 命中 `soviet posters` **793**、`chinese propaganda posters` **175**、`soviet humor` **787**、`soviet jokes` **401** | 图集/扫描本为主；`24_soviet_posters_19_25` 标 PD Mark | 多数无 `licenseurl`→按"不明"只 L0/研究；借阅制书不下全文 |
| chineseposters.net | 站点 200；**sitemap 实测 5,833 条海报 URL**；列表页约 68 条/页；单页字段：标题（中英）/ 设计师 / 年代 / 出版社 / 图片 | 中国宣传画元数据最全的公开库（≈5,833 条），可补站内 660 张的「佚名/年代不详」 | **站点不持版权**（FAQ："We do not own the copyrights…user responsibility"）→默认只 L0/研究引用，不进 L1；图仅 **400–580 px**、≈100–270 KB；**实测经代理 25–30 s/条**，全量需 40 h+，只可按批精选 |
| LOC | HTML 200 / JSON **403** | 暂不可用（C 档） | 放弃或人工开页 |

> 用法：Commons 取图前先 `extmetadata` 判许可；Archive 只取 `licenseurl` 为 CC/PD 的项；chineseposters 只取元数据（设计师/年代/出版社），图不发布。

## 3. 存量处置（不联网也能做，先做）

1. **逐张登记** 660 + 201：`url / 来源页 / sha256 / bytes / license / 著者 / 馆藏`，同期生成 web（长边 ≤1600）+ thumb（≤480）。
2. **photos 页三步一起修**：`PHOTO_FILES` 改 manifest 消费 + `BASE` 从 `../assets/photos/` 改为 `../../assets/photos/` + 建目录；否则放图也不显示。
3. **建 `data/media-sources.json`**（字段见 [registration.md](registration.md) §1）。
4. **修 `gallery.json` 与页面脱节**：新抓的图必须同时进索引，否则等于没加。

## 4. 检索与去重顺序（每层够用就停）

站内清单 → 本地资料集 → A 档国内/境外可达站 → B 档代理清单。

去重：sha256 相同 → 合并；pHash 近似（翻拍/重复扫描）→ 保留最清晰一张，其余登记为同源；标题/文件名归一防重复入库。

## 5. 待补（含平行会话槽位）

- **红歌清单已落盘**（2026-11-27）：[music.md](music.md) —— **235 首**（A 40/B 63/C 29/D 16/E 87 泛红歌）+ 平台来源地图 + 检索校验登记流程 + **§7 本地归档下载**（`_tools/media/fetch_songs.cjs`，记录 `data/red-songs-archive.json`）；机器可读版 `data/red-songs.json`，表格由 `_tools/media/gen_song_doc.py` 生成。红歌批次按 [music.md](music.md) §5 执行。
- **阅读书单已落盘**（2026-11-27）：[reading.md](reading.md) —— 86 种，补齐艾思奇、徐禾、李达等理论工作者专著；对应 toolkit 页 §三"进阶书单"。
- **gallery 重构文档已落盘**（2026-11-20）：[preparing/短言语料-迁移重构计划.md](../preparing/短言语料-迁移重构计划.md) §4 资料层——存量盘点、L0/L1/L2、配额、管线、验收；本文件只引不抄。
- `doc/media/README.md` + `_tools/check_media.py`（计划 R3）未建，manifest 字段目前只在本目录 [registration.md](registration.md) 有草案。
- 861 张海报的逐张许可：苏联侧按 PD-RU 逐张判，中国侧沿用现状并标"馆藏/画册扫描，权利人不明"。
- `russiainphoto.ru` 项目页未明示许可条款，需人工确认后再定能否进 L1（当前按"许可待确认"处理）。