# CLAUDE.md — Firefly 博客工程规范

> 本文件是 AI 助手在本仓库中工作的唯一权威指令。所有开发行为必须遵守以下规范。

---

## 0. 常用命令

| 命令 | 说明 |
|------|------|
| `pnpm dev` / `pnpm start` | 本地开发（astro dev） |
| `pnpm build` | 生产构建：生成图标 → astro build → pagefind 索引（**推送 main 前统一必跑**；每个任务/小修收尾不跑，见第 18 节验证分级） |
| `pnpm preview` | 预览构建产物 |
| `pnpm check` | astro check（类型 + 诊断）；比重跑 build 快，大改动时先用它兜底 |
| `pnpm type-check` | tsc --noEmit 类型检查 |
| `pnpm lint` / `pnpm format` | Biome 检查自动修复 / 格式化（针对 ./src） |
| `pnpm sync` / `pnpm sync:clean` / `pnpm sync:dry` | 与 Obsidian 库三方同步 `文章/动态/书影音游(book/anime)`（远端改动反写回源库，双改报冲突不覆盖；`--clean` 同步本地删除；基线 `scripts/.content-sync-state.json` 不入库） |
| `pnpm images` / `pnpm images:dry` | 把 `src/content` 副本里的本地图压 WebP 并上传图床、回写正文（失败退化为本地 WebP） |
| `pnpm new-post` | 交互式新建文章（scripts/新建文章） |
| `pnpm icons` | 重新生成图标（scripts/生成图标，build 自动前置执行） |
| `pnpm compress-images` | 压缩图片（`--dry-run` 预检）；另有 rename-images / import-wallpapers 图片脚本 |
| `pnpm cli` | 仓库工具 CLI（scripts/cli.js） |
| `pnpm cli cover [--dry-run] [--limit=N] [--force] [--only=分类] [--provider=dashscope\|gemini\|mock]` | AI 批量生成文章封面（scripts/生成封面，黑板粉笔手绘风，详见第 2 节「文章封面生成」） |
| `pnpm cli desc` | AI 批量补全文章摘要（scripts/生成摘要，需 `DASHSCOPE_API_KEY`） |
| `.github/workflows/friend-circle.yml`（手动跑：`gh workflow run friend-circle.yml`） | 友链朋友圈抓取（上游 v6.0.6 `fcircle_core` 二进制 + `scripts/朋友圈/{fc_settings,css_rules}.yaml` → `public/circle-data.json` + `scripts/朋友圈/data.db`，每天一次（`23 6 * * *`，UTC 06:23），详见 §3.4） |
| `bash "scripts/TTS服务/自测.sh"` | 服务器上自测朗读服务（见 `docs/deploy-edge-tts.md`） |

> 包管理器仅限 pnpm（preinstall 强制 `only-allow`）。本项目无测试框架，验证手段 = `pnpm dev` 浏览器实测 + `pnpm check` +（**推送 main 前统一跑一次**）`pnpm build`。**每个任务/小修收尾不跑 build**，多个本地任务可攒着等推送前统一验证，分级规则见第 18 节。

---

## 1. 项目概览

| 项 | 值 |
|---|---|
| 名称 | Firefly v6.6.13 — "团子和蛋糕的博客" |
| 框架 | Astro 7.5.3 + Svelte 5 + Tailwind CSS v4 |
| 包管理 | pnpm 9.14.4 (ESM, `preinstall` 强制) |
| 运行时 | Node.js >= 24（`.nvmrc` 固定 24.11.0；Astro 7.5.3 要求 >=22.23.4，EdgeOne 预装 22.21.1 不够） |
| 部署 | **EdgeOne Pages**（GitHub 集成自动构建并托管 blog.tsh520.cn，2026-09-04 从 GitHub Pages 迁移，见 `docs/deploy-edgeone-pages.md`；GitHub Pages 的遗留配置 `pages.yml` 与 `public/CNAME` 已于 2026-09-21 删除，GitHub Pages 站点内容保留但不再更新） |
| 线上 | https://blog.tsh520.cn/ |
| 后台 | PagesCMS 自托管（Vercel + EdgeOne 加速）：https://cms.tsh520.cn/（配置见第 19 节） |
| 来源 | Fork 自 CuteLeaf/Firefly ← saicaca/fuwari，已深度定制为独立演化 |

> ⚠️ **Astro 版本已升级至 7.x**（`feat/astro-7-upgrade` 已合并；2026-12-22 进一步升级到 7.5.3 + `@astrojs/mdx` 8.2.1），勿再按 6.4.x 文档操作。

---

## 2. 目录结构

