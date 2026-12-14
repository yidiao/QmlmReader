# 可达性实测：两态、四档与复跑

> **性质**：学习层·资料（[materials/](README.md)）。回答"这个站现在能不能抓"。
> **实测时间**：2026-11-20 两个窗口（09:47 与 09:58–10:00），本机 Windows + Node 24，`_research/source-probe/probe-many.cjs`（10 s 超时、并发 6、不重试）。
> **重要**：可达性是**时刻相关**的，不是站点固有属性。本文任何一条都可能过期——**开工前先复跑 §6**。

## 1. 两态对照（同一批 URL，不同时刻结果相反）

| 代表站 | 09:47 窗口 | 09:58–10:00 窗口 | 判读 |
|---|---|---|---|
| `cpc.people.com.cn` / `12371.cn` / `gov.cn` / `qstheory.cn` / `xinhuanet.com` | 200 | **200（39–193 ms）** | A |
| `dswxyjy.org.cn` / `dangshi.people.com.cn` / `saac.gov.cn` / `chnmuseum.cn` / `81.cn` | 未测 | **200（74–345 ms）** | A |
| `cctv.com` / `tv.cctv.com` / `yangshipin.cn` / `bilibili.com` / `music.163.com` / `y.qq.com` | 200 | **200（73–511 ms）** | A（音视频只外链） |
| `kprf.ru` / `pcdob.org.br` / `cpim.org` / `sacp.org.za` / `pcp.pt` / `pce.es` / `rifondazione.it` / `dangcongsan.vn` | 未测 | **200（1.7–7.4 s）** | A（慢） |
| `rgaspi.su` / `rgaspi.info` / `iisg.amsterdam` / `osaarchivum.org` / `archives.gov` / `tass.ru` / `ria.ru` / `news.un.org` | 未测 | **200（0.8–4.1 s）** | A（慢） |
| `russiainphoto.ru` / `dailymirror.lk` / `hellenicparliament.gr` / `ypes.gr` / `libyaherald.com` | 200（russiainphoto）/ 未测 | **200（1.5–2.3 s）** | A |
| `marxists.org`（中/英全站） | 200 | **全部超时（10 s）** | **B 需挂代理** |
| `commons.wikimedia.org` / `archive.org` / `web.archive.org` / `zh.wikipedia.org` / `ru.wikipedia.org` / `wikidata` / `zh.wikisource.org` | 200（部分实测） | **全部超时** | **B** |
| `history.state.gov` / `solidnet.org` / `kke.gr` / `cpusa.org` / `granma.cu` / `cubadebate.cu` | 200（部分实测） | **全部超时** | **B** |
| `reuters.com` / `bbc.com` / `aljazeera.com` / `dw.com` / `theguardian.com` / `middleeasteye.net` | 未测 | **全部超时** | **B** |
| `pcf.fr` | 403 | 超时 | C |
| `monthlyreview.org` / `apnews.com` | — | **403（Cloudflare 人机验证）** | C |
| `jvpsrilanka.com` | — | **403 行政规则拦截** | C |
| `pflp.ps` | — | **502 DEV CLOUD** | C |
| `kcna.kp` / `tudeh.ir` / `cpp.ph` / `sis.gov.eg` / `election.gov.np` / `tap.info.tn` / `plakaty.ru` / `namoc.org` / YouTube | — | **连接失败（DNS/TLS 层）** | D |
| `hrono.ru` | 200 | 200 但**仅 395 字节空壳** | C（待复测） |
| `baike.baidu.com` | 200 但 1681 字节 | 未测 | C（只作线索） |

> 结论：**代理窗口期才 200 的一律按 B 处理**；403/502/空壳按 C/D，先找替代再谈抓取。

### 1.1 第三窗口：代理全开 + 模型同跑（2026-11-20 11:05–11:20，Lead 复测）

本轮所有者开**全局代理**（TUN），命令行 `curl`/`python` 直连即走代理（无 `HTTP_PROXY` 环境变量），**代理与模型同时可用**——此前「代理与模型不能共存」的约束至少在本窗口不成立，B 档可即时探测（批量仍建议窗口化）。

