---
version: "v1.73.0"
date: 2026-12-15
time: "16:40"
type: feature
description: 文章详情页完整复刻参考站 my-blog：55rem 阅读列、手风琴元信息、许可卡、目录面板与评论区
---

## 文章详情页整体换版

按参考站 `my-blog` 完整复刻文章阅读页版式、尺寸与字号：

- **阅读区域**：正文列宽 `55rem`（880px）居中；`#post-container` 宽 `56.5rem`（904px）、`px-3` 内边距；标题区、元信息手风琴、许可卡、上下篇与评论区同宽对齐。`#content-wrapper` 在文章页锁为 `61rem`（参考站 max-w-5xl 减 px-6）。
- **标题区**：`PostHeaderNav` 返回控件 + 居中标题 + 分享弹窗；标题字号 1.5rem / 桌面 2.25rem。
- **元信息**：参考站同款 `post-accordion`（过期提示、文章数据、分类标签、介绍、封面），`PaperDeckleDefs` 撕纸毛边滤镜。
- **正文与 Markdown**：引入 `prose-base` 与完整 `markdown.css`（16px / 行高 28px）、新版 `expressive-code.css`、虚线标题下划线、整段式引用、表格与图片规则；文章页局部恢复 `--radius-large: 0.75rem`。
- **目录面板**：门槛改回 `96rem`，`left: calc(50% + 28.25rem + 1rem)`、宽 `18rem`、`top: 8rem`；挂起点改为 `.post-accordion`；链接用主题色；思维导图双列布局随参考站更新。
- **许可卡 / 底部分隔线 / 上下篇**：替换为参考站纸边许可卡、带标题分隔线、无边框文字链；相关文章卡片新增悬停“去阅读”图标。
- **评论区**：换为参考站自绘 `CommentSection.svelte`（输入卡 + 楼中楼 + 图片/表情），宽度 `55rem` 居中。
- **移除本站旧组件**：`PostBreadcrumb`、`post-intro-card` 信息面板、`ArticleTtsPlayer`、`SharePoster`、旧 `CommentModal`/侧栏组件。
- **修复**：`RelatedPostCards.astro` 补回 `related-post-cards.css` 引入——宽屏下底部相关文章不再重复显示，卡片圆角与网格排版恢复。
- **修复**：评论区容器 `55rem` 宽度限制移到全局 `comment-section.css`（避免 `index.astro` 的 scoped style 在 Swup/HMR 下丢失导致评论区撑满 61rem 内容列），与参考站一致为 880px。