```
src/
├── assets/images/       # 头像、封面等构建时图片
├── components/          # 按功能域组织的组件（194 个文件）
│   ├── analytics/       # GA, Clarity, Umami (3)
│   ├── comment/         # 评论系统：index + 5 种后端 + 2 个弹窗组件（Waline 树形回复 pid/rid/at + 表情 :item: 标记，昵称/邮箱必填） (9)
│   ├── common/          # 跨域共享基础组件 (17)
│   ├── controls/        # 交互控件：搜索、归档三视图树（ArchivePanel/ArchiveTree）、主题、Dock (8)
│   ├── features/        # 独立功能模块 (26, 含 music-visualizer/、ArticleTtsPlayer.svelte 文章朗读播放器)
│   ├── layout/          # 布局组件：Navbar, Footer, SideBar, HomeHero... (23)
│   ├── mdx/             # MDX 指令组件 (27：Accordion/Tabs/Timeline/Alert/Quiz/Checklist/Mermaid 等，详见 §5.23)
│   ├── misc/            # License, RelatedPosts, SharePoster (3)
│   ├── moments/         # 动态卡片与评论弹窗
│   ├── pages/           # 页面级组件：bangumi, books（BooksWall：移植 book-wall 的有限 3D 书架 + 阅读器；/books/<slug> 笔记页复用文章详情 UI；bookwall/ 下保留 MIT 许可）, movies-games, music (11)
│   └── widget/          # 侧栏 Widget (20 个组件 + registry.ts；16 个注册到侧栏)
├── config/              # 站点配置（index.ts barrel export）
├── constants/           # 常量：页面尺寸、主题模式、图标、链接预设
├── content/             # Astro Content Collections（10 个集合；集合键名 posts/spec/moments/bangumi/places/daohang/ziyuan/friends/tombstones/changelog —— **键名是英文，不随磁盘目录改名，getCollection() 一律用键名**）
│   ├── 文章/ 页面/ 动态/ 书影音游/ 足迹/ 导航/ 资源/ 更新日志/   # 对应集合键 posts/spec/moments/bangumi/places/daohang/ziyuan/changelog
│   ├── 页面/            # spec 集合：about.mdx 为组件化 Q&A，friends.md / guestbook.md 分别渲染进 /friends/ 与 /life/guestbook/ 下方正文
│   ├── 友链/            # friends 集合；子目录 友链/墓碑/ 为 tombstones 集合（friends 的 glob 已加 `!墓碑/**` 排除，否则墓碑文件会被 friends 集合收进去导致 zod 校验失败）
│   └── 笔记本归档/      # ⚠️ 不在任何集合内（2026-10-20 笔记功能下线）：私人笔记 78 篇 + 7 个 _index.json，已写入 .gitignore，只留在本地 Obsidian 库，**不进 git、不参与构建**
│   # ⚠️ src/content 是 `pnpm sync` 从 Obsidian 库 blog/ 复制来的副本（不是仓库）→ 详见第 23 节
├── i18n/                # 界面文案（2026-10-20 起单语言：只有 zh_CN，410 个翻译键）
│   └── languages/       # zh_CN.ts
├── layouts/             # Layout.astro (602行), MainGridLayout.astro (335行)
├── content/notes/       # Obsidian 笔记（不发布；2026-10-08 从 src/notes 并入，Obsidian 库根 = src/content）
├── pages/               # 路由（36 个文件；admin 后台已删除，勿重建）
│   ├── api/             # JSON API (3)：calendar.json.ts, home-stats.json.ts, knowledge-graph.json.ts
│   ├── bangumi/ books/ categories/ life/ moments/ posts/ // moments/[slug] 已删除
│   └── 404, about, archive, apps, changelog, circle, debug-urls, friends,
│       guestbook, movies-games/, music, projects, search,
│       sponsor, rss, robots.txt, og
├── plugins/             # 自定义 remark/rehype 插件 (12，含 remark-mdx-directive-components.js 与 mermaid-render-script.js)
├── styles/              # CSS 样式（82 个文件，含 about 技术栈/时间线/更新日志图谱）
│   ├── tokens/          # 设计令牌：colors, breakpoints, animation, z-index
│   ├── base/            # reset, utilities
│   ├── components/      # 组件样式
│   ├── features/        # 功能样式（含 tts-player.css 文章朗读播放器）
│   ├── layout/          # 布局样式
│   ├── pages/           # 页面样式
│   ├── transitions/     # Swup 过渡动画
│   └── vendor/          # 第三方覆盖
├── types/               # TypeScript 类型：config.ts, bangumi.ts, guestbook-chat.ts
└── utils/               # 工具函数（60 个文件，含 changelog.ts / tag-graph 控制器 / tts-text 正文提取等）
    ├── graph/           # 四层知识图谱：geometry/mindmap/playback/renderer/scene/simulation/types
    ├── 8 个控制器模块   # 见第 10 节
    └── 业务工具         # content-utils, category-tree（文件夹即分类，多级 `a/b` 推导 + CategoryNode 树）, date-utils, image-utils, url-utils, tts-text（朗读正文提取）...

# 根目录其他重要文件
.pages.yml                # PagesCMS 后台配置（8 集合声明，见第 19 节；相册已移出）
.nvmrc                    # Node 版本固定 24.11.0（EdgeOne Pages 自动识别；见 docs/deploy-edgeone-pages.md 第二节）
.claude/settings.json     # 命令白名单（分类器不可用时不卡 Bash）
pagefind.yml              # Pagefind 索引排除配置（katex、搜索面板等）
scripts/                  # 开发脚本：11 个中文命名脚本目录（生成图标/新建文章/生成摘要/生成封面/转WebP/添加导航/下载影视/下载音乐/回填友链字段/朋友圈/TTS服务）+ cli.js、vision.mjs（图片识别）、compress-images.mjs、rename-images.mjs、import-wallpapers.mjs、check-svelte-warnings.mjs（脚本清单见第 0 节；生成封面 见第 2 节「文章封面生成」；TTS服务 为 edge-tts 朗读服务，部署产物，教程见 docs/deploy-edge-tts.md；友链截图与友链状态检测脚本已于 2026-12-25 移除；朋友圈/ 只放 friend-circle.yml 用的 fcircle 配置与 sqlite 历史库 data.db）
docs/                     # 部署文档（deploy-pagescms-vercel.md 等）+ ssh-hardening.md（服务器 SSH 加固操作手册，2026-10-20）+ markdown-reading-style.md / .css（通用 Markdown 阅读样式参考，2026-12-22）+ superpowers/{specs,plans}（改版设计稿与实现计划，2026-09-30 起）
```

**禁止在 `components/` 根目录平铺组件文件，必须放入对应功能域子目录。**
**注意：`src/pages/admin/`、`src/utils/admin/`、`src/components/album|daily/` 等 admin/废弃目录已删除，勿再创建自研后台（后台用 PagesCMS）。**

### 图片资源目录规范（2026-08 重组）

**`public/assets/images/`**（构建直出、不优化）：
| 目录 | 用途 |
|------|------|
| `covers/` | 文章随机封面池（36 张，全部 WebP，文件名按 1.webp–36.webp 连续编号；`coverImageConfig.randomCoverImage.apis` 与之一一对应，新增/替换后保持编号连续并同步配置） |
| `post-covers/` | **每篇文章的专属封面**（`pnpm cli cover` 生成，见下方「文章封面生成」）；与上面的随机池分开，避免被随机逻辑抽中 |
| `home/main/`、`home/portrait/` | 首页套图（hero 数据图 / 竖版背景） |
| `emoji/` | 表情与小图标（openai-dark/light.png 等） |
| `icons/` | 组件图标（profile.png 等） |
| `notebooks/` | 笔记封面（编号 webp，2026-10-20 笔记功能下线后已无引用，保留未删） |
| `moments/` | 动态（闪念）图片，由 `~/.agents/skills/inbox-to-moments` 从 `临时收集/0-Inbox/assets/闪念笔记/` 复制进来；动态正文引用 `/assets/images/moments/<文件名>`，不走图床 |
| `sponsors/` | 赞助二维码 |
| `loading/` | 页面加载图 |
| `moments-cover.jpg` | 说说页封面 |

**`src/assets/images/`**（需 Astro 优化的小图）：
- `avatars/` 首页头像池；`backgrounds/desktop|mobile/` 背景图池；`avatar.webp`/`avatar2.webp` 上/下班头像；`cover.avif` 封面兜底；`firefly.png` 导航 Logo

**`public/gallery/`**：原站点相册目录，2026-12-12 相册页与图片一起删除（相册迁到 gallery.tsh520.cn），目录已移除，不要再往里放图。

**`public/umami.js`**：自托管的 Umami 追踪脚本（从 `${PUBLIC_UMAMI_BASE}/script.js` 原样保存，顶部不加注释；Umami 升级后需重新下载覆盖，见 §3.10）。

**硬性规则**：
- 目录英文小写 kebab-case 按功能分组；**禁止拼音/中文目录、顶层散放文件**
- 文件名英文小写+连字符，**禁止空格、括号、拼音**
- 转 webp 后删原始 png/jpg；新增图片必须进对应功能目录
- 移动/重命名图片必须同步改全部引用，grep 旧路径验证零残留

### 文章封面生成（2026-09-21）

`pnpm cli cover`（脚本 `scripts/生成封面/index.ts`，tsx 运行）批量给缺封面的文章生成「黑板粉笔手绘风」专属封面，并把 `image:` 写回 frontmatter。要点：

- **提示词**改自 tblog.mmzhiku.xyz 公开的「黑板封面」模板；风格集中在脚本顶部 `STYLE_TEMPLATE` 相关常量（`MASCOT` 是封面里的固定角色形象，换吉祥物改这里）
- **负向提示词里故意不含「文字」**：参考站原模板带了「文字」，会压制封面上的大标题，抄的时候必须删掉（脚本内已有注释标注）
- **provider**：`dashscope`（qwen-image，默认，走 `DASHSCOPE_API_KEY`，国内直连）/ `gemini`（Nano Banana，走 `GEMINI_API_KEY` + `HTTPS_PROXY`，Node 24 靠 `NODE_USE_ENV_PROXY=1` 让原生 fetch 认代理，cli.js 已自动设置）/ `mock`（不联网，生成纯色占位图，用于验证流水线）
- **文件名必须 ASCII**：脚本取相对路径的 ASCII 片段 + 8 位路径哈希（`makeOutName`）。中文标题会退化成 `cover-<hash>.webp`，这是为满足上文「禁止中文文件名」硬性规则；哈希跨平台稳定，重跑不会改名
- **安全**：`writeImageField` 只改 frontmatter 区间。仓库里有若干篇讲封面配置的教程，**正文示例里也含 `image:` 开头的行**，全文件正则替换会改坏正文（已用 `博客指南/博客使用指南.md` 实测验证：diff 必须恰好 1 行新增、0 删除）
- **`image` 字段**：`src/content.config.ts` 里是 `z.string()`，`processCoverImageSync` 原样返回，所以本地路径 `/assets/images/post-covers/x.webp` 与外部图床 URL 都可用
- 可反复中断续跑：已有 `image:` 的文章默认跳过，`--force` 才覆盖

---

## 3. 核心架构

### 3.1 布局继承链

```
Layout.astro          ← HTML 骨架：<html>, <head>, <body>, 全局组件, 主题初始化
  └─ MainGridLayout.astro  ← 页面结构：Navbar, 侧栏网格, Footer, 看板娘
       └─ 页面组件          ← 具体内容：首页、文章、分类...
```

- `Layout.astro`：负责 `<head>`、主题初始化（内联 `<script is:inline>`）、全局组件挂载（PageLoader, MusicManager, FancyboxManager, SearchModal, SakuraEffect）
- `MainGridLayout.astro`：负责导航栏、侧栏网格系统、Footer、SpineModel、Live2DWidget
- 页面组件：继承 `MainGridLayout`，通过 `<slot>` 注入内容

### 3.2 Swup 页面过渡

使用 `@swup/astro` 实现 SPA 式导航，5 个容器：
```
#banner-overlay-container, #banner-dim-container,
#swup-container, #left-sidebar-dynamic, #right-sidebar-dynamic
```

容器外的组件（FloatingDock, MobileDock, MusicManager, SearchModal）跨导航持久化。

### 3.3 主题系统

- 三种模式：light / dark / system
- OKLCH 色彩空间 + CSS 自定义属性
- 令牌定义在 `src/styles/tokens/colors.css`（`:root` 浅色 + `:root.dark` 深色）
- Hue 可配置（`siteConfig.themeColor.hue`），映射到 oklch 的 H 参数
- 切换主题时使用 View Transition API 保护动画

### 3.4 页面加密（已移除，2026-09-16）

`/bills/`、`/笔记本/`（列表+详情）、`/schedules/` 曾在构建时用 PBKDF2(250k)+AES-256-GCM 把敏感 HTML 加密成密文内联（EncryptGate / PasswordGate 毛玻璃密码门，密钥来自 `GATE_PASSWORD`）。**该功能已按站长要求彻底移除**：三个页面恢复明文直出，sitemap、pagefind 站内搜索、归档时间线（`content-utils.ts#getArchiveList`）与侧栏（`widget/RecentItems.astro`、`widget/LifeStats.astro`）重新收录/展示笔记本。如需恢复，见 git 历史中的 `src/components/security/`、`src/utils/encrypt-gate.ts`、`src/config/securityConfig.ts`、`src/styles/pages/encrypt-gate.css`，以及 changelog `2026-08-30-encrypt-gate.md`。

### 3.5 Content Collections

10 个集合定义在 `src/content.config.ts`，使用 Zod schema 校验：

| 集合 | 用途 |
|------|------|
| posts | 博客文章 |
| spec | 特殊页面（about, friends, guestbook, privacy, user-agreement） |
| moments | 说说/动态 |
| bangumi | 番组/书籍/音乐/游戏追踪 |
| places | 生活记录（足迹）；站内足迹页 2026-12-12 关闭，导航改指 gallery.tsh520.cn/map |
| daohang | 导航链接 |
| ziyuan | 资源/公告 |
| friends | 友链（title/imgurl/desc/siteurl + tags 分组 + weight 排序 + enabled/added/group；2026-12-12 起页面按 tags 折叠分组，group 字段不再参与版式） |
| tombstones | 友链墓碑（title/avatar/note，2026-08 新增，纪念下线友链） |
| changelog | 更新日志 |

> **相册已整体下线（2026-12-12）**：原先的 `public/gallery/` 本地图片模型、`albumConfig.ts`、`/album/` 路由与组件全部删除，相册迁到独立站点 gallery.tsh520.cn；页脚「相册」是外链。

> 友链页支撑系统（2026-08）：友链状态检测与自动截图均已移除（2026-12-25）。**友链状态检测**（原 `.github/workflows/friend-status.yml` 每天 5:17 检测友链延迟 → `public/friends-status.json`）的产物前端自 2026-12-12 友链页复刻后就不再消费，却每天自动 commit 触发一次 EdgeOne 构建，已于 2026-12-25 整体移除：workflow、`scripts/友链状态检测/index.mjs` 与 `public/friends-status.json` 一并删除（需要时从 git 历史取回）。**友链截图**同样于 2026-12-25 整体移除：`.github/workflows/friend-screenshots.yml`、`scripts/友链截图/index.mjs`、`public/assets/friends-shots/`（60 张 webp）全部删除，devDeps `playwright` 与 `github-slugger` 一并移除。

> **友链页复刻（2026-12-12）**：整页换成参考站 `my-blog` 的版式：`PageTitle` stacked + 按 `tags` 折叠分组（`Favorites` 置顶，无标签归「未分类」）+ 悬停展开卡片（`FriendCard.astro`，来自参考站）+ `FriendChat.astro`（对话气泡逐字/注意事项/本站信息复制）+ 评论区。页面文案（对话、注意事项、本站信息、申请链接）在 `src/config/friendsConfig.ts`；样式在 `src/styles/pages/friends.css`（本站缺的 `--card-surface` / `--card-border` 等 token 在该文件顶部就地补）。**已删除**：新朋友/我的朋友们/更多伙伴三段、友链墓碑区块（数据仍留在 `content/友链/墓碑/`）、截图悬浮预览（`#friend-preview`）、友链申请表单（`FriendApply.astro`）。`friends-status.json` 注入脚本不再运行，对应的 `friend-status.yml`、`scripts/友链状态检测/` 与 `public/friends-status.json` 已于 2026-12-25 一并移除；截图预览对应的截图工作流、截图脚本与 `public/assets/friends-shots/` 同样于 2026-12-25 全部移除。
> - ⚠️ **朋友圈抓取点必须保留**：`.friend-card` 的 `data-title` / `data-siteurl` 与 `.friend-card-avatar__img` 的 `data-src` 已在新卡片模板里保留（`data-desc` 也一并输出），解析器（`scripts/朋友圈/css_rules.yaml` 的 firefly 主题选择器）就靠它们，2026-08 曾因改 class 停更 6 天。

> ⚠️ **朋友圈数据链路（强制提醒义务，2026-12-25 起搬进本仓库）**：友链朋友圈页（`/circle/`）读取站内同源 `public/circle-data.json`（`src/config/circleConfig.ts` 的 `dataUrl: "/circle-data.json"`），**不再依赖外部 `cir.tsh520.cn`，也不再依赖 fork 仓库 `tianshihao2003/hexo-circle-of-friends` 的 CI**（fork 的 Actions 被 GitHub 禁用，数据停在 2026-10-14；fork 仓库仅留作备份）。数据由本仓库 `.github/workflows/friend-circle.yml` 生成：每天一次（`23 6 * * *`，UTC 06:23 = 北京时间 14:23）+ `workflow_dispatch`，下载上游 `Rock-Candy-Tea/hexo-circle-of-friends` v6.0.6 的 `linux-x86_64-unknown-linux-musl.zip`（pin 版本 + sha256 校验，解压到 `$RUNNER_TEMP`，**二进制不进仓库**），拷贝 `scripts/朋友圈/fc_settings.yaml`（`LINK` 指向 `https://blog.tsh520.cn/friends/` + `theme: "firefly"`、`SIMPLE_MODE: true`、`DATABASE: sqlite`、`OUTDATE_CLEAN: 60`）与 `scripts/朋友圈/css_rules.yaml`（基于上游 v6.0.6 在 `link_page_rules` 里补了 `firefly` 条目，约 280 行）到运行目录并带上 `scripts/朋友圈/data.db` 作为历史库，跑 `./fcircle_core` 后把 `data.json` 拷到 `public/circle-data.json`、`data.db` 回写 `scripts/朋友圈/data.db` 并自动 commit/push（`chore(circle): 更新友链朋友圈数据`）。`css_rules.yaml` 的 firefly 选择器依赖本项目友链页卡片结构：名字=[`.friend-card`]`data-title`、链接=[`.friend-card`]`data-siteurl`、头像=[`.friend-card-avatar__img`]`data-src`。**凡是修改友链页卡片 HTML（`src/components/features/FriendCard.astro`）/friends 集合字段/友链 Card 组件结构，必须同步检查并提醒站长**：一是确认 `scripts/朋友圈/css_rules.yaml` 的 firefly 选择器仍匹配新结构（上游升级 `FCIRCLE_URL` 时注意上游 `css_rules.yaml` 没有 firefly 条目，需重新合入）；二是验证 `public/circle-data.json` 的 `statistical_data.last_updated_time` 与文章数确实更新（等下一轮 Action 或手动 `gh workflow run friend-circle.yml`）。2026-08 曾因友链卡 class 从 `.friend-card-name/.friend-card-link` 改为 data 属性导致朋友圈停更 6 天，务必引以为戒。

> **分类系统（2026-08-20 文件夹即分类）**：`posts` 的 `category` 已从 `src/content.config.ts` 的 Zod schema 移除，分类 100% 由 `src/utils/category-tree.ts#getCategoryFromId(entry.id)` 的文件夹路径推导（`编程学习/Java学习` → `CategoryNode{fullPath, count, directCount, children}`），URL 分段编码 `src/utils/url-utils.ts#getCategoryUrl` + 路由 `src/pages/categories/[...category].astro`（catch-all，子树聚合 `startsWith(parent+"/")`），卡片 `src/components/widget/CategoryFolders.astro` 递归树（有子展开看子树/无子整卡跳转，已删右侧跳转按钮），`.pages.yml` 已删 `category` 字段，`scripts/新建文章/index.js` 不再写 `category`，Obsidian 插件 `plug-in/Obsidian/obsidian-category-autofill` 已废弃写入（`logic.ts#getTargetCategory` 恒返回 null，模板移除 `category`）。**禁止再写 `frontmatter.category`，分类只靠建文件夹**。⚠️ 2026-12-12 起单个分类页已彻底删除：`src/pages/categories/[...category].astro` 不再存在，`src/utils/url-utils.ts#getCategoryUrl` 恒返回 `/categories/`，`category-tree.ts` 里的 `CategoryNode.url` 与 `getCategoryTrail` 也已移除；导航不再有「分类」下拉（图谱入口在「文章 → 图谱」），分类标签/侧栏分类组件/知识图谱里的分类链接全部落到图谱页。不要再往 `/categories/<分类>/` 加任何链接。

> **导航站分类（2026-09-21 文件夹即分类）**：`daohang` 同样移除了 `category`（schema 与 `.pages.yml` 都已删），改为按 `src/content/daohang/<分类>/xxx.md` 的**文件夹**归类，分类名 = 文件夹名。读取逻辑在 `src/pages/projects.astro`：`getFolderCategory(entry.id)` 取目录段，`getCategoryMeta()` 查 `CATEGORY_META` 表得到显示名/排序/图标/标语。**Astro 生成 entry id 时会把大写转小写、空格转连字符**（文件夹 `AI 工具` → id `ai-工具`），所以查表统一走 `normalizeCatKey`（小写 + 空格转连字符）归一化——新增分类时在 `CATEGORY_META` 里按正常写法（`"AI 工具": {...}`）补一条即可，未登记的文件夹会原样显示并排在末尾。**导航条目字段为 `name` / `url` / `icon` / `description`，外加可选的 `tags`**（2026-09-30 为导航页标题行的子标签加回；`color`/`featured`/`order`/`image` 仍是删除状态，分类内按 `name` 拼音排序）。
>
> **书签同步白名单（2026-12-25）**：`scripts/同步书签/index.js`（`pnpm cli bookmarks`）默认把 Chrome 书签栏镜像到导航，但脚本顶部 `PROTECTED_CATEGORIES = ["我的网站"]` / `PROTECTED_URLS = []` 声明的白名单条目**以博客为准**：Chrome 改名 / 换分类 / 缺这条书签都不会覆盖、移动、删除它们（Chrome 里新出现的 URL 仍会新增）；其余分类照旧镜像。所以 `src/content/导航/我的网站/` 下全部 10 个手写英文名条目（7 个「其他站点」与灵动岛 `PERSONAL_SITES` 一致 + 相册 + `DangoCake's Blog` + `DangoCake's umami` + `DangoCake's waline`，均为 `/assets/ziyuan/sites/*.webp` 团子图标）不会被下次书签同步改回中文名或删掉。要增删受保护分类 / URL 改脚本顶部两个常量，规则说明见 `scripts/README.md`「同步书签」小节。

### 3.6 文章排序规则（2026-09-21 统一）

排序优先级：**置顶 → `published` 降序 → 同日期内按目录（文件夹路径）分组 → 组内 `order` 降序**。

- **规则集中在 `src/utils/content-utils.ts`**：`comparePostsByOrderAndDate`（含置顶判断，供纯文章列表用）、`compareInSameDate`（同日期内的目录分组 + `order` 比较，供混排/已分组列表用）。三个消费点统一调用，**禁止在调用处另写排序**：`content-utils.ts#getRawSortedPosts`（→ 文章列表页 `/posts/`、RSS、上一篇/下一篇）、`src/pages/categories/[...category].astro`（分类页）、`src/components/widget/PostDirectoryList.astro`（左侧全站文章目录）。
- `order` **与日期同向（数字越大越靠前）**：这样跨日期分组的系列序号能连续递减、不跳号（68→51 接 50→42 接 41→27）。系列笔记（Python 学习笔记、LangChain 学习笔记等）的 `order` 就是学习序号，无需为"越新越大"做额外换算。
- `order` 只在**同一天发布**时才参与：日期不同就完全按日期倒序，`order` 不生效。`order` **未写（`undefined`）表示排在该目录最后**（不要再给它设 Zod `default(0)`，否则未写的文章会插到有编号的文章前面，表现为「order 又没生效」）。`.pages.yml` 的字段描述需与此同步。
- 组间按目录名排序而非「组内极值 order」——后者不满足传递性，排序结果会依赖比较顺序，**改动此处务必保持比较函数传递**。
- 首页「最新更新」（`home-guide-grid.js`，只取前 4 篇）与侧栏「最近更新」（`widget/RecentItems.astro`）不参与此规则，按日期取最新即可。
- **侧栏小组件无阴影（2026-12-15 起）**：`.profile-card`、`.weather-widget`、`.douyin-hot-widget`、`.profile-widget-card` 以及所有走 `WidgetLayout`（`src/components/common/WidgetLayout.astro` 内的 `widget-layout` 选择器）的小组件，静态和 `:hover` 都保持 `box-shadow: none`，hover 只改变边框色。这五处是同一套视觉语言，**改一处必须同步其余**，否则侧栏会出现有的带阴影、有的干净。
- **侧栏宽度全局默认 280px**，定义在四处且必须保持同步：`src/utils/responsive-utils.ts`（`17.5rem` 列宽 + `md:max-w-70`）、`src/utils/grid-layout-utils.ts`、`src/utils/swup-lifecycle-controller.ts`、`src/pages/guestbook.astro`（移除 grid 类的清单）。**改这几个值等于全站每页侧栏一起变宽、中间内容被挤窄**——2026-09-21 曾误改全局导致所有页面布局变化。只想让某类页面变宽时写**页面级覆盖**：`src/styles/pages/article-list.css` 顶部用 `#main-grid:has(.article-list-page--compact)` 只给**文章列表页**侧栏 320px。注意选择器必须用列表页独有的 `--compact` 修饰类——分类页同样带 `.article-list-page`，用它会让分类页一起变宽（2026-09-22 修过一次）。
- **左侧「全部文章」目录（`PostDirectoryList.astro`）每行不显示日期**，只留标题；标题过长会被省略号截断，侧栏宽度直接决定可读性。目录行的垂直排序仍用 `publishedAt` + `order`，与显示无关。

### 3.7 文章列表卡片布局与浏览量（2026-09-21）

`ArticleVirtualList.svelte` 的**网格视图**（`.article-list-card`，封面在上、多列排布）与**列表视图**（`.article-list-row-pinned`）卡片，元数据一律用**两行固定布局**：第一行 = 分类 + 浏览量（靠该行最右），第二行 = 日期、字数（列表视图另有标签）。

- **两种视图的 meta 都必须保持 `flex-direction: column` + 两个 `__meta-row`**（样式在 `src/styles/pages/article-list.css`：`.article-list-card__meta`、`.article-list-pinned-item__meta`）。不要改回单行 `flex-wrap`——分类名长度随机，单行会随机折行，同屏卡片高度就会参差（2026-09-21 站长反馈的问题）。
- **浏览量**走 Waline 轻量入口 `@waline/client/pageview`（不加载完整评论客户端）：卡片里每个 `.article-views > .waline-pageview-count` 带 `data-path="/posts/<entry.id>"`（格式必须与 `src/pages/posts/[...slug].astro` 的 `data-path` 一致，否则命不中同一份计数）；`pageviewCount()` 自动收集页面上所有该选择器元素**一次性批量查询**。`update: false` 是关键——列表页只读浏览量，不能把列表页访问记成文章浏览。脚本挂在组件 `onMount` 与 `swup:content:replaced`（视图切换/分页后重建 DOM 需重跑）。无评论服务、无 `PUBLIC_WALINE_SERVER` 或请求失败时，`.article-views:has(.waline-pageview-count:empty)` 让整块隐藏不占位。
- **分页（2026-12-22 复刻参考站 my-blog）**：文章列表改为静态分页 `/posts/`、`/posts/2/`…（`src/pages/posts/[...page].astro` 的 `getStaticPaths` 按 `siteConfig.pagination.postsPerPage` 生成，当前 6 篇/页、列表与网格模式一致，32 篇常规文章共 6 页；置顶文章全部进轮播、不计入分页）。分页组件 `src/components/pages/article-list/ArticlePagination.astro` + 算法 `src/utils/article-list-pagination.ts`（上一页/下一页 + 最多 5 个页码与省略号），样式 `src/styles/components/pagination.css` 的 `.article-list-pagination*`；`ArticleVirtualList.svelte` 只渲染当前页常规文章，不再内置分页。书影音游的客户端分页改用同套样式的 `BangumiPagination.astro` + `src/utils/bangumi-pagination.ts`。旧 `ClientPagination.astro` 与 `.site-pagination*` 已删除，勿恢复。
- **随机封面分配（2026-12-22）**：缺 `image`（或 `image: "api"`）的文章由 `src/utils/image-utils.ts` 按文章 id 的确定性 hash 从 `coverImageConfig.randomCoverImage.apis` 选图，刷新/构建结果稳定、同一篇文章各页面一致；同一组内（文章列表同页的置顶轮播 + 当前页常规文章、首页牌堆 + 分类剧场、相关文章、侧栏最近更新）用 `resolveCoverImagesForEntries()` 做确定性线性探测去重，保证同页随机封面不重复，带真实 `image` 的文章不参与。新增/替换封面时保持 `covers/1.webp–N.webp` 连续编号并同步 `randomCoverImage.apis`。
- **文章列表首屏视图防闪（2026-12-22）**：`ArticleVirtualList.svelte` 服务端同时输出列表/网格两套视图（`.article-list-view--grid` / `.article-list-view--list`）；`Layout.astro` 的 `<head>` 内联脚本在首帧前按 `localStorage.postListLayout` 写入 `html[data-article-view]`，`article-list.css` 据此隐藏另一套视图（无属性默认列表）；组件挂载、Swup 切页与切换视图时同步该属性。不要退回只按容器 `data-view` 在水合后隐藏，否则刷新会先显示列表再跳网格。

### 3.8 侧栏小组件按页面类型显示（2026-09-22 新增）

侧栏小组件支持精确的页面级显隐，写在 `src/config/sidebarConfig.ts` 每个组件条目上：

```ts
{ type: "postDirectory", enable: true, position: "sticky",
  showOnPages: ["post", "posts-list"] },  // 白名单：只在这些页面显示
{ type: "weather", enable: true, position: "top",
  hideOnPages: ["posts-list"] },          // 黑名单：这些页面不显示
```

- **页面类型** 由 `src/utils/page-type.ts#getSidebarPageType(pathname)` 判定：`home` `posts-list` `post` `categories-list` `category` `archive` `moments` `projects` `friends` `about` `guestbook` `circle` `places` `books` `movies-games` `bangumi` `search` `changelog` `sponsor` `other`。
- **两个字段互斥**，同时配以 `showOnPages` 为准；都不写则回落到旧的 `showOnPostPage` / `showOnNonPostPage`。
- **为什么必须"服务端渲染全部 + 运行期切 class"**：侧栏渲染在 Swup 容器之外（`#left-sidebar-wrapper` / `#right-sidebar-static`），客户端导航时不重新渲染。实现链路：`SideBar.astro` 输出 `data-show-pages` / `data-hide-pages` 并按当前页给出初始 `hidden`（防闪烁）→ `src/utils/sidebar-utils.ts#updateSidebarComponentsVisibility` 在首屏与 `swup:content:replaced` / `page:view` 后重算。**不要改成构建期过滤**——那样导航后侧栏不会更新。
- **`/posts/` 列表页与 `/posts/<slug>/` 详情页是不同类型**：`isCurrentPagePost()`（`grid-layout-utils.ts`）已修正为严格匹配详情页（旧实现 `includes("/posts/")` 会把列表页误判成文章页）。所以 `showOnPostPage: false` 的组件现在**在文章列表页会显示**（原先被误隐藏）。
- **无侧栏页面（2026-09-22）**：文章列表 / **分类详情（2026-10-26 加入）** / 导航站 / 归档 / 说说 / 留言板 / 更新日志 / 友链这几个页面**整栏隐藏左右侧栏**、内容区放宽到约原中间列宽的 4/3（`src/styles/features/no-sidebar-pages.css`）。标记由 `MainGridLayout.astro` 按页面类型写到 `#content-wrapper[data-no-sidebar]`——该元素在 Swup 容器内、导航时随内容替换，所以**纯 CSS `:has()` 就能跟随切换，不需要 JS**（用 JS 会有一帧闪烁）。增删页面改 `NO_SIDEBAR_PAGE_TYPES` 数组；调宽度改 CSS 里的系数（现多为逐页一条 `max-width`，分类详情与 `/posts/` 都取 932px）。⚠️ 只加进数组不给 CSS 宽度规则 → 侧栏没了但内容不是预期宽度，两处要一起改。
- **长页面侧栏吸附（2026-11-21）**：`SideBar.astro` 的 inline 脚本按 `#swup-container.scrollHeight > innerHeight` 给 `[id$="-sidebar"]` 加 `is-long-page`，`widget-responsive.css` 用 `position: sticky; bottom: 0; align-self: flex-end` 把侧栏底部钉在视口底部，直到内容/页脚结束才继续上移。⚠️ 朋友圈等异步卡片会让内容在 load 后才变长，脚本必须用 `ResizeObserver` 观察 `#swup-container` 重算，不能只在 load 时判断一次。

### 3.9 文章朗读（TTS，2026-09-15 新增）

文章页提取正文（自动跳过代码块/表格/公式）→ `POST PUBLIC_TTS_SERVER/tts` 流式合成 mp3 → `<audio>` 播放（倍速 0.8x~2x + 7 种音色，选择记忆），服务不可用时降级浏览器 Web Speech 系统语音。服务端代码与部署见 `docs/deploy-edge-tts.md`（`scripts/TTS服务/`，CORS 白名单含 blog.tsh520.cn 与本地 4321）；开关在 `src/config/ttsConfig.ts`。

### 3.10 Umami 统计（自托管追踪脚本 + 官方 defer 写法，2026-12-24 修订）

- **追踪脚本自托管**：`public/umami.js` 是从 `${PUBLIC_UMAMI_BASE}/script.js` 原样保存的副本（4595 字节，sha256 `be444c289ac019af8486b50fe2bbf2fdb2890812fb945dc78940b6781a68ac52`，**顶部不加注释、保持原样**）。**Umami 升级后需手动重新下载覆盖 `public/umami.js`**。不再直连 `umami.tsh520.cn` 加载追踪脚本（该域名实测 5–12 秒甚至超时，defer 直连会拖住 DOMContentLoaded 让首页 PageLoader 卡在 0%）。
- **组件写法**：`src/components/analytics/UmamiAnalytics.astro` 输出 `<script is:inline defer src="/umami.js" data-website-id data-host-url data-domains data-exclude-hash="true" data-exclude-search="true" data-swup-ignore-script>`（官方标准：`data-host-url` 指定数据上报 base `/api/send`，`data-domains` 限定统计域名）。**不再用 load/requestIdleCallback 动态注入，也没有 `window.__umamiInjected`**。
- **配置**（`src/config/siteConfig.ts` 的 `analytics.umamiAnalytics`）：`scriptUrl` 固定 `/umami.js`（追踪脚本地址）；`hostUrl` = `PUBLIC_UMAMI_BASE` 归一化（默认 `https://umami.tsh520.cn`），同时作为 `data-host-url` 与**分享统计 API base**；`domains` 默认 `"blog.tsh520.cn"`（逗号分隔，便于以后加域名）；`websiteId` / `shareId` / `pageviews` 不变。`src/types/config.ts` 的 `umamiAnalytics` 类型已同步（`hostUrl?`、`domains?`）。
- **消费方**：`VisitorCount.astro`（文章浏览量）、`HomeDataLayer.astro`（桌面首页 UV/PV 分享接口）、`HomeDataLayerLegacy.astro`（移动端首页 UV/PV）一律用 `hostUrl` 作为 API base，**禁止再从 `scriptUrl` 用 `new URL(...).origin` 推导**（`/umami.js` 是站内路径，推导出来会是本站 origin）。`Layout.astro` 把 `scriptUrl` / `hostUrl` / `domains` 传给 `UmamiAnalytics`。
- **本地/预览验证**：`localhost` 不在 `data-domains` 内，脚本初始化 `window.umami` 但**不会发 `/api/send`**（符合预期）；线上 `blog.tsh520.cn` 正常上报。
- **文档**：`docs/deploy-edgeone-pages.md` 环境变量表 + `docs-site/guide/{configs,deploy,features}.md` 已同步；`PUBLIC_UMAMI_BASE` 同时是 `data-host-url` 与 API base。

---

## 4. 样式规范

### 4.1 入口文件

`src/styles/main.css` 是**全局/共享样式**的唯一合法入口（只服务某一页或某几个组件的样式不走这里，见 §4.3），结构：

```css
@import 'tailwindcss';        /* Tailwind v4 核心 */
@plugin '@tailwindcss/typography';
@custom-variant dark (&:where(.dark, .dark *));

/* 设计令牌 */
@import './tokens/colors.css';
@import './tokens/breakpoints.css';
@import './tokens/animation.css';
@import './tokens/z-index.css';

/* 基础 */
@import './base/reset.css';
@import './base/utilities.css';

/* 组件 → 功能 → 布局 → 过渡 → 第三方 */
```

### 4.2 硬性规则

- **禁止**在组件外新建独立 CSS 文件；**全局/共享**样式必须通过 `main.css` 导入，**页面/组件专属**样式由使用它的组件/页面前言 `import "../../styles/xxx.css";`（见 §4.3）
- **禁止**使用 Stylus（已迁移完毕），统一用纯 CSS
- **禁止**新建 `!important`（现有 465 处是历史遗留，新代码不得增加）
- **禁止**使用 `#000`/`#fff` 硬编码颜色，必须用 `var(--*)` 令牌
- 暗色模式选择器统一使用 `:root.dark`（不要用 `.dark`、`html.dark`、`@media (prefers-color-scheme)`）
- `@apply` 仅在无法用 Tailwind class 实现时使用（如 CSS 伪元素）

### 4.3 页面/组件专属样式：由组件自己 import（2026-10-05 起）

原来 `src/styles/**` 全部被 `main.css` 全局导入，等于**每一页都背所有页面的 CSS**。实测改成「谁用谁 import」后：
首页 CSS 510→363KB、/projects/ 520→327KB、文章页 914→759KB（详见 changelog v1.59.0）。

**做法**：只服务某一页或某几个组件的样式文件，从 `main.css` 里删掉 `@import`，改由使用它的
组件/页面前言 `import "../../styles/pages/xxx.css";`（Astro/Vite 会自动把它并进「渲染了该组件的页面」的
CSS 包，别处不再加载；同一文件多处 import 只算一次）。

已按此规则搬走的 16 个：`pages/{moments-filter,categories,article-list,notebooks,music-visualizer}.css`、
`features/{movies-games,article-toc-panel}.css`、`components/{home-hero,home-hero-dialogue,home-section,home-ticker,
home-data-layer,post-hero,guestbook-chat}.css`、`pages/changelog-logs.css`
（`home-display-layer` / `home-portfolio-shutter` 已随组件于 2026-10-20 删除，不在其中）。

坑与套路：
- ⚠️ **插 import 要躲开多行 import**：`import {` 这种开头行后面插样式 import 会把语句切断（本次踩到
  `GuestbookChatComposer.svelte`）——插在最后一个**完整** import 语句之后。
- ⚠️ **同一份样式别在嵌套组件里重复 import**：挂在最外层入口组件上即可。嵌套组件各 import 一次会被
  Vite 打成两个 chunk、页面重复加载两遍（2026-10-05 在 `guestbook-chat.css` 上踩到：文章页白背 37.6KB，
  已把内层 `GuestbookChatComposer/Message.svelte` 的 import 删掉，只留 `GuestbookChat` / `MomentCommentChat` /
  `NotebookCommentModal` 三个入口）。
