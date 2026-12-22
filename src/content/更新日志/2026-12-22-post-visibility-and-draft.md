---
version: "v1.76.0"
date: 2026-12-22
time: "10:00"
type: feature
description: 统一文章可见性口径：已弃用文章只在归档与详情页可见，草稿生产隐藏、dev 预览带徽章且不计入统计
---

## 已弃用文章只留归档入口

`src/content/文章/已弃用/` 目录下的文章现在全站只在 `/archive/` 归档页与文章详情页可见：

- 归档列表里给它们加了「已弃用」徽章（样式与归档项一致，深浅主题通用）
- 首页、`/posts/` 列表、分类与标签计数、知识图谱、搜索索引、RSS、sitemap、站点统计、热力图、api json、相关文章、上下篇导航、书影音游页等出口一律排除
- 详情页仍然构建（从归档可点开），但不进 Pagefind 搜索索引（不输出 `data-pagefind-body`，搜索组件再兜底过滤）并加 `noindex`
- 上下篇分两组计算：已弃用文章不会插进正常文章的相邻导航
- `notesHiddenFromLists` 里的「已弃用」拆到 `deprecatedPostFolders`，自用学习笔记名单与行为不变

## 草稿 `draft: true` 机制补齐

- 生产构建：草稿在归档、sitemap、搜索、RSS、统计、api json、相关文章与详情页全部不出现
- 本地 dev：草稿可见用于写作预览（`/posts/` 列表、归档、首页牌堆/轮播、最近更新、文章目录、相关文章、RSS 预览带「草稿」徽章），但不计入任何统计/计数（归档统计、站点统计、分类/标签计数、热力图、知识图谱等）
- 发布方式不变：去掉 `draft: true` 或改 `false`

## 可见性规则收口

- `src/utils/content-utils.ts` 新增统一 helper：`isPublicVisiblePost` / `isArchiveVisiblePost` / `isCountedPost` / `isCountedArchivePost`，以及按口径取数的 `getPostsInScope(scope)`、`getSortedPosts(scope)`、`getSortedPostsList(scope)`、`getPostDetailEntries()`
- 三套口径：`public`（公共可见，排除已弃用、生产排除草稿）、`archive`（归档与详情页，保留已弃用、生产排除草稿）、`counted`（统计/计数，任何环境都不计草稿与已弃用）
- 之前直接 `getCollection("posts")` 的组件/页面（首页跑马灯、最近更新、资料面板热力图、书影音游、debug-urls、og、profile-posts.json、导航分类等）全部改走 helper；后续新增页面按此规范取 posts
- 新增站长备忘文章《博客功能备忘》（`src/content/文章/博客指南/博客功能备忘.mdx`），用统一模板记录草稿与已弃用文章的标记、生效与发布/恢复方式，并附以后新增功能的模板
