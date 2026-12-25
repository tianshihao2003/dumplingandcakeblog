# 页面合集

页面开关在 `siteConfig.pages`，关掉后导航和路由都会同步隐藏。

| 路径 | 内容 | 相关配置 |
| --- | --- | --- |
| `/` | 首页 | `homeConfig` / `mobileHomeConfig` |
| `/posts/` | 文章列表（列表 / 网格视图） | `siteConfig.pages.postList` |
| `/posts/<slug>/` | 文章详情 | frontmatter |
| `/archive/` | 归档 + 统计 | `siteConfig.archiveStats` |
| `/categories/` | 分类知识图谱（分类没有独立页面，分类链接都落这里） | `siteConfig.pages.categories` |
| `/moments/` | 说说 / 闪念 | `momentConfig` |
| `/friends/` | 友链（按 tags 折叠分组 + 对话气泡 / 注意事项 / 本站信息复制） | `friendsConfig`（页面文案）+ `content/友链/`（数据） |
| `/guestbook/` | 留言板（独立聊天室 UI，全屏无页脚，输入框固定底部） | `guestbookConfig` |
| `/books/` | 书架（有限 3D 书架，点书翻转看笔记，保留页头统计） | `content/书影音游/book` |
| `/books/<slug>/` | 书籍阅读笔记（文章详情同款 UI + 目录 + 评论） | `content/书影音游/book` |
| `/movies-games/` | 影视与游戏 | `content/书影音游/game` |
| `/life/places/` | 足迹地图（已关闭，导航/页脚外链 gallery.tsh520.cn/map） | `siteConfig.pages.places`、`content/足迹/` |
| `/projects/` | 导航站 / 好站收藏 | `content/导航/` |
| `/changelog/` | 更新日志 | `content/更新日志/` |
| `/circle/` | 朋友圈动态流（数据来自站内同源 `public/circle-data.json`，由本仓库 `.github/workflows/friend-circle.yml` 每天一次（`23 6 * * *`）抓取更新，`circleConfig.dataUrl` = `/circle-data.json`） | `circleConfig` |
| `/sponsor/` | 打赏 | `sponsorConfig` |
| `/about/` | 关于 | `content/页面/about.mdx` |

## 相册

站内相册已整体删除（2026-12-12），代码、`public/gallery/` 图片都不在了；相册由独立站点 gallery.tsh520.cn 承担，页脚「相册」是外链。

## 足迹

站内足迹页已关闭（2026-12-12，`siteConfig.pages.places = false`，访问跳 404），导航「记录 → 足迹」、页脚、移动端菜单都改指 https://gallery.tsh520.cn/map。

- 条目仍保留在 `src/content/足迹/`，站内统计（侧栏生活统计等）继续读这份数据。
- 原页面的高德地图配置（`PUBLIC_AMAP_KEY*`）随页面一起不再使用。

## 无侧栏页面

文章详情、文章列表、分类详情、导航站、归档、说说、留言板、更新日志、友链、影视与游戏、书架都是无侧栏布局。规则在 `MainGridLayout.astro` 的 `NO_SIDEBAR_PAGE_TYPES`，宽度在 `styles/features/no-sidebar-pages.css`。
