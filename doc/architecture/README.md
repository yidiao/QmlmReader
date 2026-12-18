# 共享架构

| 入口 | 职责 |
|---|---|
| `js/main.js` | 从 `#nav-placeholder` 注入导航、面包屑和公共交互，负责标签切换、章节导航和 `data-section-nav` 侧边目录 |
| `js/site-data.js`、`js/search.js` | 按需加载 [目录数据](../data/README.md)。全站搜索绑定同时声明 `data-search-input` 和 `data-results-target` 的输入框 |
| `js/state-center.js`、`js/page-state-adapter.js`、`js/preferences.js` | 公共状态、页内状态、收藏和阅读历史 |
| `js/darkmode.js`、`css/style.css` | 主题开关和公共样式。改主题时查 [设计令牌](../preparing/design-tokens.md) |

`window.QMLMHtmlRoot` 是页面链接的基地址，覆盖源码的 `html/` 布局和 GitHub Pages 的平铺布局。资源由加载脚本的 URL 解析。涉及路径时对照 [发布工作流](../../.github/workflows/deploy.yml)。

公共状态通过 `QMLMState.dispatch(action, payload, source)` 更新。`qmlm:state:v1` 持久化偏好、主题、导航折叠和悬浮球位置，并兼容旧偏好和暗色键。
