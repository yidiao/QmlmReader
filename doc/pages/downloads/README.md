# 下载

`html/downloads/downloads.html` 通过 `QMLMData.load('downloads')` 读取 `downloads/manifest.unified.json`。苏联海报页也读这份清单。旧 `manifest.json` 仍用于导入和重建工具。

`js/download-export.js` 根据文章页的 `data-article-json` 导出 TXT 和 DOCX。未接入 JSON 的页面可从 HTML 提取正文。页面筛选和格式弹窗状态在 `QMLMPageState` 的 `pageDownloads` 域。

更改目录后跑 `python -I _tools/build_data.py --check`。改资源路径时分别检查本地和 GitHub Pages 的平铺路径。