- 判断某文件该不该搬：取它最常用的类名，全仓搜消费方；消费方只有一页/一类组件就搬。
- 验证两招：① **静态覆盖校验**——页面 HTML 里出现某类名（先剥掉 `<script>`，否则 JS 字符串会误报），
  它加载的外链 CSS **加内联 `<style>`**（Astro 会把部分组件样式内联进 HTML）里必须能找到该选择器；
  ② **浏览器指纹**——对每个被动页面抓一组 `getComputedStyle` 值，改前改后逐项比对
  （vw 驱动的值会随视口宽度变，比对前先看 `window.innerWidth`）。
- ⚠️ **搬迁后必须覆盖「所有用到这些类名的页面」再验证**：只挑一个探针类名抽查会漏（2026-10-05 踩到：
  `notebooks.css` 只挂到 `[...slug].astro`，**列表页 `index.astro` 被漏掉**，页面 48 个类名没规则、样式全丢，
  站长先发现了）。可靠做法：按「样式表签名」把 `dist` 页面分组，逐组拿「页面用到的类名 ∩ 该文件类名」去比对
  「页面 CSS 里有没有对应规则」，缺规则的占比超阈值就报出来。
- 仍留在 `main.css` 的：`tokens/`、`base/`、`layout/`、`features/` 里全局生效的（内容/markdown/toc/滚动条）、
  `vendor/`、以及跨页复用的 `components/`（navbar/sidebar/post-list/mobile-dock…）。

### 4.3 颜色令牌速查

| 令牌 | 用途 |
|------|------|
| `--page-bg` | 页面背景 |
| `--card-bg` | 卡片背景 |
| `--deep-text` | 主要文字 |
| `--content-meta` | 次要文字 |
| `--primary` | 主题色 |
| `--btn-regular-bg` | 按钮背景 |
| `--btn-content` | 按钮文字 |
| `--line-divider` | 分割线 |
| `--float-panel-bg` | 浮动面板背景 |
| `--border` | 边框色 |

---

## 5. 组件开发规范

### 5.1 文件命名

- Astro 组件：PascalCase（`HomeHero.astro`）
- Svelte 组件：PascalCase（`SearchModal.svelte`）
- 工具函数：kebab-case（`scroll-handler.ts`）
- 样式文件：kebab-case（`home-hero.css`）
- 配置文件：camelCase（`siteConfig.ts`）

### 5.2 Astro vs Svelte 选择

| 场景 | 选择 |
|------|------|
| 纯静态 HTML + 服务端数据 | Astro |
| 简单交互（折叠、切换） | Astro + `<script>` |
| 复杂状态管理、响应式更新 | Svelte (`client:load` 或 `client:visible`) |

### 5.3 Hydration 指令

| 指令 | 用途 | 注意 |
|------|------|------|
| `client:load` | 立即水合 | 仅用于首屏必须交互的组件（如 SearchModal） |
| `client:visible` | 进入视口时水合 | 推荐用于非首屏组件 |
| `client:idle` | 浏览器空闲时水合 | 低优先级组件 |
| `client:only="svelte"` | 跳过 SSR | 需要浏览器 API 的组件 |

**Swup 容器内（`#swup-container`）的组件避免 `client:load`，因为每次导航都会重新挂载。**

### 5.4 Svelte 5 编码规范（避免编译器警告）

**可交互元素（a11y）**：
- 可点击元素优先用 `<button>` / `<a>`；必须用 `<div>` 时，加 `role="button"` + `tabindex="0"` + `onkeydown`（Enter/Space 触发相同处理）
- 无文本内容的按钮/链接必须加 `aria-label`
- slider 类元素：`role="slider"` + `tabindex="0"` + `aria-valuenow`
- `mouseover`/`mouseenter` 需配 `focus`/`focusin` 键盘事件
- 确因设计需要忽略检查时，用行注释说明原因：
  ```svelte
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  ```

**runes（Svelte 5 响应式）**：
- 所有响应式变量必须用 `$state(...)` 声明（包括 DOM ref：`let el = $state<HTMLDivElement>()`），禁止裸 `let` + 后续赋值
- 派生值用 `$derived(...)`，副作用用 `$effect(...)`

**模板**：
- 非 void 标签禁止自闭合：`<div></div>`（不要 `<div />`），`<span></span>` 同理

**样式**：
- 不用到的 CSS 选择器及时删除（`<style>` 内未引用选择器会警告）

**验证**：修改 Svelte 组件后跑 `pnpm dev`（必要时 `pnpm check`），确认无 `vite-plugin-svelte` 警告输出；`pnpm build` 留到推送 main 前统一跑（见 §18.1）。

### 5.5 页面大标题（PageTitle，"签写"入场动效）

`src/components/common/PageTitle.astro` + `src/styles/components/page-title.css`（动效复刻自参考博客 MMZMING）。用在需要页面大标题的页面 —— 2026-09-29 起**绝大多数列表页 / 独立页都换成了它**（about / projects / music / archive / categories / changelog / apps / sponsor / friends / notebooks / books / movies-games / bangumi / moments / bills / schedules / circle / guestbook）；**详情页**（文章 / 书籍 / 笔记 / 追番详情）与 404 / rss / search / debug-urls 不挂。

```astro
<PageTitle title="网站导航" eyebrow="Collections" description="一句话介绍" variant="stacked" />
```

- ⚠️ **是「原地替换」不是「新增」**：页面里原本若有「图标 + 大标题 + 描述」那一块（归档、分类标签、书架那种），要把**那一块换成** PageTitle；直接往内容区上方再叠一个会出现**一页两个标题**（站长抓过一次）。只有原本就没有可见标题的页面，才在内容顶部新增。
- ⚠️ **Svelte 组件里用不了它**：`GuestbookChat.svelte` 这类 Svelte 组件无法嵌 Astro 组件，要同款排版只能用组件内元素复刻（留言板就是这么做的，没有签写动画）。

- 标题用 **SVG `<text>` 双层绘制**：描边层跑 `stroke-dashoffset` 做「写字」动效（1.9s），实心层 0.95s 后淡入；`eyebrow`（英文小字）与 `description`（带弯引号，伪元素生成）都是 0.7~0.9s 的淡入上移。**纯 CSS @keyframes、挂载即播**，不用 GSAP / IntersectionObserver（Swup 换页重建 DOM 会重播）。
- **DOM 里标题文字会出现 3 次**（隐藏 measure + 描边层 + 实心层，另有 sr-only），抓正文/写测试选择器时注意去重（参考项目线上就被抓重过）。
- `prefers-reduced-motion` 下自动降级为实心标题、关掉全部入场动画。
- `#content-wrapper:has(.page-title)` 会自动补顶部留白（`--page-title-top-gap`），不需要在页面里额外加。

### 5.6 文章页信息面板组与文章目录（2026-09-28，复刻自参考博客）

**文章页整体版式（2026-12-15 完整复刻参考站 my-blog）** —— 标题区 `.post-hero`（返回控件 `PostHeaderNav` + 居中标题 + 分享弹窗宿主）、元信息手风琴 `.post-accordion`（过期提示 / 文章数据 / 分类标签 / 介绍 / 封面，控制器 `post-accordion-controller.ts`）、正文、许可协议卡（纸边 `PaperDeckleDefs` + `License.astro`）、分隔线与上下篇文字链（`PostSectionDivider` / `post-pager`）、相关文章、评论区全部按参考站结构；旧版面包屑 `PostBreadcrumb`、`post-intro-card` 信息面板、`ArticleTtsPlayer`、`SharePoster` 已移除。正文宽度规则集中在 `styles/features/markdown.css`（55rem 列 / 56.5rem 正文卡 / 评论 55rem），文章页专属样式 `post-hero.css`、`post-accordion.css`、`post-header-nav.css`、`article-toc-panel.css`、`related-post-cards.css` 均由 `[...slug].astro` 按页引入。

**文章目录（右侧栏）**：

- 四件套：骨架 `src/components/widget/SidebarTOC.astro`、标题采集 `src/utils/article-toc-tree.ts`、控制器 `src/utils/article-toc.ts`、样式 `src/styles/features/article-toc-panel.css`。
- 树由**客户端**扫描 `#post-container .markdown-content` 里的 h1–h3 生成（**不用** Astro 传下来的 `headings` prop），根节点显示 `.post-hero__title`。层级归一化规则：最浅层级视为一级，父节点 = 前面最近的更浅标题。
- 几何与配色**逐值照搬参考实现**（要改样式先对照上游，别自由发挥）：灰底卡片 `#dedede` / `#161616`（圆角 0.75rem、`max-height: min(40rem, calc(100vh - 10rem))`）、工具栏 `0.5rem 0.75rem`、工具按钮 1.7rem、节点字号 0.82rem、行 `0.28rem 0.5rem` + 每级 0.95rem 缩进、圆点 0.55/0.45/0.38rem、进度 0.78rem。
- 连接线是 **SVG**（`data-toc-lines`）：只为「根→活动节点」「根→悬停节点」两条链创建 path；折叠动画期间用 `startLineAnimation` 逐帧重画，让线跟着行一起动。
- 功能：分组折叠（行尾箭头）、**自动收缩手风琴**（开关 + 手动覆盖）、全部展开/收起、阅读进度、scrollspy（活动项 + 活动链连线染色）、思维导图弹窗（滚轮以光标为锚点缩放 / 拖拽平移 / 重置 / 全屏，markmap 同款共享主干连线）。
- ⚠️ **连线绘制必须「先把坐标一次读完，再批量写 path」**：`getBoundingClientRect()` 与 `appendChild` 交替会让每次读都触发一轮完整同步布局（本项目约 1.3 万 DOM，24 个节点实测吃掉 446ms，打开导图 1.2 秒）。`drawLines` / `drawMindmapLines` 都按这个顺序写，改的时候别把读写交叉回去；滚轮缩放同理走 `scheduleLines()` 按帧合并。
- 图标沿用参考站：`mingcute:list-collapse-line`（手风琴）、`mdi:unfold-more/less-horizontal`（展开收起）、`ri:node-tree`（思维导图）——前两个图标集为此新增依赖 `@iconify-json/mingcute` 与 `@iconify-json/ri`，**新增图标前先确认图标集已安装**，否则 astro-icon 会整页报错。
- Swup 导航会替换面板 DOM，靠 `astro:page-load` / `swup:content:replaced` 重新 `initArticleToc()`（内部先销毁旧实例，重复调用安全）。
- 面板是**正文右侧的固定浮层**（2026-12-15 再次对齐参考站 my-blog）：`position: fixed; top: 8rem; left: calc(50% + 28.25rem + var(--space-4)); width: 18rem`，仅在 `min-width: 96rem` + `hover:hover` + `pointer:fine` 下显示；正文列宽 55rem、正文卡片 56.5rem。
- 垂直位置由控制器的 `syncDock()` 管：滚动 0 时面板顶与 `.post-accordion` 顶对齐；手风琴上移越过 8rem 停靠线后钳制在 8rem 跟随；面板底边触到页脚顶后随页脚上移滑出视口（顶边可为负），不悬浮在页脚上。
- 为了给浮层让位，**文章页隐藏左右侧栏**（`MainGridLayout` 的 `NO_SIDEBAR_PAGE_TYPES` 已含 `"post"`），正文选择器宽度在 `no-sidebar-pages.css` 里锁为 61rem（参考站 max-w-5xl 减 px-6），内部 `.post-hero` / `.post-accordion` / `#post-container` / `.post-pager-row` / 评论区按 `markdown.css` 控制在 55rem / 56.5rem 居中。侧栏组件配置仍在，只是文章页不渲染。
- 组件改由 `MainGridLayout` 在 `#swup-container` 内直接渲染（`{isPostPage && <SidebarTOC />}`，与参考实现的挂载位置一致）；`sidebarConfig` 里的 `sidebarToc` 已 `enable: false` 避免重复渲染，**要改回侧栏形式这两处必须一起改**。
- ⚠️ **旧的 `TOCManager`（`src/utils/tocUtils.ts`）已不在侧栏使用**，但仍被移动端 dock 的目录抽屉（`UnifiedDock.astro`）复用——要删之前先处理那一处。
- 左侧栏「全部文章」（`type: "postDirectory"` → `PostDirectory.astro`）已按站长要求全站关闭（`sidebarConfig.ts` 里 `enable: false`，配置保留便于恢复）。

### 5.7 导航栏配色与站点名资料面板（2026-09-29，对齐参考博客）

- **配色三变量**（定义在 `src/styles/tokens/colors.css`，亮/暗各一套）：`--navbar-bg`（三段椭圆的底，亮 `oklch(0.925 0 0)` ≈ 参考站 `#E7E7E7` / 暗 `oklch(0.19 0 0)`，**实色、无阴影**）、`--navbar-highlight-bg`（滑动高亮块，亮纯黑 / 暗纯白）、`--navbar-highlight-text`（落在高亮块上的文字，与底色相反）。⚠️ 反色规则的选择器必须用**本项目的 `nav-item-active`**（写在 `navbar-new.css`，同时覆盖当前项与 `:hover`）；参考实现那边叫 `is-highlighted`，照抄会不生效、文字直接消失在黑底里。
- **导航栏不再随滚动收起**（2026-09-29 按要求移除 auto-hide）：`scroll-handler.ts` 只维护滚动 20px 后的 `scrolled`（收缩成球）标记，不再加 `navbar-hidden`；`swup-lifecycle-controller.ts` 里对应的那段也一并删了（只保留清理残留 class）。要恢复收起行为得同时改这两处。
- **下拉菜单**（`src/styles/components/dropdown.css`）与面包屑下拉同一套语言：1.5px `--deep-text` 实边框 + 纯色底 + 45° 小角。⚠️ 三个必须注意的点：① `DropdownPanel` 的根元素带 `.float-panel`，而 `.float-panel` 的规则在同文件更靠后且优先级相同，改卡片外观要用 `.float-panel.dropdown-content` 才盖得住；② `.float-panel` 的 `overflow: hidden` 会裁掉小角，要显式 `overflow: visible`；③ `.float-panel` 的 `top: 5.25rem` 在卡片改 `relative` 后会让它整体下移，要显式 `top: auto`。
- **高亮块上的反色**还要盖住 `.navbar-link-text`（触发器内层 span 自带 `:hover { color: var(--primary) }`），并隐藏该 span 的渐变下划线（`scaleX(0)`）—— 黑底上一条下划线很脏，参考站也没有。
- **站点名资料面板**：组件 `src/components/layout/NavbarProfileCard.astro` + 样式 `src/styles/components/navbar-profile-card.css`，通过 `Navbar.astro` 挂载。**触发方式是悬浮**（鼠标移到站点名上出现，移开 140ms 后收起），触发器**不是**组件自带的按钮，而是 Navbar 左段的站点名按钮（带 `data-nav-profile-trigger`）——改导航栏结构时别把这个属性弄丢；Logo 仍单独是回首页的链接。
  - ⚠️ **站点名触发器不允许有任何外观变化**（悬浮、展开都不变色、不变黑、不降透明度）——站长 2026-09-29 明确要求，别再加 `is-open` 反色或 hover 效果。
  - ⚠️ **不要给它加遮罩层**：悬浮交互下遮罩会拦住「站点名 → 面板」的鼠标路径，还会触发自身 mouseenter 把面板关掉（这个坑踩过一次）。
  - 面板两栏（照参考站）：左栏 18.5rem = 身份 + 社交 + 文章热力图（12 月 × 月内 4 周段），右栏自适应 = 三个倒计时 + 两个事件进度条；卡片 min 33.5rem / max 38rem。
  - 数据：热力图在**构建期**统计当年发文量（跨年后需重新构建），**走 `content-utils` 的 counted 口径**（排除草稿与已弃用，不再直接 `getCollection("posts")`）；倒计时与事件进度在客户端按当天算，事件日期（国庆节 10/1、建站日取 `siteConfig.siteStartDate`）通过 `data-events` JSON 传入。
  - 「其他站点」：列表在**构建时**直接读 `daohang` 集合里**直接父目录为「我的网站」**的条目（文件夹判定与 `projects.astro` 的 `getFolderCategory` 一致），所以在 `/projects/` 增删站点后这里自动跟着变 —— **不要再回到 navBarConfig 里手抄一份**（`personalSites` 字段已删除）。面板显示的名字取导航 md 的 `name`。
  - ⚠️ **桌面端（≥769px）实际显示的是灵动岛 `DynamicIsland.astro` 的资料面板，不是本组件**（本组件挂在旧 Navbar 上，桌面被隐藏，只有窄屏/旧顶栏会看到）。灵动岛的「其他站点」是**另一套逻辑**：`PERSONAL_SITES` 固定 7 项（英文展示名 + `public/assets/ziyuan/sites/*.webp` 团子图标 + 兜底 URL），**按 URL 的 hostname** 去 `我的网站` 文件夹里匹配条目（找到用导航条目的 `url`，找不到用兜底 URL）。**不要改回按 `entry.data.name` 精确匹配**——2026-12-19 Chrome 书签同步把条目名改回中文并删了 gallery，曾导致整块「其他站点」消失（2026-12-25 修复，见更新日志 `2026-12-25-island-sites-by-host.md`）。
  - **点热力图格子看当月文章**：格子是 `<button>`，构建期把「今年的文章」按月份存成 JSON 内联在组件上（标题 + 链接 + 日期），点格子切到 `posts` 态渲染；返回按钮回 default。右栏三态（default / site / posts）都用 `data-view` + `.nav-profile__view--*` 切换，卡片高度始终锚在左栏、切换不跳动。
  - 仍未移植：参考站的节假日 / 文章元数据 API（本项目不需要，热力图与文章列表都在构建期算好了）。
- **「分类」下拉（2026-10-26）**：导航栏第 4 位（「文章」之后）。子项**不在配置里手写** —— `navBarConfig` 里只放 `{ name: "分类", dynamicSource: "post-categories" }` 占位，渲染时由 `src/utils/nav-categories.ts` 的 `resolveNavLinks()` 读 `posts` 集合、按目录前缀建树后注入；**新建 `src/content/文章/<分类>/` 文件夹，下拉里自动多一项**。桌面 `Navbar.astro` 与移动抽屉 `NavMenuPanel.astro`（经 `MainGridLayout` 的 `navLinks`）走同一份；底部 Dock 打开的 `MobileMenuSheet` 是另一套手写 groups，同样调 `getNavCategoryLinks()`。
  - ⚠️ **外观完全走站内下拉语言，别另起一套**（2026-10-26 站长否掉了毛玻璃版）：`DropdownMenu.astro` 有 `variant: "list" | "grid"`，Navbar 按 `dynamicSource` 传 `grid`，但两者都渲染同一个 `.dropdown-content` —— 白底 + 1.5px `--deep-text` 描边 + 左上小角 + `.dropdown-item` 的浅灰 hover。**grid 只改排列**：`dropdown.css` 的 `.dropdown-grid` 负责列数与内边距，不碰背景/边框/圆角/阴影，也不要删那颗 `::before` 小角。
  - 排列：**固定两列**（`.dropdown-grid` 的 `grid-template-columns: repeat(2, minmax(10.5rem, 1fr))`），5 个分类排成 3 行。**多级分类**靠 `depth` 缩进平铺（缩进加在项的行内 `padding-left`），不做嵌套 flyout。改列数只动这一处。
  - ⚠️ **别给 `DropdownPanel` 的 class 加 `overflow-y-auto` / `max-h-*`**（2026-10-26 踩过）：Tailwind utilities 层压过 `dropdown.css` 的 components 层，`overflow-y:auto` 还会让 `overflow-x` 计算成 auto，结果每张下拉底部都多出一条横向滚动条。面板本来就不该滚动，`overflow: visible` 是给小角留的。
  - 图标沿用 astro-icon 的 `material-symbols:folder-outline`（`NavBarLink.icon`），一级分类才有图标，子分类只缩进不重复画文件夹。
  - 篇数：`navCategoryConfig.showCount`（当前 `false`，卡片上不显示）。列表式下拉的 `.dropdown-item-count` 渲染逻辑还在，只是 count 为 undefined 时不输出。
  - ⚠️ 导航高亮改成「**最长命中路径优先**」（`Navbar.astro` 的 `detectActiveItem`）：进 `/categories/技术分享/` 时只亮「分类」，不会连「文章 > 图谱」(`/categories/`) 一起亮。改高亮逻辑时别退回 `some()`。
  - ⚠️ **点击展开（`.dropdown-open`）且鼠标不在按钮上时不要反色**（`navbar-new.css` 末尾那条 `:not(:hover)` 规则）：鼠标要移向下方面板必然离开按钮，此时若还套用反色白字，白字会压在浅灰胶囊上让整项消失。

### 5.8 动态页左栏筛选（2026-09-30）

`/moments/` 是两栏：左栏 240px（搜索 / 日历 / 标签，`position: sticky`），右侧是原来的时间线。结构 + 内联脚本在 `src/pages/moments.astro`，样式在 `src/styles/pages/moments-filter.css`。