| 站 | 结果 | 判读 |
|---|---|---|
| `commons.wikimedia.org` / `upload.wikimedia.org` | 301→200；API 200（偶发 **429**） | B；下载限流：≤1 并发、3–5 s 间隔 |
| `archive.org`（`advancedsearch.php`） | 200 | B |
| `marxists.org/chinese` | 301→200，页面 **GB18030** 编码 | B；转码后入库 |
| `zh.wikisource.org` | 301→200 | B |
| `www.chineseposters.net` | 301→200（`/posters/*` 200） | **B，新增源**（结构化元数据） |
| `www.wikidata.org` / `openlibrary.org` | 301 / 200 | B；仅元数据线索 |
| `russiainphoto.ru` | 200 | A；许可待确认 |
| `www.loc.gov` | 页面 200，但 `?fo=json` **403** | **C**；换 HTML 或放弃 |
| `plakaty.ru` | **000**（DNS/TLS） | **D**；与 09:58 窗口一致 |

> 复跑：`node _research/source-probe/probe-many.cjs`，或单站 `curl -o /dev/null -s -w "%{http_code}" --max-time 12 <url>`；Commons API 带 `maxlag=5` 并限速。

### 1.2 第四窗口：无代理直连（2026-11-20 17:05–17:30，抓 M3/M4 时实测）

本轮**完全无代理**，只跑 `probe-many.cjs`（10 s 超时）与 `fetch.cjs`，结论以页面级 200 + 正文可读为准。

| 站 | 结果 | 判读 | 备注 |
|---|---|---|---|
| `tass.com` | 200 / 82 KB / 3.7 s | **A** | 同日 `tass.ru` 仅 1785 B（JS 壳）→ **塔斯社改走 `tass.com`** |
| `ria.ru` | 200 / 206 KB / 3.9 s | A | 俄新社 |
| `news.un.org/zh` | 200 / 146 KB / 4.4 s | A | 联合国新闻**中文版**可直接用 |
| `dangcongsan.vn` / `pcdob.org.br` / `pcp.pt` / `pce.es` / `cpim.org` / `kprf.ru` | 200 / 100–422 KB / 5–7 s | A（慢） | 越共/巴共/葡共/西共/印共（马）/俄共 |
| `sacp.org.za` | 200 一次、随后 `ERR` 连接超时 | A（不稳） | 单条重试 1 次；批量前先探 |
| `idcommunism.com` | 200 / 348 KB / 3.4 s | **A，本轮主力** | 英译聚合各党声明，**每条带原方立场**，适合做"时事档案"与"国别专题"线索 |
| `granma.cu` | 200 / 71 KB / 6.8 s | **A（修正：此前记 B）** | 古共机关报 |
| `solidnet.org` | 200 / 34 KB / 8.1 s | **A（修正：此前记 B）** | 共产党工人党国际会议 |
| `qstheory.cn` / `cssn.cn` | 200 / 124 KB / 5.5 s；200 / 268 KB / 12 s | A | 求是网、中国社会科学网（理论/国别研究文章） |
| `dangshi.people.com.cn`「英雄烈士谱」 | 200 / 15–33 KB | **A，M3 主力** | 见 §3 新增行 |
| `www.12371.cn/special/sflrw/` | 200 / 181 KB / 8 s | A | 英模人物长列表（196 条链接） |
| `www.workercn.cn` | 200 / 95 KB | A（弱） | 中工网首页**无工运史栏目**，暂无用 |
| `www.81.cn/yljnt/` | **404** | C | 中国军网"英烈纪念堂"路径已废，需另找 |
| `chinamartyrs.gov.cn` | **403 ACCESS DENIED** | C | 中华英烈网反爬 |
| `acftu.org` | 412 | C | 全总 |
| `yuhuatai.org` / `longhua` / `zgyd1921` | 超时 / 失败 | C | 雨花台、龙华、中共一大 |
| `xinhuanet.com/photo/` | 121 B 空壳 | C | 图片频道 |
| `search.people.cn` | 3370 B 空壳 | C | 人民网站内搜索不可编程 |
| `so.news.cn/getNews`（新华搜索 API） | **403** | C | 搜索接口关闭 |
| `people.com.cn/GB/historic/`（历史上的今天） | **403** | C | 老"历史上的今天"整站 403 |
| 百度 / 搜狗 / 中国搜索 / cn.bing / so.com | 验证码 / 纯 JS / 超时 | C/D | **无可用程序化搜索引擎**，入口只能靠站内栏目页与 hub 抽链 |

