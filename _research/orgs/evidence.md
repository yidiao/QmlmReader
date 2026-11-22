# 组织条目证据表（organizations）

规则：每条 `sources[]` 都对应一次真实抓取，原文落在 `_research/raw/<文件>.txt`；引文只取短句（≤80 字），保留原语种。
抓取日期：2026-11-15（全部为当日实际请求，HTTP 200 才计入）。

## 一、证据明细

| 组织 | 来源 id | URL | 本地原文 | 原文短引（≤80字） |
| --- | --- | --- | --- | --- |
| kke | kkeProgram | https://www.kke.gr/arxes-stoxoi/programma/ | `kke-programma.txt` | Το ΚΚΕ ιδρύθηκε το 1918, ως ώριμος καρπός της ανάπτυξης του εργατικού κινήματος |
| kke | kkeSite | https://www.kke.gr/ | `kke-home.txt` | 13/11/26（首页新闻时间戳） |
| pcp-pt | pcpPrograma | https://www.pcp.pt/programa-do-pcp | `pcp-pt-programa.txt` | fundação, em 6 de Março de 1921 |
| pcp-pt | pcpSite | https://www.pcp.pt/ | `pcp-pt-home.txt` | 11 Novembro 2026 |
| cpusa | cpusaProgram | https://www.cpusa.org/party-program/ | `cpusa-program.txt` | founded in 1919 in Chicago, IL |
| cpusa | cpusaSite | https://www.cpusa.org/ | `cpusa-home.txt` | November 09, 2026 |
| kprf | kprfProgram | https://kprf.ru/party/program | `kprf-program.txt` | КПРФ выступает за мирный переход к социализму |
| kprf | kprfParty | https://kprf.ru/party/ | `kprf-party.txt` | 13—14 февраля 1993 года（重建登记） |
| kprf | kprfSite | https://kprf.ru/ | `kprf-home.txt` | ноября 2026（首页新闻时间戳） |
| cpim | cpimProgramme | https://cpim.org/documents/party-programme | `cpim-programme.txt` | adopted the Party programme in 1964 |
| cpim | cpimSite | https://cpim.org/ | `cpim-home.txt` | November 4, 2026 |
| tudeh | tudeh85 | https://www.tudehpartyiran.org/en/2026/09/30/statement-of-the-central-committee-of-the-tudeh-party-of-iran-on-the-85th-anniversary-of-the-partys-founding/ | `tudeh-85.txt` | 2 October 1941（建党日） |
| tudeh | tudehSite | https://www.tudehpartyiran.org/en/ | `tudeh-en.txt` | 30 September 2026（首页日期） |
| pflp | pflpAbout | https://pflp.ps/page/5 | `pflp-page5.txt` | أسس الجبهة الشعبية لتحرير فلسطين في كانون الأول 1967 |
| pflp | pflpDoc | https://pflp.ps/page/2 | `pflp-page2.txt` | الكونفرنس الحزبي الأول (حزيران 1994)（第一次党代表会议） |
| pflp | pflpSite | https://pflp.ps/ | `pflp-home2.txt` | 30 يوليو 2026（首页声明日期） |
| pcdob | pcdobPrograma | https://pcdob.org.br/programa/ | `pcdob-programa.txt` | Novo Projeto Nacional de Desenvolvimento |
| pcdob | pcdobHistoria | https://pcdob.org.br/historia/ | `pcdob-historia.txt` | 25 de março de 1922（党建党自述） |
| pcdob | pcdobSite | https://www.pcdob.org.br/ | `pcdob-home.txt` | 13/11/2026（首页新闻时间戳） |
| pcdob | wikiPcdob | https://en.wikipedia.org/wiki/Communist_Party_of_Brazil | `wiki-pcdob.txt` | 18 February 1962 (split from PCB) |
| pcf | senatGroupes | https://www.senat.fr/connaitre-le-senat/role-et-fonctionnement/les-groupes-politiques.html | `senat-groupes2.txt` | groupe communiste républicain citoyen et écologiste |
| pcf | perseeTours | https://www.persee.fr/doc/rbph_0035-0818_1976_num_54_2_5572_t1_0640_0000_2 | `persee-tours-doc.txt` | tenu à Tours en 1920 |
| pcf | humanite | https://www.humanite.fr/ | `humanite-home2.txt` | 19 octobre 2026（首页最新文章日期） |
| pcf | marxPcf | https://www.marxists.org/history/france/resistance/pcf/index.htm | `marx-pcf2.txt` | The Communist Party of France during the Resistance (1940-45) |
| pcch | bcnPcch | https://www.bcn.cl/historiapolitica/partidos_politicos/wiki/Partido_Comunista_de_Chile | `bcn-pcch.txt` | Partido político fundado el 2 de enero de 1922, por Luis Emilio Recabarren |
| pcch | elsiglo | https://www.elsiglo.cl/ | `elsiglo-home.txt` | 94° Aniversario: JJCC del Regional Cordillera |
| pcch | wikiPcch | https://en.wikipedia.org/wiki/Communist_Party_of_Chile | `wiki-pcch.txt` | Founded 4 June 1912（as POS） |
| jvp | jvpSite | https://www.jvpsrilanka.com/ | `jvp-home.txt` | Programme of the proletarian socialist revolution |
| jvp | wikiJvp | https://en.wikipedia.org/wiki/Janatha_Vimukthi_Peramuna | `wiki-jvp.txt` | 1971年起义与1987—1989年起义（线索） |
| lcp | wikiLcp | https://en.wikipedia.org/wiki/Lebanese_Communist_Party | `wiki-lcp.txt` | founded in 1943 as a division of the Syrian–Lebanese Communist Party |
| lcp | idcLcpStatement | https://www.idcommunism.com/2020/08/beirut-explosion-lebanese-communist-party-requests-prompt-investigation.html | `idc-lcp-statement.txt` | The Lebanese Communist Party expresses its deepest condolences…（2020-08-05 党声明转载） |

