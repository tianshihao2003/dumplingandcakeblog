---
version: "v1.74.3"
date: 2026-12-17
time: "22:15"
type: improvement
description: 文章列表与书影音游分页统一为同一套样式，并清理遗留分页样式
---

## 分页样式统一

- 全站通用分页样式集中到 `src/styles/components/pagination.css` 的 `.site-pagination*`（沿用文章列表原样式：44px 独立方块按钮、虚线页码框、页码可输入回车跳转、留空回车跳末页、超范围自动夹取）
- 文章列表 `ArticleVirtualList.svelte` 改用共用类名，删除未使用的数字页码生成逻辑与 `.article-list-pagination*` 样式
- 书影音游 `ClientPagination.astro` 重写为同一套标记与样式，补齐页码输入跳转，保留筛选重置回第一页与跨断点重排；删除始终隐藏的桌面完整分页、Tailwind safelist 与内联样式块
- 清理旧遗留：删除全仓无引用的旧静态分页组件 `src/components/common/Pagination.astro` 及 `README` 对应条目；删除 `pagination.css` 的 `.pagination-*`、`apps.css` 的 `.apps-pagination*` 旧样式；评论、动态、朋友圈等组件自带的「加载更多」未动
- 验证：`pnpm check` 0 错误；Playwright 浏览器实测文章列表与书影音游（临时启用 `/bangumi/` 后已还原开关）分页样式一致、翻页/输入跳转/筛选重置/移动端断点均正常
