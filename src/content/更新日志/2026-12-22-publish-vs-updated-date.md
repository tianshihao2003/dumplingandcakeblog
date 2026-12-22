---
version: "v1.76.1"
date: 2026-12-22
time: "16:00"
type: improvement
description: 明确发布日期 published 与更新日期 updated 两套逻辑：更新旧文只改 updated，顶部「最后更新于」与 JSON-LD dateModified 跟随 updated，发布日期/RSS/排序/归档仍用 published
---

## 发布日期与更新日期分开

文章现在明确区分两套日期：`published` 是首次发布日期，`updated` 是最后更新日期（可选，`src/content.config.ts` posts schema 与 `.pages.yml` 后台「更新时间」字段对齐）。

- 写作规则：**更新旧文章只加/改 `updated`，绝不动 `published`**；旧文不会因此重新排序或重新推送 RSS（规则写入 `CLAUDE.md` §5.24.5 与反模式清单、`docs-site/guide/content.md`、博客文章《博客使用指南》）
- 文章页顶部 `#outdated-info`「最后更新于 X」与过时提示基准取 `updated ?? published`（用 UTC 格式化日期，避免构建机时区导致日期偏移）；信息栏的发布日期始终只用 `published`
- JSON-LD（BlogPosting）新增 `dateModified`（`updated ?? published`），`datePublished` 仍为 `published`
- RSS `pubDate` 保持用 `published`；排序、置顶、归档、统计、热力图、文章卡等仍按 `published`
- 「最后更新日期」口径收口到 `src/utils/date-utils.ts#getLastModifiedDate()`，文章详情页与右侧目录面板「站点最近更新」统计共用
- 涉及文件：`src/pages/posts/[...slug].astro`、`src/utils/date-utils.ts`、`src/pages/rss.xml.ts`、`src/components/layout/ArticleTocPanel.astro`、`.pages.yml`、`src/config/siteConfig.ts`、`src/types/config.ts`
