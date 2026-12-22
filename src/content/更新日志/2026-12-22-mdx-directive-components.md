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
- 适配本站：Mermaid 复用浏览器端 mermaid@11 渲染（`src/plugins/mermaid-render-script.js` 增加 Swup 换页重画）；Chat 用户头像取 `profileConfig.avatar`、助手用「捣蛋团」专属头像；Quote 默认图标用内置 material-symbols；Tabs / StepChecklist / ArtText 接入 `swup:content:replaced` 生命周期，Tabs 使用 AbortController 清理
- 新增通用阅读样式参考 `docs/markdown-reading-style.md` 与 `docs/markdown-reading-style.css`（`--md-*` 令牌，不依赖本站主题变量，可直接搬到其他站点）
- 新增指南文章 `src/content/文章/博客指南/网页版通用Markdown阅读样式与MDX组件指南.mdx`：组件总表、参数说明、可直接复制的示例与真实演示
- 同步更新根 `CLAUDE.md` §2 / §5.23 / §15 与 `docs-site/guide/content.md`
- 正文样式对齐参考站 my-blog：行内代码恢复 8px 胶囊圆角（`.custom-md` 内恢复 Tailwind 圆角令牌），正文表格恢复 `display: table` 列宽、圆角外框与 `.horizontal-scroll-container` 横向滚动容器（`scrollbar-utils.ts`）
- 修复 ArtText 演示与参数/语法面板重叠：Tabs 初始化等待 `DOMContentLoaded`，不再在 HTML 解析中途提前标记 `data-ready`
- Chat 助手改为本站「捣蛋团」：专属头像 `src/assets/images/chat-tandangui.webp`（加载失败退回文字头像）、文案改用调皮语气；指南演示与参数同步更新
- 指南示例图片统一替换为站内封面图 `Q版本-20261021-10.webp`（Pic 宫格首图与其余示例图、LinkCard / LinkBanner 的 banner、ProfileCard 演示头像），对应说明改为「蓝发小女仆封面」系列文字；Chat 的捣蛋团助手头像保持专属头像不变
- 新增 `CLAUDE.md` §5.24「文章写作与 MDX 表达规范」（场景 → 组件速查、`.mdx` 约定、AI 创意提案机制）并在 `AGENTS.md` 加一行指引
