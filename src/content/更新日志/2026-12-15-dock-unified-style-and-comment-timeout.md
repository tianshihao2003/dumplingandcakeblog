---
version: "v1.73.2"
date: 2026-12-15
time: "17:35"
type: improvement
description: 右下角全部浮动按钮统一为参考站样式与交互；评论区请求加超时兜底
---

## 右下角浮动按钮统一

- `UnifiedDock.astro` 中桌面端与移动端的所有右下角按钮（目录、评论、顶部、文章、音乐、主题、展开、加友链）统一为参考站 FloatingDock `.dock-btn` 样式：`50×50`、圆角 `1.25rem`、`--navbar-bg` 底色、无描边。
- 交互效果对齐参考站：悬停/聚焦时图标 `rotate(90deg) scale(0.7)` 淡出、文字 `rotate(0) scale(1)` 淡入；回到顶部按钮改为从右下角气泡式弹出/缩回（`margin-block-start` + `transform` + `opacity` 过渡），并同步 `aria-hidden` / `tabindex`。
- 评论按钮图标改为参考站同款 `mingcute:comment-line`；评论按钮显示条件对齐参考站（文章页或友链页且存在评论区）。

## 评论区加载

- `CommentSection.svelte` 的 `loadFirst()` 增加 15 秒超时：请求超时或失败时转为错误态并可点击重试，不再无限显示骨架屏。
- 实测构建产物直开与 Swup 进入文章页均可正常拉取 Waline 评论并渲染。
