---
title: 网页版通用 Markdown 阅读样式
published: 2026-12-22
updated: 2026-12-25
description: 整理一套可直接搬运到任意站点的 Markdown 正文阅读样式参考与纯 CSS：设计语言、令牌说明和迁移步骤。
pinned: true
order: 2
tags:
  - 使用文档
  - Markdown
  - Astro
---

## 网页版通用的 Markdown 阅读样式

本站正文的排版实践（阅读列宽、行高、标题短线、链接虚线、波浪下划线、引号引用、代码块、表格等）已经抽成一份**不依赖本站主题变量、可直接复制到其他站点**的参考文档与纯 CSS：

- 说明文档：`docs/markdown-reading-style.md` · [GitHub 查看](https://github.com/tianshihao2003/dumplingandcakeblog/blob/main/docs/markdown-reading-style.md)
- 配套 CSS：`docs/markdown-reading-style.css` · [GitHub 查看](https://github.com/tianshihao2003/dumplingandcakeblog/blob/main/docs/markdown-reading-style.css)

### 设计语言速览

| 维度 | 取值 / 做法 | 说明 |
| --- | --- | --- |
| 阅读列宽 | `55rem`（约 880px） | 容器自带 `clamp()` 响应式内边距 |
| 正文行高 | `1.85`，段落间距 `1.05em` | 中文长文阅读节奏 |
| 字体 | 无衬线正文 + JetBrains Mono 等宽 + 衬线引用 | 全部提供 fallback，不强制加载字体 |
| 主色 | 中性灰阶 + 低饱和青瓷强调色 `--md-accent` | 强调只落在标题短线、列表标记、引用符号、波浪线上 |
| 圆角 | `0.25rem` / `0.5rem` / `0.75rem` | 行内代码中圆角，代码块/图片/卡片大圆角 |
| 链接 | `border-image` 画短划虚线，悬停变主题色 | 比默认实线更松 |
| 强调 | 加粗主题色波浪线、斜体紫色波浪线 | 不靠高饱和文字色 |
| 引用 | 无左侧色条，大号衬线 `“` 下缘淡出 | 引号压在正文下方，悬停轻微上浮 |
| 代码 | 行内浅底描边 chip；代码块独立底色 | 与块级节奏一致 |
| 分隔线 | `0.25em` 粗虚线、上下 `2.5em` | 让分隔承担段落呼吸 |
| 深色模式 | `.dark .markdown-reading` 或 `[data-theme="dark"]` | 只替换 `--md-*` 变量 |

### 怎么搬去其他站点

1. 复制 `docs/markdown-reading-style.css` 到目标项目。
2. 给 Markdown 渲染出来的容器加上 `markdown-reading` 类名。
3. 深色模式二选一：根节点带 `.dark` 类，或者容器加 `data-theme="dark"`。
4. 需要换配色/字体时，只改 `.markdown-reading` 里的 `--md-*` 变量（亮色与深色各一套）。

最小结构：

```html
<article class="markdown-reading">
  <!-- 这里放 Markdown 渲染出来的 HTML -->
</article>
```

> 本站实际实现位于 `src/styles/features/markdown.css` 与 `src/styles/features/markdown-extend.css`，正文容器 `.custom-md` 使用站内令牌（`--article-title-marker`、`--article-surface-bg`、`--card-surface`、`--card-border` 等）。通用 CSS 是把同一套排版骨架抽出来、换成 `--md-*` 令牌的版本；更详细的令牌清单、迁移建议与每个小节的设计说明见 `docs/markdown-reading-style.md`。

## 页脚脚注

页脚不是 MDX 组件，是 Markdown 自带的脚注语法：正文里写 `[^标记]`，文末写 `[^标记]: 说明`，构建时自动在文章末尾生成「脚注」区，带编号和返回正文的跳转链接。适合放来源链接、补充说明这类不打断正文的内容。

正文里引用脚注[^note]，可以引用多个[^another]。

```md
正文里引用脚注[^note]，可以引用多个[^another]。

[^note]: [参考来源](https://example.com)
[^another]: 补充说明文字，支持 **Markdown**。
```

[^note]: [参考来源](https://example.com)
[^another]: 补充说明文字，支持 **Markdown**。
