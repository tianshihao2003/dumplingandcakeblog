---
version: "v1.78.2"
date: 2026-12-25
time: "15:40"
type: improvement
description: 文章分类「博客指南」文件夹更名为「博客总结」，文章 URL、分类名与相关文档同步更新
---

## 分类目录更名

- Obsidian 源库 `blog/文章/博客指南/` → `blog/文章/博客总结/`
- 博客仓 `src/content/文章/博客指南/` → `src/content/文章/博客总结/`
- 分类名由文件夹路径自动推导，文章 URL 变为 `/posts/博客总结/<文章名>/`（旧 `/posts/博客指南/...` 链接不再存在）
- 目录图标映射 `src/components/widget/PostDirectoryList.astro` 的 `博客指南` 改为 `博客总结`
- 同步更新 `博客功能备忘.mdx` 示例路径、`README.md`、`README.en.md`、`CLAUDE.md`、`docs/markdown-reading-style.md` 中引用的目录路径
