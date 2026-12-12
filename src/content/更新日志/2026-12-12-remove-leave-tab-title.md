---
version: "v1.69.4"
date: 2026-12-12
time: "14:20"
type: removal
description: 去掉切走标签页时标题改成「不要走」的彩蛋
---

## 切走标签页不再改标题

离开标签页时标题会变成 `w(ﾟДﾟ)w 不要走！再看看嘛！`，现在不变了，窗口切回来也还是原样标题。

- `src/utils/tab-title-controller.ts` 里的离开分支删掉，切回时那句「欢迎回来」保留
- `siteConfig.navbar.hoverTitle` 及其类型定义一并删除，已经没有地方用它
