# 外网受阻清单与人工下载交接（学习层·资料）

> **性质**：学习层·资料（[materials/](README.md)）。回答"哪些站现在抓不到、需要人工、抓到后怎么回填"。
> **实测**：2026-11-27 13:00–13:20（本机 Windows，代理状态不稳定；curl 直连，10 s 超时，单次探测）。
> **口径**：这里的"被墙"指**本机直连 DNS/TLS 层失败**；代理窗口期可能变 A 档，所以每条都带复跑方法。完整分档见 [reachability.md](reachability.md)。

## 1. 本轮实测

| 站 | 结果 | 判定 | 用途（受阻后怎么办） |
|---|---|---|---|
| `www.google.com` | 000 / 0.79 s | **被墙** | 搜索改用项目内 `web_search` 工具或必应/百度（后两者也要人机验证） |
| `zh.wikipedia.org` / `en.wikipedia.org` | 000 | **被墙** | 元数据核对改用 `web_search` 返回的摘要、豆瓣、图书馆 OPAC；确需原文→人工 |
| `z-lib.gs` / `zlibrary.to` / `annas-archive.org` / `libgen.is` | 000 / 10 s 超时 | **被墙** | **研究著作电子书的主力来源**：人工下载，见 §2 |
| `www.worldcat.org` | 000 | **被墙** | 书目核对改豆瓣/馆藏 OPAC/CiNii（CiNii 可直连） |
| `sovmusic.ru` | 000 | **被墙** | 苏联歌曲俄文歌词与历史录音；作歌词校对候选，人工取 |
| `y.qq.com` | 000 | **被墙** | 歌词/发行信息；改用网易云（200） |
| `www.bilibili.com` 页面 | 302（跳转正常） | 可用 | **但 API 有风控**：无 `buvid3` Cookie 会 412；下载器已内置合成 Cookie |
| B 站音频 CDN | 偶发 `HTTP 567` + 7 KB 伪 mp4 | 不稳定 | 下载器会换码率/Range 重试；仍失败→人工 |
| `www.youtube.com` | 200 / 1.9 s；`yt-dlp` 元数据可用 | 半可用 | **媒体流常 403**（无 PO token）；检索可用，下载多失败 |
| `archive.org` | 时 200 时 000（2.8 s / 超时） | 波动 | PD/CC 录音备用源；代理窗口期批量 |
| `www.marxists.org` | 200 / 1.4 s | 可用 | 经典文本在线阅读/镜像，可作 L2 文本存档来源 |
| `ci.nii.ac.jp` | 301 / 1.8 s | 可用 | 日文/俄文书目核对 |

## 2. 需要人工下载的清单（按优先级）

> 这些是**脚本下不到、但内容价值高**的项目。人工下载后按 §3 回填，脚本会视为已完成。

| # | 对象 | 为什么脚本拿不到 | 去哪里 | 回填位置 |
|---|---|---|---|---|
| 1 | 国外马克思主义研究著作（[foreign-marxism.md](foreign-marxism.md) 中"仅英/仅日/待核"的 30 种） | zlib/libgen 被墙；archive.org 只有可借阅 | z-library / libgen / Anna's Archive（人工） | 外部库 `著作pdf/国外马克思主义/`，在 foreign-marxism.md 把"可得性"改为 `本地` |
| 2 | E 级 25 首待核歌曲的俄文/原文歌词与词曲作者 | 维基被墙、sovmusic 被墙 | sovmusic.ru、俄语维基（人工） | `data/red-songs.json` 对应条目补 `year/lyricist/composer`，`verify` 改 `已核` |
| 3 | 顿河好汉 / 共产主义传遍全球 / 反动派之歌 三首存疑曲目 | 检索不到可靠条目 | 俄语/德语歌本、老唱片目录（人工） | 同上；核不到就保持 `待核` 并写"未找到" |
| 4 | B 站/YouTube 下载失败的歌曲（见 `data/red-songs-archive.json` 的 `status=failed`） | 567/403/412 | B 站手动下载（客户端/第三方工具），或换音频源 | 按音乐.md §7.6 命名放入 `红歌/<tier>/` 并回填 `platform:"manual"` |
| 5 | 苏联/东欧歌曲的**历史录音**（78 转、电台版） | archive.org 波动、sovmusic 被墙 | archive.org（代理窗口期）、YouTube 代理下载 | `data/red-songs-archive.json`，`platform:"manual"` |

### 2.1 首轮归档后仍缺的 20 首（2026-11-27 收尾）

> 直接原因：B 站搜索被限流（412）后只剩 YouTube，而 YouTube 媒体流 403；或 CDN 返回 567/7 KB 伪 mp4。**这 20 首是人工补档的第一批**，其余 215 首已在库。

| id | 歌名 | id | 歌名 |
|---|---|---|---|
| cn-b02 | 人民军队忠于党 | cn-b26 | 我爱你，中国 |
| cn-b27 | 长江之歌 | cn-b28 | 我和我的祖国 |
| cn-b41 | 红旗飘飘 | cn-b43 | 不忘初心 |
| cn-b51 | 祖国不会忘记 | int-c04 | 红旗歌 |
| int-c12 | 莫斯科郊外的晚上 | int-c19 | 嘿，翔隼！ |
| int-c25 | 朝鲜人民军军歌 | op-d04 | 浑身是胆雄赳赳 |
| op-d09 | 万泉河水清又清 | e-ee03 | 第一旅 |
| e-we07 | 希腊游击队之歌 | e-la04 | 与众人同唱 |
| e-as01 | 金日成将军之歌 | e-as02 | 赤旗之歌 |
| e-cn06 | 绣金匾 | e-int86 | 共产主义传遍全球（存疑曲目） |

## 3. 人工下载的交接规范

1. **命名**：`<id>_<歌名>.m4a`（歌曲）或 `作者-书名.pdf`（书），`id` 必须与 `data/red-songs.json` 一致。
2. **落位**：歌曲 → `D:/AI Pj/金星与赤旗-资料集/音乐/红歌/<tier>/`；书 → `D:/AI Pj/金星与赤旗-资料集/著作pdf/<分类>/`。
3. **回填**：歌曲写 `data/red-songs-archive.json` 的 `items[id]`（模板见 [music.md](music.md) §7.6），`platform` 写 `"manual"`；书在 [foreign-marxism.md](foreign-marxism.md) 备注列写 `本地` + 文件名。
4. **哈希**：`sha256sum` 或 PowerShell `Get-FileHash -Algorithm SHA256`，与文件一起登记——换机/去重靠它。
5. **不许**：把音视频/电子书放进仓库、`assets/`、`downloads/`；不许在页面上挂本地文件链接。发布侧永远只有外链（[registration.md](registration.md) §3）。

## 4. 复跑

```bash
# 单站探测（10 s 超时）
curl -o /dev/null -s -w "%{http_code} %{time_total}\n" --max-time 10 https://www.google.com
# 批量探测
node _research/source-probe/probe-many.cjs
# 代理窗口期复测后，把本表对应行改成 A/B，并同步 reachability.md
```

> 代理窗口期一开，B 档（维基、archive.org、marxists.org）就能排期；**zlib/libgen 建议始终人工**——脚本抓书容易被反爬/投毒。