- **筛选是纯前端的**：全部动态本来就渲染在页面里、靠 `.wx-feed-hidden` 分批揭示，筛选只切显隐、不发请求。
- ⚠️ **要与两份懒加载共存**：分批揭示有两份实现 —— 本页内联脚本那份，以及 `swup-lifecycle-controller.ts` 里那份（受保护、不许改）。所以筛选**激活时接管**（显示全部命中项 + 隐藏「加载更多」与顶部置顶块），**清空后交还**；并 **Swup 导航后重置筛选**，不依赖两者的执行先后。
- ⚠️ **CSS 里三者的顺序决定胜负**（特异性相同）：`.wx-feed-pinned-copy`（置顶副本默认隐藏）→ `.is-filter-hide` → `.is-filter-match`（**必须放最后**）。顺序一改，置顶副本就会从筛选结果里消失（踩过一次）。
- 置顶那 2 条**也渲染进 feed**（排最后、默认隐藏），筛选时作为普通项被匹配；无筛选时仍由顶部置顶块展示，不重复。
- 卡片 wrapper 的筛选属性：`data-tags` / `data-date` / `data-month` / `data-search`（正文去 Markdown + 标签 + 位置的小写串）；日历数据（每天/每月条数）由构建期内联。
- **手机档（≤768px，与 MobileDock 同断点）左栏整块收进右下角统一悬浮坞**：`moments.astro` 把 3 个按钮（`.wx-mobile-tools` / `.ud-btn.wx-mobile-tool`）通过 `slot="dock-tools"` 交给 `MainGridLayout` 的 `Astro.slots.render("dock-tools")`，再渲染进 `UnifiedDock` 的 `.ud-dock` 内部，与评论、回顶部同一 flex 列；不再用独立 fixed 容器和固定 `bottom` 偏移。按钮复用 `UnifiedDock` 的全局 `.ud-btn` UI/动效（`.ud-btn-icon` 旋转淡出 + `.ud-btn-label` 旋转淡入），选中态是 `.ud-btn.is-active`。点谁弹谁：浮层就是 `.wx-filter`，`data-mobile-view` 决定显示哪一组、`.is-mobile-open` 决定开合；再点同按钮 / 点外部 / Esc 收起，点浮层内部不收起；浮岛回来、统一坞隐藏时浮层自动关。窄屏（≤1023px）一律不再把左栏堆叠在内容上方：平板 769–1023px 按钮常驻统一坞，手机 ≤768px 随 MobileDock 显隐。
  - ⚠️ 手机上给 `.wx-filter` 改 `position: fixed` 时**必须显式写 `top: auto`**：基础规则里的 sticky `top: 5.5rem` 仍在，`fixed` 同时拿到 `top` 与 `bottom` 时按 `top` 定位，浮层会被顶到屏幕上方（踩过一次）。
  - ⚠️ **手机档藏掉统一坞的「展开」列**（`#ud-toggle-btn` / `#ud-stack`，只在本页、≤768px）：本页用不到那几个抽屉（标签/搜索/日历左栏都有），规则在 `moments-filter.css` 末尾，用页面级 `:has()` 限定；**「回顶部」保留**、**桌面档不动**。
  - ⚠️ 信号来源：浮岛（`MobileDock`）在**布局里排在本页内容之后**，本页脚本执行时它还不存在 —— 所以 `#mobile-dock` 一律「用的时候再取」（滚动事件 + 元素首次出现时才挂 `MutationObserver`），别在脚本顶部就 `getElementById` 存起来（会永远绑不上，踩过一次）。

### 5.9 右下角浮动按钮规格（2026-09-30，对齐参考博客）

- ⚠️ **2026-10-05 起悬浮坞不再有「标签 / 分类 / 公告」三个按钮**（站长要求，桌面端与移动端同时去掉）：那三个抽屉（`#dock-drawer-tags` / `#dock-drawer-categories` / `#dock-drawer-announcement`）、按钮→抽屉映射、以及只服务它们的 `.dock-tag-*` / `.dock-tags-list` 样式（`src/styles/components/floating-dock.css`）一并删除。展开列（`#ud-stack`）现在只剩 **音乐 + 主题**；标签/分类走导航栏入口，公告走 `Announcement` 小组件（别再往悬浮坞里加回去，除非站长明确要求）。
- **桌面/平板/移动端统一悬浮坞**（`src/components/layout/UnifiedDock.astro` 的全局 `.ud-btn` 样式）：按钮 50×50（`3.125rem`）、圆角 `1.25rem`、`--navbar-bg` 底色、无描边，图标 `1.875rem`；悬停/聚焦/选中时图标旋出、文字旋入（`.ud-btn.is-active` 反色）；悬浮坞贴边 1.25rem、按钮间距 0.75rem（对齐参考站 `.dock-btn` / `.floating-dock`）。页面专属的移动端工具通过 `slot="dock-tools"` 注入同一个 `.ud-dock`，不另写 fixed 容器或第二套按钮样式。
  - ⚠️ **收起状态那一列要 `display: none`**（`.ud-stack:not([data-expanded="true"])`），否则它虽然没内容却仍占一个 0.75rem 的间距，悬浮坞里会多出一道空档。
- ⚠️ **手机底部那条浮岛（`MobileDock` + `src/styles/components/mobile-dock.css`）不在这次统一范围内，保持原样**（透明按钮 + 中间凸出的黑色圆钮 + 胶囊圆角）—— 站长 2026-09-30 明确要求改回来，别再顺手「统一规格」。它的总高 `4.25rem`（按钮 3.25rem + 上下留白 0.5rem）被 `dock-drawer`、动态页那 3 个按钮的 `bottom` 偏移按写死的值引用，**改它高度要同步改那两处**。
- ⚠️ **图标空白 = sprite 丢符号**（本次踩到）：页面里的 `<Icon>` 默认走 astro-icon 的 sprite（`<use href="#ai:…">`），这份 sprite 有已知的丢符号问题（`src/components/common/Icon.astro` 就是为绕开它而写的包装组件）。症状是图标**整块空白**而不报错，`document.querySelector("symbol#ai:…")` 能确认缺没缺。判断/修复：给那个 `<Icon>` 加 `is:inline`（路径直接内联），或改用 `@/components/common/Icon.astro`。

### 5.19 动态图片写在正文（2026-10-21）

- **约定**：动态（moments）的图片一律以标准 Markdown 语法写进**正文**，一行一张，不再写 frontmatter 的 `images`。目的是让 Obsidian 打开 md 时能直接看到图。

  ```markdown
  ---
  published: 2026-10-20 12:06:46
  tags:
    - 日常
  ---

  用了半年了才知道…

  ![](https://img.tsh520.cn/file/blog/moments/xxx.jpg)
  ```

- ⚠️ **必须写空 alt**（`![](url)`）。开了 alt 会被 `rehype-figure`（`src/plugins/rehype-figure.mjs`）包成 `<figure>` + `<figcaption>`，卡片里就多出一行图注。
- **网页端外观不变**：`MomentCard.astro` 用 `src/utils/moment-media.ts#resolveMomentMedia()` 把图片从正文抽出来统一排九宫格（1/2/4 张两列、其余三列、最多 9 张 +N），所以写在正文哪个位置都一样。`.mp4` 等视频扩展名会被分流到视频区。
- ⚠️ **`<Content />` 不会重复渲染这些图**：`src/plugins/remark-strip-moment-images.mjs` 在 mdast 阶段摘掉图片节点，且只对 `/src/content/动态/` 生效（靠 `file.path` 判断，路径是 URL 编码的，需 `decodeURIComponent`）。**没有这个插件页面上会出两份图**。
- **迁移期两种写法都认**：旧的 `images` 字段保留在 `src/content.config.ts` 的 schema 里，与正文图片合并去重（正文在前）。等存量 `images` 彻底清空后再下线 schema 字段与 `.pages.yml` 的同名字段。
- **改任何动态相关的摘要 / 缩略图逻辑都要先 `stripMomentMedia()`**，否则 `![](https://...)` 会混进摘要和搜索索引。现已知消费点：`MomentCard.astro`（九宫格 + 评论摘要）、`moments.astro`（置顶预览 + 筛选索引）、`RecentItems.astro`（侧栏缩略图）、`content-utils.ts`（归档标题）。工具集中在 `src/utils/moment-media.ts`，别各处自己写正则。
- **AstrBot 插件已同步**：`blog_writer_core.py#build_moment_md` 新发的动态直接写正文格式。存量迁移脚本 `scripts/动态图片迁入正文/index.mjs`（幂等，带 `--dry-run` / `--sample=<片段>`）。

### 5.20 站点名改为「团子和蛋糕的网站」（2026-10-22）

- 定位从「博客」升级为「网站」（内容早就不止文章：动态 / 影视 / 足迹 / 导航等），`siteConfig.title` 由「团子和蛋糕的博客」改为「团子和蛋糕的网站」。
- ⚠️ **一处配置牵动多处**，改 `siteConfig.title` 前先想清楚：首页名字徽章 `homeConfig.nameBadge`（**直接取 `siteConfig.title`**）、浏览器标签页标题后缀（`Layout.astro` 的 `${title} - ${siteConfig.title}`）、`og:site_name`、SEO 结构化数据 `name`、Artalk 评论的 `site`、TTS 的 `artist`。
- ⚠️ **导航栏标题不受影响**：它是 `siteConfig.navbar.title`（现为「团子和蛋糕」），`Navbar.astro` / `NavMenuPanel.astro` 只在 `navbar.title` 为空时才回退 `siteConfig.title`。要改导航栏名字得改那一处。
- ⚠️ **两处硬编码文案必须手动跟着改**（grep `siteConfig.title` 抓不到）：`src/utils/tab-title-controller.ts` 的「欢迎回来，这里是…」、`src/config/homeConfig.ts` 的对话 intro。改名时**直接全仓 grep 中文旧名**最保险。

### 5.21 站点名又改回「团子和蛋糕的博客」（2026-10-26）

- 站长要求改回「博客」。当前值：`siteConfig.title` = **团子和蛋糕的博客**；导航栏仍是 `siteConfig.navbar.title` =「团子和蛋糕」（不受影响）。
- 本次一并改的文案（都属于「名字出现的地方」，不在 `siteConfig.title` 的传播链上，需单独维护）：
  `src/config/siteConfig.ts` 的 `description` / `keywords` / `portal.announcement.text`；
  `src/config/homeConfig.ts` 的对话 intro；`src/utils/tab-title-controller.ts` 的「欢迎回来…」。
- 文档同步：`README.md` / `README.en.md` 标题、`AGENTS.md` 与 `CLAUDE.md` 第 1 节名称表、`.pages.yml` 首行注释。
- **不动的地方**：`src/content/更新日志/2026-10-22-…` 与 `src/content/临时收集/…/待办笔记.md` 里的旧名 —— 那是历史记录，改了就失真。
- 再次提醒 §5.20 的教训：改名前全仓 `grep -rn "中文旧名"`，光改 `siteConfig.title` 会漏。

### 5.22 手绘 Doodle Crew 页脚（2026-11-21，React → Svelte 5）

- **结构**：`src/components/layout/DoodleCrewFooter.svelte`（主体 + rAF/IO/字体测量）、`doodle-crew-footer/engine.ts`（纯计算 + 角色元数据）、`doodle-crew-footer/DoodleCrewArt.svelte`（六种角色 SVG）、`doodle-crew-footer/DoodleShape.svelte`（八种小涂鸦）。样式在 `src/styles/components/doodle-crew-footer.css`，由主体组件 `import`（§4.3）。
- **没有引入 React / shadcn**：原组件只是 React 渲染器，所有图形都是内联 SVG，直接移植成 Svelte 5 runes；`client:visible` 挂在 `Footer.astro`，页脚在 `#swup-container` 外，换页只水合一次。
- **内容唯一来源**：`src/config/footerConfig.ts` + `FooterConfig` 类型（`src/types/config.ts`）。旧的 `FooterConfig.html` 和 `enable/customHtml` 已删除；备案号/版权走 `legal` / `copyright`。
- **布局**：`MainGridLayout.astro` 把页脚放在 `#main-grid` / `max-w` 容器**外面**，自己占整屏宽；内部 top/world/bar 用 `--page-width` 居中。侧栏页不会再被左右栏或 page-width 挤压。`data-site-footer` 保留，文章目录底部钳制继续以它为参考。
- **降级**：动效全在 `@media (prefers-reduced-motion: no-preference)`；`@media (scripting: none)` 直接显示分镜终态并隐藏涂鸦（无 JS 时涂鸦没有位置）。不新增 `!important`。
- **特殊页**：`/guestbook/`、`/categories/` 图谱、`/music/` 仍由现有 CSS 隐藏 `.footer`；新页脚跟着一起隐藏。

### 5.23 MDX 指令组件与通用 Markdown 阅读样式（2026-12-22，移植自 my-blog）

- **插件**：`src/plugins/remark-mdx-directive-components.js` 把 `::name{...}` / `:::name{...}` / `:name[文字]{...}` 指令（`remark-directive` 解析）转成 MDX JSX 节点，交给 MDX 顶部 import 的 Astro 组件渲染；加在 `astro.config.mjs` 的 `markdown.processor` remarkPlugins 里（`remarkSectionize` 之后、`parseDirectiveNode` 之前，**必须排在 parseDirectiveNode 之前**），由 `mdx()` 继承；插件按 `file.path` 只处理 `.mdx`，在 `.md` 里写指令不会生效。
- ⚠️ **不要给 `mdx()` 单独传 `processor`**：`astro-expressive-code` 只把 rehype 插件注入 `markdown.processor`，MDX 必须让 `mdx()`（不传参，默认 `extendMarkdownConfig: true`）继承同一个 processor；另建 mdx processor 会让 MDX 文章代码块绕过 expressive-code——没有行号列、语言徽章、语法高亮与复制按钮，退回朴素 `<pre><code>`（2026-12-22 踩过，已按参考站 my-blog 改为 `mdx()` + 共用 markdown.processor）。
- **组件**：`src/components/mdx/` 27 个（Accordion/Tabs+Tab/Timeline/Chat/SocialLinks/Folding/CardList/LinkCard/LinkBanner/Alert/Quote/Quiz/Title/Pic/VideoEmbed/EmojiTail/StepChecklist/Mermaid + 行内 Badge/Key/Tip/Copy/CodeLang/ProfileCard/Blur/ArtText）。样式都在组件内 `<style is:global>`，读站点令牌（`--card-surface` / `--card-border` / `--article-title-marker` 等，见 `main.css` 顶部别名与 `tokens/colors.css`）。
- **使用约定**：组件要在 MDX 顶部 `import`；非字符串参数用 `$变量` 并在顶层 `import` / `export const` 定义（如 ProfileCard 的 `avatar="$ownerAvatar"`）；Accordion/Timeline/Quiz 的行式 DSL 必须放在代码围栏内（`{}` 会被 MDX 当表达式）。
- **移植适配**（与参考站 my-blog 不同处）：① Mermaid 改为复用本站浏览器端 mermaid@11 渲染（`src/plugins/mermaid-render-script.js` 增加 `swup:content:replaced` 重画），不引入 `@mermanjs/web`；② Chat 用 `profileConfig.avatar` 作站长头像，助手是本站的「捣蛋团」——头像取 `src/assets/images/chat-tandangui.webp`（与友链页 FriendChat 左侧头像同源），图片缺失/加载失败时退回文字头像「捣」，气泡文案可用捣蛋团的调皮语气；③ Quote 默认图标改为 `material-symbols:chat-bubble-outline`（本站 astro-icon include 未含 mingcute）；④ Tabs 用 AbortController 清理并监听 `swup:content:replaced`，StepChecklist 监听 `swup:content:replaced` 恢复进度，ArtText 复用 Swup 事件扫描；⑤ 组件内 `!important` 已按 §4.2 去除。
- **通用阅读样式**：`docs/markdown-reading-style.css`（`--md-*` 令牌、不依赖站点变量、`.markdown-reading` 容器 + `.dark` / `data-theme="dark"`）+ 说明 `docs/markdown-reading-style.md`；内容与本站 `styles/features/markdown.css` 同源，方便复刻到其他站点。
- **指南文章**：`src/content/文章/博客总结/MDX组件指南.mdx`（组件总表、每个组件用途/参数/可复制示例）与 `src/content/文章/博客总结/网页版通用Markdown阅读样式.md`（通用阅读样式说明）。改组件 API/参数时同步改这篇文章。
- **正文样式与参考站对齐（2026-12-22）**：`styles/features/markdown.css` 与 my-blog 的 `markdown.css` 同源，但本站 `tokens/breakpoints.css` 为保持方角把 Tailwind `--radius-sm/md/lg/xl/2xl/3xl` 归零，所以 `.custom-md` 内恢复 Tailwind 默认圆角（行内代码才有 8px 胶囊圆角）；文章内宽表格由 `src/utils/scrollbar-utils.ts#initCustomScrollbar()` 给 `<table>` 外包 `.horizontal-scroll-container`（对齐 my-blog `content-overflow.ts` 方案，DOMContentLoaded + 每次 Swup 换页都会跑）——**不要再给 `table` 写 `display: block` / `white-space: nowrap`**，会压掉 `markdown.css` 的表格列宽与圆角外框。Tabs 的内联脚本要等 `DOMContentLoaded`（`document.readyState === "loading"` 时挂起）再初始化：ArtText 面板里的多个 `<script>` 会让浏览器在 Tabs 面板还没解析完时就产生渲染时机，提前标记 `data-ready` 会让后面的面板全部可见并重叠。

### 5.24 文章写作与 MDX 表达规范（2026-12-22，AI 写稿/改稿指南）

> 写或改文章前先读本节，并参考完整示例：`src/content/文章/博客总结/MDX组件指南.mdx`（每个组件的演示、参数、可复制语法）与 `src/content/文章/博客总结/网页版通用Markdown阅读样式.md` 与通用阅读样式参考 `docs/markdown-reading-style.md` / `docs/markdown-reading-style.css`。组件清单以 `src/components/mdx/` 实际移植的 27 个为准。

#### 5.24.1 使用原则（内容优先、适度而为）

1. **先内容后形式**：先用清楚的结构（标题、段落、列表、表格、代码块）把信息讲明白；只有确实能提升理解或阅读体验时才用组件，**不要为了用组件而堆砌**。
2. **适度点睛**：一篇普通文章点缀 1–3 处即可（提示框、Tabs、时间线等），避免通篇每段都是 Alert/Tabs/艺术字；EmojiTail、ArtText、Title 这类装饰性组件更要克制，一篇文章最多一两处。
3. **只用真实内容**：把示例里的占位文案换成自己的实际内容，不保留「示例图片」「Lorem」之类占位；不确定参数先查指南文章。
4. **质量门槛**：新文章/改稿用到的组件必须同时检查**亮色与暗色**（背景、边框、文字、行内代码、表格、代码块）、**移动端**不溢出、**Swup 切页后**交互正常（组件脚本已接 `swup:content:replaced`）；发布前按 §18 跑 `pnpm check`（`pnpm build` 推送 main 前统一跑，见 §18.1）。
5. **同步维护**：改组件 API/参数、增删组件时，同步更新指南文章、`docs/markdown-reading-style.md`（若涉及通用样式）与本文件 §5.23 / §5.24。

#### 5.24.2 场景 → 推荐组件速查

**行级（块级）组件**：指令用 `::name{...}` 或 `:::name{...}` 独占一行并成对闭合（嵌套时外层多加冒号，如 `::::tabs` + `:::tab`）：

| 场景 | 推荐组件 | 备注 |
| --- | --- | --- |
| 提示、注意、警告、入口引导 | `Alert` | 带类型配色的提示块，支持 card / flat；正文里的「术语解释」用行内 `Tip` |
| 可折叠的细节、答案、进阶说明 | `Folding` | 单块折叠，正文支持 Markdown；也可以套在 `Accordion` 里 |
| 分组卡片、技术栈、入口/资源列表 | `Accordion` | 分组行控制标题与默认展开，卡品行定义名称/描述/链接/图标 |
| 多方案对比、演示 + 参数 + 语法 | `Tabs` + `Tab` | 多标签容器；组件指南里每个组件的「演示/参数/语法」就是它 |
| 步骤清单、学习进度、待办 | `StepChecklist` | 带进度条与本地记忆的分步清单 |
| 时间线、版本演进、经历记录 | `Timeline` | 可展开的时间线记录，每行时间 + 标题 + 标签/图标 |
| 站外链接、推荐阅读 | `LinkCard` / `LinkBanner` | `LinkCard` 可组成响应式网格；`LinkBanner` 是横向大图横幅 |
| 卡片式要点列表 | `CardList` | 把 Markdown 列表渲染成响应式卡片 |
| 引用、金句、观点摘录 | `Quote` | 带装饰图标的引用块 |
| 随堂自测、选择题 | `Quiz` | 单选，最多 4 题，带判分、解析与重做 |
| 对话、访谈、Q&A 小剧场 | `Chat` | 用户、助手（本站「捣蛋团」，专属头像 + 可调皮语气）、系统消息气泡 |
| 图片、截图、作品集 | `Pic` | 单图或 `duo` / `feature` 宫格；图片放 `public/assets/images/` 下对应目录并用 `/assets/...` 引用 |
| 视频嵌入 | `VideoEmbed` | 仅支持 Bilibili / YouTube |
| 流程图、时序图、架构图 | `Mermaid` | 代码围栏 ` ```mermaid ` 或 `:::mermaid`，浏览器端 mermaid@11（CDN）渲染 |
| 社交账号、人物链接合集 | `SocialLinks` | 行级容器，渲染为行内社交头像组，自动接在前一段文字末尾 |
| 章节标题点缀、正文后表情装饰 | `Title` / `EmojiTail` | 装饰性组件，克制使用 |
| 脚注、来源补充 | Markdown 原生脚注 `[^标记]` | 不是组件：正文 `[^tag]`，文末 `[^tag]: 说明` |

**行内组件**：写法 `:name[文字]{...}`，嵌在句子中：

| 场景 | 推荐组件 | 备注 |
| --- | --- | --- |
| 状态、分类、小标签 | `Badge` | 行内胶囊标签 |
| 快捷键、按键 | `Key` | 键帽样式，如 `Ctrl` + `K` |
| 术语解释、悬停说明 | `Tip` | 术语下划线 + 悬停/聚焦解释 |
| 一键复制命令、令牌、路径 | `Copy` | 点击复制正文内容 |
| 带语言标签的行内代码 | `CodeLang` | 行内代码 + 语言标签 |
| 人物名片（行内悬停/聚焦展开） | `ProfileCard` | 也可作块级卡片 |
| 遮罩、剧透、答案（行内或块级） | `Blur` | 悬停或聚焦后显现 |
| 强调词、情绪点缀 | `ArtText` | 四种变体：`cre` 流动渐变、`story` 衬线批注、`zoom` 滚动放大、`repeat` 跟手回声 |

#### 5.24.3 文件类型与写法约定

- **文章默认一律 `.md`；`.mdx` 需团长同意**：`remark-mdx-directive-components` 只处理 `.mdx`，普通 `.md` 里写 `::alert` 不会生效。只有确实需要「MDX 组件指南」里的渲染样式（`:::` 指令组件）才用 `.mdx`；而且**使用 MDX 之前必须先向团长提建议，团长同意了才能用 `.mdx` 写文章**。用 `.mdx` 时在**顶部 import** 对应组件（如 `import Alert from "@components/mdx/Alert.astro";`）。
- 非字符串参数用 `$变量`，变量在顶层 `import` / `export const` 定义（如 `avatar="$ownerAvatar"`）。
- `{}` 会被 MDX 当表达式，`Accordion` / `Timeline` / `Quiz` 的行式 DSL 必须放在代码围栏内（如 ```` ```accordion ```` / ```` ```timeline ````）；正文里的反引号代码块、表格照常写。
- 语法规范与坑（代码块由 expressive-code 渲染、行内代码/表格样式、Tabs 初始化时机）见 §5.23；不确定时直接看指南文章对应示例复制改写。

#### 5.24.4 AI 创意提案机制（允许 AI 发挥，但先给站长看）

AI 写稿或改稿时，**鼓励提出自己的创意表达**（新的组件组合、排版样式、交互想法、文案语气等），但必须遵守以下流程：

1. **先做出来，别只口头描述**：把创意落成实际可看的样式/示例——可以是草稿文章、独立 demo 页面或组件临时示例，并配截图或在本地预览（`pnpm dev` / `pnpm build` + `pnpm preview`）指给站长看；说明用在哪里、解决什么阅读体验、亮/暗色效果。
2. **站长认可后才采用**：站长看过后同意，才合入正式文章或沉淀为正式组件，并按 §20 / §21 同步文档与 changelog；未认可就撤回 demo，不留在线上文章或仓库里。
3. **创意 demo 同样守规矩**：遵循本文件全部规范（§4 样式规则、令牌配色与暗色、事件清理、§15 反模式），不得破坏已有组件、文章或普通 `.md` 排版；试验性改动同样不得直接 push 到 main。
4. **语气可以有趣，技术必须准确**：如 `Chat` 助手「捣蛋团」的拟人/调皮文案可以保留个性，但技术说明、参数、结论要准确无误。

#### 5.24.5 文章日期：发布日期 `published` 与更新日期 `updated`（2026-12-22）

- **两套日期各管各的**：
  - `published` = **首次发布日期**（`src/content.config.ts` 的 posts schema 必填 `z.date()`）。文章发布后**永远不要修改**。
  - `updated` = **最后更新日期**（可选 `z.date()`；`.pages.yml` 的「更新时间」字段已与 zod 对齐）。不写表示从未更新。
- **写作铁律：更新旧文章只加/改 `updated`，绝不动 `published`**。改 `published` 会让旧文按新日期重新排序、进 RSS 重新推送、归档/热力图/站点统计的日期一起偏移；哪怕只改正文里一个错别字，也只加/改 `updated: YYYY-MM-DD`：

  ```yaml
  published: 2026-09-19   # 保持原值，不要动
  updated: 2026-12-22     # 只在更新旧文时加/改这一行
  ```

- **各出口取哪个日期**（「最后更新日期」统一走 `src/utils/date-utils.ts#getLastModifiedDate(published, updated)` = `updated ?? published`）：
  - 文章页顶部 `#outdated-info`「最后更新于 X」与过时提示基准：`updated ?? published`（`data-date` 用 UTC 日期格式化，避免构建机时区导致日期偏移）；阈值 `siteConfig.outdatedThreshold`（默认 30 天）、开关 `siteConfig.showLastModified` 保持原样。
  - 文章信息栏 `span.post-accordion__stat` 的「YYYY年M月D日星期X」：**只用 `published`**。
  - JSON-LD（BlogPosting）：`datePublished` = `published`、`dateModified` = `updated ?? published`。
  - RSS `/rss.xml` 的 `pubDate`（以及 RSS 预览页 `/rss/`）：**只用 `published`**，更新旧文不会导致重新推送。
  - 文章排序、置顶、归档、统计、热力图、日历、文章卡与列表页、搜索索引、`allPostMeta.json` / `calendar.json` / `profile-posts.json` 等一律按 `published`。
  - 文章右侧目录面板的「站点最近更新」统计句取 `updated ?? published`（`ArticleTocPanel.astro`）；旧卡片 `PostMeta.astro` 在 `updated` 与 `published` 不同时额外显示更新日期。
  - sitemap 目前不输出 `lastmod`（只有页面开关与已弃用过滤，见 `astro.config.mjs`）。
