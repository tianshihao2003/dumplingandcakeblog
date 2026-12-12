---
version: "v1.69.6"
date: 2026-12-12
time: "21:50"
type: removal
description: 彻底删除单个分类页：路由、开关、URL 生成代码和导航「分类」下拉全部移除
---

## 单个分类页删掉了

`/categories/博客指南/`、`/categories/技术分享/` 这类页面连同生成它们的代码一起删了：

- 删除 `src/pages/categories/[...category].astro`，这些 URL 现在直接 404
- 删掉 `siteConfig.pages.categoryPages` 开关（没有页面可开关了）
- `getCategoryUrl()` 恒返回 `/categories/`，分类链接全部落到知识图谱页
- 清掉 `category-tree.ts` 里残留的旧 URL 生成（`CategoryNode.url`、`getCategoryTrail`、`localGetCategoryUrl`）
- 导航「分类」下拉和移动端菜单的分类分组一并去掉；图谱入口保留在「文章 → 图谱」
- 知识图谱页里给爬虫看的分类内链清单也没了（链接本来就全指向自己）
