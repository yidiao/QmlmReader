# 组织研究员 · 交付报告（organizations 12 条）

交付物：`_research/orgs/entries.json`（12 条，合法 JSON 数组）、`_research/orgs/evidence.md`（逐条证据）、本报告。
自检：JSON.parse 通过；12 个 id 与任务书清单完全一致（无缺、无多）；`lineage`/`form` 全在枚举内；`asOf` 全为 `YYYY-MM-DD`；`summary` ≤50 字、`history`/`position` 120—220 字、`limits` 60—120 字；每条 ≥2 个来源、来源字段齐全、来源 id 全局唯一（31 个）。

## 一、完成情况：12/12

| # | id | 组织 | 国 | lineage | form | asOf |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | kke | 希腊共产党 | GRC | communist | public | 2026-11-13 |
| 2 | pcp-pt | 葡萄牙共产党 | PRT | communist | public | 2026-11-11 |
| 3 | pcf | 法国共产党 | FRA | communist | public | 2026-10-19 |
| 4 | cpusa | 美国共产党 | USA | communist | public | 2026-11-09 |
| 5 | kprf | 俄罗斯联邦共产党 | RUS | communist | public | 2026-11-10 |
| 6 | pcch | 智利共产党 | CHL | communist | public | 2026-11-14 |
| 7 | pcdob | 巴西共产党 | BRA | mao-origin | transition | 2026-11-13 |
| 8 | cpim | 印度共产党（马克思主义） | IND | communist | public | 2026-11-04 |
| 9 | jvp | 斯里兰卡人民解放阵线 | LKA | mao-origin | transition | 2026-10-28 |
| 10 | pflp | 解放巴勒斯坦人民阵线 | PSE | communist | armed | 2026-07-30 |
| 11 | tudeh | 伊朗人民党 | IRN | communist | public | 2026-09-30 |
| 12 | lcp | 黎巴嫩共产党 | LBN | communist | public | 2026-11-15 |

## 二、未完成 / 不确定（请 Lead 决定是否收）

1. **lcp（黎巴嫩共产党）——唯一“待补”条目**。官网 `lcparty.org`（http/https）在 2026-11-15 多次尝试均连接失败；web.archive.org 返回 429；黎巴嫩当地媒体（lorientlejour、al-akhbar）均 403。现仅有两源：维基百科条目（线索）+ 2020-08-05 经 In Defense of Communism 转载的党声明。**建党沿革（1924 叙黎共 / 1943 分立 / 1964 落实）仍只有百科线索**。建议：要么保留并在 UI 上按低置信处理，要么由 Lead 决定暂不收。
2. **jvp 党史细节**：官网 `about-us/brief-history`、`about-us/party-programme`、`about-us/` 全部 404（站内相对链接失效），1971 年与 1987—1989 年两次武装起义的细节只能依据百科线索，已在 `limits` 写明。
3. **pcdob 建党起点两说**：党的自述（1922-03-25，2022 年办百年纪念）与学术/百科叙述（1962-02-18 自 PCB 分裂另立）并存，条目并列不裁断。
4. **pcch 建党日两说**：党与百科取 1912-06-04（POS 成立），智利国会图书馆（BCN）取 1922-01（改名建党），条目并列。
5. **kke 纪年**：党纲自述 1918 年成立，学术叙述通常区分 1918 年 SEKE 与 1924 年改称 KKE，已在 `limits` 注明。

## 三、需要合并进 `atlas.sources` 的来源 id（31 个）

`kkeProgram` `kkeSite` `pcpPrograma` `pcpSite` `cpusaProgram` `cpusaSite` `kprfProgram` `kprfParty` `kprfSite` `cpimProgramme` `cpimSite` `tudeh85` `tudehSite` `pflpAbout` `pflpDoc` `pflpSite` `pcdobPrograma` `pcdobHistoria` `pcdobSite` `wikiPcdob` `senatGroupes` `perseeTours` `humanite` `marxPcf` `bcnPcch` `elsiglo` `wikiPcch` `jvpSite` `wikiJvp` `wikiLcp` `idcLcpStatement`

