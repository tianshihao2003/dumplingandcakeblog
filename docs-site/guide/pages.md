# 页面合集

页面开关在 `siteConfig.pages`，关掉后导航和路由都会同步隐藏。

| 路径 | 内容 | 相关配置 |
| --- | --- | --- |
| `/` | 首页 | `homeConfig` / `mobileHomeConfig` |
| `/posts/` | 文章列表（列表 / 网格视图） | `siteConfig.pages.postList` |
| `/posts/<slug>/` | 文章详情 | frontmatter |
| `/archive/` | 归档 + 统计 | `siteConfig.archiveStats` |
| `/categories/` | 分类知识图谱 | `siteConfig.pages.categories` |
| `/moments/` | 说说 / 闪念 | `momentConfig` |
| `/album/` | 相册列表（默认关闭） | `siteConfig.pages.album` + `albumConfig` + `public/gallery/` |
| `/friends/` | 友链 | `friendsConfig` |
| `/guestbook/` | 留言板 | `guestbookConfig` |
| `/books/` | 书架 | `content/影视/book` |
| `/movies-games/` | 影视与游戏 | `content/影视/game` |
| `/life/places/` | 足迹地图 | 高德 Key、`content/足迹/` |
| `/projects/` | 导航站 / 好站收藏 | `content/导航/` |
| `/changelog/` | 更新日志 | `content/更新日志/` |
| `/circle/` | 朋友圈动态流 | `circleConfig` |
| `/sponsor/` | 打赏 | `sponsorConfig` |
| `/about/` | 关于 | `content/页面/about.mdx` |

## 相册

- 图片放 `public/gallery/<相册名>/`，文件夹名就是相册 id。
- 元数据（日期、地点、标签、描述）在 `src/config/albumConfig.ts`；不登记也能显示。
- 旧的 `src/content/相册/` 与图床相册已废弃。
- 本站已把相册迁到独立站点 gallery.tsh520.cn，`siteConfig.pages.album` 设为 `false`：
  导航、移动端菜单、快捷导航、页脚的相册入口一并隐藏，`/album/` 跳 404。
  想恢复站内相册，把它改回 `true` 即可。

## 足迹

- 条目在 `src/content/足迹/`，按时间线展示。
- 地图用高德，`.env` 里配 `PUBLIC_AMAP_KEY`、`PUBLIC_AMAP_KEY_PLACES`。
- 照片查看器与 Fancybox、Swup 兼容，换页会清理实例。

## 无侧栏页面

文章详情、文章列表、分类详情、导航站、归档、说说、留言板、更新日志、友链、影视与游戏、相册都是无侧栏布局。规则在 `MainGridLayout.astro` 的 `NO_SIDEBAR_PAGE_TYPES`，宽度在 `styles/features/no-sidebar-pages.css`。
