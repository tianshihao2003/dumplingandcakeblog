# 配置总览

所有配置都在 `src/config/`。改完保存即可，不需要重启开发服务器。

| 文件 | 作用 | 重点字段 |
| --- | --- | --- |
| `siteConfig.ts` | 站点标题、语言、分页、导航宽度、分析、字体、页面开关 | `title`、`lang`、`pages`、`analytics` |
| `profileConfig.ts` | 头像、名字、职业、签名、社交链接 | `avatar`、`name`、`bio`、`links` |
| `homeConfig.ts` | **桌面首页**：拼图、照片/视频、票签、台词、影像层、图片 | `hero.photo.main.video`、`hero.photo.overlay.video`、`hero`、`homeBlinds` |
| `mobileHomeConfig.ts` | **移动首页**：相机首屏、跑马灯、地图数据层 | `hero.backgroundImage`、`hero.dialogue` |
| `navBarConfig.ts` | 导航项、分类动态子项规则 | `links`、`navCategoryConfig` |
| `sidebarConfig.ts` | 左右侧栏、组件顺序、显示页面 | `position`、`leftComponents`、`rightComponents` |
| `commentConfig.ts` | Waline / Twikoo / Giscus / Disqus / Artalk | `type` 与对应服务配置 |
| `musicConfig.ts` | Meting 歌单、播放器样式 | `meting_api`、`playlist` |
| `fontConfig.ts` | 站点字体、代码字体 | `selected`、`fontList` |
| `coverImageConfig.ts` | 封面尺寸、随机图、API 回退 | `randomCoverImage` |
| `expressiveCodeConfig.ts` | 代码块主题、折叠、语言徽章 | `theme`、`showLineNumbers` |
| `friendsConfig.ts` | 友链页文案：对话气泡、注意事项、本站信息、申请链接（友链数据在 `content/友链/`） | `chat`、`notes`、`siteInfo`、`applyLink` |
| `sponsorConfig.ts` | 打赏方式与名单 | `methods`、`sponsors` |
| `announcementConfig.ts` | 公告内容（灵动岛设置面板也会读） | `title`、`content` |
| `footerConfig.ts` | 页脚大字、栏目、社交 | `wordmark`、`columns` |
| `guestbookConfig.ts` | 留言板提示与规则 | `announcements` |
| `licenseConfig.ts` | 文章许可证 | `name`、`url` |
| `ttsConfig.ts` | 文章朗读 | `enable`、`server` |
| `sakuraConfig.ts` | 樱花特效 | `enable`、`intensity` |
| `backgroundWallpaper.ts` | 全站背景壁纸 | `enable`、`desktop`、`mobile` |

## 改配置的几条约定

- **别用文件修改时间排序**：CI 每次全新 clone，mtime 全一样。排序只认 frontmatter 的 `published`、`order`、`added` 等业务字段。
- **新增公开集合要三处一起改**：`src/content.config.ts`、根 `.gitignore` 的放行规则、`.pages.yml`。
- **密钥只放 `.env`**，通过 `process.env.PUBLIC_*` 读取；提交前用 `git check-ignore` / `git ls-files` 实测。
- **改字段**要同步 `.pages.yml` 与 AstrBot 插件的 `build_*_md`，否则后台保存时字段会被丢弃。

## 环境变量

参考 `.env.example`：

| 变量 | 用途 |
| --- | --- |
| `PUBLIC_UMAMI_*` | Umami 统计与分享 ID；其中 `PUBLIC_UMAMI_BASE` 是 Umami 实例地址，同时作为追踪脚本 `data-host-url` 与分享统计 API base |
| `PUBLIC_WALINE_SERVER` | Waline 评论服务 |
| `PUBLIC_IMAGEBED_*` | 图床上传 |
| `PUBLIC_AMAP_KEY*` | 原站内足迹页的高德地图（页面已关闭） |
| `PUBLIC_TTS_SERVER` | 文章朗读服务 |
| `DASHSCOPE_API_KEY` | 生成摘要脚本（服务端） |

没配也能跑，相关功能会静默降级。

- **Umami 追踪脚本自托管**：`public/umami.js` 是从 `${PUBLIC_UMAMI_BASE}/script.js` 原样保存的副本，页面 `<head>` 用官方 `defer` 写法同源加载（带 `data-host-url`、`data-domains`、`data-exclude-hash`、`data-exclude-search`）。`data-domains` 在 `siteConfig.ts` 的 `analytics.umamiAnalytics.domains` 配置，默认 `blog.tsh520.cn`；Umami 升级后需手动重新下载覆盖 `public/umami.js`。
- **朋友圈数据自托管（2026-12-25 起）**：`/circle/` 读取站内同源 `public/circle-data.json`（`circleConfig.ts` 的 `dataUrl` 默认为 `/circle-data.json`），由本仓库 `.github/workflows/friend-circle.yml` 每天一次（`23 6 * * *`，UTC 06:23）用上游 v6.0.6 的 `fcircle_core` 抓取 FriendCard 的 `data-title` / `data-siteurl` / `data-src` 后自动更新；配置在 `scripts/朋友圈/fc_settings.yaml` 与 `scripts/朋友圈/css_rules.yaml`（firefly 主题选择器）。
