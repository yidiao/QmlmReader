# 首页

根 `index.html` 跳转到 `html/index.html`。首页样式在 `css/home/index.css`，轮播由 `js/shutter.js` 控制。语录在 `js/daily-quote.js`，史事和更新分别读取 `data/history-events.js` 和 `data/updates.json`。

桌面布局以一屏为目标，轮播槽位为 16:9。左抽屉提供分区速览，右抽屉展示史事或更新日志。每次只开一个抽屉，关闭时归还焦点。改布局用桌面和手机视口验证，调整一屏计算时参考 [布局记录](../../preparing/one-screen-layout.md)。
