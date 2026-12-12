# 文章与内容目录

## 文章放在哪

```text
src/content/文章/<分类>/<文件名>.md
src/content/文章/<分类>/<文件名>.mdx
```

- 分类 = 文件夹路径，frontmatter 里写 `category` 会被忽略。
- 排序：`published` 倒序；同分类可用 `order` 调整；`pinned: true` 置顶。
- 草稿：`draft: true`，生产构建不显示。
- 封面：`image` 支持相对路径、`/` 开头的 public 路径、远程 URL。

## 常用 frontmatter

```yaml
---
title: 文章标题
published: 2026-12-09
description: 列表页摘要
image: ./assets/cover.webp
tags: [Astro, 博客]
pinned: false
draft: false
---
```

## Markdown / MDX 能力

- KaTeX：`$...$` 与 `$$...$$`
- Mermaid：代码块 ` ```mermaid `
- PlantUML：代码块 ` ```plantuml `
- 代码组、可折叠代码块、语言徽章
- MDX 组件：`src/components/mdx/`（Tip、Tabs、Timeline、CardList、Chat 等）
- 图片：支持图组与 Fancybox 放大

## 内容同步

`src/content` 是副本，真正的内容在 Obsidian 库：

```bash
pnpm sync          # 复制 vault/blog → src/content
pnpm sync:clean    # 同时删除目标里多余文件
pnpm images        # 上传文章图片到图床
```

在 `src/content` 里执行任何 `pnpm` 都会失败，先回仓库根目录。

## 分类与标签页

- 分类页：只有 `/categories/` 知识图谱；单个分类页（`/categories/<分类>/`）已删除，分类链接统一落到图谱页。
- 标签页：`/tags/` 与 `/tags/<标签>/`。
- 归档：`/archive/`，按时间、分类、标签筛选。

## 新增公开集合

三处一起改：

1. `src/content.config.ts` 定义 schema
2. 根 `.gitignore` 加 `!src/content/<目录>/` 放行
3. `.pages.yml` 后台字段与 zod 对齐
