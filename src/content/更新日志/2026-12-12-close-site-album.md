---
version: "v1.69.5"
date: 2026-12-12
time: "21:10"
type: removal
description: 站点相册整体删除，相册迁到 gallery.tsh520.cn，导航「其他站点」加入入口
---

## 站点相册删掉了

站内相册连页面带代码一起删除，相册搬到了独立站点 [gallery.tsh520.cn](https://gallery.tsh520.cn/)。

- 删除 `/album/` 列表页、`/album/<相册>/` 详情页，以及 `AlbumCard` / `PhotoCard` 组件、
  `gallery-utils.ts`、`album-detail-controller.ts`、`albumConfig.ts`、两份相册样式
- `AlbumConfig` / `AlbumEntryConfig` 类型、`siteConfig.pages.album` 开关、i18n 的 4 个相册文案一并移除
- 导航「动态 → 相册」、移动端菜单、快捷导航里的相册入口都删了
- `public/gallery/` 里的 40 张图（约 22MB）已删除
- 页脚「相册」改为外链到 gallery.tsh520.cn

## 导航「其他站点」加了相册入口

导航栏个人资料面板的「其他站点」读的是导航集合里「我的网站」分类，已经新增
`导航/我的网站/团子和蛋糕的相册.md`。
