# 国际共运

| 页面 | 数据与脚本 |
|---|---|
| `international.html` | 门户和历史图房，查看 `js/international/` 的画布、地图及档案渲染 |
| `international-calendar.html` | `data/history-events.js`、`js/international/international-calendar.js`。历史事件与首页共享 |
| `international-column.html`、`international-column/*.html` | HTML 保存专栏内容，`data/international-columns.json` 保存供全站搜索使用的路径、摘要与关键词 |
| `international-memorial.html`、`international-current.html` | 纪念、新闻数据分别由模块内的 `memorials-data.js` 和 `news-data.js` 提供 |

专栏检索直接读 `data/international-columns.json`。日历字段改动时核对[首页](../home/README.md)和全站搜索的读取点。资料出处见 [国际来源地图](../../materials/international.md)。
