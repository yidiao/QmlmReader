# 正名

`html/rectify/rectify.html` 是专题目录。子页在经济、人物、军事、迷思目录，`data-article-json` 指向 `data/rectify-json/`，由 `js/rectify-json.js` 渲染。

修改正文时编辑 `data/rectify-txt/`，再运行 `python -I _tools/build_rectify_json.py`。供全站检索的标题、摘要和链接维护于 `data/rectify.json`。共用版式在 `css/rectify/rectify-common.css`。
