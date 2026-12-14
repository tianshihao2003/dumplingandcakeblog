---
version: "v1.71.1"
date: 2026-12-14
time: "12:10"
type: fix
description: 切置顶轮播不再触发整页封面碎片动画
---

## 置顶轮播切换不再震全场

切换置顶文章时，页面其它文章的封面会一起重播「像素块拼合」动画，看起来像整页封面碎了。

原因有两层：

- `goToPinned()` 每次都 `initCoverLifecycles()`，把页面上所有封面的加载链销毁重建，于是全部重新揭示一遍
- 置顶卡自己的封面也会走像素揭幕，轮播一切就闪一次

改法：

- `goToPinned()` 不再重建生命周期（新露出的那篇靠 IntersectionObserver 自己触发加载）
- 置顶轮播的封面容器加 `data-cover-no-reveal`，`revealImageWithPixels()` 见到这个标记直接显示原图，不走瓦片动画
