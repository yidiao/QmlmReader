# 实验工具

总入口是 `html/experimental/experimental.html`。下表所列页面均在该目录，先查看目标 HTML 加载的脚本。

| 页面 | 主要入口 |
|---|---|
| `marxist-style.html` | `js/marxist/marxist-style.js` 管 UI，`marxist-style-ai.js` 管直连和导师模块，`api/translate.js` 提供代理 |
| `qingma.html` | `js/qingma/` 中的 `data.js`、`engine.js`、`ui.js`、`main.js` |
| `xiaocezi.html` | `js/xiaocezi/`。Mammoth 读 DOCX，CSS 管 A5 版式，通过浏览器打印导出 PDF |
| `yangbanxi.html` | `js/yangbanxi/` 中的编辑逻辑和 Prompt |
| `redify.html` | 图像风格化入口，项目方案见开发进度 |
| `message-board.html` | 页面内留言交互 |

设计和历史进度按需查 [实验工具进度](../../preparing/experimental-tools.md)。马列体改动可用 `node _tools/check_client_smoke.cjs` 和本地模拟代理验证。
