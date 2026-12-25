# 网页版通用 Markdown 阅读样式参考

这份文档整理自本站（团子和蛋糕的博客）与参考站 my-blog 的正文排版实践，目标是把「读起来舒服的 Markdown 正文」抽成一份**不依赖任何框架、不依赖本站主题变量**的通用参考。

配套的纯 CSS 文件：[`docs/markdown-reading-style.css`](./markdown-reading-style.css)（可直接复制进任意静态站点、文档站、Astro / VitePress / Next.js 项目）。

> 本站文章里的同款介绍见 `src/content/文章/博客总结/网页版通用Markdown阅读样式与MDX组件指南.mdx`。

---

## 1. 怎么用（三步）

1. 把 `docs/markdown-reading-style.css` 整份复制到目标项目（或改成 `.css` 模块）。
2. 给渲染后的 Markdown 容器加类名 `markdown-reading`：

   ```html
   <article class="markdown-reading">
     <!-- 这里放 Markdown 渲染出来的 HTML -->
   </article>
   ```

3. 深色模式二选一：
   - 根节点带 `.dark` 类（如 `<html class="dark">`），CSS 里已写 `.dark .markdown-reading`；
   - 或者给容器加 `data-theme="dark"`：`<article class="markdown-reading" data-theme="dark">`。

如果目标站点的正文已经是 Tailwind Typography（`prose`）或别的排版方案，**不需要整套替换**：可以只取 `--md-*` 令牌和对应小节的规则，覆盖想改的部分即可。

---

## 2. 设计语言

本站正文整体走「极简中性灰阶 + 一点手账感」：

| 维度 | 取值 | 说明 |
| --- | --- | --- |
| 阅读列宽 | `55rem`（约 880px） | 与文章评论框同宽；外层 `markdown-reading` 已带 `clamp()` 响应式内边距 |
| 正文行高 | `1.85` | 中文长文阅读节奏；段落间距 `1.05em` |
| 字体 | 无衬线正文 + JetBrains Mono 等宽 + Georgia / 宋体衬线（引用与批注） | 不强制加载字体，全部给 fallback 栈 |
| 主色 | 中性近黑 / 近白，`--md-accent` 是低饱和青瓷色 | 强调只落在标题短线、列表标记、引用符号和加粗波浪线上 |
| 圆角 | 小 `0.25rem` / 中 `0.5rem` / 大 `0.75rem` | 行内代码用中圆角，代码块、图片、卡片用大圆角 |
| 链接 | 短划虚线（`border-image`） | 比普通实线下划线更松，悬停变主题色 |
| 强提示 | 加粗带主题色波浪线；斜体带紫色波浪线 | 不依赖高饱和文字色，保持正文黑白灰 |
| 引用 | 无左侧色条，大号衬线 `“` + 下缘淡出 | 引号压在文字下方，hover 轻微上浮 |
| 代码 | 行内浅底描边 chip；代码块独立底色 + 大圆角 | 代码块与正文块级节奏一致 |

颜色令牌全部写成 `--md-*` 变量；亮色与深色是**同一套变量名**的两组值，所以换主题只需要：

- 改 `:root` 或 `.markdown-reading` 里的亮色令牌；
- 改 `.dark .markdown-reading` / `[data-theme="dark"]` 里的深色令牌；
- 或者干脆覆盖这些变量接进自己的主题系统（下文第 4 节列了清单）。

---

## 3. 分节设计说明与移植注意事项

### 3.1 标题层级

- h1 到 h6 共用一个基础块：`font-weight: 700`、`line-height: 1.35`、`scroll-margin-top: 5.5rem`（给固定顶栏锚点跳转留位）。
- 字号阶梯：h1 `1.9em` → h2 `1.5em` → h3 `1.25em` → h4 `1.08em` → h5/h6 `1em`。
- **手绘短线**：h2 / h3 的 `::after` 用内联 SVG `mask-image` 画一条略微不规则的 7px 笔触，比 `border-bottom` 更像手写；不需要这种风格可以直接删掉 `h2::after, h3::after` 这一段。
- 标题目录锚点 `.anchor` 默认透明，标题 hover 才显示，避免正文旁边常驻一排 `#`。

### 3.2 段落与行内强调

- `p` 间距 `1.05em`，首尾子元素去掉多余 margin（`> :first-child` / `> :last-child`），避免和相邻组件块叠加空白。
- `strong` / `em` 都保留了 `wavy` 下划线，只是颜色分开：加粗用主题色 `--md-accent`，斜体用紫色 `--md-italic-mark`。这是本站识别度最高的两个细节，移植时至少保留 `--md-accent` 那一层即可。
- 链接虚线用 `repeating-linear-gradient` 塞进 `border-image`，比 `text-decoration: dashed` 更能控制每段短划的长度与间距；`box-decoration-break: clone` 保证多行链接每一行都有下划线。

### 3.3 代码

- 行内 `code`：浅底 + 1px 描边 + 中圆角，`font-size: 0.88em`，`overflow-wrap: anywhere` 防长路径撑破。
- `pre`：独立背景、1px 描边、大圆角、`overflow-x: auto`；`pre code` 重置掉行内 chip 的底色与边距，保持纯文本。
- 如果目标站点用 **expressive-code / Shiki / highlight.js** 做高亮，建议保留它们自己的语法色，只复用 `pre` 的外框规则（`pre:has(.expressive-code)` 已有占位说明）。本站实际使用的是 expressive-code + 按页拆包的样式。

### 3.4 引用块

