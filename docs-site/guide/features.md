# 评论、搜索与阅读

## 评论

`src/config/commentConfig.ts` 的 `type` 五选一：

```ts
type: "none" | "waline" | "twikoo" | "giscus" | "disqus" | "artalk";
```

- 文章评论与说说评论共用入口，但各自加载逻辑不同。
- Waline 需要 `PUBLIC_WALINE_SERVER`；邮箱是否必填在 `waline` 段配置。
- 全站文章等评论区统一使用同一套组件：`src/components/comment/CommentSection.svelte`（输入卡 + 楼中楼 + 表情/图片），样式在 `styles/components/comment-section.css`，宽度 `55rem` 居中；覆盖文章、友链、书架、影视与游戏、足迹、置顶说说。
- 各页面只需传不同 `path`：文章 `/posts/<slug>`、友链 `/friends/`、书架 `/books/`、影视与游戏 `/movies-games/`、足迹 `/life/places/`、说说 `/moments/`、置顶说说 `/moments/pinned/`。
- `/guestbook/` 留言板单独使用`src/components/features/GuestbookChat.svelte`（Composer + Message 子组件），沿用 `guestbookConfig` 公告、`utils/guestbook-chat` 数据规范与 `guestbook-chat.css`；桌面/手机全屏显示、无页脚与底部悬浮坞、标题栏与底栏输入框固定在视口，中间消息区独立滚动，支持公告弹窗、成员侧栏、表情/图片、语音输入与评论管理。
- 说说单条动态的评论弹窗使用 `src/components/moments/MomentCommentChat.svelte`，悬浮卡片内复用同一套 `GuestbookChatComposer` / `GuestbookChatMessage` 与 `guestbook-chat.css`，并保留 `>>MOMENT>>…<<MOMENT<<` 引用动态机制。
- 说说旧评论中的 `>>MOMENT>>…<<MOMENT<<` 与回复标记在展示时自动清理；从动态卡片打开评论弹窗仍会带上当前动态引用。
- 关掉评论后，页面不会渲染评论区，也不会请求评论服务。

## 书架