- 不要新增字段名变体（如 `updatedAt` / `lastmod`）；posts 只认 `updated`，改 schema 或 `.pages.yml` 时两边保持对齐。

### 5.18 归档页（2026-10-20 整页照参考站重做）

- **结构**：`src/pages/archive.astro` = PageTitle（stacked，eyebrow `Archive` + 座右铭 `archiveMotto`）→ `ArchiveStats.svelte`（四格：全部文章 / 创作跨度天数 / 本月文章 / 年进度 + 一句节奏评语）→ `ArchivePanel.astro`。
- **三视图归档树**：`ArchivePanel.astro` 只负责 toolbar（面包屑 + 筛选胶囊 + 全部收起）和三个 `data-archive-view` 容器；树节点由 `ArchiveTree.astro` 递归渲染，分组在**构建期**由 `src/utils/archive-data.ts#buildArchiveViews()` 算好（时间=年/月，分类，标签），浏览器只切视图、开合分支。
- **交互全在** `src/utils/archive-panel-controller.ts`：整棵面板一个 `AbortController`，`registerArchivePanel()` 里挂 **`window.addEventListener("swup:content:replaced", …)`** 重新 mount（旧面板监听器随节点一起销；⚠️ 这里必须是 `window` 不是 `document`，见 §11.4）。⚠️ 面板没被脚本标记 `data-enhanced` 之前 toolbar 是 `visibility: hidden`（避免退化态闪一下），所以**脚本没重挂上页面就看不到筛选胶囊** —— 2026-10-20 就因为写成 `document` 踩过一次。
- **筛选靠 URL**：`?tag=` / `?category=` / `?uncategorized` 由控制器读取，命中词并进面包屑；`ArchiveStats` 也读同一组参数改口径（本标签文章 / 本分类文章）。
- **文章分类不在 frontmatter 里**：本站分类 = 文件目录，`archive-data.ts` 用 `getCategoryFromId(entry.id)` 取，别去读 `entry.data.category`（posts 集合没这个字段）。
- 已删除的旧实现（年份下拉 + 活动热力图 + 类型 Tab 筛选的 `ArchivePanel.svelte` / `ArchiveHeatmap.astro`）不再存在于仓库，需要时从 git 历史取。

### 5.17 笔记同步范围约定（2026-10-08，Syncthing）

- **手机↔电脑的笔记同步只覆盖三个目录**：`src/content`（`notes` 已于 2026-10-08 并入其中）、`src/临时收集`（实测合计 42.5MB / 1157 个笔记 + 546 张图）。
  做法是「只把这三个目录作为 Syncthing 文件夹共享」，所以 `components/ layouts/ pages/ styles/ config/ utils/ i18n/ types/ plugins/`、`src/assets/`、
  `content.config.ts`、`orphaned files output.md`、`.obsidian/`、`.trash/` 等**永远不进同步**——不需要写排除规则。
- ⚠️ **以后新增要同步的目录**（例如再开一个新的笔记根目录），必须同时在**服务器 / 电脑 / 手机三边**都加一个 Syncthing 文件夹，否则手机端会缺文件。
- ⚠️ **同一台设备上只能有一个同步方案**：启用 Syncthing 前必须禁用 `nutstore-sync`，`obsidian-git` 也保持禁用；两个同步插件并存会互相覆盖。
- 完整步骤（服务器 compose、三台配对、文件夹映射表、验证清单、常见坑）见 `docs/note-sync-setup.md`。
- 发布链路不受影响：仍是站长手动 `git commit + push`，同步方案不碰站点代码。

### 5.16 大块数据不再内联：按需拉静态 JSON（2026-10-05）

- **音乐播放列表**：bangumi 的 music 条目（约 30KB）原先内联进每页 HTML，而且是**三份**（悬浮坞的 `MusicPlayer`、侧栏 `Music` 小组件、`MusicManager`）。现在只在 `/music-playlist.json` 输出一次（构建逻辑统一在 `src/utils/music-playlist.ts` 的 `getMusicPlaylist()`，顺手去掉了客户端用不到的 `published` 字段），由 `MusicManager` 在 `init()` 时 fetch 一次（`playlistUrl` 经 `define:vars` 传入）。`MusicPlayer` 不再接收 `externalPlaylist` / `metingApiBase`（那套「外部歌单注入」路径已删：管理器自己就会加载），init 后由 `fm:init` 事件同步 UI；播放行为不变。
- **资料卡「点格子看当月文章」**：`postsByMonth`（今年 364 篇，约 51KB）原先内联在 `data-posts`；现在只在 `/profile-posts.json` 输出（`src/pages/profile-posts.json.ts`），卡片脚本**首次点格子**时才 fetch 并缓存（`ensurePosts()`）。热力图本身照旧服务端渲染（只有 12×4 个数字），页面加载时不发这个请求。
- **Spine 看板娘**：关闭状态下也从 `define:vars` 里排除配置（原先关着也要背 12KB）；`enable: false` 时脚本照样会跑但拿到的只是 `{ enable: false }`。
- 实测：**每一页少 140KB**（首页 557.7→417.5KB、/projects/ 599.4→459.2KB、文章页 981.9→841.8KB）；两个 JSON 分别 27.8KB / 43.4KB（gzip 4.1 / 8.7KB）。
- 排查套路：整页里「内联 `<script>` 中 `JSON.parse` 一大坨字符串」的地方就是可疑点；大 JSON 一律走 `src/pages/*.json.ts` 端点 + 用时 fetch。
- ⚠️ **已知可优化（本次未做）**：`MusicManager` 的 `resolveMetingTracks` 在 init 时会把**所有**带 `metingId` 的曲目逐个请求 meting API（当前歌单 94 首），只解析当前播放的那首会明显更快。

### 5.15 「全部文章」目录只在文章阅读页渲染（2026-10-05）

- **悬浮坞里的「全部文章」抽屉**（`UnifiedDock.astro` 的 `#dock-drawer-posts` → `PostDirectoryList`：365 条树状列表，实测约 257KB HTML）原先**每一页都背**。现在用服务端 `isPostDetailPage`（`/posts/<slug>/`；列表页 `/posts/` 与分页 `/posts/N/` 用负向先行断言排除）包住渲染，非文章页 HTML 里不再有目录（实测 /projects/ 856KB → 599KB；9 个非文章页的 `data-post-slug` 全为 0，365 篇文章页照旧保留）。另外「文章」按钮本身在 ≥769px 是 `display: none`（`#ud-toc-btn, #ud-posts-btn`），这个抽屉主要在手机端用，桌面端看全部文章走右侧栏的 `PostDirectory`。
- ✅ **不需要也不该加客户端补拉**：`#unified-dock` 就在 `#swup-container` 内（DOM 链 `#unified-dock → #swup-container → #main-content-wrapper`），SPA 导航时悬浮坞整块被 Swup 换成新页面的版本、内联脚本一并重跑 —— 首页点进文章页时目录、当前文章高亮、「文章」按钮都是自然就位的。2026-10-05 试过「取一张文章页的 HTML 再注入目录 + 手工补脚本」的补拉写法，是纯死代码（Swup 已处理），别再走那条路。三条路径已在浏览器实测：文章页整页加载 / 首页 / 首页→文章 SPA。
- ℹ️ 组件真身是 **`components/layout/UnifiedDock.astro`**；仓库里另有历史遗留的 `components/controls/FloatingDock.astro` 与 `components/layout/MobilePostToolbar.astro`，**已无人 import**（旧文档与注释里仍可能用 FloatingDock 指代现在的悬浮坞），改悬浮坞别改错文件。

### 5.14 四个页面已下线（2026-10-03）

- **/schedules/ 日历、/bills/ 账单、/apps/ 应用展示、/music/ 音乐页面**的路由文件与导航入口（导航栏 + 移动菜单的「我的」分组）已删除；navBarConfig「记录」分组的默认跳转已从 /music/ 改为 /archive/。
- ⚠️ **不要顺手删这几个集合与内容**：bills(117) / schedules(7) / apps(1) 的 schema 与 md 都还在（页面先下线、数据保留），SiteStats 仍在用 bills 统计。想彻底清掉要站长确认。
- ⚠️ **音乐功能与音乐页面无关**：右下角悬浮坞的音乐按钮/抽屉 + musicConfig + bangumi 的 music 条目是另一条链路，删页面时不要动它们。

### 5.15 笔记（notebooks）功能已整体下线（2026-10-20）

站长要求私人笔记不再公开，`/life/notebooks/` 列表页与全部详情页已删除，现在返回 404。

- **删掉的东西**：`src/pages/life/notebooks/`（2 个路由）、`notebooks` 集合定义与注册、`.pages.yml` 两条集合、导航「笔记本」/ 移动抽屉 / 悬浮坞「笔记」按钮、`LifeStats`/`RecentItems`/`SiteStats` 三处统计、`page-type` 的 `notebooks-list`/`notebook`、`styles/pages/notebooks.css`、`NotebookCommentModal.svelte`、`NotebookComment.svelte`（早已无 import 的死组件）、`utils/notebook-chat.ts`、`types/notebook-chat.ts`
- **内容去向**：`src/content/笔记本/` 的 78 篇 md + 7 个 `_index.json` 已整体移到 `src/content/笔记本归档/`，并写进 `.gitignore`（**仓库是 PUBLIC，之前 md 原文在 GitHub 上所有人可读**）。该目录不在任何集合内，不进 git、不参与构建，但仍在 Obsidian 库根下可继续写
- ⚠️ **不要随手恢复**：恢复要同时补回集合 + 路由 + 导航入口 + `.pages.yml`；只恢复前半套会出现 `getCollection("notebooks")` 报错或死链
- ⚠️ **AstrBot BlogWriter 插件的 `/笔记` 命令已同步摘除**（2026-10-20）：它会把笔记 commit 进这个公开仓库，比页面 404 更危险。以后要发布笔记，先想清楚是不是真的要公开
- ⚠️ **git 历史里仍有这些笔记**：删除工作副本不等于从历史消失，彻底清除需要重写历史（`git filter-repo`），属站长决策

### 5.13 自用系列笔记：不进文章列表与 RSS（2026-10-03）

- 配置在 src/config/notesConfig.ts 的 notesHiddenFromLists（写分类文件夹路径，支持多级；前缀匹配整棵子树）。
  id 与配置值都先归一化、再按路径段匹配（Java笔记本 不会误伤 Java笔记本2）。以后增删就改这个数组一行。
- 生效点**只有三处**（都调 utils/content-utils 的 excludeHiddenNotes，纯过滤函数，不动 getSortedPosts 签名）：
  src/pages/posts/[...page].astro（文章列表页）、src/pages/rss.xml.ts、src/pages/rss.astro。
- **分类图谱 /categories/ 与首页、归档、搜索、统计、sitemap 都不受影响**（注：2026-12-12 起单个分类页已删除，分类入口只剩知识图谱）。
  想连首页/归档一起隐藏，就在对应页面的调用点再包一层 excludeHiddenNotes。
- 与 draft 的分工：draft 是「全站隐藏（dev 可见）」；本机制是「只从列表与 RSS 拿掉，详情页与分类图谱/归档照常看得到」。
- **「已弃用」已于 2026-12-22 从这个数组拆出**，改由 `deprecatedPostFolders` 与统一可见性 helper 处理，见下方 §5.13.1。
- 当前隐藏的仅为自用学习笔记：编程学习/{JavaWeb学习笔记,Python学习笔记,LangChain学习笔记,MySQL学习笔记,JavaWebAI} + Java笔记本 + 学习路线。
- ⚠️ 往这个数组加东西前先想清楚：**归档页永远看得到**（`archive.astro` 没包 excludeHiddenNotes，是刻意保留的回溯入口）。要连归档一起拿掉，得同时改 `archive.astro` 的调用点。

### 5.13.1 文章可见性：已弃用文章与草稿 draft（2026-12-22 统一收口）

- **唯一真相源在 `src/utils/content-utils.ts`**：可见性谓词与按口径取数 helper 都集中在这里，`src/config/notesConfig.ts` 只保留纯函数目录判定 `isDeprecatedPost` / `isDeprecatedPostUrl`（`deprecatedPostFolders = ["已弃用"]`，按路径段前缀匹配；`astro.config.mjs` 的 sitemap 过滤也复用）。**新增页面/组件取 posts 一律走 `getPostsInScope(scope)` / `getSortedPosts(scope)` / `getSortedPostsList(scope)` / `getPostDetailEntries()`，禁止在调用处直接 `getCollection("posts")` 或手写 draft/目录判断。**
- 三个口径：
  - `public`（公共可见）：排除「已弃用」；生产构建排除草稿，dev 保留草稿。用于首页/`/posts/` 列表/分类与标签计数/知识图谱/RSS/相关文章/书影音游/热力图/站点统计等所有非归档、非详情出口。
  - `archive`（归档与详情页可见）：保留「已弃用」；生产构建排除草稿，dev 保留草稿预览。用于 `/archive/` 归档列表（`getSortedPostsList("archive")`）与文章详情页生成（`getPostDetailEntries()`）。
  - `counted`（统计/计数口径）：任何环境都不计入草稿与已弃用文章。用于 SiteStats、CategoryBar 总数、分类/标签计数、HomeTicker、NavbarProfileCard 热力图、`profile-posts.json`、`allPostMeta.json`、`calendar.json`、知识图谱、ArticleTocPanel、HomeDataLayer 统计、书影音游匹配等。归档统计卡（ArchiveStats）另有 `isCountedArchivePost`：含已弃用、但不计草稿（归档列表本身用 archive 口径，dev 草稿可见并带徽章）。
- **已弃用文章（目录 `src/content/文章/已弃用/`）**：全站只剩 `/archive/` 归档页和文章详情页两个入口（从归档点进详情）。归档列表里带「已弃用」徽章；详情页仍构建，但用 pagefind 支持的方式排除出搜索索引（`posts/[...slug].astro` 对已弃用文章不输出 `data-pagefind-body`，`Markdown.astro` 的 `pagefind` prop 传 false；站点其它页面带 body 标记，Pagefind 会忽略无标记页面）+ 搜索组件端 `isDeprecatedPostUrl` 兜底过滤 + 加 `noindex`；sitemap 用 `isDeprecatedPostUrl` 过滤；`og` 不生成。上下篇分两组计算：正常文章只在非已弃用之间相邻，已弃用文章只在已弃用组内相邻（已弃用不会插进正常文章的 prev/next）。
- **草稿（frontmatter `draft: true`）**：生产构建在任何地方都不出现（归档、sitemap、搜索、RSS、统计、api json、相关文章、书影音游、详情页也不生成）。本地 `pnpm dev` 下草稿可见用于预览：`/posts/` 列表、归档、首页牌堆/轮播、侧栏最近更新、文章目录、相关文章、RSS 预览均可见并带「草稿」徽章；**但不参与任何统计/计数**（归档统计、站点统计、分类计数、标签计数、热力图、知识图谱、api json 等）。发布 = 去掉 `draft: true` 或改 `false`。不改 `src/content` 文章内容，只靠代码/配置判定。

### 5.12 相册（已删除，2026-12-12）

站内相册（`/album/`、`/album/<相册>/`）连同代码一起删除了：

- 路由 `src/pages/album/`、组件 `src/components/pages/album/`、样式 `album.css` / `album-detail.css`、`src/utils/gallery-utils.ts`、`src/utils/album-detail-controller.ts`、`src/config/albumConfig.ts` 与 `AlbumConfig` / `AlbumEntryConfig` 类型全部移除
- `siteConfig.pages.album` 开关、导航「动态 → 相册」、移动端菜单、快捷导航里的相册入口、i18n 的 4 个 album 键、`page-type` 的 `album-list` / `album` 类型一并删掉
- `public/gallery/` 图片（约 22MB）也已删除
- 相册现由独立站点 gallery.tsh520.cn 承担，页脚「相册」是外链，导航「其他站点」里有入口
- 要恢复只能从 git 历史里找回来，别再往 `public/gallery/` 放图

### 5.11 影视与游戏页（/movies-games/）左栏筛选（2026-09-30）

页面自包含在 `src/pages/movies-games/index.astro`（数据来自 bangumi 集合里 anime/game/real 三类，78 条），布局 CSS 追加在 `src/styles/features/movies-games.css` 末尾。

- **左栏六块**（sticky，顺序站长指定）：搜索 → 观看日期（月历，按条目的 `published`）→ 排序（日期↑↓ / 评分↑↓）→ 类型（原页面上方那排 tab）→ 观看状态（原那排筛选）→ 标签（条目 `tags` 的并集）。排序/类型/观看状态**默认收起**（details），观看日期与标签默认展开。
- **全部纯前端 + 客户端分页**：全部条目保存在内存数组（`grid.__mgMaster`），网格 DOM 只挂载当前页卡片；筛选/排序/搜索/日历/清空变化时重算总页数并回到第 1 页；无结果显示空态并隐藏分页；分页复用 `.article-list-pagination` 样式与 my-blog 的页码窗口算法（上一页/下一页、最多 5 个页码与省略号、点击页码跳页、翻页滚动回结果区顶部），Swup 换页后由 `init()` 重新收集条目。**响应式网格与动态每页条数（2026-12-22）**：`.mg-grid` 用 `repeat(auto-fill, minmax(min(100%, var(--mg-card-min)), 1fr))`（桌面 `12rem` / ≤1023px `10.5rem`，gap 1rem / 0.75rem）自动决定列数并铺满整行；JS 由容器宽度与 `--mg-card-min` 算列数，每页 = 列数 × 行数（1–2 列 4 行、3–4 列 3 行、≥5 列 2 行），保证当前页为整数行；SSR 首屏默认只显示前 12 条、其余加 `.is-page-hidden`；窗口 resize/浏览器缩放防抖 150ms 重算每页条数，按当前页首条目索引映射到新页并保留筛选/排序状态（`window.__mgResizeHandler` 单例监听）。数据属性是契约：`data-type` / `data-status` / `data-tags` / `data-date` / `data-month` / `data-score` / `data-search`。
- **移动端**（≤1023px）：左栏整块收进右下角统一悬浮坞槽位（`slot="dock-tools"` → `[data-mg-tools]` 六个按钮），按钮与桌面 FloatingDock、评论、回顶部共用同一套 `.ud-btn` UI/动效与 flex 列，不再单独排 fixed 列，也不会有「回顶部」出现时盖住筛选按钮的问题。本页手机档额外藏掉了统一坞的「展开」列（用不到音乐/主题抽屉）。
- ⚠️ **类名撞车（踩过）**：左栏标签块最初也叫 `.mg-tags` / `.mg-tag`，和**卡片封面上的标签胶囊同名**，把卡片胶囊覆盖成透明底 + 深色字，压在封面上等于没字。已把左栏那组规则限定到 `.mg-side` 前缀下。加组件前先搜类名是否被卡片占用（卡片用的是 `.mg-card` / `.mg-cover` / `.mg-img` / `.mg-gradient` / `.mg-status` / `.mg-score` / `.mg-info` / `.mg-title` / `.mg-tags` / `.mg-tag` / `.mg-overlay` / `.mg-comment`）。
- **卡片圆角只改 `.mg-card`**（0.75rem），**不要动全局 `--radius-large`**（它是 0，全站其它卡片靠它保持直角）。
- 本页在 `NO_SIDEBAR_PAGE_TYPES` 里（左右小组件全去掉），整页宽度 4/5 与左栏 sticky 的 `overflow: clip` 都写在 `src/styles/features/no-sidebar-pages.css` 的 movies-games 段。