> 判读修正两条：`granma.cu`、`solidnet.org` 在无代理下已 200，**不必等窗口期**；反之 `tass.ru` 要换成 `tass.com`。

### 1.3 第五窗口：音视频下载实测（2026-11-27 13:00–13:20，无代理、代理波动）

本轮为"红歌本地归档"（[music.md](music.md) §7）实测下载链路，curl 单次探测，10 s 超时。

| 目标 | 结果 | 判读 | 备注 |
|---|---|---|---|
| `www.bilibili.com` 页面 | 302→200 / 1.6 s | A | 页面可开 |
| B 站 `api.bilibili.com/x/web-interface/view` | 200 / JSON `code:0` | **A（需 Cookie）** | **无 `buvid3` 时 412**；带上合成 `buvid3` 即通 |
| B 站 `search/type` | 200 / `code:0` | A（需 Cookie） | 可作为曲目解析入口 |
| B 站音频 CDN `*.bilivideo.com` | 200 但偶发 **HTTP 567 + 7 KB 伪 mp4** | 不稳 | 换码率/加 `Range` 可缓解；仍失败记 `too small` |
| `www.youtube.com` | 200 / 1.9 s；`yt-dlp -J` 成功 | **半可用** | 元数据/检索可用，**媒体流 403**（缺 PO token） |
| `archive.org` | 时 200（2.8 s）时 000 | 波动 | PD/CC 录音备用源 |
| `www.marxists.org` | 200 / 1.4 s | **A（修正：此前记 B）** | 本轮可直接读，可作经典文本存档来源 |
| `ci.nii.ac.jp` | 301 / 1.8 s | A | 日文书目 |
| `www.google.com` / `zh.wikipedia.org` / `en.wikipedia.org` / `worldcat.org` | 000 | **D（被墙）** | 见 [blocked-sources.md](blocked-sources.md) |
| `z-lib.gs` / `libgen.is` / `annas-archive.org` | 000 / 超时 | **D（被墙）** | 电子书一律人工 |
| `sovmusic.ru` / `y.qq.com` | 000 | **D（被墙）** | 歌词/录音人工 |

> 结论：**音视频下载走 B 站 API + curl（需合成 Cookie），YouTube 只作检索**；代理波动时脚本必须可续跑、可重试，失败分类见 music.md §7.5。被墙站点一律交人工（blocked-sources.md）。

## 2. 四档定义与纪律

| 档 | 定义 | 纪律 |
|---|---|---|
| **A 直连** | 不挂代理即 200（国内 <350 ms；境外 1.5–7.5 s 仍可用） | 随时可抓；慢站并发 ≤3、单站 ≤1 req/2 s |
| **B 需挂代理** | 代理窗口期 200，无代理超时 | 代理可用即可排（**2026-11-20 所有者拍板：B 档升为可排期**）；批量先落"待抓清单（URL+字段+配额）"、限速 ≤1 req/2–2.5 s；**不作唯一出处** |
| **C 反爬** | 403/502/空壳/地域拦截 | 换官方 RSS/API/镜像/转载；仍不行降级为"只记 URL 的线索" |
| **D 不可达** | DNS/TLS 层失败 | 视同不存在，用同类 A/B 站替代并在 evidence 注明"原目标已不可达" |

## 3. A 档清单（可直接开工）

