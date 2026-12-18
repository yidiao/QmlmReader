# 数据源

页面通过 `js/site-data.js` 的 `QMLMData.load(name)` 按需读目录。同一页面内对同一数据源共享请求。

| 用途 | 维护位置 |
|---|---|
| 文章目录与合集 | `data/articles.json`、`data/collections.json` |
| 正文与精读 | `data/articles-json/{Mentor}/{Star}/{slug}.json`、`data/study-json/{Mentor}/{slug}.json`，页面由 `data-article-json`、`data-study-json` 声明 |
| 文艺、正名与国际专栏检索 | `data/gallery.json`、`data/rectify.json`、`data/international-columns.json` |
| 苏联海报 | `data/soviet_filelist.json` 的 `cat` 和 `filename` 对应 `assets/soviet-posters/` |
| 下载目录 | `downloads/manifest.unified.json`。旧 `manifest.json` 供导入和重建脚本使用 |
| 历史事件与更新日志 | `data/history-events.js`、`data/updates.json`（更新日志含 `detail` 正文与 `commits` 审计字段，由 `_tools/changelog.py` 维护） |
| 正名正文 | `data/rectify-txt/` 经 `_tools/build_rectify_json.py` 生成 `data/rectify-json/` |

`python -I _tools/build_data.py --check` 校验目录、合集引用、文章链接和下载资源。修改正文时按模块入口运行对应生成器。

## 合集与文章的双向约定

- `data/collections.json` 的条目 `slug` 是相对 `html/articles/` 的路径，落地页必须是该条目标题那一篇；导入稿写作 `imported/{Mentor}/{slug}`。
- 条目 `status: "ready"` 必须给出 `slug`，且对应文章 `ready` 为 `true`；`wip` 条目的 `slug` 为 `null`。
- 文章是否属于某合集由 `data/articles.json` 的 `collections` 声明。合集里的 ready 条目集合必须与「声明属于该合集且已发布」的文章集合一致，`build_data.py --check` 会双向核对（标题按去标点后比对，能挡住 slug 指向别的文章这类错链）。
- `articles/imported/…` 的稿子可以 `ready` 并在合集详情里阅读，但不进入 `html/articles/articles.html` 的档案索引（只收正式编排稿）；合集详情页脚会注明「其中 N 篇为导入稿，未收入档案索引」。
