---
version: "v1.76.5"
date: 2026-12-22
time: "18:30"
type: improvement
description: 升级 Astro 7.1.6 → 7.5.3 并同步升级 @astrojs/mdx 等官方配套包
---

## Astro 7.5.3 依赖升级

- `astro` 7.1.6 → 7.5.3，官方配套包同步升级到最新稳定版：`@astrojs/mdx` 7.0.5 → 8.2.1、`@astrojs/markdown-remark` 7.2.2 → 7.4.0、`@astrojs/markdown-satteri` 0.3.5 → 0.5.1、`@astrojs/svelte` 9.0.1 → 9.1.7、`@astrojs/sitemap` 3.7.3 → 3.7.8、`@astrojs/rss` 4.0.19 → 4.0.20、`@astrojs/check` 0.9.10 → 0.9.12、`@astrojs/ts-plugin` 1.10.10 → 1.11.1
- 未改动无关依赖的 package.json 声明；`pnpm-lock.yaml` 按新依赖图同步（Astro 7.5 内置新编译器与 Vite 8 依赖链）
- `pnpm check` 0 errors / 0 warnings、`pnpm build` 与关键页面（首页、`/posts/` 分页、MDX 指南、`/movies-games/`、`/archive/`、博客功能备忘等）自查通过，未发现需要改代码的 API 变化
- 文档同步：`AGENTS.md`、`CLAUDE.md` 第 1/16 节、`README.md`、`README.en.md` 的 Astro 版本描述更新为 7.5.3
