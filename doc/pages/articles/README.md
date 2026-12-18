# 文章

| 入口 | 维护位置 |
|---|---|
| 文章库 `html/articles/articles.html` | `js/articles-index.js` 管列表、筛选、合集和布局。目录直接读 `data/articles.json` 和 `data/collections.json` |
| 详情 `html/articles/{Mentor}/{slug}.html` | `js/article-common.js` 管阅读交互，`js/article-json.js` 读正文，`js/article-study.js` 读精读。各页实际接入情况以自身声明为准 |
| 原文归档 `html/articles/imported/` | 原文页由导入工具生成，改目录条目时先看 `data/articles.json` |
| 样式与交互 | 列表和详情各用自己的样式文件：文章库为 `css/articles-archive.css`（档案馆版式，与 `html/gallery/soviet-jokes/` 同一套视觉语言），详情为 `css/articles-detail.css`。分类色经 `css/category-theme.css` 与 `js/category-theme.js`。收藏通过 `preferences.js` 的 `data-qmlm-favorite-btn` 协议 |

正文和精读的目录约定、生成命令见 [数据源](../../data/README.md)。详情页中的典型声明：

```html
<body data-category="philosophy"
      data-article-json="../../../data/articles-json/Mao/★★★★★/shi-jian-lun.json"
      data-study-json="../../../data/study-json/Mao/shi-jian-lun.json">
```

新增文章可以参考同导师在用页面或 `html/articles/_template-v2.html`，按目标页深度核对资源路径。调整文章库时，分别验证页内筛选和顶部全站搜索。目录变化后运行 `python -I _tools/build_data.py --check`。可用 `python -I _tools/check_docs.py` 查询实际页面数和 JSON 接入情况。
