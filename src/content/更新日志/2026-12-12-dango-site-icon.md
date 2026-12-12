---
version: "v1.69.5"
date: 2026-12-12
time: "15:10"
type: improvement
description: 站点图标换成团子，友链卡片头像也跟着换
---

## 站点图标换成团子

- `public/favicon/` 的 8 张 PNG 与 `favicon.ico` 全部重新生成（32/128/180/192 + 16/32/48 的 ico），源图是团子的水彩团子插画
- 标签页实际引用的那张改名成 `favicon-dango-192.png`：同名覆盖会被浏览器 favicon 缓存咬住，改个名才会重新拉
- 友链卡片头像：`src/content/友链/01-tuanzi.md` 的 `imgurl` 换成 `/assets/ziyuan/dango.webp`；`friendsConfig.siteInfo.avatar`（给别人复制用的本站信息）同步
- 导航栏 logo 换成 `src/assets/images/dango.png`

个人头像（`profileConfig.avatar`）仍是原来那张，没动。

## 其他站点各自的图标

灵动岛「其他站点」不再是统一的博客图标，七项各用自己那张团子图
（`public/assets/ziyuan/sites/*.webp`，128px），站点名也换成了英文：

| 顺序 | 名字 | 图标 |
|---|---|---|
| 1 | DangoCake's Notes | notes.webp |
| 2 | DangoCake's Gallery | album.webp |
| 3 | DangoCake's QBank | quiz.webp |
| 4 | DangoCake's Image | imgbed.webp |
| 5 | DangoCake's Email | email.webp |
| 6 | DangoCake's Zepp | ze.webp |
| 7 | DangoCake's COC | game.webp |

名字改在导航集合的 md 里（`src/content/导航/我的网站/` 与 Obsidian 库两边同步），
`/projects/` 页面跟着变。相册那条原来就有（`团子和蛋糕的相册.md`），临时重复建的那份已删。
