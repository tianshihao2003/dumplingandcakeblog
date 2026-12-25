<div align="center">

# 团子和蛋糕的博客
> 一款清新美观的 Astro 静态博客主题模板
>
> ![Node.js >= 24](https://img.shields.io/badge/node.js-%3E%3D24-brightgreen) 
![pnpm >= 9](https://img.shields.io/badge/pnpm-%3E%3D9-blue)
![Astro](https://img.shields.io/badge/Astro-7.5.3-orange)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-blue)
>
> ![GitHub License](https://img.shields.io/github/license/CuteLeaf/Firefly)

</div>


---
📖 README：
**[简体中文](README.md)** | **[English](README.en.md)**

🚀 快速指南：
[**🖥️在线站点**](https://blog.tsh520.cn/) 

⚡ 静态站点生成: 基于Astro的超快加载速度和SEO优化

🎨 现代化设计: 简洁美观的界面，支持自定义主题色

📱 移动友好: 完美的响应式体验，移动端专项优化

🔧 高度可配置: 大部分功能模块均可通过配置文件自定义

<img alt="DangoCake 首页截图" src="./docs/images/1.webp" />
<img alt="Lighthouse 评分" src="./docs/images/Lighthouse.png" />

>[!TIP]
>
>这是一个基于 Firefly 主题模板的个人博客网站，构建于 Astro 框架之上。它具有现代设计、丰富的功能和出色的性能，是分享思想、知识和生活经验的理想平台。

## ✨ 功能特性

### 核心功能

- [x] **Astro 7.5.3 + Tailwind CSS v4** - 基于 Astro 7.5.3、Svelte 5 与 Tailwind CSS v4 的静态站点生成
- [x] **流畅动画** - Swup 页面过渡动画，提供丝滑的浏览体验
- [x] **响应式设计** - 完美适配桌面端、平板和移动设备
- [x] **国际化结构** - 界面文案集中在 `src/i18n/` 维护，当前启用简体中文
- [x] **全文搜索** - 基于 Pagefind 的客户端搜索，支持文章内容索引

### 个性化
- [x] **动态侧边栏** - 支持配置单侧边栏、双侧边栏
- [x] **文章布局** - 支持列表（单列）与网格（多列）布局；视图偏好写入 `localStorage`，刷新后保持且首屏不闪烁
- [x] **静态分页** - `/posts/` 每页固定 6 篇（列表/网格一致），生成 `/posts/2/`、`/posts/3/`… 静态分页；置顶文章全部进入轮播、不计入分页
- [x] **响应式影视与游戏库** - `/movies-games/` 网格列数随视口自适应，每页条数 = 列数 × 行数；客户端分页与左栏筛选、排序、搜索、日历联动
- [x] **字体管理** - 支持自定义字体，丰富的字体选择器
- [x] **手绘页脚** - Doodle Crew 页脚（巨型字、角色、链接、备案与版权）可通过配置自定义
- [x] **亮暗色模式** - 支持亮色/暗色/跟随系统三种模式
- [x] **导航栏自定义** - Logo、标题、链接全面自定义
- [x] **壁纸模式切换** - 横幅壁纸、全屏透明壁纸、纯色背景
- [x] **主题色自定义** - 360° 色相调节

### 页面组件
   
- [x] **留言板** - 支持留言页面
- [x] **公告栏** - 支持侧边栏公告提示
- [x] **看板娘** - 支持 Spine 和 Live2D 两种动画引擎
- [x] **站点统计** - 显示文章、分类、标签数目、文章总字数等数据
- [x] **站点日历** - 显示当月日历，以及当月的发布文章
- [x] **赞助页面** - 赞助链接跳转、收款码展示、赞助者列表、文章内赞助按钮
- [x] **分享海报** - 支持生成精美的文章分享海报
- [x] **樱花特效** - 支持樱花特效，全屏樱花效果
- [x] **友情链接** - 精美的友情链接展示页面
- [x] **番组计划 / 书影音游** - 展示动漫、游戏、书籍和音乐收藏，影视与游戏集中在 `/movies-games/`
- [x] **评论系统** - 集成 Waline 评论系统
- [x] **访问量统计** - 支持调用 Waline 自带的访问量追踪
- [x] **音乐播放器** - Material Design 3 设计风格的音乐播放器

### 内容增强
- [x] **图片灯箱** - Fancybox 图片预览功能
- [x] **浮动目录** - 动态显示文章目录，支持锚点跳转，在侧边栏目录隐藏后显示
- [x] **邮箱保护** - 让自动化爬虫程序无法直接爬到邮箱地址，被垃圾邮件骚扰
- [x] **侧边栏目录** - 动态显示文章目录，支持锚点跳转
- [x] **增强代码块** - 基于 Expressive Code，支持代码折叠、行号、语言标识
- [x] **数学公式支持** - KaTeX 渲染引擎，支持行内和块级公式
- [x] **文章随机封面图** - 从 `1.webp`–`36.webp` 本地全 WebP 封面池按文章 id 确定性选图，刷新/构建稳定，同页自动去重
- [x] **MDX 指令组件** - 支持在 `.mdx` 中使用 `::alert`、`:::tabs` 等指令组件（Accordion/Tabs/Timeline/Alert/Quiz/Checklist/Mermaid 等 27 个）
- [x] **通用 Markdown 阅读样式** - 站内正文样式与可移植参考样式（`docs/markdown-reading-style.md` / `.css`）
- [x] **Markdown扩展** - 更多的 Markdown 扩展语法

### SEO
- [x] **SEO 优化** - 完整的 meta 标签和结构化数据
- [x] **RSS 订阅** - 自动生成 RSS Feed
- [x] **站点地图** - 自动生成 XML Sitemap，支持页面过滤配置

## 🚀 快速开始

### 环境要求

- Node.js >= 24（根目录 `.nvmrc` 固定 `24.11.0`；Astro 7.5.3 要求 >= 22.23.4）
- pnpm 9.14（`packageManager` 锁定，`preinstall` 强制 only-allow pnpm）

### 本地开发部署

1. **克隆仓库：**
   ```bash
   git clone https://github.com/tianshihao2003/dumplingandcakeblog.git
   cd dumplingandcakeblog
   ```

2. **安装依赖：**
   ```bash
   # 如果没有安装 pnpm，先安装
   npm install -g pnpm
   
   # 安装项目依赖
   pnpm install
   ```

3. **配置博客：**
   - 编辑 `src/config/` 目录下的配置文件自定义博客设置

4. **启动开发服务器：**
   ```bash
   pnpm dev
   ```
   博客将在 `http://localhost:4321` 可用

### 平台托管部署
- **参考[官方指南](https://docs.astro.build/zh-cn/guides/deploy/)将博客部署至 Vercel, Netlify, GitHub Pages, Cloudflare Pages, EdgeOne Pages 等。**

   框架预设： `Astro`

   根目录： `./`

   输出目录： `dist`

   构建命令： `pnpm run build`

   安装命令： `pnpm install`

## 📖 配置说明

### 设置网站语言

站点当前仅启用简体中文（`zh_CN`），界面文案与 `src/config/siteConfig.ts` 中的 `SITE_LANG` 统一按单语言维护：

```typescript
// 定义站点语言（当前类型仅支持 zh_CN）
const SITE_LANG = "zh_CN";
```

### 配置文件结构

```
src/
├── config/
│   ├── index.ts                     # 配置索引文件（统一导出）
│   ├── siteConfig.ts                # 站点基础配置（语言、分页等）
│   ├── backgroundWallpaper.ts       # 背景壁纸配置
│   ├── profileConfig.ts             # 用户资料配置
│   ├── homeConfig.ts                # 首页视觉与内容配置
│   ├── homePortfolioShutterConfig.ts # 首页作品集快门动画配置
│   ├── mobileHomeConfig.ts          # 移动端首页配置
│   ├── navBarConfig.ts              # 导航栏与搜索配置
│   ├── sidebarConfig.ts             # 侧边栏布局与组件显隐配置
│   ├── footerConfig.ts              # 手绘 Doodle Crew 页脚（巨型字/角色/链接/备案）
│   ├── announcementConfig.ts        # 公告配置
│   ├── commentConfig.ts             # 评论系统配置
│   ├── guestbookConfig.ts           # 留言板配置
│   ├── momentConfig.ts              # 动态评论配置
│   ├── friendsConfig.ts             # 友链配置
│   ├── circleConfig.ts              # 朋友圈配置（数据源为站内 public/circle-data.json，由 .github/workflows/friend-circle.yml 更新）
│   ├── relationshipConfig.ts        # 关系/纪念日小组件配置
│   ├── sponsorConfig.ts             # 赞助配置
│   ├── licenseConfig.ts             # 许可证配置
│   ├── adConfig.ts                  # 广告位配置
│   ├── musicConfig.ts               # 音乐播放器配置
│   ├── pioConfig.ts                 # 看板娘配置（Spine / Live2D）
│   ├── sakuraConfig.ts              # 樱花特效配置
│   ├── fontConfig.ts                # 字体配置
│   ├── expressiveCodeConfig.ts      # 代码高亮配置
│   ├── coverImageConfig.ts          # 文章封面/随机封面池配置
│   ├── externalBangumiConfig.ts     # 外部书影音游数据配置
│   ├── skillsConfig.ts              # 技能/技术栈展示配置
│   ├── ttsConfig.ts                 # 文章朗读（TTS）配置
│   └── notesConfig.ts               # 已弃用/隐藏文章过滤配置
```

### 文章分页与视图

- 文章列表由 `src/pages/posts/[...page].astro` 生成静态分页：`/posts/`、`/posts/2/`、`/posts/3/`…，每页篇数由 `siteConfig.pagination.postsPerPage` 控制（当前 6 篇/页，列表与网格模式一致）。置顶文章全部进入轮播，不计入分页。
- 列表/网格视图偏好保存在 `localStorage.postListLayout`：服务端同时输出列表与网格两套视图，`Layout.astro` 的 `<head>` 内联脚本在首帧前写入 `html[data-article-view]`，刷新/切页都不会先闪列表再跳网格。
- `/movies-games/` 使用同款分页样式与算法做客户端分页：筛选、排序、搜索、日历变化时重算总页数并回到第 1 页；网格列数由 `auto-fill` 与卡片最小宽度自动决定，每页条数 = 列数 × 行数（1–2 列 4 行、3–4 列 3 行、≥5 列 2 行），窗口缩放后重算并保留筛选状态。

### 随机封面与封面池

- `public/assets/images/covers/` 共 36 张封面，全部为 WebP，按 `1.webp`–`36.webp` 连续编号，与 `src/config/coverImageConfig.ts` 的 `randomCoverImage.apis` 一一对应。
- 文章未填 `image`（或写 `image: "api"`）时，按文章 id 的确定性 hash 从封面池选图，刷新/构建结果稳定、同一篇文章各页面一致；同页（文章列表同页的置顶轮播 + 当前页文章、首页牌堆 + 分类剧场、相关文章、侧栏最近更新）做确定性去重，同页不出现重复随机封面。
- 写了真实 `image` 的文章不参与随机分配；可使用 `/assets/images/post-covers/x.webp` 本地专属封面，或外部图床 URL。新增/替换封面时保持 `covers/1.webp–N.webp` 连续编号并同步 `randomCoverImage.apis`。

## ⚙️ 文章 Frontmatter

```yaml
---
title: My First Blog Post
published: 2023-09-09
updated: 2023-09-10   # 可选：最后更新日期，更新旧文时不要改 published
description: This is the first post of my new Astro blog.
image: ""             # 留空或 "api" 使用随机封面；也可填 /assets/images/post-covers/x.webp 或图床 URL
tags: [Foo, Bar]
draft: false
lang: zh-CN           # 仅当文章语言与 siteConfig.ts 中的网站语言不同时需要设置
pinned: false         # 置顶
comment: true         # 是否允许评论
order: 1              # 可选：同一天发布时目录内的排序（数字越大越靠前）
---
```

> 文章分类由文件所在文件夹路径自动推导（如 `src/content/文章/技术分享/x.md` → 分类「技术分享」），`category` frontmatter 字段已废弃，无需填写。

## 🧩 Markdown 扩展语法

除了 Astro 默认支持的 [GitHub Flavored Markdown](https://github.github.com/gfm/) 之外，还包含了一些额外的 Markdown 功能：

- 提醒块（Admonitions） - 支持 GitHub, Obsidian, VitePress 三种风格主题配置
- GitHub 仓库卡片
- 基于 Expressive Code 的增强代码块
- MDX 指令组件 - 在 `.mdx` 中用 `::name{...}` / `:::name{...}` / `:name[文字]{...}` 调用 27 个组件（Accordion、Tabs、Timeline、Alert、Quiz、StepChecklist、Mermaid 等），需在 MDX 顶部 import 对应组件
- 通用 Markdown 阅读样式 - 站内正文样式与 `docs/markdown-reading-style.md` / `docs/markdown-reading-style.css` 同源，可复用到其他站点
- 完整组件说明与可复制示例见指南文章 `src/content/文章/博客总结/MDX组件指南.mdx` 与 `src/content/文章/博客总结/网页版通用Markdown阅读样式.md`

## 🧞 指令

下列指令均需要在项目根目录执行：

| Command                    | Action                                              |
|:---------------------------|:----------------------------------------------------|
| `pnpm install`             | 安装依赖                               |
| `pnpm dev`                 | 在 `localhost:4321` 启动本地开发服务器        |
| `pnpm build`               | 生成图标 → 构建网站至 `./dist/` → 构建 Pagefind 索引 |
| `pnpm preview`             | 本地预览已构建的网站        |
| `pnpm check`               | 检查代码中的错误                 |
| `pnpm type-check`          | 运行 `tsc --noEmit --isolatedDeclarations` 类型检查 |
| `pnpm exec biome ci ./src --reporter=github` | 只检查不改写，与 CI 一致的 Biome 口径 |
| `pnpm format`              | 使用 Biome 格式化代码（会直接改写 `./src`）                         |
| `pnpm new-post <filename>` | 创建新文章                                   |
| `pnpm sync` / `pnpm sync:clean` / `pnpm sync:dry` | 与 Obsidian 源库同步内容（`--clean` 同步删除，`--dry-run` 预检） |
| `pnpm images` / `pnpm images:dry` | 将内容中的本地图片压缩并上传图床、回写链接 |
| `pnpm cli cover` / `pnpm cli desc` | AI 批量生成文章封面 / 补全文章摘要 |
| `pnpm icons`               | 重新生成图标 |
| `pnpm compress-images`     | 压缩图片（`--dry-run` 预检） |
| `pnpm docs:dev` / `pnpm docs:build` | 本地开发 / 构建 `docs-site/` 文档站 |
| `pnpm astro ...`           | 执行 `astro add`, `astro check` 等指令    |
| `pnpm astro --help`        | 显示 Astro CLI 帮助                        |

## 🙏 致谢

本博客基于 [Firefly](https://github.com/CuteLeaf/Firefly) 主题模板，该模板构建于 [Astro](https://astro.build) 框架和 [Tailwind CSS](https://tailwindcss.com) 之上。

### 技术栈

- [Astro 7.5.3](https://astro.build)（`@astrojs/mdx` 8.2.1 等官方配套包）
- [Svelte 5](https://svelte.dev) / [Tailwind CSS v4](https://tailwindcss.com)
- [Swup](https://swup.js.org) / [Pagefind](https://pagefind.app)
- [Expressive Code](https://expressive-code.com) / [KaTeX](https://katex.org)
- [Iconify](https://iconify.design)

## 📝 许可协议

本项目遵循 [MIT license](https://mit-license.org/) 开源协议，详细查看 [LICENSE](./LICENSE) 文件

最初基于 [CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly)，该项目是从 [saicaca/fuwari](https://github.com/saicaca/fuwari)  fork 而来。感谢所有原始贡献者的宝贵工作。

**版权声明：**
- Copyright (c) 2024 [saicaca](https://github.com/saicaca) - [fuwari](https://github.com/saicaca/fuwari)
- Copyright (c) 2025 [CuteLeaf](https://github.com/CuteLeaf) - [Firefly](https://github.com/CuteLeaf/Firefly)
- Copyright (c) 2026 [团子和蛋糕](https://blog.tsh520.cn) - 个人博客

根据 MIT 开源协议，你可以自由使用、修改、分发代码，但需保留上述版权声明。
