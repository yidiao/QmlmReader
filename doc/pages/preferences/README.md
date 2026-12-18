# 偏好与阅读记录

`html/preferences/preferences.html` 展示收藏、历史和本地导入导出。跨页实现来自 `js/preferences.js`，由公共导航加载，也可在依赖它的页面显式引入。

收藏按钮使用 `data-qmlm-favorite-btn`。历史记录保存 Tab、分区、偏移和进度，还原会等待动态正文就绪。恢复后会提供返回顶部的提示。数据经 `QMLMState` 持久化到 `qmlm:state:v1`，旧键 `qmlm:preferences:v1` 用于兼容。

修改后同时检查偏好页、列表和详情的收藏，以及有历史和无历史两个阅读入口。
