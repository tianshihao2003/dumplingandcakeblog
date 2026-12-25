---
version: "v1.76.10"
date: 2026-12-25
time: "10:30"
type: fix
description: 修复桌面端灵动岛资料面板「其他站点」消失：改为按 URL hostname 匹配导航条目，7 个站点带兜底始终显示
---

## 灵动岛「其他站点」恢复显示

- 原因：`DynamicIsland.astro` 原先按 `entry.data.name` 精确匹配英文名（`DangoCake's Notes` 等 7 个）去 `daohang` 集合找站点，但 2026-12-19 书签同步把 `src/content/导航/我的网站/` 的条目名改回了中文并删掉了相册条目，7 项全部匹配失败，`sites` 为空导致整块「其他站点」胶囊/列表不渲染
- 修复：`PERSONAL_SITES` 固定 7 项（展示名沿用英文名 + 各自团子图标），改为按 URL 的 **hostname** 匹配导航集合「我的网站」条目（`notes.tsh520.cn` 带 `?pageNum=2`、`qb.tsh520.cn` 带 `#/`、`email.0824.uk` 带 `/inbox` 都能命中）；找到就用导航条目的 `url`，找不到（如 `gallery.tsh520.cn` 已不在书签里）用内置兜底 URL，7 项始终显示
- 同步更新文档站 `docs-site/guide/navbar.md`、`docs-site/guide/troubleshooting.md` 的「其他站点」说明
- 涉及文件：`src/components/layout/DynamicIsland.astro`