### 5.10 导航页（/projects/）左栏 + 搜索 + 卡片动效（2026-09-30，参照 kulayu.com）

页面自包含在 `src/pages/projects.astro`（markup + `<style>` + head 槽内联脚本），只有宽度与 sticky 前提两条规则在 `src/styles/features/no-sidebar-pages.css` 的 projects 段。

- **结构**：`.nav-layout` 两栏 = 左栏 13rem 分类列表（`.nav-side`，`position: sticky; top: 5.5rem`，内容含「全部」+ 各分类，带条数）+ 右侧 `.nav-main`（搜索条 + 各分类 `.nav-section` + `.nav-grid` 卡片）。≤1023px 左栏变顶部横向可滑胶囊条。
- **标题行**（对齐参考站）：`[分类图标] 分类名 · 条数 ｜（2.5px 竖条） 子标签… “标语”`。子标签＝该分类里条目 `tags` 的并集（个数多的靠前，其次按名称），点谁按谁筛该分区的卡片，默认「全部」；当前标签背后是那道斜切渐变（`skew` -15° + 主题色 22% 的透明渐变，抄参考站 `.term-slider`）。**一个分类里一条标签都没填时，这排完全不渲染**。右侧标语取 `CATEGORY_META` 的 `tagline`（17 个分类已写全，留空则不显示），引号由 CSS `::before/::after` 加（主题色衬线引号，文案里不写引号），靠 `margin-left: auto` 推到右边 —— **中间那条横线已按要求删除**，别再往标题行加分隔线。
  - ⚠️ **标题与条数必须 `white-space: nowrap` + `flex: 0 0 auto`**（`flex: none`）：窄屏标签多的时候，它们会被那排子标签挤成两行（站长 2026-09-30 报过）。要挤就让子标签横向滚动。
- **标签数据**：条目 frontmatter 的 `tags`（可选字符串数组，schema 与 `.pages.yml` 都已加，后台可直接填）。加标签 → 导航页该分类标题行自动出现子标签，不用改代码。2026-09-30 已给全部 50 条按类型打好标签（每分类 1–6 个）。
- **悬浮看完整信息**：卡片描述只占一行（省略号），悬浮/聚焦时由**一个共用浮层** `.nav-tip`（`#nav-tip`，深色 = `--deep-text`/`--page-bg` 反色）展示**完整描述 + 域名**，带指向卡片中心的小三角。定位是 JS 算的（`bindTip`）：贴住视口左右边界、下方放不下翻到上方、滚动/移开/失焦收起。**别改成 CSS 伪元素**——卡片在网格里的位置不定，纯 CSS 会被视口边缘裁掉。触屏（`@media (hover: none)`）没有悬浮，卡片描述改成两行兜底。
- **分类与卡片的契约**（改结构/改搜索时别弄丢）：左栏按钮 `[data-nav-cat="<分类名|all>"]`、分区容器 `[data-nav-section="<分类名>"]`、标签组 `[data-nav-tabs="<分类名>"]` + 按钮 `[data-nav-tag="<标签|空串=全部>"]`、卡片 `.nav-card` + `data-name` / `data-desc` / `data-host` / `data-tags`、hash 前缀 `#nav-`。
- **筛选是纯前端**（150ms 防抖，搜索匹配名称/描述/域名）：52 条链接本来就整页渲染，不发请求；搜索与标签是**与**关系，整段一个都不剩就隐藏该段，无命中给空态 + 清空按钮；有查询时**自动切到「全部」**（搜的是整站收藏而不是当前分类）。`CATEGORY_META` 同时决定了左栏与分区的先后 —— **新增分类必须登记**，漏登记的会带默认图标掉到末尾（`AI` / `开发者工具` / `开发者服务平台` 就漏过一次）。当前顺序（2026-12-25 起）：「我的网站」`order: -10` →「常用网站」`order: -9` 排最前，其后按原 order 值排列（社区网站 -1 → 学校 0.5 → 在用网站 1.5 → …）。
- **图标跳动效**：`.nav-card:hover .nav-card__icon` 播一次 1.2s 的 `nav-icon-jumps`（下压 → 起跳带 5° 旋转 → 落地 → 回弹，关键帧原样抄自参考站 `.jumps`）。动画挂在**图标外层容器**上，`<img>` 图标与字体图标才都能跳；`prefers-reduced-motion` 下关掉。
- ⚠️ **sticky 前提（本项目第三次踩）**：`#main-content-wrapper` 和页面外层卡片都是 `overflow: hidden`，会变成「滚动容器」而自身不滚 → 左栏 sticky 完全失效。本页把 `#main-content-wrapper` 换成 `overflow: clip`（写在 `no-sidebar-pages.css` 的 projects 段），页面外层卡片用 Tailwind 的 `overflow-clip`。
- 本页图标一律 `is:inline`（见 §5.9 那条 sprite 丢符号）。
- **整页宽度**：站长要求「占 4/5」→ `no-sidebar-pages.css` 里逐页一条：≥768px `max-width: 100%`、≥1280px `max-width: 80vw`（用 vw 不用 %，% 会按上一级容器算、实际只有 70%）。
- ⚠️ **dev 改动不生效先怀疑 Vite 样式缓存**：改完 `projects.astro` 后如果页面样式还是旧的（markup 新、CSS 旧），直接请求 `/src/pages/projects.astro?astro&type=style&index=0&lang.css` 看内容，必要时重写一遍文件（更新 mtime）让它重新编译。

---

## 6. 配置系统

27 个配置文件，通过 `src/config/index.ts` barrel export（29 个具名导出）。

### 核心配置

| 配置文件 | 导出名 | 用途 |
|----------|--------|------|
| `siteConfig.ts` | `siteConfig` | 标题、URL、语言、主题色、页面开关、分析、图片优化 |
| `profileConfig.ts` | `profileConfig` | 个人信息：头像、昵称、职业、简介 |
| `navBarConfig.ts` | `navBarConfig`, `navBarSearchConfig`, `navCategoryConfig` | 导航栏链接（根据页面开关动态生成）；`navCategoryConfig` 控制「分类」下拉的计数与排除项 |
| `sidebarConfig.ts` | `sidebarLayoutConfig` | 侧栏布局：左/右/双侧栏、组件列表 |
| `commentConfig.ts` | `commentConfig` | 评论系统选择（Waline/Twikoo/Giscus/Disqus/Artalk） |
| `musicConfig.ts` | `musicPlayerConfig` | 音乐播放器：Meting API 或本地播放列表 |
| `backgroundWallpaper.ts` | `backgroundWallpaper` | 背景图配置（当前 mode: "none"，不渲染 banner） |
| `homePortfolioShutterConfig.ts` | `homePortfolioShutterConfig` | 首页作品集百叶窗配置 |
| `homeConfig.ts` | `homeConfig` | 桌面首页配置：`hero.photo.main/overlay` 可选 `video`（image 作封面/海报），灵动岛名片横幅复用主图视频；贴纸 `hero.sticker.image` 支持动态 WebP |

### 其他配置

`adConfig`, `announcementConfig`, `circleConfig`, `coverImageConfig`, `expressiveCodeConfig`, `fontConfig`, `footerConfig`(手绘 Doodle Crew 页脚：巨型字/角色/链接/备案), `friendsConfig`, `guestbookConfig`, `licenseConfig`, `momentConfig`(动态评论配置), `pioConfig`(Live2D/Spine), `relationshipConfig`, `sakuraConfig`, `skillsConfig`, `sponsorConfig`, `ttsConfig`(文章朗读)

> **代码块语言别名（在 `astro.config.mjs`，不在 src/config）**：Shiki 没有 `mysql` 语法（只有 `sql`），所以 `expressiveCode({ shiki: { langAlias: { mysql: "sql" } } })` 把 ` ```mysql ` 映射到 SQL 高亮。没有这条映射时，构建会刷 `astro-expressive-code` 的 "language could not be found" 警告并把代码块降级成纯文本。新增其它别名（如 `vue3` → `vue`）同样加在这里。

### 外部配置（直接导入，不经 barrel）

仅剩 `externalBangumiConfig`（供 bangumi / movies-games 页面使用）。其余 `externalFriendsConfig` 等 4 个已随 fc8599f 删除。

---

## 7. i18n 界面文案

> **2026-10-20 起只有一种语言（简体中文）**。主题原本带 en / zh_CN / zh_TW / ja / ru 五份，
> 但本站 `SITE_LANG` 写死 zh_CN、也没有语言切换入口，另外 4 份从来没显示过，却整份打进客户端包
> （`dist/_astro/translation.*.js` 从 104KB 降到约 20KB）。四份已被删除，需要时从 git 历史取回。
> `siteConfig.lang` 的类型也收窄成 `"zh_CN"`（填别的值 `astro check` 会报错）。

### 结构

```
src/i18n/
├── i18nKey.ts       # 369 个翻译键枚举
├── translation.ts   # 唯一的文案入口：i18n(key) 直接查 zh_CN 表
└── languages/
    └── zh_CN.ts     # 全部中文文案
```

### 使用

```typescript
import I18nKey from "@/i18n/i18nKey";
import { i18n } from "@/i18n/translation";
// 使用
{i18n(I18nKey.someKey)}
```

### 硬性规则

- 新增文案：**在 `i18nKey.ts` 加枚举 + 在 `zh_CN.ts` 加一条**，两处都要有（`Translation` 类型会强制）。
  取不到翻译时 `i18n()` 退回键名本身，方便定位漏翻。
- **语言不止影响按钮文字**：`siteConfig.lang` 还决定日期/月份格式（`date-utils.ts` 的 locale 映射）、
  `<html lang>`、结构化数据 `inLanguage`、日历组件。改语言要连着看这几处。
- 别再往 `languages/` 里加别的语言文件 —— 除非同时重建 `translation.ts` 的 `map` 与回退链。

---

## 8. 事件监听器规范（关键）

### 8.1 必须清理的场景

| 场景 | 清理方式 |
|------|---------|
| Svelte `onMount` 中的 `addEventListener` | 返回清理函数 |
| Swup 容器内组件的事件 | `AbortController`，导航时 abort |
| `setInterval` | cleanup 中 `clearInterval` |
| `requestAnimationFrame` 循环 | cleanup 中 `cancelAnimationFrame` |
| `MutationObserver` / `ResizeObserver` | cleanup 中 `disconnect()` |

### 8.2 AbortController 模式

```typescript
let abortCtrl: AbortController | null = null;

function bindEvents() {
    if (abortCtrl) abortCtrl.abort();
    abortCtrl = new AbortController();
    const signal = abortCtrl.signal;
    document.addEventListener("click", handler, { signal });
    window.addEventListener("resize", handler, { signal });
}

document.addEventListener("swup:content:replaced", bindEvents);
```

### 8.3 禁止的模式

```javascript
// ❌ 匿名函数监听器（无法移除）
window.addEventListener("scroll", () => { ... });

// ❌ inline script 中注册监听器但不清理
<script is:inline>
window.addEventListener("resize", handleResize); // 永远不移除
</script>

// ❌ Swup 钩子重复注册无 guard
window.swup.hooks.on("content:replace", myHandler); // 每次导航都注册新的
```

---

## 9. 单例与 Guard 变量

### 9.1 全局单例模式

跨 Swup 导航持久化的功能必须使用 `window.__xxx` guard：

```javascript
<script is:inline data-swup-ignore-script>
(function() {
    if (window.__fireflyMusic) return;  // 单例 guard
    // ... 初始化 ...
    window.__fireflyMusic = { /* API */ };
})();
</script>
```

### 9.2 已注册的 Guard 变量

| Guard | 功能 | 文件 |
|-------|------|------|
| `window.__fireflyMusic` | 音乐管理器单例 | MusicManager.astro |
| `window.__fireflyPageLoader` | 页面加载器单例 | page-loader-controller.js |
| `window.__fireflySearchModalController` | 搜索模态框控制器 | search-modal-controller.ts |
| `window.__backToTopInited` | 返回顶部按钮 guard | BackToTop.astro |
| `window.__typewriterHooksBound` | 打字机 Swup 钩子 guard | TypewriterText.astro |
| `window.__fireflySakuraInited` | 樱花特效 guard | SakuraEffect.astro |

### 9.3 禁止的模式

```javascript
// ❌ 每次 Swup 导航都创建新实例
document.addEventListener("DOMContentLoaded", () => {
    new BackToTopManager();  // scroll 监听器累积
});

// ✅ guard 防重复
if (!window.__backToTopInited) {
    window.__backToTopInited = true;
    window.addEventListener("scroll", updateVisibility, { passive: true });
}
```

---

## 10. 控制器模块（Layout.astro 分解产物）

Layout.astro 已从 1492 行分解为 591 行 + 8 个独立控制器模块。**修改页面过渡、滚动、布局逻辑时，必须改对应的控制器，禁止回退到 Layout.astro 内联脚本。**

| 模块 | 文件 | 职责 |
|------|------|------|
| Swup 生命周期 | `swup-lifecycle-controller.ts` | 5 个钩子：link:click, content:replace, visit:start, page:view, visit:end |
| 滚动处理 | `scroll-handler.ts` | back-to-top, TOC 可见性, navbar 自动隐藏 |
| 网格布局 | `grid-layout-utils.ts` | `updateMainGridCols()`, `isCurrentPagePost()` |
| 侧边栏 | `sidebar-utils.ts` | `updateSidebarComponentsVisibility()` |
| Banner | `banner-utils.ts` | `calculateBannerHeightExtend()`, `showBanner()` |
| 面板关闭 | `panel-utils.ts` | `setClickOutsideToClose()`, `initPanelCloseHandlers()` |
| 滚动条 | `scrollbar-utils.ts` | `initCustomScrollbar()` — KaTeX 滚动容器 |
| 标签页标题 | `tab-title-controller.ts` | `initTabTitleInteraction()` — visibilitychange |

**初始化顺序**（Layout.astro DOMContentLoaded 中）：
```
initSwupLifecycle → initScrollHandler → initPanelCloseHandlers → initTabTitleInteraction → initPageLoader
```

---

## 11. Swup 生命周期管理（核心）

### 11.1 钩子职责

| 钩子 | 允许做 | 禁止做 |
|------|--------|--------|
| `link:click` | 添加过渡保护类、隐藏 navbar | 切换布局类、修改网格 |
| `visit:start` | 进度条、移动端 banner 动画、特殊页面重载 | 切换 `lg:is-home` |
| `content:replace` | 切换布局类、更新网格、同步侧栏、重初始化组件、派发事件 | 滚动、启动动画 |
| `page:view` | 滚动到顶部、同步主题、触发评论初始化 | 重复 content:replace |
| `visit:end` | 完成进度条、移除过渡保护 | 修改布局 |

### 11.2 硬性规则

```javascript
// ❌ 禁止：setTimeout 延迟派发
setTimeout(() => window.dispatchEvent(new CustomEvent("swup:content:replaced")), 200);
// ✅ 同步派发（content:replace 时 DOM 已完成替换）
window.dispatchEvent(new CustomEvent("swup:content:replaced"));

// ❌ 禁止：smooth scroll
window.scrollTo({ top: 0, behavior: "smooth" });
// ✅ auto 避免过渡抖动
window.scrollTo({ top: 0, behavior: "auto" });

// ❌ 禁止：location.href 强制重载
window.location.href = visit.to.url;
// ✅ Swup 原生重载
visit.abort();
window.swup.loadPage(visit.to.url, { animate: false });

// ❌ 禁止：裸 new URL() 无保护
const toPath = new URL(visit.to.url, window.location.origin).pathname;
// ✅ try-catch 保护
let toPath;
try { toPath = new URL(visit.to.url, window.location.origin).pathname; }
catch { toPath = visit.to.url || ""; }
```

### 11.3 content:replace 错误边界

```javascript
window.swup.hooks.on("content:replace", () => {
    try { syncHomeLayout(); } catch (e) { console.error("[swup]", e); }
    try { updateMainGridCols(); } catch (e) { console.error("[swup]", e); }
    try { updateSidebarComponentsVisibility(); } catch (e) { console.error("[swup]", e); }
    try { initCustomScrollbar(); } catch (e) { console.error("[swup]", e); }
    window.dispatchEvent(new CustomEvent("swup:content:replaced"));
});
```

### 11.4 新增 Swup 功能的方式

**禁止**在 `swup-lifecycle-controller.ts` 中添加代码。使用事件自注册：

```typescript
// src/utils/my-feature.ts
export function initMyFeature() {
    // ⚠️ 必须用 window，不能用 document（见下方说明）
    window.addEventListener("swup:content:replaced", () => {
        // Swup 导航后重新初始化
    });
}
// Layout.astro DOMContentLoaded 中调用一次即可
```

- ⚠️ **必须监听 `window`**（2026-10-20 归档页踩到）：事件由 `swup-lifecycle-controller.ts` 里的 `window.dispatchEvent(new CustomEvent("swup:content:replaced"))` 派发，**派发目标是 window**，事件传播路径里不包含 `document` —— 写成 `document.addEventListener` 会**永远收不到**（不报错、无告警）。
  症状是「首次进入正常、切到别的页再回来就坏了」：只有首屏 SSR 或完整刷新才会初始化。归档页的表现是面包屑/筛选胶囊/全部收起整块消失。
- 现存若干组件（`bangumi/FilterControls`、`TabNav`、`PostDirectoryList` 等）里仍写着 `document.addEventListener("swup:content:replaced")`，如果发现这些页面「换页回来功能失效」，先怀疑这一处，改成 `window` 即可。

### 11.5 切页性能：进度条与样式预取（2026-09-29）

- **进度条**（`src/utils/progress-bar.ts`）：**必须用 WAAPI**（`element.animate()` + `transform: scaleX` / `opacity`），不要改回「切类名 + `@keyframes` + 用 `width` 做动画」。后者每次重启动画都得 `void el.offsetWidth` **强制同步重排**，而那正是切页最忙的时刻，长文章上会同步重算整棵布局树（站长反馈的切页卡顿就是这个）。收尾也只用一条带 offset 的关键帧，别再引入两层 `setTimeout` 摘类名。`swup.css` 里的 `#progress-bar` 只保留基础样式。
- **CSS 预取**（`src/utils/swup-css-prefetch.ts`）：按页拆包后 SwupHeadPlugin 会等新样式表下载完才播入场动画，本模块监听 `page:preload`、把目标页 HTML 里的样式表以 `media="print"` 插进当前文档提前进缓存。⚠️ 两个坑：① `window.swup` 先创建、插件随后才挂上去，**不能用同步判断 `swup.preload`**（会静默跳过整个安装），要等 `swup:enable` / `swup:any` + 几帧轮询兜底；② v3 版 preload 插件的参数是 `args.html`（旧版是 `args.page.html`），两种都要兼容。
- ⚠️ **dev 下看不到预取效果是正常的**：CSS 按页拆包是构建期行为，dev 下只有字体外链（会被同源过滤跳过）。要验证得 `pnpm build` + `astro preview`。

---

## 12. PageLoader 集成规范

### 12.1 行为（2026-12-09 恢复、2026-12-22 修订；`siteConfig.pageLoader.enabled = true`）

- **只在桌面端（≥769px）首页首次直出时播放**：`PageLoader.astro` 仅首页渲染 `hidden={false}`；`page-loader-controller.js#isLoaderSupported` 在窄屏直接 `hideLoaderImmediately()` 并返回 null（断点与 `page-loader.css` 的 `@media (max-width: 768px)` 一致）；非首页同样立即隐藏。**Swup 站内切页不会重播**：`show()` 只在 `initPageLoader` 首屏入口调一次（`window.__fireflyPageLoader` guard），`onNavigation` 里的 `hideWhenReady()` 只是兜底。
- **就绪与隐藏流程**：`initPageLoader` 调 `controller.show()` 启动 `trackPageReadiness`（只统计 `#swup-container`、`#left-sidebar-dynamic`、`#right-sidebar-dynamic` 内尚未完成的非 lazy 图片 + `document.fonts.ready`；上限 `DEFAULT_MAX_WAIT = 3000ms`），紧接着（rAF 后）调 `controller.hideWhenReady()` 等就绪 Promise —— **不再等 `window.load`**（慢网下 `window.load` 会被远程图片/字体拖到几十秒，只等它会令加载页停在 100% 干等）。就绪后进入退场：`painter.whenSettled()`（≤700ms，等视觉进度追上目标）→ `PROGRESS_HOLD` 120ms → 退场动画（`EXIT_FLIGHT_DELAY 160 + EXIT_FLIGHT_DURATION 620 = EXIT_TOTAL 780ms`，环/气泡/背景并行淡出）→ `finishHide()` 置 `hidden` 并派发 `firefly:page-loader-hidden`。
- **进度口径**：图片 78% + 字体 16%（合计 94%），真就绪时 target 置 1 显示 100%；3 秒超时分支只推进到 `PROGRESS_TIMEOUT_CAP = 0.99`（**不画到 100%**）后照常退场。绘制器视觉值最多领先真实进度 3.5%、非 1 目标封顶 99%，速度上限 240%/s。
- **兜底与降级**：`prefers-reduced-motion: reduce` 直接 `finishHide`（不播退场）；`waitForPageLoaderHidden()` 自带 10 秒兜底；显隐完全依赖脚本（无 JS 时不会自动消失）。
- 旧说明里「加载动画已关闭 / 恢复方法」已过时：2026-08 删掉的旧 `bindSwup` 等未恢复，当前就是上面这套首屏一次性实现（`src/utils/page-loader-controller.js`）。

### 12.2 关键：LOADER_HIDDEN_EVENT 必须派发

`HomeDataLayer.astro`（桌面首页数据层）与 `HomeHeroLegacy.astro`（移动端旧首屏）都在 `await waitForPageLoaderHidden()` 之后才启动各自的动画/交互。如果隐藏时不派发事件，这些初始化永远不运行。

