---
version: "v1.69.7"
date: 2026-12-12
time: "22:15"
type: improvement
description: 站内足迹页关闭，导航「记录 → 足迹」改指 gallery.tsh520.cn/map
---

## 足迹页关闭

站内 `/life/places/` 关掉了，足迹地图搬到 gallery 的 `/map`。

- `siteConfig.pages` 新增 `places` 开关，现在设为 `false`，访问 `/life/places/` 跳 404
- 导航「记录 → 足迹」、移动端菜单、页脚「足迹」都改为外链 https://gallery.tsh520.cn/map（新标签打开）
- 代码里残留的足迹链接（归档数据、sitemap）也同步处理，不再指向站内页面
- `src/content/足迹/` 数据保留，侧栏生活统计照常读取；想恢复把 `places` 改回 `true`
