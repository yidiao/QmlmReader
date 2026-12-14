# 登记、许可与抓法（学习层·资料）

> **性质**：学习层·资料（[materials/](README.md)）。管"抓回来怎么落、怎么登记、能不能发布"。
> **不管**：抓哪个站（→ [international.md](international.md) / [people.md](people.md) / [arts.md](arts.md) / [reachability.md](reachability.md)）、批次排期（→ `preparing/资料抓取-缺口与批次.md`）。

## 1. 七处登记口（各归其位，不互相替代）

| 登记处 | 用于 | 字段 | 权威文档 |
|---|---|---|---|
| `data/international/atlas.json` → `sources[id]` | 事件/组织/专题 | `title / url / kind / date` | `国际共运图房-数据层任务书.md` |
| `data/international/atlas.json` → `camps.sources[id]` | 截面/国家分期 | 同上 | 同上；**两套注册表绝不混用** |
| [assets/international/SOURCES.json](../../assets/international/SOURCES.json) → `literature.institutions` | 文献机构清单 | `name / url / kind / 用途` | 该文件 + `日历史实来源对照.md` |
| `data/international/memorials.json`（2026-11-20 建） | 纪念条目（M3） | `id / name / years / place / identity / desc / quote / quoteKind / excerpt / source{outlet,date,page,url,sha256,local}` | [international.md](international.md) §6 |
| `data/international/news.json`（2026-11-20 建） | 时事档案（M4） | `id / date / title / tag / desc / stance / source{outlet,url,local,sha256} / quoteOriginal` | 同上；**每条必须带 `stance` 观察立场** |

> 页面消费方式：`memorials.json` / `news.json` 不直接 fetch，先由 `node _tools/atlas-batch/emit-web-data.cjs` 生成为 `js/international/{memorials,news}-data.js`（`window.__MEMORIALS__` / `window.__NEWS__`），页面再由 `js/international/archive-render.js` 追加渲染。改完 JSON 必须重跑 emit，否则页面看不到新条目。
| `data/media-sources.json`（2026-11-20 建；**manifest 归资料账本**） | 每张媒体 | `libraryRel / file / sha256 / bytes / url / publisher / license / author / retrievedAt` | 本文件（R3 `doc/media/README.md` 只写管线与校验，不另立登记口） |
| `data/red-songs-archive.json`（2026-11-27 建） | 每首红歌的**本地音频存档** | `id / title / tier / status / rel / bytes / sha256 / duration / platform / url / page_title / uploader / fetchedAt / lastError` | [music.md](music.md) §7（下载与归档） |
| `data/red-songs-sources.json`（2026-11-27 建） | 红歌**显式来源**（页面已上架版本的 B 站 BV） | `byId[id] / byTitle[title] → [{bvid,label,url}]` | 同上；由 `_tools/media/extract_song_sources.cjs` 从 `music.html` 抽取 |
| `_research/raw/*.meta.json` | 原始证据 | `url / status / bytes / fetchedAt / sha256` | `_tools/research/fetch.cjs` 自动写 |

人物线的 `sourceIds` 必须指向以上任一登记项（现状 14 条全是站内 href，是要修掉的缺口）。

## 2. 存储三层（沿用短言语料 §4.3，不重复其细则）

> **2026-11-20 起**：L2 实体文件存**外部资料库** `D:/AI Pj/金星与赤旗-资料集/短言语料-素材/`（所有者指定，不污染原结构、不随 git），仓库只留登记表；登记项用 `libraryRel` 指回库内相对路径，`file` 为库内绝对路径。
>
> **2026-11-27 起（所有者拍板）**：**音视频也可以进 L2 个人存档**——红歌音频下载到 `D:/AI Pj/金星与赤旗-资料集/音乐/红歌/<tier>/<id>_<歌名>.m4a`，manifest 记在 `data/red-songs-archive.json`。**发布侧仍是 L0**：页面只放出链接，不托管、不外链本地文件、不把音频放进 `assets/`。判断口径见 §3。

| 层 | 放什么 | 进 git / 发布 | 规则 |
|---|---|---|---|
| **L0 外链** | 视频、音频、整本书、商业版权图 | 只存链接与元数据 | **页面侧**不托管、不转存（个人 L2 存档另计，见下行） |
| **L1 Web 资产** | 展厅图、卡片封面、缩略图、语料配图 | ✅ | 长边 ≤1600、单张 ≤250 KB；thumb ≤480、≤60 KB |
| **L2 本地存档** | 扫描原图、母版、zip、大 PDF、**音视频个人存档** | ❌（`_local/` 已 ignore；音乐存外部库） | manifest 记 sha256/bytes；换机靠本地备份；**不对外提供下载、不部署到 Pages/Vercel** |

体积硬约束看 [短言语料 §4.3/§4.6](../preparing/短言语料-迁移重构计划.md)；当前发布产物 ≈1.42 GB 已超 GitHub Pages 1 GB，先减重再新增。

## 3. 许可四档