| 站/入口 | 实测 | 能补什么 | 抓取单元 |
|---|---|---|---|
| [人物长廊](http://cpc.people.com.cn/GB/443712/443829/index.html)、[纪念回忆](http://cpc.people.com.cn/GB/443712/443830/index.html) | 200 / 80 ms | 中共人物传记线索、纪念文 | 篇 |
| [中国政要资料库](http://cpc.people.com.cn/GB/64162/394696/index.html) | 200 / 50 ms | 领导人简历（任职、生卒、履历） | 人 |
| [党史资料库](http://dangshi.people.com.cn/GB/234123/index.html) | 200 / 76 ms | 党章党纲/会议/文献/简史/**人物**/著作/纪念馆/书刊/音视频图集 分类检索 | 篇 |
| [先锋人物](http://dangjian.people.com.cn/GB/78694/index.html) | 200 / 154 ms | 英模/基层人物 | 篇 |
| [中央党史和文献研究院](https://www.dswxyjy.org.cn/) | 200 / 136 ms | 权威党史文献、[党史人物研究会](https://www.dswxyjy.org.cn/GB/427219/219041/index.html)、[ebook 文献选编](//ebook.dswxyjy.org.cn/) | 篇/册 |
| [共产党员网 12371](https://www.12371.cn/) · [地图](https://www.12371.cn/map/) · [党的历史](https://www.12371.cn/dsxx/) | 200 / 39–105 ms | 党史资料、先进典型 | 篇 |
| [求是网](https://www.qstheory.cn/) / [新华网](http://www.xinhuanet.com/) / [中国政府网](https://www.gov.cn/) / [中国军网](http://www.81.cn/) | 200 / 39–193 ms | 官方叙述、图片、英烈人物 | 篇/张 |
| [国家档案局](https://www.saac.gov.cn/)（[档案展览](https://www.saac.gov.cn/daj/dazl/lmlist.shtml)） | 200 / 345 ms | 档案展览、文献遗产、图片视频栏目 | 张/篇 |
| [中国国家博物馆](https://www.chnmuseum.cn/)（[藏品](https://www.chnmuseum.cn/zp/)、[展览](https://www.chnmuseum.cn/zl/)） | 200 / 312 ms | 藏品/展览说明（**只外链**） | 条 |
| [RGASPI](https://rgaspi.su/) · [全宗清单](http://rgaspi.info/fonds/) | 200 / 3.4 s | 苏俄人物个人全宗目录（马恩手稿、列宁传记文件、米高扬、奥尔忠尼启则、波格丹诺夫…）**目录非扫描** | 全宗/条目 |
| [IISG](https://iisg.amsterdam/nl/collecties/bladeren) / [Blinken OSA](https://www.osaarchivum.org/) | 200 / 2.7–4.1 s | 左翼与冷战档案目录（数字化程度不一） | 目录 |
| 各国党官网：kprf、pcdob、cpim、sacp.org.za、pcp.pt、pce.es、rifondazione.it、dangcongsan.vn、idcommunism.com、icmlpo.de | 200（1.7–7.4 s） | 组织现状、领导机构、党史、讣告、`asOf` 证据 | 页 |
| tass.ru / ria.ru / dailymirror.lk / hellenicparliament.gr / ypes.gr / libyaherald.com / news.un.org | 200（0.8–3.7 s） | 存疑条目定向补一手 | 篇 |
| **tass.com**（替代 tass.ru） / **news.un.org/zh**（中文） | 200 / 3.7 s、4.4 s | 俄官方通讯社；联合国中文新闻 | 篇 |
| **「为了民族复兴·英雄烈士谱」** [栏目页](http://dangshi.people.com.cn/GB/151935/418811/index.html)、[专题落地页](http://dangshi.people.com.cn/GB/151935/418811/418841/index.html) | 200 / 33 KB、15 KB | **普通人/无名者纪念一手**：每篇一人，含生卒、籍贯、事迹、牺牲经过、版次、记者；转载人民日报/新华社/光明日报 | 篇 |
| [12371 数风流人物](https://www.12371.cn/special/sflrw/) | 200 / 181 KB | 英模长列表（196 链接），可筛"牺牲/殉职"者 | 人物索引 |
| [「党史百年·天天读」](https://www.12371.cn/special/dsbn/index.shtml) | 200 / 154 KB / 6.5 s | **日页聚合**：每日一页，含该日期 1921—2021 各年条目；168 个日页全部可取（实测 168/168，4 并发约 6 分钟） | 日页 |
| [求是网](https://www.qstheory.cn/) / [中国社会科学网](https://www.cssn.cn/) | 200 / 5.5 s、12 s | 理论文章、世界社会主义与国别研究（写"深度专栏"素材的合规二手来源） | 篇 |
| idcommunism.com | 200 / 3.4 s | 各党声明英译聚合，**带原方立场**；时事与国别线索 | 篇 |
| **granma.cu** / **solidnet.org** | 200 / 6.8 s、8.1 s | 古共机关报；共产党工人党国际会议（IMCWP 历届文件） | 篇/届 |
| [russiainphoto.ru](https://russiainphoto.ru/) | 200 / 1.7 s | 1840–1999 俄国照片（**许可逐项确认**） | 张 |
| [ambientCG API](https://ambientcg.com/api/v2/full_json?type=Material&limit=5) / [Poly Haven API](https://api.polyhaven.com/assets?t=textures) | 200 / JSON | CC0 纹理 | 张 |

## 4. B 档清单（需挂代理）

| 站 | 价值 | 窗口期任务代号 |
|---|---|---|
| marxists.org（[中文文库](https://www.marxists.org/chinese/index.html)、glossary、history/international） | 共产国际历次代表大会、第一/第二国际、各国党历史文件、人物小传 | W1-1 / W1-2 / W1-3 |
| Wikimedia Commons + API | 宣传画/肖像/历史照片；**批量 + 许可元数据**最省力 | W1-6 |
| Internet Archive `advancedsearch.php` | 扫描本、PD 影片、海报集（带 `licenseurl`） | W1-6 |
| history.state.gov / FRUS | 冷战一手外交档案 | W1-4 |
| zh.wikisource | 中文原文（PD 文本） | W1-5 |
| 维基百科（中/俄）、Wikidata | 仅线索与基础字段（出生/逝世/任职） | 随 W1 |
| granma.cu / cubadebate.cu / kke.gr / cpusa.org / solidnet.org | 古巴/希腊/美国/共产党工人党国际会议 | W1-7 |
| reuters / bbc / aljazeera / dw / guardian | 英文交叉（不作唯一） | W1-4 |

## 5. C/D 档与替代

| 原目标 | 状态 | 替代 |
|---|---|---|
| `pcf.fr` | 403 | pce.es、rifondazione.it、pcp.pt 侧证；法共现状用 idcommunism/solidnet 转载 |
| `monthlyreview.org` / `apnews.com` | Cloudflare 人机 | 官方 RSS 或转载页；仍不行只作线索 |
| `jvpsrilanka.com` | 403 | dailymirror.lk + 斯里兰卡选举委员会 |
| `pflp.ps` | 502 | idcommunism.com、middleeasteye（B） |
| `kcna.kp` | DNS 失败 | kcna.co.jp（未测）或 un-news/tass 转述（须标"转述"） |
| `sis.gov.eg` / `election.gov.np` / `tap.info.tn` | DNS 失败 | news.un.org、hellenicparliament.gr、ypes.gr、dailymirror.lk |
| `hrono.ru` | 200 空壳 | 换子路径或 ru.wikipedia（B）；暂列 C 待复测 |
| `namoc.org` / `plakaty.ru` | DNS 失败 | chnmuseum.cn、russiainphoto、Commons（B） |
| YouTube / Mosfilm | 需代理（D） | 站内已有 B 站/央视外链替代 |
| `people.com.cn/GB/historic/`（历史上的今天） | 403 | 日历条目改用党史频道单篇 + 大事记；或 12371 党史 |
| `so.news.cn` / `search.people.cn`（搜索接口） | 403 / 空壳 | 无程序化检索；用栏目页 + `hub.cjs` 抽链 |
| 百度 / 搜狗 / 中国搜索 | 验证码 / 纯 JS | 不作检索入口 |
| `chinamartyrs.gov.cn` / `acftu.org` / `yuhuatai.org` / `longhua` / `zgyd1921` | 403 / 412 / 超时 | 纪念条目改用「英雄烈士谱」+ 地方党史网 |
| `www.81.cn/yljnt/` | 404 | 军网英烈栏目改路径待探；先用党网烈士谱 |

## 6. 复跑命令

```bash
# 逐站探测（结果落 _research/source-probe/probe-<tag>.tsv：ts name status bytes ms ctype finalUrl title|err）
node _research/source-probe/probe-many.cjs --list=_research/source-probe/intl-people.tsv --out=intl --conc=6
node _research/source-probe/probe-many.cjs --list=_research/source-probe/arts.tsv --out=arts --conc=6

# 找真实入口（抓枢纽页 + 抽链接 → _research/source-probe/hubs/）
node _research/source-probe/hub.cjs <name> "<URL>" "<链接过滤正则>"

# 单条内容级确认（8 次重试、落 html/txt/meta + sha256；GBK 页另存 .utf8.txt）
node _tools/research/fetch.cjs "<URL>" <outName> --chars=2000
```

**判读口径**：`status=ERR` + `aborted` ≈ 10 s 超时（按无代理处理）；`fetch failed` ≈ DNS/TLS 层（D 档）；403/502 单独记（C 档）；200 但 `bytes` 极小（<2 KB）或标题乱码 → 疑反爬/编码问题，需人工开页面复核。