```javascript
// finishHide（窄屏/非首页立即隐藏与正常退场最终都走这里）必须派发
loader.hidden = true;
loader.classList.remove("page-loader--visible", "page-loader--exiting");
loader.classList.add("page-loader--hidden");
documentRef.documentElement.classList.remove("is-page-loading");
documentRef.body?.removeAttribute("aria-busy");
dispatchDomEvent(documentRef, LOADER_HIDDEN_EVENT, { timestamp: Date.now() });
```

### 12.3 禁止

- 在 Layout.astro 中重复注册 PageLoader 的 Swup 钩子
- 在 PageLoader 外部调用 `controller.show()`（由 PageLoader 自己管理生命周期）
- 把首屏隐藏重新挂回只在 `window.load` 之后触发（慢网会被拖住）
- 超时/兜底路径把进度直接补到 100%（应停在 99% 退场）

---

## 13. 内存泄漏检查清单

每次修改以下组件时必须检查：

| 组件 | 检查项 |
|------|--------|
| SpineModel | `setInterval` 是否在 cleanup 中 `clearInterval`？ |
| Live2DWidget | `resize` 监听器是否先移除再注册？ |
| SakuraEffect | `requestAnimationFrame` 是否在 Swup 导航时停止？ |
| BackToTop | scroll 监听器是否有 `__backToTopInited` guard？ |
| TypewriterText | Swup 钩子是否有 `__typewriterHooksBound` guard？ |
| FancyboxManager | MutationObserver 是否有 5s 超时兜底？动态导入是否有 try-catch？ |
| MusicManager | audio 元素是否用 `data-swup-ignore-script` 防重复？ |

---

## 14. 添加功能的操作清单

### 14.1 添加新页面

1. 创建 `src/pages/myPage.astro`，继承 `MainGridLayout`
2. 可选：`src/styles/pages/myPage.css` + **在该页面前言里 import**（不要加到 `main.css`，见 §4.3）
3. 可选：`src/config/navBarConfig.ts` 添加导航链接
4. 可选：`src/i18n/i18nKey.ts` 加枚举 + `languages/zh_CN.ts` 加文案（只有中文一份）

### 14.2 添加新侧栏组件

1. 创建 `src/components/widget/MyWidget.astro`（卡片外壳加 `widget-card` 类或使用 `WidgetLayout`；数据请求用 `src/utils/widget-cache.ts`，组件专属 CSS 在组件内 `import`）
2. `src/components/widget/registry.ts` 的 `widgetComponentMap` 登记（`WidgetComponentType` 自动推导，`SideBar.astro` 只引注册表）
3. `src/config/sidebarConfig.ts` 添加配置

### 14.3 添加新内容集合

1. `src/content.config.ts` 添加 `defineCollection`
2. 创建 `src/content/myCollection/` 目录
3. 在 `export const collections` 中注册

### 14.4 删除功能

1. `grep -rn "ComponentName" src/` 确认无引用
2. 删除组件文件
3. 移除样式导入（全局的从 `main.css`，页面/组件专属的从引用它的组件前言）
4. 从 `config/index.ts` 移除配置导出
5. 从 `i18nKey.ts` 与 `languages/zh_CN.ts` 移除 i18n 键
6. 从 `types/config.ts` 移除类型
7. 验证：`pnpm dev` 看页面；删功能属大改动，**推送前**跑 `pnpm build` + `pnpm check`（见第 18 节）

### 14.5 万能原则：先参考，后编写（禁止盲猜）

新增/修改任何功能前，**先做参考调研，再动手写代码**：

1. **优先参考本仓库已有的相似功能**（最贴近项目现状，少走弯路）：
   - 评论/留言 → `src/components/features/GuestbookChat.svelte`（就是本仓库读写 Waline 评论数据的最佳范本，别自创调用方式）
   - 组件交互 → 看 `src/components/*` 里已正常工作的 Svelte 组件怎么组织
2. 仓库没有时，**参考官方文档 / 官方示例 / 网上成熟开源项目**，照其写法落地，不要凭印象自由发挥
3. 如果实现过程中反复卡壳排查不出，**回到参考源逐行对照**，找出差异——不要靠猜验证
4. 改完在 `pnpm dev` 下浏览器实测功能；涉及类型/配置/集合等结构性改动时跑 `pnpm check`，**推送前**再跑 `pnpm build`（见第 18 节验证分级）

---

## 15. 反模式清单（禁止）

| 反模式 | 后果 |
|--------|------|
| 将 `enableBanner` 设为 `true` | 非首页出现 35vh 空白 |
| 将 `isBannerMode` 设为 `true` | 渲染 wallpaper-wrapper，破坏无 banner 布局 |
| 移除 PageLoader 的 `LOADER_HIDDEN_EVENT` 派发 / 把加载页隐藏挂回只在 `window.load` 后触发 | 首页数据层与移动端首屏等不到启动；慢网下加载页被 `window.load` 拖住，停在 100% 很久 |
| `content:replace` 中 `setTimeout` 延迟派发事件 | Svelte 组件重初始化时序不确定 |
| `page:view` 中 `behavior: "smooth"` | 过渡动画期间页面抖动 |
| Swup 容器内用 `client:load` | 每次导航重新挂载 |
| 新建 Stylus 文件 | 已迁移完毕，统一用 CSS |
| 新增 `!important` | 现有 465 处是历史遗留 |
| 组件外新建 CSS 文件 | 全局样式经 `main.css` 导入；页面/组件专属样式由该组件前言 import（§4.3） |
| `main.css` 中 `@import` 位置错误 | 会破坏样式优先级 |
| 删除 `tokens/colors.css` | 主题系统失效 |
| 修改 `backgroundWallpaper.ts` 的 `mode` | 已移除壁纸切换功能 |
| 删除 `swup-lifecycle-controller.ts` | 所有页面过渡逻辑丢失 |
| 使用 Python 脚本操作/修改文件 | 曾因字符串替换逻辑破坏文件内容，一律用 Node 脚本处理 |
| 在 `.md` 文章里写 MDX 指令组件（`::alert` 等），或在 `.mdx` 里漏掉顶部 `import` | `remark-mdx-directive-components` 只处理 `.mdx`；组件不在作用域时 MDX 编译报错/不渲染，正文需改用 `.mdx` 并 import 对应组件 |
| 给正文表格写 `display: block` / `white-space: nowrap` 做横向滚动（`content.css` 旧写法） | 压掉 `markdown.css` 的 `display: table` 列宽与圆角外框，表格变成窄块；宽表格由 `scrollbar-utils.ts` 包 `.horizontal-scroll-container`（见 §5.23 / §5.24） |
| 给 `mdx()` 单独传 `processor: unified(...)`（不复用 `markdown.processor`） | astro-expressive-code 只注入 `markdown.processor`，MDX 文章代码块会绕过 expressive-code，没有行号/语言徽章/高亮/复制按钮；应写 `mdx()` 让 MDX 继承 `markdown.processor`（MDX 专属 remark 插件加进 markdown.processor 即可），见 §5.23 |
| 页面交互内联脚本放在 Swup 容器（MainGridLayout slot）外 | 从其它页面 SPA 导航进入时脚本不会执行，事件委托/初始化失效（2026-08 笔记本评论按钮教训：脚本必须在容器内，配合 `window.__xxx` guard 防重复注册） | 见 §11.4 |
| dev 下 Astro island hydrate 报 `504 (Outdated Optimize Dep)` | 组件 onMount 永不执行，UI 卡初始状态（如评论"加载中…"、按钮无反应），SSR 输出却正常，极具迷惑性 | 删除 `node_modules/.vite` 后重启 `pnpm dev` |
| 不做参考调研就盲猜写代码 / 排查问题 | 反复试错浪费大量时间（2026-08 评论功能教训） | 见 §14.5「先参考，后编写」 |
| 验收通过后仍过度验证（`pnpm check`/`pnpm build` 通过且浏览器实测关键路径正常后，还继续用多种方式重复验证同一数据链路，如抓网络日志逐请求对比第三方 API） | 大量时间产出零新增价值（2026-08 笔记本评论回复验证教训：UI 已正确显示回复关系即证明 Waline 数据正确，无需再深挖服务端返回结构） | 验收标准达成即停；仅当出现新的错误证据（新报错、行为异常）时才继续排查 |
| 改友链页 `friend-card` 卡片结构/友链 Card 组件，未同步 `scripts/朋友圈/css_rules.yaml` 的 firefly 选择器 | 朋友圈（/circle/）数据停更或为空（2026-08 曾停更 6 天） | 见 §3.4「朋友圈数据链路（强制提醒义务）」 |
| 把 `fcircle_core` 二进制 / 运行日志提交进仓库，或把 `data.db` 放到 `public/` | 二进制几十 MB 进 git 历史；`data.db` 暴露到站点根路径 | 二进制与日志一律落 `$RUNNER_TEMP`；只提交 `public/circle-data.json` 与 `scripts/朋友圈/data.db`（见 `friend-circle.yml`） |
| CI 中 Biome 用 `version: latest` 或版本与 package.json 不一致 | 规则漂移导致"本地绿 CI 红"（2026-08 实测：2.3 vs 2.5 的 useAltText 升级为 error） | setup-biome action 不指定 version，自动读取 package.json 版本 |
| 手写 `frontmatter.category` 或用 Obsidian 插件再写 category | 2026-08-20 后分类已改为文件夹即分类（`category-tree.ts`），frontmatter 再写会被忽略且 `.pages.yml` 未声明字段保存时丢弃 | 分类只靠 `src/content/文章/父/子/xxx.md` 建文件夹，勿写 frontmatter |
| 修改博客各功能 frontmatter 字段（`src/content.config.ts` 的 zod schema / `.pages.yml` / 页面 `normalizeImages`/`getGridCols` 等展示逻辑）未同步 AstrBot 插件 `plug-in/AstrBot/AstrBot BlogWriter` 的 `build_*_md` 生成逻辑 | 插件写入的旧格式导致页面 `images` 为空、归档卡片/灯箱不显示或 zod 校验失败（如 2026-09-27 笔记从正文 `![](url)` 改为 `images` 数组，前端已用 `images` 宫格展示） | 凡改动 moments/bangumi/笔记本/album/daohang 等集合的字段名、类型或渲染约定，必须立即检查并同步更新插件的 `blog_writer_core.py:build_*_md` 与 `tests/test_core.py`，并提醒站长同步发布插件新版本 |
| 把 API Key / Token / 密码硬编码进任何被 git 跟踪的文件（scripts/、注释、markdown 都算），或轻信注释里"会被 .gitignore 保护"的声明而不实测 | 公开仓库全历史可读，GitGuardian 告警、密钥被扫描器批量收割滥用（2026-08-30 GitGuardian 事故：DashScope Key 硬编码在 `scripts/生成摘要/index.ts` 长期公开，声明受 .gitignore 保护但实际从未生效） | 密钥一律放 `.env`（已 gitignore）+ `process.env.XXX` 读取，脚本调用带 `--env-file=.env`，`.env.example` 只留空模板；新增任何疑似含密钥的文件，提交前必须实测 `git check-ignore <path>` 与 `git ls-files <path>` 确认未被跟踪；一旦泄露：**先去对应控制台吊销重发（唯一根治）**，再从代码清除，git 历史清理通常不必要且代价大 |
| 用文件 mtime 做集合排序/展示的兜底依据 | CI（EdgeOne/GitHub Actions）每次全新 clone，所有文件 mtime 都等于构建时刻、比任何业务日期都新——缺字段的旧条目会永远霸占"最新"区块（2026-09 友链页"新朋友"事故） | 排序只认 frontmatter 业务字段（如 friends 的 `added`）；字段缺失时构建期 `console.warn` 并让条目落到最后 |
| 在新页面/组件里直接 `getCollection("posts")` 或手写 `draft` / 目录判断 | 漏掉「已弃用只在归档与详情页可见」或草稿在生产/dev 的可见性与统计口径，已弃用/草稿出现在不该出现的出口（2026-12-22 统一收口） | 一律走 `src/utils/content-utils.ts` 的 `getPostsInScope(scope)` / `getSortedPosts(scope)` / `getSortedPostsList(scope)` / `getPostDetailEntries()`，详见 §5.13.1 |
| 更新旧文章时改 `published`（或忘了加/改 `updated`） | 旧文重新排序、RSS 重新推送、归档/统计/热力图日期偏移，读者看到发布日期被改 | 更新旧文只加/改 `updated`，绝不动 `published`，详见 §5.24.5 |
| 用 `import.meta.glob("../../**")` 扫封面/头像 | 会把 `src/content` 下任意文件（如私有 `.py` 脚本）当模块解析，生产构建报 `PARSE_ERROR`（2026-11-21 公众号脚本踩到） | glob 必须限定图片扩展名 `**/*.{png,jpg,jpeg,webp,avif,gif,svg}` |
| 拿 Astro content 集合的 `item.id` 拼磁盘路径 / 匹配 public 静态文件 | id 是 github-slugger 规则（小写 + 移除标点、空格转连字符），与磁盘文件名不一致（`39-胡超，作品集.md` → id `39-胡超作品集`、`33-RAGNote.md` → `33-ragnote`），Linux CI 大小写敏感必失配 | 文件名 ↔ id 换算必须走同一 slug 规则（github-slugger，Astro glob loader 内部即用它）；不要直接拿磁盘文件名拼 public 路径（友链截图脚本与 `public/assets/friends-shots/` 已于 2026-12-25 移除，不再有按 id 命名的截图） |
| dev server 开着同时跑 `pnpm build` | 两者抢 `node_modules/.astro/data-store.json` 锁，报 `EPERM ... data-store.json.tmp -> data-store.json`，易被误判为代码错误 | 不要在正在给站长预览的 dev 上直接 build：放独立 worktree/临时目录或等推送前统一做；确需停/重启 dev 先说明，见 §18.1 |
| 从 `umamiAnalytics.scriptUrl` 推导 Umami API base（`new URL(scriptUrl).origin` / `scriptUrl.replace(/\/script\.js$/)`）或把 `/umami.js` 当 Umami 实例地址 | 追踪脚本已自托管在站内 `/umami.js`，推导结果变成博客自己的 origin，分享统计接口与文章浏览量全部 404 | API base 一律取 `siteConfig.analytics.umamiAnalytics.hostUrl`（= `PUBLIC_UMAMI_BASE`），见 §3.10 |
| 项目直接依赖 `sharp` 版本与 Astro 7.5.3 自带的 optionalDependency 不一致（曾为 `^0.34.5` vs Astro 的 `0.35.6`） | pnpm 下两个 sharp 版本各自带 `@img/sharp-win32-x64` 原生包，Windows 上同进程先加载 0.34.5 后再加载 0.35.6 会 `ERR_DLOPEN_FAILED`（DLL 冲突），`pnpm build` 报 `MissingSharp` 失败（Linux CI 不受影响） | `package.json` 的 `sharp` 与 Astro 对齐为 `^0.35.6`（2026-12-25 修复，lockfile 中只保留 sharp 0.35.6）；升级 Astro 时顺手核对两边的 sharp 版本 |

---

## 16. 技术栈版本

| 依赖 | 版本 | 说明 |
|------|------|------|
| Astro | 7.5.3 | **已升级 7.x**（2026-12-22 升级到 7.5.3；勿按 6.x 文档操作）|
| @astrojs/mdx | 8.2.1 | 配套升级；`@astrojs/markdown-remark` 7.4.0 / `@astrojs/markdown-satteri` 0.5.1 |
| @astrojs/svelte / sitemap / rss / check / ts-plugin | 9.1.7 / 3.7.8 / 4.0.20 / 0.9.12 / 1.11.1 | 2026-12-22 随 Astro 7.5.3 同步升级 |
| Svelte | 5.x | runes API（`$props`, `$state`, `$derived`, `$effect`） |
| Tailwind CSS | 4.x | CSS-first 配置，无 `tailwind.config.js` |
| Swup | @swup/astro | 不迁移到 View Transitions |
| Biome | 2.5.7 | 唯一 linter/formatter，版本需与 package.json 一致（见第 15 节） |
| pnpm | 9.14.x | 唯一包管理器 |
| Node.js | >= 24（`.nvmrc` 固定 24.11.0） | 运行时要求；Astro 7.5.3 要求 >=22.23.4，EdgeOne 预装 22.21.1 不够 |
| edge-tts | Python ≥3.12（服务端 Docker） | 博客朗读服务（scripts/TTS服务/），非 Node 依赖 |

> ⚠️ `stylus` 依赖已于 2026-08 移除（实测 Astro 7 构建不依赖它）——**勿新建 Stylus 文件**，统一用纯 CSS。

---

## 17. 已知架构债务（不阻塞开发）

| 问题 | 影响 | 建议 |
|------|------|------|
| ~~build.yml / deploy.yml 监听 master~~ | 已处理（2026-08）：deploy.yml 删除（不用 GitHub Pages），build.yml 改 `main` + action 升级 Node 24，首次运行发现的 6 个 astro check 类型错误已修复（ba9e712） | CI 应全绿；未来改类型时注意 TS 闭包内不保留 const 窄化（用 `?.` 判空） |
| `swup-lifecycle-controller.ts` ~540 行 | 添加 Swup 功能需改此文件 | 需要时顺手拆分 |
| Waline 代码散布 3 处 | 改配置需改 3 个文件 | 需要时合并 |
| Layout.astro 内联脚本含 moments 评论 | 布局包含功能逻辑 | 需要时提取 |
| `page-loader-controller.js` 是纯 JS | 类型不一致 | 需要时转 TS |
| 465 个 `!important` | 与 Tailwind 冲突的必要覆盖 | 逐步清理 |
| 52 个 `window.*` 全局变量 | 模块间隐式耦合 | 长期目标 |
| HomeHero GSAP 入口动画已跳过 | 首页元素直接显示，无逐个动画 | 恢复需重写 `initHeroOpening()` |
| `stylus` 依赖 | 已移除（2026-08） | — |
| 空目录残留（album/daily/admin 等） | 已清理（2026-08） | — |
| `public/admin/`、`cloud-functions/`（Decap 遗留） | 均已删除（2026-08，oauth 端点无消费者） | — |
| AGENTS.md | 已改为指向 CLAUDE.md 的入口（勿复制内容，避免双重维护） | — |
| `satteri` / `@astrojs/markdown-satteri` 依赖 | 源码零引用（grep 仅命中 package.json），疑似实验残留 | 确认后移除 |
| `.wrangler/` 误提交 | 已取消跟踪 + 加入 .gitignore | — |

---

## 18. Git 提交规范

```
<type>(<scope>): <description>

type: feat | fix | refactor | style | docs | chore | perf
scope: layout | config | i18n | styles | utils | components | content
```

### 18.1 验证分级（2026-12-22 修订：每个任务收尾不 build，推送 main 前统一 build）

`pnpm build` 是**全量生产构建**（生成图标 → astro build → pagefind 索引），耗时远高于日常改动的需要。**每个任务/小修收尾不跑 `pnpm build`**；多个本地任务可以攒着，**推送 main 前统一跑一次 build 全绿**。按下面三档执行：

| 档位 | 适用场景 | 必跑 |
|---|---|---|
| **A. 日常小改** | 少量 content md、文案、单个组件/样式微调、配置项改值、注释 | `pnpm dev` 浏览器看一眼即可，**不 build** |
| **B. 较大改动** | 跨 ≥3 个文件或多模块、改 `src/config/`｜`src/content.config.ts`｜`src/utils/`｜`src/styles/main.css`、动 Astro/Svelte 结构、新增/删除组件·页面·i18n 键、依赖升级、重构 | `pnpm check`（astro check，抓类型/诊断）+ 涉及 `src/` 代码时 `pnpm exec biome ci ./src --reporter=github` + dev 实测；**任务收尾仍不 build** |
| **C. 推送线上前 / 整个功能模块** | 准备 `git push` 到 main（EdgeOne 自动构建部署），或完成整个功能模块，或改到只有 build 才暴露的区域 | `pnpm build` + `pnpm check` + `pnpm exec biome ci ./src --reporter=github` **全绿**（`--reporter=github` 与 CI 完全一致，2026-02 CI 曾因 `useTemplate` 与 `.superpowers` 误跟踪红过） |

**C 档是唯一硬门槛**：只要要 push main，就必须全绿；A/B 档的改动可以攒到推送时一次性验证。**每个任务/小修收尾不跑 `pnpm build`**（除非属于 C 档：准备推送/完成整个功能模块，或改到下面 build-only 区域）。

**哪些问题只有 build 才暴露（dev 下看不见，别指望 dev 兜住，改到这些区域要提前 build）**：
- pagefind 搜索索引、构建期 CSS 按页拆包等产物；
- KaTeX / lightningcss / glob-loader 告警（空集合 warn、Shiki 语言别名缺失如 `mysql`→`sql` 导致代码块降级成纯文本）；
- `getCollection()` 键名写错、集合目录与 zod schema 不匹配（dev 可能只 warn，build 直接失败）；
- `.pages.yml` 字段与 zod 对齐问题（靠构建验证）。

→ 所以：**只要改到上述 build-only 区域（集合/配置/content.config.ts/schema/内容目录/样式构建），即便自认为「小改」也按 C 档跑 build**，别为省几分钟把构建期故障带上线；其余日常任务收尾只做 A/B 档验证即可。

**不受分级限制的例外 / 补充**：
- **Obsidian 插件改动**（`plug-in/Obsidian/*`）：`pnpm build` 同时负责把插件拷贝进本地 Obsidian 库，**改插件必须跑**，否则库里还是旧版；
  - **活跃库是 `src/content`，不是 `src`**（`src/content/.obsidian/` 有 app.json / workspace.json / data.json）。`obsidian-image-manager` 的 `esbuild.config.mjs` 已同时拷 `src/content` 与 `src` 两个库根；其它插件脚本仍只拷 `src`，改了别的插件要顺手确认目标库对不对，别只看「已拷贝」日志；
  - 拷贝只覆盖 `main.js` / `manifest.json` / `styles.css` / wasm，**不动 `data.json`**（里面是插件设置与图床管理员密码）；
- **`biome ci` 很便宜**（几秒）：改了 `src/` 下代码随手跑一次即可，不必等推送；
- **build 前先关 dev server**：两者抢 `node_modules/.astro/data-store.json` 锁，同时开会报 `EPERM ... data-store.json.tmp -> data-store.json`（不是代码问题，杀掉残留 node 进程再跑）。
- ⚠️ **build 验证不要停止/重启正在给站长预览的 dev（如 4321）**：团长看页面时重启 dev 会中断体验。需要 build 时放到**独立 worktree/临时目录**（独立 `pnpm install` 后构建，互不抢锁），或等推送 main 前统一做；确需停/重启当前 dev 必须先向站长说明并征得同意。