| 档 | 判定 | 处置 |
|---|---|---|
| **PD 公有领域** | 作者逝世 70 年+（俄）/ 1929 年前出版（PD-RU）/ 明确标注 PD | 可进 L1；仍记来源 |
| **CC** | Commons `extmetadata.LicenseShortName` = CC0 / CC-BY(-SA) | 可进 L1；必须署名 + 许可链接 |
| **官方媒体图** | 人民网/新华/央视/军网/党史网等 | 学习研究展示口径 + 注明来源；不下载原件、不商用、不批量镜像 |
| **不明 / 商业 / 平台** | 馆藏扫描、B 站/网易云/QQ 音乐、无 `licenseurl` 的 Archive 项 | **发布侧只 L0 外链**；个人学习存档可进 L2（不发布、不托管、不二次分发） |

补充：苏联宣传画按 PD-RU 逐张判（不能整批默认）；中国宣传画现有 660 张沿用现状、新增优先 PD/CC；档案目录（RGASPI/IISG/OSA）可作目录级引用，数字化件版权另计；复用第三方素材包走根 `THIRD_PARTY_NOTICES.md` + 代码头注 + 页脚署名三条（[learnings.md](../preparing/learnings.md) 第 68 条）。**chineseposters.net** 站点自述「不持版权、用户自负」→ 按「不明」档处理，只 L0/研究引用；**LOC** JSON 403（C 档），不作来源。

## 4. 抓法与编码

| 环节 | 做法 | 工具 |
|---|---|---|
| 探测 | 10 s 超时、并发 6、结果 TSV | `_research/source-probe/probe-many.cjs` |
| 发现入口 | 抓枢纽页 + 抽 `<a>` | `_research/source-probe/hub.cjs` |
| 内容抓取 | 8 次重试、落 html/txt/meta（含 sha256） | `_tools/research/fetch.cjs` |
| 批量合并 | patch 脚本 → dry-run → 合并 → 校验 | `_tools/atlas-batch/*.cjs` |
| 速率 | ≤1 req/2 s、看 robots、不绕付费墙、失败 3 次放弃 | — |
| 去重 | sha256 相同 / pHash 近似 / 标题文件名归一 | 待补 `_tools/media/` |
| 红歌下载 | B 站：合成 `buvid3` Cookie 调 `view→playurl(fnval=16)` 取 dash 音频，`curl` 带 `Referer` 下载；YouTube：`yt-dlp`（媒体流常 403，失败即记）；每首间隔 ≥2 s | [`_tools/media/fetch_songs.cjs`](../../_tools/media/fetch_songs.cjs) |
| 下载续跑 | `data/red-songs-archive.json` 里 `status=ok` 且文件 size 相符即跳过；失败记 `lastError` 分类 | 同上；报告见 [music.md](music.md) §7 |

**GBK/GB2312 坑**：dangshi 系老页（如"党史百年"）直接按 UTF-8 读会乱码，需 `TextDecoder('gbk')` 另存 `.utf8.txt`，引用时两版并存。先例：`_research/calendar-1940s/evidence.md`、`_research/events/evidence.md`。

**短引纪律**：引用 ≤80–100 字并加引号；不整段转载；`kind` 写清性质（历史原文 / 政府报告 / 新闻 / 研究 / 组织自述 / 百科线索）。

## 5. 引用完整性校验（提交前必跑）

```bash
# 两套注册表分别查（section 只能用 camps.sources）
node -e "
const d=require('./data/international/atlas.json');const miss=[];
const reg={top:d.sources,camps:d.camps.sources};
for(const [n,r] of Object.entries(reg)) for(const e of (n==='top'?[...d.events,...d.organizations]:[...d.camps.snapshots,...d.camps.states]))
  for(const s of (e.sources||[])) if(!r[s]) miss.push(n+' '+e.id+' -> '+s);
console.log('missing refs:',miss.length,miss.slice(0,10));
"

# 计数对齐（SOURCES.json ↔ atlas.json ↔ 日历）
node _tools/atlas-batch/reconcile-sources.cjs
node _tools/atlas-batch/merge-atlas.cjs --dry
node _tools/atlas-batch/merge-calendar.cjs --check

# 纪念/时事：引文逐字校验 + 重建（不命中即 exit 1，防止编造引文）
node _tools/atlas-batch/build-memorials.cjs      # data/international/memorials.json
node _tools/atlas-batch/build-news.cjs           # data/international/news.json
node _tools/atlas-batch/gen-memorial-evidence.cjs # _research/memorial-m3/evidence.md

# 日历补条（两个批次同一脚本，--src 指entries/curated）
node _tools/atlas-batch/patch-calendar-2026.cjs --src=_research/calendar-2026/entries.json --dry
node _tools/atlas-batch/patch-calendar-2026.cjs --src=_research/calendar-dsbn/curated.json
node _tools/atlas-batch/merge-calendar.cjs --check   # 期望 IDENTICAL
```

**逐字校验口径**：`memorials.json` 的 `excerpt`/`quote` 必须是对应 `_research/raw/<file>.txt` 的子串（空白与中英文引号归一后比较）；`news.json` 的 `quoteOriginal` 取自原文首段。构建脚本内置断言，改文案后重跑即可。

## 6. 落库前自检五问

1. 这条事实/这张图的**原始页**打开过吗（不是二手转述）？
2. 登记到正确的口了吗（事件用 `sources`、截面用 `camps.sources`、图用 media manifest）？
3. 许可判定是哪一档？不明的是否已降为 L0？
4. `kind` 写清了来源性质吗？争议事实有两个独立源吗？
5. 引用完整性脚本 0 缺吗？