`/books/` 使用移植自 [book-wall](https://github.com/edumesnil/book-wall)（MIT）的 3D 书本与阅读器，代码在 `src/components/pages/books/bookwall/`，许可证见同目录 `LICENSE`。书架本身是页面里的有限行，不是无限画布。

- 页面保留 `PageTitle`（BOOKS / 我的书架 / 简介）和「上次更新 + 读过 / 在读 / 想读」统计
- 数据在 `src/pages/books/index.astro` 从 `bangumi` 集合的 `category === "book"` 条目映射：标题、作者、封面、读完日期、评分、简介和高亮划线
- 封面直接使用 frontmatter 的远程图片；加载失败时自动回退到排版封面
- 桌面每行 7 本、移动端每行 5 本，页面正常滚动；点书打开、拖动旋转、翻面看笔记、键盘方向键与 Esc 关闭；背面笔记摘要最多 160 字
- 阅读器的「打开」按钮进入 `/books/<slug>/` 阅读笔记页，该页复用文章详情 UI（`post-hero`、`post-accordion`、`#post-container`、右侧目录与评论）
- 主题色读博客的 `--page-bg` / `--deep-text` / `--link-color`，明暗模式跟随 `:root.dark`
- 评论区在书架下方正常滚动进入；桌面端也可用右下角统一浮动按钮

## 搜索

- 使用 Pagefind，构建时自动生成索引；生产环境延迟到首次交互再加载。- 入口：灵动岛搜索按钮、移动端 Dock、`/search/` 页面、快捷键 `Ctrl/⌘ + K`。
- 本地开发没有索引时搜索会返回空，`pnpm build` 后才有完整结果。

## 首屏加载动画

- 只在桌面端（≥769px）首页首次直出时显示：全屏底色 + 圆形进度环 + 小脸 + 百分比；Swup 站内跳转不会重复出现，窄屏/非首页直接跳过。
- 进度按首屏图片（仅非 lazy）+ 字体加载推进，最多等 3 秒（`DEFAULT_MAX_WAIT = 3000ms`）；超时停在 99% 直接退场，不等 `window.load`，避免慢网下卡在 100%。
- 退场：进度追上后停 120ms，再播约 0.9 秒退场动画（环/气泡淡出、眼睛飞进灵动岛），结束后派发 `firefly:page-loader-hidden`。
- 组件：`src/components/features/PageLoader.astro`；样式：`styles/components/page-loader.css`；控制器：`utils/page-loader-controller.js`。
- `prefers-reduced-motion` 下直接隐藏不播退场；显隐由脚本控制（无 JS 时不会自动隐藏）。

## 文章详情页

文章详情页版式对齐参考站 `my-blog`：

- 正文列宽 `55rem`（880px）居中；正文卡片 `#post-container` 宽 `56.5rem`（904px），内边距 `px-3`（12px）。
- 标题区 `.post-hero`、元信息手风琴 `.post-accordion`、许可协议卡、上下篇 `.post-pager-row` 同宽 `55rem` 居中。
- 右侧目录面板：`min-width: 96rem` 且精细指针时显示，`fixed; top: 8rem; left: calc(50% + 28.25rem + 1rem); width: 18rem`，最大高度 `min(40rem, 100dvh - 10rem)`；目录面板底边最多停在「相关文章」分隔线上方 24px。
- 相关文章固定显示在文章底部（`RelatedPosts` + `PostSectionDivider` 分隔线），不再占用右侧目录面板视图。
- 右下角浮动坞按钮（桌面端与移动端）统一为参考站 FloatingDock `.dock-btn` 样式与交互：50×50、圆角 `1.25rem`、`--navbar-bg` 底色、无描边，悬停/聚焦/选中时图标旋出、文字旋入；回到顶部按钮使用右下角气泡式弹出/缩回动画。影视与游戏、动态页的移动端筛选按钮通过 `slot="dock-tools"` 注入同一个悬浮坞，共用这套样式和纵向排列，不再单独 fixed 定位。
- 宽度不足（<96rem）时右下角显示目录按钮，点击展开底部抽屉 `#dock-drawer-toc`：标题「目录」、序号/圆点层级、当前项主题色竖条，支持点按/拖拽 grabber 展开收起；移动端复用的右下角目录入口同样打开这套抽屉。
- 评论区 Waline 请求带 15 秒超时兜底：失败或超时会显示重试提示，不再无限停留在加载骨架。
- 正文 Typography 使用 `prose-base`（16px / 行高 28px），Markdown 标题、引用、表格、代码块样式见 `styles/features/markdown.css` 与 `styles/vendor/expressive-code.css`。
- 旧版面包屑、信息面板卡、文章朗读播放条与分享海报已移除；文章分享改为标题区/目录面板/许可卡共用的分享弹窗。

## 统计（Umami）

- 追踪脚本自托管在 `public/umami.js`（从 Umami 实例 `/script.js` 原样保存），`Layout.astro` 在 `<head>` 用官方 `defer` 写法同源加载，不阻塞 `DOMContentLoaded`。
- 脚本标签属性：`data-website-id`（`PUBLIC_UMAMI_WEBSITE_ID`）、`data-host-url`（`PUBLIC_UMAMI_BASE`，默认 `https://umami.tsh520.cn`）、`data-domains`（`siteConfig.analytics.umamiAnalytics.domains`，默认 `blog.tsh520.cn`）、`data-exclude-hash="true"`、`data-exclude-search="true"`。
- 首页 UV / PV（`HomeDataLayer.astro` / `HomeDataLayerLegacy.astro`）与文章浏览量（`VisitorCount.astro`）的分享统计 API base 统一取 `analytics.umamiAnalytics.hostUrl`（= `PUBLIC_UMAMI_BASE`），不再从追踪脚本地址推导。
- Umami 升级后需手动重新下载覆盖 `public/umami.js`。

## 音乐

- `src/config/musicConfig.ts`：Meting API、歌单 id、播放器样式。
- 控制器是 `src/utils/music-player-controller.ts`，跨 Swup 导航保持播放。
- 桌面端右下角是悬浮唱片：点击展开控制条，可拖动换位置；只在首页首屏出现，往下滚过首屏时淡出，移动端由底部 Dock 承接。
- 灵动岛收起态可以显示正在播放的封面与波形（可选）。

## 特效

| 特效 | 配置 |
| --- | --- |
| 樱花 | `sakuraConfig.ts` |
| 玻璃雨珠 | `homeConfig.hero.rain` |
| 像素揭示 | 图片组件自动启用 |
| Live2D / Spine | `pioConfig.ts` |
| 打字机 / 对话 | 首页相关组件 |

## 代码块与图表

- 代码块：`expressiveCodeConfig.ts`，支持主题、行号、语言徽章、折叠。
- 数学：KaTeX；图表：Mermaid、PlantUML。
- Mermaid / PlantUML 的渲染脚本在 `src/plugins/`，图表支持平移缩放。
