---
version: "v1.69.6"
date: 2026-12-12
time: "16:05"
type: improvement
description: 个人名片头像换成透明底，名字改回「团子和蛋糕」
---

## 名片头像与名字

- `profileConfig.avatar` → `/assets/ziyuan/tm.webp`（透明底，477×512，55 KB），首页与导航里的名片头像都跟着换
- 名片上的名字从 `displayName`（DangoCake）改回 `profileConfig.name`（团子和蛋糕）；首页那张手写大字仍是 DangoCake，两个字段各管一处
- `SiteStructuredData` 里的 logo / image 回退路径同步成 `tm.webp`
