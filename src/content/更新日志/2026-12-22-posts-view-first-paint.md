---
version: "v1.76.8"
date: 2026-12-22
time: "19:35"
type: fix
description: 消除文章列表刷新时列表→网格的视图闪烁：服务端双视图输出 + head 内联脚本首帧前定视图
---

## 文章列表首屏视图防闪

- 原因：`ArticleVirtualList.svelte` 服务端渲染时 `view` 恒为 `list`，网格 DOM 不在首屏 HTML 中；`<head>` 虽提前写了 `html[data-article-view]`，但 CSS 只按水合后的容器 `[data-view]` 隐藏，导致刷新偏好网格时先显示单列再切网格
- 修复：服务端同时输出列表与网格两套视图（`.article-list-view--list` / `.article-list-view--grid`）；`article-list.css` 按 `html[data-article-view]` 在首帧前隐藏另一套视图（无属性默认列表）；组件挂载、Swup 切页与切换视图时同步该属性，并监听 localStorage 不可用异常回退默认
- 验证：`pnpm check` 0 错误；Playwright 阻断外链脚本模拟水合前首帧，`grid` 偏好首帧直接网格、`list` 偏好与首次访问首帧列表；dev 4321 实测切换网格→刷新、切换列表→刷新、Swup 切回 `/posts/` 与翻页模式保持、亮暗色/移动端正常，无 console 报错
