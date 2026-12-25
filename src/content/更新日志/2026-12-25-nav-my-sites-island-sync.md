---
version: "v1.77.2"
date: 2026-12-25
time: "11:05"
type: improvement
description: /projects/ 导航页「我的网站」同步灵动岛「其他站点」英文名与团子图标，新增相册与站点统计；书签同步加白名单保护手写条目
---

## 导航页「我的网站」对齐灵动岛其他站点 + 书签同步白名单

- `/projects/` 的「我的网站」分类：6 个已有条目改为与灵动岛「其他站点」一致的英文展示名 + 团子图标（`/assets/ziyuan/sites/*.webp`），url 与 `PERSONAL_SITES` 保持一致，原有 description 保留
- 新增「DangoCake's Gallery」（gallery.tsh520.cn，`album.webp`）与「站点统计」（Umami 公开分享页，`material-symbols:monitoring`）两条；「团子和蛋糕的博客」「Waline评论系统」不动，共 10 条
- `scripts/同步书签/index.js` 新增白名单 `PROTECTED_CATEGORIES = ["我的网站"]` / `PROTECTED_URLS`：受保护条目以博客为准，Chrome 书签同步不改名、不移动、不删除（Chrome 新增的 URL 仍会加进导航）；其余分类照旧按 Chrome 镜像同步，dry-run 输出新增「白名单保留 N」统计
- 同步更新 `scripts/README.md`、`CLAUDE.md` §3.5、文档站 `docs-site/guide/navbar.md` 与 `troubleshooting.md`
- 涉及文件：`src/content/导航/我的网站/`（6 改 2 增）、`scripts/同步书签/index.js`