> 本仓库 `biome ci` 仅覆盖 `./src`（package.json 固定 `2.5.7`），但 **C 档必须跑**；新增目录（非 `src`）需提前加入 `.gitignore`。

> ⚠️ **本地 `biome ci` 报的 "File content differs from formatting output" 要逐个判断，别一律当 CRLF 误报**（2026-10-16 CI 红过）：Windows + `core.autocrlf=true` 会让工作副本是 CRLF，Biome 期望 LF → 报错，但**仓库里存的是 LF，CI（Linux）不会报**。区分方法：
> 1. `pnpm exec biome ci ./src --reporter=github 2>&1 | grep "::error" | grep -oE 'file=[^,]+'` 取出全部文件（**别只看 `tail`，会被截断**——这次就是漏看了 4 个真问题）；
> 2. 逐个统计换行符：**全 CRLF = 本地误报**（跳过）；**含 LF / 混合 / 全 LF = 真问题**（CI 也会红，必须修）；
> 3. 修法：`pnpm exec biome check --write <那些文件>`（**只传真问题的文件**，别对全 `./src` 跑，会顺带把 13 个 CRLF 文件的行尾也改掉）。
>
> 想彻底消灭误报可加 `.gitattributes`（`* text=auto eol=lf`），但那会改所有平台的检出行为，**属项目级决定，先问站长**。

### 18.2 推送节流（EdgeOne 构建额度，2026-12-25 新增）

- **push 到 main 就会触发 EdgeOne Pages 自动构建**（`pnpm build`），每次 push 消耗一次构建额度，而 EdgeOne 每月构建次数有上限。**别一完成小任务就 push**。
- 日常改动尽量**攒批**：多个小改合并成一次提交/一次推送，或等工作告一段落再统一推送；验证仍按 §18.1 分级（任务收尾 A/B 档，推送前统一 C 档 `pnpm build` + `pnpm check` + `biome ci` 全绿）。
- 推送前照例先 `git fetch`，若 `origin/main` 已前进（别的 worker / 会话推送过）先 rebase 再推，避免冲突与多余合并提交。
- **紧急修复**（线上坏了、构建挂了）可以单独推，但事后要在汇报/说明里讲清楚为什么单独推。

---

## 19. PagesCMS 后台（2026-08 接入）

博客后台使用 **PagesCMS 自托管**（Vercel 部署 + EdgeOne 加速），后台地址 `https://cms.tsh520.cn/`。

### 架构

```text
用户访问 cms.tsh520.cn（DNS → EdgeOne 加速）
    ↓ EdgeOne 回源（Host: cms-origin.tsh520.cn）
Vercel（PagesCMS 实例，绑定 cms-origin.tsh520.cn）
    ↓ GitHub API 写回
仓库 main 分支（内容文件）
    ↓ GitHub Webhook
EdgeOne Pages（GitHub 集成自动构建：pnpm build → dist/，需配 13 个构建环境变量）
    ↓
博客站点（EdgeOne Pages 托管，https://blog.tsh520.cn）
```

- **源站域名分离**：Vercel 绑定 `cms-origin.tsh520.cn`（DNS → vercel.app），用户域名 `cms.tsh520.cn` 走 EdgeOne（回源 Host = cms-origin）——Vercel 的域名验证机制要求 DNS 持续指向它，不能直接套 CDN
- **配置声明**：仓库根目录 `.pages.yml` 声明 8 个内容集合（posts 按分类拆 13 个集合、moments/friends/daohang/ziyuan 拆 2/places 1、tombstones 2026-08 新增；notebooks 2026-10-20 随笔记功能下线删除；album 2026-12-03 改为本地图片模型后移出），字段与 `src/content.config.ts` 的 zod 对齐
- **自定义字段**：imgbed（图床上传，走服务端代理）+ amap-geocode（高德坐标，保存时展开为 lat/lng）——在 pagescms 仓库（`E:\GithubProgect\MyRunProject\pagescms`）的 `fields/custom/` 定义，注册在 `fields/registry.ts`
- **凭证**：Vercel 环境变量（GITHUB_APP_*、IMAGEBED_*、AMAP_KEY 等）；图床/高德代理路由在 pagescms 的 `app/api/` 下（凭证服务端持有）
- **朗读服务**：EdgeOne Pages 构建环境变量新增 `PUBLIC_TTS_SERVER`（第 13 个，指向自建 edge-tts 服务，部署见 `docs/deploy-edge-tts.md`）；留空时文章朗读自动降级浏览器系统语音
- **修改 .pages.yml 后**：字段必须与 zod 对齐（merge: false，未声明字段保存时被丢弃）；校验脚本已随 Decap 遗留一并删除——**当前 .pages.yml 的字段对齐靠手动检查 + 构建验证**

> ⚠️ 曾使用 Decap CMS（public/admin/ 目录 + config.yml）；该遗留已随 `validate-sveltia-config.mjs` 等脚本于 2026-08 删除，现统一用 PagesCMS。

---

## 20. 文档同步规范（强制）

**修改项目时，必须同步更新 CLAUDE.md**，保证文档与项目实时一致：

1. **修改代码前**：先读 CLAUDE.md，遵守其中的规范与反模式清单
2. **修改代码后**（提交前）：
   - 新增/删除/重命名了文件或目录 → 更新第 2 节目录结构（数量、路径）
   - 新增/删除配置、i18n 键、组件、页面、集合 → 更新对应章节的数字和清单
   - 升级/降级依赖 → 更新第 16 节技术栈版本
   - 发现新的坑/规范/反模式 → 写入对应章节（或第 15 节反模式清单）
   - 完成模块/功能 → 按第 21 节更新 `changelog`，按第 22 节做收尾
   - **Obsidian 插件 `plug-in/Obsidian/obsidian-image-manager/` 功能变更 → 必须同步更新博客文章 `src/content/文章/技术分享/Obsidian插件系列-ImageManager图床上传管理指南.md`（功能说明/设置项/操作步骤），并在文末"版本历史"加一行；同时升插件 manifest.json 版本号并重新 `pnpm build`**
   - **博客的功能/结构发生变化 → 必须同步更新文档站 `docs-site/`**（新增/删除页面时同时改 `docs-site/.vitepress/config.mts` 的侧栏），改完跑一次 `pnpm docs:build`；配置字段、命令、目录结构、页面路由、首页/导航行为都算"文档站内容"，不允许博客改了文档还停在旧版本
   - **README 同步（强制，与代码同一批改动提交）**：功能、界面、依赖版本、命令、目录结构、默认配置/字段等任何变动，必须同步更新 `README.md` 和 `README.en.md`，保持两份内容一致；逐张核对 README 引用的截图/图片，过时的同一批更新说明或替换截图——不得用旧图冒充，需要站长重截的必须在汇报里列出清单（图片路径、所在章节、过时原因、建议截取的页面 URL 与状态）
   - **image-manager 已独立开源**：`tianshihao2003/obsidian-image-manager`（该目录自己就是独立 git 仓库，与本站 git 无关）。发版 = `pnpm build` + `gh release create vX.Y.Z main.js manifest.json styles.css`（manifest 与 package 的 version 一起升，BRAT 靠它判断更新）；**绝不提交 `data.json`**（图床管理员密码明文）。
   - **自定义 skill 变更 → 必须三处同步更新**：生效 skill（如 `C:\Users\dumplingandcake\.config\opencode\skills\博客站同步\SKILL.md`）、Obsidian 库留存副本 `B:\Obsidian Vault Collection\Obsidian Vault content\AI\skill\<skill名>\SKILL.md`、使用说明 `B:\Obsidian Vault Collection\Obsidian Vault content\AI\skill\自定义skill使用说明\<skill名>.md`。只改一处视为文档不同步；新增 skill 也要在库内 `AI\skill\` 与 `AI\skill\自定义skill使用说明\` 各留一份（`博客站同步` 为第一个按此规则维护的 skill，负责 `git pull` → `pnpm sync:clean` → `pnpm images` → 只提交内容 → push 的内容发布链路）。
3. **新增规范**（本次添加）：文档不准确时（数字过时、功能删除等），及时修正，禁止"文档写的和实际不一致还照着做"
4. **验证**：按第 18 节分级——**每个任务/小修收尾不跑 `pnpm build`**（A 档 dev 看一眼；B 档 `pnpm check` + 涉及 `src/` 时 `biome ci` + dev 实测）；多个本地任务可攒着，**推送 main 前统一跑一次 `pnpm build` 全绿**。只有准备推送/完成整个功能模块，或改到 build-only 才暴露的区域（集合/`content.config.ts`/schema、`.pages.yml`、构建期 CSS/KaTeX/Shiki 等）才提前 build；**build 验证不得停止/重启正在给站长预览的 dev（如 4321）**，放独立 worktree/临时目录或等推送前统一做。文档修改与代码修改在同一提交或相邻提交

---

## 21. 更新日志规范（新增 2026-08-20）

`src/content/changelog/` 是面向用户的版本历史，**每完成一个模块/功能必须新增一条**，禁止攒到最后。

**文件命名**：`YYYY-MM-DD-<kebab-case>.md`（如 `2026-08-20-folder-as-category.md`）

**frontmatter**（`src/content.config.ts:281` `changelogCollection`）：
```yaml
---
version: "v1.23.0"  # 递增：feature → minor，fix/improvement → patch，removal → minor
date: 2026-08-20
time: "16:30"       # 可选，同一天多条时区分
type: feature       # feature | improvement | fix | removal
description: 一句话概括（显示在列表页）
---
```

**正文**：`## 标题` + bullet 列表，按“用户视角”写改了什么、怎么用，关联关键文件 `路径:行号`（如 `src/utils/category-tree.ts:17`）。

**流程**：功能验证通过（dev 实测；**推送线上前**按第 18 节 C 档跑 `pnpm build` + `pnpm check`）→ 立即写 changelog → 与代码同提交或紧后提交 → `changelog` 页自动按 `date` 倒序展示。

**反例**：功能已上线数周但 `changelog` 仍停留在旧版本（本次 audit 发现 2026-08-13 后无更新）。

---

## 22. 收尾工作规范（新增 2026-08-20）

模块/功能完成后，必须做收尾，**不确定就问**（问站长“怎么做”）。

**必做清单**：
1. **该清的清理**：删一次性脚本/临时文件（如 `scripts/migrate/*.mjs`、`write_places.cjs` 残留）、`node_modules/.vite` 缓存验证、未用到的 `*.test.mjs`、废弃的 `category` frontmatter 残留 `grep -rn "category:" src/content/posts` 验证 0 命中；新增的本地目录（`.superpowers/` 等）不在 `src` 则应进 `.gitignore`（2026-02 bills/schedules 教训）；**涉密检查**：新增/改动的密钥、Token、密码一律放 `.env`（已 gitignore），提交前用 `grep -rnE "sk-[a-zA-Z0-9]{20,}|AKID[a-zA-Z0-9]+" <改动文件>` 与 `git ls-files` 复核零硬编码、零误跟踪（2026-08-30 GitGuardian 密钥泄露教训，见 §15 反模式清单）
2. **该保留的保留**：保留可复用工具（如 `src/utils/category-tree.ts`）、保留 `docs/superpowers/plans/*.md` 计划文档、保留 `plug-in/` 插件的独立 git 历史
3. **该问的就问**：删/留边界模糊时（如 `plug-in/Obsidian` 是否彻底废弃还是保留 no-op）、是否需要数据迁移二次校验、是否需要提醒用户 `Obsidian Ctrl+P 重载` / `FlClash 代理` 等，**不知道就问，不要猜**
4. **文档同步**：同步 `CLAUDE.md` 第 2/16/18/21 节、`.pages.yml` 与 `src/content.config.ts` 对齐校验；**README 同步检查**：本次功能/界面/依赖版本/命令/目录结构等变动是否已同步到 `README.md` 与 `README.en.md`（同一批改动内更新），并逐张核对 README 引用的截图/图片是否过时；需要团长重新截图的，在汇报里列出「图片路径 + 所在章节 + 过时原因 + 建议截取的页面 URL/状态」清单
5. **验证**：按第 18 节分级——每个任务收尾不跑 `pnpm build`，`pnpm check` +（涉及 `src/`）`pnpm exec biome ci ./src --reporter=github` + 浏览器实测关键路径（分类页展开/叶子跳转、文章页面包屑、归档过滤）；**推送 main 前统一跑一次 `pnpm build`** 全绿（与 CI 完全一致，勿仅跑本地默认 reporter）；build 验证不打断正在预览的 dev（如 4321），放独立 worktree/临时目录或等推送前统一做

**禁止**：做完功能不写 changelog、不清临时文件、静默推断用户意图。

---

## 23. 内容目录的双仓库模型（新增 2026-10-26）

> ⚠️ **2026-11-28 起模型已变更**：Obsidian 库整体搬到 `B:` 盘，博客内容单独放进库内的 `blog/`，
> 2026-12-01 起 `src/content` 改为 `pnpm sync` 从 `blog/` **复制**出来的真实目录（不再是 junction），
> 且它本身也不再是独立 git 仓库。以下 23 节正文保留为历史，当前规则以 **§23.1** 为准。

`src/content/` 既是 Obsidian 库根，**本身又是一个独立 git 仓库**（私人内容备份），
所以这里是「仓库套仓库」。两个仓库对「新文件夹」的态度正好相反：

| | 博客主仓（公开） | 备份仓库（私有，`src/content/.git`） |
|---|---|---|
| 规则位置 | 根 `.gitignore`：先 `src/content/*/` 全忽略，再逐条 `!src/content/xx/` 放行 | `src/content/.git/info/exclude` 黑名单 |
| 新建目录 | **忽略**（不上传，安全默认） | **纳入**（下次 commit 即备份） |
| 已跟踪集合目录 | 跟踪（公开） | **全量备份**（2026-11-05 起，不再排除） |

> 2026-11-05 起备份仓改为**全量备份整个 `src/content/`**：原先的 11 条集合目录排除规则
> （文章/页面/动态/影视/足迹/相册/导航/资源/友链/更新日志/笔记本）已删除，
> 备份仓与博客主仓各自完整、互不依赖。代价是**集合目录在两侧各有一份**，
> 在 Obsidian 里改文章后，备份仓由 obsidian-git 自动提交，主仓仍需手动 commit & push。

### 三条铁律

1. **绝不在 `src/content/` 下放 `.gitignore`**（2026-10-26 踩过）。
   git 会读取仓库内**每一层目录**的 `.gitignore`，这个文件会被**博客主仓一并读取**，
   于是 `文章/`、`页面/`、`笔记本/`、`更新日志/` 被整体忽略，**新文章/新更新日志静默提交不上去**
   （当时 `更新日志/2026-10-26-*.md` 两个新文件就这样被藏了）。备份仓库的规则只能写 `.git/info/exclude`。
2. **注意命令作用域**：在 `dumplingandcakeblog/` 执行 git 操作的是博客主仓；
   在 `dumplingandcakeblog/src/content/` 执行的是备份仓库。两个仓库的 `git status` 互不兼容。
3. **新增公开集时只改主仓**：主仓 `.gitignore` 加 `!src/content/xx/` + `src/content.config.ts` 加 collection
   + 路由 + `.pages.yml` 即可。备份仓自 2026-11-05 起全量备份，**不需要**再改 `.git/info/exclude`
   （反之：要让某个目录**不进**备份仓，才去 exclude 里加一条）。

### 验证方法（改完必须跑）

```bash
# 在博客仓根：已有集合应"跟踪"，新目录应"忽略"
git check-ignore -v "src/content/文章/某分类/x.md"      # 无输出 = 跟踪
git check-ignore -v "src/content/随便新建/x.md"          # 有输出 = 忽略

# 在 src/content：集合目录也应"会备份"（无输出 = 会备份）
git check-ignore -v "文章/某分类/x.md"                   # 无输出 = 会备份
git check-ignore -v "学习笔记/某主题/x.md"               # 无输出 = 会备份
git check-ignore -v --no-index ".obsidian/plugins/x/data.json"          # 无输出 = 插件设置会备份
git check-ignore -v --no-index ".obsidian/plugins/x/data.json.bak-xxx"  # 有输出 = 旧凭据不入库
```

> `git check-ignore` 默认对**已跟踪**文件不报规则，要验证规则本身请加 `--no-index`。

### 备份仓库要点

- 首次提交：`chore: 私人内容首次归档`（448 文件，`.git` 约 12M）；推送 `gh repo create content-backup --private`。
- 备份范围（2026-11-05 起）：**整个 `src/content/`**，含全部博客集合目录、学习笔记、笔记本归档、notes、
  临时收集、工作、`Obsidian/`、`.obsidian` 配置（**含各插件 `data.json` 设置**）、`.workbuddy` 记忆。
  仅排除 `.trash/`（Obsidian 回收站）、`.sync-vault/`（LiveSync 缓存）、插件二进制 `main.js`/`styles.css`。
- **插件设置 `data.json` 已入库**（2026-11-05 站长决定，仓库为 private）：14 个插件的 data.json 随仓库备份，
  换机可直接还原模板目录、附件规则、图床、LiveSync 库等参数。
  ⚠️ 这些文件含 **LiveSync 库口令 / 微信读书 cookie / 图床 token / obsidian-git 远程认证**，
  因此 `content-backup` **必须永久保持 private**；一旦转公开要先清洗历史。
- 但**派生备份 `.obsidian/plugins/*/data.json.bak*` 仍排除**：过期凭据无恢复价值。
  注意历史上 `data.json.bak-2026-08-15T…` 曾进过首次归档 commit（`b771ebe`），
  2026-11-05 已从索引移除；如需彻底清除要 `git filter-repo` 重写，或去微信读书重登踢掉旧 cookie。
- **不要给 `学习笔记/` 再单独 `git init`**（会形成三层嵌套）。
- `.git/info/exclude` 不随 clone 走：换机器要手动抄一份（内容见 `dumplingandcake-notes/DEPLOY.md`）。

### 关联但独立的项目

学习笔记的**发布站**是另一个仓库：`E:/GithubProgect/MyRunProject/dumplingandcake-notes`
（VitePress + `@sugarat/theme`，与本站构建、部署、依赖全部无关）。
它把 `src/content/学习笔记` 只读同步到自己的 `docs/posts`，操作手册在该目录的 `DEPLOY.md`。
**本站任何 `pnpm build` / `pnpm check` / biome 都不覆盖它**，改它不影响本站。

### 23.1 2026-11-28 解耦后的实际结构

```
B:\Obsidian Vault Collection\Obsidian Vault content\   ← Obsidian 库根（content-backup 私有仓库）
├── .git\                      备份仓（obsidian-git 每 30 分钟 commit，自动 push）
├── .obsidian\
├── blog\                      博客内容源（2026-12-15 起只维护 文章\ 动态\ 书影音游\，书影音游只留 book\ anime\）
│   └── 其余集合（页面/友链/导航/资源/足迹/更新日志）与书影音游 music/game 只在博客仓 src/content 维护
├── 学习笔记\ 本地笔记\ 工作\ 临时收集\ …（博客不跟踪）
└── AGENTS.md                  库级规范

E:\GithubProgect\MyRunProject\dumplingandcakeblog\     ← 博客主仓（公开）
└── src\content\  ← `pnpm sync` 复制自 B:\…\blog\     真实目录（2026-12-01 起不是 junction）
```

| | 博客主仓 | 备份仓（`B:\…\Obsidian Vault content\.git`） |
|---|---|---|
| 能看到的内容 | `src\content\` 下放行的 9 个集合目录；其中只有 `文章/动态/书影音游(book\|anime)` 与源库同步 | 整个 Obsidian 库（含 blog、学习笔记、`.obsidian`；`blog/` 只保留 3 个目录） |
| 路径规则 | 根 `.gitignore`：`src/content/*` 全忽略 + 9 条 `!src/content/xx/` 放行 | `.git/info/exclude` 黑名单 |
| 新增公开集 | `.gitignore` 加放行 + `content.config.ts` + 路由 + `.pages.yml` | 自动全量备份，无需改动 |

**新铁律：**

1. `src/content` 里 `文章/动态/书影音游(book|anime)` 与 `B:\…\Obsidian Vault content\blog` **三方同步**
   （基线 `scripts/.content-sync-state.json`，本地图与图床 URL 归一后比较）：Obsidian 改了就推到博客仓，
   从 GitHub 拉下来的远端改动会反写回源库；两边同时改同一篇则停下报冲突、不覆盖任何一边。
   `pnpm images` 改写图床 URL 后自动刷新基线。其余 6 个集合及书影音游 `music/game` 只在博客仓维护，同步脚本不碰。
2. **禁止在 `src\content`（即复制出来的 `blog/`）下放 `.gitignore`**：博客主仓会读它，导致集合目录被整体忽略。
3. **命令作用域**：在 `dumplingandcakeblog\` 里 `git` 是博客主仓；在 `B:\…\Obsidian Vault content\`
   里才是备份仓；`src\content\` 只是副本，在里面跑 git 仍属于博客主仓。
4. **直接删 `src/content` 里同步范围的内容没有用**：下次 `pnpm sync` 会从库里恢复。
   下线内容请删源库文件后跑 `pnpm sync:clean`；博客仓侧删除的文件下次同步会移入源库 `.trash/content-sync-*`。
5. **禁止在博客仓根跑 `git clean -xdf`**：会删掉 `public/gallery/`、`assets/` 里未被跟踪的图片。
6. 库根的 `AGENTS.md` **不在 `src/content/AGENTS.md`**；它只在
   `B:\…\Obsidian Vault content\AGENTS.md`。

**验证：**

```powershell
# 确认是真实目录（不是链接）
(Get-Item "src\content" -Force).LinkType      # 应为空

# 集合跟踪、非集合忽略
git check-ignore -v "src/content/文章/技术分享/x.md"       # 无输出 = 跟踪
git check-ignore -v --no-index "src/content/随机/x.md"      # 有输出 = 忽略

# 博客仓只应有 700 个内容文件
(git ls-files "src/content" | Measure-Object).Count
```

**关联项目路径已同步**：`dumplingandcake-notes` 的 `DEFAULT_SRC`、字体脚本、`AGENTS.md`、`DEPLOY.md`
都改为 `B:\Obsidian Vault Collection\Obsidian Vault content\学习笔记`（不再经过 `src/content` 中转）。
