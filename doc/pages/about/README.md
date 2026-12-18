# 关于与更新日志

`html/about/about.html` 是介绍页，`changelog-archive.html` 与 `changelog-detail.html` 都读取 `data/updates.json`。详情页按 URL 的 `id` 匹配 `detailId`，首页抽屉读同一份记录。

新条目由 `python -I _tools/changelog.py add` 写入：`date`、`title`、`tag`（重要/新增/优化/修复）、`desc`、`detailId`、可选的 `detail`（详情页正文 HTML 片段）和 `commits`（审计用）。详情页优先渲染 `detail`；2026 年以前的手写详情仍保留在 `getDetailedContent()` 里作回退。缺漏提交的核对流程见 [更新日志审计](../../audit/README.md)。

修改更新日志后跑 `python -I _tools/changelog.py check`，再核对首页、归档和详情。历史记录里的数字保留当时口径。