- 不画左侧 3px 竖条，改用 `blockquote::before` 的 `“`（衬线字体、`3.2em`、`opacity: 0.55`、`mask-image: linear-gradient(white, transparent)` 让底边淡出）。
- `isolation: isolate` + `z-index: -1` 让引号浮在正文之下；`font-size: 1.14em`、`line-height: 1.7` 让引用比正文略显郑重。
- 去掉浏览器 / 排版库给 `blockquote p` 默认加的首尾引号（`p::before, p::after { content: none }`）。
- 如果目标站点有 `rehype-callouts`（`[!NOTE]` 这类提示块），它们通常渲染成 `blockquote.callout` 或 `div.callout`，本项目另外给 callout 用了淡色圆角底（见 `.custom-md .callout`），通用版未内置，可按需追加。

### 3.5 列表

- 列表左缩进 `1.6em`，行距 `0.35em`，标记颜色用 `--md-accent`。
- 嵌套列表只加少量上下 margin（`0.35em`），不要沿用系统默认的大缩进。
- 任务列表 `input[type=checkbox]` 用 `accent-color: var(--md-accent)` 与站点主色统一。

### 3.6 表格

- 不画竖线：表头下方一条横线，正文行之间 `tbody tr + tr td` 一条横线；斑马纹只留 `3%` 的极浅混合，避免灰阶断层。
- 宽表横向滚动：通用版给 `table` 加了 `display: block; overflow-x: auto;`（沿用本站 `content.css` 的做法），同时保留 `.table-scroll` 包裹容器的可选方案；任选其一即可。
- 单元格 `min-width: 7.5rem` + `word-break: break-word`，保证中文长句能换行。

### 3.7 图片与媒体

- 图片块级居中、`max-width: 100%`、大圆角、轻投影（`--md-shadow-soft`）。
- `figure` / `figcaption` 采用小号灰字居中说明，适合 `rehype-figure` 这类插件自动包出来的图注。
- `iframe` / `video` 同样统一圆角与块级间距，视频嵌入组件可以继续用这套外框。

### 3.8 分隔线、脚注、折叠

- `hr` 用 `0.25em dashed` 且上下留 `2.5em`，让分隔本身承担段落呼吸。
- GFM 脚注：引用链接渲染成 `[1]` 样式主题色上标，返回箭头 hover 变主题色；文末脚注区缩小到 `0.86em` 灰字并加顶部分隔线。
- `details` / `summary` 提供默认折叠容器样式，供 Markdown 原生折叠或自定义组件复用。

### 3.9 动效与无障碍

- 所有过渡只做 `opacity` / `transform` / `color`，并且 `@media (prefers-reduced-motion: reduce)` 里全部关闭。
- 标题保留 `scroll-margin-top`，固定导航栏的站点不会出现锚点跳转后被顶栏遮住。

---

## 4. 快速改造成自己站点的主题

只需要改 `.markdown-reading` 里的这些变量（亮色 / 深色各一套）：

```css
--md-page-bg       /* 页面底色，仅用于计算混合色 */
--md-text          /* 正文 */
--md-heading       /* 标题、加粗 */
--md-muted         /* 次要文字、图注、脚注区 */
--md-border        /* 表格线、hr、details 边框 */
--md-surface       /* 表头、kbd、details 底色 */
--md-code-bg / --md-code-border / --md-code-text
--md-pre-bg / --md-pre-border
--md-accent        /* 标题短线、列表标记、引用引号、加粗波浪线 */
--md-link / --md-link-hover
--md-italic-mark   /* 斜体波浪线 */
--md-mark-selection
--md-shadow-soft
```

字体栈与间距也全是变量（`--md-font-sans` / `--md-font-mono` / `--md-font-serif`、`--md-max-width`、`--md-body-size`、`--md-body-line-height`、`--md-paragraph-gap`、`--md-radius-*`）。

如果目标站点是 **Astro + Tailwind v4 + prose**（像本站），推荐做法是：

- 保留 `prose` 的基础排版，只把上面这套规则作为「覆盖层」挂到正文容器（本站实现在 `src/styles/features/markdown.css`，用 `.custom-md` 类名与 `#post-container .custom-md` 局部覆盖）；
- 把主题令牌（`--deep-text`、`--content-meta`、`--article-surface-bg`、`--card-surface`、`--card-border` 等）映射到 `--md-*`，或者直接把 `--md-*` 指向站内变量；
- 站点里如果有 **MDX 交互组件**（提示框、标签页、时间线等），组件样式可以继续读取同一套 `--md-*` 令牌，保证正文与组件视觉一致。

---

## 5. 与本站真实实现的关系

| 通用参考 | 本站实现位置 |
| --- | --- |
| `docs/markdown-reading-style.css` | 抽取自 `src/styles/features/markdown.css`、`src/styles/features/markdown-extend.css` 与参考站 my-blog 的 `markdown.css` |
| 正文容器 `.markdown-reading` | 本站文章页使用 `src/components/common/Markdown.astro` 输出的 `.custom-md`，并用 `#post-container .custom-md` 覆盖正文强调色 |
| MDX 组件令牌 | `src/components/mdx/*.astro` 使用站点令牌（`--article-surface-bg`、`--card-surface`、`--card-border`、`--article-title-marker` 等）与 `src/styles/main.css` 中的 4 个别名变量 |
| 手绘短线 / 链接虚线 / 引号引用 | 与参考站 my-blog 的 `markdown.css` 同一套设计语言，已按本站两套 `:root` / `:root.dark` 令牌适配 |

> 通用 CSS 文件刻意不引用本站任何变量名（除自己声明的 `--md-*`），复制到别的仓库时不需要带任何主题文件；本站的 MDX 组件与正文实现见 `src/styles/features/markdown.css` 与 `src/components/mdx/`。
