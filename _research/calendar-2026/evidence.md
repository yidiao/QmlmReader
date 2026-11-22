# 2026 年日历补条 · 取证

> 用途：`_research/calendar-2026/entries.json` 的逐条来源。并入 `data/history-events.js` 用 `node _tools/atlas-batch/patch-calendar-2026.cjs`（去重、按月内日期插入、写后自校验）。
> 数据：2026-11-20，无代理直连，全部页面 200 且已落 `_research/raw/m4n-*.txt`（sha256 见各 .meta.json）。

## 1. 条目与来源

| 日期 | 年 | 标题 | 类/性 | 来源 |
|---|---|---|---|---|
| 11月3日 | 2026 | 墨西哥共产党谴责萨尔瓦多扩大对海地军事部署 | political/negative | https://www.idcommunism.com/2026/11/communist-party-of-mexico-condemns-el-salvadors-military-intervention-in-haiti.html |
| 11月3日 | 2026 | 希腊共产党人与工会连续阻止两起老人驱逐 | political/positive | https://www.idcommunism.com/2026/11/greece-communists-on-frontline-against-evictions-defending-elderly-peoples-homes.html |
| 11月7日 | 2026 | 欧洲共产主义行动纪念十月革命 109 周年 | political/positive | https://www.idcommunism.com/2026/11/european-communist-action-on-109th-anniversary-of-october-revolution.html |
| 11月8日 | 2026 | 西班牙劳动者共产党推举首相候选人 | political/neutral | https://www.idcommunism.com/2026/11/communist-party-of-workers-of-spain-names-astor-garcia-as-prime-ministerial-candidate.html |
| 11月9日 | 2026 | 南非共产党首次独立参选获约 226 个市议员席位 | political/positive | https://www.idcommunism.com/2026/11/south-african-communist-party-secures-around-226-council-seats-in-historic-independent-electoral-contest.html |
| 11月11日 | 2026 | 波兰共产党谴责利沃夫将 2027 年定为纪念 UPA 之年 | political/negative | https://www.idcommunism.com/2026/11/communist-party-of-poland-condemns-glorification-of-fascists-and-nazi-collaborators-by-ukraine.html |
| 11月12日 | 2026 | 西班牙 14 年来首次全国总罢工 | political/positive | https://www.idcommunism.com/2026/11/pcte-joins-massive-workers-mobilizations-across-spain-during-november-11-general-strike.html |
| 11月12日 | 1926 | 印尼共产党领导反荷殖民起义 | revolution/positive | https://www.idcommunism.com/2026/11/indonesia-100-years-since-communist-led-uprising-against-dutch-colonialism.html |
| 11月14日 | 2026 | 第 25 届共产党和工人党国际会议定于 2027 年在新德里举行 | political/positive | https://www.idcommunism.com/2026/11/25th-international-meeting-of-communist-and-workers-parties-to-be-held-in-new-delhi-in-2027.html |
| 11月15日 | 2026 | 希腊共产党纪念雅典理工起义 53 周年 | political/positive | https://www.idcommunism.com/2026/11/kke-marks-53-years-since-athens-polytechnic-uprising-calls-for-antiimperialist-struggle.html |
| 11月19日 | 2026 | 巴西共产党批卢拉政府财政紧缩方案 | political/neutral | https://www.idcommunism.com/2026/11/brazilian-communist-party-slams-lula-governments-austerity-package-calls-for-workers-mobilization.html |
| 11月20日 | 2026 | 巴勒斯坦人民党谴责定居者暴力 | political/negative | https://www.idcommunism.com/2026/11/palestinian-peoples-party-condemns-israeli-settler-violence-demands-urgent-international-action.html |

## 2. 落库后核对

- 总条数 756 → **768**（+12）；2026 年条目 1 → **13**。
- `node _tools/atlas-batch/merge-calendar.cjs --check` → `IDENTICAL`（序列化风格未破坏）。
- 唯一非 2026 条目：1926-11-12 印尼共反荷起义（补历史空白，非时事）。

## 3. 口径

- 2026 年 11 条属**时事**，`desc` 只写已核事实（数字、日期、声明主体），立场判断留给「时事档案」的 `stance` 字段。
- 日期取 IDC 发文日（其正文首段即声明日）；如与声明日相差 1–2 天，已在文本中写出声明日（如「11 月 17 日声明」）。