说明：`entries.json` 里每条 `sources[]` 给的是 BRIEF §3.2 约定的完整对象 `{id,title,url,kind,date}`；现有 `atlas.sources` 是 `id -> {title,url,kind,date}` 的对象表，合并时按 id 去重即可。已核对：以上 31 个 id 与现有 41 个 id **无冲突**。
`kind` 用值：`当事组织文件`（多数）、`政府档案机构公告`（senatGroupes、bcnPcch）、`研究`（perseeTours、4 个 wiki 线索）、`新闻`（humanite、idcLcpStatement）、`历史文献档案`（marxPcf）。

## 四、建议新增的 `atlas.countries` 键（8 个）

| key | 值 |
| --- | --- |
| GRC | `["希腊","欧洲",[22,39]]` |
| USA | `["美国","北美洲",[-98,39]]` |
| CHL | `["智利","南美洲",[-71,-33]]` |
| BRA | `["巴西","南美洲",[-51,-10]]` |
| LKA | `["斯里兰卡","亚洲",[81,7]]` |
| PSE | `["巴勒斯坦","亚洲",[35.2,31.9]]` |
| IRN | `["伊朗","亚洲",[53,32]]` |
| LBN | `["黎巴嫩","亚洲",[35.8,33.9]]` |

PRT、FRA、RUS、IND 四个 key 已存在，无需新增。洲名沿用现有取值（欧洲/亚洲/北美洲/南美洲）。

## 五、口径问题（请 Lead 复核）

1. **`asOf` 语义**：全部取“实际核到的最新资料日期”，不是抓取日。因此 pcf 是 2026-10-19（《人道报》首页最新文章）、pflp 是 2026-07-30、tudeh 是 2026-09-30、jvp 是 2026-10-28；只有 lcp 用 2026-11-15（因唯一可核材料是当日抓取的百科条目）。
2. **维基百科定位**：4 条（pcdob/pcch/jvp/lcp）把 wiki 列入 sources 但标题写明“仅作线索”。若 Lead 认为不合 BRIEF §1“百科不能当唯一出处”的严格读法，**建议直接删掉 lcp**，其余 3 条删掉 wiki 后仍各有 ≥1 一手来源。
3. **武装类表述**：pflp 的 `form=armed`，`limits` 已写“收录不是认同、不表示势力范围或武装控制区”；`position` 只转述其文件自述，未替其行动定性。
4. **敏感当代事件**：全部条目未写入任何需要回避的当代敏感事件（1989、2019 香港等）；kprf 只写到 1993 年宪政危机（党纲原文表述），未展开评价。
5. **数据层一致性**：现有 `organizations[]` 的 `sources` 是字符串 id 数组，而 BRIEF §3.2 与本次交付用完整对象。合并时请统一为一种形态（建议保留对象，前端按 id 取 `atlas.sources` 亦可）。

## 六、抓取工具与失败记录

- 工具：`node _tools/research/fetch.cjs "<URL>" <outName> --chars=N`，原文在 `_research/raw/<outName>.{html,txt,meta.json}`。
- 403/Cloudflare：pcf.fr、congres.pcf.fr、lorientlejour.com、al-akhbar.com、crisisgroup.org、chathamhouse.org、palquest.org、thediplomat.com 搜索页、dailynews.lk、workers.org 文章页（Anubis）。
- 连接失败（status 0）：pcch.cl、lcparty.org、lcparty.net、alnidaa.net、alnidaa.com、lebanesecommunistparty.com、aljazeera 搜索页。
- 404：jvpsrilanka.com 全部子页、servel.cl 党员统计页、tse.jus.br 的 PCdoB 页、pflp.ps/english。
- 429：web.archive.org。
- 可及但无有效内容（JS 渲染/占位）：annahar.com 搜索页、nna-leb.gov.lb、jadaliyya、alaraby、newarab、mee 搜索页。
