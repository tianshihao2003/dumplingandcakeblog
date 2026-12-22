---
version: "v1.76.0"
date: 2026-12-22
time: "10:30"
type: feature
description: 移植 MDX 指令组件（27 个）并沉淀通用 Markdown 阅读样式参考与完整组件指南
---

## MDX 指令组件上线

- 新增 `src/plugins/remark-mdx-directive-components.js`，在 `.mdx` 文章里支持 `::name{...}` / `:::name{...}` 行级指令与 `:name[文字]{...}` 行内指令，接入 `astro.config.mjs` 的 `markdown.processor`（排在 `parseDirectiveNode` 之前）并由 `mdx()` 继承；MDX 文章代码块同时走 expressive-code，具备行号列、语言徽章、语法高亮与复制按钮
- 新增 `src/components/mdx/` 共 27 个组件：Accordion、Tabs / Tab、Timeline、Chat、SocialLinks、Folding、CardList、LinkCard、LinkBanner、Alert、Quote、Quiz、Title、Pic、VideoEmbed、EmojiTail、StepChecklist、Mermaid，以及行内 Badge、Key、Tip、Copy、CodeLang、ProfileCard、Blur、ArtText
- 适配本站：Mermaid 复用浏览器端 mermaid@11 渲染（`src/plugins/mermaid-render-script.js` 增加 Swup 换页重画）；Chat 头像取 `profileConfig.avatar`；Quote 默认图标用内置 material-symbols；Tabs / StepChecklist / ArtText 接入 `swup:content:replaced` 生命周期，Tabs 使用 AbortController 清理
- 新增通用阅读样式参考 `docs/markdown-reading-style.md` 与 `docs/markdown-reading-style.css`（`--md-*` 令牌，不依赖本站主题变量，可直接搬到其他站点）
- 新增指南文章 `src/content/文章/博客指南/网页版通用Markdown阅读样式与MDX组件指南.mdx`：组件总表、参数说明、可直接复制的示例与真实演示
- 同步更新根 `CLAUDE.md` §2 / §5.23 / §15 与 `docs-site/guide/content.md`
