---
version: "v1.76.2"
date: 2026-12-22
time: "17:05"
type: improvement
description: 分页完整复刻参考站 my-blog：文章列表改为静态页码路由，上一页/下一页 + 数字页码与省略号，旧分页组件下线
---

## 分页复刻 my-blog

- 文章列表改为服务端静态分页：`/posts/`、`/posts/2/`… 由 `src/pages/posts/[...page].astro` 的 `getStaticPaths` 按 `siteConfig.pagination.postsPerPage` 生成（每页条数改由配置驱动，当前 10 篇/页）；置顶文章全部进轮播、不参与分页计数
- 新分页组件 `src/components/pages/article-list/ArticlePagination.astro` + 页码算法 `src/utils/article-list-pagination.ts`（上一页 / 下一页、最多 5 个页码 + 省略号、首尾禁用态、`aria-current` 与中文 `aria-label`），页码为真实 `<a href="/posts/N/">` 链接，支持 Swup 站内切页与浏览器前进后退
- 样式 `src/styles/components/pagination.css` 的 `.article-list-pagination*` 按参考站逐值复刻，窄屏（≤520px）隐藏按钮文字；亮/暗色沿用站点 tokens
- `ArticleVirtualList.svelte` 只渲染当前页常规文章，移除内置的页码输入/翻页逻辑与 `.site-pagination*` 旧标记；分页标题/描述附带「第 N 页，共 M 页」
- 书影音游（页面开关当前关闭）的客户端分页改用同一套样式的 `BangumiPagination.astro` + `src/utils/bangumi-pagination.ts`（保留筛选重置第一页、跨断点重排与 `swup:content:replaced` 重绑），旧 `src/components/common/ClientPagination.astro` 已删除
- 验证：`pnpm check` 0 错误；`pnpm build` 282 页通过；浏览器实测 `/posts/` → `/posts/2/` → `/posts/4/`、Swup 站内切页、亮/暗色与窄屏均正常；临时启用 `/bangumi/` 实测新分页后已还原开关
