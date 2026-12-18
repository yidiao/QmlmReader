# QmlmReader

原生 HTML、CSS、JavaScript 静态站。根 `index.html` 跳到 `html/index.html`。马列体代理入口为 `api/translate.js`。

| 这次要改什么 | 从哪里读 |
|---|---|
| 某个页面或功能 | [模块索引](pages/README.md)，再打开目标 HTML 及它实际加载的资源 |
| 导航、主题、搜索、状态 | [共享架构](architecture/README.md) |
| 文章、索引、下载 | [数据源](data/README.md) |
| 更新日志、发布记录与「哪些提交还没进日志」 | [更新日志审计](audit/README.md)，写入口为 `_tools/changelog.py` |
| 需要查历史取舍、排期或资料出处 | [编辑计划](PLAN.md)、`preparing/`、[资料来源](materials/README.md) |

```sh
node --preserve-symlinks _tools/local_server.cjs --mock
python -I _tools/build_data.py --check
```

本地入口为 `http://127.0.0.1:8787/`。改页面时验证实际交互。改公共层时再抽查一个嵌套页面。文档与行为不一致时，以页面入口、数据源和可复现结果为准。
