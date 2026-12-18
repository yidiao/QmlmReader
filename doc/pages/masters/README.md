# 导师

`html/masters/masters.html` 是入口。五位主页在 `html/masters/{导师}/{导师}.html`，使用 `data-master` 和 `css/master-colors.css` 的主题变量。主题内样式在 `css/masters/`。文章入口核对 `data/articles.json`。

`js/mentor/profile-charts.js` 在打开「一目了然」时加载自托管 Chart.js 和 `data/masters/charts.json`。共享雷达资料只在 `radar.series` 维护，导师独有图表按 `pages` 和 canvas ID 对应。改完核对五页、图例切换以及回到已打开标签的状态。

斯大林小传由 `js/mentor/stalin/biography.js` 读取 `data/masters/stalin/biography.json`。`inlineMarks[].text` 精确匹配段落原文，段落增强可通过 `highlightIds` 引用。继续阅读复用 `.article-detail`、`.article-header`、稳定的 `data-preference-key` 和 `qmlm:article-rendered`。

`stalin/relations.html` 是独立关系展板，数据在 `stellar-data.js`，同目录的 `stellar-app.js`、`stellar-cosmos.js`、`stellar-boot.js` 分别负责应用、渲染和启动。补关系和出处时参考 [人物资料](../../materials/people.md)。
