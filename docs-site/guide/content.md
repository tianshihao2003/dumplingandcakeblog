# 文章与内容目录

## 文章放在哪

```text
src/content/文章/<分类>/<文件名>.md
src/content/文章/<分类>/<文件名>.mdx
```

- 分类 = 文件夹路径，frontmatter 里写 `category` 会被忽略。
- 排序：`published` 倒序；同分类可用 `order` 调整；`pinned: true` 置顶。
- 日期：`published` 是首次发布日期，发布后不要改；`updated` 是最后更新日期（可选），更新旧文章只加/改 `updated`。文章页顶部「最后更新于」与 JSON-LD `dateModified` 取 `updated || published`；信息栏发布日期、RSS `pubDate`、排序/置顶/归档/统计仍只用 `published`（更新旧文不会重新推送 RSS）。
- 草稿：`draft: true`，生产构建在任何地方都不显示（归档、搜索、RSS、sitemap、统计、API、相关文章与详情页都不出现）；本地 `pnpm dev` 下可见用于预览（列表带「草稿」徽章），但不计入任何统计/计数。发布时去掉 `draft: true` 或改 `false`。
- 已弃用：放在 `src/content/文章/已弃用/` 目录下的文章全站只在 `/archive/` 归档页与文章详情页可见（归档列表带「已弃用」徽章）；首页、`/posts/`、分类/标签计数、知识图谱、搜索、RSS、sitemap、统计、热力图、相关文章、上下篇、书影音游页等出口都不显示。
- 可见性口径统一在 `src/utils/content-utils.ts`（`getPostsInScope("public" | "archive" | "counted")` 等 helper），新增页面取 posts 一律走这套 helper。
- 封面：`image` 支持相对路径、`/` 开头的 public 路径、远程 URL。

## 常用 frontmatter

```yaml
---
title: 文章标题
published: 2026-12-09
updated: 2026-12-20 # 可选：仅更新旧文章时填写，不要改 published
description: 列表页摘要
image: ./assets/cover.webp
tags: [Astro, 博客]
pinned: false
draft: false
---
```

## Markdown / MDX 能力

- KaTeX：`$...$` 与 `$$...$$`
- Mermaid：代码块 ` ```mermaid `（浏览器端渲染）；也可用 MDX 指令 `:::mermaid` + 同名代码围栏
- PlantUML：代码块 ` ```plantuml `
- 代码组、可折叠代码块、语言徽章
- MDX 组件：`src/components/mdx/`（27 个：Accordion、Tabs、Timeline、Chat、Alert、Folding、CardList、LinkCard、LinkBanner、Quote、Quiz、Title、Pic、VideoEmbed、EmojiTail、Checklist、Mermaid，以及行内 Badge、Key、Tip、Copy、CodeLang、ProfileCard、Blur、ArtText）；指令解析在 `src/plugins/remark-mdx-directive-components.js`，只对 `.mdx` 生效，组件需在 MDX 顶部 `import`
- 完整组件总表、参数与示例：博客文章《MDX 组件指南》；通用阅读样式见博客文章《网页版通用 Markdown 阅读样式》
- 通用正文阅读样式参考（可搬到其他站点）：`docs/markdown-reading-style.md` + `docs/markdown-reading-style.css`
- 图片：支持图组与 Fancybox 放大

## 内容同步

Obsidian 源库只维护 `文章`、`动态`、`书影音游`（书影音游只留 `book` / `anime`）；其余集合与书影音游 `music` / `game` 只在博客仓 `src/content` 维护。同步是三方同步（基线 `scripts/.content-sync-state.json`，不入库）：

```bash
pnpm sync          # 双向同步：源库改动推送到 src/content，GitHub 拉下来的改动反写回源库
pnpm sync:clean    # 同时把源库已删除的文件从博客仓删掉
pnpm sync:dry      # 只预检，不写文件
pnpm images        # 上传文章图片到图床，并刷新同步基线
```

GitHub / PagesCMS 改过内容后先 `git pull` 再 `pnpm sync`；两边同时改同一篇会报冲突且不覆盖任何一边，手动合并后重跑即可。在 `src/content` 里执行任何 `pnpm` 都会失败，先回仓库根目录。

## 分类与标签页

- 分类页：只有 `/categories/` 知识图谱；单个分类页（`/categories/<分类>/`）已删除，分类链接统一落到图谱页。
- 标签页：`/tags/` 与 `/tags/<标签>/`。
- 归档：`/archive/`，按时间、分类、标签筛选。

## 新增公开集合

三处一起改：

1. `src/content.config.ts` 定义 schema
2. 根 `.gitignore` 加 `!src/content/<目录>/` 放行
3. `.pages.yml` 后台字段与 zod 对齐
