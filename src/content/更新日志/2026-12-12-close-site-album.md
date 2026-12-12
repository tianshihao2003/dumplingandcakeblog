---
version: "v1.69.5"
date: 2026-12-12
time: "21:10"
type: improvement
description: 站点相册关闭，相册迁到独立的 gallery.tsh520.cn，导航「其他站点」加入入口
---

## 站点相册关闭

站内 `/album/` 收起来了，相册搬到了独立站点 [gallery.tsh520.cn](https://gallery.tsh520.cn/)。

- `siteConfig.pages` 新增 `album` 开关，现在设为 `false`
- 关闭后：导航「动态 → 相册」、移动端菜单、快捷导航、页脚「相册」都不再指向 `/album/`
- `/album/` 与 `/album/<相册名>/` 直接跳 404，不会再生成静态页
- 页脚「相册」改为外链到 gallery.tsh520.cn
- 图片仍在 `public/gallery/`，想恢复的话把 `album` 改回 `true` 即可

## 导航「其他站点」加了相册入口

导航栏个人资料面板的「其他站点」读的是导航集合里「我的网站」分类，已经新增
`导航/我的网站/团子和蛋糕的相册.md`。
