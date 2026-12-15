---
version: "v1.71.2"
date: 2026-12-15
time: "10:00"
type: fix
description: 769–1023px 窄桌面宽度下恢复灵动岛导航显示
---

## 769–1023px 灵动岛不显示修复

灵动岛 CSS 在 ≥769px 显示并隐藏旧顶栏，但控制器的启用断点写成了 1024px，导致 769–1023px 区间既没有灵动岛也没有旧导航栏。

- `dynamic-island-controller.ts` 的 `desktopQuery` 改为 `(min-width: 769px)`，与 CSS / `Layout.astro` 首屏关键样式统一
- 769–1023px 正常显示灵动岛；≤768px 仍使用移动端 MobileDock 导航