## 二、抓取失败与替代（须让 Lead 知道）

| 目标 | 结果 | 替代方案 |
| --- | --- | --- |
| pcf.fr（法国共产党官网） | HTTP 403，Cloudflare 挑战页 | 法国参议院党团官方说明 + Persée 研究文献 + 《人道报》 + 马克思主义文库抵抗时期文献 |
| pcch.cl（智利共产党官网） | 连接失败（status 0），多次尝试 | 智利国会图书馆（BCN）党史条目 + 党报《世纪报》El Siglo |
| lcparty.org（黎巴嫩共产党官网） | 连接失败（http/https 均 status 0，2026-11-15 多次） | 仅得 2020 年党声明（第三方转载）+ 百科线索，**列为待补** |
| www.pflp.ps | 连接失败；`pflp.ps`（无 www）正常 | 改用 https://pflp.ps/ |
| english.pflp.ps | 托管停用占位页 | 用阿拉伯语主站 |
| jvpsrilanka.com 子页（about-us/brief-history、about-us/party-programme、about-us/） | 全部 404（站内相对链接失效） | 仅用首页（含纲领摘录与新闻） |
| web.archive.org（取 lcparty.org 存档） | HTTP 429，被判定为疑似爬虫 | 未采用 |
| lorientlejour.com / al-akhbar.com / crisisgroup.org / chathamhouse.org / palquest.org | 403 Cloudflare | 未采用 |
| servel.cl 党员统计页 | 404（wiki 引用的旧路径已失效） | 未采用；智利数据改用 BCN |

## 三、口径问题

1. **建党日期存在两套口径**：kke（1918 建党 vs 1924 改称）、pcch（1912 POS 成立 vs 1922 改名，BCN 采 1922）、pcdob（1922 自述 vs 1962 分裂另立）。条目中两说并列，不裁断。
2. **维基百科只作线索**：pcdob、pcch、jvp、lcp 的 sources 中保留 wiki 条目并明确标注“仅作线索”；其中 **lcp 的一手材料最弱**（仅 2020 年一份转载声明），已在 limits 与 report 中标为待补。
3. **武装类条目**：pflp 的 `form` 为 `armed`，limits 已写明“收录不是认同、不表示势力范围或武装控制区”。
4. **asOf** 取“实际核到的最新资料日期”，不是抓取当日：因此 pcf 为 2026-10-19（《人道报》最新文章）、jvp 为 2026-10-28、pflp 为 2026-07-30、tudeh 为 2026-09-30。
